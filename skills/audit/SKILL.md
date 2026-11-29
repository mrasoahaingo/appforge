---
name: audit
description: appforge phase 6. Runs the engagement audit (ux-audit) on the app's code, breaks it with extreme data (/break-ui), reviews motion (/review-animations), then fixes everything.
disable-model-invocation: true
---

# Phase 6: audit

Three independent passes, then one grouped fix. Audit **the code**, not the plan: Fastkind's plan claimed things the code no longer did.

## Steps

1. **Engagement audit.**
   - Follow `${CLAUDE_PLUGIN_ROOT}/skills/ux-audit/SKILL.md` in Code mode on the app. It scores the six-step framework, onboarding and monetization with evidence, flags dark patterns, and writes `docs/UX-AUDIT.md`. It can run in a read-only Explore agent, "very thorough", given that skill file as its brief.
   - Every deliberate departure must be justified in `docs/PLAN.md`; every dark pattern is fixed, without exception.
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
- `docs/UX-AUDIT.md` is up to date, with no dark pattern left, and `docs/PLAN.md` justifies every deliberate departure.
- `pnpm check` green.
