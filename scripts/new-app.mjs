#!/usr/bin/env node
// Creates a new mini app from the appforge starter template.
//
//   node scripts/new-app.mjs --name "My App" --slug my-app --bundle com.example.myapp \
//     --dest ~/Projects/my-app [--tagline-en "…"] [--tagline-fr "…"] [--email you@example.com]
//
// What it does:
//   1. copies `templates/starter` to `--dest` (refuses a non-empty destination);
//   2. replaces the tokens in every text file, and in file and folder names:
//        __APP_NAME__     display name                  (--name)
//        __APP_SLUG__     kebab-case slug, package scope `@<slug>/…` and URL scheme (--slug)
//        __BUNDLE_ID__    iOS bundle id / Android package (--bundle)
//        __TAGLINE_EN__   one-sentence tagline, English (--tagline-en)
//        __TAGLINE_FR__   one-sentence tagline, French  (--tagline-fr)
//        __CONTACT_EMAIL__ contact email on the website (--email; highlighted placeholder if omitted)
//        __YEAR__         current year
//        __DATE__         today, YYYY-MM-DD (legal pages' "last updated")
//   3. runs `git init -b main` and prints the next steps.
//
// Node 20 or later, no dependency. Binary files (images, fonts) are copied as is.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const TEMPLATE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'templates', 'starter');
const BINARY = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.ttf', '.otf', '.woff', '.woff2', '.mp4', '.mov', '.pdf', '.zip']);

function fail(message) {
  console.error(`new-app: ${message}`);
  process.exit(1);
}

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    slug: { type: 'string' },
    bundle: { type: 'string' },
    dest: { type: 'string' },
    'tagline-en': { type: 'string' },
    'tagline-fr': { type: 'string' },
    email: { type: 'string' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help || !values.name || !values.slug || !values.bundle || !values.dest) {
  console.log(
    'Usage: node new-app.mjs --name "My App" --slug my-app --bundle com.example.myapp --dest <folder>\n' +
      '         [--tagline-en "…"] [--tagline-fr "…"] [--email you@example.com]',
  );
  process.exit(values.help ? 0 : 1);
}

const name = values.name.trim();
const slug = values.slug.trim();
const bundle = values.bundle.trim();
const dest = path.resolve(values.dest.replace(/^~(?=$|\/)/, os.homedir()));

if (name === '' || /["\\<>`$]/.test(name)) fail('--name must be non-empty, without " \\ < > ` $.');
// npm scope, URL scheme and Expo slug at once: lowercase letters, digits, single hyphens.
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug) || slug.length > 50) {
  fail('--slug must be kebab-case: lowercase letters and digits, single hyphens, starting with a letter (e.g. my-app).');
}
// Valid for both iOS and Android: no hyphen (Android packages refuse it), each segment starts with a letter.
if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(bundle)) {
  fail('--bundle must be reverse-DNS with at least two segments, letters, digits or _ (e.g. com.example.myapp).');
}
if (!existsSync(TEMPLATE)) fail(`template not found at ${TEMPLATE}.`);
if (existsSync(dest) && (!statSync(dest).isDirectory() || readdirSync(dest).length > 0)) {
  fail(`${dest} already exists and is not empty.`);
}

const sanitize = (text) => text.trim().replace(/[\\"`]/g, '').replace(/\$\{/g, '$ {');
const now = new Date();
const pad = (value) => String(value).padStart(2, '0');
const tokens = {
  __APP_NAME__: name,
  __APP_SLUG__: slug,
  __BUNDLE_ID__: bundle,
  __TAGLINE_EN__: sanitize(values['tagline-en'] ?? 'A small app that does one thing well.'),
  __TAGLINE_FR__: sanitize(values['tagline-fr'] ?? 'Une petite app qui fait une seule chose, bien.'),
  __CONTACT_EMAIL__: sanitize(values.email ?? '[contact email]'),
  __YEAR__: String(now.getFullYear()),
  __DATE__: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
};
const TOKEN = new RegExp(Object.keys(tokens).join('|'), 'g');
const replace = (text) => text.replace(TOKEN, (token) => tokens[token]);

// 1. Copy. `.DS_Store` and `node_modules` never travel.
cpSync(TEMPLATE, dest, {
  recursive: true,
  filter: (source) => !/(^|\/)(\.DS_Store|node_modules)$/.test(source),
});

// 2. Replace tokens in contents, then in names (deepest paths first, so parents rename last).
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? [...walk(full), full] : [full];
  });
}

let changed = 0;
for (const file of walk(dest)) {
  if (statSync(file).isDirectory() || BINARY.has(path.extname(file).toLowerCase())) continue;
  const text = readFileSync(file, 'utf8');
  const next = replace(text);
  if (next !== text) {
    writeFileSync(file, next);
    changed += 1;
  }
}
for (const file of walk(dest)) {
  const base = path.basename(file);
  const renamed = replace(base);
  if (renamed !== base) renameSync(file, path.join(path.dirname(file), renamed));
}

const left = walk(dest).filter((file) => {
  if (statSync(file).isDirectory() || BINARY.has(path.extname(file).toLowerCase())) return false;
  return /__(APP|BUNDLE|TAGLINE|CONTACT|YEAR|DATE)[A-Z_]*__/.test(readFileSync(file, 'utf8'));
});
if (left.length > 0) console.warn(`Unreplaced tokens remain in: ${left.map((file) => path.relative(dest, file)).join(', ')}`);

// 3. Git.
try {
  execFileSync('git', ['init', '-b', 'main'], { cwd: dest, stdio: 'ignore' });
} catch {
  console.warn('git init failed: run `git init -b main` yourself.');
}

console.log(`
${name} created in ${dest} (${changed} files filled in).

Next steps:
  cd ${dest}
  pnpm install
  pnpm check
  cd apps/mobile
  export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
  pnpm exec expo prebuild -p ios
  pnpm exec expo run:ios --device <simulator udid> --port <free port, e.g. 8084>

Then: fill apps/web/src/lib/legal.ts, the tone rule in AGENTS.md and docs/I18N.md,
and the art direction in scripts/image-manifest.mjs.`);
