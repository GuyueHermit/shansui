// 山岁 · SHANSUI — landscape engine public entry
//   createLandscape(canvas, opts) -> controller
//   getSceneMeta(id) -> { bg:'light'|'dark', accent, ink, paper }
//   renderStill(ctx, W, H, id, opts) -> synchronous, deterministic still (poster / save frame)
//
// Static layers (sky, celestial, ridges, mountain, island, pavilion, tree, boat sprite, water
// reflections, grain, veils) come from art.js and are cached per (term, size). This file owns the
// living overlay: boat bobbing, water life, snow / rain / petals / leaves, fireflies, birds,
// smoke, lantern & stove glow, lightning flash, ripples, tap bursts and the term crossfade.

import {
  buildStatic, getTermArt, getTermMeta as artGetTermMeta, listTermIds,
  makeView, cssToDesign, makeRng, clamp, lerp, rgba, mix, mkCanvas,
} from './art.js';

// ── design-space anchors (must match art.js geometry)
const DH = 900;
const HORIZON = 540;
const ISLAND_WL = 721;
const BOAT_X = 600;
const BOAT_Y = 730;
const PAV_X = 1160;
const PAV_BASE = 682;

const DEFAULT_SEED = 2026;
const STILL_TIME = 6.0;
const TAU = Math.PI * 2;

// ────────────────────────────────────────────────────────────── tiny utils
const mod = (a, n) => ((a % n) + n) % n;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const rnd = (a, b) => a + Math.random() * (b - a);
const pickR = (arr) => arr[Math.floor(Math.random() * arr.length) % arr.length];

