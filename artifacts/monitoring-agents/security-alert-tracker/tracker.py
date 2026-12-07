#!/usr/bin/env python3
"""CPA Firm Alert Tracker v1.0 (Lab 6, Path B helper script).

The scheduled Cowork task fetches the official sources and writes fetched.json.
This script does the deterministic parts so they never depend on model judgment:
  1. validate fetched records (fields, dates, allowed source domains)
  2. compare against the last history file -> New / Previously reported / No change / Failed
  3. build the one-page PDF summary (page count checked in code)
  4. write the email subject/body, the HTML fallback, and the next history file

Layout update (Nov. 14, 2026, after instructor feedback): a colored status banner sits
under the title, the email body opens with the same line, and the table splits into
"New this run" and "Previously reported (NOT NEW)" with each old row's first-seen date.

Usage:
  python3 tracker.py --config config.json --fetched fetched.json \
      [--history alert_history_prev.json] --out out/ [--mode official|test]
"""
import argparse, base64, copy, hashlib, html, json, os, re, sys
from datetime import datetime
from zoneinfo import ZoneInfo

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from pypdf import PdfReader

ALLOWED_DOMAINS = {
    "windows": ("api.msrc.microsoft.com", "msrc.microsoft.com", "support.microsoft.com"),
    "ios": ("support.apple.com",),
    "adobe": ("helpx.adobe.com", "www.adobe.com"),
}
REQUIRED = ("product", "update_name", "release_date", "severity", "source_url")
DAYS = ["Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat.", "Sun."]
MONTHS = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."]


# ---------- formatting helpers ----------
def fmt_et(dt):
    """Tue., Nov. 10, 2026, 7:00 a.m. ET"""
    h = dt.hour % 12 or 12
    ampm = "a.m." if dt.hour < 12 else "p.m."
    return f"{DAYS[dt.weekday()]} {MONTHS[dt.month - 1]} {dt.day}, {dt.year}, {h}:{dt.minute:02d} {ampm} ET"


def fmt_date(iso_date):
    d = datetime.strptime(iso_date, "%Y-%m-%d")
    return f"{MONTHS[d.month - 1]} {d.day}, {d.year}"


def short_url(url):
    m = re.match(r"https://([^/?]+)(/[^?]*)?(\?.*)?", url)
    if not m:
        return url[:40]
    host, path, query = m.group(1), m.group(2) or "", m.group(3)
    if query:
        return f"{host} (API query)"
    tail = path.rstrip("/").split("/")[-1]
    return f"{host}/.../{tail}" if path.count("/") > 2 else host + path


def ascii_safe(s):
    # Standard PDF fonts use WinAnsi; swap characters that would not render.
    return (str(s).replace("–", "-").replace("—", "-").replace("’", "'")
            .replace("“", '"').replace("”", '"').replace(" ", " "))


DATE_FORMATS = ("%Y-%m-%d", "%d %b %Y", "%m/%d/%Y", "%B %d, %Y", "%b %d, %Y")


def norm_date(value):
    """Accept the vendors' own date styles and return YYYY-MM-DD, or None if unparseable."""
    v = str(value or "").strip()
    if re.match(r"\d{4}-\d{2}-\d{2}T", v):          # MSRC: 2026-11-10T08:00:00-08:00 (keep the date as written)
        return v[:10]
    for f in DATE_FORMATS:
        try:
            return datetime.strptime(v, f).strftime("%Y-%m-%d")
        except ValueError:
            pass
    return None


