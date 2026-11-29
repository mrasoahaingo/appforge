# __APP_NAME__

__TAGLINE_EN__

Framing and decisions: [`docs/PLAN.md`](docs/PLAN.md). Build log: [`docs/FORGE.md`](docs/FORGE.md).

## Repository

```
apps/mobile     Expo app (SDK of create-expo-app, Expo Router, NativeWind 5, Reanimated)
apps/web        Next.js (create-next-app): home page, support, privacy and terms, in English and French
packages/core   product rules, pure TypeScript, with their tests
scripts         image generation (Kie.ai) and derived assets
```

pnpm monorepo, flat `node_modules` (`nodeLinker: hoisted`).

In `apps/mobile`, add packages with `npx expo install <package>` (SDK-aligned versions). pnpm holds back versions published less than a day ago: for a range it takes the newest mature version; for an exact version it adds it to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` and says so. Remove those entries once they are a few days old.

## Getting started

```bash
pnpm install
pnpm check
cd apps/mobile
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
pnpm exec expo prebuild -p ios
pnpm exec expo run:ios --port 8084     # builds the app and the embedded font, then starts Metro
```

Port 8081 is often taken by another project: the port is baked into the build, so pick a free one and keep it. Once the build is installed, `pnpm mobile` is enough to restart Metro (`pnpm exec expo start --port 8084`).

Without any environment variable, the app runs in **guest mode**: everything works on the device. No external service is needed.

If `pod install` fails on a Unicode encoding error, the terminal is not in UTF-8: that's what `LANG=en_US.UTF-8` is for.

Expo Go works too (`pnpm exec expo start --go`): the font is loaded at runtime there (`src/dev/expo-go-fonts.ts`). A widget or a Live Activity need a native build (`apps/mobile/src/widgets/README.md`).

## Languages

The app and the website are in English by default, in French when the phone or the address (`/fr/…`) asks for it. Rules and glossary: [`docs/I18N.md`](docs/I18N.md).

To force a language in development: `EXPO_PUBLIC_LOCALE=fr pnpm mobile` (or `en`). Otherwise the app follows the simulator's language.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test            # product rules (packages/core)
pnpm check           # all three
pnpm --filter @__APP_SLUG__/web build
```

## Looking at every state

To see a screen without waiting, the development app loads data sets (`apps/mobile/src/dev/fixtures.ts`). They never replace the real data on disk, and the whole `src/dev` folder is absent from the production bundle.

| Link | State |
|---|---|
| `__APP_SLUG__://?data=empty` | first launch |
| `__APP_SLUG__://?data=one` | first check-in, just now |
| `__APP_SLUG__://?data=worst` | extreme values (five-digit streak, grace days) |
| `__APP_SLUG__://?data=real` | back to the real data |
| `__APP_SLUG__://?do=checkin` · `do=undo` | actions (tap the main button, undo today) |

Add a fixture for every state worth checking, and a line here.

iOS asks for confirmation on every link opened with `xcrun simctl openurl`. To drive the app without touching the screen (an agent cannot tap the simulator), serve a command file and give its address to Metro:

```bash
mkdir -p /tmp/__APP_SLUG__-remote && cd /tmp/__APP_SLUG__-remote && echo '{"seq":0}' > cmd.json
python3 -m http.server 8799 --bind 127.0.0.1 &
EXPO_PUBLIC_DEV_REMOTE=http://localhost:8799/cmd.json pnpm mobile
# then, for each screen (seq must change on every command):
echo '{"seq":1,"href":"/?data=worst"}' > cmd.json
echo '{"seq":2,"href":"/?data=one&do=undo"}' > cmd.json
echo '{"seq":3,"href":"back"}' > cmd.json
xcrun simctl io booted screenshot screen.png
```

## Images

Visuals (icon, splash, backgrounds, share preview) are generated with Kie.ai, then derived into app files:

```bash
pnpm images:generate                 # missing images; --only icon, --force to redo
pnpm images:build                    # derives art/raw/ into icons, splash, backgrounds, web icons
pnpm images:build --placeholder      # neutral placeholders from the theme colors
```

The key is read from `KIE_API_KEY`, from `.env.local` at the root, then from `~/.kie_key`. A 2K image costs about 18 credits; the script never regenerates an existing image without `--force`. Prompts and art direction live in `scripts/image-manifest.mjs`.

`images:build` makes no network call. After an icon or splash change: `pnpm exec expo prebuild --clean` in `apps/mobile`.

## Website

```bash
pnpm web                             # http://localhost:3000, French under /fr
```

Deploy `apps/web` on Vercel with the root directory set to `apps/web`. Fill `apps/web/src/lib/legal.ts` before going live: unfilled values show highlighted on the pages.

## Store screenshots

Raw captures go in `apps/mobile/store/screenshots/<locale>/NN-name.png`, titles in `apps/mobile/store/captions.json`, then:

```bash
node apps/mobile/store/compose.mjs                 # 6.9-inch, store/framed/
node apps/mobile/store/compose.mjs --size 6.3      # store/framed-6.3/
```

The listing text lives in `apps/mobile/store.config.json` (both languages).

## Releasing

```bash
cd apps/mobile
npx eas-cli@latest init
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

Before the first distribution build: confirm the bundle identifier `__BUNDLE_ID__` (`ios.bundleIdentifier`, `android.package` in `app.json`), and add the App Store Connect app id (`ascAppId`) to `eas.json` once the app exists there.
