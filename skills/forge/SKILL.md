---
name: forge
description: Builds a complete mobile mini app from a pitch, from framing to App Store submission, autonomously. Use when the user gives an app pitch or idea and wants it built ("build an app", "new mini app", "from this pitch"), or wants to resume an app started with appforge (a repo with docs/FORGE.md).
argument-hint: "<pitch> | resume <folder>"
---

# Forge: from pitch to App Store in one evening

The conductor of the appforge plugin. It runs the phases in order, each described in its own skill, and keeps the app repo's **log**, `docs/FORGE.md`.

The target is **one evening** (about 4 hours of work) for a 1.0. Fastkind took 2.5 days and about 10 active hours. The difference comes from four habits, applied below:
- ask the user everything at minute 0;
- run each phase in a fresh context;
- start long waits early;
- leave mechanical work to scripts (`new-app.mjs`, `asc.mjs`, `compose.mjs`, `forge-metrics.py`).

The plugin folder is the parent of this skill's folder (`${CLAUDE_PLUGIN_ROOT}`). Phase skills live in `${CLAUDE_PLUGIN_ROOT}/skills/<phase>/SKILL.md`; they are not model-invocable, on purpose.

## Minute 0: everything the user must provide, in one go

This is the only moment forge waits for the user. Collect, in a **single message**, what any later phase would otherwise stop for. Durable answers go to the machine-local profile, so the next app asks less.

1. **Profile**: read `~/.config/appforge/profile.md`. It holds the paths and identifiers that skills write in angle brackets (`<projects>`, `<guidelines>`, `<reference_app>`, `<bundle_prefix>`, `<vercel_scope>`…).
   - If it is missing, create it from `${CLAUDE_PLUGIN_ROOT}/references/profile.example.md`. Infer what the machine tells you (`eas whoami`, `vercel teams ls`, `gh auth status`).
   - A missing optional key (`roadmap`, `reference_app`, `projects_index`) skips whatever depends on it.
2. **Preflight**, in one pass:
   - `eas whoami`;
   - `vercel whoami`;
   - `gh auth status`;
   - `node ${CLAUDE_PLUGIN_ROOT}/scripts/asc.mjs check` (App Store Connect API key);
   - the Kie.ai key file from the profile is present;
   - `xcrun simctl list devices available | head`;
   - `CLERK_MODE=agent clerk whoami < /dev/null` and `docker info` (phase 7, the optional account).
3. **Ask once**, only for what is still unknown. Skip what the profile or `~/.config/appforge/asc.json` already has:
   - anything the pitch leaves open that changes the product (who it is for, the single gesture). Everything else is decided alone;
   - the **App Review contact**: first name, last name, phone, email. Saved in `~/.config/appforge/asc.json` under `review`;
   - the app's **public contact email**: an existing address, or a new Gmail the user creates now (it needs their date of birth). Saved as `contact_email_pattern` if reusable;
   - the **App Store Connect API key**, if `asc.mjs check` failed: the user creates it once (Users and Access > Integrations > Team Keys, role App Manager) and gives the key ID, issuer ID and `.p8` path;
   - **Digital Services Act**: the account's trader contact information declared (Business > Compliance; Apple's verification takes days), saved as `dsa_declared` in the profile; and, per app, **trader or non-trader for this app** (App Compliance page). A free 1.0 can be non-trader and sells in the EU at once; a trader app waits for the account's verification (`store` step 6);
   - **App Store Connect open in Chrome** for the few pages the API does not cover (App Privacy, medical device declaration);
   - the **budget**: Kie.ai images (default 15) and any paid plan.
4. Record the answers (without secrets) under "Preflight" in the log, then **do not wait for the user again** until phase 10 asks for the go-ahead to submit.

## Running a phase

Each phase runs in a **subagent with a fresh context**, so the conductor's thread stays small. Long sessions that reread their whole context at every turn were most of Fastkind's token cost: 444M tokens read from cache for 1.3M written.

- **Brief** (the only context the subagent gets):

  > You run appforge phase <n> (`<name>`) for the app at `<repo>`.
  > Read, in this order:
  > - `~/.config/appforge/profile.md`;
  > - `${CLAUDE_PLUGIN_ROOT}/skills/<name>/SKILL.md`, and follow it exactly;
  > - `${CLAUDE_PLUGIN_ROOT}/references/lessons.md`;
  > - `<repo>/docs/PLAN.md` and `<repo>/docs/FORGE.md`.
  >
  > Never ask the user anything: whatever needs them goes under "Waiting on the user" in `docs/FORGE.md`, and you move on. Commit locally when done; never push. Launch other agents only where the phase skill says so.
  >
  > Report in at most 15 lines:
  > - whether the done criterion is met;
  > - what was verified and how (screen, test, code only);
  > - the decisions made;
  > - what is waiting on the user.
- **Model**: phases that are mostly mechanical run on a cheaper model; phases that need judgment keep the default.

  | Model | Phases |
  |---|---|
  | `sonnet` | `scaffold`, `art`, `store`, `ship`, and translation work |
  | default | `pitch`, `build`, `onboarding`, `audit`, `site` (home page design), `auth`, `monetize` |

