#!/usr/bin/env python3
"""A4 Rate Watch Escalation Agent v1.0 (Path B helper script).

The Cowork escalation task calls these steps in order. The model does the fetching and emailing;
this script makes every decision that must be repeatable (duplicates, re-trigger, rule re-check,
approver check, reminders) and builds the memo PDFs.

  prepare  : read unprocessed handoff files, apply the re-trigger rule against the escalation log
  draft    : re-check the rule with re-fetched values, assign notice IDs, build DRAFT memo PDFs
  record   : log a send (drafted / final_sent / reminder_sent)
  review   : read replies on each open draft thread -> approve / reject / ignore / remind
  export-csv : escalation log as CSV (for the submission)
"""
import argparse, base64, csv, json, os, re, sys
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from a4_common import (P, Spacer, add_business_days, banner, build_pdf, chg, email_of, evaluate_rule, fmt_day,
                       fmt_et, grid_table, items_by_id, kv_table, link, load_json, load_reference, page_count,
                       pct, prior_values, recipients_ok, rule_fired_text, short_url, to_num)

OPEN = ("Drafted", "Reminder sent")


def now_et(cfg, now):
    tz = ZoneInfo(cfg["report"]["timezone"])
    return (datetime.fromisoformat(now) if now else datetime.now(tz)).astimezone(tz)


def new_log(mode):
    return {"schema_version": 1, "mode": mode, "notices": [], "skips": [], "ignored_replies": [],
            "processed_handoffs": [], "processed_messages": []}


def ev(notice, at, event, detail=""):
    notice.setdefault("events", []).append({"at": at, "event": event, "detail": detail})


# ---------------------------------------------------------------- prepare
def retrigger_met(cfg, ref, hist, notice, entry):
    """Re-trigger rule from config.json: (a) fell below target after the notice and meets the rule again,
    or (b) moved at least further_move_threshold past the value that fired the notice, same direction."""
    rr = cfg["retrigger_rule"]
    target = to_num((ref.get(entry["item_id"]) or {}).get("target_or_budget"))
    after = [r for r in (hist or {}).get("readings", {}).get(entry["item_id"], [])
             if r.get("retrieved", "") > notice["created_at"] and r.get("value") is not None]
    if target is not None and any(r["value"] < target for r in after):
        return True, "value fell below the target after the last notice and now meets the rule again"
    orig = notice["current_value"]
    move = entry["current_value"] - orig
    orig_dir = (notice.get("trigger_values", {}).get("C1_move_vs_average", {}) or {}).get("move_pp", 0)
    same_dir = (move >= 0) == (orig_dir >= 0)
    if same_dir and abs(move) + 1e-9 >= rr["further_move_threshold"]:
        return True, f"moved {abs(move):.2f} pp further than the value that fired {notice['notice_id']}"
    return False, (f"re-trigger rule not met: {notice['notice_id']} ({notice['status']}) fired at {pct(orig)}; "
                   f"now {pct(entry['current_value'])} ({move:+.2f} pp, needs {rr['further_move_threshold']:.2f} pp further "
                   f"or a reading below the target first)")


def cmd_prepare(a, cfg):
    log = load_json(a.log) if a.log and os.path.exists(a.log) else new_log(a.mode)
    ref = load_reference(a.reference)
    hist = load_json(a.history) if a.history and os.path.exists(a.history) else None
    at = now_et(cfg, a.now).isoformat()
    candidates = []
    for path in sorted(a.handoff or []):
        name = os.path.basename(path)
        if name in log["processed_handoffs"]:
            continue
        for e in load_json(path):
            e["handoff_file"] = name
            candidates.append(e)
        log["processed_handoffs"].append(name)
    latest = {}
    for e in sorted(candidates, key=lambda x: x["run_id"]):
        if e["item_id"] in latest:
            old = latest[e["item_id"]]
            log["skips"].append({"at": at, "item_id": old["item_id"], "item": old["item"], "handoff_file": old["handoff_file"],
                                 "status": "Superseded", "detail": f"newer handoff entry in {e['handoff_file']}",
                                 "trigger_values": old["conditions"]})
        latest[e["item_id"]] = e
    to_refetch, skipped = [], []
    for e in latest.values():
        prior = [n for n in log["notices"] if n["item_id"] == e["item_id"]
                 and n["status"] in cfg["retrigger_rule"]["blocking_statuses"]]
        if prior:
            ok, why = retrigger_met(cfg, ref, hist, prior[-1], e)
            if not ok:
                s = {"at": at, "item_id": e["item_id"], "item": e["item"], "handoff_file": e["handoff_file"],
                     "status": "Duplicate skipped", "detail": why, "trigger_values": e["conditions"],
                     "current_value": e["current_value"]}
                log["skips"].append(s)
                skipped.append(s)
                continue
            e["retrigger_reason"] = why
        to_refetch.append(e)
    json.dump({"mode": a.mode, "at": at, "to_refetch": to_refetch, "skipped": skipped}, open(a.out, "w"), indent=1)
    json.dump(log, open(a.log_out, "w"), indent=1)
    print(json.dumps({"to_refetch": [e["item_id"] for e in to_refetch],
                      "duplicates_skipped": [s["item_id"] for s in skipped]}, indent=1))