// ────────────────────────────────────────────────────────────── cached sprites
const glowCache = new Map();
/** soft radial glow sprite (64×64), tinted; drawn scaled in design coords */
function glowSprite(color) {
  let c = glowCache.get(color);
  if (c) return c;
  c = mkCanvas(64, 64);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, rgba(color, 1));
  g.addColorStop(0.28, rgba(color, 0.72));
  g.addColorStop(0.55, rgba(color, 0.3));
  g.addColorStop(0.8, rgba(color, 0.08));
  g.addColorStop(1, rgba(color, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  glowCache.set(color, c);
  return c;
}
let _snowSprite = null;
function snowSprite() {
  if (_snowSprite) return _snowSprite;
  const c = mkCanvas(48, 48);
  const x = c.getContext('2d');
  const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,255,255,0.96)');
  g.addColorStop(0.5, 'rgba(255,252,246,0.52)');
  g.addColorStop(0.8, 'rgba(255,250,240,0.12)');
  g.addColorStop(1, 'rgba(255,250,240,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 48, 48);
  _snowSprite = c;
  return c;
}

// ────────────────────────────────────────────────────────────── static cache
const staticCache = new Map();
const _termIds = listTermIds();
function resolveBuild(Wd, Hd, maxSide) {
  const long = Math.max(Wd, Hd);
  if (long <= maxSide) return [Math.round(Wd), Math.round(Hd)];
  const k = maxSide / long;
  return [Math.max(2, Math.round(Wd * k)), Math.max(2, Math.round(Hd * k))];
}
function ensureStatic(id, Wd, Hd, seed, maxSide, cache = true) {
  const [bw, bh] = resolveBuild(Wd, Hd, maxSide);
  const key = `${id}|${bw}x${bh}|${seed}`;
  let st = staticCache.get(key);
  if (st) {
    staticCache.delete(key);
    staticCache.set(key, st);
    return st;
  }
  st = buildStatic(bw, bh, id, { seed });
  st.cacheKey = key;
  st.buildW = bw;
  st.buildH = bh;
  if (cache) {
    staticCache.set(key, st);
    const lim = Wd * Hd > 2.6e6 ? 3 : 5;
    while (staticCache.size > lim) staticCache.delete(staticCache.keys().next().value);
  }
  return st;
}

// ────────────────────────────────────────────────────────────── particle geometry helpers
function drawPetal(ctx, size, color, kind) {
  const s = size;
  if (kind === 'blossom') {
    ctx.fillStyle = color;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62, s * 0.62, s * 0.38, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = rgba('#fff6f2', 0.5);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.24, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba('#e8b040', 0.9);
    ctx.beginPath(); ctx.arc(0, 0, s * 0.12, 0, TAU); ctx.fill();
    return;
  }
  if (kind === 'maple') {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 5;
      const a2 = a + TAU / 10;
      ctx.lineTo(Math.cos(a) * s * 1.18, Math.sin(a) * s * 1.18);
      ctx.lineTo(Math.cos(a2) * s * 0.5, Math.sin(a2) * s * 0.5);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(mix(color, '#3a1c12', 0.55), 0.85);
    ctx.lineWidth = Math.max(0.8, s * 0.14);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.12, s * 0.95); ctx.stroke();
    ctx.fillStyle = rgba('#ffe9b0', 0.24);
    ctx.beginPath(); ctx.ellipse(-s * 0.18, -s * 0.24, s * 0.34, s * 0.2, -0.5, 0, TAU); ctx.fill();
    return;
  }
  if (kind === 'ginkgo') {
    // fan-shaped golden ginkgo leaf — the single falling leaf of 立秋
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.98);
    ctx.quadraticCurveTo(-s * 0.26, s * 0.38, -s * 1.16, -s * 0.02);
    ctx.quadraticCurveTo(-s * 1.24, -s * 0.78, -s * 0.46, -s * 1.0);
    ctx.quadraticCurveTo(-s * 0.12, -s * 0.66, 0, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.12, -s * 0.66, s * 0.46, -s * 1.0);
    ctx.quadraticCurveTo(s * 1.24, -s * 0.78, s * 1.16, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.26, s * 0.38, 0, s * 0.98);
    ctx.closePath();
    ctx.fill();
    // veins fanning from the stem
    ctx.strokeStyle = rgba(mix(color, '#7a4a1a', 0.52), 0.7);
    ctx.lineWidth = Math.max(0.7, s * 0.085);
    ctx.beginPath(); ctx.moveTo(0, s * 0.98); ctx.lineTo(0, -s * 0.12); ctx.stroke();
    for (const k of [-0.68, -0.36, 0.36, 0.68]) {
      ctx.beginPath(); ctx.moveTo(0, -s * 0.06); ctx.lineTo(k * s * 1.06, -s * 0.82); ctx.stroke();
    }
    ctx.fillStyle = rgba('#fff2bc', 0.32);
    ctx.beginPath(); ctx.ellipse(-s * 0.36, -s * 0.46, s * 0.38, s * 0.22, -0.55, 0, TAU); ctx.fill();
    return;
  }
  if (kind === 'leaf') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-s * 1.15, 0);
    ctx.quadraticCurveTo(-s * 0.15, -s * 0.78, s * 1.2, 0);
    ctx.quadraticCurveTo(-s * 0.15, s * 0.78, -s * 1.15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(mix(color, '#3a2814', 0.6), 0.7);
    ctx.lineWidth = Math.max(0.7, s * 0.1);
    ctx.beginPath(); ctx.moveTo(-s * 0.95, 0); ctx.lineTo(s * 1.0, 0); ctx.stroke();
    ctx.strokeStyle = rgba('#fff1c0', 0.34);
    ctx.lineWidth = Math.max(0.6, s * 0.08);
    ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 0.1); ctx.quadraticCurveTo(0, -s * 0.42, s * 0.7, -s * 0.12); ctx.stroke();
    return;
  }
  // simple petal
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.58, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = rgba('#ffffff', 0.34);
  ctx.beginPath(); ctx.ellipse(-s * 0.28, -s * 0.18, s * 0.52, s * 0.26, -0.35, 0, TAU); ctx.fill();
  ctx.fillStyle = rgba(mix(color, '#7a2a2a', 0.5), 0.5);
  ctx.beginPath(); ctx.ellipse(s * 0.55, s * 0.05, s * 0.22, s * 0.32, 0.2, 0, TAU); ctx.fill();
}
/** draw a fluttering petal / leaf at design coords with rotation + tumble */
function drawFlutter(ctx, x, y, rot, size, color, kind, alpha, flip = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(0.42 + 0.58 * flip, 1);
  ctx.globalAlpha *= alpha;
  drawPetal(ctx, size, color, kind);
  ctx.restore();
}
/** tiny distant bird "v" (or 3-stroke silhouette) */
function drawBirdV(ctx, x, y, s, flap, color, alpha, lw = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.lineWidth = lw || Math.max(1, s * 0.22);
  ctx.lineCap = 'round';
  const wy = flap * s * 0.46;
  ctx.beginPath();
  ctx.moveTo(x - s, y - wy * 0.5);
  ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.5 - wy * 0.55, x, y);
  ctx.quadraticCurveTo(x + s * 0.42, y - s * 0.5 - wy * 0.55, x + s, y - wy * 0.5);
  ctx.stroke();
  ctx.restore();
}
function drawGoose(ctx, x, y, s, flap, color, alpha, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.2, s * 0.19);
  const wy = flap * s * 0.5;
  ctx.beginPath();
  ctx.moveTo(-s * 1.2, -wy * 0.4);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.52 - wy * 0.6, 0, 0);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.52 - wy * 0.6, s * 1.2, -wy * 0.4);
  ctx.stroke();
  // neck + body hint
  ctx.beginPath(); ctx.ellipse(0, s * 0.06, s * 0.42, s * 0.17, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = Math.max(1, s * 0.15);
  ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.02); ctx.lineTo(-s * 0.95, s * 0.12); ctx.stroke();
  ctx.restore();
}
function drawSwallow(ctx, x, y, s, rot, flap, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const wy = flap * s * 0.6;
  // body + head
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.36, s * 0.13, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.32, -s * 0.02, s * 0.115, 0, TAU); ctx.fill();
  // forked tail
  ctx.lineWidth = s * 0.085;
  ctx.beginPath(); ctx.moveTo(-s * 0.26, 0); ctx.lineTo(-s * 0.82, -s * 0.26 - flap * s * 0.05); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.26, 0); ctx.lineTo(-s * 0.82, s * 0.24 - flap * s * 0.05); ctx.stroke();
  // near wing (swept back)
  ctx.beginPath();
  ctx.moveTo(s * 0.12, -s * 0.04);
  ctx.quadraticCurveTo(-s * 0.1, -s * 0.58 - wy, -s * 0.62, -s * 0.95 - wy * 1.25);
  ctx.quadraticCurveTo(-s * 0.38, -s * 0.4 - wy * 0.45, -s * 0.1, s * 0.02);
  ctx.closePath(); ctx.fill();
  // far wing
  ctx.beginPath();
  ctx.moveTo(s * 0.08, s * 0.02);
  ctx.quadraticCurveTo(-s * 0.08, s * 0.46 - wy * 0.55, -s * 0.5, s * 0.8 - wy * 0.85);
  ctx.quadraticCurveTo(-s * 0.32, s * 0.32 - wy * 0.3, -s * 0.08, s * 0.07);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawEgret(ctx, x, y, s, flap, rot, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const wy = flap * s * 0.5;
  // legs trailing
  ctx.lineWidth = Math.max(1, s * 0.045);
  ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.08); ctx.lineTo(-s * 1.15, s * 0.2 + wy * 0.06); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.12); ctx.lineTo(-s * 1.08, s * 0.34 + wy * 0.06); ctx.stroke();
  // body
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.52, s * 0.2, 0, 0, TAU); ctx.fill();
  // neck + head + beak
  ctx.lineWidth = s * 0.11;
  ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.02); ctx.quadraticCurveTo(s * 0.78, -s * 0.1, s * 0.86, -s * 0.36); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.87, -s * 0.4, s * 0.105, 0, TAU); ctx.fill();
  ctx.lineWidth = s * 0.055;
  ctx.beginPath(); ctx.moveTo(s * 0.93, -s * 0.4); ctx.lineTo(s * 1.18, -s * 0.34); ctx.stroke();
  // wings: big soft arcs
  ctx.beginPath();
  ctx.moveTo(s * 0.18, -s * 0.1);
  ctx.quadraticCurveTo(-s * 0.05, -s * 0.75 - wy, -s * 0.75, -s * 1.12 - wy * 1.3);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.42 - wy * 0.5, -s * 0.34, -s * 0.08);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba(mix(color, '#8a9aa4', 0.55), 0.85);
  ctx.beginPath();
  ctx.moveTo(s * 0.12, s * 0.04);
  ctx.quadraticCurveTo(-s * 0.1, s * 0.6 - wy * 0.4, -s * 0.6, s * 0.74 - wy * 0.7);
  ctx.quadraticCurveTo(-s * 0.38, s * 0.28 - wy * 0.22, -s * 0.12, s * 0.08);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawCrow(ctx, x, y, s, flap, color, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  const wy = flap * s * 0.55;
  ctx.lineWidth = Math.max(1.2, s * 0.2);
  ctx.beginPath();
  ctx.moveTo(-s * 1.15, -s * 0.12 - wy * 0.5);
  ctx.quadraticCurveTo(-s * 0.55, -s * 0.62 - wy * 0.6, 0, 0);
  ctx.quadraticCurveTo(s * 0.55, -s * 0.62 - wy * 0.6, s * 1.15, -s * 0.12 - wy * 0.5);
  ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.06, s * 0.36, s * 0.16, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.06); ctx.lineTo(-s * 0.78, s * 0.24); ctx.lineTo(-s * 0.28, s * 0.16); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.36, s * 0.02, s * 0.12, 0, TAU); ctx.fill();
  ctx.restore();
}
/** magpie perched on the old tree (小寒) */
function drawMagpie(ctx, x, y, s, t, alpha) {
  const bob = Math.sin(t * 1.15) * 1.1;
  const tailA = Math.sin(t * 2.1 + 0.6) * 0.05 + 0.5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.globalAlpha *= alpha;
  // legs
  ctx.strokeStyle = '#20262b'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(s * 0.14, s * 0.36); ctx.lineTo(s * 0.1, s * 0.72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.26, s * 0.36); ctx.lineTo(s * 0.3, s * 0.72); ctx.stroke();
  // tail (long, down-right)
  ctx.save();
  ctx.translate(-s * 0.36, s * 0.18);
  ctx.rotate(-tailA);
  ctx.fillStyle = '#141a20';
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.16);
  ctx.quadraticCurveTo(s * 0.6, -s * 0.26, s * 1.42, -s * 0.12);
  ctx.quadraticCurveTo(s * 0.66, s * 0.2, s * 0.02, s * 0.22);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = rgba('#3a5a6a', 0.6);
  ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.12); ctx.quadraticCurveTo(s * 1.0, -s * 0.14, s * 1.25, -s * 0.08); ctx.quadraticCurveTo(s * 0.9, s * 0.04, s * 0.5, 0.02); ctx.closePath(); ctx.fill();
  ctx.restore();
  // body
  const bg = ctx.createLinearGradient(-s * 0.4, -s * 0.4, s * 0.4, s * 0.5);
  bg.addColorStop(0, '#1b222a');
  bg.addColorStop(0.55, '#10151b');
  bg.addColorStop(1, '#0a0e13');
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.38, -0.18, 0, TAU); ctx.fill();
  // white belly + wing patch
  ctx.fillStyle = '#e8ecee';
  ctx.beginPath(); ctx.ellipse(s * 0.16, s * 0.16, s * 0.36, s * 0.22, -0.12, 0, TAU); ctx.fill();
  ctx.fillStyle = rgba('#ffffff', 0.65);
  ctx.beginPath(); ctx.ellipse(-s * 0.16, -s * 0.02, s * 0.3, s * 0.13, -0.5, 0, TAU); ctx.fill();
  // wing folded
  ctx.fillStyle = '#182029';
  ctx.beginPath();
  ctx.moveTo(-s * 0.1, -s * 0.26);
  ctx.quadraticCurveTo(-s * 0.72, -s * 0.1, -s * 0.92, s * 0.26);
  ctx.quadraticCurveTo(-s * 0.46, s * 0.16, -s * 0.06, s * 0.1);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba('#5c7f96', 0.55); ctx.lineWidth = s * 0.05;
  ctx.beginPath(); ctx.moveTo(-s * 0.22, -s * 0.16); ctx.quadraticCurveTo(-s * 0.56, -s * 0.02, -s * 0.78, s * 0.18); ctx.stroke();
  // head
  ctx.fillStyle = '#0c1116';
  ctx.beginPath(); ctx.arc(s * 0.56, -s * 0.36, s * 0.23, 0, TAU); ctx.fill();
  // beak
  ctx.fillStyle = '#2c3238';
  ctx.beginPath(); ctx.moveTo(s * 0.74, -s * 0.42); ctx.lineTo(s * 1.06, -s * 0.36); ctx.lineTo(s * 0.74, -s * 0.28); ctx.closePath(); ctx.fill();
  // eye glint
  ctx.fillStyle = 'rgba(245,248,250,0.92)';
  ctx.beginPath(); ctx.arc(s * 0.63, -s * 0.4, s * 0.035, 0, TAU); ctx.fill();
  ctx.restore();
}

