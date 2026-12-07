#!/usr/bin/env python3
"""A4 CPA Firm Rate Tracker v1.0 (Path B helper script, reused and adapted from Lab 6 tracker.py).

Change log: Dec. 1, 2026 (before the Dec. 2 run): each value history reading now also stores id, item, and unit
(A4 Part 2 reading fields). No other behavior changed. Original kept in Drive as value_tracker_v1.0_backup.py.

The Cowork task fetches the official sources and writes fetched.json (live mode), or this script
builds fetched.json from fixtures.json (test mode). This script then does the deterministic parts:
  1. map source fields to items and validate values
  2. compare with the value history -> New / Changed / No change / Failed
  3. check every item against the trigger rule in config.json -> handoff file (escalations_*.json)
  4. build the one-page PDF summary, email subject/body, and the next history file

Usage:
  python3 value_tracker.py --config config.json --print-queries [--now ISO]
  python3 value_tracker.py --config config.json --fixtures fixtures.json --fixture-run T2_case1 --emit-fetched fetched.json --now ISO --model "Claude Opus 5.5"
  python3 value_tracker.py --config config.json --reference reference.csv --fetched fetched.json [--history prev.json] --out out --mode official|test [--fixtures fixtures.json]
"""
import argparse, base64, copy, hashlib, json, os, sys
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a4_common import (P, banner, build_pdf, chg, evaluate_rule, fmt_et, grid_table, items_by_id, kv_table,
                       link, load_json, load_reference, norm_date, page_count, pct, prior_values,
                       recipients_ok, rule_fired_text, short_url, to_num, Spacer)


def print_queries(cfg, now):
    tz = ZoneInfo(cfg["report"]["timezone"])
    now = (datetime.fromisoformat(now) if now else datetime.now(tz)).astimezone(tz)
    prev_month = (now.replace(day=1) - timedelta(days=1))
    t = cfg["sources"]["treasury_par_yield"]
    s = cfg["sources"]["nyfed_sofr"]
    start = (now - timedelta(days=s["lookback_days"])).strftime("%Y-%m-%d")
    out = {
        "treasury_par_yield": {
            "current_month_url": t["url_template"].format(yyyymm=now.strftime("%Y%m")),
            "previous_month_url": t["url_template"].format(yyyymm=prev_month.strftime("%Y%m")),
            "fields": [i["field"] for i in cfg["items"] if i["source"] == "treasury_par_yield"],
            "as_of_field": t["as_of_field"], "rule": t["rule"]},
        "nyfed_sofr": {
            "url": s["url_template"].format(start=start, end=now.strftime("%Y-%m-%d")),
            "fields": [i["field"] for i in cfg["items"] if i["source"] == "nyfed_sofr"],
            "as_of_field": s["as_of_field"], "rule": s["rule"]},
    }
    print(json.dumps(out, indent=1))


def emit_fixture(cfg, fixtures, run_name, now, model, path):
    run = fixtures["runs"][run_name]
    items = items_by_id(cfg)
    fetched = {"run_started": now, "model": model, "fixture_run": run_name, "fixture_label": run["label"],
               "run_notes": [f"TEST MODE: values are SIMULATED from fixtures.json run {run_name}. {run['label']}"],
               "sources": {}}
    for sid in cfg["sources"]:
        vals = {items[i]["field"]: v for i, v in run["values"].items() if items[i]["source"] == sid}
        fetched["sources"][sid] = {"status": "OK", "reason": "", "url": f"fixture:fixtures.json#{run_name}",
                                   "as_of": run["as_of"], "values": vals, "notes": []}
    json.dump(fetched, open(path, "w"), indent=1)
    print(json.dumps({"emitted": path, "fixture_run": run_name}, indent=1))


