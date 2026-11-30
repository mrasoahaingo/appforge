#!/usr/bin/env node
// Derives the app files from the raw images in `art/raw/` (see
// `scripts/image-manifest.mjs`). No network call, same result every run: run
// it again after each `pnpm images:generate`.
//
//   pnpm images:build
//   pnpm images:build --placeholder      neutral placeholders from the theme colors (no raw image needed)
//   node scripts/build-image-assets.mjs --raw <dir> --out <dir>   (dry run elsewhere)
//
// After an icon or splash change: `pnpm exec expo prebuild --clean` in apps/mobile.

import { existsSync, readdirSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

import { IMAGES } from './image-manifest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? path.resolve(process.argv[index + 1]) : fallback;
}

const RAW = option('--raw', path.join(ROOT, 'art', 'raw'));
const OUT = option('--out', ROOT);
const MOBILE = path.join(OUT, 'apps/mobile/assets/images');
const WEB_APP = path.join(OUT, 'apps/web/src/app');
const WEB_PUBLIC = path.join(OUT, 'apps/web/public');

/** Placeholder colors: keep them in line with `apps/mobile/src/theme.ts`. */
const PLACEHOLDER = { background: '#0E0F13', accent: '#9FB4FF' };

/** Guaranteed visible area of an Android adaptive icon: 66% of the side. */
const ANDROID_SAFE_ZONE = 0.66;

/**
 * Central share of the icon image that is kept. The model often draws a
 * rounded tile inside the square, with light corners: only the inside, which
 * is truly full-bleed, is kept.
 */
const ICON_KEEP = 0.9;

const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const light = { palette: true, quality: 90, effort: 10 };
// High JPEG quality: on dark gradients, compression shows as banding.
const jpeg = { quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true };

async function write(pipeline, file) {
  await mkdir(path.dirname(file), { recursive: true });
  const { width, height, size } = await pipeline.toFile(file);
  console.log(`✓ ${path.relative(OUT, file)}  ${width}×${height}  ${Math.round(size / 1024)} KB`);
}

function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

/** A ring, as SVG: the placeholder mark and the default monochrome icon. */
function ringSvg(size, color, strokeRatio = 0.066, radiusRatio = 0.2) {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size * radiusRatio}" fill="none" stroke="${color}" stroke-width="${size * strokeRatio}"/>
    </svg>`,
  );
}

/** The icon's center faded into a circle, to sit on any flat color (splash, Android). */
async function orb(icon, size) {
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <defs>
        <radialGradient id="fade">
          <stop offset="0.8" stop-color="#fff" stop-opacity="1"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="url(#fade)"/>
    </svg>`,
  );
  return sharp(icon)
    .resize(size, size, { fit: 'cover' })
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

/** Color of the icon's background, measured in a corner. */
async function cornerColor(icon) {
  const { data } = await sharp(icon)
    .extract({ left: 0, top: 0, width: 16, height: 16 })
    .resize(1, 1)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { r: data[0], g: data[1], b: data[2] };
}

function onCanvas(size, background, layer) {
  return sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: layer, gravity: 'center' }])
    .png();
}

/** Every icon file, from a full-bleed square icon and its background color. */
async function buildIcons(icon, background, splashMark, androidMark) {
  // iOS and default: full image, opaque (iOS rounds the corners itself).
  await write(
    sharp(icon).resize(1024, 1024, { fit: 'cover' }).flatten({ background }).png(),
    path.join(MOBILE, 'icon.png'),
  );
  // Android adaptive: the mark in the safe zone, on a separate flat layer.
  await write(onCanvas(1024, TRANSPARENT, androidMark), path.join(MOBILE, 'android-icon-foreground.png'));
  await write(
    sharp({ create: { width: 1024, height: 1024, channels: 3, background } }).png(),
    path.join(MOBILE, 'android-icon-background.png'),
  );
  // Android monochrome (themed icons): a silhouette the system tints. Replace the ring with the app's glyph.
  await write(sharp(ringSvg(1024, '#fff', 0.033)).png(), path.join(MOBILE, 'android-icon-monochrome.png'));
  // Splash screen: the mark alone, on the app background (`expo-splash-screen` in app.json).
  await write(sharp(splashMark), path.join(MOBILE, 'splash-icon.png'));
  // Web icons: shown small, so in a reduced palette (4 to 5 times lighter).
  await write(sharp(icon).resize(96, 96).flatten({ background }).png(light), path.join(MOBILE, 'favicon.png'));
  await write(sharp(icon).resize(512, 512).flatten({ background }).png(light), path.join(WEB_APP, 'icon.png'));
  await write(sharp(icon).resize(180, 180).flatten({ background }).png(light), path.join(WEB_APP, 'apple-icon.png'));
}

