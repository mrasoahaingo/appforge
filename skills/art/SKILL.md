---
name: art
description: appforge phase 4. A single art direction, visuals generated with Kie.ai (nano-banana-pro), and scripted derivation into icon, splash screen and backgrounds.
disable-model-invocation: true
---

# Phase 4: visuals

## Access

- The key lives in the file named by `kie_key_file` in the profile (one line). Never print it or copy it into a repo.
- API, already wired into the scripts copied in phase 2:
  - `POST https://api.kie.ai/api/v1/jobs/createTask`, model `nano-banana-pro`;
  - `GET /api/v1/jobs/recordInfo?taskId=…` until `success`. The real status is in `code`, and the URLs are in `data.resultJson`, which is a JSON string.
- Credits: `GET /api/v1/chat/credit`. One 2K image costs 18 credits.
- Autonomous budget: 15 images per app; beyond that, ask.

## Steps

1. **Direction** in one phrase that follows from the product. Fastkind: "from dusk to dawn", with night during the fast and dawn at the goal. Write it in `docs/PLAN.md` (art direction section):
   - palette;
   - typeface (Fraunces in Fastkind, embedded by the `expo-font` plugin);
   - what the icon, splash screen, backgrounds and the sign-in and paywall illustrations show.
2. **Manifest** `scripts/image-manifest.mjs`: one prompt per visual, the same direction vocabulary everywhere, ratio and resolution.
3. **Generate**: `pnpm images:generate`, or `--only icon` for a single image. Raw files go to `art/raw/`. Never `--force` without being asked.
4. **Look at each image** with `Read`. Redo only the one that is off: fix its prompt, then `--only <name> --force`, which counts against the budget.
5. **Derive**: `pnpm images:build` (sharp, no network) produces the icons, splash screen and backgrounds in `apps/mobile/assets/images`, plus the website icons. Then `pnpm exec expo prebuild --clean` in `apps/mobile`, then a native build.
6. **Full width**: the sign-in and paywall illustrations take 100% of the width. That was user feedback on Fastkind.
7. **Splash**: the mascot itself, never the icon faded into a disc (Grassling feedback). Put `art/raw/splash.png`: the mascot on the splash's background color, which is the app's own background color (`app.json` `backgroundColor` and the splash plugin's, so no edge shows). If the app draws its mascot live (Skia), use a frame of that render: the same picture as the website's hero (`site`). `images:build` takes it; without it, the disc stays.
   - A splash is a still image (iOS). For life, carry it on in JS for one beat: the same image at the same place and size over the first frame, a hop, then a fade into home (~550 ms), `pointerEvents="none"` so the main button works under it, a fade only under Reduce Motion. Changing the native splash needs a native build.

## Done when

- Icon, splash screen and backgrounds visible in the app on the simulator (screenshot).
- Manifest and `art/raw/` committed.
- Credits spent recorded in the log.
