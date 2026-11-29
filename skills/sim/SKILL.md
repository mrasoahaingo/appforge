---
name: sim
description: appforge reference for launching, driving and capturing an Expo app on the iOS simulator from an agent that cannot tap the screen (harness, command file, Metro ports, screenshots, videos, Live Activity, Expo Go).
disable-model-invocation: true
---

# Simulator: see every screen without tapping

An agent cannot tap on the simulator: `axe tap` and `describe-ui` time out, and `simctl openurl` shows an "Open in …?" dialog that cannot be confirmed. Everything therefore goes through a **dev harness**.

## The harness

Every app generated from the starter already has it: `apps/mobile/src/dev/harness.tsx`, with its fixtures in `src/dev/fixtures.ts` (source: `${CLAUDE_PLUGIN_ROOT}/templates/starter`). It is absent from the production bundle.

- A component, mounted only in development, rereads a locally served JSON twice per second. On each new `seq`, it calls `router.navigate(href)`.
- URL parameters:
  - load a fixture: `?data=empty|one|run9|idle|worst|real`;
  - trigger an action: `?do=start|end|close|badge:<code>`;
  - show a state: `?y=700` (scroll), `?plus=on|off|reset`, `?onb=1`;
  - fill a form as if typed: `sign-in?channel=sms&phone=…&code=424242`.
- Fixtures never replace the real storage.

```bash
mkdir -p /tmp/<slug>-remote && cd /tmp/<slug>-remote && echo '{"seq":0}' > cmd.json
python3 -m http.server 8799 --bind 127.0.0.1        # background task (see below)
EXPO_PUBLIC_DEV_REMOTE=http://localhost:8799/cmd.json pnpm exec expo start --port 8084
echo '{"seq":1,"href":"/?data=run9"}' > cmd.json   # seq changes with every command
xcrun simctl io <udid> screenshot screen.png
```

To send the app to the background: `xcrun simctl launch <udid> com.apple.Preferences`. Locking the screen is not possible.

## Build and launch

- `export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8` before any `pod install` or `expo run:ios`, otherwise "Unicode Normalization not appropriate for ASCII-8BIT".
- `pnpm exec expo …`: a shell hook may rewrite `npx expo run:ios` and make it fail.
- **Port 8081 is often taken by another project.** Build with the port baked in: `pnpm exec expo run:ios --device <udid> --port 8084`. `RCT_jsLocation` no longer works with RN 0.88. To check: `lsof -a -p <pid> -iTCP`.
- No `CI=1` for a Metro you keep, otherwise it stops watching files.
- If an "Open in …?" dialog stays on screen after `run:ios`: `simctl shutdown`, then `boot`, then launch the app with `simctl launch`.
- A dedicated `<slug>-check` simulator; never touch other projects' simulators (listed in the profile notes).
- Language: `EXPO_PUBLIC_LOCALE=fr` when starting Metro.

## Background tasks

Metro, the command server and Supabase are long-running processes.

- **In herdr**:

  ```bash
  hc run --bg --outlive-parent --no-notify --name <slug>-metro --cwd apps/mobile -- …
  hc wait <slug>-metro --output "Waiting on"
  ```

- **Outside herdr**: `run_in_background` with a long `timeout`. In Fastkind, Metro was killed several times at the 30 to 60 minute limit: tell the user when it happens and restart on the same port.

## Checking motion

- Video: `xcrun simctl io <udid> recordVideo x.mov`, stop with `pkill -INT -f recordVideo`, then a contact sheet of the frames that change:

  ```bash
  ffmpeg -i x.mov -vf "select='gt(scene,0.0015)',scale=300:-1,tile=6x3" -frames:v 1 sheet.png
  ```

- Dynamic Island: screenshots do not always show it. Check with:

  ```bash
  xcrun simctl spawn <udid> log show --last 1m --predicate 'subsystem == "com.apple.activitykit"'
  ```

- Measuring an area with sharp: go through `raw().toBuffer()`, because `extract().stats()` measures the whole image.
- After a Fast Refresh, a view with an `entering` animation can keep a zero-width frame: relaunch the app before concluding there is a layout bug.

## On the user's phone

- Expo Go: `pnpm exec expo start --go --port <n>`, then give the address `exp://<local ip>:<n>`, to enter in Expo Go on the same Wi-Fi.
- Not available in Expo Go: widget, Live Activity, native RevenueCat, embedded font. For the font, load it at runtime in Expo Go only (`src/dev/expo-go-fonts.ts`).
- Link to an empty fixture: `exp://<ip>:<n>/--/?data=empty`.
