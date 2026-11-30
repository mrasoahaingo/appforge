// Frames the App Store screenshots: a title above the screen, inside an iPhone
// frame, on the app's background. Default output is 6.9-inch (1320 × 2868).
//
//   node apps/mobile/store/compose.mjs                 6.9-inch → store/framed/
//   node apps/mobile/store/compose.mjs --size 6.3      6.3-inch → store/framed-6.3/
//
// Inputs: store/screenshots/<locale>/NN-name.png (raw simulator captures) and
// store/captions.json (titles per locale and per capture, plus an optional
// "_config" object that overrides CONFIG below).
// Outputs: store/framed[-<size>]/<locale>/NN-name.png.
// Rendering goes through headless Chrome: fonts and gradients come out exact.
// Set CHROME=/path/to/chrome if it is not in the default macOS location.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const mobile = resolve(here, '..');
const repo = resolve(mobile, '../..');
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/**
 * Look of the framed screenshots. Every key can be overridden by
 * `"_config": { … }` in captions.json. Paths are relative to the repo root.
 */
const CONFIG = {
  /** Title font file; the subtitle uses the system font. */
  titleFont: 'node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf',
  titleWeight: 700,
  /** Background image (e.g. `apps/mobile/assets/images/background.jpg`), or empty for `backgroundCss`. */
  backgroundImage: '',
  backgroundCss: 'radial-gradient(120% 70% at 50% 100%, #2a3566 0%, #0E0F13 70%)',
  baseColor: '#0E0F13',
  titleColor: '#F3F4F8',
  /** Color of `<em>…</em>` inside a title. */
  accentColor: '#9FB4FF',
  subtitleColor: '#B0B5C3',
  /** Glow behind the phone. */
  glow: 'rgba(159, 180, 255, 0.18)',
  /**
   * The simulator does not always draw the Dynamic Island: draw it on every
   * capture, the same. Fractions of the capture, measured on an iPhone 17 Pro
   * (1206 × 2622: x 415–790, y 42–151). `false` to leave captures as they are.
   */
  island: { left: 0.3441, width: 0.311, top: 0.016, height: 0.0416 },
};

/** App Store screenshot sizes, portrait. */
const SIZES = {
  '6.9': { width: 1320, height: 2868 },
  '6.5': { width: 1284, height: 2778 },
  '6.3': { width: 1206, height: 2622 },
};

const sizeIndex = process.argv.indexOf('--size');
const sizeName = sizeIndex >= 0 ? process.argv[sizeIndex + 1] : '6.9';
const size = SIZES[sizeName];
if (!size) {
  console.error(`Unknown size ${sizeName}. Available: ${Object.keys(SIZES).join(', ')}.`);
  process.exit(1);
}
const { width: W, height: H } = size;
/** Everything below is drawn for 1320 px wide, then scaled. */
const k = W / 1320;

const captions = JSON.parse(readFileSync(join(here, 'captions.json'), 'utf8'));
const config = { ...CONFIG, ...(captions._config ?? {}) };
const locales = Object.keys(captions).filter((key) => !key.startsWith('_'));

const fileUrl = (relative) => pathToFileURL(resolve(repo, relative)).href;
const titleFont = existsSync(resolve(repo, config.titleFont)) ? fileUrl(config.titleFont) : null;
const background = config.backgroundImage
  ? `url('${fileUrl(config.backgroundImage)}') center bottom / cover no-repeat`
  : config.backgroundCss;

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const px = (value) => `${Math.round(value * k)}px`;

function page(shot, caption) {
  // The screen keeps the capture's exact ratio: width is fixed, height follows.
  const screenWidth = 1000;
  const bezel = 22;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${titleFont ? `@font-face { font-family: Title; src: url('${titleFont}'); font-weight: ${config.titleWeight}; }` : ''}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${config.baseColor}; }
body { position: relative; font-family: -apple-system, 'SF Pro Display', 'Helvetica Neue', sans-serif; }
.bg { position: absolute; inset: 0; background: ${background}; }
.copy { position: absolute; top: ${px(170)}; left: ${px(110)}; right: ${px(110)}; text-align: center; }
h1 { font-family: Title, -apple-system, sans-serif; font-weight: ${config.titleWeight}; font-size: ${px(104)}; line-height: 1.06; letter-spacing: ${px(-1.5)}; color: ${config.titleColor}; }
h1 em { font-style: normal; color: ${config.accentColor}; white-space: nowrap; }
h1, p { text-wrap: balance; }
p { margin-top: ${px(36)}; font-size: ${px(46)}; line-height: 1.3; color: ${config.subtitleColor}; font-weight: 400; }
.phone { position: absolute; left: 50%; top: ${px(600)}; transform: translateX(-50%);
  width: ${px(screenWidth + bezel * 2)}; padding: ${px(bezel)}; border-radius: ${px(150)};
  background: linear-gradient(160deg, #2a2d36, #0c0d11 45%, #2a2d36);
  box-shadow: 0 0 0 3px rgba(255,255,255,0.08), 0 60px 160px rgba(0,0,0,0.65), 0 0 220px ${config.glow}; }
.phone img { display: block; width: ${px(screenWidth)}; border-radius: ${px(128)}; }
.screen { position: relative; }
.island { position: absolute; background: #000; border-radius: 999px; }
</style></head><body>
<div class="bg"></div>
<div class="copy"><h1>${caption.title}</h1><p>${escape(caption.subtitle)}</p></div>
<div class="phone"><div class="screen"><img src="${pathToFileURL(shot).href}">${
    config.island
      ? `<div class="island" style="left:${config.island.left * 100}%;width:${config.island.width * 100}%;top:${config.island.top * 100}%;height:${config.island.height * 100}%"></div>`
      : ''
  }</div></div>
</body></html>`;
}

if (!existsSync(CHROME)) {
  console.error(`Chrome not found at ${CHROME}. Set CHROME=/path/to/chrome.`);
  process.exit(1);
}

const work = join(tmpdir(), `${repo.split('/').pop()}-compose`);
mkdirSync(work, { recursive: true });
const outName = sizeName === '6.9' ? 'framed' : `framed-${sizeName}`;
let count = 0;

for (const locale of locales) {
  const source = join(here, 'screenshots', locale);
  if (!existsSync(source)) {
    console.warn(`No captures in store/screenshots/${locale}: skipped.`);
    continue;
  }
  const target = join(here, outName, locale);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  for (const file of readdirSync(source).filter((name) => name.endsWith('.png')).sort()) {
    const key = file.replace(/^\d+-/, '').replace(/\.png$/, '');
    const caption = captions[locale][key];
    if (!caption) {
      console.warn(`No caption for ${locale}/${key}: capture skipped.`);
      continue;
    }
    const html = join(work, `${locale}-${key}.html`);
    writeFileSync(html, page(join(source, file), caption));
    execFileSync(CHROME, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--allow-file-access-from-files',
      '--virtual-time-budget=3000',
      `--window-size=${W},${H}`,
      `--screenshot=${join(target, file)}`,
      pathToFileURL(html).href,
    ], { stdio: 'ignore' });
    console.log(`${outName}/${locale}/${file}`);
    count += 1;
  }
}

if (count === 0) console.warn('Nothing framed. Put captures in store/screenshots/<locale>/NN-name.png first.');
