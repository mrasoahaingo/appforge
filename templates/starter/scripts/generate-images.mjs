#!/usr/bin/env node
// Generates the app's raw images with Kie.ai (nano-banana-pro model).
//
//   pnpm images:generate                  missing images only
//   pnpm images:generate --only icon      one specific image
//   pnpm images:generate --force          regenerate everything (spends credits)
//
// The key is read, in order: from KIE_API_KEY, from `.env.local` at the repo
// root (not committed), then from `~/.kie_key`. Each image costs Kie.ai
// credits (about 18 for a 2K image): the script never regenerates an existing
// image without `--force`.
//
// Raw images go to `art/raw/`. `pnpm images:build` then derives the app files
// from them, with no network call. Prompts live in `scripts/image-manifest.mjs`.

import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { IMAGES } from './image-manifest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW_DIR = path.join(ROOT, 'art', 'raw');
const API = 'https://api.kie.ai/api/v1';
const MODEL = 'nano-banana-pro';
const RESOLUTION = '2K';
const POLL_TIMEOUT_MS = 6 * 60 * 1000;

function readApiKey() {
  if (process.env.KIE_API_KEY) return process.env.KIE_API_KEY.trim();

  const envFile = path.join(ROOT, '.env.local');
  if (existsSync(envFile)) {
    const line = readFileSync(envFile, 'utf8')
      .split('\n')
      .find((entry) => entry.trim().startsWith('KIE_API_KEY='));
    const value = line?.slice(line.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
    if (value) return value;
  }

  const keyFile = path.join(os.homedir(), '.kie_key');
  if (existsSync(keyFile)) {
    const value = readFileSync(keyFile, 'utf8').trim();
    if (value) return value;
  }
  return null;
}

async function api(key, pathname, init) {
  const response = await fetch(`${API}${pathname}`, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
  });
  const body = await response.json();
  // Kie.ai answers HTTP 200 even on failure: the real status is in `code`.
  if (body.code !== 200) {
    throw new Error(`Kie.ai ${pathname}: code ${body.code}, ${body.msg}`);
  }
  return body.data;
}

async function generate(key, spec) {
  const { taskId } = await api(key, '/jobs/createTask', {
    method: 'POST',
    body: JSON.stringify({
      model: MODEL,
      input: {
        prompt: spec.prompt,
        image_input: [],
        aspect_ratio: spec.aspectRatio,
        resolution: RESOLUTION,
        output_format: spec.format,
      },
    }),
  });

  const startedAt = Date.now();
  let delay = 3000;
  while (Date.now() - startedAt < POLL_TIMEOUT_MS) {
    await new Promise((resolve) => setTimeout(resolve, delay));
    delay = Math.min(delay * 1.4, 12_000);

    const task = await api(key, `/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`);
    if (task.state === 'fail') {
      throw new Error(`generation refused (${task.failCode}): ${task.failMsg}`);
    }
    if (task.state === 'success') {
      const [url] = JSON.parse(task.resultJson).resultUrls ?? [];
      if (!url) throw new Error('task succeeded but returned no image');
      return { url, credits: task.creditsConsumed };
    }
  }
  throw new Error(`no result after ${POLL_TIMEOUT_MS / 60_000} minutes (task ${taskId})`);
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const onlyIndex = args.indexOf('--only');
  const only = onlyIndex >= 0 ? new Set((args[onlyIndex + 1] ?? '').split(',')) : null;

  if (IMAGES.length === 0) {
    console.log('No image in scripts/image-manifest.mjs yet: write the art direction and prompts there first.');
    return;
  }

  const key = readApiKey();
  if (!key) {
    console.error(
      'Kie.ai key not found. Export KIE_API_KEY, add `KIE_API_KEY=…` to `.env.local` at the repo root, or put the key in `~/.kie_key`.',
    );
    process.exit(1);
  }

  const wanted = IMAGES.filter((spec) => !only || only.has(spec.id));
  const unknown = [...(only ?? [])].filter((id) => !IMAGES.some((spec) => spec.id === id));
  if (unknown.length > 0) {
    console.error(`Unknown image: ${unknown.join(', ')}. Available: ${IMAGES.map((spec) => spec.id).join(', ')}.`);
    process.exit(1);
  }

  await mkdir(RAW_DIR, { recursive: true });
  console.log(`Credits available: ${await api(key, '/chat/credit')}`);

  let failures = 0;
  // In parallel: a few tasks, far from the limit of 20 requests per 10 seconds.
  await Promise.all(
    wanted.map(async (spec) => {
      const file = path.join(RAW_DIR, `${spec.id}.${spec.format}`);
      if (existsSync(file) && !force) {
        console.log(`· ${spec.id}: already there, skipped (--force to regenerate)`);
        return;
      }
      try {
        const { url, credits } = await generate(key, spec);
        const image = await fetch(url);
        if (!image.ok) throw new Error(`download failed (HTTP ${image.status})`);
        await writeFile(file, Buffer.from(await image.arrayBuffer()));
        console.log(`✓ ${spec.id} → ${path.relative(ROOT, file)} (${credits} credits)`);
      } catch (error) {
        failures += 1;
        console.error(`✗ ${spec.id}: ${error.message}`);
      }
    }),
  );

  if (failures > 0) process.exit(1);
  console.log('Done. Run `pnpm images:build` to derive the app files.');
}

await main();
