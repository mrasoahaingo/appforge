---
name: store
description: appforge phase 9. App Store listing in English and French (store.config.json), screenshots framed and resized to Apple's formats, everything pushed through the App Store Connect API (asc.mjs), with the browser only for the few pages the API does not cover.
disable-model-invocation: true
---

# Phase 9: store listing

Fastkind's listing took about 180 browser actions in App Store Connect. `asc.mjs` does the same through Apple's API; the browser is left with two short pages. Commands below run from `apps/mobile`, with `ASC=${CLAUDE_PLUGIN_ROOT}/scripts/asc.mjs` and `B=<bundle id>`.

## Steps

1. **`store.config.json`** (the file `eas metadata` also reads), in `en-US`, `en-GB` and `fr-FR`:
   - `apple.info[locale]`: `title`, `subtitle` (30 characters at most), `description`, `keywords` (100 characters at most in total, no word repeating the title), `promoText`, `marketingUrl`, `supportUrl`, `privacyPolicyUrl` (phase 8 URLs).
   - **Search first, from 1.0.** A title and a subtitle can only change with a new version, and a new app with no ratings ranks only on the words they carry. Grassling 1.0, titled "Grassling" alone, came 10th on its own name behind lawn-mowing games and on no search at all; the keywords went into a 1.0.1.
     - Before writing, run `scout rival` (or reuse `docs/research/scout-*.md`) for the searches rivals win, with Apple's search suggestions as the popularity signal.
     - Title = `<Name>: <the main search>` ("Grassling: Block Reels, Shorts"); subtitle = the second search plus the category ("Screen Time Pet & App Blocker"). Keywords: the suggestions' words (free, stop, …), singular, comma-separated, no word already in the title or subtitle.
     - **`en-GB`**: Apple indexes it in France and every English storefront except the US, with its own 100 keyword characters. Same texts as `en-US`, keywords adapted.
     - Another company's product name in the title (Reels, Shorts) is common in a niche (a dozen rivals) and passed review once; write the fallback title without it in the log.
   - **Promo text** first: free, no account, no paywall, in words people search. It can be changed at any time without review.
   - **Every feature mentioned exists in the build being sent.** No mention of what is coming (Plus), no medical or weight-loss promise.
   - Use the complaints from the study (phase 1) as selling points: no required account, no questionnaire, no paywall in front of the main gesture.
   - `apple.categories`, `apple.copyright` ("<year> <Name>").
   - `apple.review.notes`, in English, numbered sections (model: Fastkind's `store.config.json`):
     1. a screen recording on a physical iPhone, from launch: the main flow and, if the app has accounts, account creation with the code then account deletion. **Attach the video to the reply in App Review**, and write so in the notes rather than a link;
     2. purpose and audience;
     3. access: no login required; if accounts exist, where to create one, that sign-in is by code to any address (no demo account needed), and where to delete it;
     4. external services and what each stores (no analytics, ads or tracking if true);
     5. regions and languages (SMS countries if any);
     6. regulation: no medical or weight-loss claims, no third-party protected material.

     Name the buttons exactly as the build labels them (e.g. "Hold to end", not "End now"): the reviewer looks for them. Rewrite and `push` the notes whenever a label or a rule changes.

     The contact itself comes from `~/.config/appforge/asc.json`, never from the repo.
   - `apple.advisory`: the age rating answers, using App Store Connect's `ageRatingDeclaration` attribute names, all `NONE` / `false` for a typical health or utility app. If Apple rejects an attribute name, `asc.mjs` prints the error; fix the name and push again.

2. **`store/asc.json`**, for what `eas metadata` has no field for:

   ```json
   { "price": "free", "releaseType": "AFTER_APPROVAL",
     "availability": { "excludeTerritories": ["CHN"], "availableInNewTerritories": true } }
   ```

   Excluding mainland China avoids having to provide a local license.

3. **Screenshots**, 6 per language, in **one command**:

   ```bash
   node ${CLAUDE_PLUGIN_ROOT}/scripts/store-capture.mjs --app apps/mobile [--locales en-US,fr-FR] [--push]
   ```

   - The screens and the fixture of each are listed in `store/shots.json` (`"01-onboarding": "/?data=empty"`, …), shown at a fixed time (`"at": "14:00"`: the harness's `at=HH:MM`), so times on screen don't depend on when they are taken. Titles go in `store/captions.json` (same names, without `NN-`).
   - The script starts a Metro per language with no `.env`, guest mode (`EXPO_PUBLIC_CAPTURE_GUEST=1`), LogBox hidden and the command file; sets the status bar to 9:41; relaunches the app; captures each screen into `store/screenshots/<locale>/`; cleans up; frames 1320 × 2868 (`store/framed/`) and 1206 × 2622 (`store/framed-6.3/`, which App Store Connect asked for on Fastkind) with `store/compose.mjs`, which also draws the Dynamic Island (`_config.island`). `--push` uploads them. A development build must be installed on the simulator.
   - **Order and captions for search.** Search results show only the first three screenshots: 01 states the promise on the main screen in action ("Block Reels & Shorts", a running lock), 02 the main gesture, 03 the reward. Onboarding goes last ("Free. No account."). Apple reads caption text for ranking: put the searched words in the titles. Captions follow the app's banned-word list too (Grassling's 1.0 shipped "Nothing is lost").
   - `en-GB` uses the `en-US` images: copy `framed*/en-US` to `framed*/en-GB` after composing.
   - Rerun it after every UI change before submission: it costs minutes, not an hour.
   - Look at every final image.
   - **The captures show the build being sent**: same mode (guest-only 1.0: no account card, hence `EXPO_PUBLIC_CAPTURE_GUEST`; `config.ts` keeps `&& !isCaptureGuest` once `auth` switches the account on), same rules (a fixture must still mean what its caption says after a rule change), same labels. Check `git log` on the screens against the date of `store/screenshots`.

4. **Push**, after a dry run:

   ```bash
   node $ASC push $B --dry-run      # read-only: shows every write it would make
   node $ASC push $B
   node $ASC screenshots $B --dir store/framed --dir store/framed-6.3
   ```

   `push` creates the version if needed and fills:
   - texts in every language;
   - categories;
   - age rating;
   - review information;
   - copyright;
   - release type;
   - price;
   - availability.

   `screenshots` replaces each set and infers the display type from the image size.

5. **Verify**: `node $ASC status $B`. Every line shows ✔ except the build, which phase 10 attaches. This replaces rereading each language by hand: Fastkind's French listing was found empty at submission time.

6. **Browser, for the pages the API does not cover.** Load the `claude-in-chrome` skill.
   - **App Privacy**: with the optional account, declare only what the account stores (contact info: email or phone; identifiers: user ID; the synced data), linked to the user, used for app functionality, **no tracking**. "Data Not Collected" only if the app has no account.
   - **Regulated medical device**: "No" if the app neither measures nor diagnoses anything.
   - **Digital Services Act, two levels, both up to the user** (legal declarations):
     - **the account** (Business > Compliance, once): the trader contact information, which Apple verifies (Grassling's was still "In review" after 5 days; past a week, the user writes through developer.apple.com/contact);
     - **each app** (the app's **App Compliance** page > Digital Services Act > Edit): **trader** or **non-trader for this app**. A trader app is "Cannot sell" in all 27 EU storefronts ("Trader status not provided", Pricing and Availability > Manage) until the account's verification ends; a **non-trader** app is on sale in the EU at once (Ebbkind).
     - A free 1.0 with no purchase, ad or subscription: the user may declare it **non-trader for this app** (Ebbkind did; Grassling switched after the EU block). Switch it to **trader before the version that sells** (Plus, phase 11): `monetize` and `ship` say so.

7. **`store/rank-keywords.json`**: the app id, the storefronts it must exist in (with at least two EU ones) and 5 to 10 tracked searches per storefront, taken from step 1. `ship` measures with it after approval.

   If Chrome does not respond, add these items to "Waiting on the user" with the exact clicks, and move on.

## Done when

- `asc.mjs status` is all ✔ except the build.
- App Privacy and the medical device declaration are done, or listed under "Waiting on the user".
- `store.config.json` (with `en-GB`), `store/asc.json`, `store/rank-keywords.json` and the screenshots are committed.