# ---------- validation ----------
def validate_source(sid, src, notes):
    """Return (status, reason, clean_records). A source with no usable data is FAILED."""
    status = (src.get("status") or "FAILED").upper()
    reason = src.get("reason", "")
    for n in src.get("notes", []):
        notes.append(f"{sid}: {n}")
    if status == "FAILED":
        return "FAILED", reason or "error (no reason given)", []
    clean = []
    for r in src.get("records", []):
        missing = [f for f in REQUIRED if not str(r.get(f, "")).strip()]
        if missing:
            notes.append(f"{sid}: dropped a record missing {', '.join(missing)} (could not parse)")
            continue
        rd = norm_date(r["release_date"])
        if rd is None:
            notes.append(f"{sid}: dropped '{r['update_name']}', release date not parseable ({r['release_date']})")
            continue
        r = dict(r, release_date=rd)
        if r.get("last_updated"):
            r["last_updated"] = norm_date(r["last_updated"]) or str(r["last_updated"])
        host = re.sub(r"^https://", "", r["source_url"]).split("/")[0].split("?")[0]
        if not r["source_url"].startswith("https://") or host not in ALLOWED_DOMAINS.get(sid, ()):
            notes.append(f"{sid}: dropped '{r['update_name']}', source URL not on the official domain list")
            continue
        rec = dict(r)
        rec["severity"] = rec.get("severity") or "Not stated"
        rec["critical"] = rec["severity"].strip().lower() == "critical" or bool(rec.get("exploited"))
        rec["source_id"] = sid
        clean.append(rec)
    if not clean:
        return "FAILED", "no data found (nothing usable after parsing)", []
    return status if status in ("OK", "PARTIAL") else "OK", reason, clean


def build_queries(cfg):
    """Exact URLs for each source. MSRC URLs are percent-encoded so they also work as source links."""
    from urllib.parse import quote
    out = {}
    for s in cfg["sources"]:
        if s["id"] == "windows":
            out["windows"] = []
            for p in s["products"]:
                q = {}
                for name, tmpl in s["queries"].items():
                    raw = tmpl.format(base_url=s["base_url"], msrc_product=p["msrc_product"])
                    path, query = raw.split("?", 1)
                    enc = "&".join(k + "=" + quote(v, safe="") for k, v in
                                   (part.split("=", 1) for part in query.split("&")))
                    q[name] = path + "?" + enc.replace("%24", "$")
                out["windows"].append({"label": p["label"], "msrc_product": p["msrc_product"], "urls": q})
        else:
            out[s["id"]] = {"list_url": s["list_url"]}
    return out


def item_key(rec):
    return f"{rec['source_id']}|{rec['product']}|{rec['update_name']}"


