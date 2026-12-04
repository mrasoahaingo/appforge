#!/usr/bin/env node
// App Store Connect from the command line, through Apple's official API.
// Replaces most of the clicking in App Store Connect: listing texts in every
// language, categories, age rating, review information, copyright, release
// type, price (free), availability, screenshots, build, submission.
//
// Not covered by Apple's API, still done in the browser: App Privacy
// ("Data Not Collected"), the regulated medical device declaration, the
// Digital Services Act trader status, and creating the app record (the first
// `eas submit` does that).
//
// Usage (Node >= 20, no dependencies):
//   node asc.mjs check
//   node asc.mjs status      <bundleId>
//   node asc.mjs push        <bundleId> [--config store.config.json] [--extra store/asc.json] [--version 1.0.0] [--dry-run]
//   node asc.mjs screenshots <bundleId> --dir store/framed [--dir store/framed-6.3] [--dry-run]
//   node asc.mjs build       <bundleId> [--build 3] [--version 1.0.0] [--dry-run]
//   node asc.mjs submit      <bundleId> --yes
//   node asc.mjs cancel      <bundleId> --yes       withdraw the version from review
//   node asc.mjs profiles    <bundleId> [--entitlement com.apple.developer.family-controls]
//
// Credentials: ~/.config/appforge/asc.json (machine-local, never committed):
//   { "keyId": "ABC123", "issuerId": "uuid", "keyFile": "~/.config/appforge/AuthKey_ABC123.p8",
//     "review": { "firstName": "", "lastName": "", "email": "", "phone": "+1..." } }
// or the ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_FILE environment variables.
// Create the key in App Store Connect > Users and Access > Integrations >
// App Store Connect API > Team Keys, role "App Manager".
//
// Inputs, in the app repo:
//   apps/mobile/store.config.json  the same file `eas metadata` uses:
//     apple.info[locale].{title, subtitle, description, keywords, promoText,
//     releaseNotes, marketingUrl, supportUrl, privacyPolicyUrl}, apple.categories,
//     apple.copyright, apple.advisory (age rating answers), apple.review.{notes, demo*}
//   apps/mobile/store/asc.json     what eas metadata has no field for (optional):
//     { "price": "free", "releaseType": "AFTER_APPROVAL",
//       "availability": { "excludeTerritories": ["CHN"], "availableInNewTerritories": true } }
// Screenshot folders hold one subfolder per locale (en-US, fr-FR…) of PNG files,
// uploaded in name order; the display type is inferred from the image size.

import { createHash, createPrivateKey, sign } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const API = 'https://api.appstoreconnect.apple.com';
const argv = process.argv.slice(2);
const cmd = argv[0];
const VALUED = new Set(['--config', '--extra', '--version', '--dir', '--build']);
const positional = argv.filter((a, i) => i > 0 && !a.startsWith('--') && !VALUED.has(argv[i - 1]));
const flag = (name) => argv.includes(`--${name}`);
const opt = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const opts = (name) => argv.flatMap((a, i) => (a === `--${name}` ? [argv[i + 1]] : []));
const DRY = flag('dry-run');
const home = (p) => (p?.startsWith('~') ? join(homedir(), p.slice(1)) : p);

// ---------- credentials and HTTP ----------

function credentials() {
  const file = join(homedir(), '.config/appforge/asc.json');
  const c = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const keyId = process.env.ASC_KEY_ID ?? c.keyId;
  const issuerId = process.env.ASC_ISSUER_ID ?? c.issuerId;
  const keyFile = home(process.env.ASC_KEY_FILE ?? c.keyFile);
  if (!keyId || !issuerId || !keyFile || !existsSync(keyFile)) {
    fail(`Missing App Store Connect API key. Fill ${file} (keyId, issuerId, keyFile) or set ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_FILE.`);
  }
  return { keyId, issuerId, key: createPrivateKey(readFileSync(keyFile, 'utf8')), review: c.review ?? {} };
}