# ---------------------------------------------------------------- memo PDF
def build_memo(cfg, n, ref_row, status_text, verification, test, path):
    e = cfg["escalation"]
    tz = ZoneInfo(cfg["report"]["timezone"])
    gen = datetime.fromisoformat(n["created_at"]).astimezone(tz)
    title = "VALUE NOTIFICATION MEMO" + (" (TEST)" if test else "")
    crit = ref_row["criticality"] if ref_row else "Not stated (No matching item in reference file)"
    header = [("Title", title)]
    if test:
        header.append(("Mode", "TEST: built from simulated fixture values, not live data"))
    header += [("Notice ID", n["notice_id"]), ("Status", status_text), ("Date and time generated", fmt_et(gen)),
               ("To", e["to_line"]), ("From", f"{e['agent_name']}, AI-drafted"), ("Approver", e["approver_name"]),
               ("Item and criticality", f"{n['item']} | {crit}"),
               ("Trigger rule fired", n["trigger_text"]),
               ("Response deadline", n["deadline_text"]),
               ("Verification notice", verification)]
    cur, prev = n["refetched_value"], n.get("previous_value")
    c1 = n["trigger_values"].get("C1_move_vs_average", {})
    if ref_row:
        s2 = (f"Decision needed by {n['deadline_text'].replace('Decide by ', '')}: {ref_row['business_use'].rstrip('.')} "
              f"(owner: {ref_row['owner']}).")
    else:
        s2 = "Decision needed: No matching item in reference file, so no business use, owner, or deadline is stated."
    s1 = (f"{n['item']} is {pct(cur)} as of {n['refetch_as_of']} (stated by source), "
          f"{abs(c1.get('move_pp', 0)):.2f} pp {'above' if c1.get('move_pp', 0) >= 0 else 'below'} its "
          f"{c1.get('prior_readings_used', '?')}-reading average of {pct(c1.get('prior_average'))}"
          + (f" and at or above the {ref_row['target_or_budget']}% target in the reference file." if ref_row else "."))
    flow = [P(title, "h1"), Spacer(1, 3)]
    if test:
        flow += [banner("TEST MEMO: simulated values from fixtures.json", "#7C3AED"), Spacer(1, 3)]
    flow.append(kv_table(header))
    flow.append(P("1. Summary", "h2"))
    flow.append(P(s1 + " " + s2))
    flow.append(P("2. Triggered items", "h2"))
    change = chg(cur - prev) if prev is not None else "Not stated (no earlier reading)"
    flow.append(grid_table(["Item", "Previous value", "Current value (re-fetched)", "Change", "Threshold it crossed (trigger)"],
                           [[n["item"], pct(prev), pct(cur), change, n["trigger_text"]]], [1.3, 0.85, 1.0, 1.05, 3.3]))
    if ref_row:
        ctx = (f"Reference file match ({n['item_id']}): business use: {ref_row['business_use']} | target or budget: "
               f"{ref_row['target_or_budget']} {ref_row['unit']} | owner: {ref_row['owner']} | "
               f"decision deadline: {ref_row['decision_deadline']}")
    else:
        ctx = "No matching item in reference file."
    flow.append(P(ctx, "small"))
    flow.append(P("3. Time sensitivity", "h2"))
    flow.append(P(f"Offer expiration or availability: Not stated by source. The value is as of {n['refetch_as_of']} "
                  f"(date stated by source); the tracker retrieved it on {n['date_retrieved']} and the agent re-fetched it "
                  f"before drafting."))
    flow.append(P("4. Sources", "h2"))
    srcs = []
    for u in (n["source_url"], n.get("refetch_source_url")):
        if u and u not in srcs:
            srcs.append(u)
    for u in srcs:
        flow.append(link(u, u if not u.startswith("fixture:") else short_url(u), "small"))
    flow.append(P("Reference file: reference.csv in the A4_Value_Tracker Drive folder (synthetic business context).", "small"))
    if n.get("source_id") == "nyfed_sofr" and not test:
        flow.append(P(cfg["sources"]["nyfed_sofr"]["attribution"], "small"))
    build_pdf(path, flow, title)
    if page_count(path) != 1:
        raise SystemExit("ERROR: memo is longer than one page")