# ---------- main ----------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    ap.add_argument("--fetched")
    ap.add_argument("--history")
    ap.add_argument("--out")
    ap.add_argument("--mode", default="official", choices=["official", "test"])
    ap.add_argument("--print-queries", action="store_true",
                    help="print the exact source URLs for this run from config.json, then exit")
    a = ap.parse_args()

    cfg = json.load(open(a.config))
    if a.print_queries:
        print(json.dumps(build_queries(cfg), indent=1))
        return
    if not (a.fetched and a.out):
        ap.error("--fetched and --out are required unless --print-queries is used")
    fetched = json.load(open(a.fetched))
    hist = json.load(open(a.history)) if a.history and os.path.exists(a.history) else None
    os.makedirs(a.out, exist_ok=True)

    tz = ZoneInfo(cfg["report"]["timezone"])
    run_dt = datetime.fromisoformat(fetched["run_started"]).astimezone(tz)
    run_date = run_dt.strftime("%Y-%m-%d")
    notes = [f"run: {n}" for n in fetched.get("run_notes", [])]

    # 1) validate each configured source (a configured source missing from fetched.json is FAILED)
    source_order = [s["id"] for s in cfg["sources"]]
    src_cfg = {s["id"]: s for s in cfg["sources"]}
    status, records = {}, []
    for sid in source_order:
        raw = fetched.get("sources", {}).get(sid)
        if raw is None:
            status[sid] = ("FAILED", "not checked (missing from run output)")
            continue
        st, reason, recs = validate_source(sid, raw, notes)
        status[sid] = (st, reason)
        records.extend(recs)

    # 2) compare against last run
    prev_items = copy.deepcopy(hist["items"]) if hist else {}
    items = copy.deepcopy(prev_items)
    labeled = []
    for rec in records:
        k = item_key(rec)
        old = prev_items.get(k)
        if old is None:
            label, note = "New", ""
        else:
            norm = lambda v: "" if v is None else str(v).strip()
            changed = [f for f in ("release_date", "severity", "last_updated")
                       if norm(rec.get(f)) != norm(old.get(f))]
            label = "New" if changed else "Previously reported"
            note = ("revised: " + ", ".join(changed)) if changed else ""
        rec.update(label=label, revision_note=note, date_retrieved=run_date,
                   first_seen=(old.get("first_seen") if old else None) or run_date)
        labeled.append(rec)
        entry = {f: rec.get(f) for f in ("source_id", "product", "update_name", "release_date", "severity",
                                         "source_url", "critical", "last_updated", "detail")}
        entry["first_seen"] = old["first_seen"] if old else run_date
        entry["last_seen"] = run_date
        entry["last_label"] = label
        items[k] = entry

    # products with nothing new (only for sources that returned data)
    product_labels = {}
    for s in cfg["sources"]:
        if s["id"] == "windows":
            product_labels[s["id"]] = [p["label"] for p in s["products"]]
        elif s["id"] == "ios":
            product_labels[s["id"]] = [l["label"] for l in s["tracked_lines"]]
        else:
            product_labels[s["id"]] = [s.get("product_label", s["name"])]
    no_change = []
    for sid in source_order:
        if status[sid][0] == "FAILED":
            continue
        for p in product_labels[sid]:
            if not any(r["product"] == p and r["label"] == "New" for r in labeled):
                no_change.append(p)
        for r in labeled:
            if r["source_id"] == sid and r["product"] not in product_labels[sid]:
                notes.append(f"{sid}: product label '{r['product']}' is not in config")

    new = [r for r in labeled if r["label"] == "New"]
    prev = [r for r in labeled if r["label"] == "Previously reported"]
    # priority order: critical first, then config source order, newest release first (stable two-pass sort)
    for group in (new, prev):
        group.sort(key=lambda r: r["release_date"], reverse=True)
        group.sort(key=lambda r: (not r["critical"], source_order.index(r["source_id"])))
    critical_new = [r for r in new if r["critical"]]
    failed = [src_cfg[s]["name"] for s in source_order if status[s][0] == "FAILED"]

    if new:
        top = new[0]
        top_action = src_cfg[top["source_id"]]["action_template"].format(
            update_name=top["update_name"], product=top["product"])
    elif failed:
        top_action = f"No new updates found; check {', '.join(failed)} by hand (retrieval failed)"
    else:
        top_action = "None today; no new updates since last run"

    status_line = " | ".join(
        f"{src_cfg[s]['name']}: {status[s][0]}" + (f" ({status[s][1]})" if status[s][0] != "OK" else "")
        for s in source_order)
    for s in source_order:
        if status[s][0] != "OK":
            notes.append(f"{src_cfg[s]['name']} {status[s][0]}: {status[s][1]}")

    if hist and hist.get("last_run"):
        last_run_txt = fmt_et(datetime.fromisoformat(hist["last_run"]).astimezone(tz))
        coverage = "Since last run: " + last_run_txt
    else:
        last_run_txt = None
        coverage = "First run (baseline): no earlier history, so every item is New"

    # status banner: the first thing a reader sees in the PDF and the email
    since = f" since last run ({last_run_txt})" if last_run_txt else ""
    if not last_run_txt:
        banner = ("baseline", f"FIRST RUN (BASELINE): all {len(new)} items are listed as new",
                  "There is no earlier history to compare against, so every update found today counts as new.")
    elif new:
        banner = ("critical" if critical_new else "new",
                  f"{len(new)} NEW UPDATE{'S' if len(new) != 1 else ''}{since}, {len(critical_new)} critical",
                  "New items are at the top of the table. Rows marked NOT NEW were already reported in an earlier summary.")
    elif failed:
        banner = ("warn", f"NO NEW UPDATES FOUND, but {', '.join(failed)} could not be checked",
                  "Check the failed source by hand. Every row in the table was already reported in an earlier summary.")
    else:
        banner = ("none", f"NO NEW UPDATES{since}",
                  "Nothing new to act on today. Every row in the table below was already reported in an earlier summary.")

    t = cfg["tracker"]
    generated_by = f"{t['name']} v{t['version']} | {t['build_path']} | {fetched.get('model', 'model not reported')}"
    counts = f"{len(new)} new update{'s' if len(new) != 1 else ''} | {len(critical_new)} critical"
    header = [
        ("Report title", cfg["report"]["title"]),
        ("Prepared for", cfg["report"]["prepared_for"]),
        ("Report date and time generated", fmt_et(run_dt)),
        ("Coverage window", coverage),
        ("At-a-glance counts", counts),
        ("Top action", top_action),
        ("Sources checked and status", status_line),
        ("Generated by", generated_by),
        ("Verification notice", cfg["report"]["verification_notice"]),
    ]
    priority_lines = [f"{src_cfg[r['source_id']]['action_template'].format(update_name=r['update_name'], product=r['product'])}"
                      f" (severity {r['severity']}{', exploitation reported by vendor' if r.get('exploited') else ''}; released {fmt_date(r['release_date'])})"
                      for r in critical_new]

    # 3) PDF, shrinking the table until it fits one page
    pdf_name = cfg["report"]["pdf_filename_format"].format(date=run_date)
    pdf_path = os.path.join(a.out, pdf_name)
    rows_all = [("new", r) for r in new] + [("prev", r) for r in prev]
    keep = len(rows_all)
    while True:
        build_pdf(pdf_path, header, priority_lines, rows_all[:keep], len(rows_all) - keep,
                  no_change, notes, cfg, banner)
        pages = len(PdfReader(pdf_path).pages)
        if pages == 1 or keep == 0:
            break
        keep -= 1
    if pages != 1:
        print("ERROR: summary does not fit on one page even with no table rows", file=sys.stderr)
        sys.exit(2)

    # 4) email text, recipients guard, HTML fallback
    recipients = cfg["email"]["test_to"] if a.mode == "test" else cfg["email"]["to"]
    for addr in recipients:
        dom = addr.split("@")[-1].lower()
        if any(dom == b or dom.endswith("." + b) for b in cfg["email"]["blocked_domains"]):
            print(f"ERROR: blocked recipient domain in config: {addr}", file=sys.stderr)
            sys.exit(3)
    subject = cfg["email"]["subject_format"].format(date=run_date, new=len(new), critical=len(critical_new))
    if a.mode == "test":
        subject = "[TEST] " + subject
    body = (f"{banner[1]}. {banner[2]}\n\n"
            f"{counts}. Top action: {top_action}.\n"
            f"Sources: {status_line}.\n"
            f"Full summary is in the attached PDF ({pdf_name}).")
    pdf_bytes = open(pdf_path, "rb").read()
    open(pdf_path + ".b64", "w").write(base64.b64encode(pdf_bytes).decode())
    open(os.path.join(a.out, "summary.html"), "w").write(
        build_html(header, priority_lines, rows_all, no_change, notes, banner))

    # 5) next history file
    runs = (hist or {}).get("runs", [])
    runs.append({"run_started": run_dt.isoformat(), "mode": a.mode, "new": len(new),
                 "critical": len(critical_new), "top_action": top_action,
                 "sources": {s: {"status": status[s][0], "reason": status[s][1]} for s in source_order},
                 "labels": {item_key(r): r["label"] for r in labeled}})
    new_hist = {"schema_version": 1, "tracker": f"{t['name']} v{t['version']}",
                "last_run": run_dt.isoformat(), "items": items, "runs": runs}
    prefix = ("test_" if a.mode == "test" else "") + cfg["storage"]["history_file_prefix"]
    hist_name = prefix + run_dt.strftime("%Y-%m-%dT%H%M") + ".json"
    open(os.path.join(a.out, hist_name), "w").write(json.dumps(new_hist, separators=(",", ":")))

    summary = {"subject": subject, "text": body, "to": recipients, "from_inbox": cfg["email"]["from_inbox"],
               "pdf_path": pdf_path, "pdf_filename": pdf_name, "pdf_bytes": len(pdf_bytes),
               "pdf_sha256": hashlib.sha256(pdf_bytes).hexdigest(), "pdf_pages": pages,
               "table_rows_shown": keep, "table_rows_total": len(rows_all),
               "history_file": os.path.join(a.out, hist_name), "new": len(new),
               "critical": len(critical_new), "top_action": top_action, "status_line": status_line,
               "labels": [{"key": item_key(r), "label": r["label"]} for r in labeled]}
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w"), indent=1)
    print(json.dumps(summary, indent=1))