let cred;
let token;
let tokenExp = 0;
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  if (token && now < tokenExp - 60) return token;
  cred ??= credentials();
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = b64({ alg: 'ES256', kid: cred.keyId, typ: 'JWT' });
  const body = b64({ iss: cred.issuerId, iat: now, exp: now + 1200, aud: 'appstoreconnect-v1' });
  const sig = sign('sha256', Buffer.from(`${head}.${body}`), { key: cred.key, dsaEncoding: 'ieee-p1363' });
  token = `${head}.${body}.${sig.toString('base64url')}`;
  tokenExp = now + 1200;
  return token;
}

async function api(method, path, body) {
  if (DRY && method !== 'GET') {
    console.log(`  [dry-run] ${method} ${path}${body ? ' ' + JSON.stringify(body).slice(0, 160) : ''}`);
    return { data: { id: 'dry-run', attributes: {} } };
  }
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return {};
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const details = (json.errors ?? []).flatMap((e) => [
      `${e.code}: ${e.detail ?? e.title}`,
      ...Object.values(e.meta?.associatedErrors ?? {}).flat().map((x) => `${x.code}: ${x.detail ?? x.title}`),
    ]).join(' | ');
    const err = new Error(`${method} ${path} → ${res.status} ${details}`);
    err.status = res.status;
    err.codes = (json.errors ?? []).map((e) => e.code);
    throw err;
  }
  return json;
}
const get = (p) => api('GET', p);

function fail(msg) {
  console.error(`✘ ${msg}`);
  process.exit(1);
}
const ok = (msg) => console.log(`✔ ${msg}`);
const warn = (msg) => console.log(`! ${msg}`);
async function step(label, fn) {
  try {
    const r = await fn();
    ok(r ? `${label}: ${r}` : label);
  } catch (e) {
    warn(`${label} failed: ${e.message}`);
    process.exitCode = 1;
  }
}

// ---------- lookups ----------

const EDITABLE = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY'];
const vstate = (v) => v.attributes.appVersionState ?? v.attributes.appStoreState;

async function findApp(bundleId) {
  if (!bundleId) fail('Give the bundle ID, e.g. com.example.myapp');
  const r = await get(`/v1/apps?filter[bundleId]=${encodeURIComponent(bundleId)}`);
  const app = r.data.find((a) => a.attributes.bundleId === bundleId);
  if (!app) fail(`No App Store Connect app with bundle ${bundleId}. The first \`eas submit\` creates it.`);
  return app;
}

function appVersionFromRepo() {
  for (const p of ['app.json', 'apps/mobile/app.json']) {
    if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8')).expo?.version;
  }
}

