# <Name>

<One sentence about the app.> Framing and decisions: `docs/PLAN.md`. Build log: `docs/FORGE.md`. Getting started: `README.md`.

- pnpm monorepo, flat `node_modules`. `apps/mobile` (Expo SDK 58), `apps/web` (Next.js 16), `packages/core` (product rules)<, `supabase/`>.
- In `apps/mobile`, install packages with `npx expo install <package>`; read `apps/mobile/AGENTS.md` before touching an Expo API. Run Expo with `pnpm exec expo …`.
- **Two languages: English by default, French.** No hard-coded displayed text: it goes into a `defineStrings({ en, fr })` next to the code and is read with `pick()` at render time, never at module level. Dates and numbers through `getLocaleTag()`. Details: `docs/I18N.md`.
- **<The app's own tone rule, e.g.: non-punitive, no exceptions>.** List the banned words in both languages, and what to say instead.
- The main path (open → <gesture>) depends on neither the network, nor the account, nor storage hydration. Nothing in front of it, except the first-launch onboarding.
- **<Name> Plus adds, it never takes away.** The offer only shows at the places listed in `screens/plus/entry-points.tsx`: never on open, during <the gesture>, or during onboarding; no countdown, no pre-checked box.
- Rules live only in `packages/core`, with their tests. Neither the database nor `apps/web` rewrite them.
- <IDs generated on the device, "the most recent version wins", if there is sync.>
- Elapsed time is computed from timestamps, never by accumulating a timer.
- Widget and Live Activity: no `null` in props, isolated component (nothing declared outside its function exists there), `expo-widgets` loaded on demand, never at startup (absent from Expo Go). Live Activity: only show what stays true for hours; start the new one before stopping the old one.
- Visuals: `pnpm images:generate` (Kie.ai, paid, never `--force` without being asked) then `pnpm images:build`; do not edit `apps/mobile/assets/images` by hand.
- `lightningcss` is pinned to 1.30.1 (`pnpm-workspace.yaml`).
- To check a screen without touching the simulator: fixtures and the command file, see "Looking at every state" in the `README.md`.
- Before wrapping up: `pnpm check`, and `pnpm db:test` if the migration changed.
