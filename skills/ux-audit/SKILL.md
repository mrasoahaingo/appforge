---
name: ux-audit
description: Audits any mobile app against the six-step engagement framework (Itch, Lazy Thumb, Paved Path, Slot Machine, Bottomless Pit, Piggy Bank), plus onboarding, monetization and dark patterns, with a scored and evidenced report. Works on a code repo, a folder of screenshots, or a competitor's App Store listing.
disable-model-invocation: true
argument-hint: "[repo folder | screenshots folder | App Store URL or ID]"
---

# UX audit: engagement and ethics

Read-only: this command reports, it does not fix. Fixes happen in `audit` (phase 6) or by hand.

The grid is `${CLAUDE_PLUGIN_ROOT}/references/engagement-checklist.md`. If the profile has a `guidelines` file, read it too: its checklist adds to the grid, and wins where they disagree.

## Steps

1. **Pick the mode** from the argument (default: the current folder):
   - **Code**: a repo. Evidence is `file:line`, plus simulator screenshots when the app can run (`sim`).
   - **Screens**: a folder of screenshots or a screen recording. Evidence is the image name; items that need code are scored from what the screens show, with lower confidence noted.
   - **Listing**: an App Store URL or ID, for a competitor.
     - `curl "https://itunes.apple.com/lookup?id=<id>&country=us"` gives the description and screenshot URLs.
     - Download the screenshots into a scratch folder and look at them.
     - `python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/store-research.py --ids <id> --terms "<name>" --top 0 --out <scratch>` gets the 1-2 star reviews, which show where users drop off.

2. **Write the four answers** from the checklist: the feeling, the core action and its tap count from a cold open, the reward, the loss on uninstall. An answer you cannot give is the first finding.

3. **Score every item** of the checklist, 0, 1, 2 or N/A, with its evidence and its ethics verdict (apply, deliberate departure, dark pattern). Check the app's `docs/PLAN.md` for departures already justified; one without a written reason counts as a finding. Done when: every item in every section has a score and evidence, and the always-flag list has been searched (`grep` notification texts, paywall code and copy in both languages).

4. **Write the report**:
   - the four answers;
   - a score per step (sum of its items over the maximum), grouped as **getting in** (Itch, Lazy Thumb, Paved Path) and **keeping** (Slot Machine, Bottomless Pit, Piggy Bank), then onboarding and monetization, then supporting UI;
   - the detailed table: item, score, evidence, ethics verdict, suggested fix;
   - **dark patterns found**, listed apart, whatever the score;
   - **the 5 changes with the best impact for the effort**, in order.

   In Code mode, write it to `docs/UX-AUDIT.md` (date at the top, previous audit replaced), and add a line to `docs/FORGE.md` if it exists. In Listing mode, write it to `docs/research/<competitor>-ux-audit.md` when run inside an app repo, otherwise give it in the chat.

5. **Report to the user** in 5 to 8 lines: the weakest step, the dark patterns, the top 5, and where the report is.
