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

## One evening instead of three days

Fastkind took 2.5 calendar days. Claude was actually working about 10 hours of that, and wrote 1.3M tokens, but read 444M tokens back from cache: long sessions rereading their whole context at every turn. The rest was waiting, on the user, on Apple, on usage limits. appforge targets **one evening, about 4 hours of work, for a 1.0**:

- **No rework**: the traps already hit are rules (wrong name, translation after the fact, four onboarding iterations, an empty French listing…).
- **Everything the user must provide is asked at minute 0**: review contact, contact email, API key, budget. Then the run goes unattended until the go-ahead to submit.
- **Each phase runs in a fresh-context subagent**, mechanical phases on a cheaper model, so the conductor's context stays small.
- **Long waits start early**: the first EAS build, App Store Connect record and placeholder website go out right after the skeleton, while the app is being built.
- **Scripts instead of tokens**: the app is generated from a starter template (`new-app.mjs`), the App Store listing goes through Apple's API instead of the browser (`asc.mjs`), and screenshots are framed by script.
- **Measured**: `forge-metrics.py` fills a per-phase table of active time and tokens in each app's log, so every run shows where the evening went.

## Commands

| Command | Role |
|---|---|
| `/appforge:ask-mike` | router: reads where your app stands and suggests the next command |
| `/appforge:forge <pitch>` | conductor: runs every phase and keeps the log; `/appforge:forge resume <folder>` to continue |
| `/appforge:pitch` | 1. framing: competitors, negative reviews, name, `docs/PLAN.md` |
| `/appforge:scaffold` | 2. app generated from the starter template (Expo, Next.js, `packages/core`), bilingual, booting on the simulator |
| `/appforge:build` | 3. tested core, single-gesture screen, widget, Live Activity, every state checked on screen |
| `/appforge:art` | 4. art direction and generated visuals (Kie.ai) |
| `/appforge:onboarding` | 5. Demo-First onboarding, picked from three prototypes |
| `/appforge:audit` | 6. engagement audit (`ux-audit`), extreme data (`/break-ui`), motion review, then fixes |
| `/appforge:site` | 7. EN/FR Next.js website on Vercel, legal pages, home page |
| `/appforge:store` | 8. App Store listing and framed screenshots, pushed through the App Store Connect API |
| `/appforge:ship` | 9. EAS, TestFlight, build attached and submitted through the API on go-ahead |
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
- An App Store Connect API key (Team Key, role App Manager), for `asc.mjs`.
- Chrome with the Claude extension, for the few App Store Connect pages the API does not cover (App Privacy, medical device declaration).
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

Fill it in: folders, bundle prefix, Apple team, Vercel team… Otherwise, `/appforge:forge` creates it with you on the first run. App Store Connect credentials and your App Review contact go in `~/.config/appforge/asc.json` (format in `profile.example.md`), next to the `.p8` key.

**Starter template**: `scaffold` generates each app from `templates/starter` with `scripts/new-app.mjs`. It is a small but real app (one-tap home screen, persisted store, example rule with tests, dev harness, site-only website with legal pages, image and screenshot scripts) that installs, passes its checks, bundles for iOS and builds its website. Widget and Live Activity are documented snippets in `apps/mobile/src/widgets/README.md`, enabled per app.

## Contents

- `skills/`: one command per folder.
- `templates/starter/`: the app template used by `scaffold`.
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
  - `recap-sessions.py`: history of exchanges with Claude Code about an app;
  - `new-app.mjs`: generates an app from the starter template;
  - `asc.mjs`: App Store Connect through Apple's API (listing texts, categories, age rating, review information, price, availability, screenshots, build, submission, status);
  - `forge-metrics.py`: active time and tokens per phase, from Claude Code transcripts.

## Limits

- iOS first: Android has not been done end to end yet.
- The plugin has been used for one app. It will change with each new app.
- `asc.mjs` follows Apple's API documentation but has not yet run against a real App Store Connect account; run `push --dry-run` and `status` first.
- The starter has been installed, checked, bundled and built, but not yet run on a simulator through a native build.
- The legal notice approach described (publisher with no address for a free app) reflects French law as understood for this project: it is not legal advice.

## License

MIT
