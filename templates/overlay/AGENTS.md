# __APP_NAME__

__TAGLINE_EN__ Framing and decisions: `docs/PLAN.md`. Build log: `docs/FORGE.md`. Getting started: `README.md`.

- pnpm monorepo, flat `node_modules`. `apps/mobile` (Expo, from create-expo-app), `apps/web` (Next.js, from create-next-app), `packages/core` (product rules).
- In `apps/mobile`, install packages with `npx expo install <package>`; read `apps/mobile/AGENTS.md` before touching an Expo API. Run Expo with `pnpm exec expo …` (a shell hook may rewrite `npx expo run:ios` and make it fail).
- **Two languages: English by default, French.** No hard-coded displayed text: it goes into a `defineStrings({ en, fr })` next to the code and is read with `pick()` at render time, never at module level. Dates and numbers through `getLocaleTag()`, never a hard-coded `'fr-FR'`. Details: `docs/I18N.md`.
- **<The app's own tone rule, e.g.: non-punitive, no exceptions>.** List the banned words in both languages in `docs/I18N.md`, and what to say instead.
- The main path (open → <gesture>) depends on neither the network, nor an account, nor storage hydration. Nothing in front of it, except the first-launch onboarding.
- **__APP_NAME__ Plus adds, it never takes away** (once it exists). The offer only shows at the places listed in `screens/plus/entry-points.tsx`: never on open, during <the gesture>, or during onboarding; no countdown, no pre-checked box.
- Rules live only in `packages/core`, with their tests (example: `streak.ts`). Neither a database nor `apps/web` rewrite them.
- Elapsed time is computed from timestamps, never by accumulating a timer.
- Feature flags live in `apps/mobile/src/config.ts` (`isCloudEnabled`, `isPlusEnabled`, `isSocialSignInEnabled`): `isCloudEnabled` is switched on by `/appforge:auth` (optional account in 1.0, guest mode without keys); the other two stay off in 1.0.
- Widget and Live Activity (`apps/mobile/src/widgets/README.md`): no `null` in props, isolated component (nothing declared outside its function exists there), `expo-widgets` loaded on demand, never at startup (absent from Expo Go). Live Activity: only show what stays true for hours; start the new one before stopping the old one.
- Visuals: `pnpm images:generate` (Kie.ai, paid, never `--force` without being asked) then `pnpm images:build`; do not edit `apps/mobile/assets/images` by hand.
- The font (Inter) is embedded by the `expo-font` plugin: changing it needs `pnpm exec expo prebuild -p ios` and a native build. Expo Go loads it at runtime (`src/dev/expo-go-fonts.ts`).
- `lightningcss` is pinned to 1.30.1 (`pnpm-workspace.yaml`): react-native-css cannot read later versions' output.
- To check a screen without touching the simulator: fixtures and the command file, see "Looking at every state" in the `README.md`.
- Before wrapping up: `pnpm check`.
