// 山岁 SHANSUI — 线上部署验收（GitHub Pages）
// 用法: node tools/live-check.mjs [url]
// 检查：真实点击「入山」→ 进入主画面 → 换候 → 存帧弹层；直链 ?capture=1&term=chunfen；
//       全程收集 console error / pageerror / 失败请求；截图到 previews/qa/live-*.png；结果落 previews/deploy/live-check.json。
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = process.argv[2] || 'https://guyuehermit.github.io/shansui/';
const OUT = path.join(ROOT, 'previews', 'qa');
const DEPLOY = path.join(ROOT, 'previews', 'deploy');
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(DEPLOY, { recursive: true });

const proxy = process.env.LIVE_PROXY || '';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  ...(proxy ? { proxy: { server: proxy } } : {}),
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

const consoleErrors = [];
const pageErrors = [];
const badResponses = [];
const failedRequests = [];
let requestCount = 0;
const origins = new Set();

page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', e => pageErrors.push(String(e)));
page.on('request', r => { requestCount++; try { origins.add(new URL(r.url()).origin); } catch {} });
page.on('requestfailed', r => failedRequests.push({ url: r.url(), err: r.failure()?.errorText }));
page.on('response', r => { if (r.status() >= 400) badResponses.push({ url: r.url(), status: r.status() }); });

const results = {};
const t0 = Date.now();

// 1) 真实用户路径：首页 → 入山 → 主画面 → 换候 → 存帧
await page.goto(LIVE, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(2400);
await page.screenshot({ path: path.join(OUT, 'live-01-intro.png') });
results.intro = await page.evaluate(() => ({
  title: document.title,
  enterVisible: !!document.querySelector('#enter-btn')?.offsetParent,
  bodyText: document.body.innerText.includes('同一座山'),
}));
await page.click('#enter-btn');
await page.waitForTimeout(2600);
await page.screenshot({ path: path.join(OUT, 'live-02-main.png') });
results.afterEnter = await page.evaluate(() => {
  const s = window.SHANSUI?.state || {};
  const a = window.SHANSUI?.audio?.getState?.() || {};
  return {
    term: s.index, termId: window.SHANSUI?.terms?.[s.index]?.id || null,
    entered: s.entered, playing: s.playing, soundOn: s.soundOn, muted: s.muted,
    audio: a, bodyTone: document.body.dataset.tone || null,
    mainVisible: document.querySelector('#intro')?.hidden === true && (document.querySelector('#term-name')?.getBoundingClientRect().width || 0) > 0,
    frameText: document.querySelector('#term-name')?.textContent?.trim() || '',
  };
});
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(1500);
results.afterNext = await page.evaluate(() => {
  const s = window.SHANSUI?.state || {};
  return { term: s.index, termId: window.SHANSUI?.terms?.[s.index]?.id || null, frameText: document.querySelector('#term-name')?.textContent?.trim() || '' };
});
await page.screenshot({ path: path.join(OUT, 'live-03-next.png') });
await page.click('#save-btn');
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, 'live-04-postcard.png') });
results.postcard = await page.evaluate(() => ({
  modalOpen: !document.querySelector('#postcard-modal')?.hidden && document.body.classList.contains('modal-open'),
  imgW: document.querySelector('#postcard-img')?.naturalWidth || 0,
  imgH: document.querySelector('#postcard-img')?.naturalHeight || 0,
  heading: document.querySelector('#postcard-title')?.textContent?.trim() || '',
}));
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

// 2) 直链固定画面（capture 确定性帧）
await page.goto(LIVE + '?capture=1&term=chunfen', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(2200);
await page.screenshot({ path: path.join(OUT, 'live-05-chunfen.png') });
results.chunfen = await page.evaluate(() => ({
  frameText: document.querySelector('#term-name')?.textContent?.trim() || '',
  poem: document.querySelector('#poem-lines')?.innerText?.replace(/\n/g, ' ').trim() || '',
  tone: document.body.dataset.tone || null,
  canonical: document.querySelector('link[rel="canonical"]')?.href || null,
  ogImage: document.querySelector('meta[property="og:image"]')?.content || null,
}));

// 3) 深链直达画面（?term=…&skipintro=1，不经过入山页）
await page.goto(LIVE + '?term=chunfen&skipintro=1', { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(2200);
await page.screenshot({ path: path.join(OUT, 'live-06-deeplink.png') });
results.deeplink = await page.evaluate(() => {
  const s = window.SHANSUI?.state || {};
  return {
    introHidden: document.querySelector('#intro')?.hidden === true,
    entered: s.entered, term: s.index,
    frameText: document.querySelector('#term-name')?.textContent?.trim() || '',
    tone: document.body.dataset.tone || null,
  };
});

results.network = {
  requestCount,
  origins: [...origins],
  failedRequests,
  badResponses,
  consoleErrors,
  pageErrors,
  elapsedMs: Date.now() - t0,
};
results.pass = (
  results.intro.enterVisible && results.intro.bodyText &&
  results.afterEnter.mainVisible && results.afterNext.term === (results.afterEnter.term + 1) % 24 &&
  results.postcard.imgW === 1600 && results.postcard.imgH === 1000 &&
  results.chunfen.frameText.includes('春分') &&
  results.deeplink.introHidden && results.deeplink.entered && results.deeplink.frameText.includes('春分') &&
  consoleErrors.length === 0 && pageErrors.length === 0 &&
  failedRequests.length === 0 && badResponses.length === 0
);

fs.writeFileSync(path.join(DEPLOY, 'live-check.json'), JSON.stringify({ live: LIVE, at: new Date().toISOString(), results }, null, 2));
console.log(JSON.stringify({ pass: results.pass, intro: results.intro, afterEnter: results.afterEnter, afterNext: results.afterNext, postcard: results.postcard, chunfen: results.chunfen, deeplink: results.deeplink, network: results.network }, null, 2));
await browser.close();
process.exit(results.pass ? 0 : 1);
