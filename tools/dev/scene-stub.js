// DEV-ONLY stub of src/scene.js — lets the app shell be tested before the
// real landscape engine lands. Never used when src/scene.js exists.

import { TERMS, SEASONS } from '../../src/terms.js';

const LIGHT = new Set(['chunfen', 'guyu', 'xiaoman', 'xiazhi']);
const SKY = {
  spring: { dark: ['#101a18', '#2e4239', '#8a8064'], light: ['#e8dfcc', '#d8c8a9', '#e6b48c'] },
  summer: { dark: ['#08161a', '#163c40', '#426a63'], light: ['#dfe8dc', '#c9d9c2', '#e8d59a'] },
  autumn: { dark: ['#191410', '#4a3424', '#b5733f'], light: ['#f0e3cd', '#e4c9a2', '#e0a671'] },
  winter: { dark: ['#070d12', '#1e2e3a', '#5d6f7d'], light: ['#e9ebea', '#d5dada', '#e8c9b0'] },
};
const R = { mountain: '#15201d', far: '#3b4a44', deep: '#0a1110' };

function termOf(id) {
  return TERMS.find((t) => t.id === id) || TERMS[20];
}

export function getSceneMeta(id) {
  const term = termOf(id);
  const season = SEASONS[term.season] || SEASONS.spring;
  const night = !LIGHT.has(term.id);
  return { bg: night ? 'dark' : 'light', accent: season.color };
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridge(ctx, W, H, base, amp, color, seed, alpha = 1) {
  const r = rng(seed);
  const pts = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    pts.push([(i / n) * W, base - amp * (0.35 + 0.65 * r()) * (0.6 + 0.4 * Math.sin((i / n) * Math.PI))]);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - amp * 0.18, x1, y1);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paint(ctx, W, H, id, time = 0) {
  const term = termOf(id);
  const season = SEASONS[term.season] || SEASONS.spring;
  const night = LIGHT.has(id) === false;
  const pal = SKY[term.season][night ? 'dark' : 'light'];
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.68);
  g.addColorStop(0, pal[0]);
  g.addColorStop(0.58, pal[1]);
  g.addColorStop(1, pal[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // sun / moon
  const sx = W * 0.63;
  const sy = H * 0.24;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.3);
  sg.addColorStop(0, night ? 'rgba(238,231,210,.5)' : 'rgba(255,244,210,.8)');
  sg.addColorStop(0.18, night ? 'rgba(238,231,210,.22)' : 'rgba(255,236,190,.4)');
  sg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H * 0.7);
  ctx.beginPath();
  ctx.arc(sx, sy, night ? H * 0.036 : H * 0.045, 0, Math.PI * 2);
  ctx.fillStyle = night ? '#efe9d8' : '#fff3d2';
  ctx.fill();

  // far / mid ridges
  const horizon = H * 0.61;
  ridge(ctx, W, H, horizon - H * 0.02, H * 0.24, night ? '#2c3d3a' : '#9a9a88', 11 + term.name.length, 0.72);
  ridge(ctx, W, H, horizon + H * 0.01, H * 0.34, night ? '#182622' : '#6e7568', 29, 0.96);
  // main peak
  ridge(ctx, W, H, horizon + H * 0.06, H * 0.44, night ? '#0d1715' : '#4d5a50', 41, 1);

  // water
  const wg = ctx.createLinearGradient(0, horizon, 0, H);
  wg.addColorStop(0, night ? '#142321' : '#cfc7b2');
  wg.addColorStop(0.5, night ? '#0a1312' : '#b9b6a5');
  wg.addColorStop(1, night ? '#060b0a' : '#8e9488');
  ctx.fillStyle = wg;
  ctx.fillRect(0, horizon, W, H - horizon);

  // reflection hint
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = night ? '#e9e2cf' : '#fff4d6';
  for (let i = 0; i < 16; i++) {
    const y = horizon + 8 + i * ((H - horizon) / 18);
    const rw = W * (0.035 + 0.02 * Math.sin(i * 1.7 + time * 0.6));
    ctx.fillRect(W * 0.63 - rw / 2 + Math.sin(i * 0.8 + time * 0.4) * 8, y, rw, 1.6);
  }
  ctx.restore();

  // island + pavilion + tree (center-right)
  const ix = W * 0.685;
  const iy = horizon + H * 0.085;
  ctx.fillStyle = night ? '#0b1312' : '#3d473f';
  ctx.beginPath();
  ctx.ellipse(ix, iy, W * 0.075, H * 0.024, 0, 0, Math.PI * 2);
  ctx.fill();
  // tree trunk
  ctx.strokeStyle = night ? '#080e0d' : '#2d342e';
  ctx.lineWidth = Math.max(2, W * 0.0035);
  ctx.beginPath();
  ctx.moveTo(ix - W * 0.028, iy - 6);
  ctx.quadraticCurveTo(ix - W * 0.036, iy - H * 0.1, ix - W * 0.018, iy - H * 0.17);
  ctx.stroke();
  // canopy blobs
  const cr = rng(77);
  for (let i = 0; i < 9; i++) {
    const a = cr() * Math.PI * 2;
    const rr = H * (0.028 + cr() * 0.032);
    ctx.beginPath();
    ctx.arc(ix - W * 0.018 + Math.cos(a) * W * 0.035, iy - H * 0.18 + Math.sin(a) * H * 0.045, rr, 0, Math.PI * 2);
    ctx.fillStyle = night ? 'rgba(18,32,28,.94)' : 'rgba(61,80,63,.92)';
    ctx.fill();
  }
  // pavilion roof
  const px = ix + W * 0.02;
  const py = iy - H * 0.015;
  ctx.fillStyle = night ? '#0a1211' : '#333d36';
  ctx.beginPath();
  ctx.moveTo(px - W * 0.026, py - H * 0.03);
  ctx.quadraticCurveTo(px, py - H * 0.062, px + W * 0.026, py - H * 0.03);
  ctx.quadraticCurveTo(px + W * 0.016, py - H * 0.034, px, py - H * 0.04);
  ctx.quadraticCurveTo(px - W * 0.016, py - H * 0.034, px - W * 0.026, py - H * 0.03);
  ctx.fill();
  ctx.fillRect(px - W * 0.013, py - H * 0.03, W * 0.0022, H * 0.03);
  ctx.fillRect(px + W * 0.011, py - H * 0.03, W * 0.0022, H * 0.03);
  // warm lantern
  ctx.save();
  const flick = 0.78 + 0.22 * Math.sin(time * 2.3);
  const lg = ctx.createRadialGradient(px, py - H * 0.03, 0, px, py - H * 0.03, H * 0.07);
  lg.addColorStop(0, `rgba(255,196,120,${0.75 * flick})`);
  lg.addColorStop(0.35, `rgba(255,170,90,${0.28 * flick})`);
  lg.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(px - H * 0.08, py - H * 0.11, H * 0.16, H * 0.16);
  ctx.fillStyle = '#ffd08c';
  ctx.beginPath();
  ctx.arc(px, py - H * 0.036, Math.max(2, H * 0.007), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // boat
  const bx = W * (0.39 + 0.008 * Math.sin(time * 0.5));
  const by = H * 0.825;
  ctx.save();
  ctx.translate(bx, by + Math.sin(time * 1.1) * 2.5);
  ctx.rotate(Math.sin(time * 0.8) * 0.025);
  ctx.fillStyle = night ? '#090f0e' : '#2c342e';
  ctx.beginPath();
  ctx.moveTo(-W * 0.026, 0);
  ctx.quadraticCurveTo(0, H * 0.022, W * 0.028, -H * 0.004);
  ctx.quadraticCurveTo(0, H * 0.008, -W * 0.026, 0);
  ctx.fill();
  ctx.strokeStyle = night ? '#090f0e' : '#2c342e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.004, -H * 0.004);
  ctx.lineTo(W * 0.008, -H * 0.052);
  ctx.stroke();
  ctx.restore();

  // weather particles
  const r = rng(101 + term.name.charCodeAt(0));
  const count = H > 800 ? 130 : 80;
  if (term.season === 'winter' || ['yushui', 'jingzhe', 'qingming', 'guyu', 'mangzhong', 'dashu'].includes(id)) {
    const snow = term.season === 'winter';
    for (let i = 0; i < count; i++) {
      const x = (r() * W + time * (snow ? 8 : 6) * (0.3 + r())) % W;
      const y = (r() * H + time * (snow ? 22 : 160) * (0.4 + r())) % H;
      ctx.globalAlpha = (snow ? 0.32 : 0.2) + r() * 0.42;
      ctx.fillStyle = snow ? '#f2eee4' : 'rgba(220,230,224,.9)';
      if (snow) {
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + r() * 1.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, 1, 8 + r() * 13);
      }
    }
    ctx.globalAlpha = 1;
  }
  // subtle vignette / paper grain
  const vg = ctx.createRadialGradient(W * 0.52, H * 0.46, H * 0.2, W * 0.52, H * 0.46, H * 1.1);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, night ? 'rgba(0,0,0,.42)' : 'rgba(70,55,35,.22)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
}

