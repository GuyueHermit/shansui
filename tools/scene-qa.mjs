#!/usr/bin/env node
// Scene QA: live FPS, DPR2, portrait/small canvas, tap regions, reduced-motion, poster still, determinism.
//   node tools/scene-qa.mjs [--term=chunfen]
import { chromium } from 'playwright-core';
import { pathToFileURL, fileURLToPath } from 'url';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const term = (argv.find((a) => a.startsWith('--term=')) || '--term=chunfen').slice(7);
const devUrl = (q) => pathToFileURL(path.join(root, 'previews/scene/dev.html')).href + '?' + q;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = { term, checks: [] };
const check = (name, ok, detail) => { out.checks.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail ?? ''}`); };

// NOTE: do NOT force --use-angle=swiftshader here: software raster is ~10× slower and only
// representative of GPU-less CI. Screenshots (tools/shot.mjs) still use swiftshader for determinism.
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--hide-scrollbars'] });
async function open(q, viewport, dpr = 1) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: dpr });
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await page.goto(devUrl(q), { waitUntil: 'load', timeout: 30000 });
  return { page, errs };
}
const shotHash = async (page) => crypto.createHash('sha256').update(await page.screenshot()).digest('hex').slice(0, 16);

// 1 · live FPS + tap regions + reduced motion at 1440×900 DPR1
{
  const { page, errs } = await open(`term=${term}&live=1`, { width: 1440, height: 900 }, 1);
  await page.waitForTimeout(1600);
  const bench = await page.evaluate(() => window.__bench ? window.__bench(2600) : null);
  check('live fps @1440x900', bench && bench.fps >= 45, bench ? `${bench.fps} fps (avg ${bench.avgMs}ms, p95 ${bench.p95Ms}ms, ${bench.frames} frames, canvas ${bench.w}x${bench.h})` : 'no bench');
  const taps = await page.evaluate(() => ({
    water: window.__tapTest(0.50, 0.86),
    tree: window.__tapTest(0.66, 0.62),
    other: window.__tapTest(0.18, 0.35),
  }));
  check('tap water -> water', taps.water === 'water', taps.water);
  check('tap tree/pavilion -> tree', taps.tree === 'tree', taps.tree);
  check('tap sky/land -> other', taps.other === 'other', taps.other);
  check('live: no console errors', errs.length === 0, errs.join(' | ') || 'none');
  await page.close();
}

// 1b · live FPS on the heaviest weather terms (rain / snow / fireflies) + DPR2
for (const [id, dpr] of [['dashu', 1], ['daxue', 1], ['xiaoshu', 1], ['daxue', 2]]) {
  const { page } = await open(`term=${id}&live=1`, { width: 1440, height: 900 }, dpr);
  await page.waitForTimeout(1500);
  const bench = await page.evaluate(() => window.__bench(2200));
  check(`live fps ${id}${dpr === 2 ? ' @DPR2' : ''}`, bench && bench.fps >= 45, bench ? `${bench.fps} fps (avg ${bench.avgMs}ms, p95 ${bench.p95Ms}ms, canvas ${bench.w}x${bench.h})` : 'no bench');
  await page.close();
}

// 2 · reduced motion: snow/rain/fireflies/birds cut, still renders
{
  const { page, errs } = await open(`term=daxue&rm=1`, { width: 1440, height: 900 }, 1);
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => ({ ready: window.__timings.ready, errs: window.__sceneErrors.length, hint: document.getElementById('hint').style.display }));
  check('reducedMotion renders (daxue)', info.ready > 0 && info.errs === 0, `ready ${info.ready}ms`);
  check('reducedMotion: no console errors', errs.length === 0, errs.join(' | ') || 'none');
  await page.close();
}

// 3 · DPR2: canvas backing store scales, build cost measured
{
  const { page, errs } = await open(`term=daxue`, { width: 1440, height: 900 }, 2);
  await page.waitForTimeout(1400);
  const info = await page.evaluate(() => {
    const c = document.querySelector('#stage canvas');
    return { cw: c && c.width, ch: c && c.height, ready: window.__timings.ready, errs: window.__sceneErrors.length };
  });
  check('DPR2 canvas backing store', info.cw === 2880 && info.ch === 1800, `canvas ${info.cw}x${info.ch}, first frame ${info.ready}ms`);
  check('DPR2: no console errors', errs.length === 0, errs.join(' | ') || 'none');
  await page.close();
}

// 4 · portrait phone viewport 390×844 DPR2 (makeView portrait crop, resize path)
{
  const { page, errs } = await open(`term=chunfen`, { width: 390, height: 844 }, 2);
  await page.waitForTimeout(1400);
  const info = await page.evaluate(() => {
    const c = document.querySelector('#stage canvas');
    return { cw: c && c.width, ch: c && c.height, ready: window.__timings.ready, errs: window.__sceneErrors.length };
  });
  check('portrait 390x844@2', info.cw === 780 && info.ch === 1688 && info.errs === 0, `canvas ${info.cw}x${info.ch}, first frame ${info.ready}ms`);
  check('portrait: no console errors', errs.length === 0, errs.join(' | ') || 'none');
  await page.close();
}

// 5 · determinism: two independent captures of the same term must hash identically
{
  const a = await open(`term=daxue&seed=2026`, { width: 1440, height: 900 }, 1);
  await a.page.waitForTimeout(1400);
  const h1 = await shotHash(a.page);
  await a.page.close();
  await new Promise((r) => setTimeout(r, 700));
  const b = await open(`term=daxue&seed=2026`, { width: 1440, height: 900 }, 1);
  await b.page.waitForTimeout(1400);
  const h2 = await shotHash(b.page);
  await b.page.close();
  check('deterministic capture (daxue, 2 runs)', h1 === h2, `${h1} vs ${h2}`);
}

// 6 · poster still path: renderStill(ctx, 1600, 1000, id, {seed})
{
  const { page, errs } = await open(`mode=still&term=daxue`, { width: 1440, height: 900 }, 1);
  await page.waitForTimeout(1600);
  const info = await page.evaluate(() => ({ still: window.__timings.still, errs: window.__sceneErrors.length }));
  const file = path.join(root, 'previews/scene/all/still-daxue-1600x1000.png');
  // save the real 1600×1000 canvas (renderStill output), not a viewport screenshot of it
  const dataUrl = await page.evaluate(() => document.querySelector('#stage canvas').toDataURL('image/png'));
  fs.writeFileSync(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  check('renderStill 1600x1000 (daxue)', info.still > 0 && info.errs === 0, `${info.still}ms, saved ${path.relative(root, file)}`);
  check('still: no console errors', errs.length === 0, errs.join(' | ') || 'none');
  await page.close();
}

// 7 · all 24 getSceneMeta sanity
{
  const { page } = await open(`term=lichun`, { width: 800, height: 500 }, 1);
  await page.waitForTimeout(600);
  const meta = await page.evaluate(() => window.__meta);
  const ids = Object.keys(meta);
  const bad = ids.filter((id) => !meta[id] || !/^#[0-9a-f]{6}$/i.test(meta[id].accent) || !['light', 'dark'].includes(meta[id].bg));
  const light = ids.filter((id) => meta[id].bg === 'light');
  const dark = ids.filter((id) => meta[id].bg === 'dark');
  check('getSceneMeta: 24 valid entries', ids.length === 24 && bad.length === 0, `${light.length} light / ${dark.length} dark; light=${light.join(',')}; dark=${dark.join(',')}`);
  await page.close();
}

await browser.close();
out.pass = out.checks.filter((c) => c.ok).length;
out.total = out.checks.length;
fs.writeFileSync(path.join(root, 'previews/scene/qa.json'), JSON.stringify(out, null, 2));
console.log(`\n${out.pass}/${out.total} checks passed -> previews/scene/qa.json`);
process.exit(out.pass === out.total ? 0 : 1);
