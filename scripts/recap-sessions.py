#!/usr/bin/env python3
"""History of exchanges with Claude Code about an app.

    python3 -I recap-sessions.py fast-pure FastPure Fastkind [--max 900]

Searches ~/.claude/projects/*/ for sessions (.jsonl) that mention one of the
patterns, sorts them by start date and prints, for each: every user message
(timestamped, /skill commands included) and Claude's last text reply before
the next message. Task notifications, system reminders and "Continue" are
skipped, as are subagents (isSidechain).
"""
import argparse
import glob
import json
import os
import re


def text_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return " ".join(x.get("text", "") for x in content if isinstance(x, dict) and x.get("type") == "text")
    return ""


NOISE = ("<system-reminder", "<task-notification", "Continue where", "<local-command", "Name this chat")


def clean_user(t):
    m = re.search(r"<command-name>/?([^<]+)</command-name>.*?<command-args>([^<]*)", t, re.S)
    if m:
        return f"/{m.group(1)} {m.group(2)}".strip()
    return t


def main():
    p = argparse.ArgumentParser()
    p.add_argument("patterns", nargs="+")
    p.add_argument("--max", type=int, default=900, help="max length of a printed reply")
    p.add_argument("--root", default=os.path.expanduser("~/.claude/projects"))
    a = p.parse_args()
    pats = [s.encode() for s in a.patterns]

    sessions = []
    for fn in glob.glob(os.path.join(a.root, "*", "*.jsonl")):
        with open(fn, "rb") as f:
            raw = f.read()
        if not any(s in raw for s in pats):
            continue
        first = None
        for line in raw.splitlines():
            try:
                d = json.loads(line)
            except Exception:
                continue
            if d.get("timestamp"):
                first = d["timestamp"]
                break
        sessions.append((first or "", fn))
    sessions.sort()

    for start, fn in sessions:
        turns = []
        last = None
        for line in open(fn, encoding="utf-8", errors="replace"):
            try:
                d = json.loads(line)
            except Exception:
                continue
            if d.get("isSidechain"):
                continue
            c = d.get("message", {}).get("content")
            if d.get("type") == "assistant":
                t = text_of(c).strip()
                if t:
                    last = t
            elif d.get("type") == "user" and not d.get("isMeta"):
                t = text_of(c).strip()
                if not t or t.startswith(NOISE) or "tool_use_id" in t:
                    continue
                if turns:
                    turns[-1][2] = last
                turns.append([d.get("timestamp", "")[:16], clean_user(t), None])
                last = None
        if turns:
            turns[-1][2] = last
        if not turns:
            continue
        print(f"\n===== {os.path.basename(fn)} (started {start[:16]})")
        for ts, u, r in turns:
            print(f"{ts} | {u[:400]}".replace("\n", " "))
            if r:
                print(f"   >> {r[: a.max]}".replace("\n", " "))


if __name__ == "__main__":
    main()
