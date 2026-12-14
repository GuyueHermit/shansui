// 山岁 · 音景实验台（esbuild 打包 → previews/audio/lab.js；浏览器手听 + Playwright 自动化）
// 打包：node_modules\.bin\esbuild tools/audio-lab.src.js --bundle --format=iife --outfile=previews/audio/lab.js
import { TERMS } from '../src/terms.js';
import { createSoundscape, __audioInternals } from '../src/audio.js';

const $ = (id) => (typeof document !== 'undefined' ? document.getElementById(id) : null);
const logEl = () => $('log');
function log(...args) {
  const el = logEl();
  if (el) el.textContent = args.join(' ') + '\n' + el.textContent;
}

function toBase64(buf) {
  const u8 = new Uint8Array(buf);
  const chunk = 0x8000;
  let s = '';
  for (let i = 0; i < u8.length; i += chunk) {
    s += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
  }
  return btoa(s);
}

function downloadWav(name, buf) {
  try {
    const blob = new Blob([buf], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.textContent = '↓ ' + name;
    a.className = 'dl';
    const box = $('downloads');
    if (box) {
      box.prepend(a);
      box.prepend(document.createTextNode(' '));
    }
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  } catch (e) { /* noop */ }
}

let live = null;

const lab = {
  ready: true,
  TERMS: TERMS.map((t) => ({ id: t.id, name: t.name, season: t.season })),
  ids: TERMS.map((t) => t.id),
  profiles: __audioInternals.PROFILES,
  LEVELS: __audioInternals.LEVELS,
  internals: __audioInternals,

  async render(termIds, opts) {
    const t0 = performance.now();
    const wav = await createSoundscape().renderTimeline(termIds, opts || {});
    const ms = Math.round(performance.now() - t0);
    return { ms, bytes: wav.byteLength, base64: toBase64(wav) };
  },

  liveCreate() {
    if (live) {
      try { live.dispose(); } catch (e) { /* noop */ }
    }
    live = createSoundscape();
    return true;
  },
  liveState() {
    return live ? live.getState() : null;
  },
  async liveStart() {
    return live.start();
  },
  async liveStop() {
    return live.stop();
  },
  async liveSetTerm(id, opts) {
    return live.setTerm(id, opts || {});
  },
  async liveTap(kind) {
    return live.tap(kind);
  },
  liveSetMuted(m) {
    return live.setMuted(m);
  },
  liveIsMuted() {
    return live.isMuted();
  },
  liveDispose() {
    return live.dispose();
  },
  async liveRender(ids, opts) {
    return live.renderTimeline(ids, opts || {});
  },
};

if (typeof window !== 'undefined') window.__lab = lab;

// —— 手工实验台 UI（可选；不影响自动化 API） ——
if (typeof document !== 'undefined' && document.readyState !== 'loading') initUI();
else if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', initUI);

function initUI() {
  const status = $('status');
  const setStatus = (s) => { if (status) status.textContent = s; };
  const bind = (id, fn) => {
    const el = $(id);
    if (el) el.addEventListener('click', () => { Promise.resolve(fn()).catch((e) => { log('ERR', e && e.message); setStatus('错误: ' + (e && e.message)); }); });
  };
  const termSel = $('term');
  if (termSel && !termSel.options.length) {
    for (const t of TERMS) {
      const o = document.createElement('option');
      o.value = t.id;
      o.textContent = `${t.name} ${t.id}`;
      termSel.appendChild(o);
    }
    termSel.value = 'daxue';
  }

  let liveOn = false;
  async function ensureLive() {
    if (!live) live = createSoundscape();
    return live;
  }
  bind('btn-live-start', async () => {
    const a = await ensureLive();
    await a.start();
    liveOn = true;
    setStatus('听山中: ' + a.getState().ctxState);
    log('start ok', JSON.stringify(a.getState()));
  });
  bind('btn-live-stop', async () => {
    if (live) await live.stop();
    liveOn = false;
    setStatus('已停');
    log('stop', JSON.stringify(live && live.getState()));
  });
  bind('btn-live-term', async () => {
    if (!live) return;
    const id = termSel ? termSel.value : 'daxue';
    await live.setTerm(id);
    setStatus('换候: ' + id);
    log('setTerm', id);
  });
  bind('btn-live-instant', async () => {
    if (!live) return;
    const id = termSel ? termSel.value : 'daxue';
    await live.setTerm(id, { instant: true });
    log('setTerm instant', id);
  });
  bind('btn-tap-water', async () => { if (live) await live.tap('water'); log('tap water'); });
  bind('btn-tap-tree', async () => { if (live) await live.tap('tree'); log('tap tree'); });
  bind('btn-tap-other', async () => { if (live) await live.tap('other'); log('tap other'); });
  bind('btn-mute', async () => {
    if (!live) return;
    const m = live.setMuted(!live.isMuted());
    setStatus(m ? '静音' : '有声');
    log('muted', m, 'isMuted=', live.isMuted());
  });
  bind('btn-live-dispose', async () => {
    if (live) live.dispose();
    live = null;
    liveOn = false;
    setStatus('已销毁');
    log('dispose');
  });

  bind('btn-render-demo', async () => {
    setStatus('离线渲染 24 候中…');
    const ids = TERMS.map((t) => t.id);
    const r = await lab.render(ids, { secondsPerTerm: 2.2, intro: 1.5, tail: 3.0 });
    const buf = Uint8Array.from(atob(r.base64), (c) => c.charCodeAt(0)).buffer;
    downloadWav('sanshui-demo.wav', buf);
    setStatus(`完成 ${(r.bytes / 1048576).toFixed(1)} MB / ${r.ms} ms`);
    log('render demo', r.ms, 'ms', r.bytes, 'bytes');
  });

  // 独立试听：把 live 实例接到 MediaStreamDestination 不必要；离线渲染即代表同一引擎。
  setStatus('就绪 · 点击「开始听山」需要用户手势');
}
