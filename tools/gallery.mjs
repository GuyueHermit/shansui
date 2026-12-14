// 山岁 · SHANSUI — final screenshot gallery builder.
// Usage: node tools/gallery.mjs [--out=screenshots]
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.split('=').slice(1).join('=') : fallback;
};
const OUT = path.resolve(ROOT, arg('out', 'screenshots'));
const URL = pathToFileURL(path.join(ROOT, 'dist', 'index.html')).href;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--force-device-scale-factor=1'] });

async function ready(page) {
  await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 15000 }).catch(() => {});
}
async function shot(page, name) {
  const target = path.join(OUT, name);
  await page.screenshot({ path: target });
  console.log('saved', path.relative(ROOT, target));
}

// --- desktop stills (capture mode = deterministic, no hint, no sound)
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const STILLS = [
  ['01-daxue.png', 'daxue'],
  ['02-lichun.png', 'lichun'],
  ['03-chunfen.png', 'chunfen'],
  ['04-jingzhe.png', 'jingzhe'],
  ['05-xiaoman.png', 'xiaoman'],
  ['06-xiazhi.png', 'xiazhi'],
  ['07-dashu.png', 'dashu'],
  ['08-shuangjiang.png', 'shuangjiang'],
];
for (const [file, term] of STILLS) {
  await desktop.goto(`${URL}?capture=1&term=${term}`, { waitUntil: 'load', timeout: 45000 });
  await ready(desktop);
  await desktop.waitForTimeout(1000);
  await shot(desktop, file);
}

// --- postcard modal (大雪) + export the raw 1600x1000 postcard
await desktop.goto(`${URL}?capture=1&term=daxue`, { waitUntil: 'load', timeout: 45000 });
await ready(desktop);
await desktop.waitForTimeout(700);
await desktop.click('#save-btn');
await desktop.waitForSelector('#postcard-stage.is-ready', { timeout: 15000 }).catch(() => {});
await desktop.waitForTimeout(800);
const dataUrl = await desktop.evaluate(async () => {
  const img = document.querySelector('#postcard-img');
  if (!img || !img.src) return null;
  const blob = await (await fetch(img.src)).blob();
  return await new Promise((res) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.readAsDataURL(blob);
  });
});
if (dataUrl) {
  fs.writeFileSync(path.join(OUT, 'postcard-daxue-1600x1000.png'), Buffer.from(dataUrl.split(',')[1], 'base64'));
  console.log('saved screenshots/postcard-daxue-1600x1000.png');
}
await shot(desktop, '09-postcard-modal.png');
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(500);

// --- about modal
await desktop.click('#about-btn');
await desktop.waitForTimeout(700);
await shot(desktop, '10-about-modal.png');
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(300);

// --- normal-mode first visit / intro
await desktop.goto(URL, { waitUntil: 'load', timeout: 45000 });
await desktop.waitForTimeout(4300);
await shot(desktop, '00-intro.png');
await desktop.close();

// --- mobile portrait (DPR 2)
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await mobile.goto(`${URL}?capture=1&term=daxue`, { waitUntil: 'load', timeout: 45000 });
await ready(mobile);
await mobile.waitForTimeout(1000);
await shot(mobile, '11-mobile.png');
await mobile.tap('#save-btn');
await mobile.waitForSelector('#postcard-stage.is-ready', { timeout: 15000 }).catch(() => {});
await mobile.waitForTimeout(800);
await shot(mobile, '12-mobile-postcard.png');
await mobile.close();

await browser.close();

// --- copy reference sheets
const copies = [
  ['previews/scene/sheet/overview.png', '13-overview-24-terms.png'],
  ['previews/film/film-sheet.png', '14-film-storyboard.png'],
];
for (const [src, dst] of copies) {
  const from = path.join(ROOT, src);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, path.join(OUT, dst));
    console.log('copied', dst);
  }
}
console.log('gallery done →', path.relative(ROOT, OUT));