// ────────────────────────────────────────────────────────────── runtime particles (seeded)
function buildRuntime(st, reduced) {
  const conf = st.conf;
  const rng = makeRng((st.seed ^ 0x51a7) >>> 0);
  const rt = { snow: [], rain: [], petals: [], leaves: [], fireflies: [], stars: [], glints: [], splashes: [], distant: [], reduced: !!reduced };
  const rm = reduced ? 0.38 : 1;
  if (conf.snowfall) {
    const sf = conf.snowfall;
    const n = Math.max(4, Math.round(sf.count * rm));
    for (let i = 0; i < n; i++) {
      const z = rng();
      rt.snow.push({
        x: rng() * 1740 - 60, y: rng() * 1010,
        z, r: sf.size * (0.5 + 1.55 * z),
        sp: sf.speed * (0.55 + 1.0 * z),
        wind: (sf.wind || 0) * (0.5 + 1.1 * z),
        ph: rng() * TAU, sw: 7 + 20 * rng(), a: 0.32 + 0.46 * rng(),
      });
    }
  }
  if (conf.rainfall) {
    const rf = conf.rainfall;
    const n = Math.max(8, Math.round(rf.count * rm));
    for (let i = 0; i < n; i++) {
      rt.rain.push({
        x: rng() * 1800 - 80, y: rng() * 1000,
        sp: rf.speed * (0.72 + 0.6 * rng()),
        len: rf.len * (0.68 + 0.75 * rng()),
        a: rf.alpha * (0.55 + 0.7 * rng()),
        w: 0.8 + 1.2 * rng(),
        b: i % 4,
      });
    }
    const ns = Math.round((rf.count > 180 ? 26 : 15) * rm);
    for (let i = 0; i < ns; i++) {
      rt.splashes.push({ x: 300 + rng() * 1080, y: 558 + rng() * 326, off: rng(), T: 0.82 + 0.42 * rng(), r: 0.7 + 0.8 * rng() });
    }
  }
  if (conf.petals) {
    const pf = conf.petals;
    const n = Math.max(2, Math.round(pf.count * rm));
    for (let i = 0; i < n; i++) {
      rt.petals.push({
        x0: 520 + rng() * 1040, y0: 430 + rng() * 420,
        vx: -(8 + rng() * 24), vy: 10 + rng() * 22,
        ph: rng() * TAU, size: pf.size * (0.72 + 0.68 * rng()),
        color: pf.colors[Math.floor(rng() * pf.colors.length) % pf.colors.length],
        kind: pf.kind || 'petal', rot: rng() * TAU, vr: -1.8 + rng() * 3.6,
        a: 0.72 + 0.26 * rng(),
      });
    }
  }
  if (conf.leaves) {
    const lf = conf.leaves;
    const n = Math.max(1, Math.round(lf.count * rm));
    for (let i = 0; i < n; i++) {
      rt.leaves.push({
        x0: 480 + rng() * 1060, y0: 400 + rng() * 440,
        vx: -(6 + rng() * 26), vy: 22 + rng() * 30,
        ph: rng() * TAU, size: lf.size * (0.78 + 0.62 * rng()),
        color: lf.colors[Math.floor(rng() * lf.colors.length) % lf.colors.length],
        kind: lf.kind || 'leaf', rot: rng() * TAU, vr: -2.2 + rng() * 4.4,
        a: 0.78 + 0.2 * rng(),
      });
    }
  }
  if (conf.fireflies > 0) {
    const n = Math.max(2, Math.round(conf.fireflies * (reduced ? 0.6 : 1)));
    for (let i = 0; i < n; i++) {
      rt.fireflies.push({
        x0: 560 + rng() * 760, y0: 590 + rng() * 255,
        ph: rng() * TAU, sp: 0.6 + 0.8 * rng(), r: 5.5 + 5.5 * rng(),
        off: 0.75 + 0.35 * rng(),
      });
    }
  }
  if (conf.stars > 0) {
    const n = clamp(Math.round(conf.stars * 0.32), 4, 56);
    for (let i = 0; i < n; i++) {
      let x = 24 + rng() * 1552;
      let y = 8 + Math.pow(rng(), 1.25) * 360;
      if (x > 560 && x < 1270 && y > 118) y = 8 + rng() * 106;
      rt.stars.push({ x, y, r: 0.75 + Math.pow(rng(), 2.2) * 1.5, ph: rng() * TAU, sp: 0.5 + rng() * 1.9, a: 0.24 + rng() * 0.46, cross: rng() < 0.18, col: rng() < 0.25 ? '#dfe8ff' : rng() < 0.5 ? '#ffeccc' : '#f6f2e6' });
    }
  }
  // water life glints (all terms, subtle)
  const ng = reduced ? 10 : 18;
  for (let i = 0; i < ng; i++) {
    rt.glints.push({
      x0: 40 + rng() * 1520, y: 552 + rng() * 312,
      sp: 7 + rng() * 22, len: 14 + rng() * 52, ph: rng() * TAU,
      a: 0.1 + rng() * 0.22, sp2: 0.4 + rng() * 0.9,
    });
  }
  if (conf.birds && conf.birds.distant) {
    const br = makeRng((st.seed ^ 0xb1d5) >>> 0);
    for (let i = 0; i < conf.birds.distant; i++) {
      rt.distant.push({
        x: 520 + br() * 680, y: 78 + br() * 124,
        sp: 4 + br() * 6, size: 4.2 + br() * 2.6,
        ph: br() * TAU, dir: br() < 0.25 ? -1 : 1, sp2: 0.7 + br() * 0.7,
      });
    }
  }
  return rt;
}
function getRuntime(st, reduced) {
  if (reduced) {
    if (!st._rtRed) st._rtRed = buildRuntime(st, true);
    return st._rtRed;
  }
  if (!st._rt) st._rt = buildRuntime(st, false);
  return st._rt;
}

// ────────────────────────────────────────────────────────────── dynamic layer: sky / birds
function drawStars(ctx, rt, conf, t, la) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const s of rt.stars) {
    const tw = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * s.sp + s.ph), 2);
    ctx.globalAlpha = la * s.a * tw;
    ctx.fillStyle = s.col;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill();
    if (s.cross) {
      const rr = s.r * 4.2;
      ctx.strokeStyle = s.col;
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = la * s.a * tw * 0.5;
      ctx.beginPath(); ctx.moveTo(s.x - rr, s.y); ctx.lineTo(s.x + rr, s.y); ctx.moveTo(s.x, s.y - rr); ctx.lineTo(s.x, s.y + rr); ctx.stroke();
      const g = glowSprite(s.col);
      ctx.globalAlpha = la * 0.22 * tw;
      ctx.drawImage(g, s.x - rr * 1.6, s.y - rr * 1.6, rr * 3.2, rr * 3.2);
    }
  }
  ctx.restore();
}

