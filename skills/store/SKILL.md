---
name: store
description: appforge phase 8. App Store listing in English and French (store.config.json), screenshots framed and resized to Apple's formats, upload with eas metadata, and App Store Connect filled in through Chrome.
disable-model-invocation: true
---

# Phase 8: store listing

## Steps

1. **`apps/mobile/store.config.json`**, in `en-US` and `fr-FR`. Model: the reference app's.
   - Limits: subtitle of 30 characters at most, keywords of 100 characters at most, no keyword repeating the title.
   - **Every feature mentioned exists in the build being sent.** No mention of what is coming (Plus, accounts), no medical or weight-loss promise.
   - Use the complaints from the study (phase 1) as selling points: no account, no questionnaire, no paywall in front of the main gesture.
   - Categories; support, marketing and privacy URLs (phase 7).

2. **Screenshots**, 6 per language:
   - Take them with the harness (`sim`), one language at a time, on a 6.9" iPhone, into `store/screenshots/<language>/NN-name.png`.
   - Titles go in `store/captions.json`.
   - Framing: `node apps/mobile/store/compose.mjs`. It uses headless Chrome, the app's typeface and the art direction's background, and outputs 1320 × 2868.
   - App Store Connect then asked for the 6.1/6.3" size: also produce **1206 × 2622** (`sips -z 2622 1206`) in `store/framed-6.3/`.
   - Look at every final image.

3. **App Store Connect record.** It was created by the first `eas submit` (phase 9). If it does not exist yet, do the TestFlight build first.
   - Upload the texts: `eas metadata:push --profile production` in `apps/mobile`. In Fastkind, **only English got filled in**: check every language after uploading.

4. **App Store Connect in Chrome.** Load the `claude-in-chrome` skill. The user must be signed in; otherwise, add it to "waiting on the user".
   - **Screenshots**: on each language's page, and the French version replaces the English "Using Existing Assets" (`file_upload`).
   - **French texts**, typed by hand if empty, then checked after reloading.
   - **Build** attached to the version, with automatic release after approval.
   - **App Review Information**:
     - "Sign-in required" unchecked;
     - a note in English: no account needed, everything stays on the device;
     - **contact**: the user's first name, last name and phone. Ask for them; never guess.
   - **Copyright**: "<year> <Name>".
   - **App Privacy**: "Data Not Collected" for a guest-mode 1.0.
   - **Age rating**: questionnaire, usually 9+ for a health app without sensitive content.
   - **Price**: free. **Availability**: every country except mainland China. That choice avoids having to provide a local license.
   - **Regulated medical device**: "No" if the app neither measures nor diagnoses anything.
   - **Digital Services Act** (trader status, at account level, under Business): **up to the user**. Without it, the app is not distributed in the EU.

## Done when

- Every field of the version is filled in, in both languages.
- Screenshots in place in both languages.
- Only the things waiting on the user (contact, DSA) remain, listed in the log.
- Screenshots and `store.config.json` committed.