async function editableVersion(app, versionString, create = false) {
  const r = await get(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=10`);
  let v = r.data.find((x) => EDITABLE.includes(vstate(x)));
  // An editable version with another number (e.g. 1.0.1 withdrawn from review
  // to ship 1.0.2 instead): Apple allows one editable version, so rename it.
  if (v && create && versionString && v.attributes.versionString !== versionString) {
    const from = v.attributes.versionString;
    if (DRY) {
      console.log(`  [dry-run] PATCH /v1/appStoreVersions/${v.id} versionString ${from} → ${versionString}`);
    } else {
      v = (await api('PATCH', `/v1/appStoreVersions/${v.id}`, {
        data: { type: 'appStoreVersions', id: v.id, attributes: { versionString } },
      })).data;
      ok(`renamed version ${from} → ${versionString}`);
    }
  }
  if (!v && create) {
    const vs = versionString ?? appVersionFromRepo();
    if (!vs) fail('No editable version and no version string (use --version).');
    v = (await api('POST', '/v1/appStoreVersions', {
      data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: vs },
        relationships: { app: { data: { type: 'apps', id: app.id } } } },
    })).data;
    ok(`created version ${vs}`);
  }
  return v;
}

async function editableAppInfo(app) {
  const r = await get(`/v1/apps/${app.id}/appInfos`);
  const live = ['READY_FOR_SALE', 'READY_FOR_DISTRIBUTION'];
  return r.data.find((i) => !live.includes(i.attributes.appStoreState ?? i.attributes.state)) ?? r.data[0];
}

function readJson(path, required) {
  if (!path || !existsSync(path)) {
    if (required) fail(`Missing ${path}`);
    return {};
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}
const defaultConfig = () => ['store.config.json', 'apps/mobile/store.config.json'].find(existsSync);
const defaultExtra = () => ['store/asc.json', 'apps/mobile/store/asc.json'].find(existsSync);

// ---------- commands ----------

async function check() {
  const r = await get('/v1/apps?limit=200&fields[apps]=bundleId,name');
  ok(`API key works: ${r.data.length} app(s)`);
  for (const a of r.data) console.log(`  ${a.attributes.bundleId}  ${a.attributes.name}`);
}

async function status(bundleId) {
  const app = await findApp(bundleId);
  console.log(`${app.attributes.name} (${bundleId}, ${app.id})`);
  const all = await get(`/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=3`);
  for (const x of all.data) console.log(`  version ${x.attributes.versionString}: ${vstate(x)}`);
  const v = (await editableVersion(app)) ?? all.data[0];
  if (!v) return warn('no version yet');
  if (!EDITABLE.includes(vstate(v))) console.log(`  (version ${v.attributes.versionString} is not editable: read-only view)`);
  const mark = (c, label) => console.log(`${c ? '✔' : '✘'} ${label}`);
  mark(v.attributes.copyright, `copyright: ${v.attributes.copyright ?? '—'}`);
  mark(true, `release type: ${v.attributes.releaseType}`);
  const build = await get(`/v1/appStoreVersions/${v.id}/build`).catch(() => ({}));
  mark(build.data, `build: ${build.data ? build.data.attributes.version : 'none attached'}`);
  if (build.data) {
    const enc = build.data.attributes.usesNonExemptEncryption;
    mark(enc !== null && enc !== undefined, `export compliance: ${enc === null || enc === undefined ? 'missing (set ITSAppUsesNonExemptEncryption in app.json, or answer in App Store Connect)' : enc ? 'uses non-exempt encryption' : 'no non-exempt encryption'}`);
  }
  const locs = await get(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`);
  const info = await editableAppInfo(app);
  const infoLocs = await get(`/v1/appInfos/${info.id}/appInfoLocalizations`);
  for (const l of locs.data) {
    const a = l.attributes;
    const il = infoLocs.data.find((x) => x.attributes.locale === a.locale)?.attributes ?? {};
    const missing = [['name', il.name], ['subtitle', il.subtitle], ['privacy URL', il.privacyPolicyUrl],
      ['description', a.description], ['keywords', a.keywords], ['support URL', a.supportUrl]]
      .filter(([, val]) => !val).map(([k]) => k);
    const sets = await get(`/v1/appStoreVersionLocalizations/${l.id}/appScreenshotSets?include=appScreenshots`);
    const shots = sets.data.map((s) => `${s.attributes.screenshotDisplayType}×${s.relationships?.appScreenshots?.data?.length ?? '?'}`).join(', ');
    mark(!missing.length && sets.data.length, `${a.locale}: ${missing.length ? 'missing ' + missing.join(', ') : 'texts complete'}; screenshots ${shots || 'none'}`);
  }
  const review = await get(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`).catch(() => ({}));
  const ra = review.data?.attributes ?? {};
  mark(ra.contactPhone && ra.contactEmail, `review contact: ${ra.contactFirstName ?? '—'} ${ra.contactLastName ?? ''} ${ra.contactPhone ? '(phone set)' : '(no phone)'}`);
  const price = await get(`/v1/apps/${app.id}/appPriceSchedule`).catch(() => null);
  mark(price?.data, `price schedule: ${price?.data ? 'set' : 'none'}`);
  console.log('  Not readable through the API, check in the browser: App Privacy, medical device declaration, DSA trader status.');
}

async function push(bundleId) {
  const config = readJson(opt('config') ?? defaultConfig(), true).apple ?? {};
  const extra = readJson(opt('extra') ?? defaultExtra(), false);
  const app = await findApp(bundleId);
  const v = await editableVersion(app, opt('version'), true);
  const info = await editableAppInfo(app);
  console.log(`${app.attributes.name}: version ${v.attributes?.versionString ?? '(new)'}, ${DRY ? 'dry run' : 'writing'}`);

  await step('version attributes', async () => {
    const attributes = {};
    if (config.copyright) attributes.copyright = config.copyright;
    if (extra.releaseType) attributes.releaseType = extra.releaseType;
    if (!Object.keys(attributes).length) return 'nothing to set';
    await api('PATCH', `/v1/appStoreVersions/${v.id}`, { data: { type: 'appStoreVersions', id: v.id, attributes } });
    return Object.keys(attributes).join(', ');
  });

  await step('content rights', async () => {
    const value = extra.contentRights ?? 'DOES_NOT_USE_THIRD_PARTY_CONTENT';
    if (app.attributes.contentRightsDeclaration === value) return `already ${value}`;
    await api('PATCH', `/v1/apps/${app.id}`, { data: { type: 'apps', id: app.id, attributes: { contentRightsDeclaration: value } } });
    return value;
  });

  const locs = (await get(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)).data;
  const infoLocs = (await get(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data;
  for (const [locale, t] of Object.entries(config.info ?? {})) {
    await step(`${locale} listing texts`, async () => {
      const keywords = Array.isArray(t.keywords) ? t.keywords.join(',') : t.keywords;
      if (keywords && keywords.length > 100) warn(`${locale} keywords are ${keywords.length} characters (max 100)`);
      const attrs = Object.fromEntries(Object.entries({ description: t.description, keywords,
        promotionalText: t.promoText, marketingUrl: t.marketingUrl, supportUrl: t.supportUrl,
        whatsNew: t.releaseNotes }).filter(([, val]) => val));
      const existing = locs.find((l) => l.attributes.locale === locale);
      const send = async (a) => existing
        ? api('PATCH', `/v1/appStoreVersionLocalizations/${existing.id}`, { data: { type: 'appStoreVersionLocalizations', id: existing.id, attributes: a } })
        : api('POST', '/v1/appStoreVersionLocalizations', { data: { type: 'appStoreVersionLocalizations', attributes: { locale, ...a },
            relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: v.id } } } } });
      try {
        await send(attrs);
      } catch (e) {
        if (!attrs.whatsNew) throw e;
        delete attrs.whatsNew; // not allowed on an app's first version
        await send(attrs);
      }
      return existing ? 'updated' : 'created';
    });
    await step(`${locale} name, subtitle, privacy URL`, async () => {
      const attrs = Object.fromEntries(Object.entries({ name: t.title, subtitle: t.subtitle,
        privacyPolicyUrl: t.privacyPolicyUrl, privacyChoicesUrl: t.privacyChoicesUrl }).filter(([, val]) => val));
      // Re-read: creating a version localization makes Apple create the matching app info localization.
      const fresh = DRY ? infoLocs : (await get(`/v1/appInfos/${info.id}/appInfoLocalizations`)).data;
      const existing = fresh.find((l) => l.attributes.locale === locale);
      if (existing) await api('PATCH', `/v1/appInfoLocalizations/${existing.id}`, { data: { type: 'appInfoLocalizations', id: existing.id, attributes: attrs } });
      else await api('POST', '/v1/appInfoLocalizations', { data: { type: 'appInfoLocalizations', attributes: { locale, ...attrs },
        relationships: { appInfo: { data: { type: 'appInfos', id: info.id } } } } });
      return existing ? 'updated' : 'created';
    });
  }

  if (config.categories?.length) {
    await step('categories', async () => {
      const [primary, secondary] = config.categories;
      const relationships = { primaryCategory: { data: { type: 'appCategories', id: primary } } };
      if (secondary) relationships.secondaryCategory = { data: { type: 'appCategories', id: secondary } };
      await api('PATCH', `/v1/appInfos/${info.id}`, { data: { type: 'appInfos', id: info.id, relationships } });
      return config.categories.join(', ');
    });
  }

  if (config.advisory) {
    await step('age rating', async () => {
      const decl = await get(`/v1/appInfos/${info.id}/ageRatingDeclaration`);
      await api('PATCH', `/v1/ageRatingDeclarations/${decl.data.id}`, { data: { type: 'ageRatingDeclarations', id: decl.data.id, attributes: config.advisory } });
      return `${Object.keys(config.advisory).length} answers`;
    });
  }

  await step('review information', async () => {
    cred ??= credentials();
    const r = { ...cred.review, ...(config.review ?? {}) };
    const attributes = Object.fromEntries(Object.entries({
      contactFirstName: r.firstName, contactLastName: r.lastName, contactPhone: r.phone, contactEmail: r.email,
      demoAccountName: r.demoUsername, demoAccountPassword: r.demoPassword,
      demoAccountRequired: r.demoRequired ?? false, notes: r.notes,
    }).filter(([, val]) => val !== undefined && val !== ''));
    if (!attributes.contactPhone) warn('no review contact phone: add "review" to ~/.config/appforge/asc.json');
    const existing = await get(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`).catch(() => ({}));
    if (existing.data) await api('PATCH', `/v1/appStoreReviewDetails/${existing.data.id}`, { data: { type: 'appStoreReviewDetails', id: existing.data.id, attributes } });
    else await api('POST', '/v1/appStoreReviewDetails', { data: { type: 'appStoreReviewDetails', attributes,
      relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: v.id } } } } });
    return Object.keys(attributes).join(', ');
  });

  if (extra.price === 'free') {
    await step('price: free', async () => {
      const points = await get(`/v1/apps/${app.id}/appPricePoints?filter[territory]=USA&limit=200&fields[appPricePoints]=customerPrice`);
      const zero = points.data.find((p) => Number(p.attributes.customerPrice) === 0);
      if (!zero) throw new Error('no free price point found');
      await api('POST', '/v1/appPriceSchedules', {
        data: { type: 'appPriceSchedules', relationships: {
          app: { data: { type: 'apps', id: app.id } },
          baseTerritory: { data: { type: 'territories', id: 'USA' } },
          manualPrices: { data: [{ type: 'appPrices', id: '${price0}' }] } } },
        included: [{ type: 'appPrices', id: '${price0}', attributes: { startDate: null },
          relationships: { appPricePoint: { data: { type: 'appPricePoints', id: zero.id } } } }],
      });
    });
  } else if (extra.price) {
    warn(`price "${extra.price}": only "free" is automated; set paid pricing in App Store Connect`);
  }

  if (extra.availability) {
    await step('availability', async () => {
      const existing = await get(`/v1/apps/${app.id}/appAvailabilityV2`).catch(() => null);
      if (existing?.data && !flag('force')) return 'already set (use --force to replace)';
      const exclude = new Set(extra.availability.excludeTerritories ?? []);
      const territories = (await get('/v1/territories?limit=200')).data.map((t) => t.id);
      await api('POST', '/v2/appAvailabilities', {
        data: { type: 'appAvailabilities', attributes: { availableInNewTerritories: extra.availability.availableInNewTerritories ?? true },
          relationships: { app: { data: { type: 'apps', id: app.id } },
            territoryAvailabilities: { data: territories.map((t) => ({ type: 'territoryAvailabilities', id: `\${${t}}` })) } } },
        included: territories.map((t) => ({ type: 'territoryAvailabilities', id: `\${${t}}`, attributes: { available: !exclude.has(t) },
          relationships: { territory: { data: { type: 'territories', id: t } } } })),
      });
      return `${territories.length - exclude.size} territories, excluding ${[...exclude].join(', ') || 'none'}`;
    });
  }
  console.log('Still in the browser: App Privacy, medical device declaration, DSA trader status. Then `status` to verify.');
}