async function buildPlaceholders() {
  const background = hexToRgb(PLACEHOLDER.background);
  const icon = await onCanvas(1024, background, ringSvg(1024, PLACEHOLDER.accent)).toBuffer();
  const splash = await sharp(ringSvg(600, PLACEHOLDER.accent, 0.08, 0.3)).png().toBuffer();
  const android = await sharp(ringSvg(Math.round(1024 * ANDROID_SAFE_ZONE), PLACEHOLDER.accent, 0.1, 0.3))
    .png()
    .toBuffer();
  await buildIcons(icon, background, splash, android);
  const og = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <rect width="1200" height="630" fill="${PLACEHOLDER.background}"/>
      <circle cx="600" cy="315" r="120" fill="none" stroke="${PLACEHOLDER.accent}" stroke-width="22"/>
    </svg>`,
  );
  await write(sharp(og).jpeg(jpeg), path.join(WEB_APP, 'opengraph-image.jpg'));
}

/** The raw file of a manifest entry, or null if it hasn't been generated yet. */
function rawFile(spec) {
  const file = path.join(RAW, `${spec.id}.${spec.format}`);
  return existsSync(file) ? file : null;
}

async function main() {
  if (process.argv.includes('--placeholder')) {
    await buildPlaceholders();
    return;
  }

  const rawFiles = existsSync(RAW) ? readdirSync(RAW).filter((name) => /\.(png|jpe?g|webp)$/i.test(name)) : [];
  if (rawFiles.length === 0) {
    console.log(
      `No raw image in ${path.relative(ROOT, RAW) || RAW} yet: the placeholder assets stay in place.\n` +
        'Write the prompts in scripts/image-manifest.mjs, run `pnpm images:generate`, then this command again.',
    );
    return;
  }

  let built = 0;

  const iconSpec = IMAGES.find((spec) => spec.use === 'icon');
  const iconFile = iconSpec ? rawFile(iconSpec) : null;
  if (iconFile) {
    // Keep only the full-bleed center of the generated icon.
    const { width, height } = await sharp(iconFile).metadata();
    const side = Math.round(Math.min(width, height) * ICON_KEEP);
    const icon = await sharp(iconFile)
      .extract({ left: Math.round((width - side) / 2), top: Math.round((height - side) / 2), width: side, height: side })
      .png()
      .toBuffer();
    const background = await cornerColor(icon);
    // Splash: `art/raw/splash.png` when the app has one (the mascot itself, e.g. a frame of its live render,
    // on the splash's background color: no disc around it); otherwise the icon faded into a disc.
    const splashFile = path.join(RAW, 'splash.png');
    const splashMark = existsSync(splashFile)
      ? await sharp(splashFile).resize(600, 600, { fit: 'cover' }).png().toBuffer()
      : await orb(icon, 600);
    await buildIcons(icon, background, splashMark, await orb(icon, Math.round(1024 * ANDROID_SAFE_ZONE)));
    console.log(`Icon background measured: rgb(${background.r}, ${background.g}, ${background.b}).`);
    built += 1;
  }

  for (const spec of IMAGES.filter((entry) => entry.use === 'background')) {
    const file = rawFile(spec);
    if (!file) continue;
    await write(sharp(file).resize(1290, 2796, { fit: 'cover' }).jpeg(jpeg), path.join(MOBILE, `${spec.id}.jpg`));
    built += 1;
  }

  for (const spec of IMAGES.filter((entry) => entry.use === 'og')) {
    const file = rawFile(spec);
    if (!file) continue;
    await write(sharp(file).resize(2400, 1350, { fit: 'cover' }).jpeg(jpeg), path.join(WEB_PUBLIC, `${spec.id}.jpg`));
    // Share preview (Open Graph): required size 1200 × 630.
    await write(
      sharp(file).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg(jpeg),
      path.join(WEB_APP, 'opengraph-image.jpg'),
    );
    built += 1;
  }

  const known = new Set(IMAGES.map((spec) => `${spec.id}.${spec.format}`));
  const unknown = rawFiles.filter((name) => !known.has(name));
  if (unknown.length > 0) console.log(`Not in the manifest, ignored: ${unknown.join(', ')}.`);
  if (built === 0) console.log('Nothing to build: no raw image matches an entry of scripts/image-manifest.mjs.');
}

await main();
