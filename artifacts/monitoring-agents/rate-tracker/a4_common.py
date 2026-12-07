"""Shared helpers for the A4 CPA Firm Rate Tracker and the Rate Watch Escalation Agent (Path B).

Both agents import this file so the trigger rule is evaluated the same way in both places.
All thresholds come from config.json; nothing here hard-codes an item, source, or threshold.
"""
import csv, html, json, re
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

DAYS = ["Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat.", "Sun."]
MONTHS = ["Jan.", "Feb.", "March", "April", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."]
EPS = 1e-9


# ---------- time and number formatting ----------
def fmt_et(dt):
    """Tue., Dec. 1, 2026, 7:04 a.m. ET"""
    h = dt.hour % 12 or 12
    ampm = "a.m." if dt.hour < 12 else "p.m."
    return f"{DAYS[dt.weekday()]}, {MONTHS[dt.month - 1]} {dt.day}, {dt.year}, {h}:{dt.minute:02d} {ampm} ET"


def fmt_day(d):
    """Thu., Dec. 3, 2026"""
    return f"{DAYS[d.weekday()]}, {MONTHS[d.month - 1]} {d.day}, {d.year}"


def pct(v):
    return "Not stated" if v is None else f"{v:.2f}%"


def chg(d):
    return f"{d:+.2f} pp ({d * 100:+.0f} bp)"


def to_num(s):
    try:
        return float(str(s).strip().replace("%", ""))
    except (TypeError, ValueError):
        return None


def ascii_safe(s):
    return (str(s).replace("–", "-").replace("—", "-").replace("’", "'")
            .replace("“", '"').replace("”", '"').replace(" ", " "))


def norm_date(value):
    """Vendor date styles -> YYYY-MM-DD (or None)."""
    v = str(value or "").strip()
    if re.match(r"\d{4}-\d{2}-\d{2}", v):
        return v[:10]
    for f in ("%m/%d/%Y", "%d %b %Y", "%B %d, %Y", "%b %d, %Y"):
        try:
            return datetime.strptime(v, f).strftime("%Y-%m-%d")
        except ValueError:
            pass
    return None


def add_business_days(d, n):
    while n > 0:
        d += timedelta(days=1)
        if d.weekday() < 5:
            n -= 1
    return d


def short_url(url):
    if url.startswith("fixture:"):
        return "SIMULATED (" + url.split(":", 1)[1] + ")"
    m = re.match(r"https://([^/?]+)(/[^?]*)?(\?.*)?", url)
    if not m:
        return url[:40]
    host, query = m.group(1), m.group(3)
    return f"{host} (" + ("API/feed query" if query else (m.group(2) or "/")) + ")"


# ---------- config and reference ----------
def load_json(path):
    with open(path) as f:
        return json.load(f)


def load_reference(path):
    with open(path, newline="") as f:
        return {r["item_id"].strip(): r for r in csv.DictReader(f)}


def items_by_id(cfg):
    return {i["id"]: i for i in cfg["items"]}


# ---------- value history and trigger rule ----------
def prior_values(history, item_id, current_as_of, n):
    """Values from earlier readings with an earlier as-of date (one per as-of date, newest kept), oldest first."""
    by_date = {}
    for r in (history or {}).get("readings", {}).get(item_id, []):
        if r.get("as_of") and current_as_of and r["as_of"] < current_as_of and r.get("value") is not None:
            by_date[r["as_of"]] = r["value"]
    dates = sorted(by_date)[-n:]
    return [by_date[d] for d in dates]


def evaluate_rule(cfg, ref_row, value, priors):
    """Return (met, condition_results). Every threshold comes from config.json or the reference file."""
    rule = cfg["trigger_rule"]
    out = {}
    for c in rule["conditions"]:
        if c["type"] == "abs_move_from_prior_average":
            used = priors[-c["prior_readings"]:]
            if len(used) < c["min_prior_readings"]:
                out[c["id"]] = {"met": False, "label": c["label"], "prior_readings_used": len(used),
                                "detail": f"not enough history ({len(used)} earlier readings)"}
                continue
            avg = sum(used) / len(used)
            move = value - avg
            out[c["id"]] = {"met": abs(move) + EPS >= c["threshold"], "label": c["label"],
                            "prior_average": round(avg, 4), "move_pp": round(move, 4),
                            "threshold_pp": c["threshold"], "prior_readings_used": len(used)}
        elif c["type"] == "reference_threshold":
            if ref_row is None:
                out[c["id"]] = {"met": False, "label": c["label"], "detail": "No matching item in reference file"}
                continue
            target = to_num(ref_row.get(c["reference_column"]))
            if target is None:
                out[c["id"]] = {"met": False, "label": c["label"],
                                "detail": f"no numeric target in reference file ('{ref_row.get(c['reference_column'])}')"}
                continue
            ok = {">=": value + EPS >= target, "<=": value - EPS <= target}[c["operator"]]
            out[c["id"]] = {"met": ok, "label": c["label"], "target": target, "operator": c["operator"]}
        else:
            raise ValueError("unknown condition type " + c["type"])
    vals = [r["met"] for r in out.values()]
    met = all(vals) if rule["logic"] == "AND" else any(vals)
    return met, out


def rule_fired_text(conds):
    """Short text like: Rate 0.10 pp above its 5-reading average (4.50%) AND at or above the 4.45% target."""
    parts = []
    for cid, c in conds.items():
        if "prior_average" in c:
            word = "above" if c["move_pp"] >= 0 else "below"
            parts.append(f"{abs(c['move_pp']):.2f} pp ({abs(c['move_pp']) * 100:.0f} bp) {word} its "
                         f"{c['prior_readings_used']}-reading average of {c['prior_average']:.2f}% (threshold {c['threshold_pp']:.2f} pp)")
        elif "target" in c:
            parts.append(f"{'at or above' if c['operator'] == '>=' else 'at or below'} the {c['target']:.2f}% target/budget in the reference file")
        else:
            parts.append(c.get("detail", cid))
    return " AND ".join(parts)


# ---------- PDF helpers ----------
STY = {
    "base": ParagraphStyle("b", fontName="Helvetica", fontSize=8.5, leading=10.5),
    "small": ParagraphStyle("s", fontName="Helvetica", fontSize=7.3, leading=8.8),
    "bold": ParagraphStyle("bd", fontName="Helvetica-Bold", fontSize=8.5, leading=10.5),
    "h1": ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=14, leading=17),
    "h2": ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=10, leading=13, spaceBefore=6, spaceAfter=2,
                         textColor=colors.HexColor("#1F3864")),
}


