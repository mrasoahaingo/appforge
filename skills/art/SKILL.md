---
name: art
description: appforge phase 4. Design proposals first (2-3 directions as boards, icons and screen mockups, before any screen is coded), then a single art direction, visuals generated with Kie.ai (nano-banana-pro), and scripted derivation into icon, splash screen and backgrounds.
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

## Proposals first (early, before `build`)

Mannafall did it this way and it avoided redrawing screens: the look is proposed and chosen **before** the screens are implemented, so `build` codes against a picture, not a guess. Run it right after `pitch` (the plan exists) and before `build`: during `scaffold`'s waits, or as its own early pass labelled `4 art (early)` in the log.

1. **Two or three genuinely different directions** (a phrase each, palette, typeface, mood, what the icon shows), written in `docs/PLAN.md` (art direction section) as *proposals*, not yet as the decision.
2. **One board per direction** (morning/evening, EN and FR) and **three icon concepts**, generated as images in `art/proposals/<nn>-<name>/` with a README listing every file. Tool: Higgsfield (`generate_image`, model `gpt_image_2_6`, about 10 credits for 3 boards and 3 icons) when its connector is available, otherwise Kie.ai within the 15-image budget. Look at every image with `Read`.
3. **Mock up every screen of the plan's screen list** (`docs/PLAN.md`, screens section) for the direction that leads, day/night or EN/FR as the app needs, plus the onboarding track(s) and the widgets. Boards are references, not assets: the UI is redrawn in code, only illustrations are reused. List the **known errors** of each board in the README (wrong headers, sample-data mismatches, widgets drawn too big) so `build` does not copy them.
4. **Choose.** If the user is in the conversation, ask them to pick a direction and an icon. If not, **pick alone** the direction that best fits the product and its rules (tone, one gesture, the plan's "never" list), and record in `docs/FORGE.md`: the options, the pick, why, and a line under "Waiting on the user" ("Choose a direction, `art/proposals/`; the pick is applied until then"). A different choice later costs one palette edit (`theme.ts`, `global.css`) and a regenerated icon, nothing structural.
5. Write the pick into `docs/PLAN.md` (art direction section) and fill what is still open under "Decisions left for phase 4" (fonts checked for accents and curly quotes, contrast veil, still image or loop, simpler icon).
6. Credits spent go in the log. Never implement a screen before this step is done, except the skeleton.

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
