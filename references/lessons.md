# Lessons from Fastkind (November 27-29, 2026)

What cost time, and the rule that prevents it. Every appforge phase already applies these rules; this file says why.

| What happened | Cost | Rule |
|---|---|---|
| The name "FastPure" was already taken on the App Store, found out on day 2 | 78 files renamed, a new App Store Connect record, the old one orphaned | name checked in phase 1, before the skeleton (`name-check.py`) |
| App written in French, then switched to English by default on day 2 | 4 translation agents | bilingual from the skeleton, English by default |
| Onboarding missing, then added, then "going round in circles", then redone | 4 iterations over one day | aim straight for the "Miniature" model (`onboarding`) |
| First paywall built without Apple's rules or placement rules | one more `/hallmark` pass | billed price most visible, "Recommended" on yearly, entry points listed (`monetize`) |
| The "current" RevenueCat offering held no packages | an hour of back-and-forth with the user over the dashboard | diagnose through the API before asking anything |
| The Chrome extension did not respond several times | blockers | CLI first (Clerk, Vercel, EAS, RevenueCat through its API); Chrome only for App Store Connect and what has no API |
| `eas metadata:push` filled in English only | the French listing found empty at submission time | reread every language in App Store Connect after uploading |
| App Store Connect asked for 6.1/6.3" screenshots, not 6.9" | last-minute resizing | produce 1320 × 2868 and 1206 × 2622 |
| A postal address was requested for the legal notice | a question to the user for nothing | for a free 1.0: publisher = app name + a dedicated Gmail, host named; full identity only before selling |
| Apple review contact: phone required | submission delayed | ask the user for it at minute 0 |
| Digital Services Act not declared | the app is not distributed in the EU until it is | add it to "waiting on the user" as early as phase 9 |
| Metro and the command servers killed at the background task limit | repeated restarts | `hc run --outlive-parent` in herdr; otherwise a long timeout, and tell the user |
| Port 8081 taken by another project, `RCT_jsLocation` ignored | the app loaded the other project's bundle | build with `--port` baked in |
| A user message meant for another session ("the reader") | — | say so, change nothing, offer both readings |
| One audit pass (guidelines) created two breaks found by `/break-ui` | — | run `/break-ui` after the checklist fixes |
| Simulators deleted mid-day (not by Claude) | no screenshots possible | recreate a dedicated `<slug>-check` simulator, never touch the others |
| All the work stayed out of git until day 3 | no rollback point | a local commit at the end of each phase |
| Test Store prices (3.99 / 53.99) differed from the plan's (4.99 / 69.99) | an inconsistency to fix before 1.1 | the plan's prices are the reference; align the products on them |
| Translating Ebbkind (ex-BreatheFlow), an agent replaced the widget's literal default props with a call to `emptyWidgetContent()` | EAS build failed at "Build ExpoWidgets Bundle" (`is not a function`), 15 minutes lost | widget default props stay a literal inside the widget file; `i18n` says so, and a widget change is checked with a local native build before EAS |
| Creating a French version localization made Apple create the French app info localization by itself | `asc.mjs push` failed with a duplicate on its first real run | fixed in `asc.mjs`: it re-reads before writing |
| Collapsed Dynamic Island: circular `ProgressView` with a black disc to hide its built-in timer text | the digits spilled out on a real device, unseen on the simulator | no circular `ProgressView` in the island: a fixed SF Symbol and the timer (`widgets/README.md`) |
| Email sign-in by link, which opened the website then returned to the app | a dependency on the deployed site, twice the sign-in code | one code flow for email and SMS (`auth`) |
| Production build profile without an explicit EAS environment | the production variables (Clerk, Supabase) at risk of not being read | `"environment": "production"` in the overlay's `eas.json` |
| 1.0 submitted free with an optional account (code by email or SMS), Plus pushed to 1.1 | the account added late, just before submission | the account is phase 7 of 1.0: optional, deletable, never in front of the main gesture; a review video shows creation and deletion (`store`) |
| Grassling scaffold: `new-app.mjs` run in a foreground shell call, cut at the 10-minute limit during the installs; its `pnpm add` kept running alone, and a rerun into the emptied temporary folder fought it over `node_modules` (one `pnpm add -D` took 18 minutes) | about 30 minutes of phase 2 lost | `new-app.mjs` runs in the background (`scaffold` step 1) and refuses to start while a `node`/`pnpm` process still works in the destination; rerun into a new folder |
| Grassling, first Release build for a real iPhone: Metro refused `expo-router/assets/file.png` (in the root `node_modules`, outside the watch folders); then the ASC API key could not enable Family Controls on the extensions' identifiers | two failed device builds | the overlay's `metro.config.js` watches the workspace root; a Screen Time app goes on a real iPhone through a local `xcodebuild -allowProvisioningUpdates` with the user's Apple account added in Xcode (EAS internal builds are ad hoc and need the Distribution entitlement) |

## What worked, to do again

- The negative review study (9,800 reviews, 13 apps) produced the name, the positioning, the listing's selling points and the Plus model.
- Forks with strict write scopes (database + core tests, website, i18n by folder, screenshots, site-only mode) ran in parallel without conflicts.
- The dev harness (fixtures + command file): every state checked on screen without a single tap.
- The Clerk CLI: app, configuration and SMS sign-in tested end to end without the dashboard.
- Product rules only in `packages/core`, tested (190 tests): the website and the app never drift apart.
