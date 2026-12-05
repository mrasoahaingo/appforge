// Where an app shows up on the App Store: for each tracked search, its
// position in the results, and whether the app exists in each storefront.
//
//   node store-rank.mjs [--repo <app repo>] [--write]
//
// Reads <repo>/apps/mobile/store/rank-keywords.json:
//   { "appId": 6840799627,
//     "availability": ["us", "gb", "fr", "de"],
//     "searches": { "us": ["block reels", …], "fr": ["bloquer reels", …] } }
// --write appends the run, dated, to <repo>/docs/research/store-rankings.md.
//
// Source: Apple's public iTunes Search API (no key). Close to the App Store's
// own search but not identical (no personal history, no ads): compare runs
// with each other. An app missing from every EU storefront while present
// elsewhere: the app's Digital Services Act status (App Compliance, per app)
// is trader while the account's verification is pending, or not set.

import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const repoIndex = args.indexOf('--repo');
const repo = resolve(repoIndex === -1 ? '.' : args[repoIndex + 1]);
const write = args.includes('--write');
const configFile = join(repo, 'apps/mobile/store/rank-keywords.json');
if (!existsSync(configFile)) {
  console.error(`✘ ${configFile} is missing (appId, availability, searches).`);
  process.exit(1);
}
const config = JSON.parse(readFileSync(configFile, 'utf8'));
const historyFile = join(repo, 'docs/research/store-rankings.md');

const EU = new Set('at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se'.split(' '));

// Apple throttles quick bursts (it then answers with a non-JSON page).
const PAUSE_MS = 2500;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function itunes(path, params, attempt = 1) {
  const url = `https://itunes.apple.com/${path}?${new URLSearchParams(params)}`;
  await sleep(PAUSE_MS);
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    if (attempt >= 3) throw new Error(`${url}: ${error.message}`);
    await sleep(PAUSE_MS * attempt * 4);
    return itunes(path, params, attempt + 1);
  }
}

const lines = [];
const out = (line = '') => {
  console.log(line);
  lines.push(line);
};

out(`## ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`);
out();

const missing = [];
for (const country of config.availability ?? []) {
  const { resultCount } = await itunes('lookup', { id: config.appId, country });
  if (resultCount === 0) missing.push(country);
}
if (missing.length === 0) {
  out(`Available in every tracked storefront (${(config.availability ?? []).join(', ')}).`);
} else {
  const onlyEu = missing.every((country) => EU.has(country));
  out(
    `**Missing from: ${missing.join(', ')}**${onlyEu ? ' (EU only: Digital Services Act. The app\'s Pricing and Availability > Manage says why; a trader app waits for the account\'s verification, a non-trader app sells at once: App Compliance > Digital Services Act)' : ' (check availability in App Store Connect; a release less than 24 h old may still be propagating)'}.`,
  );
}
out();

out('| Store | Search | Position | Results | Top 3 |');
out('|---|---|---|---|---|');
for (const [country, terms] of Object.entries(config.searches ?? {})) {
  for (const term of terms) {
    const { results } = await itunes('search', { term, country, entity: 'software', limit: 200 });
    const index = results.findIndex((app) => app.trackId === config.appId);
    const top = results
      .slice(0, 3)
      .map((app) => app.trackName.slice(0, 24).replace(/\|/g, '/'))
      .join(', ');
    out(`| ${country} | ${term} | ${index === -1 ? '–' : index + 1} | ${results.length} | ${top} |`);
  }
}
out();

if (write) {
  if (!existsSync(historyFile)) {
    writeFileSync(
      historyFile,
      '# Store rankings\n\nWritten by `store-rank.mjs --write`, newest last. Position "–" means not in the first 200 results.\n\n',
    );
  }
  appendFileSync(historyFile, `${lines.join('\n')}\n`);
  console.log(`Appended to ${historyFile}`);
}