def deadline_text(ref_row, created):
    if not ref_row:
        return "Not stated (No matching item in reference file)"
    dl = (ref_row.get("decision_deadline") or "").strip()
    m = re.match(r"(\d+)\s+business day", dl)
    if m:
        return f"Decide by {fmt_day(add_business_days(created.date(), int(m.group(1))))} (reference file: {dl} from notice)"
    return f"{dl or 'Not stated'} (reference file)"


# ---------------------------------------------------------------- draft
def cmd_draft(a, cfg):
    log = load_json(a.log)
    plan = load_json(a.plan)
    ref = load_reference(a.reference)
    hist = load_json(a.history) if a.history and os.path.exists(a.history) else None
    test = a.mode == "test"
    e = cfg["escalation"]
    created = now_et(cfg, a.now)
    at = created.isoformat()
    if test:
        fx = load_json(a.fixtures)
        refetch = {}
        for ent in plan["to_refetch"]:
            run = fx["runs"][ent["fixture_run"]]
            v = run.get("refetch", {}).get(ent["item_id"])
            refetch[ent["item_id"]] = ({"status": "OK", "value": v, "as_of": run["as_of"],
                                        "source_url": f"fixture:fixtures.json#{ent['fixture_run']}/refetch"}
                                       if v is not None else {"status": "FAILED", "reason": "no refetch value in fixture"})
    else:
        refetch = load_json(a.refetch) if a.refetch else {}
    drafts, os_out = [], a.out
    os.makedirs(os_out, exist_ok=True)
    date_key = created.strftime("%Y-%m%d")
    for ent in plan["to_refetch"]:
        r = refetch.get(ent["item_id"]) or {"status": "FAILED", "reason": "not re-fetched"}
        v = to_num(r.get("value"))
        if r.get("status") != "OK" or v is None:
            log["skips"].append({"at": at, "item_id": ent["item_id"], "item": ent["item"], "handoff_file": ent["handoff_file"],
                                 "status": "Refetch failed", "detail": r.get("reason", "no usable value"),
                                 "trigger_values": ent["conditions"]})
            continue
        ref_row = ref.get(ent["item_id"])
        priors = prior_values(hist, ent["item_id"], ent["as_of"],
                              max(c.get("prior_readings", 0) for c in cfg["trigger_rule"]["conditions"]))
        met, conds = evaluate_rule(cfg, ref_row, v, priors)
        if not met:
            log["skips"].append({"at": at, "item_id": ent["item_id"], "item": ent["item"], "handoff_file": ent["handoff_file"],
                                 "status": "Trigger cleared", "detail": "Trigger cleared before draft (re-fetched "
                                 f"{pct(v)} no longer meets the rule)", "trigger_values": conds, "refetched_value": v})
            continue
        seq = 1 + sum(1 for n in log["notices"] if n.get("notice_id") and date_key in n["notice_id"])
        nid = f"{e['notice_prefix']}-{date_key}-" + (f"T{seq:02d}" if test else f"{seq:02d}")
        n = {"notice_id": nid, "item_id": ent["item_id"], "item": ent["item"],
             "criticality": ref_row["criticality"] if ref_row else "Not stated",
             "status": "Pending send", "mode": a.mode, "trigger_values": conds, "trigger_text": rule_fired_text(conds),
             "previous_value": ent.get("previous_value"), "current_value": ent["current_value"], "refetched_value": v,
             "source_id": ent["source_id"], "source_url": ent["source_url"], "refetch_source_url": r.get("source_url"),
             "as_of": ent["as_of"], "refetch_as_of": r.get("as_of") or ent["as_of"], "date_retrieved": ent["date_retrieved"],
             "handoff_file": ent["handoff_file"], "retrigger_reason": ent.get("retrigger_reason"), "created_at": at,
             "events": []}
        n["deadline_text"] = deadline_text(ref_row, created)
        ev(n, at, "Memo drafted", "re-fetched value still meets the rule")
        ddir = os.path.join(os_out, nid)
        os.makedirs(ddir, exist_ok=True)
        pdf = os.path.join(ddir, e["memo_filename"])
        build_memo(cfg, n, ref_row, "DRAFT, pending approval" + (" (TEST)" if test else ""),
                   e["draft_verification_notice"], test, pdf)
        b = open(pdf, "rb").read()
        open(pdf + ".b64", "w").write(base64.b64encode(b).decode())
        subj = e["draft_subject_format"].format(notice_id=nid, item=n["item"], criticality=n["criticality"])
        if test:
            subj = cfg["email"]["test_subject_prefix"] + subj
        to = [e["approver_email"]]
        cc = e["test_observer_cc"] if test else []
        ok, bad = recipients_ok(to + cc, cfg["email"]["blocked_domains"])
        if not ok or any(x in to + cc for x in e["distribution_list"] if x != e["approver_email"]):
            raise SystemExit(f"ERROR: draft recipient not allowed: {bad or to + cc}")
        text = (("TEST MODE (simulated values). " if test else "")
                + f"Draft value notification {nid} for {n['item']} ({n['criticality']}) is attached for your approval.\n"
                f"Before approving, open each source link in the memo and confirm the current value and as-of date, "
                f"and confirm the business use, target, owner, and deadline against reference.csv.\n"
                f"Reply on this thread with APPROVE, or REJECT plus a reason. Only replies from {e['approver_email']} count; "
                f"nothing goes to the distribution list until you approve.")
        n["draft_email"] = {"to": to, "cc": cc, "subject": subj}
        log["notices"].append(n)
        drafts.append({"notice_id": nid, "to": to, "cc": cc, "subject": subj, "text": text, "pdf_path": pdf,
                       "pdf_b64_path": pdf + ".b64", "pdf_filename": e["memo_filename"], "pdf_bytes": len(b),
                       "client_id": nid.replace(":", "")})
    json.dump(drafts, open(os.path.join(os_out, "drafts.json"), "w"), indent=1)
    json.dump(log, open(a.log_out, "w"), indent=1)
    print(json.dumps({"drafts": drafts, "skips_this_run": [s for s in log["skips"] if s["at"] == at]}, indent=1))


