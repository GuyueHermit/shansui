// 山岁 · 影片录制与合成
// 录屏：Playwright recordVideo（1440×900, 30fps 输入）→ 检测开场品红同步帧 → 对齐离线配乐 → H.264/AAC MP4
// 叙事：从今日「大雪」出发，依次走完 24 个节气，回到「小雪」，收束于片尾。
// 用法：node tools/film.mjs [--spt=3.2] [--intro=4.6] [--tail=3.2] [--tag=film]
import { chromium } from 'playwright-core';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'previews', 'film');
fs.mkdirSync(OUT, { recursive: true });
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] === undefined ? '1' : m[2]] : [a, '1']; }));
const SPT = Number(args.spt || 3.2);
const INTRO = Number(args.intro || 4.6);
const TAIL = Number(args.tail || 3.2);
const TAG = args.tag || 'film';
const W = 1440, H = 900;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
// ffmpeg must be on PATH, or pass FFMPEG=/path/to/ffmpeg (e.g. the binary shipped
// by `pip install imageio-ffmpeg`).
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const AUDIO_WAV = path.join(OUT, 'film-audio.wav');
if (!fs.existsSync(AUDIO_WAV)) { console.error('missing film-audio.wav — run tools/film-audio.mjs first'); process.exit(1); }

const TIMING = {
  enter: Math.max(0.8, INTRO - 0.5),
  firstSwitch: INTRO,
  spt: SPT,
  end: INTRO + 24 * SPT + 0.15,
  done: INTRO + 24 * SPT + TAIL - 0.10,
};
const ORDER = [20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]; // 大雪 → 小雪

const recDir = path.join(OUT, `rec-${TAG}`);
fs.rmSync(recDir, { recursive: true, force: true });
fs.mkdirSync(recDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME, headless: true,
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--force-color-profile=srgb', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
});
const context = await browser.newContext({
  viewport: { width: W, height: H }, deviceScaleFactor: 1,
  recordVideo: { dir: recDir, size: { width: W, height: H } },
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

// 在 is-ready 生效的同一帧打一个品红同步帧（350ms），用于把录屏时间轴与离线配乐对齐。
await page.addInitScript(() => {
  window.__filmFlash = 0;
  const arm = () => {
    const obs = new MutationObserver(() => {
      if (window.__filmFlash) return;
      if (document.body && document.body.classList.contains('is-ready')) {
        window.__filmFlash = performance.now();
        const d = document.createElement('div');
        d.id = 'film-sync';
        d.style.cssText = 'position:fixed;inset:0;background:#ff00ff;z-index:2147483647;pointer-events:none';
        document.documentElement.appendChild(d);
        setTimeout(() => d.remove(), 350);
      }
    });
    obs.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });
  };
  if (document.documentElement) arm(); else document.addEventListener('DOMContentLoaded', arm);
});

const target = pathToFileURL(path.join(ROOT, 'dist', 'index.html')).href + '?term=daxue';
await page.goto(target, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => window.__filmFlash > 0, null, { timeout: 30000 });
await page.waitForTimeout(250);

const schedule = await page.evaluate(({ ORDER, TIMING }) => {
  const base = window.__filmFlash;
  const at = (t, fn) => setTimeout(() => { try { fn(); } catch (e) { window.__filmErr = String(e); } }, Math.max(0, base + t * 1000 - performance.now()));
  at(TIMING.enter, () => document.querySelector('#enter-btn').click());
  for (let k = 1; k < ORDER.length; k++) at(TIMING.firstSwitch + k * TIMING.spt, () => window.SHANSUI.goTo(ORDER[k]));
  at(TIMING.end, () => {
    const d = document.createElement('div');
    d.id = 'film-end';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity 1.3s ease;background:radial-gradient(90% 80% at 50% 40%, #101b18 0%, #070c0b 62%, #040706 100%);color:#f3eee2;font-family:"Noto Serif SC","Songti SC",serif;pointer-events:none';
    d.innerHTML = `
      <div style="font-family:'Ma Shan Zheng','STXingkai',cursive;font-size:clamp(96px,10vw,148px);line-height:1;letter-spacing:.04em;color:#f6f1e5">山岁</div>
      <div style="margin-top:20px;font-size:12px;letter-spacing:.52em;padding-left:.52em;color:rgba(243,238,226,.55)">SHANSUI · ONE MOUNTAIN, TWENTY-FOUR TIMES</div>
      <div style="width:46px;height:1px;background:rgba(201,162,94,.7);margin:32px 0 26px"></div>
      <div style="font-size:clamp(18px,1.8vw,26px);letter-spacing:.32em;padding-left:.32em;color:#f4efe3">从今天出发，走完二十四节气。</div>
      <div style="margin-top:24px;font-size:10px;letter-spacing:.34em;padding-left:.34em;color:rgba(243,238,226,.45)">二十四节气 · 丙午 2026 · 栖云山 · 忘归亭</div>
      <div style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font-size:9px;letter-spacing:.28em;color:rgba(243,238,226,.34)">零图片 · 零采样 · 零第三方库 · 仅代码与声音</div>`;
    document.documentElement.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = '1'; }));
  });
  at(TIMING.done, () => { window.__filmDone = true; });
  return { base, now: performance.now() };
}, { ORDER, TIMING });
console.log('scheduled', JSON.stringify(schedule), 'timing', JSON.stringify(TIMING));