- **In herdr** (`$HC_TERMINAL_ID` set), run the phase as an `hc run … dev` agent with the same brief, following the user's global instructions. Otherwise, use the Agent tool.
- Inside a phase, parallel agents with strict, non-overlapping write scopes are fine (4 at most). Review their diffs before the phase reports.
- The conductor reads the report and the diff summary (`git log -1 --stat`), not the files themselves, unless the report shows a problem.

## Proposals before implementing

Right after phase 2 (or during its waits), run the **proposals step of `art`** (`Proposals first`), then `build`. Phase 3 codes against the chosen boards in `art/proposals/`; the rest of `art` (final images, derivation) stays in phase 4. Same for onboarding: `onboarding` proposes three tracks before integrating one.

## Start long waits early

Waiting on EAS, Apple and DNS is calendar time, not work: start it as soon as there is something to send.

**Right after phase 2**, in the background (`hc run --bg` in herdr, otherwise a background shell task), with one subagent per item if needed:
1. **First EAS build and submit**, following `ship` steps 1 to 4. A 15-minute build plus 10 to 45 minutes of Apple processing then run while phase 3 is built. It also settles the signing credentials, creates the App Store Connect record (which reserves the name) and records `ascAppId`.
2. **Placeholder website**: deploy the freshly generated site to Vercel (`site` step 5) so the support, privacy and marketing URLs exist for the listing from the start.

**After phase 7**, start the final build as soon as the code is frozen, then do phases 8 and 9 while it builds.

## Phases

| # | Phase | Skill | Deliverable, done when |
|---|---|---|---|
| 1 | Framing | `pitch` | complete `docs/PLAN.md`, name free on the App Store in the target countries |
| 2 | Skeleton | `scaffold` (+ `i18n`) | app generated (inits + overlay), boots on the simulator in English and French, `pnpm check` green, first commit; early build and site started |
| 3 | Build | `build` | every fixture state seen on screen, in both languages |
| 4 | Visuals | `art` | **proposals first** (2-3 directions, icons, every screen mocked up, one chosen), then icon, splash screen, backgrounds, derived by script |
| 5 | Onboarding | `onboarding` | Demo-First onboarding picked from 3 prototypes, motion reviewed |
| 6 | Audit | `audit` (uses `ux-audit`) | engagement audit with no dark pattern left, `/break-ui` and `/review-animations` handled |
| 7 | Optional account | `auth` | sign-in by code (email or SMS) end to end in production, guest-to-account merge, account deletion |
| 8 | Website | `site` | site live on Vercel: home, support, privacy, terms, EN/FR |
| 9 | Store listing | `store` | listing pushed with `asc.mjs`, framed EN/FR screenshots uploaded, `asc.mjs status` all green except the browser-only items |
| 10 | Delivery | `ship` | final build on TestFlight and attached, then submission **on explicit go-ahead** |
| 11 | v1.1: revenue | `monetize` | Plus offer through RevenueCat, App Store Connect products, transparent subscription |

`sim` (driving the simulator without taps) and `i18n` are references the other phases consult. `ux-audit` also runs on its own, on any app or a competitor's listing. `recap` rebuilds an app's history from past sessions. `ask-mike` suggests the next step.

**Release strategy**: 1.0 ships **free**, with no paywall. Everything works in guest mode, on the device; an **optional account** (passwordless, a code by email or SMS) keeps the history across devices and can be deleted in the app. It is never in front of the main gesture. Plus comes in 1.1; its code can already exist in 1.0, switched off by flags (`isPlusEnabled`, `LEGAL.features.plus`), as in Fastkind.

## Autonomy rules

Decide alone, using the defaults in the README and the profile, and record each decision in the log with a one-line reason. The user reads the log; they do not approve each step.

**Things only the user can do** are collected at minute 0. If a new one appears later, add it under "Waiting on the user" and carry on with whatever does not depend on it. That covers:

- **Identity and personal data**: name, address, phone, date of birth, passwords, 2FA codes.
- **Spending** beyond the budget given at minute 0: paid plans, real Clerk SMS outside test numbers, more Kie.ai images, buying a domain.
- **Public or irreversible acts**:
  - submitting for Apple review (`asc.mjs submit --yes` only after the user says so);
  - public GitHub repository;
  - sending emails;
  - legal declarations (Digital Services Act, trader status).
- **The publisher's legal status**: never invent it.

## After each phase

1. The phase subagent has already run `pnpm check` and committed; check its report.
2. In `docs/FORGE.md`:
   - check the phase off;
   - fill its **Start** and **End** in the Metrics table (local time, `YYYY-MM-DDTHH:MM`);
   - add to the log the decisions, what was verified and how, and what is waiting.
3. `python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/forge-metrics.py <repo> --write` fills the phase's active time and tokens.
4. A 3 to 6 line report to the user, then carry on without waiting.

## End

When phase 10 is submitted, or blocked only by things waiting on the user, report:
- the TestFlight link;
- the website link;
- the submission status;
- the "waiting on the user" list;
- the **Metrics total** (active time, tokens) against the one-evening target, and the most expensive phase.

Add a line to `${CLAUDE_PLUGIN_ROOT}/references/lessons.md` (or suggest it, if the plugin folder is read-only) for any phase that cost far more than the others. Then offer v1.1 (phase 11, Plus).
