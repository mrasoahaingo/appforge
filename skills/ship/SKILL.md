---
name: ship
description: appforge phase 10. Production iOS builds with EAS (an early one right after the skeleton, the final one after the audit), TestFlight, then attachment and submission for Apple review through the App Store Connect API, on the user's explicit go-ahead.
disable-model-invocation: true
---

# Phase 10: delivery

Load `expo:eas-app-stores` for up-to-date EAS details. `ASC=${CLAUDE_PLUGIN_ROOT}/scripts/asc.mjs`, `B=<bundle id>`.

Steps 1 to 4 run **twice**:
- **early**, in the background right after phase 2 (see `forge`): the build content does not matter, but the credentials, the App Store Connect record, the name reservation and `ascAppId` are settled while the app is being built;
- **final**, once the code is frozen after phase 6.

## Accounts and reused credentials

From the profile (`~/.config/appforge/profile.md`):
- `expo_account`, `apple_team_id`;
- `apple_provider`: the label to choose at "Select a Provider";
- to reuse rather than recreate: `distribution_certificate` (check its expiry date) and `asc_api_key`.

## Steps

1. `eas whoami`, then `eas init` in `apps/mobile` (first time only).
   - After `--force`, keep only `extra.eas.projectId` and `owner` in `app.json`, because it copies in the whole evaluated `extra`.
   - The Expo slug must not change afterwards, otherwise "Slug does not match".
2. **First build of an app only**: setting up credentials fails with `--non-interactive`. Run it in a pseudo-terminal driven by a file:

   ```bash
   python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/pty-run.py /tmp/<slug>-creds.log /tmp/<slug>-creds.in -- \
     eas credentials:configure-build -p ios -e production
   # read the log, then answer by appending lines to the input file:
   echo '<ENTER>' >> /tmp/<slug>-creds.in        # tokens: <UP> <DOWN> <ENTER> <SPACE> <Y> <N>
   ```

   In herdr, you can also run it with `hc run` and answer with `hc send`.
3. **Build**:

   ```bash
   eas build -p ios --profile production --non-interactive --no-wait --json
   ```

   It takes about 15 minutes, longer in the free-tier queue. Check `eas build:view <id> --json` every 5 minutes at most, and do other work in between.
4. **TestFlight**: `eas submit -p ios --profile production --id <build>`.
   - The first time, run it in the pseudo-terminal: it creates the App Store Connect record, which reserves the name, and the internal "Team (Expo)" group.
   - Then put `ascAppId` and `appleTeamId` in `eas.json`: later uploads run non-interactively.
   - Status: `eas submit:status -p ios --profile production --json --non-interactive`. Apple's processing takes 10 to 45 minutes.
5. **Variables**: the `production` profile declares `"environment": "production"`, so the build reads the `EXPO_PUBLIC_*` variables of that EAS environment. With none there, the build runs in guest mode only and the account is hidden: check the Clerk and Supabase production variables before the final build (`eas env:list production`). `apps/mobile/ios/` stays ignored by git: EAS regenerates the native project.
6. **Attach the final build** once Apple has processed it: `node $ASC build $B`, which picks the latest valid build of the version, or `--build <n>`. Then `node $ASC status $B` must be all ✔.
7. **Ask the user to test** the TestFlight build on their iPhone (5 minutes): the main flow, the app in the background (Live Activity), the widget, then the phone set to English.
8. **Submission**: only once `status` is all ✔, the browser-only items of phase 9 are done, **and** the user has said to submit:

   ```bash
   node $ASC submit $B --yes
   ```

   `status` then shows "Waiting for Review". Review takes up to 48 hours.
9. After approval: App Store badge and listing link on the website, then redeploy.

## Done when

- The final build is on TestFlight and attached, with its link in the log.
- Either the version is "Waiting for Review", or the exact list of what is missing to submit is under "waiting on the user".