await page.waitForFunction(() => window.__filmDone === true, null, { timeout: 180000 });
await page.waitForTimeout(450);
const filmErr = await page.evaluate(() => window.__filmErr || null);
if (filmErr) errors.push('film: ' + filmErr);
const rawPath = path.join(OUT, `raw-${TAG}.webm`);
await page.close();
await context.close();
await browser.close();
// 视频在 context.close 后落盘
const video = await (async () => { const p = path.join(recDir, fs.readdirSync(recDir).find((f) => f.endsWith('.webm'))); return p; })();
fs.copyFileSync(video, rawPath);
console.log('recorded →', rawPath, (fs.statSync(rawPath).size / 1048576).toFixed(1) + ' MB', 'errors:', JSON.stringify(errors));

// ——— 检测品红同步帧 ———
const rawFrames = path.join(OUT, `flash-${TAG}.raw`);
const FW = 64, FH = 40, FPS = 25;
const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-i', rawPath, '-vf', `fps=${FPS},scale=${FW}:${FH}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', rawFrames], { encoding: 'utf8' });
if (r.status !== 0) { console.error('ffmpeg detect failed', r.stderr); process.exit(1); }
const raw = fs.readFileSync(rawFrames);
const frameSize = FW * FH * 3;
const nFrames = Math.floor(raw.length / frameSize);
let flashFrame = -1;
for (let f = 0; f < nFrames; f++) {
  let sr = 0, sg = 0, sb = 0;
  const off = f * frameSize;
  for (let i = 0; i < frameSize; i += 3) { sr += raw[off + i]; sg += raw[off + i + 1]; sb += raw[off + i + 2]; }
  const n = FW * FH;
  if (sr / n > 150 && sb / n > 150 && sg / n < 110) { flashFrame = f; break; }
}
fs.rmSync(rawFrames, { force: true });
if (flashFrame < 0) { console.error('sync flash not found in recording'); process.exit(1); }
const flashT = flashFrame / FPS;
const OFFSET = flashT + 0.40; // 品红帧 350ms + 余量；同时作为配乐裁切点
// 注意：配乐 t=0 对齐的是“品红出现”的时刻（flashT），而视频裁切点在 flashT+0.40；
// 因此配乐裁切量应为 OFFSET - flashT（=0.40），而不是 OFFSET，否则音乐会比画面早约 0.7–1.1s。
const AUDIO_TRIM = OFFSET - flashT;
console.log('sync flash frame', flashFrame, 'at', flashT.toFixed(3) + 's', '→ video trim', OFFSET.toFixed(3) + 's', 'audio trim', AUDIO_TRIM.toFixed(3) + 's');

// ——— 音频时长 ———
const wav = fs.readFileSync(AUDIO_WAV);
const audioDur = (wav.length - 44) / 4 / 48000;
const outDur = Math.min(audioDur - AUDIO_TRIM - 0.02, TIMING.done - OFFSET + 0.2);
const mp4 = path.join(OUT, `shansui-${TAG}.mp4`);
const fc = `[0:v]trim=start=${OFFSET.toFixed(3)}:duration=${outDur.toFixed(3)},setpts=PTS-STARTPTS,fps=30,format=yuv420p[v];[1:a]atrim=start=${AUDIO_TRIM.toFixed(3)}:duration=${outDur.toFixed(3)},asetpts=PTS-STARTPTS[a]`;
const mux = spawnSync(FFMPEG, [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-i', rawPath, '-i', AUDIO_WAV,
  '-filter_complex', fc,
  '-map', '[v]', '-map', '[a]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-movflags', '+faststart', '-t', outDur.toFixed(3), mp4,
], { encoding: 'utf8', timeout: 600000 });
if (mux.status !== 0) { console.error('mux failed', mux.stderr); process.exit(1); }
console.log('muxed →', mp4, (fs.statSync(mp4).size / 1048576).toFixed(1) + ' MB', 'duration', outDur.toFixed(2) + 's');
fs.writeFileSync(path.join(OUT, `${TAG}-info.json`), JSON.stringify({
  target: 'dist/index.html?term=daxue',
  SPT, INTRO, TAIL, TIMING, flashFrame, flashT, OFFSET, audioDur, outDur, errors,
  rawPath: rawPath ? path.relative(ROOT, rawPath).replace(/\\/g, '/') : null,
  mp4: path.relative(ROOT, mp4).replace(/\\/g, '/'),
}, null, 2));
if (errors.length) process.exitCode = 1;
