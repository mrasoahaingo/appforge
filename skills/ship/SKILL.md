---
name: ship
description: appforge phase 9. Production iOS build with EAS, upload to TestFlight, then submission for Apple review on the user's explicit go-ahead.
disable-model-invocation: true
---

# Phase 9: delivery

Load `expo:eas-app-stores` for up-to-date EAS details.

## Accounts and reused credentials

From the profile (`~/.config/appforge/profile.md`):
- `expo_account`, `apple_team_id`;
- `apple_provider`: the label to choose at "Select a Provider";
- to reuse rather than recreate: `distribution_certificate` (check its expiry date) and `asc_api_key`.

## Steps

1. `eas whoami`, then `eas init` in `apps/mobile`.
   - After `--force`, keep only `extra.eas.projectId` and `owner` in `app.json`, because it copies in the whole evaluated `extra`.
   - The Expo slug must not change afterwards, otherwise "Slug does not match".
2. **An app's first build**: setting up credentials fails with `--non-interactive`. Run it in a pseudo-terminal driven by a file:

   ```bash
   python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/pty-run.py /tmp/<slug>-creds.log /tmp/<slug>-creds.in -- \
     eas credentials:configure-build -p ios -e production
   # read the log, then answer by appending lines to the input file:
   echo '<ENTER>' >> /tmp/<slug>-creds.in        # tokens: <UP> <DOWN> <ENTER> <SPACE> <Y> <N>
   ```

   In herdr, you can also run the command with `hc run` and answer with `hc send`.
3. **Build**:

   ```bash
   eas build -p ios --profile production --non-interactive --no-wait --json
   ```

   Expect about 15 minutes. Follow with `eas build:view <id> --json`, without a tight `sleep` loop: one check every 5 minutes.
4. **TestFlight**: `eas submit -p ios --profile production --id <build>`.
   - The first time, run it in the pseudo-terminal: it creates the App Store Connect record, which reserves the name, and the internal "Team (Expo)" group.
   - Then put `ascAppId` and `appleTeamId` in `eas.json`: later uploads run non-interactively.
   - Status: `eas submit:status -p ios --profile production --json --non-interactive`. Apple's processing takes 10 to 45 minutes.
5. **Variables**: with no production `EXPO_PUBLIC_*` variables on EAS, the build runs in guest mode, which is intended for 1.0. `apps/mobile/ios/` stays ignored by git: EAS regenerates the native project.
6. **Ask the user to test** on their iPhone (5 minutes): the main flow, the app in the background (Live Activity), the widget, then the phone set to English.
7. **Submission**: only once phase 8 is complete **and** the user has said to submit. In App Store Connect: "Add for Review", then "Submit". Check that the status becomes "Waiting for Review". Review takes up to 48 hours.
8. After approval: App Store badge and listing link on the website, then redeploy.

## Done when

- The build is on TestFlight, with its link in the log.
- Either the version is "Waiting for Review", or the exact list of what is missing to submit is under "waiting on the user".
