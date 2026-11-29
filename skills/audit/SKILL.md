---
name: audit
description: appforge phase 6. Checks the app's code against the guidelines checklist, breaks it with extreme data (/break-ui), reviews motion (/review-animations), then fixes everything.
disable-model-invocation: true
---

# Phase 6: audit

Three independent passes, then one grouped fix. Audit **the code**, not the plan: Fastkind's plan claimed things the code no longer did.

## Steps

1. **Guidelines.**
   - Launch a read-only Explore agent, "very thorough".
   - Its prompt: check in the code every item of the checklist in `<guidelines>` (last section), with file and line for each verdict. Without guidelines, use the product rules in the plugin README.
   - Result in three columns: **followed**, **to add**, **deliberate departure**. A deliberate departure must be justified in `docs/PLAN.md`.
   - Add everything that is simple and compatible with the app's rules. In Fastkind:
     - the rating prompt after a moment of value (5th fast, never cold);
     - the card that helps install the widget;
     - zero-value screens hidden.

2. **Tone.** `grep` the banned words listed in `docs/I18N.md`, in English and in French, in the code and in `store.config.json`. Also check empty states and error messages: each offers a next step, none is a dead end.

3. **`/break-ui`** on the main screens: long names, very large text, iPhone SE, huge history, extreme values, the longest language. Fastkind had 9 breaks, two of them created by pass 1: run this pass **after** pass 1.

4. **`/review-animations`** on everything that moves.

5. **Fix every finding** from passes 1 to 4, then recheck on screen the visible ones.

## Done when

- A table of the three passes is in the log, each finding marked fixed and verified (screen or code), or dismissed with its reason.
- `docs/PLAN.md` has an up-to-date "Audit against the guidelines checklist" section.
- `pnpm check` green.