BANNER_COLORS = {  # kind: (fill, border/text)
    "none": ("#E3F4E6", "#1E6B30"),
    "new": ("#FFF4D6", "#8A5A00"),
    "critical": ("#FBE3E3", "#9B1C1C"),
    "warn": ("#FFF4D6", "#8A5A00"),
    "baseline": ("#E6EEF8", "#1F3864"),
}


def display_label(r):
    if r["label"] == "Previously reported":
        return f"NOT NEW (first seen {fmt_date(r['first_seen'])})"
    return r["label"] + (f" ({r['revision_note']})" if r.get("revision_note") else "")


def build_pdf(path, header, priority_lines, rows, overflow, no_change, notes, cfg, banner):
    base = ParagraphStyle("b", fontName="Helvetica", fontSize=8, leading=10, alignment=TA_LEFT)
    small = ParagraphStyle("s", parent=base, fontSize=7, leading=8.6)
    bold = ParagraphStyle("bd", parent=base, fontName="Helvetica-Bold")
    h1 = ParagraphStyle("h1", parent=base, fontName="Helvetica-Bold", fontSize=14, leading=17)
    h2 = ParagraphStyle("h2", parent=base, fontName="Helvetica-Bold", fontSize=10, leading=13,
                        spaceBefore=6, spaceAfter=2, textColor=colors.HexColor("#1F3864"))
    P = lambda s, st=base: Paragraph(html.escape(ascii_safe(s)), st)

    doc = SimpleDocTemplate(path, pagesize=letter, leftMargin=0.5 * inch, rightMargin=0.5 * inch,
                            topMargin=0.45 * inch, bottomMargin=0.45 * inch,
                            title=cfg["report"]["title"], author=cfg["tracker"]["name"],
                            pageCompression=1)
    flow = [P(cfg["report"]["title"], h1), Spacer(1, 4)]

    fill, ink = BANNER_COLORS[banner[0]]
    b_big = ParagraphStyle("bb", parent=base, fontName="Helvetica-Bold", fontSize=15, leading=18,
                           textColor=colors.HexColor(ink))
    b_sub = ParagraphStyle("bs", parent=base, fontSize=9.5, leading=12, textColor=colors.HexColor(ink))
    bt = Table([[P(banner[1], b_big)], [P(banner[2], b_sub)]], colWidths=[7.5 * inch])
    bt.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor(fill)),
        ("BOX", (0, 0), (-1, -1), 1.6, colors.HexColor(ink)),
        ("LEFTPADDING", (0, 0), (-1, -1), 9),
        ("TOPPADDING", (0, 0), (0, 0), 7), ("BOTTOMPADDING", (0, 0), (0, 0), 1),
        ("TOPPADDING", (0, 1), (0, 1), 1), ("BOTTOMPADDING", (0, 1), (0, 1), 7)]))
    flow += [bt, Spacer(1, 6)]

    ht = Table([[P(k, bold), P(v)] for k, v in header], colWidths=[1.9 * inch, 5.6 * inch])
    ht.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#9AA5B1")),
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#E8EEF5")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    flow.append(ht)

    flow.append(P("1. Priority actions", h2))
    for line in (priority_lines or ["No critical items in this run."]):
        flow.append(P("- " + line))

    flow.append(P("2. New updates by product", h2))
    new_rows = [r for kind, r in rows if kind == "new"]
    old_rows = [r for kind, r in rows if kind == "prev"]
    if not new_rows and not overflow:
        no_new = ParagraphStyle("nn", parent=base, fontName="Helvetica-Bold", fontSize=10, leading=13,
                                textColor=colors.HexColor(BANNER_COLORS["none"][1]), spaceAfter=3)
        flow.append(P("New this run: none. " + cfg["report"]["no_new_text"], no_new))
    if rows:
        cols = ("Product", "Update / build", "Released", "Severity", "Retrieved", "Label", "Source")
        data = [[P(c, bold) for c in cols]]
        style = [("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#9AA5B1")),
                 ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E8EEF5")),
                 ("VALIGN", (0, 0), (-1, -1), "TOP"),
                 ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]
        sec = ParagraphStyle("sec", parent=base, fontName="Helvetica-Bold", fontSize=8.5, leading=11)

        def section_row(text, fill, ink):
            i = len(data)
            data.append([P(text, ParagraphStyle("s" + str(i), parent=sec, textColor=colors.HexColor(ink)))]
                        + [""] * (len(cols) - 1))
            style.extend([("SPAN", (0, i), (-1, i)), ("BACKGROUND", (0, i), (-1, i), colors.HexColor(fill))])

        def item_row(r, old):
            i = len(data)
            link = (f'<link href="{html.escape(r["source_url"])}" color="{"#4A6FA5" if old else "blue"}">'
                    f'{html.escape(short_url(r["source_url"]))}</link>')
            lab_style = ParagraphStyle("l" + str(i), parent=small, fontName="Helvetica-Bold")
            data.append([P(r["product"], small), P(r["update_name"], small), P(r["release_date"], small),
                         P(r["severity"], small), P(r["date_retrieved"], small), P(display_label(r), lab_style),
                         Paragraph(link, small)])
            if old:
                style.extend([("TEXTCOLOR", (0, i), (-1, i), colors.HexColor("#6B6B6B")),
                              ("BACKGROUND", (0, i), (-1, i), colors.HexColor("#F4F4F4"))])

        if new_rows:
            section_row(f"NEW THIS RUN ({len(new_rows)})", "#FFF4D6", "#8A5A00")
            for r in new_rows:
                item_row(r, False)
        if old_rows:
            section_row("PREVIOUSLY REPORTED: NOT NEW, listed for reference only", "#DADADA", "#333333")
            for r in old_rows:
                item_row(r, True)
        tbl = Table(data, colWidths=[1.05 * inch, 1.5 * inch, 0.7 * inch, 0.66 * inch,
                                     0.7 * inch, 1.15 * inch, 1.74 * inch], repeatRows=1)
        tbl.setStyle(TableStyle(style))
        flow.append(tbl)
    if overflow:
        flow.append(P(f"{overflow} additional items; see source links.", bold))

    flow.append(P("3. No change", h2))
    flow.append(P(", ".join(no_change) if no_change else "None (every product returned something new, or its source failed)."))

    flow.append(P("4. Source notes", h2))
    for n in (notes or ["No retrieval errors, retries, or parsing problems."]):
        flow.append(P("- " + n, small))
    doc.build(flow)


