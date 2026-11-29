// Art direction: <one line, written in /appforge:art>.
// <Palette, mood, what the images never show (text, people, logos…).>
//
// Each entry becomes `art/raw/<id>.<format>` with `pnpm images:generate`
// (Kie.ai, paid), then app files with `pnpm images:build`. `use` tells the
// build what to derive:
//   icon        → app icon, Android adaptive icons, splash, favicon, web icons
//   background  → apps/mobile/assets/images/<id>.jpg (1290 × 2796)
//   og          → apps/web/src/app/opengraph-image.jpg (1200 × 630) and apps/web/public/<id>.jpg
//
// Until this list is filled in, the placeholder assets in apps/mobile/assets
// and apps/web/src/app are used.

/** Appended to every prompt. */
export const STYLE = [
  // 'Dark, calm palette (#0E0F13).',
  // 'Minimal, vast negative space, smooth gradients.',
  'No text, no letters, no numbers, no logos, no watermark, no UI elements, no frame, no border.',
].join(' ');

/**
 * @typedef {object} ImageSpec
 * @property {string} id            File name in `art/raw/`.
 * @property {'icon' | 'background' | 'og'} use
 * @property {string} aspectRatio   Value accepted by nano-banana-pro ('1:1', '9:16', '16:9'…).
 * @property {'png' | 'jpg'} format
 * @property {string} prompt
 */

/** @type {ImageSpec[]} */
export const IMAGES = [
  // {
  //   // App icon, splash, web icons. Full-bleed square: iOS rounds the corners itself.
  //   id: 'icon',
  //   use: 'icon',
  //   aspectRatio: '1:1',
  //   format: 'png',
  //   prompt: ['App icon artwork, full-bleed square, flat front view.', '<the subject>', STYLE].join(' '),
  // },
  // {
  //   // Main screen background. The bottom stays dark and empty under the button.
  //   id: 'background',
  //   use: 'background',
  //   aspectRatio: '9:16',
  //   format: 'jpg',
  //   prompt: ['Abstract portrait background for a calm app.', '<the mood>', STYLE].join(' '),
  // },
  // {
  //   // Share preview and website illustration.
  //   id: 'horizon',
  //   use: 'og',
  //   aspectRatio: '16:9',
  //   format: 'jpg',
  //   prompt: ['Minimal cinematic illustration.', '<the scene>', STYLE].join(' '),
  // },
];
