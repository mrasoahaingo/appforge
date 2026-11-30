---
name: ask-mike
description: Not sure what to do next, or which appforge step you're at? Ask. A router over appforge's commands that reads where your app stands and suggests the next move.
disable-model-invocation: true
argument-hint: "[what you're trying to do, or nothing]"
---

# Ask Mike

You don't remember every command, or where the app stands. Ask.

Before stating what a command does, or suggesting a step be skipped, read that command's `${CLAUDE_PLUGIN_ROOT}/skills/<name>/SKILL.md`: the summaries here are for orientation only.

Then suggest **one** command (or one short sequence) for the user's situation, say why in one sentence, and name the command that comes after it. Don't recite the whole map.

## First, look where things stand

Do this before answering, in one quick pass, without changing anything:

1. **Is there a log?** If `docs/FORGE.md` exists in the current folder (or the folder the user names), read:
   - the phase checkboxes: the first unchecked one is the default next step;
   - "Waiting on the user": anything there may be the real blocker;
   - the last log entries: what was being done when the work stopped.
2. **No log, but an app?** (`apps/mobile`, `app.json`, `package.json` with `expo`) → an existing app that appforge did not build.
3. **No app at all?** → the user has an idea, or not even that.
4. **What's dirty?** `git status` and `git log -3`: unfinished work changes the advice.

Say what you found in one or two lines ("Phase 6 is next; the Apple review contact is still waiting on you"), then advise.

## The main flow: pitch → App Store

Each phase checks itself off in `docs/FORGE.md`. `/appforge:forge` runs them in order; each one also runs alone.

| # | Command | Reach for it when |
|---|---|---|
| — | `forge` | you have a pitch and want the whole thing done, or want to resume (`forge resume <folder>`) |
| 1 | `pitch` | the idea exists but not the name, the competitors or the plan |
| 2 | `scaffold` | the plan is written, there is no code yet |
| 3 | `build` | the skeleton boots, the product isn't there |
| 4 | `art` | the app works but still looks like a placeholder |
| 5 | `onboarding` | first launch drops people on a blank screen, or the onboarding "goes round in circles" |
| 6 | `audit` | the app feels done and you want to know what's actually wrong before shipping |
| 7 | `auth` | the app works on the device; the history should survive a new phone (optional account by code) |
| 8 | `site` | no support URL or privacy policy yet (Apple requires both) |
| 9 | `store` | the app is ready, the App Store listing isn't |
| 10 | `ship` | you need a TestFlight build, or you're ready to submit |
| 11 | `monetize` | 1.0 is out, and it's time for the paid offer |

**Release strategy, the most common question**: 1.0 ships free, guest mode first, with an optional account by code (as Fastkind did). If the user wants a paywall before the first submission, say what it costs (more to build, more for Apple to review) and suggest pushing it to 1.1. If they want to skip the account to submit sooner, that works too: drop phase 7 and keep `isCloudEnabled` off.

## On-ramps

Situations that don't start at phase 1, then join the main flow.

- **No idea yet, or a theme without an angle** → `scout idea <theme>` (or `scout chart` to see what is climbing), then `forge` with the recommended idea as the pitch.
- **Only a vague idea** → `/grilling` to sharpen it, then `forge` with the result as the pitch.
- **An existing app appforge didn't build** → `ux-audit` on it first. To bring it into the flow: `forge resume <folder>`, which creates the log and checks off the phases already covered.
- **A competitor to study or beat** → `scout rival <app>` for its numbers, keywords, ads and paywall, `ux-audit` on its listing for its product, then `pitch` with the findings.
- **Coming back after a break** → `recap` to rebuild what happened, then the first unchecked phase.

## Standalone and references

- `scout`: market study before the pitch, from live App Store data (needs the `appstoretracker` MCP server). Read-only.
- `ux-audit`: score any app (code, screenshots or App Store listing) against the six-step engagement framework, with dark patterns flagged. Read-only.
- `recap`: an app's history, rebuilt from past sessions and git.
- `sim`: when the problem is seeing a screen (the simulator, Metro ports, screenshots, Expo Go on a phone).
- `i18n`: when the problem is the two languages.

## Common situations

| You say | Suggest |
|---|---|
| "I want to make an app but don't know what" | `scout chart`, then `scout idea <theme>` on what catches your eye |
| "Is there money in <category>?" / "Who leads <category>?" | `scout idea <category>` |
| "How does <app> make money / get users?" | `scout rival <app>` |
| "I have an idea for an app" | `forge <pitch>`, or `/grilling` first if the idea fits in less than a sentence |
| "Where was I?" | read `docs/FORGE.md`, then the first unchecked phase; `recap` if there is no log |
| "Is my app any good?" | `ux-audit` |
| "Why aren't people coming back?" | `ux-audit`, and look first at Piggy Bank and Itch |
| "The onboarding feels wrong" | `onboarding` |
| "It breaks with long text / on small phones" | `/break-ui` (part of `audit`) |
| "The animations feel off" | `/review-animations` (part of `audit`), or `/ask-emil` for anything motion |
| "I can't see the screen / Metro won't connect" | `sim` |
| "What's left before I can submit?" | `node ${CLAUDE_PLUGIN_ROOT}/scripts/asc.mjs status <bundle>`, the "Waiting on the user" section, then `store` and `ship` |
| "How long did it take, where did the tokens go?" | `python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/forge-metrics.py <repo>`; the Metrics table in `docs/FORGE.md` |
| "Apple rejected it" | read the rejection, fix, then `ship` again; if it's about the listing or privacy, `store` |
| "I found a bug, the app is in review" | `node ${CLAUDE_PLUGIN_ROOT}/scripts/asc.mjs cancel <bundle> --yes` (on the user's yes), fix, then `ship` |
| "The UI changed, the listing / site shows the old one" | `store` step 3 (captures, review notes), then `site`; both before the next submission |
| "Apple granted Family Controls" / "the build fails at signing" | `ship`, "Managed capabilities": tick the capability on each identifier, `eas credentials:configure-build` signed in, `asc.mjs profiles` |
| "This control is confusing" | look for the product rule behind it first (`build` step 2), then the control |
| "Should I add a paywall?" | not before 1.0; then `monetize` |
| "Users want to sync between devices" | `auth` |
| "The name is taken" | `pitch`, step 3 (name check), before anything else |
| "Something is broken in the code" | `/diagnosing-bugs` (outside appforge) |
| "The website looks generic" | `/hallmark` (what `site` uses for the home page) |

## When appforge isn't the answer

Say so and point elsewhere: a bug → `/diagnosing-bugs`; UI or motion craft → `/ask-emil`; a design question that needs to be seen → `/prototype`; general engineering flow → `/ask-matt`; Expo or EAS specifics → `expo:expo-overview`.