def build_html(header, priority_lines, rows, no_change, notes, banner):
    e = lambda s: html.escape(str(s))
    fill, ink = BANNER_COLORS[banner[0]]
    out = ["<div style='font-family:Arial,sans-serif;font-size:12px;max-width:760px'>",
           f"<div style='background:{fill};border:2px solid {ink};color:{ink};padding:10px 12px;margin-bottom:10px'>"
           f"<div style='font-size:20px;font-weight:bold'>{e(banner[1])}</div><div>{e(banner[2])}</div></div>",
           "<table style='border-collapse:collapse' border='1' cellpadding='3'>"]
    out += [f"<tr><td><b>{e(k)}</b></td><td>{e(v)}</td></tr>" for k, v in header]
    out.append("</table><h3>1. Priority actions</h3><ul>")
    out += [f"<li>{e(l)}</li>" for l in (priority_lines or ["No critical items in this run."])]
    out.append("</ul><h3>2. New updates by product</h3><table style='border-collapse:collapse' border='1' cellpadding='3'>"
               "<tr><th>Product</th><th>Update / build</th><th>Released</th><th>Severity</th><th>Retrieved</th><th>Label</th><th>Source</th></tr>")
    shown = None
    for kind, r in rows:
        if kind != shown:
            shown = kind
            title, bg = (("NEW THIS RUN", "#FFF4D6") if kind == "new"
                         else ("PREVIOUSLY REPORTED: NOT NEW, listed for reference only", "#DADADA"))
            out.append(f"<tr><td colspan='7' style='background:{bg};font-weight:bold'>{e(title)}</td></tr>")
        tr = "<tr style='color:#6B6B6B;background:#F4F4F4'>" if kind == "prev" else "<tr>"
        out.append(f"{tr}<td>{e(r['product'])}</td><td>{e(r['update_name'])}</td><td>{e(r['release_date'])}</td>"
                   f"<td>{e(r['severity'])}</td><td>{e(r['date_retrieved'])}</td><td><b>{e(display_label(r))}</b></td>"
                   f"<td><a href='{e(r['source_url'])}'>{e(short_url(r['source_url']))}</a></td></tr>")
    out.append(f"</table><h3>3. No change</h3><p>{e(', '.join(no_change) or 'None')}</p><h3>4. Source notes</h3><ul>")
    out += [f"<li>{e(n)}</li>" for n in (notes or ["No retrieval errors, retries, or parsing problems."])]
    out.append("</ul></div>")
    return "".join(out)


if __name__ == "__main__":
    main()
