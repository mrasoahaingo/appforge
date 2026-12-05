# Lessons from Fastkind (November 27-29, 2026) and Grassling (November 30 - December 4, 2026)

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
| Grassling: the approved app was missing from all 27 EU storefronts for days. First blamed on the account's trader verification ("In review"); the real cause was per app: Grassling declared **trader for this app** ("Trader status not provided" until the account is verified), while Ebbkind, **non-trader for this app**, sold in the EU at once. Nothing in `asc.mjs status` shows it | the launch market without the app, two wrong explanations to the user | read the app's Pricing and Availability > Manage before explaining an EU gap; a free 1.0 may be non-trader for this app, switched to trader before the version that sells (`store` step 6, `monetize`) |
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
| Grassling: told the user to send one Family Controls form per extension; the form is per team | a wasted round-trip with the user | one request per team at phase 2; after the grant, the capability ticked per identifier, `eas credentials:configure-build` signed in, `asc.mjs profiles` before the build (`ship`) |
| Grassling: first submission refused by Apple (content rights not declared, App Privacy filled but not published), the reason hidden by a swallowed 409 | a submit attempt and a probe | `asc.mjs push` sets the content rights, `submit` prints Apple's associated errors; App Privacy "Publish" is a user click |
| Grassling build 3, in review: the lock button looked dead for up to 15 s (the screen's clock ticked every 15 s) and apps stayed shielded after "Undo" (the monitor extension blocked again, late) | version withdrawn from review, builds 4 to 9 | refresh `now` on data changes; block only from the app, heal the shield on catch-up; test lock → end at once on a real iPhone before submitting (`build` step 9, `ship` step 7) |
| Grassling: "Undo" made the big button, then replaced by "End now", then the user saw that ending early farmed time: the real fix was the reward rule (only a kept lock counts) | three UI rounds and two builds | decide the reward rule and what stopping early does before coding it (`build` step 2); look for the rule behind a confusing control |
| Grassling: Settings opened as a sheet over the garden sheet, Apps as a third | flagged by the user against Apple's HIG | screens opened from a sheet are pushed inside it (`build` step 9) |
| Grassling: hold-to-end with `Pressable`'s `onLongPress` opened the summary over a touch React Native still held: the sheet's "OK" needed two taps; acting on release made the sheet wait for the finger | two builds and a debug session | a native long press (Gesture Handler) for any hold that opens a sheet (`build` step 9) |
| Grassling: store captures taken before two UI redesigns, and with the account card that the guest-only build hides | captures redone three times | captures after the last UI change, in the build's mode, retaken on every UI change before submission (`store` step 3) |
| Grassling: splash = the icon faded into a disc; the user wanted the mascot | a native build | `art/raw/splash.png` (the mascot, live render frame when there is one) on the app's background color (`art` step 7) |
| Grassling: the website's hero video 404'd (locale proxy matcher), and the site still promised the old rule after the rule change | a redeploy | the overlay's `proxy.ts` lets `.mp4`/`.webm` through; a rule change rewrites the site's sentences too (`site`) |
| Grassling: a temporary `config.ts` flag (guest-mode captures) nearly went into an EAS build, which uploads the working tree | caught before upload | start EAS builds from a clean tree, then make temporary edits (`ship` step 3) |

| Grassling 1.0 titled "Grassling" alone, keywords chosen without search data: on release day it came 10th on its own name (behind lawn-mowing games) and on none of 24 tracked searches | a 1.0.1 just for search (new version, screenshots, build, review) | `scout rival` before the listing; title `<Name>: <main search>`, `en-GB` listing, screenshots in search order with keyword captions (`store` steps 1 and 3) |
| Grassling site and Vercel project: deployment URLs public, functions in `iad1` while the privacy page said Paris, no security header, no sitemap or hreflang, "Coming soon" after approval | a hardening pass and a redeploy on release day | security and SEO are part of `site` step 4-5; the badge and Smart App Banner at `ship` step 9 |
| Grassling: `grassling.vercel.app` set to redirect to the custom domain right after buying it, while the `.app` registry had not yet published Vercel's nameservers | about 10 minutes of site outage | buy and add the domain, wait until `https://<domain>` answers 200 with its certificate, only then redirect `<slug>.vercel.app` to it (`site` step 5) |
| Grassling: a `user.created` webhook that had failed (wrong key) was retried by Svix after `user.deleted` and recreated a deleted user's profile, email included | found by counting profiles after the first real sign-in; a migration, 9 tests, a privacy line | tombstones for deleted accounts from the first migration (`auth`, Supabase); count rows against Clerk users after any webhook test |

## What worked, to do again

- The negative review study (9,800 reviews, 13 apps) produced the name, the positioning, the listing's selling points and the Plus model.
- Forks with strict write scopes (database + core tests, website, i18n by folder, screenshots, site-only mode) ran in parallel without conflicts.
- The dev harness (fixtures + command file): every state checked on screen without a single tap.
- The Clerk CLI: app, configuration and SMS sign-in tested end to end without the dashboard.
- Product rules only in `packages/core`, tested (190 tests): the website and the app never drift apart.