const DISPLAY = {
  '1320x2868': 'APP_IPHONE_67', '1290x2796': 'APP_IPHONE_67', '1284x2778': 'APP_IPHONE_65', '1242x2688': 'APP_IPHONE_65',
  '1206x2622': 'APP_IPHONE_61', '1179x2556': 'APP_IPHONE_61', '1170x2532': 'APP_IPHONE_61', '1242x2208': 'APP_IPHONE_55',
  '2064x2752': 'APP_IPAD_PRO_3GEN_129', '2048x2732': 'APP_IPAD_PRO_3GEN_129',
};
function pngSize(file) {
  const b = readFileSync(file);
  if (b.toString('ascii', 1, 4) !== 'PNG') throw new Error(`${file} is not a PNG`);
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  return `${Math.min(w, h)}x${Math.max(w, h)}`;
}

async function screenshots(bundleId) {
  const dirs = opts('dir');
  if (!dirs.length) fail('Give at least one --dir (one subfolder per locale).');
  const app = await findApp(bundleId);
  const v = await editableVersion(app);
  if (!v) fail('No editable version.');
  const locs = (await get(`/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)).data;
  for (const dir of dirs.map((d) => resolve(d))) {
    for (const locale of readdirSync(dir).filter((d) => statSync(join(dir, d)).isDirectory())) {
      const files = readdirSync(join(dir, locale)).filter((f) => f.toLowerCase().endsWith('.png')).sort().map((f) => join(dir, locale, f));
      if (!files.length) continue;
      const loc = locs.find((l) => l.attributes.locale === locale);
      if (!loc) { warn(`${locale}: no such localization on the version (run push first)`); continue; }
      const size = pngSize(files[0]);
      const type = DISPLAY[size];
      if (!type) { warn(`${locale}: unknown screenshot size ${size}`); continue; }
      await step(`${locale} ${type} (${files.length} screenshots)`, async () => {
        const sets = (await get(`/v1/appStoreVersionLocalizations/${loc.id}/appScreenshotSets?include=appScreenshots`)).data;
        let set = sets.find((s) => s.attributes.screenshotDisplayType === type);
        if (set) {
          for (const s of set.relationships?.appScreenshots?.data ?? []) await api('DELETE', `/v1/appScreenshots/${s.id}`);
        } else {
          set = (await api('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: type },
            relationships: { appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: loc.id } } } } })).data;
        }
        for (const file of files) {
          if (pngSize(file) !== size) throw new Error(`${file} is ${pngSize(file)}, expected ${size}`);
          const bytes = readFileSync(file);
          const shot = (await api('POST', '/v1/appScreenshots', { data: { type: 'appScreenshots',
            attributes: { fileName: file.split('/').pop(), fileSize: bytes.length },
            relationships: { appScreenshotSet: { data: { type: 'appScreenshotSets', id: set.id } } } } })).data;
          if (DRY) continue;
          for (const op of shot.attributes.uploadOperations) {
            const headers = Object.fromEntries(op.requestHeaders.map((h) => [h.name, h.value]));
            const res = await fetch(op.url, { method: op.method, headers, body: bytes.subarray(op.offset, op.offset + op.length) });
            if (!res.ok) throw new Error(`upload ${file}: ${res.status}`);
          }
          await api('PATCH', `/v1/appScreenshots/${shot.id}`, { data: { type: 'appScreenshots', id: shot.id,
            attributes: { uploaded: true, sourceFileChecksum: createHash('md5').update(bytes).digest('hex') } } });
        }
        return 'uploaded, Apple processes them in a few minutes';
      });
    }
  }
}

async function attachBuild(bundleId) {
  const app = await findApp(bundleId);
  const v = await editableVersion(app, opt('version'));
  if (!v) fail('No editable version.');
  const q = [`filter[app]=${app.id}`, `filter[preReleaseVersion.version]=${encodeURIComponent(v.attributes.versionString)}`,
    'filter[processingState]=VALID', 'sort=-uploadedDate', 'limit=1'];
  if (opt('build')) q.push(`filter[version]=${opt('build')}`);
  const b = (await get(`/v1/builds?${q.join('&')}`)).data[0];
  if (!b) fail(`No processed build for version ${v.attributes.versionString}${opt('build') ? ' build ' + opt('build') : ''} yet.`);
  await step(`attach build ${b.attributes.version} to ${v.attributes.versionString}`, async () => {
    await api('PATCH', `/v1/appStoreVersions/${v.id}/relationships/build`, { data: { type: 'builds', id: b.id } });
  });
}

async function submit(bundleId) {
  if (!flag('yes')) fail('Submitting for review is public and needs the user\'s go-ahead: add --yes once they said so.');
  const app = await findApp(bundleId);
  const v = await editableVersion(app);
  if (!v) fail('No editable version.');
  const build = await get(`/v1/appStoreVersions/${v.id}/build`).catch(() => ({}));
  if (!build.data) fail('No build attached: run `build` first.');
  const open = await get(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW`);
  const sub = open.data[0] ?? (await api('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions',
    attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
  try {
    await api('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: {
      reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.id } },
      appStoreVersion: { data: { type: 'appStoreVersions', id: v.id } } } } });
  } catch (e) {
    // Already in the submission is fine; ENTITY_STATE_INVALID lists what blocks review (privacy, content rights…).
    if (e.status !== 409 || e.codes?.includes('STATE_ERROR.ENTITY_STATE_INVALID')) throw e;
  }
  const r = await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { submitted: true } } });
  ok(`submitted: ${r.data?.attributes?.state ?? 'check status'}`);
}