export function renderStill(ctx, W, H, id, opts = {}) {
  paint(ctx, W, H, id, 0);
}

export function createLandscape(canvas, opts = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = 1;
  let cur = 'daxue';
  let running = false;
  let raf = 0;
  let t0 = 0;
  let time = 0;
  let announced = false;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function draw() {
    if (!w || !h) return;
    paint(ctx, w, h, cur, time);
  }
  function frame(now) {
    if (!running) return;
    time = (now - t0) / 1000;
    draw();
    if (!announced) {
      announced = true;
      try { (opts.onFirstFrame || opts.onReady || (() => {}))(); } catch (e) { /* ignore */ }
    }
    raf = requestAnimationFrame(frame);
  }
  const onResize = () => resize();
  window.addEventListener('resize', onResize);

  resize();
  draw();
  return {
    setTerm(id, { instant = false } = {}) {
      cur = id;
      if (instant || !running) { time = 0; draw(); }
    },
    tap(x, y) {
      if (y > h * 0.66) return 'water';
      if (x > w * 0.56 && x < w * 0.8 && y > h * 0.42) return 'tree';
      return 'other';
    },
    ripple() {},
    pointerMove() {},
    start() {
      if (running) return;
      running = true;
      t0 = performance.now() - time * 1000;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    resize,
    getCurrentTerm() { return cur; },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    },
  };
}