def seed_history(cfg, fixtures):
    seed = fixtures.get("seed_history")
    if not seed:
        return None
    readings = {}
    items = items_by_id(cfg)
    for item_id, v in seed["values"].items():
        readings[item_id] = [{"id": item_id, "item": items[item_id]["item"], "value": to_num(v), "unit": items[item_id]["unit"],
                              "as_of": d, "retrieved": d, "run_id": "fixture-seed",
                              "source_url": "fixture:fixtures.json#seed_history", "label": "seed"} for d in seed["as_of_dates"]]
    return {"schema_version": 1, "tracker": "seed", "last_run": None, "readings": readings, "runs": []}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    ap.add_argument("--reference")
    ap.add_argument("--fetched")
    ap.add_argument("--history")
    ap.add_argument("--out")
    ap.add_argument("--mode", default="official", choices=["official", "test"])
    ap.add_argument("--fixtures")
    ap.add_argument("--fixture-run")
    ap.add_argument("--emit-fetched")
    ap.add_argument("--now")
    ap.add_argument("--model", default="model not reported")
    ap.add_argument("--print-queries", action="store_true")
    a = ap.parse_args()
    cfg = load_json(a.config)

    if a.print_queries:
        return print_queries(cfg, a.now)
    if a.emit_fetched:
        return emit_fixture(cfg, load_json(a.fixtures), a.fixture_run, a.now, a.model, a.emit_fetched)
    if not (a.reference and a.fetched and a.out):
        ap.error("--reference, --fetched and --out are required for a tracker run")

    os.makedirs(a.out, exist_ok=True)
    tz = ZoneInfo(cfg["report"]["timezone"])
    fetched = load_json(a.fetched)
    ref = load_reference(a.reference)
    test = a.mode == "test"
    if test and not fetched.get("fixture_run"):
        print("ERROR: test mode needs fetched.json built from fixtures (--emit-fetched)", file=sys.stderr)
        sys.exit(2)
    hist = load_json(a.history) if a.history and os.path.exists(a.history) else None
    if hist is None and test and a.fixtures:
        hist = seed_history(cfg, load_json(a.fixtures))
    run_dt = datetime.fromisoformat(fetched["run_started"]).astimezone(tz)
    run_date = run_dt.strftime("%Y-%m-%d")
    run_id = run_dt.strftime("%Y-%m-%dT%H%M")
    notes = [f"Run note: {n}" for n in fetched.get("run_notes", [])]

    # 1) source status
    src_status = {}
    for sid, scfg in cfg["sources"].items():
        s = fetched.get("sources", {}).get(sid)
        if s is None:
            src_status[sid] = ("FAILED", "not checked (missing from run output)")
        elif str(s.get("status", "FAILED")).upper() != "OK":
            src_status[sid] = ("FAILED", s.get("reason") or "error (no reason given)")
        else:
            src_status[sid] = ("OK", "")
        for n in (s or {}).get("notes", []):
            notes.append(f"{scfg['name']}: {n}")

    # 2) readings and labels
    readings, items_out = copy.deepcopy((hist or {}).get("readings", {})), []
    for it in cfg["items"]:
        s = fetched.get("sources", {}).get(it["source"]) or {}
        rec = {"id": it["id"], "item": it["item"], "unit": it["unit"], "source_id": it["source"],
               "source_name": cfg["sources"][it["source"]]["name"], "source_url": s.get("url") or "Not stated",
               "as_of": norm_date(s.get("as_of")) or "Not stated", "date_retrieved": run_date, "value": None}
        if src_status[it["source"]][0] == "FAILED":
            rec.update(label="Failed", reason=src_status[it["source"]][1])
        else:
            v = to_num((s.get("values") or {}).get(it["field"]))
            if v is None:
                rec.update(label="Failed", reason=f"no data found (field {it['field']} missing or not a number)")
                notes.append(f"{rec['source_name']}: no usable value for {it['id']} (field {it['field']}).")
            else:
                rec["value"] = v
                prev = (hist or {}).get("readings", {}).get(it["id"], [])
                prev = [r for r in prev if r.get("value") is not None]
                if not prev:
                    rec["label"] = "New"
                else:
                    last = prev[-1]
                    rec["previous_value"], rec["previous_as_of"] = last["value"], last.get("as_of")
                    d = round(v - last["value"], 4)
                    if abs(d) < 1e-9:
                        rec["label"] = "No change"
                        if last.get("as_of") == rec["as_of"]:
                            rec["note"] = "source as-of date unchanged since last run"
                    else:
                        rec.update(label="Changed", change_pp=d,
                                   change_pct=round(d / last["value"] * 100, 2) if last["value"] else None)
        items_out.append(rec)

    # 3) trigger rule (read from config) -> handoff
    handoff = []
    for rec in items_out:
        if rec["value"] is None:
            continue
        priors = prior_values(hist, rec["id"], rec["as_of"], max(c.get("prior_readings", 0) for c in cfg["trigger_rule"]["conditions"]))
        met, conds = evaluate_rule(cfg, ref.get(rec["id"]), rec["value"], priors)
        rec["trigger_met"], rec["conditions"] = met, conds
        if met:
            handoff.append({"item_id": rec["id"], "item": rec["item"], "unit": rec["unit"],
                            "previous_value": rec.get("previous_value"), "current_value": rec["value"],
                            "conditions": conds, "trigger_text": rule_fired_text(conds),
                            "source_id": rec["source_id"], "source_name": rec["source_name"],
                            "source_url": rec["source_url"], "as_of": rec["as_of"], "date_retrieved": run_date,
                            "run_id": run_id, "mode": a.mode, "fixture_run": fetched.get("fixture_run")})
    for rec in items_out:
        if rec["value"] is not None and rec["id"] not in ref:
            notes.append(f"{rec['id']}: No matching item in reference file (trigger rule cannot be met).")

    # append this run's readings to history
    for rec in items_out:
        if rec["value"] is not None:
            readings.setdefault(rec["id"], []).append(
                {"id": rec["id"], "item": rec["item"], "value": rec["value"], "unit": rec["unit"],
                 "as_of": rec["as_of"], "retrieved": run_dt.isoformat(), "run_id": run_id,
                 "source_url": rec["source_url"], "label": rec["label"]})

    changed = [r for r in items_out if r["label"] == "Changed"]
    new = [r for r in items_out if r["label"] == "New"]
    nochange = [r for r in items_out if r["label"] == "No change"]
    failed_src = [(cfg["sources"][sid]["name"], why) for sid, (st, why) in src_status.items() if st == "FAILED"]
    if any(r["source_id"] == "nyfed_sofr" and r["value"] is not None for r in items_out) and not test:
        notes.append(cfg["sources"]["nyfed_sofr"]["attribution"])
    for r in nochange:
        if r.get("note"):
            notes.append(f"{r['id']}: {r['note']} ({r['as_of']}).")

    # 4) summary PDF
    t = cfg["tracker"]
    coverage = ("Since last run: " + fmt_et(datetime.fromisoformat(hist["last_run"]).astimezone(tz))
                if hist and hist.get("last_run") else
                ("First run (baseline): no earlier history" if not test else "Since simulated seed history (5 prior readings in fixtures.json)"))
    counts = f"{len(changed)} changed | {len(handoff)} escalated"
    title = cfg["report"]["title"] + (" (TEST)" if test else "")
    header = [("Report title", title)]
    if test:
        header.append(("Mode", "TEST: simulated readings from fixtures.json, not live data"))
    header += [("Prepared for", cfg["report"]["prepared_for"]),
               ("Report date and time generated", fmt_et(run_dt)),
               ("Coverage window", coverage),
               ("At-a-glance counts", counts),
               ("Failed retrievals", "; ".join(f"{n}: FAILED ({w})" for n, w in failed_src) or "None"),
               ("Generated by", f"{t['name']} v{t['version']} | {t['build_path']} | {fetched.get('model', 'model not reported')}"),
               ("Verification notice", cfg["report"]["verification_notice"])]
    if failed_src:
        ban, color = f"SOURCE FAILED: {len(failed_src)} source(s) could not be read. See Failed retrievals.", "#B45309"
    elif handoff:
        ban, color = f"{len(handoff)} ESCALATED to the escalation agent | {len(changed)} changed", "#B91C1C"
    elif changed:
        ban, color = f"{len(changed)} CHANGED since last run | 0 escalated", "#B45309"
    elif new and not changed and len(new) == len(items_out):
        ban, color = "FIRST RUN (BASELINE): every item is New", "#1D4ED8"
    else:
        ban, color = "NO CHANGES since last run | 0 escalated", "#15803D"
    if test:
        ban = "TEST | " + ban

    def flow(max_rows):
        f = [P(title, "h1"), Spacer(1, 3), banner(ban, color), Spacer(1, 4), kv_table(header)]
        f.append(P("1. Escalated items", "h2"))
        if handoff:
            rows = [[h["item"], pct(h["previous_value"]), pct(h["current_value"]), h["trigger_text"]] for h in handoff]
            f.append(grid_table(["Item", "Previous", "Current", "Trigger rule conditions met"], rows, [1.6, 0.7, 0.7, 4.5]))
            f.append(P("Handed to the Rate Watch Escalation Agent. It checks the escalation log for duplicates before drafting.", "small"))
        else:
            f.append(P("None. No item met the trigger rule this run."))
        f.append(P("2. Changes by item", "h2"))
        rows_src = changed + new
        if rows_src:
            rows = []
            for r in rows_src[:max_rows]:
                if r["label"] == "Changed":
                    rows.append([r["item"], pct(r["previous_value"]), pct(r["value"]), chg(r["change_pp"]),
                                 f"{r['change_pct']:+.2f}%" if r.get("change_pct") is not None else "Not stated",
                                 r["as_of"], link(r["source_url"], short_url(r["source_url"]))])
                else:
                    rows.append([r["item"], "None (New, first reading)", pct(r["value"]), "New", "New",
                                 r["as_of"], link(r["source_url"], short_url(r["source_url"]))])
            f.append(grid_table(["Item", "Previous value", "Current value", "Change", "Percent", "As of (source)", "Source"],
                                rows, [1.45, 0.95, 0.75, 1.05, 0.6, 0.75, 1.95]))
            if len(rows_src) > max_rows:
                f.append(P(f"{len(rows_src) - max_rows} additional items; see the value history file.", "bold"))
        else:
            f.append(P("No item changed since last run."))
        f.append(P("3. No change", "h2"))
        f.append(P("; ".join(f"{r['item']} {pct(r['value'])} (as of {r['as_of']})" for r in nochange) or "None."))
        f.append(P("4. Source notes", "h2"))
        allnotes = notes + [f"{r['id']} Failed: {r.get('reason')}" for r in items_out if r["label"] == "Failed"]
        for n in (allnotes or ["No retrieval errors, retries, or parsing problems."]):
            f.append(P("- " + n, "small"))
        return f

    pdf_name = cfg["report"]["pdf_filename_format"].format(date=run_date)
    pdf_path = os.path.join(a.out, pdf_name)
    max_rows = len(items_out)
    while True:
        build_pdf(pdf_path, flow(max_rows), title)
        pages = page_count(pdf_path)
        if pages == 1 or max_rows == 0:
            break
        max_rows -= 1
    if pages != 1:
        print("ERROR: summary does not fit on one page", file=sys.stderr)
        sys.exit(2)

    # 5) email (summaries go to Tallon only)
    to = cfg["email"]["summary_to"]
    ok, bad = recipients_ok(to, cfg["email"]["blocked_domains"])
    if not ok or any(x in to for x in cfg["email"]["summary_never_to"]):
        print(f"ERROR: summary recipient not allowed: {bad or to}", file=sys.stderr)
        sys.exit(3)
    subject = cfg["email"]["subject_format"].format(date=run_date, changed=len(changed), escalated=len(handoff))
    if test:
        subject = cfg["email"]["test_subject_prefix"] + subject
    body = (("TEST MODE (simulated readings). " if test else "") + f"{counts}. "
            + (f"Escalated: {', '.join(h['item_id'] for h in handoff)}. " if handoff else "No item met the trigger rule. ")
            + ("Failed: " + "; ".join(f"{n} ({w})" for n, w in failed_src) + ". " if failed_src else "")
            + f"\nFull summary is in the attached PDF ({pdf_name}).")
    pdf_bytes = open(pdf_path, "rb").read()
    open(pdf_path + ".b64", "w").write(base64.b64encode(pdf_bytes).decode())

    # 6) handoff + history files
    pre = (cfg["storage"]["test_prefix"] if test else "")
    handoff_name = pre + cfg["storage"]["handoff_file_prefix"] + run_id + ".json"
    json.dump(handoff, open(os.path.join(a.out, handoff_name), "w"), separators=(",", ":"))
    runs = (hist or {}).get("runs", []) + [{
        "run_id": run_id, "run_started": run_dt.isoformat(), "mode": a.mode, "fixture_run": fetched.get("fixture_run"),
        "changed": len(changed), "escalated": len(handoff), "handoff_file": handoff_name,
        "sources": {k: {"status": v[0], "reason": v[1]} for k, v in src_status.items()},
        "labels": {r["id"]: r["label"] for r in items_out}}]
    new_hist = {"schema_version": 1, "tracker": f"{t['name']} v{t['version']}", "last_run": run_dt.isoformat(),
                "readings": readings, "runs": runs}
    hist_name = pre + cfg["storage"]["history_file_prefix"] + run_id + ".json"
    json.dump(new_hist, open(os.path.join(a.out, hist_name), "w"), separators=(",", ":"))

    summary = {"subject": subject, "text": body, "to": to, "from_inbox": cfg["email"]["from_inbox"],
               "pdf_path": pdf_path, "pdf_filename": pdf_name, "pdf_bytes": len(pdf_bytes),
               "pdf_sha256": hashlib.sha256(pdf_bytes).hexdigest(), "pdf_pages": pages,
               "history_file": os.path.join(a.out, hist_name), "handoff_file": os.path.join(a.out, handoff_name),
               "changed": len(changed), "escalated": len(handoff), "handoff_entries": len(handoff),
               "failed_sources": failed_src, "labels": {r["id"]: r["label"] for r in items_out},
               "values": {r["id"]: r["value"] for r in items_out}}
    assert summary["escalated"] == summary["handoff_entries"]
    json.dump(summary, open(os.path.join(a.out, "summary.json"), "w"), indent=1)
    print(json.dumps(summary, indent=1))


if __name__ == "__main__":
    main()