/**
 * The App Store provisioning profiles of the app and its extensions (every
 * bundle ID starting with `bundleId`), with the entitlements each one carries.
 * Run it before an EAS build of an app with a managed capability (Family
 * Controls): a profile made before Apple granted the Distribution entitlement
 * lacks it, and the build fails at signing 15 minutes later.
 */
async function profiles(bundleId) {
  if (!bundleId) fail('Give the bundle ID, e.g. com.example.myapp');
  const want = opt('entitlement');
  const ids = (await get(`/v1/bundleIds?filter[identifier]=${encodeURIComponent(bundleId)}&limit=50`)).data
    .filter((b) => b.attributes.identifier === bundleId || b.attributes.identifier.startsWith(`${bundleId}.`));
  // The identifiers that do not use the capability (a widget extension) are not expected to carry it.
  const capability = want?.includes('family-controls') ? 'FAMILY_CONTROLS' : opt('capability');
  let missing = 0;
  for (const id of ids) {
    if (want && capability) {
      const caps = (await get(`/v1/bundleIds/${id.id}/bundleIdCapabilities`)).data.map((c) => c.attributes.capabilityType);
      if (!caps.includes(capability)) {
        console.log(`· ${id.attributes.identifier}: does not use ${capability}`);
        continue;
      }
    }
    const list = (await get(`/v1/bundleIds/${id.id}/profiles?limit=50`)).data.filter(
      (p) => p.attributes.profileType === 'IOS_APP_STORE' && p.attributes.profileState === 'ACTIVE',
    );
    if (list.length === 0) {
      console.log(`✘ ${id.attributes.identifier}: no active App Store profile`);
      missing += 1;
      continue;
    }
    for (const profile of list) {
      const text = Buffer.from(profile.attributes.profileContent, 'base64').toString('latin1');
      const dict = /<key>Entitlements<\/key>\s*<dict>([\s\S]*?)<\/dict>/.exec(text)?.[1] ?? '';
      const keys = [...dict.matchAll(/<key>([^<]+)<\/key>/g)].map((m) => m[1]);
      const ok = !want || keys.includes(want);
      if (!ok) missing += 1;
      console.log(`${ok ? '✔' : '✘'} ${id.attributes.identifier}: ${keys.filter((k) => !/^(application-identifier|keychain-access-groups|get-task-allow|beta-reports-active|com\.apple\.developer\.team-identifier)$/.test(k)).join(', ') || '(base entitlements only)'}`);
    }
  }
  if (want && missing > 0) fail(`${missing} profile(s) without ${want}: enable the capability on each identifier (developer.apple.com), then \`eas credentials:configure-build -p ios -e production\` signed in with the Apple account, and regenerate.`);
}

