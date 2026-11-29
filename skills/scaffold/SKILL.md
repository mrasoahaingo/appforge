---
name: scaffold
description: appforge phase 2. Generates a new mini app from the plugin's starter template (Expo SDK 58, Next.js 16, packages/core, EN/FR i18n, dev harness) with new-app.mjs, then fits it to the plan and boots it on the simulator.
disable-model-invocation: true
---

# Phase 2: skeleton

The starter (`${CLAUDE_PLUGIN_ROOT}/templates/starter`) already contains:
- the configuration traps solved on Fastkind: flat `node_modules`, pinned `lightningcss`, Metro and NativeWind, an embedded font (Inter), a build that keeps the dev harness out of production;
- the i18n mechanism;
- the dev harness and its fixtures;
- a site-only Next.js website with legal pages;
- the image and screenshot scripts.

So this phase is a script run plus a few edits, not a copy job.

## Steps

1. **Generate**:

   ```bash
   node ${CLAUDE_PLUGIN_ROOT}/scripts/new-app.mjs --name "<Name>" --slug <slug> \
     --bundle <bundle_prefix>.<slug> --dest <projects>/<slug> \
     --tagline-en "<one sentence>" --tagline-fr "<one sentence>" --email <contact email>
   ```

   - The plan (`docs/PLAN.md`) and log (`docs/FORGE.md`) from phase 1 were written in `<projects>/<slug>/docs/`. If the folder already exists for that reason, generate into a temporary folder and move its content in, keeping `docs/`.
   - Without a contact email yet, omit `--email`: the legal pages show a highlighted placeholder.

2. **Fit to the plan**:
   - `AGENTS.md`: the app's tone rule, its banned words in both languages, and the main path (open → gesture).
   - `docs/I18N.md`: the tone and the glossary.
   - `apps/mobile/src/theme.ts` and `global.css`: the palette from the art direction, if already decided. Phase 4 can do it otherwise.
   - Remove the example rule (`packages/core/src/streak.ts`) if the app has no streak, or adapt it.
   - Widget or Live Activity planned: follow `apps/mobile/src/widgets/README.md` now, so the native project is generated once.

3. **Install and check**: `pnpm install`, then `pnpm check`.

4. **Boot**, in `apps/mobile`:

   ```bash
   export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
   pnpm exec expo prebuild -p ios
   pnpm exec expo run:ios --device <udid of the <slug>-check simulator> --port <free port>
   ```

   Create a dedicated `<slug>-check` simulator (`xcrun simctl create`) and never touch other projects' simulators. Port 8081 is often taken by another project: see `sim`.

5. **Docs**: add a line to `<projects_index>` (profile), if it exists.

6. **First commit**: "<Name>: skeleton". If the profile has `git_remote_pattern`, add the remote; never push without being asked.

7. **Hand back to forge** to start the long waits in the background: the early EAS build and submit (`ship` steps 1 to 4), and the placeholder website (`site` step 5).

## Done when

- `pnpm check` passes.
- The app boots on `<slug>-check` and shows its home screen in English, then in French with `EXPO_PUBLIC_LOCALE=fr`. Verify with one screenshot per language.
- `grep -rn '__[A-Z_]*__'` finds only `__DEV__`.
- Commit done.
