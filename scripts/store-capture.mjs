#!/usr/bin/env node
// Store captures in one command: every language, every screen, framed, optionally pushed.
//
//   node store-capture.mjs [--app apps/mobile] [--udid <simulator>] [--locales en-US,fr-FR] [--push]
//
// Reads `<app>/store/shots.json`:
//   { "shots": { "01-onboarding": "/?data=empty", "02-first-lock": "/?data=fresh", … },
//     (or a shot as { "href": "/?do=start", "settleMs": 20000 } when a screen needs longer),
//     "at": "14:00", "port": 8091, "remotePort": 8795, "settleMs": 6000 }
// `at`: every fixture is shown at that time of today (the harness's `at=HH:MM`), so
// times on screen do not depend on when the captures are taken.
// The names match `store/captions.json` (without the "NN-" prefix).
//
// For each language: a dedicated Metro (no .env, guest mode through
// EXPO_PUBLIC_CAPTURE_GUEST=1, LogBox hidden, the harness command file), the
// status bar at 9:41, the app relaunched, each fixture opened through the
// command file and captured into `store/screenshots/<locale>/`. Then the status
// bar is cleared, Metro and the file server stopped, and `store/compose.mjs`
// frames 6.9" and 6.3". `--push` uploads with `asc.mjs screenshots`.
//
// Needs a development build of the app installed on the simulator (the
// harness and fixtures exist only in development), Node >= 20, and nothing
// else on the two ports. Start any EAS build before running this: it does not
// edit tracked files, but keep the habit.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const fail = (message) => {
  console.error(`✘ ${message}`);
  process.exit(1);
};

const app = resolve(opt('app', 'apps/mobile'));
const shotsFile = join(app, 'store', 'shots.json');
if (!existsSync(shotsFile)) fail(`No ${shotsFile}: list the screens to capture there (see this script's header).`);
const config = JSON.parse(readFileSync(shotsFile, 'utf8'));
const shots = Object.entries(config.shots ?? {});
if (shots.length === 0) fail('shots.json has no "shots".');
const port = Number(config.port ?? 8091);
const remotePort = Number(config.remotePort ?? 8795);
const settleMs = Number(config.settleMs ?? 6000);
const withAt = (href) => (config.at && !/[?&]at=/.test(href) ? `${href}${href.includes('?') ? '&' : '?'}at=${config.at}` : href);
const locales = opt('locales', 'en-US,fr-FR').split(',');
const appJson = JSON.parse(readFileSync(join(app, 'app.json'), 'utf8')).expo;
const bundleId = appJson.ios?.bundleIdentifier;
if (!bundleId) fail('No ios.bundleIdentifier in app.json.');

const simctl = (...rest) => execFileSync('xcrun', ['simctl', ...rest], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const udid =
  opt('udid') ??
  (() => {
    const booted = JSON.parse(simctl('list', 'devices', 'booted', '-j')).devices;
    const device = Object.values(booted).flat()[0];
    if (!device) fail('No booted simulator: boot one, or pass --udid.');
    return device.udid;
  })();

const portBusy = (p) => {
  try {
    execFileSync('lsof', ['-nP', `-iTCP:${p}`, '-sTCP:LISTEN'], { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
};
if (portBusy(port)) fail(`Port ${port} is taken (another Metro?): stop it or set "port" in shots.json.`);
if (portBusy(remotePort)) fail(`Port ${remotePort} is taken: stop it or set "remotePort" in shots.json.`);

// The harness command file, served on remotePort.
let command = { seq: 0 };
const server = createServer((_, res) => {
  res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(command));
}).listen(remotePort, '127.0.0.1');
let seq = Date.now() % 100_000;
const go = (href) => {
  seq += 1;
  command = href ? { seq, href } : { seq };
};

let metro = null;
const stopMetro = async () => {
  if (!metro) return;
  metro.kill('SIGINT');
  await sleep(1500);
  if (!metro.killed) metro.kill('SIGKILL');
  metro = null;
};
const cleanUp = async () => {
  await stopMetro();
  server.close();
  try {
    simctl('status_bar', udid, 'clear');
  } catch {}
};
process.on('SIGINT', async () => {
  await cleanUp();
  process.exit(130);
});

try {
  simctl('status_bar', udid, 'override', '--time', '9:41', '--batteryState', 'charged', '--batteryLevel', '100', '--wifiBars', '3', '--cellularBars', '4');
  for (const locale of locales) {
    const language = locale.split('-')[0];
    console.log(`— ${locale}: Metro on ${port}`);
    let log = '';
    metro = spawn('pnpm', ['exec', 'expo', 'start', '--dev-client', '--port', String(port), '--clear'], {
      cwd: app,
      env: {
        ...process.env,
        CI: '',
        EXPO_NO_DOTENV: '1',
        EXPO_PUBLIC_CAPTURE_GUEST: '1',
        EXPO_PUBLIC_DEV_SCREENSHOTS: '1',
        EXPO_PUBLIC_DEV_REMOTE: `http://localhost:${remotePort}/cmd.json`,
        EXPO_PUBLIC_LOCALE: language,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    metro.stdout.on('data', (chunk) => (log += chunk));
    metro.stderr.on('data', (chunk) => (log += chunk));
    for (let i = 0; i < 90 && !/Waiting on http/.test(log); i++) await sleep(1000);
    if (!/Waiting on http/.test(log)) fail(`Metro did not start:\n${log.slice(-1500)}`);

    go(null);
    try {
      simctl('terminate', udid, bundleId);
    } catch {}
    simctl('launch', udid, bundleId);
    for (let i = 0; i < 120 && !/iOS Bundled/.test(log); i++) await sleep(1000);
    if (!/iOS Bundled/.test(log)) fail(`The app did not load its bundle (is a development build installed on ${udid}?).`);
    await sleep(12_000); // first render, fonts, live renderer

    const out = join(app, 'store', 'screenshots', locale);
    mkdirSync(out, { recursive: true });
    for (const [name, shot] of shots) {
      // A shot is a path, or { href, settleMs } for a screen that needs longer
      // (a running session, a summary at the end of one).
      const href = typeof shot === 'string' ? shot : shot.href;
      go(withAt(href));
      await sleep(typeof shot === 'string' ? settleMs : Number(shot.settleMs ?? settleMs));
      simctl('io', udid, 'screenshot', join(out, `${name}.png`));
      console.log(`  ✔ ${locale}/${name}  ${href}`);
    }
    await stopMetro();
  }
} finally {
  await cleanUp();
}

const repo = resolve(app, '../..');
const compose = join(app, 'store', 'compose.mjs');
for (const size of ['6.9', '6.3']) {
  execFileSync('node', [compose, ...(size === '6.9' ? [] : ['--size', size])], { cwd: repo, stdio: 'inherit' });
}
console.log('✔ framed: store/framed and store/framed-6.3. Look at every image before pushing.');

if (flag('push')) {
  const bundle = bundleId;
  execFileSync('node', [join(here, 'asc.mjs'), 'screenshots', bundle, '--dir', 'store/framed', '--dir', 'store/framed-6.3'], { cwd: app, stdio: 'inherit' });
}
// Leave the command file in tmp for debugging.
writeFileSync(join(tmpdir(), 'store-capture-last.json'), JSON.stringify({ udid, locales, shots: shots.length }));
process.exit(0);