/** Withdraws the version from review (Apple: "Remove from Review"). Needs --yes: the review queue is left. */
async function cancel(bundleId) {
  if (!flag('yes')) fail('Withdrawing from review needs the user\'s go-ahead: add --yes once they said so.');
  const app = await findApp(bundleId);
  const open = (await get(`/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS`)).data.filter((sub) =>
    ['WAITING_FOR_REVIEW', 'IN_REVIEW', 'UNRESOLVED_ISSUES'].includes(sub.attributes.state),
  );
  if (open.length === 0) fail('Nothing in review.');
  for (const sub of open) {
    const r = await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { canceled: true } } });
    ok(`withdrawn: ${r.data?.attributes?.state ?? 'check status'} (the version becomes editable again, state DEVELOPER_REJECTED)`);
  }
}

const commands = {
  check: () => check(),
  status: () => status(positional[0]),
  push: () => push(positional[0]),
  screenshots: () => screenshots(positional[0]),
  build: () => attachBuild(positional[0]),
  submit: () => submit(positional[0]),
  cancel: () => cancel(positional[0]),
  profiles: () => profiles(positional[0]),
};
if (!commands[cmd]) {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
  process.exit(cmd ? 1 : 0);
}
commands[cmd]().catch((e) => fail(e.message));
