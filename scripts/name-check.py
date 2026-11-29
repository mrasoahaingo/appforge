#!/usr/bin/env python3
"""Checks app names: namesakes on the App Store (FR, US) and domains.

    python3 -I name-check.py Fastkind "Jeûne Libre" Plainfast --countries fr us --tlds com app fr

For each name: the apps whose name starts with or contains the candidate
(with genre and rating count), and for each "name.tld" domain whether DNS
servers exist ("taken") or not ("free?": confirm with a registrar, a domain
can be registered without DNS).
"""
import argparse
import json
import re
import subprocess
import unicodedata
import urllib.parse


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s)


def search(term, country):
    q = urllib.parse.urlencode({"term": term, "entity": "software", "country": country, "limit": 50})
    out = subprocess.run(["curl", "-s", "--max-time", "20", "-A", "Mozilla/5.0",
                          f"https://itunes.apple.com/search?{q}"], capture_output=True, text=True).stdout
    try:
        return json.loads(out).get("results", [])
    except Exception:
        return []


def main():
    p = argparse.ArgumentParser()
    p.add_argument("names", nargs="+")
    p.add_argument("--countries", nargs="+", default=["fr", "us"])
    p.add_argument("--tlds", nargs="+", default=["com", "app", "fr"])
    a = p.parse_args()
    for name in a.names:
        n = norm(name)
        hits = set()
        for c in a.countries:
            for r in search(name, c):
                base = re.split(r"[:\-–|]", r["trackName"])[0]
                if n and n in norm(base):
                    hits.add(f"{r['trackName']} [{c}, {r.get('primaryGenreName')}, {r.get('userRatingCount', 0)} ratings]")
        doms = []
        for t in a.tlds:
            d = f"{n}.{t}"
            ns = subprocess.run(["dig", "+short", "NS", d], capture_output=True, text=True).stdout.strip()
            doms.append(f"{d} {'taken' if ns else 'free?'}")
        print(f"== {name} — {' · '.join(doms)}")
        for h in sorted(hits)[:8]:
            print(f"   {h}")
        if not hits:
            print("   no namesake on the App Store")


if __name__ == "__main__":
    main()
