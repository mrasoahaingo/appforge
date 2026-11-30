#!/usr/bin/env node
// Creates a new mini app: official inits + the appforge overlay.
//
//   node scripts/new-app.mjs --name "My App" --slug my-app --bundle com.example.myapp \
//     --dest ~/Projects/my-app [--tagline-en "…"] [--tagline-fr "…"] [--email you@example.com] [--skip-install]
//
// Steps (each one is announced; a failure says which step broke):
//   1. init     `create-expo-app@latest` (blank-typescript) in apps/mobile and `create-next-app@latest`
//               in apps/web, so the SDK, Next.js and their boilerplate are always those of the day;
//   2. prune    removes what the inits made that the overlay replaces (templates/overlay.json → remove, rename);
//   3. overlay  copies templates/overlay/ with tokens replaced, creates the root package.json and
//               pnpm-workspace.yaml, merges package.json / app.json / tsconfig.json (overlay.json → merge);
//   4. install  `pnpm install`, then per overlay.json → install: `expo install` (SDK-aligned versions),
//               `pnpm add` / `pnpm add -D` (dist-tags when needed), then `expo install --check`.
//               `--skip-install` stops before this step.
//   5. git      `git init -b main`, then prints the next steps.
//
// Tokens replaced in file contents and names:
//   __APP_NAME__      display name                                    (--name)
//   __APP_SLUG__      kebab-case slug, package scope `@<slug>/…`, URL scheme (--slug)
//   __BUNDLE_ID__     iOS bundle id / Android package                 (--bundle)
//   __TAGLINE_EN__    one-sentence tagline, English                   (--tagline-en)
//   __TAGLINE_FR__    one-sentence tagline, French                    (--tagline-fr)
//   __CONTACT_EMAIL__ contact email on the website (--email; highlighted placeholder if omitted)
//   __YEAR__          current year
//   __DATE__          today, YYYY-MM-DD (legal pages' "last updated")
//   __PNPM_VERSION__  the pnpm on this machine (root `packageManager`)
//
// Versions: none are frozen. pnpm 11 holds back versions younger than its
// minimumReleaseAge: for a range it silently takes the newest mature version;
// for an exact version it adds it to `minimumReleaseAgeExclude` in
// pnpm-workspace.yaml and says so. Nothing to do by hand; remove those entries
// once they are a few days old.
//
// Node 20 or later, no dependency. Needs network access, pnpm and git.

import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const TEMPLATES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'templates');
const OVERLAY = path.join(TEMPLATES, 'overlay');
const BINARY = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.ttf', '.otf', '.woff', '.woff2', '.mp4', '.mov', '.pdf', '.zip']);
const TOKEN_LEFT = /__(APP|BUNDLE|TAGLINE|CONTACT|YEAR|DATE|PNPM)[A-Z_]*__/;

function fail(message) {
  console.error(`\nnew-app: ${message}`);
  process.exit(1);
}

// ── Arguments ────────────────────────────────────────────────────────────

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    slug: { type: 'string' },
    bundle: { type: 'string' },
    dest: { type: 'string' },
    'tagline-en': { type: 'string' },
    'tagline-fr': { type: 'string' },
    email: { type: 'string' },
    'skip-install': { type: 'boolean' },
    help: { type: 'boolean', short: 'h' },
  },
});

