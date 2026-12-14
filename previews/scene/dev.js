// SHANSUI scene dev harness (bundled with esbuild → dev.bundle.js)
//   ?term=daxue            single term, capture mode (deterministic frame, static layers + particles)
//   ?term=daxue&live=1     live animation loop (for FPS / interaction checks)
//   ?term=daxue&mode=still renderStill(1600×1000) path → stretched to viewport
//   ?mode=sheet            contact sheet of all 24 terms via renderStill
//   ?mode=sheet&live=1     contact sheet via createLandscape(capture)
import { createLandscape, renderStill, getSceneMeta } from '../../src/scene.js';

const q = new URLSearchParams(location.search);
const mode = q.get('mode') || 'single';
const term = q.get('term') || 'daxue';
const stage = document.getElementById('stage');
const errBox = document.getElementById('err');
const hint = document.getElementById('hint');
if (q.get('hint') !== '1') hint.style.display = 'none'; // clean captures by default

const TERMS = [
  'lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu',
  'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu',
  'liqiu', 'chushu', 'bailu', 'qiufen', 'hanlu', 'shuangjiang',
  'lidong', 'xiaoxue', 'daxue', 'dongzhi', 'xiaohan', 'dahan',
];
const NAMES = {
  lichun: '立春', yushui: '雨水', jingzhe: '惊蛰', chunfen: '春分', qingming: '清明', guyu: '谷雨',
  lixia: '立夏', xiaoman: '小满', mangzhong: '芒种', xiazhi: '夏至', xiaoshu: '小暑', dashu: '大暑',
  liqiu: '立秋', chushu: '处暑', bailu: '白露', qiufen: '秋分', hanlu: '寒露', shuangjiang: '霜降',
  lidong: '立冬', xiaoxue: '小雪', daxue: '大雪', dongzhi: '冬至', xiaohan: '小寒', dahan: '大寒',
};

const errors = [];
window.__sceneErrors = errors;
function fail(msg) {
  errors.push(String(msg));
  errBox.style.display = 'block';
  errBox.textContent = errors.join('\n');
  console.error(msg);
}
window.addEventListener('error', (e) => fail('error: ' + (e.message || e.error)));
window.addEventListener('unhandledrejection', (e) => fail('rejection: ' + (e.reason && e.reason.message ? e.reason.message : e.reason)));

const errors2 = [];
const origErr = console.error;
console.error = (...a) => { errors2.push(a.map(String).join(' ')); fail(a.map(String).join(' ')); origErr.apply(console, a); };

window.__terms = TERMS;
window.__meta = {};
for (const id of TERMS) window.__meta[id] = getSceneMeta(id);
window.__timings = {};

function single() {
  const capture = q.get('live') !== '1';
  const canvas = document.createElement('canvas');
  stage.appendChild(canvas);
  const t0 = performance.now();
  let built = 0;
  const ls = createLandscape(canvas, {
    capture,
    reducedMotion: q.get('rm') === '1',
    seed: Number(q.get('seed') || 2026),
    onReady: () => { built = performance.now() - t0; window.__timings.ready = Math.round(built); },
    onFirstFrame: () => { window.__timings.firstFrame = Math.round(performance.now() - t0); },
  });
  ls.setTerm(term, { instant: true });
  window.__scene = ls;
  window.__timings.afterSetTerm = Math.round(performance.now() - t0);
  if (!capture) {
    ls.start();
    window.__bench = (ms = 2200) => new Promise((resolve) => {
      const samples = [];
      let last = performance.now();
      const end = last + ms;
      function tick(ts) {
        const now = performance.now();
        samples.push(now - last);
        last = now;
        if (now < end) requestAnimationFrame(tick);
        else {
          samples.shift();
          samples.sort((a, b) => a - b);
          const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
          const p95 = samples[Math.floor(samples.length * 0.95)];
          resolve({ frames: samples.length, avgMs: +avg.toFixed(2), p95Ms: +p95.toFixed(2), fps: +(1000 / avg).toFixed(1), dpr: window.devicePixelRatio, w: canvas.width, h: canvas.height, budget: 1000 * ms / samples.length });
        }
      }
      requestAnimationFrame(tick);
    });
  }
  window.__tapTest = (nx, ny) => {
    const r = canvas.getBoundingClientRect();
    return ls.tap(nx * r.width, ny * r.height);
  };
  if (q.get('tap')) {
    const [nx, ny] = q.get('tap').split(',').map(Number);
    setTimeout(() => { window.__tapResult = window.__tapTest(nx, ny); }, 200);
    setTimeout(() => { if (q.get('eval')) { try { eval(q.get('eval')); } catch (e) { fail(e); } } }, 900);
  }
  hint.textContent = `${term} · ${capture ? 'capture' : 'live'} · ${window.__meta[term] ? window.__meta[term].bg : '?'} · DPR ${window.devicePixelRatio}`;
}

function still() {
  const W = 1600, H = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.style.width = '100vw'; canvas.style.height = '100vh';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const t0 = performance.now();
  renderStill(ctx, W, H, term, { seed: Number(q.get('seed') || 2026) });
  window.__timings.still = Math.round(performance.now() - t0);
  hint.textContent = `still ${term} · 1600×1000 · ${window.__timings.still}ms`;
}

function sheet(useLive) {
  document.body.classList.add('sheet');
  for (const id of TERMS) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const canvas = document.createElement('canvas');
    if (useLive) {
      canvas.width = 480; canvas.height = 300;
      cell.appendChild(canvas);
      const b = document.createElement('b'); b.textContent = `${NAMES[id]} · ${id}`; cell.appendChild(b);
      stage.appendChild(cell);
      const ls = createLandscape(canvas, { capture: true, seed: 2026 });
      ls.setTerm(id, { instant: true });
    } else {
      canvas.width = 480; canvas.height = 300;
      cell.appendChild(canvas);
      const b = document.createElement('b'); b.textContent = `${NAMES[id]} · ${id}`; cell.appendChild(b);
      stage.appendChild(cell);
      const ctx = canvas.getContext('2d');
      const t0 = performance.now();
      renderStill(ctx, 480, 300, id, { seed: 2026 });
      window.__timings[id] = Math.round(performance.now() - t0);
    }
  }
  window.__sheetDone = true;
}

if (mode === 'sheet') sheet(q.get('live') === '1');
else if (mode === 'still') still();
else single();