function drawBirds(ctx, st, rt, t, la) {
  const conf = st.conf;
  const b = conf.birds;
  if (!b) return;
  const ink = mix(conf.ink, '#0b1012', 0.55);
  ctx.save();
  // distant specks
  if (rt.distant.length) {
    const col = b.distantColor || mix(conf.ink, '#ffffff', 0.15);
    for (const d of rt.distant) {
      const x = 500 + mod(d.x - 500 + t * d.sp * d.dir, 760);
      const fy = clamp(Math.min(x - 500, 1240 - x) / 40, 0, 1);
      drawBirdV(ctx, x, d.y + Math.sin(t * 0.5 * d.sp2 + d.ph) * 5, d.size, Math.sin(t * 5.2 * d.sp2 + d.ph), col, la * 0.82 * fy, d.size * 0.24);
    }
  }
  if (b.geese) {
    const n = Math.min(9, b.geese | 0);
    // 白露 · 雁阵: a legible V of pale geese crossing the night sky above the peak
    const cx = 884 - 8 * (t - STILL_TIME);
    const cy = 146 + 5 * Math.sin(t * 0.26);
    const night = conf.celestial && conf.celestial.type === 'moon';
    const col = b.distantColor || (night ? mix(conf.mist, '#fff6e2', 0.72) : ink);
    const list = [[0, 0]];
    for (let k = 1; k <= 3; k++) {
      if (list.length >= n) break;
      list.push([k * 40, 13 * k]);
      if (list.length < n) list.push([k * 36, -12 * k]);
    }
    for (let i = 0; i < list.length; i++) {
      const [ox, oy] = list[i];
      const fl = Math.sin(t * 4.4 + i * 0.45 + 0.4);
      drawGoose(ctx, cx + ox + Math.sin(t * 0.5 + i) * 1.8, cy + oy + Math.sin(t * 0.9 + i * 1.3) * 2.0, 15.2 - i * 0.72, fl, col, la * 0.94, -0.07 + fl * 0.035);
    }
  }
  if (b.crows) {
    const n = Math.min(5, b.crows | 0);
    const base = [[990, 150], [1028, 166], [1060, 140], [1006, 196], [1044, 186]];
    for (let i = 0; i < n; i++) {
      const [bx, by] = base[i % base.length];
      const x = bx + Math.sin(t * 0.31 + i * 1.7) * 28 - 9 * (t - STILL_TIME) * 0.5;
      const y = by + Math.sin(t * 0.55 + i * 2.1) * 10;
      drawCrow(ctx, x, y, 10.5 - i * 0.8, Math.sin(t * 3.6 + i * 1.4), ink, la * 0.88);
    }
  }
  if (b.swallows) {
    const n = Math.min(4, b.swallows | 0);
    for (let i = 0; i < n; i++) {
      const ph = i * 2.1;
      const pos = (tt) => [880 + 150 * Math.sin(tt * 0.36 + 0.55 + ph * 0.6) + 26 * Math.sin(tt * 0.9 + ph * 2), 315 + 40 * Math.sin(tt * 0.58 + 1.1 + ph * 0.5) + 10 * Math.sin(tt * 1.3 + ph)];
      const [x, y] = pos(t);
      const [x2, y2] = pos(t + 0.03);
      const [x1, y1] = pos(t - 0.03);
      const rot = Math.atan2(y2 - y1, x2 - x1) * 0.85;
      const fl = Math.sin(t * 8.4 + i * 1.9 + 0.3);
      drawSwallow(ctx, x, y, i === 0 ? 14.5 : 11.2, rot, fl, mix(conf.ink, '#0a0e12', 0.55), la * 0.95);
    }
  }
  if (b.egrets) {
    const n = Math.min(4, b.egrets | 0);
    for (let i = 0; i < n; i++) {
      const [x, y] = [654 + i * 58 + 13 * (t - STILL_TIME) + 10 * Math.sin(t * 0.3 + i * 1.6), 492 - i * 24 + 7 * Math.sin(t * 0.45 + 0.5 + i * 1.1)];
      const fl = Math.sin(t * 3.3 + i * 1.4);
      drawEgret(ctx, x, y, 27 - i * 3.5, fl, -0.05 + fl * 0.04, mix('#fbf8ee', conf.mist, 0.25), la * (i === 0 ? 0.97 : 0.88));
    }
  }
  if (b.magpie) {
    // 小寒 · 喜鹊登枝: one on the near branch (the memory hook), one on the old tree
    drawMagpie(ctx, 650 + Math.sin(t * 0.42 + 1) * 1.2, 64.5, 16.5, t, la);
    drawMagpie(ctx, 1018 + Math.sin(t * 0.42) * 1.4, 535, 17.5, t, la);
  }
  ctx.restore();
}

// ────────────────────────────────────────────────────────────── smoke
function drawSmoke(ctx, conf, t, la) {
  const amt = conf.smoke;
  if (!(amt > 0.05)) return;
  const col = mix('#e6e0d4', conf.mist, 0.45);
  const dark = conf.bg === 'dark';
  const g = glowSprite(dark ? mix('#c9cdd4', '#9aa2ac', 0.3) : '#eae4d8');
  ctx.save();
  ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
  const bx = PAV_X + 34, by = PAV_BASE - 68;
  for (let k = 0; k < 7; k++) {
    const ph = mod(t * 0.13 + k / 7, 1);
    const y = by - ph * 150;
    const x = bx + ph * 54 + Math.sin(ph * 6.2 + k * 1.7 + t * 0.4) * (6 + ph * 16);
    const r = 7 + ph * 28;
    const a = amt * 0.3 * (1 - ph) * (ph < 0.14 ? ph / 0.14 : 1) * (dark ? 0.8 : 1);
    ctx.globalAlpha = la * a;
    ctx.drawImage(g, x - r * 1.9, y - r * 1.6, r * 3.8, r * 3.2);
  }
  ctx.restore();
  void col;
}