if (values.help || !values.name || !values.slug || !values.bundle || !values.dest) {
  console.log(
    'Usage: node new-app.mjs --name "My App" --slug my-app --bundle com.example.myapp --dest <folder>\n' +
      '         [--tagline-en "…"] [--tagline-fr "…"] [--email you@example.com] [--skip-install]',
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
if (!existsSync(OVERLAY)) fail(`overlay not found at ${OVERLAY}.`);
// A previous run killed mid-install (e.g. a foreground shell timeout) leaves its pnpm running on its own,
// and a new run in the same folder then fights it over node_modules and the lock: refuse instead.
const leftovers = processesInside(dest);
if (leftovers.length > 0) {
  fail(
    `a previous run is still working in ${dest}:\n` +
      leftovers.map((p) => `    pid ${p.pid}  ${p.command}`).join('\n') +
      `\n  Wait for it to end, or stop it (kill ${leftovers.map((p) => p.pid).join(' ')}), then run again.`,
  );
}
if (existsSync(dest) && (!statSync(dest).isDirectory() || readdirSync(dest).length > 0)) {
  fail(`${dest} already exists and is not empty.`);
}

/** Live processes (other than this one) whose working directory is `dir` or below it. Empty if lsof is missing. */
function processesInside(dir) {
  let out = '';
  try {
    out = execFileSync('lsof', ['-a', '-d', 'cwd', '-c', 'node', '-c', 'pnpm', '-Fpn'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch (error) {
    out = error.stdout ?? '';
  }
  const real = (p) => p.replace(/^\/private(?=\/)/, '');
  const target = real(dir);
  const found = [];
  let pid = null;
  for (const line of out.split('\n')) {
    if (line.startsWith('p')) pid = Number(line.slice(1));
    else if (line.startsWith('n') && pid && pid !== process.pid) {
      const cwd = real(line.slice(1));
      if (cwd === target || cwd.startsWith(target + '/')) {
        let command = '';
        try {
          command = execFileSync('ps', ['-o', 'command=', '-p', String(pid)], { encoding: 'utf8' }).trim().slice(0, 120);
        } catch {}
        found.push({ pid, command });
      }
    }
  }
  return found;
}

function tool(command, args) {
  try {
    return execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}
const pnpmVersion = tool('pnpm', ['--version']);
if (!pnpmVersion) fail('pnpm not found. Install it (corepack enable, or npm i -g pnpm).');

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
  __PNPM_VERSION__: pnpmVersion,
};
const TOKEN = new RegExp(Object.keys(tokens).join('|'), 'g');
const replace = (text) => text.replace(TOKEN, (token) => tokens[token]);

// overlay.json, tokens replaced. Keys starting with `$` are documentation.
const plan = JSON.parse(replace(readFileSync(path.join(TEMPLATES, 'overlay.json'), 'utf8')));

// ── Helpers ──────────────────────────────────────────────────────────────

let currentStep = '';
function step(label) {
  currentStep = label;
  console.log(`\n▸ ${label}`);
}

/** Runs a command in `cwd`, streaming its output. Stops everything on failure. */
function run(command, args, cwd = dest) {
  console.log(`  $ ${command} ${args.join(' ')}${cwd === dest ? '' : `   (in ${path.relative(dest, cwd)})`}`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: ['ignore', 'inherit', 'inherit'],
    // A stuck command fails the step instead of hanging the whole run.
    timeout: 20 * 60 * 1000,
    env: {
      ...process.env,
      LANG: 'en_US.UTF-8',
      LC_ALL: 'en_US.UTF-8',
      CI: '1',
      // No background "new version available" check that could keep the process alive.
      npm_config_update_notifier: 'false',
    },
  });
  if (result.status !== 0) {
    const reason = result.error?.code === 'ETIMEDOUT' ? 'timed out after 20 minutes' : `exited with ${result.status ?? result.signal}`;
    fail(`step "${currentStep}" failed: \`${command} ${args.join(' ')}\` ${reason}. Fix the cause, then run the remaining commands of this step by hand.`);
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const stripDoc = (value) =>
  isObject(value) ? Object.fromEntries(Object.entries(value).filter(([key]) => !key.startsWith('$'))) : value;

/** Deep merge: objects merge, arrays and scalars replace, null deletes. */
function merge(target, patch) {
  const out = { ...target };
  for (const [key, value] of Object.entries(patch)) {
    if (value === null) delete out[key];
    else if (isObject(value) && isObject(out[key])) out[key] = merge(out[key], value);
    else out[key] = value;
  }
  return out;
}

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

/** Minimal YAML for pnpm-workspace.yaml: lists of strings, maps of scalars, scalars; `$comments` above keys. */
function toYaml(data) {
  const comments = data.$comments ?? {};
  const scalar = (value) => (typeof value === 'string' && !/^[\w./@-]+$/.test(value) ? JSON.stringify(value) : String(value));
  const quoteKey = (key) => (/^[\w.-]+$/.test(key) ? key : `'${key}'`);
  const blocks = [];
  for (const [key, value] of Object.entries(stripDoc(data))) {
    const lines = [];
    if (comments[key]) {
      for (const line of comments[key].match(/.{1,76}(\s|$)/g) ?? []) lines.push(`# ${line.trim()}`);
    }
    if (Array.isArray(value)) lines.push(`${key}:`, ...value.map((item) => `  - ${scalar(item)}`));
    else if (isObject(value)) lines.push(`${key}:`, ...Object.entries(value).map(([k, v]) => `  ${quoteKey(k)}: ${scalar(v)}`));
    else lines.push(`${key}: ${scalar(value)}`);
    blocks.push(lines.join('\n'));
  }
  return `${blocks.join('\n\n')}\n`;
}

/** `allowBuilds` entries of a small pnpm-workspace.yaml written by an init. */
function readAllowBuilds(file) {
  const entries = {};
  let inside = false;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (/^\S/.test(line)) inside = line.startsWith('allowBuilds:');
    const match = inside && line.match(/^\s+['"]?([^'":]+)['"]?:\s*(true|false)\s*$/);
    if (match) entries[match[1]] = match[2] === 'true';
  }
  return entries;
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.name === 'node_modules' || entry.name === '.git') return [];
    return entry.isDirectory() ? [...walk(full), full] : [full];
  });
}

const npx = (args, cwd) => run('npx', ['--yes', ...args], cwd);
const at = (relative) => path.join(dest, relative);

// ── 1. init ──────────────────────────────────────────────────────────────

step('1/5 init: create-expo-app and create-next-app');
mkdirSync(path.join(dest, 'apps'), { recursive: true });
for (const args of Object.values(plan.init)) npx(args);

// ── 2. prune ─────────────────────────────────────────────────────────────

step('2/5 prune: files the overlay replaces');
for (const relative of plan.remove) rmSync(at(relative), { recursive: true, force: true });
for (const [from, to] of Object.entries(plan.rename ?? {})) {
  if (!existsSync(at(from))) fail(`step "${currentStep}": ${from} was expected from the init and is missing.`);
  renameSync(at(from), at(to));
}

// ── 3. overlay ───────────────────────────────────────────────────────────

step('3/5 overlay: appforge files, root files, merges');
cpSync(OVERLAY, dest, { recursive: true, filter: (source) => !/(^|\/)\.DS_Store$/.test(source) });
for (const file of walk(dest)) {
  if (statSync(file).isDirectory() || BINARY.has(path.extname(file).toLowerCase())) continue;
  if (!isOverlayFile(file)) continue;
  const text = readFileSync(file, 'utf8');
  const next = replace(text);
  if (next !== text) writeFileSync(file, next);
}
for (const file of walk(dest)) {
  const base = path.basename(file);
  const renamed = replace(base);
  if (renamed !== base) renameSync(file, path.join(path.dirname(file), renamed));
}

/** Only files that came from the overlay get tokens replaced: init output is left untouched. */
function isOverlayFile(file) {
  return existsSync(path.join(OVERLAY, path.relative(dest, file)));
}

const workspace = plan.create['pnpm-workspace.yaml'];
for (const relative of plan.mergeWorkspaces ?? []) {
  if (!existsSync(at(relative))) continue;
  workspace.allowBuilds = { ...readAllowBuilds(at(relative)), ...workspace.allowBuilds };
  rmSync(at(relative));
}
writeFileSync(at('pnpm-workspace.yaml'), toYaml(workspace));
writeJson(at('package.json'), stripDoc(plan.create['package.json']));

for (const [relative, patch] of Object.entries(plan.merge)) {
  if (!existsSync(at(relative))) fail(`step "${currentStep}": ${relative} was expected from the init and is missing.`);
  let current;
  try {
    current = readJson(at(relative));
  } catch (error) {
    fail(`step "${currentStep}": ${relative} is not plain JSON (${error.message}); merge it by hand.`);
  }
  writeJson(at(relative), merge(current, patch));
}

const left = walk(dest).filter(
  (file) => !statSync(file).isDirectory() && !BINARY.has(path.extname(file).toLowerCase()) && TOKEN_LEFT.test(readFileSync(file, 'utf8')),
);
if (left.length > 0) console.warn(`  Unreplaced tokens in: ${left.map((file) => path.relative(dest, file)).join(', ')}`);

// ── 4. install ───────────────────────────────────────────────────────────

if (values['skip-install']) {
  console.log('\n▸ 4/5 install: skipped (--skip-install)');
} else {
  step('4/5 install: pnpm, expo install, pnpm add');
  run('pnpm', ['install']);
  // `name@from:<dir>`: the same version range as in <dir>/package.json (e.g. the init's TypeScript).
  const resolveSpec = (spec) => {
    const match = spec.match(/^(@?[^@]+)@from:(.+)$/);
    if (!match) return spec;
    const pkg = readJson(at(path.join(match[2], 'package.json')));
    const range = pkg.dependencies?.[match[1]] ?? pkg.devDependencies?.[match[1]];
    return range ? `${match[1]}@${range}` : match[1];
  };
  for (const group of plan.install) {
    const cwd = at(group.dir);
    const root = group.workspaceRoot ? ['-w'] : [];
    if (group.expo?.length) run('pnpm', ['exec', 'expo', 'install', ...group.expo], cwd);
    if (group.expoDev?.length) run('pnpm', ['exec', 'expo', 'install', ...group.expoDev, '--', '-D'], cwd);
    if (group.add?.length) run('pnpm', ['add', ...root, ...group.add.map(resolveSpec)], cwd);
    if (group.addDev?.length) run('pnpm', ['add', '-D', ...root, ...group.addDev.map(resolveSpec)], cwd);
  }
  run('pnpm', ['exec', 'expo', 'install', '--check'], at('apps/mobile'));
}

// ── 5. git ───────────────────────────────────────────────────────────────

step('5/5 git');
try {
  execFileSync('git', ['init', '-b', 'main'], { cwd: dest, stdio: 'ignore' });
} catch {
  console.warn('  git init failed: run `git init -b main` yourself.');
}

const expoVersion = tool('node', ['-p', `require(${JSON.stringify(at('apps/mobile/package.json'))}).dependencies.expo`]);
const nextVersion = tool('node', ['-p', `require(${JSON.stringify(at('apps/web/package.json'))}).dependencies.next`]);
console.log(`
${name} created in ${dest} (expo ${expoVersion}, next ${nextVersion}).

Next steps:
  cd ${dest}${values['skip-install'] ? '\n  pnpm install   (then the installs listed in templates/overlay.json → install)' : ''}
  pnpm check
  cd apps/mobile
  export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
  pnpm exec expo prebuild -p ios
  pnpm exec expo run:ios --device <simulator udid> --port <free port, e.g. 8084>

Then: fill apps/web/src/lib/legal.ts, the tone rule in AGENTS.md and docs/I18N.md,
and the art direction in scripts/image-manifest.mjs.`);
