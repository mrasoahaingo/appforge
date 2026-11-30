---
name: store
description: appforge phase 9. App Store listing in English and French (store.config.json), screenshots framed and resized to Apple's formats, everything pushed through the App Store Connect API (asc.mjs), with the browser only for the few pages the API does not cover.
disable-model-invocation: true
---

# Phase 9: store listing

Fastkind's listing took about 180 browser actions in App Store Connect. `asc.mjs` does the same through Apple's API; the browser is left with two short pages. Commands below run from `apps/mobile`, with `ASC=${CLAUDE_PLUGIN_ROOT}/scripts/asc.mjs` and `B=<bundle id>`.

## Steps

1. **`store.config.json`** (the file `eas metadata` also reads), in `en-US` and `fr-FR`:
   - `apple.info[locale]`: `title`, `subtitle` (30 characters at most), `description`, `keywords` (100 characters at most in total, no word repeating the title), `promoText`, `marketingUrl`, `supportUrl`, `privacyPolicyUrl` (phase 8 URLs).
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

3. **Screenshots**, 6 per language:
   - Take them with the harness (`sim`), one language at a time, on a 6.9" iPhone, into `store/screenshots/<locale>/NN-name.png`.
   - Titles go in `store/captions.json`.
   - Framing: `node store/compose.mjs`. It uses headless Chrome and outputs 1320 × 2868 into `store/framed/`.
   - Also produce 1206 × 2622 (`sips -z 2622 1206`) into `store/framed-6.3/`: App Store Connect asked for that size on Fastkind.
   - Look at every final image.
   - **The captures show the build being sent**: same mode (a guest-only 1.0 shows no account card: `EXPO_NO_DOTENV=1` is not enough when keys reach Metro another way, so set the flag off in `config.ts` for the session and `git checkout` it after), same rules (a fixture must still mean what its caption says after a rule change), same labels. Take them **after** the last UI change, and take them again whenever the UI changes before submission: check `git log` on the screens against the date of `store/screenshots`.
   - The simulator does not always draw the Dynamic Island: draw the same black pill at the same place on every capture rather than mixing captures with and without it.
   - Status bar: `xcrun simctl status_bar <udid> override --time 9:41 …`, then `clear` at the end.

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
   - **Digital Services Act**: only if `dsa_declared` is not `yes` in the profile, and it is **up to the user**. Without it, the app is not distributed in the EU.

   If Chrome does not respond, add these items to "Waiting on the user" with the exact clicks, and move on.

## Done when

- `asc.mjs status` is all ✔ except the build.
- App Privacy and the medical device declaration are done, or listed under "Waiting on the user".
- `store.config.json`, `store/asc.json` and the screenshots are committed.
