---
name: pitch
description: appforge phase 1. Turns a pitch into a framing - competitors and their negative App Store reviews, a free name, positioning, docs/PLAN.md.
disable-model-invocation: true
argument-hint: "<pitch>"
---

# Phase 1: framing

The name and positioning are decided **here, before the first line of code**. Fastkind was called FastPure until day 2: the name was taken on the App Store, and the rename touched 78 files.

## Steps

1. **The product in one sentence.** Restate the pitch: for whom, which gesture, what value. List the pain points you expect at competitors.

2. **Competitors and negative reviews.**

   ```bash
   python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/store-research.py \
     --terms "intermittent fasting" "fasting tracker" "jeûne intermittent" \
     --countries us fr --top 13 --out docs/research
   ```

   - If `docs/research/scout-*.md` exists, start from its app list and complaint families instead of rediscovering them. If the `appstoretracker` MCP server is connected, `get_similar_apps` on the leader completes the competitor list (see `scout`).
   - The script searches the category's apps, ranks them by rating count, fetches up to 500 recent reviews per app and country, and keeps the 1 and 2 star ones in `docs/research/negative.json`.
   - Read those reviews, then group the complaints into 4 to 8 families, each with its share and a quoted example. In Fastkind:
     - paywall forced before the timer: 42%;
     - billing traps: 33%;
     - price: 25%;
     - endless questionnaire: 12%.
   - Expected table: `Complaint | Share | Example | Our answer`. Every complaint gets an answer in the product, or "out of scope".
   - Done when: at least 1,000 negative reviews read across at least 8 apps, or everything there is if the category is smaller.

3. **The name.** English is the default language.
   - Propose 15 to 20 candidates that carry the real difference, not the category. The words "honest, plain, clear, simple, fair" are saturated with small indie apps, hence "Fastkind" rather than yet another "HonestFast".
   - Check them:

     ```bash
     python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/name-check.py Fastkind Candidate2 …
     ```

     The script searches the App Store in FR and US and resolves DNS for `.com`, `.app` and `.fr`.
   - Keep a name with no namesake in the category, ideally with a `.com` that has no DNS. Add an App Store subtitle of 30 characters at most.
   - Add to "waiting on the user": check the trademark (USPTO, EUIPO) and buy the domain.
   - The folder slug and the `<bundle_prefix>.<slug>` bundle follow from the **final** name.

4. **`docs/PLAN.md`**, from `${CLAUDE_PLUGIN_ROOT}/references/plan-template.md`. The reference app's plan (`<reference_app>/docs/PLAN.md`), if any, sets the expected depth and tone.
   - It holds the structural decisions, the deliberate departures from the guidelines, and the data model.
   - It splits the scope: **free 1.0** (guest mode, optional account by code), then 1.1 with Plus.
   - It sketches the business model (Plus section) and lists "what depends on you".

5. **The repo.** Create `<projects>/<slug>`, run `git init`, and add `docs/PLAN.md` and `docs/FORGE.md` (template: `references/forge-journal.md`) with:
   - the original pitch;
   - the naming decisions (rejected candidates and why);
   - the preflight results.

## Done when

- `docs/PLAN.md` has every section of the template, with no "to be completed" except under "what depends on you".
- The name is verified free on the App Store in FR and US.
- `docs/FORGE.md` exists, with phase 1 checked.