# ---------------------------------------------------------------- record
def cmd_record(a, cfg):
    log = load_json(a.log)
    at = now_et(cfg, a.now).isoformat()
    n = next(x for x in log["notices"] if x["notice_id"] == a.notice)
    if a.event == "drafted":
        n.update(status="Drafted", drafted_at=at, draft_message_id=a.message_id, thread_id=a.thread_id)
        ev(n, at, "Drafted", f"draft sent to approver, message {a.message_id}")
    elif a.event == "final_sent":
        n.update(final_message_id=a.message_id, final_sent_at=at)
        ev(n, at, "Final memo sent", f"to distribution list, message {a.message_id}")
    elif a.event == "reminder_sent":
        n.update(status="Reminder sent", reminder_sent_at=at, reminder_message_id=a.message_id)
        ev(n, at, "Reminder sent", f"message {a.message_id}")
    elif a.event == "send_failed":
        ev(n, at, "Send failed", a.detail or "")
    json.dump(log, open(a.log_out, "w"), indent=1)
    print(json.dumps({"notice": a.notice, "status": n["status"], "event": a.event}))


# ---------------------------------------------------------------- review
def parse_decision(text):
    for line in (text or "").splitlines():
        s = line.strip()
        if not s or s.startswith(">"):
            continue
        word = re.sub(r"[^A-Za-z]", "", s.split()[0]).upper()
        rest = s[len(s.split()[0]):].strip(" :,-.")
        return word, rest
    return "", ""


