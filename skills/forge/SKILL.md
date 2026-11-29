---
name: forge
description: Builds a complete mobile mini app from a pitch, from framing to App Store submission, autonomously. Use when the user gives an app pitch or idea and wants it built ("build an app", "new mini app", "from this pitch"), or wants to resume an app started with appforge (a repo with docs/FORGE.md).
argument-hint: "<pitch> | resume <folder>"
---

# Forge: from pitch to App Store

The conductor of the appforge plugin. It runs the phases in order, each described in its own skill, and keeps the app repo's **log**, `docs/FORGE.md`.

The plugin folder is the parent of this skill's folder (`${CLAUDE_PLUGIN_ROOT}`). To run a phase, read `${CLAUDE_PLUGIN_ROOT}/skills/<phase>/SKILL.md` and follow it. Phase skills are not model-invocable, on purpose.

## Before starting

0. **Profile**: read `~/.config/appforge/profile.md`. It holds the paths and identifiers that skills write in angle brackets (`<projects>`, `<guidelines>`, `<reference_app>`, `<bundle_prefix>`, `<vercel_scope>`…).
   - If it is missing, create it from `${CLAUDE_PLUGIN_ROOT}/references/profile.example.md`. Infer what the machine tells you (`eas whoami`, `vercel teams ls`, `gh auth status`), then ask for the rest in a single question.
   - A missing optional key (`roadmap`, `reference_app`, `projects_index`) skips whatever depends on it.
1. Read, in this order:
   - `<guidelines>`: the UX doctrine, which has the final say. Without it, use the product rules in the plugin README.
   - `<roadmap>`, if it exists: the human-facing roadmap.
   - `${CLAUDE_PLUGIN_ROOT}/references/lessons.md`: the traps already paid for.
2. **Resume**: if the argument names a folder, or the current folder contains `docs/FORGE.md`, reread that log and resume at the first unchecked phase. Never redo a checked phase.
3. **Preflight**, in one pass, with results recorded in the log:
   - `eas whoami`;
   - `vercel whoami`;
   - `CLERK_MODE=agent clerk whoami < /dev/null`;
   - `gh auth status`;
   - the Kie.ai key file from the profile is present;
   - `xcrun simctl list devices available | head`;
   - `docker info` (local Supabase), only if v1.1 is planned.
   - Anything missing becomes a "waiting on the user" line. It blocks only the phase that needs it, never the start.
4. Create the log from `${CLAUDE_PLUGIN_ROOT}/references/forge-journal.md` as soon as the app folder exists (end of `pitch`).

Write the app's documentation (`docs/`, `README.md`, code comments) in the user's language.

## Phases

| # | Phase | Skill | Deliverable, done when |
|---|---|---|---|
| 1 | Framing | `pitch` | complete `docs/PLAN.md`, name free on the App Store in the target countries |
| 2 | Skeleton | `scaffold` (+ `i18n`) | monorepo that boots on the simulator in English and French, `pnpm check` green, first commit |
| 3 | Build | `build` | every fixture state seen on screen, in both languages |
| 4 | Visuals | `art` | icon, splash screen, backgrounds, derived by script |
| 5 | Onboarding | `onboarding` | Demo-First onboarding picked from 3 prototypes, motion reviewed |
| 6 | Audit | `audit` (uses `ux-audit`) | engagement audit with no dark pattern left, `/break-ui` and `/review-animations` handled |
| 7 | Website | `site` | site live on Vercel: home, support, privacy, terms, EN/FR |
| 8 | Store listing | `store` | `store.config.json`, framed EN/FR screenshots, App Store Connect filled in |
| 9 | Delivery | `ship` | build on TestFlight, then submission **on explicit go-ahead** |
| 10 | v1.1: accounts | `auth` | end-to-end Clerk sign-in, guest-to-account merge, account deletion |
| 11 | v1.1: revenue | `monetize` | Plus offer through RevenueCat, App Store Connect products, transparent subscription |

`sim` (driving the simulator without taps) and `i18n` are references the other phases consult. `ux-audit` also runs on its own, on any app or a competitor's listing. `recap` rebuilds an app's history from past sessions.

**Release strategy**: 1.0 ships **free, in guest mode**, with no account and no paywall. That is how Fastkind was submitted in 3 days. Accounts and Plus come in 1.1. The 1.1 code can already exist in 1.0, switched off by flags (`isCloudEnabled`, `LEGAL.features`), as in Fastkind.

## Autonomy rules

Decide alone, using the defaults in the README and the profile, and record each decision in the log with a one-line reason. The user reads the log; they do not approve each step.

**Stop, and add a line under "waiting on the user"**, only for:

- **Identity and personal data**: name, address, phone, date of birth, passwords, 2FA codes.
- **Spending**:
  - paid plans (Vercel Pro, real Clerk SMS outside test numbers);
  - more than 15 Kie.ai images for one app;
  - buying a domain.
- **Public or irreversible acts**:
  - submitting for Apple review;
  - public GitHub repository;
  - sending emails;
  - legal declarations (Digital Services Act, trader status).
- **The publisher's legal status**: never invent it.

A wait blocks only its own phase: move on to the next one if it does not depend on it, and come back later.

**Parallel work**: when two parts can move forward independently, for example core + database, website, or screens, hand them to agents with strict, non-overlapping write scopes.

- In herdr (`$HC_TERMINAL_ID` set): `hc run … dev` agents, following the user's global instructions, 4 at most.
- Otherwise: the Agent tool (fork or general-purpose), with in the prompt: the exact scope, "do not launch other agents, do not commit", and the done criterion.
- Review each agent's diff before checking anything off.

## After each phase

1. `pnpm check` (`typecheck`, `lint`, `test`), and `pnpm db:test` if a migration changed.
2. Check the phase off in `docs/FORGE.md` and add to the log:
   - the decisions;
   - what was verified, and how (screen, test, or code only);
   - what is waiting on the user.
3. Local commit (`git commit`). Never push without being asked.
4. A 3 to 6 line report to the user, then carry on without waiting for an answer, unless one of the stops above applies.

## End

When phase 9 is submitted, or blocked only by things waiting on the user, report:
- the TestFlight link;
- the website link;
- the submission status;
- the "waiting on the user" list.

Then offer v1.1 (phases 10 and 11).
