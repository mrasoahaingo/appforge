#!/usr/bin/env python3
"""Competitor study on the App Store: a category's apps and their negative reviews.

    python3 -I store-research.py --terms "intermittent fasting" "jeûne intermittent" \
        --countries us fr --top 13 --pages 10 --out docs/research

Outputs in --out:
  apps.json      the selected apps (id, name, ratings, price, seller, genre)
  negative.json  1 and 2 star reviews: app, country, rating, title, body, version
  summary.txt    per app: reviews read, negative reviews

Apple's public sources, no key needed: the iTunes Search API and the reviews
RSS feed (50 reviews per page, 10 pages at most per country).
"""
import argparse
import json
import os
import subprocess
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

def get_json(url):
    # curl rather than urllib: python.org builds of Python often lack CA certificates.
    out = subprocess.run(["curl", "-s", "-L", "--max-time", "20", "-A", "Mozilla/5.0", url],
                         capture_output=True, text=True).stdout
    try:
        return json.loads(out)
    except Exception:
        return None


def search(term, country, limit):
    q = urllib.parse.urlencode({"term": term, "entity": "software", "country": country, "limit": limit})
    data = get_json(f"https://itunes.apple.com/search?{q}") or {}
    return data.get("results", [])


def reviews(app_id, country, page):
    url = f"https://itunes.apple.com/{country}/rss/customerreviews/page={page}/id={app_id}/sortby=mostrecent/json"
    data = get_json(url) or {}
    entries = data.get("feed", {}).get("entry", []) or []
    if isinstance(entries, dict):
        entries = [entries]
    out = []
    for e in entries:
        if not isinstance(e, dict) or "im:rating" not in e:
            continue
        out.append({
            "app": str(app_id),
            "country": country,
            "rating": int(e["im:rating"]["label"]),
            "title": e.get("title", {}).get("label", ""),
            "body": e.get("content", {}).get("label", ""),
            "version": e.get("im:version", {}).get("label"),
        })
    return out


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--terms", nargs="+", required=True)
    p.add_argument("--countries", nargs="+", default=["us", "fr"])
    p.add_argument("--genre", nargs="*", default=None,
                   help="genres to keep (e.g. 'Health & Fitness' 'Santé et forme'); defaults to the most frequent genre")
    p.add_argument("--top", type=int, default=13)
    p.add_argument("--pages", type=int, default=10)
    p.add_argument("--ids", nargs="*", default=None, help="extra app IDs to include")
    p.add_argument("--out", default="docs/research")
    a = p.parse_args()
    os.makedirs(a.out, exist_ok=True)

    found = {}
    for c in a.countries:
        for t in a.terms:
            for r in search(t, c, 25):
                cur = found.setdefault(r["trackId"], r)
                cur["_ratings"] = max(cur.get("_ratings", 0), r.get("userRatingCount", 0))
    if a.genre is None:
        counts = {}
        for r in found.values():
            counts[r.get("primaryGenreName")] = counts.get(r.get("primaryGenreName"), 0) + 1
        top_genre = max(counts, key=counts.get) if counts else None
        genres = {top_genre}
        # the same genre has a different name depending on the country
        if top_genre in ("Health & Fitness", "Santé et forme"):
            genres = {"Health & Fitness", "Santé et forme"}
    else:
        genres = set(a.genre)
    apps = [r for r in found.values() if r.get("primaryGenreName") in genres]
    apps.sort(key=lambda r: -r.get("_ratings", 0))
    apps = apps[: a.top]
    ids = [r["trackId"] for r in apps] + [int(i) for i in (a.ids or [])]

    jobs = [(i, c, pg) for i in ids for c in a.countries for pg in range(1, a.pages + 1)]
    with ThreadPoolExecutor(max_workers=12) as ex:
        results = list(ex.map(lambda j: reviews(*j), jobs))
    allrev = [r for chunk in results for r in chunk]
    neg = [r for r in allrev if r["rating"] <= 2]

    names = {str(r["trackId"]): r["trackName"] for r in found.values()}
    json.dump([{
        "id": r["trackId"], "name": r["trackName"], "ratings": r.get("_ratings", 0),
        "avg": round(r.get("averageUserRating", 0), 2), "price": r.get("formattedPrice"),
        "seller": r.get("sellerName"), "genre": r.get("primaryGenreName"), "url": r.get("trackViewUrl"),
    } for r in apps], open(os.path.join(a.out, "apps.json"), "w"), ensure_ascii=False, indent=1)
    for r in neg:
        r["app_name"] = names.get(r["app"], r["app"])
    json.dump(neg, open(os.path.join(a.out, "negative.json"), "w"), ensure_ascii=False, indent=1)

    lines = [f"{len(apps)} apps, {len(allrev)} reviews read, {len(neg)} negative (1-2 stars)", ""]
    for i in ids:
        s = str(i)
        tot = sum(1 for r in allrev if r["app"] == s)
        n = sum(1 for r in neg if r["app"] == s)
        lines.append(f"{s} | {names.get(s, s)} | reviews {tot} | negative {n}")
    open(os.path.join(a.out, "summary.txt"), "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