def cmd_review(a, cfg):
    log = load_json(a.log)
    threads = {}
    if a.threads and os.path.exists(a.threads) and os.path.getsize(a.threads) > 0:
        threads = load_json(a.threads)
    ref = load_reference(a.reference)
    e = cfg["escalation"]
    test = a.mode == "test"
    now = now_et(cfg, a.now)
    at = now.isoformat()
    tz = ZoneInfo(cfg["report"]["timezone"])
    approver = e["approver_email"].lower()
    actions = []
    os.makedirs(a.out, exist_ok=True)
    for n in log["notices"]:
        if n["status"] not in OPEN:
            continue
        th = threads.get(n["notice_id"]) or {}
        if th and th.get("thread_id") != n.get("thread_id"):
            ev(n, at, "Thread mismatch", f"replies read from {th.get('thread_id')} ignored; draft thread is {n.get('thread_id')}")
            th = {}
        for m in sorted(th.get("messages", []), key=lambda x: x.get("timestamp", "")):
            mid = m.get("message_id")
            if mid in log["processed_messages"] or "sent" in (m.get("labels") or []):
                continue
            if m.get("timestamp", "") and n.get("drafted_at") and \
               datetime.fromisoformat(m["timestamp"].replace("Z", "+00:00")) < datetime.fromisoformat(n["drafted_at"]):
                continue
            log["processed_messages"].append(mid)
            sender = email_of(m.get("from"))
            word, rest = parse_decision(m.get("text"))
            if sender != approver:
                rec = {"at": at, "notice_id": n["notice_id"], "message_id": mid, "from": sender, "said": word or "(no decision word)",
                       "detail": "Ignored: reply is not from the approver's address; no action taken"}
                log["ignored_replies"].append(rec)
                ev(n, at, "Ignored reply", f"from {sender} (said {word or 'nothing'}); not the approver")
                continue
            if n["status"] not in OPEN:
                ev(n, at, "Ignored reply", f"approver reply after decision ({word})")
                continue
            ts = datetime.fromisoformat(m["timestamp"].replace("Z", "+00:00")).astimezone(tz) if m.get("timestamp") else now
            if word == "APPROVE":
                n.update(status="Approved", decision="APPROVE", decision_by=e["approver_name"], decision_at=ts.isoformat())
                ev(n, at, "Approved", f"APPROVE from {sender} at {fmt_et(ts)}")
                ddir = os.path.join(a.out, n["notice_id"])
                os.makedirs(ddir, exist_ok=True)
                pdf = os.path.join(ddir, e["memo_filename"])
                build_memo(cfg, n, ref.get(n["item_id"]),
                           f"APPROVED by {e['approver_name']}, {fmt_et(ts)}" + (" (TEST)" if test else ""),
                           e["final_verification_notice"], test, pdf)
                b = open(pdf, "rb").read()
                open(pdf + ".b64", "w").write(base64.b64encode(b).decode())
                to = list(e["distribution_list"])
                ok, bad = recipients_ok(to, cfg["email"]["blocked_domains"])
                if not ok:
                    raise SystemExit(f"ERROR: blocked recipient in distribution list: {bad}")
                subj = e["final_subject_format"].format(notice_id=n["notice_id"], item=n["item"], criticality=n["criticality"])
                if test:
                    subj = cfg["email"]["test_subject_prefix"] + subj
                actions.append({"type": "final", "notice_id": n["notice_id"], "to": to, "subject": subj,
                                "text": ("TEST MODE (simulated values). " if test else "")
                                + f"Value notification {n['notice_id']} for {n['item']} ({n['criticality']}), approved by "
                                f"{e['approver_name']} on {fmt_et(ts)}. The approved memo is attached.",
                                "pdf_path": pdf, "pdf_b64_path": pdf + ".b64", "pdf_filename": e["memo_filename"],
                                "pdf_bytes": len(b), "client_id": (n["notice_id"] + "-final").replace(":", "")})
            elif word == "REJECT":
                n.update(status="Rejected", decision="REJECT", decision_by=e["approver_name"], decision_at=ts.isoformat(),
                         reason=rest[:300] or "No reason given")
                ev(n, at, "Rejected", f"REJECT from {sender}: {n['reason']}")
            else:
                ev(n, at, "Approver reply not understood", "no leading APPROVE or REJECT; no action")
        if n["status"] == "Drafted" and n.get("drafted_at"):
            age_h = (now - datetime.fromisoformat(n["drafted_at"])).total_seconds() / 3600
            if age_h >= e["reminder_after_hours"] and not n.get("reminder_sent_at"):
                subj = e["reminder_subject_format"].format(notice_id=n["notice_id"], item=n["item"], criticality=n["criticality"])
                if test:
                    subj = cfg["email"]["test_subject_prefix"] + subj
                actions.append({"type": "reminder", "notice_id": n["notice_id"], "to": [e["approver_email"]],
                                "in_reply_to": n["draft_message_id"], "subject": subj,
                                "text": f"Reminder: draft {n['notice_id']} has waited {age_h:.0f} hours. Reply on this thread with "
                                        f"APPROVE or REJECT plus a reason. Nothing goes to the distribution list until you approve.",
                                "client_id": (n["notice_id"] + "-reminder").replace(":", "")})
    json.dump(actions, open(os.path.join(a.out, "actions.json"), "w"), indent=1)
    json.dump(log, open(a.log_out, "w"), indent=1)
    print(json.dumps({"actions": [{k: v for k, v in x.items() if k != "text"} for x in actions],
                      "open_notices": [n["notice_id"] for n in log["notices"] if n["status"] in OPEN],
                      "ignored_this_run": [r for r in log["ignored_replies"] if r["at"] == at]}, indent=1))


