// Render every solar term via previews/scene/dev.html?term=<id> in capture mode (clean, no chrome)
// using the same headless Chrome + CDP pipeline styles as tools/shot.mjs.
//   node tools/scene-render-all.mjs [--w=1440 --h=900 --dpr=1] [--only=daxue,chunfen] [--out=previews/scene/all] [--sheet]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] === undefined ? '1' : m[2]] : [a, '1'];
}));
const W = Number(args.w || 1440), H = Number(args.h || 900), DPR = Number(args.dpr || 1);
const OUT = resolve(ROOT, args.out || 'previews/scene/all');
const DELAY = Number(args.delay || 900);
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TERMS = ['lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu', 'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu', 'liqiu', 'chushu', 'bailu', 'qiufen', 'hanlu', 'shuangjiang', 'lidong', 'xiaoxue', 'daxue', 'dongzhi', 'xiaohan', 'dahan'];
const only = args.only ? args.only.split(',') : null;
const list = only ? TERMS.filter((t) => only.includes(t) || only.includes(String(TERMS.indexOf(t) + 1))) : TERMS;
const NAMES = { lichun: '立春', yushui: '雨水', jingzhe: '惊蛰', chunfen: '春分', qingming: '清明', guyu: '谷雨', lixia: '立夏', xiaoman: '小满', mangzhong: '芒种', xiazhi: '夏至', xiaoshu: '小暑', dashu: '大暑', liqiu: '立秋', chushu: '处暑', bailu: '白露', qiufen: '秋分', hanlu: '寒露', shuangjiang: '霜降', lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至', xiaohan: '小寒', dahan: '大寒' };

mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.logs = []; this.errors = []; this.ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id) { const p = this.pending.get(m.id); if (p) { this.pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } } else if (m.method === 'Runtime.consoleAPICalled') { const t = m.params.args.map((a) => a.value !== undefined ? a.value : a.description || '').join(' '); this.logs.push(t); if (m.params.type === 'error') this.errors.push(t); } else if (m.method === 'Runtime.exceptionThrown') { this.errors.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || '')); } }); }
  send(method, params = {}) { const id = ++this.id; return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); }); }
}

async function launch() {
  const port = 9333 + Math.floor(Math.random() * 400);
  const profile = resolve(ROOT, 'previews/scene/.chrome-profile');
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', `--user-data-dir=${profile}`, '--window-size=1600,1100', 'about:blank'], { stdio: 'ignore' });
  let info = null;
  for (let i = 0; i < 80; i++) {
    try { info = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(150); }
  }
  if (!info) throw new Error('chrome did not start');
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const tab = tabs.find((t) => t.type === 'page');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const cdp = new CDP(ws);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
  return { proc, cdp, port };
}

function shot(cdp, outPath) {
  return new Promise((resolve, reject) => {
    const id = ++cdp.id;
    cdp.pending.set(id, { resolve, reject });
    cdp.ws.send(JSON.stringify({ id, method: 'Page.captureScreenshot', params: { format: 'png', fromSurface: true, captureBeyondViewport: false } }));
  }).then((res) => { writeFileSync(outPath, Buffer.from(res.data, 'base64')); });
}

const { proc, cdp, port } = await launch();
const base = pathToFileURL(resolve(ROOT, 'previews/scene/dev.html')).href;
const results = [];
try {
  for (const id of list) {
    cdp.errors.length = 0;
    const t0 = Date.now();
    await cdp.send('Page.navigate', { url: `${base}?term=${id}&seed=${args.seed || 2026}` });
    await sleep(DELAY);
    const ev = await cdp.send('Runtime.evaluate', { expression: `JSON.stringify({errs: window.__sceneErrors||[], timings: window.__timings||{}, ready: !!(window.__scene)})`, returnByValue: true });
    let st = {}; try { st = JSON.parse(ev.result.value); } catch {}
    const out = resolve(OUT, `${id}.png`);
    await shot(cdp, out);
    results.push({ id, ms: Date.now() - t0, timings: st.timings, errs: (st.errs || []).concat(cdp.errors) });
    console.log(`[${TERMS.indexOf(id) + 1}/24] ${id}  shot ${Date.now() - t0}ms  scene=${JSON.stringify(st.timings)}  errs=${(st.errs || []).concat(cdp.errors).length}`);
  }
} finally {
  try { cdp.ws.close(); } catch {}
  try { proc.kill(); } catch {}
  try { rmSync(resolve(ROOT, 'previews/scene/.chrome-profile'), { recursive: true, force: true }); } catch {}
}
const bad = results.filter((r) => r.errs.length);
writeFileSync(resolve(OUT, 'report.json'), JSON.stringify({ w: W, h: H, dpr: DPR, results }, null, 2));
if (bad.length) { console.error('ERRORS:', JSON.stringify(bad, null, 2)); process.exitCode = 1; } else console.log('all clean ✓ ->', OUT);
void existsSync; void NAMES;
