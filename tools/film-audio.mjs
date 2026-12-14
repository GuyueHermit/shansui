// 山岁 · 影片配乐：用离线引擎渲染与影片等长的 24 候时间线
//   node tools/film-audio.mjs [--spt=3.2] [--intro=4.6] [--tail=3.2]
// 输出 previews/film/film-audio.wav（48 kHz / 16-bit stereo）
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'previews', 'film');
fs.mkdirSync(OUT, { recursive: true });
const LAB = pathToFileURL(path.join(ROOT, 'previews', 'audio', 'lab.html')).href;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? '1' : m[2]] : [a, '1']; }));
const opts = {
  secondsPerTerm: Number(args.spt || 3.2),
  intro: Number(args.intro || 4.6),
  tail: Number(args.tail || 3.2),
  sampleRate: 48000,
};

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const page = await browser.newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(LAB, { waitUntil: 'load' });
await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 15000 });
const ids = await page.evaluate(() => window.__lab.TERMS.map((t) => t.id));
const t0 = Date.now();
const r = await page.evaluate(({ ids, opts }) => window.__lab.render(ids, opts), { ids, opts });
const buf = Buffer.from(r.base64, 'base64');
const out = path.join(OUT, 'film-audio.wav');
fs.writeFileSync(out, buf);

// 16-bit stereo stats
let peak = 0, sum = 0, n = 0, clip = 0;
for (let i = 44; i + 3 < buf.length; i += 4) {
  for (const off of [0, 2]) {
    const v = buf.readInt16LE(i + off) / 32768;
    const a = Math.abs(v);
    if (a > peak) peak = a;
    if (a >= 0.9999) clip++;
    sum += v * v; n++;
  }
}
const dur = (buf.length - 44) / 4 / 48000;
console.log(JSON.stringify({
  file: out, bytes: buf.length, duration: +dur.toFixed(2),
  terms: ids.length, opts,
  peakDb: +(20 * Math.log10(peak)).toFixed(2), rmsDb: +(20 * Math.log10(Math.sqrt(sum / n))).toFixed(2),
  clip, renderMs: r.ms, wallMs: Date.now() - t0, errors,
}, null, 2));
fs.writeFileSync(path.join(OUT, 'film-audio.json'), JSON.stringify({ ids, opts, duration: +dur.toFixed(2), peakDb: +(20 * Math.log10(peak)).toFixed(2), rmsDb: +(20 * Math.log10(Math.sqrt(sum / n))).toFixed(2), errors }, null, 2));
await browser.close();
if (errors.length) process.exitCode = 1;
