#!/usr/bin/env python3
"""Time and tokens spent building an app, per appforge phase.

    python3 -I forge-metrics.py <app repo> [--write] [--match <text> …]

Reads every Claude Code transcript under ~/.claude/projects/ (subagents
included) and keeps the entries whose working directory is inside the app
repo, or, with --match, the sessions whose text mentions one of the patterns
(useful for apps built before appforge, from another folder).

Phases come from the "## Metrics" table of <repo>/docs/FORGE.md, which forge
fills with a start and an end timestamp per phase:

    | Phase | Start | End | Active | Output | Cache read | Cache write |
    |---|---|---|---|---|---|---|
    | 1 pitch | 2026-11-30T19:02 | 2026-11-30T19:40 | | | | |

Timestamps are local time (ISO, minutes are enough). Each phase gets:
- active time: minutes in which at least one transcript entry was written
  (parallel agents do not double count);
- output tokens, cache read and cache write tokens, split by model.
--write fills the empty cells of the table; without it, the report is printed.
Without a table, totals are given per day.
"""
import argparse
import glob
import json
import subprocess
import os
import re
from collections import defaultdict
from datetime import datetime, timezone

ROW = re.compile(r"^\|\s*([^|]+?)\s*\|\s*(\d{4}-\d\d-\d\dT\d\d:\d\d[^|]*?)\s*\|\s*(\d{4}-\d\d-\d\dT\d\d:\d\d[^|]*?)?\s*\|")


def local(ts):
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone()


def parse_local(s):
    d = datetime.fromisoformat(s.strip())
    return d if d.tzinfo else d.astimezone()


def worktree_roots(repo):
    """The repo and every git worktree of it: a phase run in a worktree belongs to the same app."""
    roots = {os.path.realpath(repo)}
    try:
        out = subprocess.run(["git", "-C", repo, "worktree", "list", "--porcelain"],
                             capture_output=True, text=True, check=True).stdout
        roots |= {os.path.realpath(l[9:]) for l in out.splitlines() if l.startswith("worktree ")}
    except Exception:
        pass
    return roots


def load_events(repo, patterns):
    roots = worktree_roots(repo)
    events = []  # (datetime, model, usage dict or None)
    seen = set()
    files = glob.glob(os.path.expanduser("~/.claude/projects/**/*.jsonl"), recursive=True)
    for fn in files:
        if patterns:
            with open(fn, "rb") as f:
                raw = f.read()
            matched = any(p.encode() in raw for p in patterns)
        else:
            matched = False
        for line in open(fn, encoding="utf-8", errors="replace"):
            try:
                d = json.loads(line)
            except Exception:
                continue
            ts = d.get("timestamp")
            if not ts:
                continue
            cwd = os.path.realpath(d["cwd"]) if d.get("cwd") else ""
            inside = any(cwd == r or cwd.startswith(r + os.sep) for r in roots)
            if not (matched or inside):
                continue
            m = d.get("message") if isinstance(d.get("message"), dict) else {}
            usage = None
            if d.get("type") == "assistant" and m.get("usage"):
                mid = m.get("id")
                if mid in seen:
                    usage = None
                else:
                    seen.add(mid)
                    usage = m["usage"]
            events.append((local(ts), m.get("model", ""), usage))
    events.sort(key=lambda e: e[0])
    return events


def summarize(events, start=None, end=None):
    minutes = set()
    tok = defaultdict(lambda: defaultdict(int))
    for t, model, u in events:
        if start and t < start:
            continue
        if end and t > end:
            continue
        minutes.add(t.replace(second=0, microsecond=0))
        if u:
            key = re.sub(r"-\d{8}$", "", model) or "?"
            tok[key]["out"] += u.get("output_tokens", 0)
            tok[key]["read"] += u.get("cache_read_input_tokens", 0)
            tok[key]["write"] += u.get("cache_creation_input_tokens", 0)
            tok[key]["in"] += u.get("input_tokens", 0)
    total = {k: sum(v[k] for v in tok.values()) for k in ("out", "read", "write", "in")}
    return len(minutes), total, tok


def fmt_min(m):
    return f"{m // 60}h{m % 60:02d}" if m >= 60 else f"{m} min"


def fmt_tok(n):
    return f"{n / 1e6:.1f}M" if n >= 1e6 else f"{n / 1e3:.0f}k"


def main():
    p = argparse.ArgumentParser()
    p.add_argument("repo")
    p.add_argument("--write", action="store_true")
    p.add_argument("--match", nargs="*", default=[])
    a = p.parse_args()
    events = load_events(a.repo, a.match)
    if not events:
        print("No transcript entries found for this repo.")
        return
    forge = os.path.join(a.repo, "docs", "FORGE.md")
    text = open(forge, encoding="utf-8").read() if os.path.exists(forge) else ""
    rows = []
    in_table = False
    for line in text.splitlines():
        if line.startswith("## Metrics"):
            in_table = True
            continue
        if in_table and line.startswith("## "):
            break
        if in_table:
            m = ROW.match(line)
            if m:
                rows.append((line, m.group(1), m.group(2), m.group(3)))

    if not rows:
        by_day = defaultdict(list)
        for e in events:
            by_day[e[0].date()].append(e)
        for day, evs in sorted(by_day.items()):
            mins, total, _ = summarize(evs)
            print(f"{day}  active {fmt_min(mins)}  output {fmt_tok(total['out'])}  cache read {fmt_tok(total['read'])}  cache write {fmt_tok(total['write'])}")
        mins, total, tok = summarize(events)
        print(f"TOTAL  active {fmt_min(mins)}  output {fmt_tok(total['out'])}  cache read {fmt_tok(total['read'])}")
        for model, v in tok.items():
            print(f"  {model}: output {fmt_tok(v['out'])}, cache read {fmt_tok(v['read'])}")
        return

    new_text = text
    grand = [0, defaultdict(int)]
    for line, name, start, end in rows:
        s = parse_local(start)
        e = parse_local(end) if end else datetime.now(timezone.utc).astimezone()
        mins, total, tok = summarize(events, s, e)
        grand[0] += mins
        for k, v in total.items():
            grand[1][k] += v
        models = ", ".join(f"{m.split('-')[1] if '-' in m else m} {fmt_tok(v['out'])}" for m, v in tok.items())
        print(f"{name:<14} active {fmt_min(mins):>7}  output {fmt_tok(total['out']):>6} ({models})  cache read {fmt_tok(total['read']):>6}  cache write {fmt_tok(total['write'])}")
        if a.write and end:
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            cells = (cells + [""] * 7)[:7]
            cells[3:7] = [fmt_min(mins), fmt_tok(total["out"]), fmt_tok(total["read"]), fmt_tok(total["write"])]
            new_text = new_text.replace(line, "| " + " | ".join(cells) + " |", 1)
    print(f"{'TOTAL':<14} active {fmt_min(grand[0]):>7}  output {fmt_tok(grand[1]['out']):>6}  cache read {fmt_tok(grand[1]['read'])}")
    if a.write and new_text != text:
        open(forge, "w", encoding="utf-8").write(new_text)
        print(f"Updated {forge}")


if __name__ == "__main__":
    main()