// ────────────────────────────────────────────────────────────── water overlay
function drawWaterLife(ctx, st, rt, t, la) {
  const conf = st.conf;
  const w = conf.water;
  ctx.save();
  // drifting glints
  const lightCol = mix(w.light, '#ffffff', 0.22);
  for (const g of rt.glints) {
    const x = 20 + mod(g.x0 + t * g.sp, 1620);
    const y = g.y + Math.sin(t * 0.7 + g.ph) * 3.2;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * g.sp2 + g.ph));
    const edge = clamp(Math.min(x - 20, 1600 - x) / 70, 0, 1);
    ctx.fillStyle = rgba(lightCol, g.a * tw * edge * la * (0.5 + 0.6 * conf.ripple));
    ctx.beginPath(); ctx.ellipse(x, y, g.len * (0.6 + 0.4 * tw), 0.9 + 0.8 * tw, 0, 0, TAU); ctx.fill();
  }
  // specular shards under sun / moon / glow
  const s = conf.shimmer;
  if (s && s.strength > 0.02) {
    const gx = s.x * 1600;
    const sr = makeRng((st.seed ^ 0x61a7) >>> 0);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const y = 550 + Math.pow(sr(), 1.2) * 322;
      const spread = 14 + (y - 540) * 0.28;
      const x = gx + (sr() - 0.5) * 2 * spread + Math.sin(t * 1.3 + i * 1.7) * 7;
      const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (1.1 + sr() * 1.7) + i * 2.3), 2.2);
      const len = (4 + sr() * 20) * (0.6 + (y - 540) / 420);
      const a = s.strength * (0.28 + 0.72 * tw) * (0.55 + 0.55 * sr());
      ctx.fillStyle = rgba(s.color, Math.min(1, a) * la * 0.85);
      ctx.beginPath(); ctx.ellipse(x, y, len, 1.0 + 1.2 * tw, 0, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // rain splashes on the lake
  if (rt.splashes.length) {
    const col = mix(conf.rainfall ? conf.rainfall.color : w.light, w.light, 0.45);
    for (const sp of rt.splashes) {
      const age = mod(t + sp.off * sp.T, sp.T);
      const p = age / 0.46;
      if (p >= 1) continue;
      const rx = (2.5 + p * 22) * sp.r;
      ctx.strokeStyle = rgba(col, 0.52 * (1 - p) * (1 - p) * la);
      ctx.lineWidth = 1.2 - 0.5 * p;
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y, rx, rx * 0.3, 0, 0, TAU); ctx.stroke();
      if (p < 0.42) {
        const rr = 1.3 + p * 3.4;
        ctx.fillStyle = rgba('#ffffff', 0.72 * (1 - p / 0.42) * la);
        ctx.beginPath(); ctx.arc(sp.x, sp.y - 1.2, rr * 0.62, 0, TAU); ctx.fill();
        ctx.fillStyle = rgba(col, 0.6 * (1 - p / 0.42) * la);
        ctx.beginPath(); ctx.ellipse(sp.x, sp.y - 3.4 - p * 5, 0.9, 2.2, 0, 0, TAU); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// ────────────────────────────────────────────────────────────── boat
function boatState(t) {
  return {
    x: BOAT_X + Math.sin(t * 0.34 + 0.6) * 2.8,
    y: BOAT_Y + Math.sin(t * 1.05 + 0.3) * 1.9 + Math.sin(t * 0.47) * 0.7,
    rot: Math.sin(t * 0.82 + 1.1) * 0.014,
  };
}
function drawBoat(ctx, st, rt, t, la) {
  const conf = st.conf;
  const b = st.boat;
  if (!b) return;
  const bs = boatState(t);
  ctx.save();
  ctx.globalAlpha = la;
  ctx.translate(bs.x, bs.y);
  ctx.rotate(bs.rot);
  ctx.drawImage(b.canvas, -b.ox, -b.oy, b.W, b.H);
  ctx.restore();
  // bow lantern halo + reflection
  const lit = conf.boatLantern || 0;
  if (lit > 0.08) {
    const fl = 0.84 + 0.11 * Math.sin(t * 8.3 + 0.4) + 0.06 * Math.sin(t * 14.1 + 1.7);
    const gx = bs.x - 55, gy = bs.y - 37;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = glowSprite('#ffbe6a');
    let r = 16 + 11 * lit;
    ctx.globalAlpha = la * 0.48 * Math.min(1, lit + 0.15) * fl;
    ctx.drawImage(g, gx - r, gy - r, r * 2, r * 2);
    r = 7 + 5 * lit;
    ctx.globalAlpha = la * 0.54 * Math.min(1, lit + 0.15) * fl;
    ctx.drawImage(glowSprite('#fff0c8'), gx - r, gy - r, r * 2, r * 2);
    // water reflection of the tiny lamp
    ctx.globalAlpha = la * 0.26 * lit * fl;
    ctx.drawImage(g, gx - 9, bs.y + 6, 18, 42);
    ctx.restore();
  }
}

// ────────────────────────────────────────────────────────────── petals / leaves / hero leaf
function drawFlutterers(ctx, st, rt, t, la) {
  const conf = st.conf;
  for (const p of rt.petals) {
    const x = 480 + mod(p.x0 - 480 + p.vx * t, 1100);
    const fx = (x - 480) / 1100;
    const y = 424 + mod(p.y0 - 424 + p.vy * t + 7 * Math.sin(t * 1.1 + p.ph), 520);
    const edge = clamp(Math.min(fx, 1 - fx) * 9, 0, 1) * clamp((944 - y) / 46, 0, 1) * clamp((y - 418) / 26, 0, 1);
    if (edge <= 0.01) continue;
    const sway = Math.sin(t * 1.35 + p.ph) * 16;
    const flip = 0.35 + 0.65 * Math.abs(Math.cos(t * 1.9 + p.ph));
    drawFlutter(ctx, x + sway, y, p.rot + t * p.vr, p.size, p.color, p.kind, p.a * edge * la, flip);
  }
  for (const p of rt.leaves) {
    const x = 480 + mod(p.x0 - 480 + p.vx * t, 1100);
    const fx = (x - 480) / 1100;
    const y = 426 + mod(p.y0 - 426 + p.vy * t + 10 * Math.sin(t * 0.9 + p.ph), 520);
    const edge = clamp(Math.min(fx, 1 - fx) * 9, 0, 1) * clamp((946 - y) / 46, 0, 1) * clamp((y - 420) / 28, 0, 1);
    if (edge <= 0.01) continue;
    const sway = Math.sin(t * 1.1 + p.ph) * 22;
    const flip = 0.28 + 0.72 * Math.abs(Math.cos(t * 1.5 + p.ph));
    drawFlutter(ctx, x + sway, y, p.rot + t * p.vr, p.size, p.color, p.kind, p.a * edge * la, flip);
  }
  // 立秋 · 一叶知秋 — one golden ginkgo leaf drifting over the open water
  if (conf.heroLeaf) {
    const hx = 856 + 26 * Math.sin(t * 0.42 + 0.8);
    const hy = 650 + 22 * Math.sin(t * 0.3 + 0.5) + 5 * Math.sin(t * 1.1);
    const rot = 0.42 + 0.46 * Math.sin(t * 0.62 + 0.3);
    const fl = 0.68 + 0.32 * Math.abs(Math.cos(t * 0.9));
    const g = glowSprite('#ffd890');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = la * 0.2;
    ctx.drawImage(g, hx - 44, hy - 44, 88, 88);
    ctx.globalAlpha = la * 0.09;
    ctx.drawImage(g, hx - 78, hy - 30, 156, 60);
    ctx.restore();
    drawFlutter(ctx, hx, hy, rot, 18.5, '#cf8b2e', 'ginkgo', 1 * la, fl);
    drawFlutter(ctx, hx + 1.5, hy - 1.5, rot - 0.1, 14, '#f7d070', 'ginkgo', 0.9 * la, fl);
    // its soft reflection on the water
    ctx.save();
    ctx.globalAlpha = la * 0.16;
    drawFlutter(ctx, hx + 4, hy + 30, rot + 0.3, 15, '#e8b04a', 'ginkgo', 1, 0.42);
    ctx.restore();
  }
}

// ────────────────────────────────────────────────────────────── snow / rain
function drawSnow(ctx, rt, t, la, conf) {
  const spr = snowSprite();
  ctx.save();
  for (const p of rt.snow) {
    const y = mod(p.y + t * p.sp, 1010) - 40;
    const x = mod(p.x + p.wind * t + Math.sin(t * 0.72 + p.ph) * p.sw, 1740) - 60;
    const tw = 0.74 + 0.26 * Math.sin(t * 1.5 + p.ph);
    const a = p.a * tw * la * 0.8;
    const r = p.r;
    ctx.globalAlpha = Math.min(1, a);
    ctx.drawImage(spr, x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
    if (p.z > 0.84) {
      ctx.globalAlpha = Math.min(1, a * 0.85);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
  void conf;
}
function drawRain(ctx, st, rt, t, la) {
  const rf = st.conf.rainfall;
  if (!rf || !rt.rain.length) return;
  const dxdy = rf.slant * 0.36;
  const span = 1000;
  ctx.save();
  ctx.lineCap = 'round';
  for (let b = 0; b < 4; b++) {
    ctx.beginPath();
    for (const p of rt.rain) {
      if (p.b !== b) continue;
      const y = mod(p.y + t * p.sp, span) - 44;
      const x = mod(p.x + y * dxdy + 80, 1800) - 80;
      const l = p.len;
      ctx.moveTo(x, y);
      ctx.lineTo(x - l * dxdy, y - l);
    }
    ctx.strokeStyle = rgba(rf.color, rf.alpha * (0.72 + b * 0.14) * la * 1.5);
    ctx.lineWidth = 1.15 + b * 0.22;
    ctx.stroke();
  }
  // a lighter far layer of tiny streaks
  ctx.beginPath();
  const far = (st.seed ^ 0xfa11) >>> 0;
  const fr = makeRng(far);
  for (let i = 0; i < 70; i++) {
    const sp = rf.speed * (0.45 + fr() * 0.35);
    const y = mod(fr() * 920 + t * sp, 940) - 30;
    const x = mod(fr() * 1740 + y * dxdy * 0.7, 1720) - 40;
    const l = rf.len * 0.55;
    ctx.moveTo(x, y);
    ctx.lineTo(x - l * dxdy * 0.8, y - l);
  }
  ctx.strokeStyle = rgba(rf.color, rf.alpha * 0.62 * la * 1.05);
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();
}

// ────────────────────────────────────────────────────────────── fireflies
function drawFireflies(ctx, rt, conf, t, la) {
  const col = conf.fireflyColor || '#f2e58a';
  const g = glowSprite(col);
  const g2 = glowSprite('#fffbe0');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const f of rt.fireflies) {
    const x = f.x0 + Math.sin(t * 0.34 * f.sp + f.ph) * 28 + Math.sin(t * 0.9 * f.sp + f.ph * 2.1) * 8;
    const y = f.y0 + Math.cos(t * 0.27 * f.sp + f.ph * 1.3) * 15 + Math.sin(t * 0.74 + f.ph) * 5;
    const blink = 0.16 + 0.84 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.85 + 0.55 * f.sp) + f.ph * 3.1), 2.4);
    const r = f.r * (0.8 + 0.3 * blink);
    ctx.globalAlpha = la * 0.62 * blink * f.off;
    ctx.drawImage(g, x - r * 2.8, y - r * 2.8, r * 5.6, r * 5.6);
    ctx.globalAlpha = la * 0.9 * blink;
    ctx.drawImage(g2, x - r * 0.7, y - r * 0.7, r * 1.4, r * 1.4);
  }
  ctx.restore();
}

// ────────────────────────────────────────────────────────────── lantern / stove / lightning
function drawLights(ctx, st, rt, t, la) {
  const conf = st.conf;
  const an = st.anchors || {};
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const lit = conf.lantern || 0;
  if (lit > 0.04 && an.lantern) {
    const fl = 0.85 + 0.09 * Math.sin(t * 8.7) + 0.05 * Math.sin(t * 15.3 + 1.1) + 0.035 * Math.sin(t * 3.7 + 0.5);
    const [x, y] = an.lantern;
    const r = 42 + 38 * lit;
    ctx.globalAlpha = la * 0.6 * Math.min(1, lit + 0.14) * fl;
    ctx.drawImage(glowSprite('#ffb45c'), x - r * 1.25, y - r * 1.05, r * 2.5, r * 2.1);
    ctx.globalAlpha = la * 0.55 * Math.min(1, lit + 0.1) * fl;
    ctx.drawImage(glowSprite('#ffedc4'), x - 15, y - 15, 30, 30);
  }
  const stove = conf.stove || 0;
  if (stove > 0.04 && an.stove) {
    const pulse = 0.78 + 0.22 * Math.sin(t * 5.3 + 0.8) + 0.06 * Math.sin(t * 11.7);
    const [x, y] = an.stove;
    const r = 20 + 17 * stove;
    ctx.globalAlpha = la * 0.64 * Math.min(1, stove + 0.08) * pulse;
    ctx.drawImage(glowSprite('#ff8f43'), x - r * 1.9, y - r * 1.5, r * 3.8, r * 3.0);
    ctx.globalAlpha = la * 0.5 * Math.min(1, stove + 0.08) * pulse;
    ctx.drawImage(glowSprite('#ffe0a8'), x - 8, y - 8, 16, 16);
  }
  ctx.restore();
}
function flashEnv(t) {
  const ph = mod(t, 6.0);
  if (ph < 0.045) return 1 - ph * 3.5 * 0.0 - 0.0; // full peak
  if (ph > 0.1 && ph < 0.16) return 0.62 * (1 - (ph - 0.1) / 0.06);
  if (ph > 0.21 && ph < 0.25) return 0.32 * (1 - (ph - 0.21) / 0.04);
  if (ph >= 0.045 && ph <= 0.1) return Math.max(0, 1 - (ph - 0.045) / 0.055);
  return 0;
}
function drawFlash(ctx, st, t, la, env) {
  const lg = st.conf.lightning;
  if (!lg || (env && env.reduced)) return;
  // flash fires at t≈3.1 + 6k (never at the still time 6.0, where the static bolt carries the frame)
  const ph = mod(t + 2.9, 6.0);
  let fl = 0;
  if (ph < 0.045) fl = 1;
  else if (ph < 0.1) fl = 1 - (ph - 0.045) / 0.055;
  else if (ph > 0.1 && ph < 0.16) fl = 0.62 * (1 - (ph - 0.1) / 0.06);
  else if (ph > 0.21 && ph < 0.25) fl = 0.32 * (1 - (ph - 0.21) / 0.04);
  if (fl <= 0.01) return;
  const col = lg.color || '#ece4ff';
  const x = lg.x * 1440;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = la * fl * 0.46;
  let r = 380;
  ctx.drawImage(glowSprite(col), x - r, 20 - r * 0.68, r * 2, r * 1.36);
  ctx.globalAlpha = la * fl * 0.3;
  r = 240;
  ctx.drawImage(glowSprite(col), x - r, 544 - r * 0.34, r * 2, r * 0.68);
  ctx.globalAlpha = 1;
  ctx.fillStyle = rgba(col, 0.05 * fl * la);
  ctx.fillRect(-40, -40, 1680, 980);
  ctx.restore();
}

// ────────────────────────────────────────────────────────────── full dynamic overlay
function drawDynamic(ctx, st, rt, t, la, env) {
  const conf = st.conf;
  if (rt.stars.length) drawStars(ctx, rt, conf, t, la);
  drawBirds(ctx, st, rt, t, la);
  if (conf.smoke > 0.05) drawSmoke(ctx, conf, t, la);
  drawWaterLife(ctx, st, rt, t, la);
  drawBoat(ctx, st, rt, t, la);
  drawFlutterers(ctx, st, rt, t, la);
  if (rt.snow.length) drawSnow(ctx, rt, t, la, conf);
  if (rt.rain.length) drawRain(ctx, st, rt, t, la);
  if (rt.fireflies.length) drawFireflies(ctx, rt, conf, t, la);
  drawLights(ctx, st, rt, t, la);
  drawFlash(ctx, st, t, la, env);
}

// ────────────────────────────────────────────────────────────── frame compositor
function drawLayer(ctx, st, env, t, la, S, dx, dy) {
  const { Wd, Hd } = env;
  const view = makeView(Wd, Hd);
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = la;
  ctx.drawImage(st.base, dx, dy, Wd * S, Hd * S);
  ctx.globalAlpha = 1;
  ctx.setTransform(view.sx * S, 0, 0, view.sy * S, -view.x0 * view.sx * S + dx, dy);
  const rt = getRuntime(st, !!env.reduced);
  drawDynamic(ctx, st, rt, t, la, env);
  ctx.restore();
}

function drawRipple(ctx, r, conf) {
  const k = 1 - r.age / 1.9;
  if (k <= 0) return;
  const w = conf.water;
  const light = mix(w.light, '#ffffff', 0.3);
  const e = easeOut(Math.min(1, r.age / 0.5));
  ctx.save();
  for (let j = 0; j < 3; j++) {
    const rr = (5 + r.age * 44 - j * 8) * r.amp;
    if (rr <= 2.5) continue;
    ctx.strokeStyle = rgba(light, (0.46 - j * 0.13) * k * k);
    ctx.lineWidth = (1.7 - j * 0.38) * (0.6 + 0.4 * k);
    ctx.beginPath();
    ctx.ellipse(r.x, r.y + j * 1.4, rr, rr * 0.3, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'lighter';
  const g = glowSprite(mix(light, '#fff8e8', 0.4));
  const rr = 16 * e;
  ctx.globalAlpha = 0.42 * k * r.amp;
  ctx.drawImage(g, r.x - rr, r.y - rr * 0.5, rr * 2, rr);
  ctx.restore();
  void conf;
}
function drawBursts(ctx, list) {
  for (const b of list) {
    const k = clamp(1 - b.age / b.life, 0, 1);
    if (k <= 0) continue;
    const a = Math.pow(k, 0.75);
    if (b.kind === 'snow') {
      const spr = snowSprite();
      const r = b.size * (0.7 + 0.6 * k);
      ctx.save();
      ctx.globalAlpha = a * 0.92;
      ctx.drawImage(spr, b.x - r * 2.4, b.y - r * 2.4, r * 4.8, r * 4.8);
      ctx.restore();
    } else {
      const flip = 0.4 + 0.6 * Math.abs(Math.cos(b.age * 3.4 + b.ph));
      drawFlutter(ctx, b.x, b.y, b.rot + b.age * b.vr, b.size * (0.85 + 0.25 * k), b.color, b.kind, a, flip);
    }
  }
}
function drawTransients(ctx, st, env, S, dx, dy) {
  const { Wd, Hd } = env;
  const view = makeView(Wd, Hd);
  ctx.save();
  ctx.setTransform(view.sx * S, 0, 0, view.sy * S, -view.x0 * view.sx * S + dx, dy);
  for (const r of env.ripples) drawRipple(ctx, r, st.conf);
  drawBursts(ctx, env.bursts);
  ctx.restore();
}

function composeFrame(ctx, env) {
  const { Wd, Hd } = env;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, Wd, Hd);
  const cur = env.currentStatic;
  if (!cur) return;
  const S = env.S || 1;
  const dx = env.dx || 0, dy = env.dy || 0;
  if (env.fromStatic && env.fromStatic !== cur) {
    drawLayer(ctx, env.fromStatic, env, env.time, 1, S, dx, dy);
    const p = env.transP;
    if (p <= 0.002) { /* only from visible */ }
    else drawLayer(ctx, cur, env, env.time, p, S, dx, dy);
  } else {
    drawLayer(ctx, cur, env, env.time, 1, S, dx, dy);
  }
  if (env.ripples.length || env.bursts.length) drawTransients(ctx, cur, env, S, dx, dy);
}

// ────────────────────────────────────────────────────────────── public: metadata
export function getSceneMeta(id) {
  return artGetTermMeta(id);
}

// ────────────────────────────────────────────────────────────── public: still
/**
 * Deterministic, synchronous still render. `ctx` is a 2D context of a canvas at least W×H logical
 * pixels; this draws the complete scene (static layers + weather / foliage / birds at a fixed
 * seeded phase) in one pass. Safe for poster export (e.g. 1600×1000) and save-frame.
 * opts: { seed=2026, time=6.0, poster? }
 */
export function renderStill(ctx, W, H, id, opts = {}) {
  W = Math.max(2, Math.round(W || 1600));
  H = Math.max(2, Math.round(H || 900));
  const seed = (opts.seed ?? DEFAULT_SEED) >>> 0;
  const t = opts.time ?? STILL_TIME;
  const st = ensureStatic(id || 'daxue', W, H, seed, 2200, false);
  const env = {
    Wd: W, Hd: H, reduced: false, capture: true,
    time: t, fromStatic: null, transP: 1, currentStatic: st,
    S: 1, dx: 0, dy: 0, ripples: [], bursts: [],
  };
  ctx.save();
  try {
    composeFrame(ctx, env);
  } finally {
    ctx.restore();
  }
  return st;
}

// ────────────────────────────────────────────────────────────── public: landscape controller
export function createLandscape(canvas, opts = {}) {
  if (!canvas || !canvas.getContext) throw new Error('createLandscape: canvas 2D context required');
  const ctx = canvas.getContext('2d', { alpha: false });
  const reduced = !!opts.reducedMotion;
  const capture = !!opts.capture;
  const frozen = capture && !opts.animate; // capture mode: fixed seeds + fixed frame
  const seed = (opts.seed ?? DEFAULT_SEED) >>> 0;
  const timeScale = reduced ? 0.38 : 1;

  const state = {
    ctx, canvas, opts, reduced, capture, frozen, seed,
    Wd: 0, Hd: 0, cssW: 0, cssH: 0, dpr: 1,
    currentId: null, fromId: null, transStart: 0, transDur: 0.95,
    time: STILL_TIME, running: false, raf: 0, lastTs: 0,
    par: { x: 0, y: 0 }, parT: { x: 0, y: 0 },
    ripples: [], bursts: [],
    ready: false, first: false, destroyed: false,
    ro: null, onVis: null, resizeTimer: 0, prefetchTimer: 0,
  };

  const fire = (name) => {
    try { if (typeof opts[name] === 'function') opts[name](); } catch (e) { /* keep engine alive */ }
  };
  const markReady = () => {
    if (state.ready) return;
    state.ready = true;
    fire('onReady');
  };
  const markFirst = () => {
    if (state.first) return;
    state.first = true;
    fire('onFirstFrame');
  };

  function buildEnv(time, fromStatic, cur, transP, S, dx, dy) {
    return {
      Wd: state.Wd, Hd: state.Hd, reduced: state.reduced, capture: state.capture,
      time, fromStatic, transP, currentStatic: cur, S, dx, dy,
      ripples: state.ripples, bursts: state.bursts,
    };
  }

  function renderFrame() {
    if (state.destroyed || !state.currentId || !state.Wd) return;
    let cur;
    try { cur = ensureStatic(state.currentId, state.Wd, state.Hd, state.seed, 1800, true); } catch (e) { return; }
    let fromSt = null;
    let p = 1;
    if (state.fromId && state.fromId !== state.currentId) {
      const raw = (state.time - state.transStart) / state.transDur;
      if (raw >= 1) {
        state.fromId = null;
      } else {
        fromSt = ensureStatic(state.fromId, state.Wd, state.Hd, state.seed, 1800, true);
        p = easeInOut(clamp(raw, 0, 1));
      }
    }
    const S = state.reduced || state.capture ? 1 : 1.012;
    const dx = -(S - 1) * state.Wd * (0.5 + 0.5 * state.par.x);
    const dy = -(S - 1) * state.Hd * (0.5 + 0.5 * state.par.y);
    composeFrame(state.ctx, buildEnv(state.time, fromSt, cur, p, S, dx, dy));
    markReady();
    if (!state.running) markFirst();
  }

  function addRippleDesign(dx, dy, amp = 1) {
    state.ripples.push({ x: dx, y: dy, age: 0, amp, seed: Math.random() * 1000 });
    if (state.ripples.length > 14) state.ripples.shift();
  }

  function cssMetrics() {
    const rect = state.canvas.getBoundingClientRect ? state.canvas.getBoundingClientRect() : null;
    const cssW = (rect && rect.width) || state.cssW || 1440;
    const cssH = (rect && rect.height) || state.cssH || 900;
    return { cssW, cssH };
  }

  function resize() {
    if (state.destroyed) return;
    const rect = state.canvas.getBoundingClientRect ? state.canvas.getBoundingClientRect() : null;
    let cssW = Math.round((rect && rect.width) || state.canvas.clientWidth || 0);
    let cssH = Math.round((rect && rect.height) || state.canvas.clientHeight || 0);
    if (!cssW || !cssH) { cssW = state.cssW || 1440; cssH = state.cssH || 900; }
    const dpr = clamp((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1, 2);
    const Wd = Math.max(2, Math.round(cssW * dpr));
    const Hd = Math.max(2, Math.round(cssH * dpr));
    state.cssW = cssW; state.cssH = cssH; state.dpr = dpr;
    if (Wd !== state.Wd || Hd !== state.Hd) {
      state.Wd = Wd; state.Hd = Hd;
      state.canvas.width = Wd;
      state.canvas.height = Hd;
    }
    if (state.currentId) {
      try { ensureStatic(state.currentId, state.Wd, state.Hd, state.seed, 1800, true); } catch (e) { /* noop */ }
      renderFrame();
    } else if (state.Wd) {
      // warm an empty canvas with the background color of a default term
      try {
        const st = ensureStatic('daxue', state.Wd, state.Hd, state.seed, 1800, true);
        state.ctx.setTransform(1, 0, 0, 1, 0, 0);
        state.ctx.drawImage(st.base, 0, 0, state.Wd, state.Hd);
      } catch (e) { /* noop */ }
    }
  }

  // ── animation loop
  function step(ts) {
    if (!state.running || state.destroyed) return;
    if (!state.lastTs) state.lastTs = ts;
    let dt = (ts - state.lastTs) / 1000;
    state.lastTs = ts;
    if (!(dt > 0)) dt = 0.016;
    dt = Math.min(dt, 0.05);
    state.time += dt * timeScale;
    // ripples
    if (state.ripples.length) {
      for (const r of state.ripples) r.age += dt;
      state.ripples = state.ripples.filter((r) => r.age < 1.9);
    }
    // bursts
    if (state.bursts.length) {
      for (const b of state.bursts) {
        b.age += dt;
        b.x += (b.vx + Math.sin(b.age * 2.4 + b.ph) * 14) * dt;
        b.y += b.vy * dt;
        b.vy += b.g * dt;
        b.vx *= 1 - 0.9 * dt;
        b.rot += b.vr * dt;
      }
      state.bursts = state.bursts.filter((b) => b.age < b.life && b.y < 960);
    }
    // pointer parallax
    const k = Math.min(1, dt * 3.4);
    state.par.x += (state.parT.x - state.par.x) * k;
    state.par.y += (state.parT.y - state.par.y) * k;
    renderFrame();
    markFirst();
    state.raf = requestAnimationFrame(step);
  }
  function start() {
    if (state.destroyed || state.running) return;
    if (state.frozen) { renderFrame(); markFirst(); return; }
    state.running = true;
    state.lastTs = 0;
    state.raf = requestAnimationFrame(step);
  }
  function stop() {
    state.running = false;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }

  // ── term switching
  function setTerm(id, o = {}) {
    if (state.destroyed || !id) return;
    const instant = !!(o.instant || state.capture || state.reduced || !state.running);
    const prev = state.currentId;
    if (prev === id) {
      if (instant) { state.fromId = null; }
      renderFrame();
      return;
    }
    // ensure static exists (may cost a few hundred ms on first visit)
    try { ensureStatic(id, state.Wd, state.Hd, state.seed, 1800, true); } catch (e) { return; }
    if (!prev || instant) {
      state.fromId = null;
      state.currentId = id;
    } else {
      state.fromId = prev;
      state.currentId = id;
      state.transStart = state.time;
      state.transDur = o.duration || 0.95;
    }
    renderFrame();
    schedulePrefetch();
  }

  function schedulePrefetch() {
    if (state.destroyed || state.prefetchTimer || state.capture) return;
    state.prefetchTimer = setTimeout(() => {
      state.prefetchTimer = 0;
      if (state.destroyed || !state.currentId) return;
      const idx = _termIds.indexOf(state.currentId);
      if (idx < 0) return;
      const next = _termIds[(idx + 1) % _termIds.length];
      const prev = _termIds[(idx - 1 + _termIds.length) % _termIds.length];
      try { ensureStatic(next, state.Wd, state.Hd, state.seed, 1800, true); } catch (e) { /* noop */ }
      state.prefetchTimer = setTimeout(() => {
        state.prefetchTimer = 0;
        try { ensureStatic(prev, state.Wd, state.Hd, state.seed, 1800, true); } catch (e) { /* noop */ }
      }, 700);
    }, 900);
  }

  // ── interactions
  function addBurst(cssX, cssY) {
    const conf = getTermArt(state.currentId || 'daxue');
    const snowish = Math.max(conf.snow || 0, conf.frost || 0);
    const heavySnow = conf.snowfall && conf.snowfall.count >= 40;
    let spec;
    if (heavySnow) spec = { kind: 'snow' };
    else if (conf.petals) spec = { kind: conf.petals.kind || 'petal', colors: conf.petals.colors, size: conf.petals.size };
    else if (conf.leaves) spec = { kind: conf.leaves.kind || 'leaf', colors: conf.leaves.colors, size: conf.leaves.size };
    else if (snowish > 0.28 || conf.snowfall) spec = { kind: 'snow' };
    else spec = { kind: 'leaf', colors: (conf.tree && conf.tree.leaf) || ['#5c7a45'], size: 6.2 };
    const { cssW, cssH } = cssMetrics();
    const view = makeView(state.Wd, state.Hd);
    const [dx, dy] = cssToDesign(view, cssX, cssY, cssW, cssH);
    const cx = clamp(dx, 900, 1220), cy = clamp(dy - 14, 500, 660);
    const n = spec.kind === 'snow' ? 24 : 16;
    for (let i = 0; i < n; i++) {
      const ang = rnd(-Math.PI * 0.92, -Math.PI * 0.08);
      const sp = rnd(24, 112);
      const kind = spec.kind;
      state.bursts.push({
        x: cx + rnd(-38, 38), y: cy + rnd(-26, 26),
        vx: Math.cos(ang) * sp + rnd(-16, 10),
        vy: Math.sin(ang) * sp * 0.8 + (kind === 'snow' ? -12 : -6),
        g: kind === 'snow' ? 26 : kind === 'maple' || kind === 'leaf' ? 62 : 42,
        ph: rnd(0, TAU), rot: rnd(0, TAU), vr: rnd(-3.2, 3.2),
        size: kind === 'snow' ? rnd(2.6, 6.4) : spec.size * rnd(0.85, 1.75),
        color: kind === 'snow' ? '#ffffff' : pickR(spec.colors),
        kind, life: rnd(1.5, 2.7), age: 0,
      });
    }
    if (state.bursts.length > 110) state.bursts.splice(0, state.bursts.length - 110);
  }

  function tap(x, y) {
    if (state.destroyed) return 'other';
    const { cssW, cssH } = cssMetrics();
    const nx = x / cssW, ny = y / cssH;
    if (nx >= 0.58 && nx <= 0.78 && ny >= 0.5 && ny <= 0.78) {
      addBurst(x, y);
      if (!state.running) renderFrame();
      return 'tree';
    }
    const view = makeView(state.Wd, state.Hd);
    const [dx, dy] = cssToDesign(view, x, y, cssW, cssH);
    if (dy > HORIZON + 8 && dy < 890) {
      addRippleDesign(clamp(dx, view.x0 + 24, view.x1 - 24), clamp(dy, HORIZON + 20, 884), 1);
      if (!state.running) renderFrame();
      return 'water';
    }
    return 'other';
  }
  function ripple(x, y) {
    if (state.destroyed) return;
    const { cssW, cssH } = cssMetrics();
    const view = makeView(state.Wd, state.Hd);
    let [dx, dy] = cssToDesign(view, x, y, cssW, cssH);
    if (dy < HORIZON + 10) return;
    dx = clamp(dx, view.x0 + 24, view.x1 - 24);
    dy = clamp(dy, HORIZON + 20, 884);
    addRippleDesign(dx, dy, 1);
    if (!state.running) renderFrame();
  }
  function pointerMove(nx, ny) {
    if (state.destroyed || state.reduced || state.capture) return;
    state.parT.x = clamp((+nx || 0) * 2 - 1, -1, 1);
    state.parT.y = clamp((+ny || 0) * 2 - 1, -1, 1);
  }

  function destroy() {
    if (state.destroyed) return;
    state.destroyed = true;
    stop();
    if (state.prefetchTimer) clearTimeout(state.prefetchTimer);
    if (state.resizeTimer) clearTimeout(state.resizeTimer);
    if (state.ro) { try { state.ro.disconnect(); } catch (e) { /* noop */ } state.ro = null; }
    if (state.onVis && typeof document !== 'undefined') document.removeEventListener('visibilitychange', state.onVis);
    state.ripples = [];
    state.bursts = [];
    staticCache.clear();
  }

  // ── observers
  if (typeof ResizeObserver !== 'undefined') {
    state.ro = new ResizeObserver(() => {
      if (state.destroyed || state.capture) return;
      if (state.resizeTimer) clearTimeout(state.resizeTimer);
      state.resizeTimer = setTimeout(() => { state.resizeTimer = 0; resize(); }, 130);
    });
    try { state.ro.observe(canvas); } catch (e) { /* noop */ }
  }
  if (typeof document !== 'undefined') {
    state.onVis = () => {
      if (state.destroyed || !state.running) return;
      if (document.hidden) {
        if (state.raf) cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else if (!state.raf) {
        state.lastTs = 0;
        state.raf = requestAnimationFrame(step);
      }
    };
    document.addEventListener('visibilitychange', state.onVis);
  }

  resize();

  // controller surface
  return {
    setTerm,
    start,
    stop,
    resize,
    tap,
    ripple,
    pointerMove,
    getCurrentTerm: () => state.currentId,
    get time() { return state.time; },
    destroy,
  };
}

export default { createLandscape, getSceneMeta, renderStill };
