// 山岁 · 分层电平校准（stems）：逐层独奏 + rawMix（旁路压缩/限幅）→ 测各层原始 RMS/peak
// 用法：node tools/audio-stems.mjs [--out=previews/audio/stems]
// 原理：renderTimeline 的内部校准参数（不参与正式交互）：
//   opts.rawMix=true  → 跳过 comp/makeup/limiter，直达 master（测“设计电平”）
//   opts.override     → 覆盖 PROFILE 的 pad/bell/amb/events 等；bell:0 关闭开场/换候钟
// 产物：previews/audio/stems/*.wav + stems.json（raw 电平）；据此设定 src/audio.js 的
//       PAD_GAIN / AMB_GAIN / LEVELS / MAKEUP_GAIN（目标见 docs 与 task-2 说明）。
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'previews', 'audio');
const STEM_OUT = path.join(OUT, 'stems');
fs.mkdirSync(STEM_OUT, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LAB_URL = pathToFileURL(path.join(OUT, 'lab.html')).href;

const ZERO_AMB = { wind: 0, rain: 0, snow: 0, insects: 0, water: 0, birds: 0, fire: 0, thunder: 0 };
const ZERO_EV = { pluck: 0, chime: 0, drum: 0, wood: 0 };
const amb = (o) => ({ ...ZERO_AMB, ...o });
const ev = (o) => ({ ...ZERO_EV, ...o });

// 说明：ev-bird / ev-thunder 用 amb.birds / amb.thunder 权重触发（这两个 key 没有噪声分量，不会污染）；
// ev-cricket / ev-cicada / ev-crackle / ev-drip 的触发率来自 amb.insects/fire/rain，故给一个很小的权重，
// 让对应环境噪声可忽略，仅留下事件本身。
const STEMS = [
  { name: 'pad', override: { pad: 1, bell: 0, amb: ZERO_AMB, events: ZERO_EV } },
  { name: 'amb-wind', override: { pad: 0, bell: 0, amb: amb({ wind: 1 }), events: ZERO_EV } },
  { name: 'amb-rain', override: { pad: 0, bell: 0, amb: amb({ rain: 1 }), events: ZERO_EV } },
  { name: 'amb-snow', override: { pad: 0, bell: 0, amb: amb({ snow: 1 }), events: ZERO_EV } },
  { name: 'amb-insects', override: { pad: 0, bell: 0, amb: amb({ insects: 1 }), events: ZERO_EV } },
  { name: 'amb-water', override: { pad: 0, bell: 0, amb: amb({ water: 1 }), events: ZERO_EV } },
  { name: 'amb-fire', override: { pad: 0, bell: 0, amb: amb({ fire: 1 }), events: ZERO_EV } },
  { name: 'ev-pluck', override: { pad: 0, bell: 0, amb: ZERO_AMB, events: ev({ pluck: 0.42 }) } },
  { name: 'ev-chime', override: { pad: 0, bell: 0, amb: ZERO_AMB, events: ev({ chime: 0.12 }) } },
  { name: 'ev-bell', override: { pad: 0, bell: 1, amb: ZERO_AMB, events: ZERO_EV } },
  { name: 'ev-drum', override: { pad: 0, bell: 0, amb: ZERO_AMB, events: ev({ drum: 0.06 }) } },
  { name: 'ev-wood', override: { pad: 0, bell: 0, amb: ZERO_AMB, events: ev({ wood: 0.06 }) } },
  { name: 'ev-bird', override: { pad: 0, bell: 0, amb: amb({ birds: 0.52 }), events: ZERO_EV } },
  { name: 'ev-thunder', override: { pad: 0, bell: 0, amb: amb({ thunder: 0.55 }), events: ZERO_EV } },
  { name: 'ev-cricket', override: { pad: 0, bell: 0, amb: amb({ insects: 0.12 }), events: ZERO_EV } },
  { name: 'ev-cicada', override: { pad: 0, bell: 0, cicada: true, amb: amb({ insects: 0.12 }), events: ZERO_EV } },
  { name: 'ev-crackle', override: { pad: 0, bell: 0, amb: amb({ fire: 0.12 }), events: ZERO_EV } },
  { name: 'ev-drip', override: { pad: 0, bell: 0, amb: amb({ rain: 0.12 }), events: ZERO_EV } },
];
const BASE = 'chunfen';
// noFade：旁路主淡入淡出（否则开场钟 / 首音会被 0.6–2.4s 的淡入压低，量不到真实峰值）
const OPTS = { secondsPerTerm: 7.0, intro: 0.8, tail: 1.2, rawMix: true, noFade: true };

const browser = await chromium.launch({
  executablePath: CHROME, headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--mute-audio'],
});
const page = await browser.newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(LAB_URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 15000 });

function measure(buf, sr = 48000) {
  const n = (buf.length - 44) / 4;
  // 峰值窗口 [0.12, 7.2]s（覆盖首事件与开场钟）；RMS 窗口 [1.5, 7.0]s（避开开场瞬态）
  const p0 = Math.floor(0.12 * sr), p1 = Math.floor(7.2 * sr);
  const f0 = Math.floor(1.5 * sr), f1 = Math.floor(7.0 * sr);
  let peak = 0, sum = 0, cnt = 0;
  for (let f = 0; f < n; f++) {
    const i = 44 + f * 4;
    const l = buf.readInt16LE(i) / 32768, r = buf.readInt16LE(i + 2) / 32768;
    const a = Math.max(Math.abs(l), Math.abs(r));
    if (f >= p0 && f < p1) { if (a > peak) peak = a; }
    if (f >= f0 && f < f1) { sum += l * l + r * r; cnt += 2; }
  }
  const rms = Math.sqrt(sum / Math.max(1, cnt));
  const db = (v) => +(20 * Math.log10(Math.max(v, 1e-9))).toFixed(2);
  return { peak, peakDb: db(peak), rms, rmsDb: db(rms) };
}

const rows = [];
for (const stem of STEMS) {
  const r = await page.evaluate(([id, opts]) => window.__lab.render([id], opts), [BASE, { ...OPTS, override: stem.override }]);
  const buf = Buffer.from(r.base64, 'base64');
  if (!process.argv.includes('--no-wav')) fs.writeFileSync(path.join(STEM_OUT, stem.name + '.wav'), buf);
  const m = measure(buf);
  rows.push({ stem: stem.name, ...m });
  console.log(`${stem.name.padEnd(12)} peak ${m.peakDb.toFixed(1).padStart(7)} dBFS   rms ${m.rmsDb.toFixed(1).padStart(7)} dBFS   raw peak ${m.peak.toFixed(4)}  rms ${m.rms.toFixed(4)}`);
}
fs.writeFileSync(path.join(STEM_OUT, 'stems.json'), JSON.stringify({ note: 'rawMix=true, noFade=true, bell=0 (except ev-bell), one term (chunfen) 9.0s; peak window 0.12-7.2s, rms window 1.5-7.0s', rows }, null, 2));
if (errors.length) console.error('page errors:', errors);
await browser.close();
process.exit(errors.length ? 1 : 0);