def P(text, style="base"):
    return Paragraph(html.escape(ascii_safe(text)), STY[style])


def link(url, text=None, style="small"):
    return Paragraph(f'<link href="{html.escape(url)}" color="blue">{html.escape(ascii_safe(text or url))}</link>', STY[style])


def banner(text, color_hex):
    t = Table([[Paragraph(f'<font color="white"><b>{html.escape(ascii_safe(text))}</b></font>', STY["base"])]],
              colWidths=[7.5 * inch])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor(color_hex)),
                           ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    return t


def kv_table(rows):
    t = Table([[P(k, "bold"), v if not isinstance(v, str) else P(v)] for k, v in rows],
              colWidths=[1.9 * inch, 5.6 * inch])
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#9AA5B1")),
                           ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#E8EEF5")),
                           ("VALIGN", (0, 0), (-1, -1), "TOP"),
                           ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 2)]))
    return t


def grid_table(header, rows, widths, gray_rows=()):
    data = [[P(h, "bold") for h in header]] + [[c if not isinstance(c, str) else P(c, "small") for c in r] for r in rows]
    style = [("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#9AA5B1")),
             ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E8EEF5")),
             ("VALIGN", (0, 0), (-1, -1), "TOP"),
             ("TOPPADDING", (0, 0), (-1, -1), 1.5), ("BOTTOMPADDING", (0, 0), (-1, -1), 1.5)]
    for i in gray_rows:
        style.append(("TEXTCOLOR", (0, i + 1), (-1, i + 1), colors.HexColor("#555555")))
    t = Table(data, colWidths=[w * inch for w in widths], repeatRows=1)
    t.setStyle(TableStyle(style))
    return t


def build_pdf(path, flow, title):
    doc = SimpleDocTemplate(path, pagesize=letter, leftMargin=0.5 * inch, rightMargin=0.5 * inch,
                            topMargin=0.45 * inch, bottomMargin=0.45 * inch, title=title,
                            author="CPA Firm Rate Tracker", pageCompression=1)
    doc.build(flow)


def page_count(path):
    from pypdf import PdfReader
    return len(PdfReader(path).pages)


def recipients_ok(addresses, blocked_domains):
    for a in addresses:
        dom = a.split("@")[-1].lower().strip(">").strip()
        if any(dom == b or dom.endswith("." + b) for b in blocked_domains):
            return False, a
    return True, None


def email_of(sender):
    m = re.search(r"<([^>]+)>", sender or "")
    return (m.group(1) if m else (sender or "")).strip().lower()