# ---------------------------------------------------------------- export
def cmd_export(a, cfg):
    log = load_json(a.log)
    with open(a.out, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["notice_id", "item_id", "item", "trigger_values", "status", "created_at", "drafted_at",
                    "decision_at", "final_sent_at", "reminder_sent_at", "detail"])
        for n in log["notices"]:
            tv = "; ".join(f"{k}: {json.dumps({x: y for x, y in v.items() if x != 'label'})}" for k, v in n["trigger_values"].items())
            w.writerow([n["notice_id"], n["item_id"], n["item"], tv, n["status"], n.get("created_at", ""),
                        n.get("drafted_at", ""), n.get("decision_at", ""), n.get("final_sent_at", ""),
                        n.get("reminder_sent_at", ""), " | ".join(f"{x['event']}: {x['detail']}" for x in n.get("events", []))])
        for s in log["skips"]:
            w.writerow(["", s["item_id"], s["item"], json.dumps(s.get("trigger_values", {})), s["status"], s["at"],
                        "", "", "", "", s["detail"]])
        for r in log["ignored_replies"]:
            w.writerow([r["notice_id"], "", "", "", "Ignored reply", r["at"], "", "", "", "",
                        f"from {r['from']} said {r['said']}: {r['detail']}"])
    print(f"wrote {a.out}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("command", choices=["prepare", "draft", "record", "review", "export-csv"])
    ap.add_argument("--config", required=True)
    ap.add_argument("--reference")
    ap.add_argument("--log")
    ap.add_argument("--log-out")
    ap.add_argument("--handoff", action="append")
    ap.add_argument("--history")
    ap.add_argument("--plan")
    ap.add_argument("--refetch")
    ap.add_argument("--fixtures")
    ap.add_argument("--threads")
    ap.add_argument("--out")
    ap.add_argument("--mode", default="official", choices=["official", "test"])
    ap.add_argument("--now")
    ap.add_argument("--notice")
    ap.add_argument("--event", choices=["drafted", "final_sent", "reminder_sent", "send_failed"])
    ap.add_argument("--message-id")
    ap.add_argument("--thread-id")
    ap.add_argument("--detail")
    a = ap.parse_args()
    cfg = load_json(a.config)
    if a.log_out is None:
        a.log_out = a.log
    {"prepare": cmd_prepare, "draft": cmd_draft, "record": cmd_record, "review": cmd_review,
     "export-csv": cmd_export}[a.command](a, cfg)


if __name__ == "__main__":
    main()
