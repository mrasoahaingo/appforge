# appforge

**From pitch to App Store: a Claude Code plugin that builds a mobile mini app autonomously.**

You give a pitch in a few sentences. Claude then runs through the steps:
- study of competitors' negative App Store reviews;
- picking a free name;
- plan, Expo + Next.js skeleton, and build;
- visuals, onboarding and UX audit;
- website and App Store listing;
- TestFlight build, then submission to Apple.

It decides alone and records every decision in a log (`docs/FORGE.md`). It only stops for what belongs to you: identity, spending, public or irreversible acts.

The method comes from a real app, **Fastkind**, an intermittent fasting tracker framed, built, translated and submitted to the App Store in 3 days (November 27-29, 2026). Every trap hit along the way became a rule: see [`references/lessons.md`](references/lessons.md).

> Apps produced are in English by default, with French as a second language.

## Commands

| Command | Role |
|---|---|
| `/appforge:ask-mike` | router: reads where your app stands and suggests the next command |
| `/appforge:forge <pitch>` | conductor: runs every phase and keeps the log; `/appforge:forge resume <folder>` to continue |
| `/appforge:pitch` | 1. framing: competitors, negative reviews, name, `docs/PLAN.md` |
| `/appforge:scaffold` | 2. pnpm monorepo (Expo, Next.js, `packages/core`), bilingual, booting on the simulator |
| `/appforge:build` | 3. tested core, single-gesture screen, widget, Live Activity, every state checked on screen |
| `/appforge:art` | 4. art direction and generated visuals (Kie.ai) |
| `/appforge:onboarding` | 5. Demo-First onboarding, picked from three prototypes |
| `/appforge:audit` | 6. engagement audit (`ux-audit`), extreme data (`/break-ui`), motion review, then fixes |
| `/appforge:site` | 7. EN/FR Next.js website on Vercel, legal pages, home page |
| `/appforge:store` | 8. App Store listing, framed screenshots, App Store Connect |
| `/appforge:ship` | 9. EAS, TestFlight, submission on go-ahead |
| `/appforge:auth` | 10. (v1.1) Clerk accounts, Supabase, guest-to-account merge |
| `/appforge:monetize` | 11. (v1.1) Plus offer with RevenueCat, transparent subscription |
| `/appforge:ux-audit` | standalone: scores any app, from its code, screenshots or App Store listing, against the six-step engagement framework, and flags dark patterns |
| `/appforge:sim` | reference: driving and capturing the iOS simulator without taps |
| `/appforge:i18n` | reference: English by default, French, no library |
| `/appforge:recap` | an app's history, rebuilt from Claude Code sessions |

Not sure which one you need, or where your app stands? **`/appforge:ask-mike`** reads the app's log and state and suggests the next move.

Only `forge` is model-invocable: a pitch is enough to trigger it. Phases are read from `forge`, or typed by hand.

## Product rules

They apply to every app produced:

- **One gesture** on open, under the thumb, with a preselected setting. Nothing in front of it, except an onboarding of 2 or 3 skippable questions.
- **Something earned from the first tap**, and no screen that shows zero.
- **A kind tone**: no "failed", a streak that forgives, no guilt-tripping alerts.
- **1.0 ships free, in guest mode.** Accounts and the paid offer come in 1.1. The offer adds without ever taking away, appears after the Habit Moment, and the subscription is transparent.
- **The listing only mentions what exists** in the build being sent.

The audit grid, [`references/engagement-checklist.md`](references/engagement-checklist.md), follows the six-step framework from the App Breakdown video ["How to design an app SO addictive people can't stop using it"](https://www.youtube.com/watch?v=NHIq3HnokOI) (Itch, Lazy Thumb, Paved Path, Slot Machine, Bottomless Pit, Piggy Bank), with an ethics verdict on each lever: the goal is a daily habit, not compulsion. If you have your own UX doctrine (the `guidelines` file in the profile), it adds to the grid and wins where they disagree.

## Requirements

- macOS with Xcode and an iOS simulator; Node and pnpm; Python 3; `curl` and `dig`.
- Accounts, signed in through their CLIs: Expo/EAS, Apple Developer, Vercel; then Clerk and RevenueCat for 1.1.
- Chrome with the Claude extension, for App Store Connect.
- A [Kie.ai](https://kie.ai) key for visuals (optional).
- Claude Code. The plugin relies on third-party skills when they are installed: the Expo plugin, `clerk-cli`, `/hallmark`, `/break-ui`, `/prototype`, `review-animations`, `claude-in-chrome`. Without them, the steps still work, with fewer guardrails.

## Installation

```bash
claude plugin marketplace add mrasoahaingo/appforge
claude plugin install appforge@appforge
```

Then create your local profile: it stays on your machine and is never committed.

```bash
mkdir -p ~/.config/appforge
cp ~/.claude/plugins/marketplaces/appforge/references/profile.example.md ~/.config/appforge/profile.md
```

Fill it in: folders, bundle prefix, Apple team, Vercel team… Otherwise, `/appforge:forge` creates it with you on the first run.

**Reference app**: `scaffold` copies an app you have already built (`reference_app` in the profile), which saves redoing the delicate setup (Metro, NativeWind, widgets, dev harness). Without a reference app, it starts from `create-expo-app` and `create-next-app` and rebuilds the structure described in the skill. Your first app then serves as the reference for the next ones.

## Contents

- `skills/`: one command per folder.
- `references/`:
  - `lessons.md`: lessons from Fastkind;
  - `engagement-checklist.md`: the audit grid (six-step framework, onboarding, monetization, dark patterns);
  - `plan-template.md`: an app's plan;
  - `forge-journal.md`: the build log;
  - `agents-md-template.md`: an app's `AGENTS.md`;
  - `profile.example.md`: the profile template.
- `scripts/`:
  - `store-research.py`: a category's apps and their 1-2 star reviews (Apple's public iTunes Search API and RSS feeds);
  - `name-check.py`: App Store namesakes and domain DNS;
  - `pty-run.py`: drives, through a file, a CLI that requires a terminal (`eas credentials`, the first `eas submit`);
  - `recap-sessions.py`: history of exchanges with Claude Code about an app.

## Limits

- iOS first: Android has not been done end to end yet.
- The plugin has been used for one app. It will change with each new app.
- The legal notice approach described (publisher with no address for a free app) reflects French law as understood for this project: it is not legal advice.

## License

MIT
