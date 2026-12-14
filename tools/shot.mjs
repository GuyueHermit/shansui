#!/usr/bin/env node
// 通用截图工具：node tools/shot.mjs <url|file> <out.png> [--w=1600] [--h=1000] [--dpr=1] [--delay=1500] [--full] [--eval="js"] [--click="selector"]
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs';

const argv = process.argv.slice(2);
const pos = [];
const opt = { w: 1600, h: 1000, dpr: 1, delay: 1600, full: false, eval: '', click: '' };
for (const a of argv) {
  if (a.startsWith('--')) {
    const [k, ...v] = a.slice(2).split('=');
    const val = v.join('=');
    if (k === 'full') opt.full = true;
    else if (k in opt) opt[k] = Number(val) || val;
  } else pos.push(a);
}
const [target, outArg] = pos;
if (!target) {
  console.error('usage: node tools/shot.mjs <url|file> <out.png> [--w=1600 --h=1000 --dpr=1 --delay=1500 --full]');
  process.exit(1);
}
let url = target;
if (!/^https?:\/\//.test(target) && !target.startsWith('file:')) {
  const [p, q] = target.split('?');
  url = pathToFileURL(path.resolve(p)).href + (q ? '?' + q : '');
}
const out = path.resolve(outArg || 'previews/shot.png');
fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
});
const page = await browser.newPage({
  viewport: { width: Number(opt.w), height: Number(opt.h) },
  deviceScaleFactor: Number(opt.dpr),
});
const logs = [];
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
try {
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(Number(opt.delay));
  if (opt.eval) {
    await page.evaluate(opt.eval);
    await page.waitForTimeout(600);
  }
  if (opt.click) {
    await page.click(opt.click);
    await page.waitForTimeout(900);
  }
  await page.screenshot({ path: out, fullPage: !!opt.full });
  console.log(`saved ${out} (${opt.w}x${opt.h}@${opt.dpr})`);
} catch (e) {
  console.error('shot failed:', e.message);
  process.exitCode = 1;
} finally {
  if (logs.length) console.log(logs.slice(-20).join('\n'));
  await browser.close();
}
