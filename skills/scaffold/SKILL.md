---
name: scaffold
description: appforge phase 2. Sets up a new mini app's monorepo from the reference app (Expo SDK 58, Next.js 16, packages/core, EN/FR i18n, dev harness), up to the first boot on the simulator.
disable-model-invocation: true
---

# Phase 2: skeleton

**Copy and adapt** the reference app `<reference_app>` from the profile (Fastkind, for the author) rather than starting from `create-expo-app`: its configuration traps are already solved. Without a reference app, start from `create-expo-app` and `create-next-app` and rebuild the structure below.

## Steps

1. **Structure** in `<projects>/<slug>`:

   ```
   apps/mobile   apps/web   packages/core   scripts   art/raw   docs   supabase (if 1.1)
   ```

   Root files, copied from the reference app, then renamed (`@<old>/*` → `@<slug>/*`):
   - `package.json`: the `check`, `typecheck`, `lint`, `test`, `db:*` and `images:*` scripts;
   - `pnpm-workspace.yaml`: `nodeLinker: hoisted`, `allowBuilds`, `overrides.lightningcss: 1.30.1`, and the `minimumReleaseAgeExclude` list, updated for the installed versions;
   - `.gitignore` (including `apps/mobile/ios/` and `.env.local`) and `.vercelignore`.

2. **`packages/core`**: `package.json` (`"main": "src/index.ts"`), `tsconfig.json`, `vitest.config.mts`, `src/test-setup.ts`, `src/i18n.ts` and its test, `src/index.ts`. Business rules come in phase 3.

3. **`apps/mobile`**, to copy and adapt:
   - configuration: `app.json` (name, `slug`, `scheme`, bundle `<bundle_prefix>.<slug>`, plugins), `eas.json` without `ascAppId` for now, `metro.config.js`, `postcss.config.mjs`, `nativewind-env.d.ts`, `eslint.config.js`, `tsconfig.json`, `vitest.config.mts`, `AGENTS.md`;
   - `locales/en.json` and `locales/fr.json`: app name and permission texts;
   - `src/global.css`, `src/theme.ts`, `src/config.ts` (flags `isCloudEnabled`, `isPlusEnabled`, `isSocialSignInEnabled`, `webUrl`);
   - `src/i18n/init.ts`;
   - `src/dev/harness.tsx` and `src/dev/fixtures.ts`, emptied of their data;
   - `src/hooks/use-haptics.ts` and `use-now.ts`;
   - `src/components/primary-button.tsx`;
   - `src/app/_layout.tsx`, reduced to providers and the stack;
   - `store/compose.mjs` and `store/captions.json` (used in phase 8).

   Install with `npx expo install <package>` inside `apps/mobile`, never by hand.

4. **`apps/web`**: Next.js 16 App Router, copied from the reference app without its business logic:
   - `src/app/[lang]/`: `layout.tsx`, `page.tsx`, `strings.ts`, and the `support`, `privacy` and `terms` pages;
   - `src/components/legal-page.tsx` and `language-switch.tsx`;
   - `src/lib/`: `i18n.ts`, `legal.ts`, `cloud.ts`, `site.ts`, `locale-header.ts`;
   - `src/proxy.ts`, `globals.css` and a `vercel.json` with no cron.

5. **Image scripts**: copy `scripts/generate-images.mjs`, `build-image-assets.mjs` and `image-manifest.mjs`. The manifest gets written in phase 4.

6. **Docs for agents**:
   - `CLAUDE.md` (`@AGENTS.md`) and a root `AGENTS.md`, from `${CLAUDE_PLUGIN_ROOT}/references/agents-md-template.md`;
   - `docs/I18N.md`, copied from the reference app (mechanics, tone, glossary to redo);
   - `README.md`: getting started, languages, checks, "Looking at every state", images, releasing;
   - a line in `<projects_index>` (profile), if it exists.

7. **Install and boot**: `pnpm install`, then `pnpm check`, then, in `apps/mobile`:

   ```bash
   export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
   pnpm exec expo prebuild -p ios
   pnpm exec expo run:ios --device <udid of the <slug>-check simulator> --port <free port>
   ```

   Create a dedicated `<slug>-check` simulator (`xcrun simctl create`) and never touch other projects' simulators. Port 8081 is often taken by another project: see `sim`.

8. **First commit**: "<Name>: skeleton".

## Done when

- `pnpm check` passes.
- The app boots on `<slug>-check` and shows its empty screen in English, then in French with `EXPO_PUBLIC_LOCALE=fr`. Verify with one screenshot per language.
- No trace of the reference app's name remains: a case-insensitive `grep` for it returns nothing.
- Commit done.
