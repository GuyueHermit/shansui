// 山岁 · 离线渲染批量脚本
// 用 Playwright 无头 Chrome 打开 previews/audio/lab.html，在页面内调用 soundscape.renderTimeline()
// （OfflineAudioContext + 与实时完全相同的合成/混音/事件引擎），把 WAV 存到 previews/audio/。
//
// 用法：
//   node tools/audio-render.mjs                 # 渲染全部（demo + 4 季 + highlights + film）
//   node tools/audio-render.mjs --only=demo     # 只渲染 demo（逗号分隔：demo,spring,summer,autumn,winter,highlights,film）
//   node tools/audio-render.mjs --only=demo,spring
//
// 依赖：shansui/node_modules（esbuild / playwright-core），本机 Chrome。
// 前置：previews/audio/lab.js 已由 tools/audio-lab.src.js 打包（见 audio-build 说明 / BRIEF）。
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'previews', 'audio');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LAB_URL = pathToFileURL(path.join(OUT, 'lab.html')).href;

const args = process.argv.slice(2);
const onlyArg = (args.find((a) => a.startsWith('--only=')) || '').slice(7);
const only = onlyArg ? new Set(onlyArg.split(',').map((s) => s.trim()).filter(Boolean)) : null;

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    '--autoplay-policy=no-user-gesture-required',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--hide-scrollbars',
    '--mute-audio',
  ],
});
const page = await browser.newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

await page.goto(LAB_URL, { waitUntil: 'load' });
await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 15000 });
const terms = await page.evaluate(() => window.__lab.TERMS);
const bySeason = (s) => terms.filter((t) => t.season === s).map((t) => t.id);
const ids = terms.map((t) => t.id);
const seasons = { spring: bySeason('spring'), summer: bySeason('summer'), autumn: bySeason('autumn'), winter: bySeason('winter') };
const highlights = ['lichun', 'jingzhe', 'qingming', 'lixia', 'mangzhong', 'xiazhi', 'dashu', 'liqiu', 'bailu', 'qiufen', 'daxue', 'dongzhi'].filter((id) => ids.includes(id));

const jobs = [
  { key: 'demo', file: 'sanshui-demo.wav', ids, opts: { secondsPerTerm: 2.2, intro: 1.5, tail: 3.0, sampleRate: 48000 } },
  { key: 'spring', file: 'shansui-spring.wav', ids: seasons.spring, opts: { secondsPerTerm: 3.4, intro: 1.2, tail: 3.0 } },
  { key: 'summer', file: 'shansui-summer.wav', ids: seasons.summer, opts: { secondsPerTerm: 3.4, intro: 1.2, tail: 3.0 } },
  { key: 'autumn', file: 'shansui-autumn.wav', ids: seasons.autumn, opts: { secondsPerTerm: 3.4, intro: 1.2, tail: 3.0 } },
  { key: 'winter', file: 'shansui-winter.wav', ids: seasons.winter, opts: { secondsPerTerm: 3.4, intro: 1.2, tail: 3.0 } },
  { key: 'highlights', file: 'sanshui-highlights.wav', ids: highlights, opts: { secondsPerTerm: 3.8, intro: 1.5, tail: 3.0 } },
  // 与 tools/film-audio.mjs 的默认参数一致（24 候 × 3.2 s，intro 4.6，tail 3.2 → 84.6 s）：影片配乐参考渲染
  { key: 'film', file: 'sanshui-film84.wav', ids, opts: { secondsPerTerm: 3.2, intro: 4.6, tail: 3.2, sampleRate: 48000 } },
].filter((j) => !only || only.has(j.key));

function wavStats(buf) {
  // 16-bit stereo WAV: 44 字节头 + 交织 PCM
  let peak = 0, sum = 0, n = 0, clip = 0;
  for (let i = 44; i + 3 < buf.length; i += 4) {
    const l = buf.readInt16LE(i) / 32768;
    const r = buf.readInt16LE(i + 2) / 32768;
    for (const v of [l, r]) {
      const a = Math.abs(v);
      if (a > peak) peak = a;
      if (a >= 0.9999) clip++;
      sum += v * v; n++;
    }
  }
  return { peak, rms: Math.sqrt(sum / n), clip, seconds: n / 2 / 48000 };
}

console.log(`[audio-render] lab=${LAB_URL}`);
console.log(`[audio-render] jobs: ${jobs.map((j) => j.key).join(', ')}`);
// 与既有 render-meta.json 合并：--only 只重渲部分任务时，其它任务的记录保留。
const META_PATH = path.join(OUT, 'render-meta.json');
let prevJobs = [];
try {
  const prev = JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
  if (prev && Array.isArray(prev.jobs)) prevJobs = prev.jobs;
} catch (e) { /* 首次运行无旧 meta */ }
const meta = [];
const upsert = (row) => {
  const i = prevJobs.findIndex((r) => r.key === row.key);
  if (i >= 0) prevJobs[i] = row;
  else prevJobs.push(row);
};
for (const job of jobs) {
  const t0 = Date.now();
  try {
    const r = await page.evaluate(([idList, opts]) => window.__lab.render(idList, opts), [job.ids, job.opts]);
    const buf = Buffer.from(r.base64, 'base64');
    const outPath = path.join(OUT, job.file);
    fs.writeFileSync(outPath, buf);
    const st = wavStats(buf);
    const sec = st.seconds ? (job.opts.secondsPerTerm * job.ids.length + job.opts.intro + job.opts.tail) : 0;
    const row = {
      key: job.key, file: job.file, bytes: buf.length, terms: job.ids.length,
      ids: job.ids, opts: job.opts,
      expectedSeconds: job.opts.intro + job.opts.secondsPerTerm * job.ids.length + job.opts.tail,
      seconds: +st.seconds.toFixed(2),
      peak: +st.peak.toFixed(4), peakDb: +(20 * Math.log10(Math.max(st.peak, 1e-9))).toFixed(2),
      rms: +st.rms.toFixed(4), rmsDb: +(20 * Math.log10(Math.max(st.rms, 1e-9))).toFixed(2),
      clip: st.clip, renderMs: r.ms, wallMs: Date.now() - t0,
    };
    meta.push(row);
    upsert(row);
    console.log(`  ${job.file.padEnd(24)} ${row.seconds}s  peak ${row.peakDb} dBFS  rms ${row.rmsDb} dBFS  clip ${row.clip}  ${(buf.length / 1048576).toFixed(2)} MB  render ${r.ms} ms`);
  } catch (e) {
    console.error(`  FAIL ${job.key}: ${e.message}`);
    errors.push(`render ${job.key}: ${e.message}`);
  }
}
fs.writeFileSync(META_PATH, JSON.stringify({ generatedAt: new Date().toISOString(), jobs: prevJobs, errors }, null, 2));
if (errors.length) {
  console.error('[audio-render] page errors:');
  for (const e of errors) console.error('   ', e);
}
await browser.close();
process.exit(errors.length ? 1 : 0);
