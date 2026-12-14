(() => {
  // src/art.js
  var DW = 1600;
  var DH = 900;
  var HORIZON = 540;
  var ISLAND_WL = 721;
  var TREE_X = 1046;
  var PAV_X = 1160;
  var PAV_BASE = 682;
  var TAU = Math.PI * 2;
  var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  var lerp = (a, b, t) => a + (b - a) * t;
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function makeRng(seed) {
    let a = seed >>> 0 || 2654435769;
    return function rng() {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var _rgbCache = /* @__PURE__ */ new Map();
  function rgbOf(hex) {
    let c = _rgbCache.get(hex);
    if (c) return c;
    let h = String(hex || "#000").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    c = [n >> 16 & 255, n >> 8 & 255, n & 255];
    _rgbCache.set(hex, c);
    return c;
  }
  function rgba(hex, a = 1) {
    const c = rgbOf(hex);
    return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a, 0, 1)})`;
  }
  function mix(a, b, t) {
    const A = rgbOf(a), B = rgbOf(b);
    t = clamp(t, 0, 1);
    const r = Math.round(lerp(A[0], B[0], t));
    const g = Math.round(lerp(A[1], B[1], t));
    const bl = Math.round(lerp(A[2], B[2], t));
    return "#" + (1 << 24 | r << 16 | g << 8 | bl).toString(16).slice(1);
  }
  function hash1(i, seed) {
    const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function noise1(x, seed = 0) {
    const i = Math.floor(x), f = x - i;
    const u = f * f * (3 - 2 * f);
    return lerp(hash1(i, seed), hash1(i + 1, seed), u) * 2 - 1;
  }
  function mergeDeep(base, over) {
    if (Array.isArray(base)) return over === void 0 ? base.slice() : over;
    if (base && typeof base === "object") {
      const out = { ...base };
      for (const k of Object.keys(over || {})) {
        const o = over[k];
        if (o === void 0) continue;
        if (o === null) {
          out[k] = null;
          continue;
        }
        const b = base[k];
        if (o && typeof o === "object" && !Array.isArray(o) && b && typeof b === "object" && !Array.isArray(b)) out[k] = mergeDeep(b, o);
        else out[k] = o;
      }
      return out;
    }
    return over === void 0 ? base : over;
  }
  var DEFAULTS = {
    bg: "light",
    accent: "#b23a2a",
    sky: ["#9fb4c4", "#c7d0cf", "#f2d9b8", "#f7dfc0"],
    glow: { color: "#ffe2b0", alpha: 0.45, x: 0.47, y: 0.585, rx: 0.42, ry: 0.2 },
    celestial: null,
    // { type:'sun'|'moon', x, y, r, core, edge, glow, glowA, crescent, halo, veil }
    clouds: { type: "fair", color: "#fbf2e0", dark: "#c9c2b4", cover: 0.35, alpha: 1, darkMix: 0.42, band: 0.5 },
    stars: 0,
    milkyway: 0,
    ink: "#243b38",
    inkLight: "#465f55",
    ridgeFar: "#a8bbb4",
    ridgeMid: "#7b9188",
    mist: "#eee9db",
    mistA: 0.65,
    mistBands: 0.6,
    snow: 0,
    frost: 0,
    snowColor: "#eef3f8",
    snowShadow: "#b9c8d8",
    ice: 0,
    water: { top: "#f0ecdc", topA: 0.14, deep: "#5a6f72", deepA: 0.55, light: "#fff6e2" },
    ripple: 0.5,
    shimmer: null,
    // { x, color, strength, width, moon:false }
    wind: 0,
    // extra horizontal water glints
    tree: { mode: "leaf", leaf: ["#4f7444"], blossom: ["#f0c0c0"], density: 0.9, size: 1, leafAmt: 0, blossomAmt: 0, willow: 0, snow: 0 },
    branch: { mode: "leaf", leaf: ["#4f7444"], blossom: ["#f0c0c0"], density: 0.85, size: 1.3, leafAmt: 0, blossomAmt: 0, willow: 0, snow: 0 },
    mtn: { green: "#3a5a44", accent: "#b08040", accent2: "#c95a2f", accentAmt: 0.3, half: false, veg: 1 },
    lantern: 0,
    stove: 0,
    boatLantern: 0,
    smoke: 0,
    snowfall: null,
    // { count, size, speed, wind }
    rainfall: null,
    // { count, slant, speed, len, alpha, color }
    petals: null,
    // { kind:'petal'|'blossom'|'maple'|'leaf', count, colors, size }
    leaves: null,
    fireflies: 0,
    fireflyColor: "#e9e48a",
    birds: null,
    // { swallows, geese, magpie, egrets, crows, distant, distantColor }
    lightning: null,
    // { x, strength, color }
    heroLeaf: 0,
    dew: 0,
    chrysanthemum: 0,
    lotus: 0,
    duckweed: 0,
    icicles: 0,
    nest: 0,
    hook: "",
    veils: null,
    // { color, left, right, top, bottom }
    vignette: null
  };
  var TERMS_ART = {
    // 1 · 立春 — dawn, ice waking, first plum, low warm sun
    lichun: {
      bg: "light",
      accent: "#b04636",
      sky: ["#8fabc4", "#bfcfd2", "#f0d6b3", "#f9e2c0"],
      glow: { color: "#ffd9a2", alpha: 0.58, x: 0.46, y: 0.58, rx: 0.38, ry: 0.21 },
      celestial: { type: "sun", x: 0.462, y: 0.44, r: 0.029, core: "#fff5d6", edge: "#f7b46a", glow: "#ffc98a", glowA: 0.62 },
      clouds: { type: "fair", color: "#f9ead4", dark: "#c8bcb2", cover: 0.36 },
      ink: "#2c423d",
      inkLight: "#4b6258",
      ridgeFar: "#a9bab6",
      ridgeMid: "#7d948e",
      mist: "#f2e8d6",
      mistA: 0.74,
      snow: 0.17,
      frost: 0.18,
      ice: 0.42,
      water: { top: "#f2ead8", topA: 0.12, deep: "#5e7579", deepA: 0.48, light: "#fff4dc" },
      ripple: 0.5,
      shimmer: { x: 0.462, color: "#ffe3b0", strength: 0.62 },
      tree: { mode: "blossom", blossom: ["#b83f33", "#d45a44", "#8f2f2a"], density: 0.4, size: 0.95 },
      branch: { mode: "blossom", blossom: ["#c0463a", "#e06a50", "#9a322c"], density: 0.62, size: 1.2 },
      mtn: { green: "#4f6a55", accent: "#8a6a44", accentAmt: 0.14 },
      lantern: 0.2,
      petals: { kind: "petal", count: 4, colors: ["#c9483a", "#e07a5c"], size: 5 },
      hook: "\u521D\u6885\u3001\u6B8B\u96EA\u4E0E\u8584\u51B0\uFF0C\u4F4E\u65E5\u56DE\u6696"
    },
    // 2 · 雨水 — fine drizzle, willows in mist, the mountain washed far away
    yushui: {
      bg: "light",
      accent: "#5f7c5e",
      sky: ["#a9b7b2", "#c4cdc4", "#e3e4d5", "#ece8d9"],
      glow: { color: "#f6efdc", alpha: 0.34, x: 0.48, y: 0.585, rx: 0.44, ry: 0.2 },
      celestial: { type: "glow", x: 0.475, y: 0.34, r: 0.05, color: "#f8f1de", alpha: 0.42 },
      clouds: { type: "overcast", color: "#e9eade", dark: "#9da8a2", cover: 0.78 },
      ink: "#374d47",
      inkLight: "#5c6f65",
      ridgeFar: "#b3beb5",
      ridgeMid: "#8a9a91",
      mist: "#eae8da",
      mistA: 0.9,
      water: { top: "#eae9da", topA: 0.16, deep: "#7e918c", deepA: 0.42, light: "#f8f4e4" },
      ripple: 0.6,
      mistBands: 0.95,
      tree: { mode: "leaf", leaf: ["#93a870", "#7f9a62", "#a9b97c"], density: 0.46, size: 0.85, willow: 22 },
      branch: { mode: "leaf", leaf: ["#9cb277", "#86a366", "#b3c184"], density: 0.34, size: 0.8, willow: 14, willowColor: "#9db373" },
      mtn: { green: "#5b725e", accent: "#8a9870", accent2: "#7a8a60", accentAmt: 0.22 },
      lantern: 0.16,
      rainfall: { count: 80, slant: 1.4, speed: 260, len: 11, alpha: 0.2, color: "#f2f3ea" },
      hook: "\u7EC6\u96E8\u3001\u5782\u67F3\u4E0E\u96FE\uFF0C\u5C71\u8272\u9065\u770B\u8FD1\u5374\u65E0"
    },
    // 3 · 惊蛰 — night thunder, rain, peach blossoms lit rose
    jingzhe: {
      bg: "dark",
      accent: "#eda6a0",
      sky: ["#0c121d", "#172132", "#283348", "#3e3c50"],
      glow: { color: "#6d5878", alpha: 0.38, x: 0.46, y: 0.59, rx: 0.42, ry: 0.22 },
      celestial: { type: "glow", x: 0.745, y: 0.2, r: 0.06, color: "#8e9ac6", alpha: 0.36 },
      clouds: { type: "storm", color: "#3d475e", dark: "#0e1420", cover: 0.95 },
      ink: "#101a24",
      inkLight: "#233040",
      ridgeFar: "#2b3649",
      ridgeMid: "#1d2838",
      mist: "#3b4558",
      mistA: 0.62,
      water: { top: "#4a4e63", topA: 0.18, deep: "#0d1520", deepA: 0.7, light: "#d6c6b4" },
      ripple: 0.72,
      mistBands: 0.7,
      tree: { mode: "blossom", blossom: ["#ea9f9f", "#f6c0b4", "#d97f88", "#f2b0a6"], density: 1.05, size: 0.9 },
      branch: { mode: "blossom", blossom: ["#f0a8a2", "#f8c6b8", "#de8a90"], density: 1, size: 1.15 },
      mtn: { green: "#1b2f2a", accent: "#5b3f48", accent2: "#6a4650", accentAmt: 0.28 },
      lantern: 0.68,
      stove: 0.32,
      smoke: 0.4,
      rainfall: { count: 130, slant: 2.4, speed: 420, len: 20, alpha: 0.3, color: "#a8b4d2" },
      petals: { kind: "petal", count: 8, colors: ["#e8a0a0", "#f4c0b4"], size: 5 },
      lightning: { x: 0.735, top: 0.03, bottom: 0.4, strength: 0.95, color: "#ece4ff" },
      veils: { color: "#080d15", left: 0.34, right: 0.36 },
      hook: "\u591C\u96E8\u521D\u96F7\u3001\u6843\u679D\u5148\u4EAE\u3001\u4EAD\u4E2D\u4E00\u70B9\u6696\u706F"
    },
    // 4 · 春分 — fresh morning, swallows, pink-white blossom, warm sun
    chunfen: {
      bg: "light",
      accent: "#b05f66",
      sky: ["#87b3c9", "#b5cfd3", "#e8e6cf", "#f9ecd3"],
      glow: { color: "#ffe7bd", alpha: 0.52, x: 0.47, y: 0.58, rx: 0.38, ry: 0.21 },
      celestial: { type: "sun", x: 0.468, y: 0.26, r: 0.027, core: "#fff9e6", edge: "#ffd68e", glow: "#ffe2aa", glowA: 0.58 },
      clouds: { type: "fair", color: "#fdf7e8", dark: "#c5d0cc", cover: 0.46 },
      ink: "#294340",
      inkLight: "#4f6c60",
      ridgeFar: "#a6bbba",
      ridgeMid: "#7a9892",
      mist: "#eeeadd",
      mistA: 0.7,
      water: { top: "#f3eedc", topA: 0.14, deep: "#5e7f84", deepA: 0.5, light: "#fff7e2" },
      ripple: 0.52,
      shimmer: { x: 0.468, color: "#ffecc4", strength: 0.72 },
      tree: { mode: "mixed", blossom: ["#f4c8c4", "#f9ddd4", "#eaa8ac"], leaf: ["#7ea66a", "#93b476", "#678f58"], density: 0.72, size: 0.9 },
      branch: { mode: "mixed", blossom: ["#f4cdc6", "#fbe4d8", "#eeb0b0"], leaf: ["#86ac6a", "#98b878"], density: 0.62, size: 1.12 },
      mtn: { green: "#4c6b56", accent: "#86a05e", accent2: "#6f9458", accentAmt: 0.3 },
      lantern: 0.1,
      petals: { kind: "petal", count: 12, colors: ["#f7d2cc", "#fbe6dc", "#eeaeb2"], size: 5 },
      birds: { swallows: 2 },
      hook: "\u53CC\u71D5\u526A\u96FE\u3001\u7C89\u767D\u82B1\u679D\u3001\u6625\u6C34\u521D\u6696"
    },
    // 5 · 清明 — silver rain, white pear blossom, one small warm lamp
    qingming: {
      bg: "light",
      accent: "#5c7a80",
      sky: ["#9bafb9", "#bac7c9", "#dfe2db", "#efeade"],
      glow: { color: "#f6f0e2", alpha: 0.34, x: 0.48, y: 0.58, rx: 0.42, ry: 0.2 },
      celestial: { type: "glow", x: 0.475, y: 0.32, r: 0.05, color: "#f8f2e4", alpha: 0.4 },
      clouds: { type: "overcast", color: "#eaebe4", dark: "#9aa7ab", cover: 0.82 },
      ink: "#33474b",
      inkLight: "#5c7073",
      ridgeFar: "#b5c0c0",
      ridgeMid: "#8b9b9b",
      mist: "#e9e9df",
      mistA: 0.9,
      water: { top: "#e9e9de", topA: 0.16, deep: "#727f84", deepA: 0.44, light: "#faf6ea" },
      ripple: 0.62,
      mistBands: 0.9,
      tree: { mode: "blossom", blossom: ["#f8f5ec", "#ffffff", "#e6e4d8", "#f2eee0"], density: 1.35, size: 0.82, leaf: ["#9db183"], leafAmt: 0.16 },
      branch: { mode: "blossom", blossom: ["#faf7ef", "#ffffff", "#e8e6da"], density: 1.2, size: 1, leaf: ["#a3b688"], leafAmt: 0.14 },
      mtn: { green: "#436055", accent: "#7b946c", accent2: "#91a37a", accentAmt: 0.28 },
      lantern: 0.46,
      boatLantern: 0.4,
      rainfall: { count: 95, slant: 1.2, speed: 300, len: 13, alpha: 0.24, color: "#f4f5ef" },
      petals: { kind: "petal", count: 15, colors: ["#ffffff", "#f4f2e8", "#e8e8dc"], size: 5 },
      hook: "\u68A8\u767D\u5982\u96EA\u3001\u7EC6\u96E8\u5982\u70DF\u3001\u4E00\u70B9\u6696\u706F"
    },
    // 6 · 谷雨 — rain, deep 黛绿, duckweed, lush fresh green
    guyu: {
      bg: "light",
      accent: "#39685a",
      sky: ["#9bafaa", "#b9c7bc", "#dcdfd1", "#ede9d9"],
      glow: { color: "#f2eedb", alpha: 0.34, x: 0.47, y: 0.585, rx: 0.42, ry: 0.2 },
      celestial: { type: "glow", x: 0.475, y: 0.34, r: 0.05, color: "#f6f2de", alpha: 0.36 },
      clouds: { type: "overcast", color: "#e8eadf", dark: "#95a39b", cover: 0.74 },
      ink: "#1f3a34",
      inkLight: "#3f5f52",
      ridgeFar: "#9db2a8",
      ridgeMid: "#6c8a7e",
      mist: "#e4e8da",
      mistA: 0.84,
      water: { top: "#e2e6d8", topA: 0.14, deep: "#4e6a62", deepA: 0.5, light: "#f4f6e4" },
      ripple: 0.64,
      mistBands: 0.85,
      tree: { mode: "leaf", leaf: ["#5f8a52", "#7fa35c", "#476f45", "#93b06a", "#3f6a48"], density: 1.02, size: 0.96 },
      branch: { mode: "leaf", leaf: ["#5f8a52", "#7fa35c", "#476f45", "#93b06a"], density: 0.94, size: 1.12 },
      mtn: { green: "#3a6350", accent: "#71a05c", accent2: "#56884f", accentAmt: 0.38 },
      lantern: 0.12,
      rainfall: { count: 88, slant: 1.7, speed: 350, len: 15, alpha: 0.24, color: "#eef2e8" },
      duckweed: 0.9,
      hook: "\u96E8\u751F\u767E\u8C37\u3001\u6EE1\u6E56\u65B0\u7EFF\u3001\u840D\u59CB\u751F"
    },
    // 7 · 立夏 — bright clear day, deep shade, crisp pavilion reflection, high sun
    lixia: {
      bg: "light",
      accent: "#2f6b58",
      sky: ["#6aa3c6", "#98c1d3", "#d6e3da", "#f6efd9"],
      glow: { color: "#fff0c8", alpha: 0.5, x: 0.75, y: 0.58, rx: 0.36, ry: 0.2 },
      celestial: { type: "sun", x: 0.755, y: 0.135, r: 0.026, core: "#fff8e0", edge: "#ffe2a0", glow: "#ffedbc", glowA: 0.56 },
      clouds: { type: "fair", color: "#fefaf0", dark: "#c2d3d4", cover: 0.52 },
      ink: "#1e3a36",
      inkLight: "#3e6152",
      ridgeFar: "#8fb0ad",
      ridgeMid: "#628a82",
      mist: "#e8eedd",
      mistA: 0.68,
      water: { top: "#e9f0e1", topA: 0.14, deep: "#3d6668", deepA: 0.56, light: "#fafae8" },
      ripple: 0.5,
      shimmer: { x: 0.755, color: "#fff3cf", strength: 0.5 },
      tree: { mode: "leaf", leaf: ["#3f6a48", "#568252", "#2f563c", "#77a05e", "#2a4f38"], density: 1.04, size: 1 },
      branch: { mode: "leaf", leaf: ["#3f6a48", "#568252", "#2f563c", "#77a05e"], density: 0.98, size: 1.16 },
      mtn: { green: "#2f5a48", accent: "#5c8a54", accent2: "#4c7a4a", accentAmt: 0.34 },
      birds: { distant: 3, distantColor: "#f6f4e8" },
      hook: "\u6D53\u836B\u521D\u6210\u3001\u4EAD\u5F71\u5165\u6C34\u3001\u590F\u65E5\u5FFD\u957F"
    },
    // 8 · 小满 — clear summer night, full moon, long path of light, fireflies
    xiaoman: {
      bg: "dark",
      accent: "#f0d9a0",
      sky: ["#0b1424", "#132236", "#1d3247", "#2f4558"],
      glow: { color: "#46596a", alpha: 0.34, x: 0.474, y: 0.6, rx: 0.32, ry: 0.2 },
      celestial: { type: "moon", x: 0.474, y: 0.185, r: 0.031, core: "#f9f3de", edge: "#e8dfc0", glow: "#f2ead0", glowA: 0.52 },
      clouds: { type: "fair", color: "#5c6f86", dark: "#283a50", cover: 0.26 },
      stars: 120,
      ink: "#0e1c26",
      inkLight: "#243d42",
      ridgeFar: "#2e4756",
      ridgeMid: "#1c3340",
      mist: "#3a505c",
      mistA: 0.66,
      water: { top: "#3e5462", topA: 0.2, deep: "#0a1520", deepA: 0.72, light: "#e9e7d2" },
      ripple: 0.46,
      shimmer: { x: 0.474, color: "#f6efd6", strength: 0.95, moon: true },
      tree: { mode: "leaf", leaf: ["#1f3c34", "#2c4f3e", "#16302c", "#3f6448", "#28493a"], density: 1.02, size: 1 },
      branch: { mode: "leaf", leaf: ["#1f3c34", "#2c4f3e", "#16302c", "#3f6448"], density: 0.94, size: 1.14 },
      mtn: { green: "#17332f", accent: "#3a5a44", accent2: "#2c4a3a", accentAmt: 0.28 },
      fireflies: 10,
      lantern: 0.58,
      smoke: 0.2,
      veils: { color: "#070c14", left: 0.36, right: 0.38 },
      hook: "\u7693\u6708\u5F53\u7A7A\u3001\u6E56\u5FC3\u4E00\u5F84\u788E\u94F6\u3001\u8424\u706B\u4E24\u4E09"
    },
    // 9 · 芒种 — warm green rain, mist, wet lush mountain, rain rings
    mangzhong: {
      bg: "light",
      accent: "#4b6e42",
      sky: ["#91a79b", "#b1bfab", "#d7d8bb", "#eee6c3"],
      glow: { color: "#f8ecc0", alpha: 0.42, x: 0.47, y: 0.585, rx: 0.42, ry: 0.21 },
      celestial: { type: "glow", x: 0.475, y: 0.35, r: 0.055, color: "#f9f0cc", alpha: 0.42 },
      clouds: { type: "overcast", color: "#e9e8d0", dark: "#8d9d90", cover: 0.82 },
      ink: "#213c34",
      inkLight: "#42604a",
      ridgeFar: "#a1b3a0",
      ridgeMid: "#6f8c7a",
      mist: "#e6e5c8",
      mistA: 0.88,
      water: { top: "#e6e5c8", topA: 0.16, deep: "#4f6b5c", deepA: 0.5, light: "#f7f3d8" },
      ripple: 0.78,
      mistBands: 0.9,
      tree: { mode: "leaf", leaf: ["#4f7a44", "#6c9248", "#3a6038", "#8aa854", "#5d8440"], density: 1.04, size: 0.98 },
      branch: { mode: "leaf", leaf: ["#4f7a44", "#6c9248", "#3a6038", "#8aa854"], density: 0.96, size: 1.14 },
      mtn: { green: "#3c6444", accent: "#88a84e", accent2: "#6f9448", accentAmt: 0.42 },
      lantern: 0.28,
      boatLantern: 0.22,
      rainfall: { count: 138, slant: 2, speed: 430, len: 17, alpha: 0.28, color: "#f2f1d8" },
      birds: { distant: 3, distantColor: "#43554a" },
      hook: "\u65F6\u96E8\u843D\u7EFF\u3001\u56DB\u91CE\u542B\u70DF\u3001\u96E8\u70B9\u6572\u6E56"
    },
    // 10 · 夏至 — high sun, longest day, blazing shimmer, deep green, halo
    xiazhi: {
      bg: "light",
      accent: "#b45a30",
      sky: ["#64a2c8", "#94c5d6", "#e2ebd9", "#fcf2d4"],
      glow: { color: "#fff2c4", alpha: 0.72, x: 0.47, y: 0.59, rx: 0.42, ry: 0.24 },
      celestial: { type: "sun", x: 0.468, y: 0.125, r: 0.03, core: "#fffbee", edge: "#ffe8a6", glow: "#fff0bc", glowA: 0.8, halo: 1 },
      clouds: { type: "fair", color: "#fffaf0", dark: "#c6d8d8", cover: 0.38 },
      ink: "#1c3a34",
      inkLight: "#3d6350",
      ridgeFar: "#8fb2ac",
      ridgeMid: "#5f8a80",
      mist: "#edf0de",
      mistA: 0.64,
      water: { top: "#eff2e0", topA: 0.14, deep: "#3a6b6a", deepA: 0.52, light: "#fffbe8" },
      ripple: 0.46,
      shimmer: { x: 0.468, color: "#fff8d8", strength: 1.08 },
      tree: { mode: "leaf", leaf: ["#3a6a44", "#54844e", "#2c5838", "#76a45c", "#284f36"], density: 1.05, size: 1 },
      branch: { mode: "leaf", leaf: ["#3a6a44", "#54844e", "#2c5838", "#76a45c"], density: 0.98, size: 1.16 },
      mtn: { green: "#2c5a44", accent: "#5e8e54", accent2: "#4c7c48", accentAmt: 0.4 },
      lotus: 0.45,
      birds: { egrets: 2 },
      lantern: 0,
      hook: "\u65E5\u6677\u81F3\u6781\u3001\u957F\u663C\u65E0\u592E\u3001\u4E00\u6E56\u788E\u91D1"
    },
    // 11 · 小暑 — warm dusk, lotus, fireflies, lanterns, amber water
    xiaoshu: {
      bg: "dark",
      accent: "#eeb07a",
      sky: ["#122030", "#2c3a50", "#78525a", "#d9885c", "#f2aa6c"],
      glow: { color: "#ffb26a", alpha: 0.62, x: 0.46, y: 0.6, rx: 0.3, ry: 0.22 },
      celestial: { type: "sun", x: 0.462, y: 0.46, r: 0.036, core: "#fff2c8", edge: "#ff9a4e", glow: "#ffb060", glowA: 0.82 },
      clouds: { type: "fair", color: "#f0b07a", dark: "#55445c", cover: 0.52 },
      ink: "#16252c",
      inkLight: "#2f4245",
      ridgeFar: "#3d4354",
      ridgeMid: "#29313c",
      mist: "#c08468",
      mistA: 0.52,
      water: { top: "#e8a06a", topA: 0.2, deep: "#15212c", deepA: 0.72, light: "#ffd9a0" },
      ripple: 0.54,
      shimmer: { x: 0.462, color: "#ffd08a", strength: 1.05 },
      tree: { mode: "leaf", leaf: ["#1f3a30", "#2c4a36", "#3a5a3a", "#16281f", "#4c6238"], density: 1.04, size: 1 },
      branch: { mode: "leaf", leaf: ["#1f3a30", "#2c4a36", "#3a5a3a", "#16281f"], density: 0.96, size: 1.14 },
      mtn: { green: "#1c332e", accent: "#8a5a3a", accent2: "#a8643a", accentAmt: 0.24 },
      lotus: 1,
      fireflies: 26,
      fireflyColor: "#f2e58a",
      lantern: 0.95,
      stove: 0.22,
      boatLantern: 0.7,
      smoke: 0.35,
      veils: { color: "#0f0d16", left: 0.42, right: 0.44 },
      hook: "\u6B8B\u9633\u5165\u6C34\u3001\u4EAD\u4EAD\u8377\u82B1\u3001\u8424\u706B\u4E00\u76CF\u4E00\u76CF\u4EAE"
    },
    // 12 · 大暑 — storm: downpour, thunder, whitecaps, wind-torn trees, tiny lamp
    dashu: {
      bg: "dark",
      accent: "#a8c0c0",
      sky: ["#0f151c", "#1c2830", "#33434b", "#566469"],
      glow: { color: "#8a9c9c", alpha: 0.36, x: 0.46, y: 0.59, rx: 0.44, ry: 0.22 },
      celestial: { type: "glow", x: 0.745, y: 0.17, r: 0.07, color: "#8a9cae", alpha: 0.3 },
      clouds: { type: "storm", color: "#3e4c54", dark: "#0c1218", cover: 1 },
      ink: "#0e1a1c",
      inkLight: "#243634",
      ridgeFar: "#2e3d40",
      ridgeMid: "#1f2c2e",
      mist: "#4a5a5c",
      mistA: 0.7,
      water: { top: "#5a6a6a", topA: 0.22, deep: "#0a1316", deepA: 0.74, light: "#d2dcd6" },
      ripple: 1,
      wind: 0.95,
      mistBands: 0.8,
      tree: { mode: "leaf", leaf: ["#16302a", "#244438", "#1d3a30", "#0f241f", "#2c4a3a"], density: 1.05, size: 1 },
      branch: { mode: "leaf", leaf: ["#16302a", "#244438", "#1d3a30", "#0f241f"], density: 0.98, size: 1.14 },
      mtn: { green: "#153029", accent: "#325a44", accent2: "#2a4a3a", accentAmt: 0.26 },
      lantern: 0.62,
      stove: 0.22,
      boatLantern: 0.68,
      smoke: 0.5,
      rainfall: { count: 290, slant: 3.2, speed: 640, len: 28, alpha: 0.34, color: "#c6d2d6" },
      lightning: { x: 0.745, top: 0.02, bottom: 0.38, strength: 0.9, color: "#e8f0ff" },
      veils: { color: "#070b10", left: 0.36, right: 0.38 },
      hook: "\u66B4\u96E8\u503E\u6E56\u3001\u96F7\u8D70\u5C71\u540E\u3001\u767D\u6CE2\u4E0E\u4E00\u76CF\u5C0F\u706F"
    },
    // 13 · 立秋 — first cool light, mostly green, ONE falling golden leaf, distant crows
    liqiu: {
      bg: "light",
      accent: "#9a7135",
      sky: ["#8aacc6", "#b7c8cf", "#e6e2cd", "#f8edd3"],
      glow: { color: "#ffe9b8", alpha: 0.46, x: 0.465, y: 0.585, rx: 0.38, ry: 0.21 },
      celestial: { type: "sun", x: 0.465, y: 0.34, r: 0.028, core: "#fff7dc", edge: "#ffd088", glow: "#ffe2a8", glowA: 0.52 },
      clouds: { type: "fair", color: "#fdf7e6", dark: "#cdd2c8", cover: 0.42 },
      ink: "#274239",
      inkLight: "#4a6654",
      ridgeFar: "#a6b9b0",
      ridgeMid: "#7a9488",
      mist: "#efe9d6",
      mistA: 0.7,
      water: { top: "#f0ecd8", topA: 0.14, deep: "#567270", deepA: 0.5, light: "#fff6de" },
      ripple: 0.5,
      shimmer: { x: 0.465, color: "#ffedc2", strength: 0.7 },
      tree: { mode: "leaf", leaf: ["#4f7444", "#658848", "#7f9448", "#b99a46", "#3f6a40"], density: 0.94, size: 0.98 },
      branch: { mode: "leaf", leaf: ["#4f7444", "#658848", "#7f9448", "#b99a46"], density: 0.86, size: 1.14 },
      mtn: { green: "#3c5c44", accent: "#a0853e", accent2: "#b8903c", accentAmt: 0.16 },
      lantern: 0.1,
      heroLeaf: 1,
      leaves: { kind: "leaf", count: 2, colors: ["#d9a53e", "#c9953a"], size: 6 },
      birds: { crows: 3 },
      hook: "\u4E00\u53F6\u77E5\u79CB\u3001\u65B0\u51C9\u521D\u900F\u3001\u8FDC\u9E26\u6570\u70B9"
    },
    // 14 · 处暑 — dusk wind, torn clouds, blowing leaves, wind-streaked water
    chushu: {
      bg: "light",
      accent: "#b06a3a",
      sky: ["#8494ad", "#b0a5ad", "#e2b894", "#f8d29c"],
      glow: { color: "#ffdca2", alpha: 0.58, x: 0.46, y: 0.59, rx: 0.38, ry: 0.22 },
      celestial: { type: "sun", x: 0.462, y: 0.47, r: 0.032, core: "#fff3ce", edge: "#ffb86a", glow: "#ffc98a", glowA: 0.62 },
      clouds: { type: "wind", color: "#ffd8b0", dark: "#978ea2", cover: 0.58 },
      ink: "#253c3c",
      inkLight: "#486058",
      ridgeFar: "#a2a2a4",
      ridgeMid: "#7c8a88",
      mist: "#f2d9b8",
      mistA: 0.72,
      water: { top: "#f4d9b4", topA: 0.16, deep: "#5a6a74", deepA: 0.52, light: "#fff0d0" },
      ripple: 0.72,
      wind: 0.7,
      shimmer: { x: 0.462, color: "#ffe4b8", strength: 0.82 },
      tree: { mode: "leaf", leaf: ["#5f7a44", "#7f8c44", "#b0953e", "#c9a244", "#4f6a40", "#d4a844"], density: 0.92, size: 0.98 },
      branch: { mode: "leaf", leaf: ["#5f7a44", "#7f8c44", "#b0953e", "#c9a244", "#d4a844"], density: 0.82, size: 1.14 },
      mtn: { green: "#3c5a44", accent: "#b08a40", accent2: "#c99a44", accentAmt: 0.36 },
      lantern: 0.36,
      boatLantern: 0.3,
      fireflies: 3,
      leaves: { kind: "leaf", count: 12, colors: ["#d9a53e", "#c9953a", "#b0953e", "#7f8c44", "#e0b04a"], size: 7 },
      birds: { distant: 2, distantColor: "#4a4448" },
      hook: "\u665A\u98CE\u6536\u6691\u3001\u4E91\u88AB\u98CE\u68B3\u3001\u9EC4\u53F6\u8FC7\u6E56"
    },
    // 15 · 白露 — silver-blue moonlit night, geese past the moon, dew, autumn gold-green
    bailu: {
      bg: "dark",
      accent: "#c9d9dc",
      sky: ["#0b1626", "#142438", "#1f3449", "#30485a"],
      glow: { color: "#435c6c", alpha: 0.36, x: 0.474, y: 0.6, rx: 0.34, ry: 0.2 },
      celestial: { type: "moon", x: 0.474, y: 0.19, r: 0.032, core: "#f9f6ea", edge: "#e6e3ce", glow: "#eef0e0", glowA: 0.56, veil: 0.22 },
      clouds: { type: "fair", color: "#61758a", dark: "#243448", cover: 0.28 },
      stars: 95,
      ink: "#12242c",
      inkLight: "#2c4444",
      ridgeFar: "#2f4a55",
      ridgeMid: "#1c3540",
      mist: "#4b6269",
      mistA: 0.68,
      water: { top: "#3f5a64", topA: 0.2, deep: "#0a1620", deepA: 0.72, light: "#eef0e2" },
      ripple: 0.48,
      shimmer: { x: 0.474, color: "#f4f2e2", strength: 1, moon: true },
      tree: { mode: "leaf", leaf: ["#6f7a3e", "#94934a", "#c2a44e", "#4f6238", "#a8a04a"], density: 0.86, size: 0.94 },
      branch: { mode: "leaf", leaf: ["#6f7a3e", "#94934a", "#c2a44e", "#4f6238"], density: 0.72, size: 1.1 },
      mtn: { green: "#1c3634", accent: "#b08a3c", accent2: "#c9a048", accentAmt: 0.36 },
      lantern: 0.46,
      stove: 0.15,
      fireflies: 3,
      leaves: { kind: "leaf", count: 5, colors: ["#c2a44e", "#a8a04a", "#d4b056"], size: 6 },
      dew: 0.9,
      birds: { geese: 7 },
      veils: { color: "#070c14", left: 0.36, right: 0.38 },
      hook: "\u6708\u6EE1\u971C\u5929\u3001\u96C1\u5B57\u6A2A\u7A7A\u3001\u9732\u767D\u5982\u94F6"
    },
    // 16 · 秋分 — golden afternoon, half-red half-green mountain, sun + pale moon, drifting leaves
    qiufen: {
      bg: "light",
      accent: "#b34a2e",
      sky: ["#8aa4bd", "#b7c1c6", "#ecd9b8", "#fae3b8"],
      glow: { color: "#ffe2a8", alpha: 0.58, x: 0.45, y: 0.59, rx: 0.38, ry: 0.22 },
      celestial: { type: "sun", x: 0.452, y: 0.475, r: 0.032, core: "#fff1ca", edge: "#ffb25e", glow: "#ffc27a", glowA: 0.68 },
      clouds: { type: "fair", color: "#fff0d2", dark: "#c2b8b8", cover: 0.36 },
      moon: { x: 0.752, y: 0.175, r: 0.025, core: "#f9f5e8", edge: "#ece6d2", glow: "#f2ecd8", glowA: 0.3, alpha: 0.8 },
      ink: "#2a3c35",
      inkLight: "#4f5f44",
      ridgeFar: "#a9b0a8",
      ridgeMid: "#7d8c7c",
      mist: "#f2e4c8",
      mistA: 0.7,
      water: { top: "#f6e4c2", topA: 0.16, deep: "#5a6c68", deepA: 0.5, light: "#fff2d2" },
      ripple: 0.5,
      shimmer: { x: 0.452, color: "#ffe9c0", strength: 0.9 },
      tree: { mode: "leaf", leaf: ["#d9a03a", "#c9a244", "#8f9a4a", "#6f8244", "#b98a3e"], leafLeft: ["#b23a2a", "#c95a2f", "#d9753a", "#8f2e24", "#e08a3a"], density: 0.98, size: 1 },
      branch: { mode: "leaf", leaf: ["#d9a03a", "#c95a2f", "#b23a2a", "#c9a244", "#e08a3a"], density: 0.86, size: 1.14 },
      mtn: { green: "#3f5c44", accent: "#b23a2a", accent2: "#d98a3a", accentAmt: 0.55, half: true, greenLeft: "#4a6444" },
      lantern: 0.14,
      leaves: { kind: "maple", count: 13, colors: ["#b23a2a", "#c95a2f", "#d98a3a", "#d9a03a", "#e0b04a"], size: 8 },
      hook: "\u4E00\u5C71\u5206\u79CB\u8272\uFF0C\u534A\u67AB\u534A\u9752\uFF1B\u65E5\u6708\u540C\u5929\uFF0C\u53F6\u843D\u5982\u91D1"
    },
    // 17 · 寒露 — crisp blue-gold, crimson maples, yellow chrysanthemums by the pavilion
    hanlu: {
      bg: "light",
      accent: "#b23a2a",
      sky: ["#7ba6c6", "#a7c2cf", "#e4e3d0", "#f9eed6"],
      glow: { color: "#ffe9bc", alpha: 0.46, x: 0.47, y: 0.585, rx: 0.38, ry: 0.21 },
      celestial: { type: "sun", x: 0.468, y: 0.3, r: 0.028, core: "#fff8e0", edge: "#ffd28c", glow: "#ffe4b0", glowA: 0.52 },
      clouds: { type: "fair", color: "#fdf7e8", dark: "#c6d0d0", cover: 0.36 },
      ink: "#293f38",
      inkLight: "#4c6350",
      ridgeFar: "#a8b8b0",
      ridgeMid: "#7b9086",
      mist: "#f0ecdc",
      mistA: 0.68,
      water: { top: "#f2efdd", topA: 0.14, deep: "#4d6a6e", deepA: 0.52, light: "#fff7e2" },
      ripple: 0.5,
      shimmer: { x: 0.468, color: "#ffefc8", strength: 0.72 },
      tree: { mode: "leaf", leaf: ["#b02f26", "#c9472c", "#d96a32", "#8e2a24", "#e08a3a"], density: 1, size: 1 },
      branch: { mode: "leaf", leaf: ["#b02f26", "#c9472c", "#d96a32", "#8e2a24", "#e08a3a"], density: 0.84, size: 1.14 },
      mtn: { green: "#3a5244", accent: "#b33a28", accent2: "#d98a3a", accentAmt: 0.62 },
      lantern: 0.2,
      chrysanthemum: 1,
      leaves: { kind: "maple", count: 15, colors: ["#b02f26", "#c9472c", "#d96a32", "#e08a3a", "#8e2a24"], size: 8 },
      hook: "\u971C\u67AB\u7EA2\u900F\u3001\u83CA\u6709\u9EC4\u534E\u3001\u79CB\u6C14\u6E05\u51BD"
    },
    // 18 · 霜降 — pale cold morning, frost on every edge, last red leaves, low weak sun
    shuangjiang: {
      bg: "light",
      accent: "#566e82",
      sky: ["#8ea2b6", "#b3c0c9", "#dfdcd2", "#f4e9d2"],
      glow: { color: "#ffe8c0", alpha: 0.46, x: 0.465, y: 0.59, rx: 0.38, ry: 0.21 },
      celestial: { type: "sun", x: 0.463, y: 0.47, r: 0.03, core: "#fff4dc", edge: "#ffcf98", glow: "#ffe0b8", glowA: 0.52 },
      clouds: { type: "fair", color: "#f6f1e2", dark: "#a9b2b8", cover: 0.58 },
      ink: "#2c3f44",
      inkLight: "#54686a",
      ridgeFar: "#b0bcc0",
      ridgeMid: "#849596",
      mist: "#eae9e2",
      mistA: 0.88,
      snow: 0.1,
      frost: 0.9,
      snowColor: "#f4f8fb",
      snowShadow: "#c0cedb",
      water: { top: "#eceae0", topA: 0.16, deep: "#5a7078", deepA: 0.48, light: "#f9f7ee" },
      ripple: 0.52,
      mistBands: 0.9,
      shimmer: { x: 0.463, color: "#ffe9c6", strength: 0.6 },
      tree: { mode: "leaf", leaf: ["#b03a2a", "#c9582f", "#d9823a", "#8f3a2a", "#d9a04a"], density: 0.46, size: 0.94 },
      branch: { mode: "leaf", leaf: ["#b03a2a", "#c9582f", "#d9823a", "#8f3a2a"], density: 0.34, size: 1.12 },
      mtn: { green: "#3c5048", accent: "#b0452e", accent2: "#c98a3a", accentAmt: 0.42 },
      lantern: 0.26,
      leaves: { kind: "maple", count: 9, colors: ["#b03a2a", "#c9582f", "#d9823a", "#d9a04a"], size: 8 },
      hook: "\u971C\u843D\u679D\u5934\u5982\u672A\u8D70\u7684\u6708\u5149\uFF0C\u6B8B\u67AB\u51E0\u70B9\uFF0C\u6668\u5BD2\u6599\u5CED"
    },
    // 19 · 立冬 — cold dusk, first ice, hearth fire in the pavilion, sparse last leaves
    lidong: {
      bg: "dark",
      accent: "#e8a465",
      sky: ["#0c1926", "#142638", "#243e51", "#3e5862"],
      glow: { color: "#c98a5a", alpha: 0.28, x: 0.46, y: 0.6, rx: 0.34, ry: 0.2 },
      celestial: { type: "moon", x: 0.748, y: 0.16, r: 0.022, core: "#ece8d4", edge: "#d8d4c0", glow: "#e4e0cc", glowA: 0.28, crescent: true },
      clouds: { type: "fair", color: "#3a4c60", dark: "#132030", cover: 0.34 },
      stars: 78,
      ink: "#0e1c24",
      inkLight: "#263c42",
      ridgeFar: "#243a48",
      ridgeMid: "#162a34",
      mist: "#3a505a",
      mistA: 0.68,
      water: { top: "#3d5560", topA: 0.22, deep: "#09131a", deepA: 0.74, light: "#d8d4c4" },
      ripple: 0.52,
      ice: 0.56,
      mistBands: 0.75,
      tree: { mode: "leaf", leaf: ["#c96a2f", "#d98a3a", "#b04a28", "#9a8a4a"], density: 0.3, size: 0.92 },
      branch: { mode: "leaf", leaf: ["#c96a2f", "#d98a3a", "#b04a28"], density: 0.22, size: 1.1 },
      mtn: { green: "#17302f", accent: "#8a5a34", accent2: "#a8643a", accentAmt: 0.26 },
      lantern: 0.56,
      stove: 1,
      boatLantern: 0.2,
      smoke: 0.95,
      leaves: { kind: "maple", count: 5, colors: ["#c96a2f", "#d98a3a", "#b04a28"], size: 8 },
      veils: { color: "#070c12", left: 0.36, right: 0.38 },
      hook: "\u6C34\u59CB\u51B0\u3001\u7089\u706B\u521D\u7EA2\u3001\u6700\u540E\u51E0\u7247\u79CB\u53F6"
    },
    // 20 · 小雪 — pale overcast, light snow, white edging every branch, steel water
    xiaoxue: {
      bg: "light",
      accent: "#586d82",
      sky: ["#98a3b2", "#b6bdc8", "#dadbdc", "#f0ece3"],
      glow: { color: "#f6f1e4", alpha: 0.32, x: 0.47, y: 0.59, rx: 0.42, ry: 0.2 },
      celestial: { type: "glow", x: 0.47, y: 0.34, r: 0.055, color: "#f8f4ea", alpha: 0.42 },
      clouds: { type: "overcast", color: "#e6e6e8", dark: "#98a0aa", cover: 0.88 },
      ink: "#2f3d49",
      inkLight: "#5a6772",
      ridgeFar: "#aeb7c0",
      ridgeMid: "#84909b",
      mist: "#e7e7e7",
      mistA: 0.9,
      snow: 0.27,
      frost: 0.72,
      snowColor: "#f4f7fa",
      snowShadow: "#bccad8",
      ice: 0.16,
      water: { top: "#e8e8e6", topA: 0.18, deep: "#5c6c78", deepA: 0.46, light: "#f8f8f6" },
      ripple: 0.56,
      mistBands: 0.9,
      tree: { mode: "leaf", leaf: ["#8f3a2a", "#a84a30", "#6f5a3a"], density: 0.16, size: 0.86 },
      branch: { mode: "leaf", leaf: ["#8f3a2a", "#a84a30", "#6f5a3a"], density: 0.12, size: 1 },
      mtn: { green: "#31434c", accent: "#8a5a3a", accent2: "#7a5a40", accentAmt: 0.16 },
      lantern: 0.38,
      stove: 0.34,
      smoke: 0.45,
      snowfall: { count: 44, size: 2.4, speed: 34, wind: 10 },
      hook: "\u96EA\u672A\u94FA\u6EE1\uFF0C\u53EA\u7ED9\u679D\u5934\u63CF\u4E00\u4E2A\u8FB9"
    },
    // 21 · 大雪 — THE hero: blue dusk, heavy snow, snow-laden tree & roof, ONE warm lantern
    daxue: {
      bg: "dark",
      accent: "#eab77a",
      sky: ["#0b1320", "#15263c", "#263f56", "#3b5569"],
      glow: { color: "#6f8296", alpha: 0.26, x: 0.46, y: 0.6, rx: 0.4, ry: 0.22 },
      celestial: null,
      clouds: { type: "snow", color: "#3c4e64", dark: "#131e2e", cover: 0.8 },
      stars: 22,
      ink: "#0d1926",
      inkLight: "#22364a",
      ridgeFar: "#566b82",
      ridgeMid: "#3a4f66",
      mist: "#5d7289",
      mistA: 0.64,
      snow: 0.95,
      snowColor: "#e9eff7",
      snowShadow: "#a9bfd6",
      ice: 0.28,
      water: { top: "#4d6379", topA: 0.22, deep: "#09141f", deepA: 0.74, light: "#eaf0f7" },
      ripple: 0.46,
      mistBands: 0.75,
      tree: { mode: "none", leaf: ["#1a2c38"], density: 0, snow: 1 },
      branch: { mode: "none", density: 0, snow: 1 },
      mtn: { green: "#1a2c38", accent: "#3a4a55", accent2: "#2c3c48", accentAmt: 0.1 },
      lantern: 1,
      stove: 0.36,
      boatLantern: 0,
      smoke: 0.5,
      snowfall: { count: 92, size: 2.8, speed: 42, wind: 18 },
      veils: { color: "#050a12", left: 0.34, right: 0.36 },
      hook: "\u665A\u6765\u5929\u6B32\u96EA\uFF0C\u4E00\u706F\u5982\u8C46\uFF0C\u66FF\u5C71\u7B49\u4EBA"
    },
    // 22 · 冬至 — longest night: deep stars + Milky Way, full snow, hearth & lantern, frozen lake
    dongzhi: {
      bg: "dark",
      accent: "#f0c98a",
      sky: ["#060c16", "#0c1727", "#15263c", "#243a50"],
      glow: { color: "#3b5066", alpha: 0.28, x: 0.46, y: 0.6, rx: 0.4, ry: 0.2 },
      celestial: { type: "moon", x: 0.748, y: 0.165, r: 0.023, core: "#f2ecd6", edge: "#e2dcc6", glow: "#ece6cc", glowA: 0.28, crescent: true },
      clouds: { type: "fair", color: "#253a52", dark: "#0b1524", cover: 0.24 },
      stars: 190,
      milkyway: 0.75,
      ink: "#0b1622",
      inkLight: "#1e3246",
      ridgeFar: "#33485e",
      ridgeMid: "#253a50",
      mist: "#3a4e64",
      mistA: 0.66,
      snow: 0.9,
      snowColor: "#e5edf7",
      snowShadow: "#9fb6ce",
      ice: 0.62,
      water: { top: "#2f455c", topA: 0.24, deep: "#060d17", deepA: 0.78, light: "#e8eef8" },
      ripple: 0.4,
      mistBands: 0.62,
      tree: { mode: "none", leaf: ["#16283a"], density: 0, snow: 0.92 },
      branch: { mode: "none", density: 0, snow: 0.92 },
      mtn: { green: "#142430", accent: "#2c3e4a", accent2: "#263844", accentAmt: 0.1 },
      lantern: 0.82,
      stove: 1,
      boatLantern: 0,
      smoke: 0.85,
      snowfall: { count: 12, size: 2, speed: 16, wind: 6 },
      veils: { color: "#04070d", left: 0.36, right: 0.38 },
      hook: "\u4E00\u5E74\u6700\u957F\u591C\uFF1A\u661F\u6CB3\u5782\u91CE\u3001\u7089\u706B\u4E0E\u4EBA\u95F4\u7684\u706F"
    },
    // 23 · 小寒 — bright cold morning, magpie on the snowy branch, nest, snow puff, pale sun
    xiaohan: {
      bg: "light",
      accent: "#3f566b",
      sky: ["#87aecf", "#b2ccd9", "#e6e6da", "#f9eed4"],
      glow: { color: "#ffe9bc", alpha: 0.5, x: 0.46, y: 0.59, rx: 0.38, ry: 0.21 },
      celestial: { type: "sun", x: 0.465, y: 0.38, r: 0.03, core: "#fff9e6", edge: "#ffd28c", glow: "#ffe6b4", glowA: 0.56 },
      clouds: { type: "fair", color: "#fbf7ec", dark: "#c6d2d8", cover: 0.36 },
      ink: "#243a44",
      inkLight: "#48606a",
      ridgeFar: "#a9bcc8",
      ridgeMid: "#7e96a2",
      mist: "#eceae2",
      mistA: 0.72,
      snow: 0.62,
      snowColor: "#f5f9fc",
      snowShadow: "#b9c9da",
      ice: 0.42,
      water: { top: "#e8ecec", topA: 0.16, deep: "#4f6a78", deepA: 0.5, light: "#fbfaf2" },
      ripple: 0.5,
      shimmer: { x: 0.465, color: "#fff2ce", strength: 0.56 },
      tree: { mode: "none", leaf: ["#2a3c48"], density: 0, snow: 0.9 },
      branch: { mode: "none", density: 0, snow: 0.95 },
      mtn: { green: "#34505a", accent: "#8a6a44", accent2: "#7a6040", accentAmt: 0.12 },
      lantern: 0.42,
      stove: 0.36,
      smoke: 0.35,
      snowfall: { count: 14, size: 2, speed: 24, wind: 8 },
      birds: { magpie: true },
      nest: 0.9,
      hook: "\u9E4A\u7ACB\u96EA\u679D\uFF0C\u4E00\u58F0\u9E23\uFF0C\u6296\u843D\u4E00\u6811\u788E\u96EA"
    },
    // 24 · 大寒 — pale icy overcast, old snow + new snow, icicles, ice-covered lake, veiled sun
    dahan: {
      bg: "light",
      accent: "#4a5e74",
      sky: ["#909fae", "#b1bbc4", "#d6d8d8", "#eeeade"],
      glow: { color: "#f8eed8", alpha: 0.36, x: 0.46, y: 0.59, rx: 0.42, ry: 0.21 },
      celestial: { type: "sun", x: 0.465, y: 0.44, r: 0.032, core: "#fff6e2", edge: "#f4d9a8", glow: "#fbe9c8", glowA: 0.42, alpha: 0.62, veil: 0.42 },
      clouds: { type: "overcast", color: "#e7e7e3", dark: "#959ea8", cover: 0.88 },
      ink: "#2a3c48",
      inkLight: "#556572",
      ridgeFar: "#aeb9c2",
      ridgeMid: "#84929d",
      mist: "#e6e7e6",
      mistA: 0.9,
      snow: 1,
      snowColor: "#f7fafd",
      snowShadow: "#b6c6d8",
      ice: 0.84,
      water: { top: "#e4e6e6", topA: 0.18, deep: "#566a78", deepA: 0.48, light: "#fafbfa" },
      ripple: 0.44,
      mistBands: 0.92,
      shimmer: { x: 0.465, color: "#fff3d8", strength: 0.42 },
      tree: { mode: "none", leaf: ["#2c3e4a"], density: 0, snow: 1 },
      branch: { mode: "none", density: 0, snow: 1 },
      mtn: { green: "#2f444f", accent: "#6f6a5a", accent2: "#5c6470", accentAmt: 0.1 },
      lantern: 0.56,
      stove: 0.9,
      boatLantern: 0,
      smoke: 1,
      icicles: 1,
      snowfall: { count: 76, size: 2.6, speed: 36, wind: 14 },
      hook: "\u65E7\u96EA\u672A\u6D88\u65B0\u96EA\u53C8\u81F3\uFF0C\u6A90\u4E0B\u51B0\u51CC\uFF0C\u7089\u70DF\u672A\u6B47"
    }
  };
  var _confCache = /* @__PURE__ */ new Map();
  function getTermArt(id) {
    if (_confCache.has(id)) return _confCache.get(id);
    const raw = TERMS_ART[id] || TERMS_ART.qingming;
    const conf = mergeDeep(DEFAULTS, raw);
    conf.id = id;
    _confCache.set(id, conf);
    return conf;
  }
  function getTermMeta(id) {
    const c = getTermArt(id);
    return { bg: c.bg, accent: c.accent, ink: "#1a2320", paper: "#f3eee2" };
  }
  function listTermIds() {
    return Object.keys(TERMS_ART);
  }
  function makeView(Wd, Hd) {
    const aspect = Wd / Hd;
    const portrait = aspect < 1.12;
    const x0 = portrait ? 380 : 0;
    const x1 = portrait ? 1300 : 1600;
    return { Wd, Hd, x0, x1, sx: Wd / (x1 - x0), sy: Hd / 900, portrait };
  }
  function applyDesign(ctx, view) {
    ctx.setTransform(view.sx, 0, 0, view.sy, -view.x0 * view.sx, 0);
  }
  function designToDevice(view, x, y) {
    return [(x - view.x0) * view.sx, y * view.sy];
  }
  function cssToDesign(view, x, y, cssW, cssH) {
    return [view.x0 + x / cssW * (view.x1 - view.x0), y / cssH * 900];
  }
  function mkCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function softBlob(ctx, x, y, rx, ry, color, alpha, mid = 0.5) {
    if (alpha <= 1e-3 || rx <= 0.01 || ry <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, rgba(color, alpha));
    g.addColorStop(clamp(mid, 0.05, 0.95), rgba(color, alpha * 0.55));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  var RIDGE_CTRL = {
    farBack: [[0, 505], [40, 497], [90, 486], [150, 470], [210, 458], [270, 448], [330, 442], [380, 450], [440, 468], [500, 492], [560, 515], [620, 535], [700, 544], [760, 548]],
    farLeft: [[0, 520], [50, 510], [100, 500], [150, 488], [200, 475], [250, 464], [300, 456], [340, 458], [380, 468], [420, 480], [460, 496], [500, 514], [540, 532], [590, 544], [640, 548]],
    farRight: [[1180, 544], [1230, 530], [1280, 514], [1330, 498], [1380, 486], [1430, 482], [1470, 486], [1510, 496], [1550, 506], [1600, 512]],
    midLeft: [[470, 544], [520, 530], [560, 512], [600, 494], [640, 478], [680, 464], [715, 452], [750, 443], [785, 440], [820, 448], [850, 466], [880, 490], [910, 516], [945, 538], [990, 544], [1030, 548]],
    midRight: [[1080, 544], [1120, 530], [1160, 518], [1200, 506], [1240, 500], [1275, 504], [1310, 516], [1345, 530], [1385, 542], [1430, 546]],
    main: [[690, 544], [720, 540], [750, 528], [778, 508], [800, 488], [818, 466], [834, 444], [848, 420], [860, 398], [870, 380], [880, 362], [890, 350], [900, 352], [910, 362], [918, 376], [928, 368], [938, 358], [950, 344], [962, 324], [974, 300], [986, 274], [998, 248], [1008, 224], [1016, 208], [1022, 198], [1028, 202], [1034, 220], [1042, 240], [1052, 258], [1062, 274], [1072, 292], [1080, 312], [1088, 330], [1098, 344], [1108, 354], [1118, 360], [1128, 362], [1138, 370], [1148, 386], [1160, 404], [1174, 426], [1192, 452], [1214, 480], [1240, 508], [1270, 528], [1302, 540], [1340, 544], [1400, 546]]
  };
  var APEX = { x: 1022, y: 198 };
  function catmull(points, step = 3) {
    const out = [];
    const n = points.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(n - 1, i + 2)];
      const seg = Math.max(2, Math.ceil((p2[0] - p1[0]) / step));
      for (let j = 0; j < seg; j++) {
        const t = j / seg, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, y]);
      }
    }
    out.push(points[n - 1].slice());
    return out;
  }
  function buildRidge(key, opts = {}) {
    const base = catmull(RIDGE_CTRL[key], 2.5);
    const amp = opts.amp ?? 2.2;
    const freq = opts.freq ?? 0.035;
    const seed = opts.seed ?? 17;
    const jag = opts.jag ?? 0.4;
    const ys = base.map(([x, y]) => {
      let yy = y;
      const edge = Math.min(1, Math.min(x - base[0][0], base[base.length - 1][0] - x) / 40);
      const e = clamp(edge, 0, 1);
      yy += e * (noise1(x * freq, seed) * amp + noise1(x * freq * 3.1, seed + 5) * amp * jag);
      return [x, yy];
    });
    return ys;
  }
  var _profiles = (() => {
    const p = {
      farBack: buildRidge("farBack", { amp: 2.6, freq: 0.026, seed: 3, jag: 0.3 }),
      farLeft: buildRidge("farLeft", { amp: 2.4, freq: 0.03, seed: 8, jag: 0.35 }),
      farRight: buildRidge("farRight", { amp: 2.6, freq: 0.028, seed: 11, jag: 0.35 }),
      midLeft: buildRidge("midLeft", { amp: 3.6, freq: 0.034, seed: 23, jag: 0.45 }),
      midRight: buildRidge("midRight", { amp: 3.4, freq: 0.034, seed: 29, jag: 0.45 }),
      main: buildRidge("main", { amp: 4.2, freq: 0.03, seed: 41, jag: 0.5 })
    };
    for (const k of Object.keys(p)) {
      const arr = p[k];
      p[k + "Y"] = (x) => {
        if (x <= arr[0][0]) return arr[0][1];
        if (x >= arr[arr.length - 1][0]) return arr[arr.length - 1][1];
        let lo = 0, hi = arr.length - 1;
        while (hi - lo > 1) {
          const mid = lo + hi >> 1;
          if (arr[mid][0] <= x) lo = mid;
          else hi = mid;
        }
        const a = arr[lo], b = arr[hi];
        const t = (x - a[0]) / Math.max(1e-6, b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * t;
      };
    }
    return p;
  })();
  var mainY = (x) => _profiles.mainY(x);
  var TREE = {
    trunk: { pts: [[1046, 688], [1043, 676], [1038, 662], [1033, 650], [1032, 640]], widths: [17, 14, 11, 8.5, 7] },
    limbs: [
      { pts: [[1032, 644], [1014, 630], [994, 612], [976, 592], [962, 568], [953, 548]], widths: [7.5, 6.4, 5.2, 4.2, 3, 1.5] },
      { pts: [[1033, 642], [1026, 622], [1018, 600], [1010, 578], [1005, 556], [1e3, 542]], widths: [6.4, 5.4, 4.4, 3.4, 2.6, 1.2] },
      { pts: [[1038, 643], [1046, 622], [1052, 600], [1058, 578], [1064, 558], [1068, 544]], widths: [6.2, 5.2, 4.2, 3.2, 2.2, 1.2] },
      { pts: [[1044, 650], [1064, 640], [1086, 630], [1104, 620], [1118, 610]], widths: [6.4, 5.2, 4, 3, 1.4] },
      { pts: [[1040, 660], [1016, 656], [992, 652], [970, 648]], widths: [4.2, 3.6, 2.6, 1.3] },
      { pts: [[1005, 556], [991, 562], [976, 560], [963, 552]], widths: [2.6, 2, 1.5, 0.9] },
      { pts: [[976, 592], [960, 584], [943, 580], [927, 582]], widths: [2.6, 2, 1.4, 0.9] },
      { pts: [[962, 568], [946, 560], [931, 550]], widths: [2.6, 1.8, 1] },
      { pts: [[1018, 600], [1002, 590], [990, 576], [982, 558]], widths: [2.6, 2, 1.4, 0.9] },
      { pts: [[1058, 578], [1046, 564], [1040, 548]], widths: [2.4, 1.8, 1] },
      { pts: [[1064, 558], [1080, 546], [1096, 538]], widths: [2.2, 1.6, 0.9] },
      { pts: [[1104, 620], [1098, 602], [1096, 586]], widths: [2.6, 1.9, 1] },
      { pts: [[1118, 610], [1134, 592], [1144, 574]], widths: [2.6, 1.8, 1] },
      { pts: [[1118, 610], [1130, 616], [1142, 614]], widths: [2, 1.5, 0.8] },
      { pts: [[992, 652], [980, 638], [974, 624]], widths: [2.4, 1.8, 1] },
      { pts: [[970, 648], [952, 640], [941, 630]], widths: [2, 1.5, 0.8] },
      { pts: [[1040, 548], [1028, 535], [1022, 525]], widths: [1.8, 1.4, 0.8] },
      { pts: [[1096, 538], [1112, 528], [1126, 524]], widths: [1.8, 1.3, 0.8] }
    ],
    clusters: [
      { x: 952, y: 548, r: 40 },
      { x: 988, y: 532, r: 42 },
      { x: 1024, y: 520, r: 44 },
      { x: 1062, y: 532, r: 42 },
      { x: 1100, y: 552, r: 38 },
      { x: 1136, y: 586, r: 32 },
      { x: 932, y: 580, r: 32 },
      { x: 966, y: 606, r: 34 },
      { x: 1004, y: 590, r: 40 },
      { x: 1044, y: 584, r: 42 },
      { x: 1086, y: 592, r: 38 },
      { x: 1122, y: 606, r: 32 },
      { x: 974, y: 562, r: 34 },
      { x: 1010, y: 552, r: 42 },
      { x: 1056, y: 554, r: 42 },
      { x: 1092, y: 570, r: 36 },
      { x: 940, y: 608, r: 26 },
      { x: 1064, y: 612, r: 34 },
      { x: 1128, y: 560, r: 30 },
      { x: 1028, y: 604, r: 38 }
    ],
    tips: [[927, 582], [931, 550], [963, 552], [982, 558], [1e3, 542], [1040, 548], [1068, 544], [1096, 538], [1126, 524], [1096, 586], [1144, 574], [1142, 614], [974, 624], [941, 630], [1040, 548], [1022, 525]]
  };
  var BRANCH = {
    limbs: [
      { pts: [[470, -12], [486, 20], [508, 42], [542, 58], [584, 68], [630, 76], [678, 86], [724, 100], [764, 118], [798, 138], [826, 158], [846, 172]], widths: [9.6, 8.2, 7, 6, 5.2, 4.5, 3.8, 3.1, 2.4, 1.8, 1.2, 0.7] },
      { pts: [[542, 58], [538, 36], [540, 16], [546, 2]], widths: [3.4, 2.6, 1.8, 0.8] },
      { pts: [[584, 68], [600, 48], [622, 34], [648, 26], [674, 22]], widths: [3.2, 2.6, 2, 1.4, 0.7] },
      { pts: [[630, 76], [638, 102], [642, 126], [646, 148], [654, 164]], widths: [3, 2.4, 1.8, 1.2, 0.7] },
      { pts: [[678, 86], [682, 62], [690, 42], [702, 26]], widths: [2.8, 2.2, 1.6, 0.8] },
      { pts: [[724, 100], [738, 80], [750, 58], [758, 36]], widths: [2.6, 2, 1.4, 0.7] },
      { pts: [[540, 16], [522, 6], [508, 2]], widths: [1.8, 1.2, 0.6] },
      { pts: [[622, 34], [630, 20], [642, 10]], widths: [1.6, 1.1, 0.6] },
      { pts: [[738, 80], [762, 70], [782, 58]], widths: [1.8, 1.3, 0.7] },
      { pts: [[764, 118], [792, 116], [812, 112]], widths: [2, 1.4, 0.7] },
      { pts: [[798, 138], [816, 132], [832, 124]], widths: [1.6, 1.1, 0.6] },
      { pts: [[808, 148], [820, 168], [834, 178]], widths: [1.6, 1.1, 0.6] }
    ],
    clusters: [
      { x: 674, y: 22, r: 21 },
      { x: 648, y: 28, r: 20 },
      { x: 622, y: 36, r: 20 },
      { x: 600, y: 48, r: 18 },
      { x: 546, y: 6, r: 20 },
      { x: 540, y: 18, r: 18 },
      { x: 510, y: 44, r: 18 },
      { x: 584, y: 68, r: 20 },
      { x: 640, y: 104, r: 20 },
      { x: 646, y: 148, r: 20 },
      { x: 656, y: 164, r: 18 },
      { x: 688, y: 44, r: 20 },
      { x: 702, y: 26, r: 20 },
      { x: 758, y: 38, r: 20 },
      { x: 746, y: 78, r: 20 },
      { x: 724, y: 100, r: 18 },
      { x: 782, y: 60, r: 18 },
      { x: 768, y: 118, r: 18 },
      { x: 812, y: 112, r: 18 },
      { x: 832, y: 126, r: 18 },
      { x: 834, y: 174, r: 18 },
      { x: 846, y: 170, r: 16 },
      { x: 474, y: 8, r: 16 },
      { x: 500, y: 52, r: 18 }
    ],
    tips: [[546, 2], [508, 2], [538, 36], [674, 22], [648, 26], [642, 10], [654, 164], [646, 148], [702, 26], [758, 36], [782, 58], [812, 112], [832, 124], [834, 178], [846, 172], [470, 4]]
  };
  var ISLAND_TOP = [[928, 719], [948, 711], [968, 703], [990, 697], [1014, 692], [1042, 687], [1066, 684], [1090, 681], [1120, 680], [1150, 680], [1180, 682], [1205, 686], [1230, 692], [1250, 700], [1266, 710], [1277, 719]];
  var ISLAND_BOTTOM = [[1270, 723], [1240, 722], [1200, 723], [1150, 724], [1100, 723], [1050, 724], [1e3, 724], [960, 723], [936, 721]];
  function limbSamples(pts, widths, step = 5) {
    const out = [];
    const n = pts.length;
    const wAt = (i) => widths[Math.min(i, widths.length - 1)];
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      const w0 = wAt(Math.max(0, i - 1)), w1 = wAt(i), w2 = wAt(i + 1), w3 = wAt(Math.min(n - 1, i + 2));
      const seg = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
      for (let j = 0; j < seg; j++) {
        const t = j / seg, t2 = t * t, t3 = t2 * t;
        const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push({
          x: cr(p0[0], p1[0], p2[0], p3[0]),
          y: cr(p0[1], p1[1], p2[1], p3[1]),
          w: Math.max(0.25, cr(w0, w1, w2, w3))
        });
      }
    }
    const last = pts[n - 1];
    out.push({ x: last[0], y: last[1], w: Math.max(0.25, widths[widths.length - 1]) });
    for (let i = 0; i < out.length; i++) {
      const a = out[Math.max(0, i - 1)], c = out[Math.min(out.length - 1, i + 1)];
      const dx = c.x - a.x, dy = c.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      out[i].tx = dx / d;
      out[i].ty = dy / d;
      out[i].nx = -dy / d;
      out[i].ny = dx / d;
    }
    return out;
  }
  function drawLimb(ctx, pts, widths, opts) {
    const s = limbSamples(pts, widths, opts.step || 5);
    const n = s.length;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = s[i];
      const x = p.x + p.nx * p.w * 0.5, y = p.y + p.ny * p.w * 0.5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = n - 1; i >= 0; i--) {
      const p = s[i];
      ctx.lineTo(p.x - p.nx * p.w * 0.5, p.y - p.ny * p.w * 0.5);
    }
    ctx.closePath();
    ctx.fillStyle = opts.color;
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.fill();
    ctx.globalAlpha = 1;
    if (opts.rim && (opts.rimAlpha ?? 0) > 0.01) {
      ctx.strokeStyle = rgba(opts.rim, opts.rimAlpha);
      ctx.lineWidth = opts.rimWidth || 1.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < n; i++) {
        const p = s[i];
        const up = opts.rimSide === "down" ? p.ny > 0 ? 1 : -1 : p.ny > 0 ? -1 : 1;
        const x = p.x + p.nx * up * p.w * 0.42, y = p.y + p.ny * up * p.w * 0.42;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    if (opts.snow && opts.snow > 0.02) {
      drawSnowStrip(ctx, s, opts.snow, opts.snowColor || "#f2f6fa", opts.snowShadow || "#b9c8d8", opts.seed || 1);
    }
    return s;
  }
  function drawSnowStrip(ctx, s, amt, color, shadow, seed) {
    const n = s.length;
    const up = (p) => p.ny > 0 ? -1 : 1;
    const top = [], bot = [], thick = [];
    for (let i = 0; i < n; i++) {
      const p = s[i];
      const u = up(p);
      const ex = p.x + p.nx * u * p.w * 0.5, ey = p.y + p.ny * u * p.w * 0.5;
      top.push([ex, ey]);
      const t = Math.min(p.w * 0.74 + 1.1, (0.9 + 3.8 * amt) * (0.55 + 0.9 * (0.5 + 0.5 * noise1(i * 0.38 + seed * 3.1, seed + 0.5))));
      thick.push(t);
      bot.push([ex + p.nx * u * t, ey + p.ny * u * t]);
    }
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = s[i], u = up(p);
      const x = p.x + p.nx * u * p.w * 0.55, y = p.y + p.ny * u * p.w * 0.55 + 1;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(shadow, 0.45 * Math.min(1, amt + 0.15));
    ctx.lineWidth = 1.4 + 1.6 * amt;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      if (i === 0) ctx.moveTo(top[i][0], top[i][1]);
      else ctx.lineTo(top[i][0], top[i][1]);
    }
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
    ctx.fillStyle = rgba(color, 0.92);
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = lerp(top[i][0], bot[i][0], 0.42), y = lerp(top[i][1], bot[i][1], 0.42);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba("#ffffff", 0.5 * Math.min(1, 0.35 + amt));
    ctx.lineWidth = Math.max(0.7, 0.9 + 1.1 * amt);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }
  function drawBlossom(ctx, x, y, r, color, center, alpha = 1) {
    const petals = 5;
    const rot = (x * 0.13 + y * 0.07) % TAU;
    ctx.save();
    ctx.globalAlpha *= alpha;
    for (let k = 0; k < petals; k++) {
      const a = rot + k / petals * TAU;
      const px = x + Math.cos(a) * r * 0.6, py = y + Math.sin(a) * r * 0.6;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(px, py, r * 0.56, r * 0.46, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = rgba("#ffffff", 0.3);
    ctx.beginPath();
    ctx.arc(x - r * 0.16, y - r * 0.2, r * 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = center;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.55, r * 0.24), 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function leafDab(ctx, x, y, len, wid, rot, color, alpha) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, len, wid, rot, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function pickPalette(cfg, cluster, splitX) {
    if (cfg.leafLeft && splitX != null && cluster.x < splitX) return cfg.leafLeft;
    return cfg.leaf;
  }
  function blossomPhase(ctx, tips, cfg, rng, center, opts = {}) {
    const pal = cfg.blossom && cfg.blossom.length ? cfg.blossom : ["#f4d2cc"];
    const density = cfg.density ?? 0.8;
    const size = (cfg.size ?? 1) * (opts.sizeMul ?? 1);
    const leafAmt = cfg.leafAmt || 0;
    if (density > 0.55) {
      for (const [tx, ty] of tips) softBlob(ctx, tx, ty - 2, 20 * size, 15 * size, pal[0], 0.16 + 0.12 * density);
    }
    for (const [tx, ty] of tips) {
      if (rng() > 0.34 + 0.66 * Math.min(1.15, density)) continue;
      const cnt = 1 + Math.round(density * 3.2 + rng() * 1.2);
      for (let k = 0; k < cnt; k++) {
        const a = rng() * TAU, rr = Math.pow(rng(), 0.7) * (9 + 15 * density) * (0.7 + 0.5 * size);
        const bx = tx + Math.cos(a) * rr * 1.15, by = ty + Math.sin(a) * rr * 0.8 - 2;
        const r = (2 + rng() * 1.5) * size;
        const col = pal[Math.floor(rng() * pal.length) % pal.length];
        if (rng() < 0.16) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(bx, by, r * 0.62, 0, TAU);
          ctx.fill();
        } else {
          drawBlossom(ctx, bx, by, r, col, center || "#f0d28a", 0.94);
        }
      }
      if (leafAmt > 0 && cfg.leaf && rng() < leafAmt * 1.6) {
        for (let k = 0; k < 2; k++) {
          const la = rng() * TAU, lr = 9 + rng() * 12;
          leafDab(ctx, tx + Math.cos(la) * lr, ty + Math.sin(la) * lr * 0.8 + 3, (3.6 + rng() * 2.4) * size, 1.7 * size, rng() * TAU, cfg.leaf[Math.floor(rng() * cfg.leaf.length)], 0.82);
        }
      }
    }
  }
  function leafPhase(ctx, clusters, cfg, rng, opts = {}) {
    const density = clamp(cfg.density ?? 0.9, 0, 1.15);
    const size = (cfg.size ?? 1) * (opts.sizeMul ?? 1);
    const splitX = opts.splitX;
    const leafAmt = cfg.leafAmt || 0;
    if (leafAmt > 0) {
      for (const c of clusters) {
        if (rng() > leafAmt * 1.7) continue;
        const pal = pickPalette(cfg, c, splitX);
        for (let k = 0; k < 5; k++) {
          const a = rng() * TAU, rr = Math.sqrt(rng()) * c.r * 0.9;
          leafDab(ctx, c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr * 0.8, (4 + rng() * 3) * size, 2 * size, rng() * TAU, pal[Math.floor(rng() * pal.length)], 0.85);
        }
      }
    }
    for (const c of clusters) {
      const pal = pickPalette(cfg, c, splitX);
      const dark = mix(pal[0], "#101a16", 0.5);
      if (density > 0.45) {
        softBlob(ctx, c.x, c.y + 2, c.r * 1.05, c.r * 0.78, dark, 0.3 + 0.24 * density);
        softBlob(ctx, c.x - c.r * 0.2, c.y - c.r * 0.25, c.r * 0.7, c.r * 0.55, pal[Math.min(pal.length - 1, 1)], 0.24 + 0.12 * density);
      }
      const n = Math.round((8 + 20 * density) * (opts.countMul ?? 1));
      for (let k = 0; k < n; k++) {
        const a = rng() * TAU, rr = Math.pow(rng(), 0.62) * c.r * 1.06;
        const lx = c.x + Math.cos(a) * rr, ly = c.y + Math.sin(a) * rr * 0.8;
        const len = (3.4 + rng() * 3.6) * size * (0.8 + 0.35 * density);
        const wid = (1.5 + rng() * 1.5) * size;
        const ci = Math.floor(Math.pow(rng(), 1.25) * pal.length);
        leafDab(ctx, lx, ly, len, wid, rng() * TAU, pal[Math.min(pal.length - 1, ci)], 0.76 + rng() * 0.2);
      }
      const hn = Math.round(3 + 6 * density);
      for (let k = 0; k < hn; k++) {
        const a = rng() * TAU, rr = Math.pow(rng(), 0.7) * c.r * 0.95;
        const lx = c.x + Math.cos(a) * rr - c.r * 0.18, ly = c.y + Math.sin(a) * rr * 0.8 - c.r * 0.22;
        leafDab(ctx, lx, ly, (3 + rng() * 2.8) * size, (1.3 + rng() * 1.1) * size, rng() * TAU, mix(pal[pal.length - 1], "#fff2c8", 0.22), 0.62 + rng() * 0.25);
      }
    }
  }
  function willowPhase(ctx, tips, cfg, rng) {
    const count = cfg.willow || 0;
    if (!count) return;
    const color = cfg.willowColor || cfg.leaf[0];
    for (let i = 0; i < count; i++) {
      const [tx, ty] = tips[Math.floor(rng() * tips.length) % tips.length];
      const x0 = tx + (rng() - 0.5) * 20, y0 = ty + (rng() - 0.5) * 10 + 4;
      const len = 55 + rng() * 95;
      const sway = (rng() - 0.5) * 34;
      const x1 = x0 + sway, y1 = y0 + len;
      ctx.save();
      ctx.strokeStyle = rgba(color, 0.72);
      ctx.lineWidth = 1 + rng() * 0.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x0 + sway * 0.15, y0 + len * 0.35, x0 + sway * 0.8, y0 + len * 0.7, x1, y1);
      ctx.stroke();
      const dots = Math.round(len / 9);
      for (let k = 1; k <= dots; k++) {
        const t = k / (dots + 0.6);
        const bx = x0 + sway * t * t + (rng() - 0.5) * 3;
        const by = y0 + len * t + (rng() - 0.5) * 3;
        ctx.fillStyle = rgba(rng() < 0.4 ? mix(color, "#e8e4a0", 0.35) : color, 0.78);
        ctx.beginPath();
        ctx.ellipse(bx, by, 2.2 + rng() * 1.2, 1.1 + rng() * 0.6, rng() * 0.9 - 0.3, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  function blossomPhaseLeaves(ctx, tips, cfg, rng, sizeMul = 1) {
    const leafAmt = cfg.leafAmt || 0;
    for (const [tx, ty] of tips) {
      if (rng() > leafAmt * 2.4) continue;
      for (let k = 0; k < 3; k++) {
        const a = rng() * TAU, rr = 8 + rng() * 14;
        leafDab(ctx, tx + Math.cos(a) * rr, ty + Math.sin(a) * rr * 0.8 + 4, (4 + rng() * 2.6) * (cfg.size || 1) * sizeMul, 1.9 * (cfg.size || 1) * sizeMul, rng() * TAU, cfg.leaf[Math.floor(rng() * cfg.leaf.length)], 0.85);
      }
    }
  }
  function drawFoliage(ctx, cfg, rng, opts) {
    if (!cfg || cfg.mode === "none" || cfg.density <= 0) {
      if (cfg && cfg.willow) willowPhase(ctx, opts.tips, cfg, rng);
      return;
    }
    if (cfg.willow) willowPhase(ctx, opts.tips, cfg, rng);
    if (cfg.mode === "blossom") {
      const pts = blossomPoints(opts.tips, opts.clusters, rng, opts.clusterBlossoms ?? 2, opts.clusterChance ?? 1);
      blossomPhase(ctx, pts, cfg, rng, opts.blossomCenter, { sizeMul: opts.sizeMul });
      if (cfg.leafAmt) blossomPhaseLeaves(ctx, opts.tips, cfg, rng, opts.sizeMul);
    } else if (cfg.mode === "leaf") {
      leafPhase(ctx, opts.clusters, cfg, rng, { splitX: opts.splitX, sizeMul: opts.sizeMul, countMul: opts.countMul });
      if (cfg.blossomAmt) {
        const sub = opts.tips.filter(() => rng() < cfg.blossomAmt);
        blossomPhase(ctx, sub, { ...cfg, density: 0.45, leafAmt: 0, size: (cfg.size || 1) * 0.82 }, rng, opts.blossomCenter, { sizeMul: opts.sizeMul });
      }
    } else if (cfg.mode === "mixed") {
      leafPhase(ctx, opts.clusters, cfg, rng, { splitX: opts.splitX, sizeMul: opts.sizeMul, countMul: opts.countMul });
      const tips = opts.tips.filter(() => rng() < 0.82);
      const pts = blossomPoints(tips, opts.clusters, rng, 1, 0.6);
      blossomPhase(ctx, pts, { ...cfg, density: (cfg.density || 0.7) * 0.9, leafAmt: 0 }, rng, opts.blossomCenter, { sizeMul: opts.sizeMul });
    }
  }
  function blossomPoints(tips, clusters, rng, perCluster = 2, chance = 1) {
    const pts = tips.slice();
    if (clusters && perCluster > 0) {
      for (const c of clusters) {
        if (rng() > chance) continue;
        for (let k = 0; k < perCluster; k++) {
          const a = rng() * TAU, rr = Math.sqrt(rng()) * c.r * 1.04;
          pts.push([c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr * 0.8]);
        }
      }
    }
    return pts;
  }
  function snowClumps(ctx, clusters, amt, color, shadow, rng) {
    if (amt <= 0.45) return;
    const n = Math.round((amt - 0.35) * 22);
    for (let k = 0; k < n; k++) {
      const c = clusters[Math.floor(rng() * clusters.length) % clusters.length];
      const a = rng() * TAU, rr = Math.sqrt(rng()) * c.r * 0.75;
      const x = c.x + Math.cos(a) * rr, y = c.y + Math.sin(a) * rr * 0.7 - c.r * 0.18;
      softBlob(ctx, x, y + 2, 11 + rng() * 9, 6 + rng() * 4, shadow, 0.5);
      softBlob(ctx, x, y, 9 + rng() * 8, 4.6 + rng() * 3, color, 0.92);
      softBlob(ctx, x - 2, y - 1.6, 5 + rng() * 4, 2.6 + rng() * 1.6, "#ffffff", 0.72);
    }
  }
  function treeSnowAmount(conf) {
    return Math.max(conf.snow, conf.frost * 0.82, conf.tree.snow || 0, conf.branch.snow || 0);
  }
  function drawTree(ctx, conf, seed) {
    const rng = makeRng(seed ^ 7842321);
    const snowAmt = treeSnowAmount(conf);
    const bark = mix(conf.ink, "#2a231c", 0.52);
    const rimCol = conf.celestial ? conf.celestial.type === "moon" ? "#dfe4dc" : conf.celestial.glow : conf.mist;
    const rimA = conf.bg === "dark" ? 0.3 : 0.34;
    const snowCol = conf.snowColor, snowSh = conf.snowShadow;
    drawLimb(ctx, TREE.trunk.pts, TREE.trunk.widths, {
      color: bark,
      rim: rimCol,
      rimAlpha: rimA * 0.9,
      rimWidth: 1.8,
      snow: snowAmt > 0.12 ? snowAmt * 1.05 : 0,
      snowColor: snowCol,
      snowShadow: snowSh,
      seed: 11
    });
    ctx.save();
    ctx.strokeStyle = rgba(mix(bark, "#000000", 0.35), 0.5);
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(1044, 678);
    ctx.quadraticCurveTo(1040, 666, 1036, 656);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1049, 676);
    ctx.quadraticCurveTo(1046, 664, 1043, 652);
    ctx.stroke();
    ctx.strokeStyle = rgba(mix(bark, rimCol, 0.45), 0.35);
    ctx.beginPath();
    ctx.moveTo(1041, 672);
    ctx.quadraticCurveTo(1037, 660, 1034, 650);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < TREE.limbs.length; i++) {
      const l = TREE.limbs[i];
      drawLimb(ctx, l.pts, l.widths, {
        color: bark,
        rim: rimCol,
        rimAlpha: rimA * 0.7,
        rimWidth: 1.1,
        snow: snowAmt > 0.12 ? snowAmt : 0,
        snowColor: snowCol,
        snowShadow: snowSh,
        seed: 20 + i
      });
    }
    if (conf.tree.mode !== "none" && conf.tree.density > 0) {
      drawFoliage(ctx, conf.tree, rng, {
        clusters: TREE.clusters,
        tips: TREE.tips,
        splitX: TREE_X,
        blossomCenter: "#f2d488",
        sizeMul: 1,
        countMul: 1
      });
    }
    if (snowAmt > 0.12) {
      drawSnowStrip(ctx, limbSamples(TREE.trunk.pts, TREE.trunk.widths, 5), snowAmt, snowCol, snowSh, 31);
      for (let i = 0; i < TREE.limbs.length; i++) {
        drawSnowStrip(ctx, limbSamples(TREE.limbs[i].pts, TREE.limbs[i].widths, 5), snowAmt, snowCol, snowSh, 40 + i);
      }
      if (conf.snow > 0.45) snowClumps(ctx, TREE.clusters, Math.min(1, snowAmt), snowCol, snowSh, rng);
    }
  }
  function drawForegroundBranch(ctx, conf, seed) {
    const rng = makeRng(seed ^ 5982780);
    const snowAmt = treeSnowAmount(conf);
    const bark = mix(conf.ink, "#171512", 0.62);
    const rimCol = conf.celestial ? conf.celestial.type === "moon" ? "#e2e4dc" : conf.celestial.glow : conf.mist;
    const rimA = conf.bg === "dark" ? 0.34 : 0.38;
    const snowCol = conf.snowColor, snowSh = conf.snowShadow;
    for (let i = BRANCH.limbs.length - 1; i >= 0; i--) {
      const l = BRANCH.limbs[i];
      drawLimb(ctx, l.pts, l.widths, {
        color: bark,
        rim: rimCol,
        rimAlpha: rimA * (i === 0 ? 1 : 0.7),
        rimWidth: i === 0 ? 2.2 : 1.2,
        snow: snowAmt > 0.12 ? snowAmt * 0.72 : 0,
        snowColor: snowCol,
        snowShadow: snowSh,
        seed: 70 + i
      });
    }
    if (conf.branch.mode !== "none" && conf.branch.density > 0) {
      drawFoliage(ctx, conf.branch, rng, {
        clusters: BRANCH.clusters,
        tips: BRANCH.tips,
        splitX: 660,
        clusterBlossoms: 1,
        clusterChance: 0.55,
        blossomCenter: "#f2d488",
        sizeMul: 1,
        countMul: 1
      });
    }
    if (snowAmt > 0.12) {
      for (let i = 0; i < BRANCH.limbs.length; i++) {
        drawSnowStrip(ctx, limbSamples(BRANCH.limbs[i].pts, BRANCH.limbs[i].widths, 5), snowAmt * 0.68, snowCol, snowSh, 90 + i);
      }
      if (conf.snow > 0.45) snowClumps(ctx, BRANCH.clusters, Math.max(snowAmt, 0.82) * 0.44, snowCol, snowSh, rng);
      if (conf.frost > 0.3) {
        for (let k = 0; k < 26; k++) {
          const c = BRANCH.clusters[Math.floor(rng() * BRANCH.clusters.length)];
          const x = c.x + (rng() - 0.5) * c.r * 1.6, y = c.y + (rng() - 0.5) * c.r * 1.2;
          softBlob(ctx, x, y, 2.2 + rng() * 2.4, 2.2 + rng() * 2.4, "#ffffff", 0.45 + rng() * 0.35);
        }
      }
    }
  }
  function drawPavilion(ctx, conf, seed) {
    const px = PAV_X, by = PAV_BASE;
    const snowAmt = Math.max(conf.snow, conf.frost * 0.62);
    const snowCol = conf.snowColor, snowSh = conf.snowShadow;
    const lit = conf.lantern;
    const rimCol = conf.bg === "dark" ? lit > 0.4 ? "#ffd9a0" : "#b9c6d0" : conf.celestial ? conf.celestial.glow : "#f7ecd4";
    const rimA = conf.bg === "dark" ? 0.42 : 0.5;
    const wood = mix(conf.ink, "#5a3126", 0.46);
    const woodDark = mix(conf.ink, "#221a18", 0.55);
    const stone = mix(conf.ink, "#5f625c", 0.5);
    const roofTop = mix(conf.ink, "#4d5a5e", 0.56);
    const roofBot = mix(conf.ink, "#1a2226", 0.5);
    const roofRim = mix(rimCol, "#ffffff", 0.15);
    ctx.save();
    let g = ctx.createLinearGradient(0, by - 13, 0, by + 8);
    g.addColorStop(0, mix(stone, "#a8a89a", 0.32));
    g.addColorStop(0.5, stone);
    g.addColorStop(1, mix(stone, conf.ink, 0.55));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(px - 66, by + 7);
    ctx.lineTo(px - 59, by - 12);
    ctx.lineTo(px + 59, by - 12);
    ctx.lineTo(px + 66, by + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = mix(stone, "#8a8c82", 0.3);
    ctx.beginPath();
    ctx.moveTo(px - 26, by + 7);
    ctx.lineTo(px - 22, by + 1);
    ctx.lineTo(px + 22, by + 1);
    ctx.lineTo(px + 26, by + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(mix(stone, "#d8d4c0", 0.45), 0.5);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px - 59, by - 12 + 0.8);
    ctx.lineTo(px + 59, by - 12 + 0.8);
    ctx.stroke();
    ctx.restore();
    if (conf.stove > 0.05) {
      ctx.save();
      const sx = px - 9, sy = by - 14;
      softBlob(ctx, sx, sy, 30, 12, "#ffb45e", 0.34 * conf.stove);
      ctx.fillStyle = mix("#2a2420", conf.ink, 0.4);
      ctx.beginPath();
      ctx.ellipse(sx, sy - 8, 6.4, 5.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix("#3a322c", "#8a6a4a", 0.3);
      ctx.beginPath();
      ctx.ellipse(sx - 1.5, sy - 9.6, 3.6, 2.6, -0.3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = mix("#2a2420", conf.ink, 0.4);
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx + 5, sy - 9);
      ctx.quadraticCurveTo(sx + 10, sy - 11, sx + 11, sy - 14);
      ctx.stroke();
      ctx.fillStyle = "#231f1c";
      ctx.beginPath();
      ctx.ellipse(sx, sy, 11, 4.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#2f2925";
      ctx.beginPath();
      ctx.ellipse(sx, sy - 2.2, 11, 4.2, 0, 0, TAU);
      ctx.fill();
      const erng = makeRng(60945);
      for (let k = 0; k < 7; k++) {
        const ex = sx - 7 + erng() * 14, ey = sy - 3.2 - erng() * 2.4;
        const a = (0.45 + 0.55 * erng()) * Math.min(1, conf.stove + 0.2);
        softBlob(ctx, ex, ey, 3.2 + erng() * 2, 2.2 + erng() * 1.4, k % 2 ? "#ffd27a" : "#ff8a3c", a);
        ctx.fillStyle = rgba("#fff0c0", 0.85 * Math.min(1, conf.stove + 0.1));
        ctx.beginPath();
        ctx.arc(ex, ey, 1.1 + erng() * 0.8, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy + 2);
      ctx.lineTo(sx - 10, sy + 7);
      ctx.moveTo(sx + 8, sy + 2);
      ctx.lineTo(sx + 10, sy + 7);
      ctx.stroke();
      ctx.restore();
    }
    const drawPost = (x, w, topY, botY, dark = 0) => {
      ctx.save();
      const pg = ctx.createLinearGradient(x - w, 0, x + w, 0);
      pg.addColorStop(0, mix(wood, "#1a1412", 0.35 + dark * 0.2));
      pg.addColorStop(0.45, mix(wood, "#8a5a44", 0.18));
      pg.addColorStop(1, mix(woodDark, "#000000", 0.2 + dark * 0.2));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, topY);
      ctx.lineTo(x + w / 2, topY);
      ctx.lineTo(x + w / 2 + 0.4, botY);
      ctx.lineTo(x - w / 2 - 0.4, botY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(rimCol, rimA * 0.65);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + 0.5, topY + 3);
      ctx.lineTo(x - w / 2 + 0.5, botY - 2);
      ctx.stroke();
      ctx.restore();
    };
    drawPost(px - 17, 3.6, by - 62, by - 11, 0.5);
    drawPost(px + 17, 3.6, by - 62, by - 11, 0.5);
    ctx.save();
    const ig = ctx.createLinearGradient(0, by - 56, 0, by - 11);
    ig.addColorStop(0, rgba(mix(conf.ink, "#000", 0.2), 0.55));
    ig.addColorStop(1, rgba(mix(conf.ink, "#000", 0.1), 0.18));
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.moveTo(px - 17, by - 62);
    ctx.lineTo(px + 17, by - 62);
    ctx.lineTo(px + 17, by - 11);
    ctx.lineTo(px - 17, by - 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const rail = (x0, x1) => {
      ctx.save();
      ctx.strokeStyle = rgba(mix(wood, "#241c18", 0.35), 0.95);
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, by - 34);
      ctx.lineTo(x1, by - 34);
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0, by - 25);
      ctx.lineTo(x1, by - 25);
      ctx.stroke();
      for (let k = 1; k < 4; k++) {
        const x = lerp(x0, x1, k / 4);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, by - 34);
        ctx.lineTo(x, by - 12);
        ctx.stroke();
      }
      ctx.restore();
    };
    rail(px - 43, px - 18);
    rail(px + 18, px + 43);
    drawPost(px - 45, 4.6, by - 62, by - 10);
    drawPost(px + 45, 4.6, by - 62, by - 10);
    for (const bx of [px - 45, px - 17, px + 17, px + 45]) {
      ctx.fillStyle = mix(stone, "#3a3c38", 0.4);
      ctx.beginPath();
      ctx.ellipse(bx, by - 10.5, 5.4, 2.2, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = mix(woodDark, "#2a201c", 0.4);
    ctx.fillRect(px - 55, by - 66, 110, 6.4);
    ctx.fillStyle = rgba(rimCol, rimA * 0.32);
    ctx.fillRect(px - 55, by - 66, 110, 1.6);
    for (const bx of [px - 48, px - 30, px - 12, px + 12, px + 30, px + 48]) {
      ctx.fillStyle = mix(woodDark, "#3a2a22", 0.45);
      ctx.fillRect(bx - 3.4, by - 70, 6.8, 5.2);
    }
    const roofPath = () => {
      ctx.beginPath();
      ctx.moveTo(px - 78, by - 86);
      ctx.quadraticCurveTo(px - 66, by - 70, px - 54, by - 62);
      ctx.quadraticCurveTo(px, by - 57, px + 54, by - 62);
      ctx.quadraticCurveTo(px + 66, by - 70, px + 78, by - 86);
      ctx.quadraticCurveTo(px + 64, by - 96, px + 46, by - 101);
      ctx.quadraticCurveTo(px + 34, by - 107, px + 21, by - 114);
      ctx.quadraticCurveTo(px, by - 119, px - 21, by - 114);
      ctx.quadraticCurveTo(px - 34, by - 107, px - 46, by - 101);
      ctx.quadraticCurveTo(px - 64, by - 96, px - 78, by - 86);
      ctx.closePath();
    };
    ctx.save();
    const rg = ctx.createLinearGradient(0, by - 118, 0, by - 60);
    rg.addColorStop(0, roofTop);
    rg.addColorStop(0.62, mix(roofTop, roofBot, 0.55));
    rg.addColorStop(1, roofBot);
    ctx.fillStyle = rg;
    roofPath();
    ctx.fill();
    ctx.save();
    roofPath();
    ctx.clip();
    for (let k = -4; k <= 4; k++) {
      ctx.strokeStyle = rgba(mix(roofBot, "#000", 0.3), 0.4);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(px + k * 4.4, by - 115 - Math.abs(k) * 0.6);
      ctx.quadraticCurveTo(px + k * 10, by - 96, px + k * 16.5, by - 62);
      ctx.stroke();
      ctx.strokeStyle = rgba(mix(roofTop, "#fff2d8", 0.4), 0.22);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + k * 4.4 + 1.4, by - 114);
      ctx.quadraticCurveTo(px + k * 10 + 1.6, by - 95, px + k * 16.5 + 1.6, by - 63);
      ctx.stroke();
    }
    const sheen = ctx.createLinearGradient(px - 70, 0, px + 40, 0);
    sheen.addColorStop(0, rgba(roofRim, 0.34));
    sheen.addColorStop(0.45, rgba(roofRim, 0.06));
    sheen.addColorStop(1, rgba(roofRim, 0));
    ctx.fillStyle = sheen;
    ctx.fillRect(px - 80, by - 122, 160, 70);
    ctx.restore();
    ctx.strokeStyle = rgba(mix(woodDark, "#000", 0.25), 0.7);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px - 78, by - 86);
    ctx.quadraticCurveTo(px - 66, by - 70, px - 54, by - 62);
    ctx.quadraticCurveTo(px, by - 57, px + 54, by - 62);
    ctx.quadraticCurveTo(px + 66, by - 70, px + 78, by - 86);
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = mix(roofBot, "#000", 0.2);
      ctx.beginPath();
      ctx.moveTo(px + s * 19, by - 114);
      ctx.quadraticCurveTo(px + s * 27, by - 117, px + s * 30, by - 124);
      ctx.quadraticCurveTo(px + s * 25, by - 114, px + s * 20, by - 110);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = mix(roofBot, "#000", 0.18);
    ctx.beginPath();
    ctx.moveTo(px - 5, by - 116);
    ctx.quadraticCurveTo(px - 3, by - 124, px, by - 125);
    ctx.quadraticCurveTo(px + 3, by - 124, px + 5, by - 116);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, by - 130, 3.4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(px - 2.2, by - 132);
    ctx.quadraticCurveTo(px, by - 143, px, by - 146);
    ctx.quadraticCurveTo(px + 0.4, by - 142, px + 2.2, by - 132);
    ctx.closePath();
    ctx.fill();
    if (snowAmt > 0.2) {
      const sa = clamp((snowAmt - 0.12) * 1.35, 0, 1);
      const capPath = () => {
        ctx.beginPath();
        ctx.moveTo(px - 78, by - 86);
        ctx.quadraticCurveTo(px - 64, by - 96, px - 46, by - 101);
        ctx.quadraticCurveTo(px - 34, by - 107, px - 21, by - 114);
        ctx.quadraticCurveTo(px, by - 119, px + 21, by - 114);
        ctx.quadraticCurveTo(px + 34, by - 107, px + 46, by - 101);
        ctx.quadraticCurveTo(px + 64, by - 96, px + 78, by - 86);
      };
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = rgba(snowSh, 0.62);
      ctx.lineWidth = 5 + 6.4 * sa;
      capPath();
      ctx.stroke();
      ctx.strokeStyle = rgba(snowCol, 0.96);
      ctx.lineWidth = 3.6 + 4.6 * sa;
      capPath();
      ctx.stroke();
      ctx.strokeStyle = rgba("#ffffff", 0.72);
      ctx.lineWidth = 1.2 + 1.4 * sa;
      capPath();
      ctx.stroke();
      softBlob(ctx, px - 76, by - 87, 9, 5, snowCol, 0.9 * sa);
      softBlob(ctx, px + 76, by - 87, 9, 5, snowCol, 0.9 * sa);
      softBlob(ctx, px, by - 121, 10, 6, snowCol, 0.92 * sa);
      softBlob(ctx, px, by - 123, 5, 3, "#ffffff", 0.8 * sa);
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.fillStyle = "#182022";
    ctx.fillRect(px - 7.5, by - 57, 15, 16);
    ctx.strokeStyle = "#c9a25e";
    ctx.lineWidth = 1.1;
    ctx.strokeRect(px - 6.2, by - 55.8, 12.4, 13.6);
    ctx.fillStyle = "#d8b46a";
    ctx.fillRect(px - 2.2, by - 52.6, 4.4, 1.6);
    ctx.fillRect(px - 2.2, by - 49.4, 4.4, 1.6);
    ctx.restore();
    const lx = px + 27, ly = by - 38;
    ctx.strokeStyle = rgba(woodDark, 0.9);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lx, by - 61);
    ctx.lineTo(lx, ly - 8.6);
    ctx.stroke();
    let lg;
    if (lit > 0.12) {
      lg = ctx.createRadialGradient(lx - 1.2, ly - 1.6, 0.6, lx, ly, 8.4);
      lg.addColorStop(0, "#fff6d4");
      lg.addColorStop(0.5, "#ffd487");
      lg.addColorStop(1, "#e89a4a");
    } else {
      lg = ctx.createRadialGradient(lx - 1.2, ly - 1.6, 0.6, lx, ly, 8.4);
      lg.addColorStop(0, "#c06a4c");
      lg.addColorStop(1, "#6a2f24");
    }
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 5.6, 7.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#1d1a18";
    ctx.fillRect(lx - 3.4, ly - 9.8, 6.8, 2.4);
    ctx.fillRect(lx - 3, ly + 7.2, 6, 2.2);
    ctx.strokeStyle = "#b23a2a";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, ly + 9.4);
    ctx.lineTo(lx + 0.6, ly + 15.4);
    ctx.stroke();
    ctx.strokeStyle = rgba("#b06a2a", 0.45);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(lx - 2, ly - 5);
    ctx.quadraticCurveTo(lx - 5, ly, lx - 2, ly + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx + 2, ly - 5);
    ctx.quadraticCurveTo(lx + 5, ly, lx + 2, ly + 5);
    ctx.stroke();
    if (lit > 0.2) {
      softBlob(ctx, lx, ly, 15, 15, "#ffcf86", 0.55 * Math.min(1, lit + 0.18));
      softBlob(ctx, lx, ly, 3.2, 3.6, "#fffbe8", 0.95);
    }
    if (conf.icicles > 0.1) {
      const irng = makeRng(1842206);
      ctx.save();
      for (let k = 0; k < 13; k++) {
        const x = px - 50 + k * 8.4 + (irng() - 0.5) * 4;
        if (Math.abs(x - px) < 13) continue;
        if (irng() < 0.25) continue;
        const len = (5 + irng() * 15) * conf.icicles;
        const y0 = by - 60.5;
        ctx.fillStyle = rgba("#e3eef6", 0.78);
        ctx.beginPath();
        ctx.moveTo(x - 1.7, y0);
        ctx.lineTo(x + 1.7, y0);
        ctx.lineTo(x + 0.2, y0 + len);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = rgba("#ffffff", 0.65);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x - 0.5, y0 + 1);
        ctx.lineTo(x - 0.1, y0 + len * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    }
    return { lantern: [lx, ly], stove: [px - 9, by - 17] };
  }
  function drawReeds(ctx, conf, seed) {
    const rng = makeRng(seed ^ 32493);
    const snowAmt = Math.max(conf.snow, conf.frost * 0.8);
    const autumn = conf.mtn.accentAmt || 0;
    const stemBase = conf.snow > 0.5 ? mix(conf.ink, "#8a7a5a", 0.45) : autumn > 0.35 ? mix("#b09a5a", conf.ink, 0.35) : mix("#6f8a5a", conf.ink, 0.45);
    const plumeCol = autumn > 0.3 || conf.snow > 0.3 ? mix("#d9c48a", conf.mist, 0.25) : mix("#a8b06a", conf.mist, 0.2);
    const clusters = [
      { x: 944, n: 9, base: 717, h: [22, 46] },
      { x: 966, n: 7, base: 712, h: [18, 38] },
      { x: 1246, n: 8, base: 716, h: [20, 42] },
      { x: 1264, n: 7, base: 718, h: [18, 36] },
      { x: 1010, n: 4, base: 696, h: [10, 20] },
      { x: 1212, n: 4, base: 694, h: [10, 18] }
    ];
    for (const c of clusters) {
      for (let i = 0; i < c.n; i++) {
        const bx = c.x + (rng() - 0.5) * 34;
        const by = c.base + (rng() - 0.5) * 4;
        const h = c.h[0] + rng() * (c.h[1] - c.h[0]);
        const bend = (rng() - 0.5) * 22 + (conf.wind || 0) * 12 * (0.5 + rng());
        const tx = bx + bend, ty = by - h;
        const cx = bx + bend * 0.25, cy = by - h * 0.55;
        ctx.save();
        ctx.strokeStyle = rgba(stemBase, 0.86);
        ctx.lineWidth = 1.1 + rng() * 0.7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(cx, cy, tx, ty);
        ctx.stroke();
        if (rng() < 0.72) {
          const pl = 5 + rng() * 7;
          const ang = Math.atan2(ty - cy, tx - cx);
          ctx.strokeStyle = rgba(plumeCol, 0.72);
          ctx.lineWidth = 1.3;
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.quadraticCurveTo(tx + Math.cos(ang + k * 0.5) * pl * 0.7, ty + Math.sin(ang + k * 0.5) * pl * 0.7 - 2, tx + Math.cos(ang + k * 0.55) * pl * 1.5, ty + Math.sin(ang + k * 0.55) * pl * 1.5 - 3);
            ctx.stroke();
          }
          softBlob(ctx, tx + bend * 0.1, ty - 3, 4.6, 7.5, plumeCol, 0.5);
        }
        if (snowAmt > 0.35 && rng() < 0.55) softBlob(ctx, tx + bend * 0.12, ty - 2.5, 4.4, 3, conf.snowColor, 0.85);
        ctx.restore();
      }
    }
  }
  function drawChrysanthemums(ctx, conf, seed) {
    if (!(conf.chrysanthemum > 0.05)) return;
    const rng = makeRng(seed ^ 50345);
    const spots = [[996, 696], [1008, 700], [1020, 698], [984, 704], [1238, 694], [1250, 698], [1228, 700], [1034, 704]];
    for (const [sx, sy] of spots) {
      if (rng() > conf.chrysanthemum + 0.15) continue;
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI * (0.15 + rng() * 0.7);
        leafDab(ctx, sx + (rng() - 0.5) * 10, sy - 2 - rng() * 4, 4 + rng() * 3, 1.6 + rng() * 0.8, a, mix("#3a5a3a", conf.ink, 0.35), 0.85);
      }
      const nb = 2 + Math.floor(rng() * 3);
      for (let k = 0; k < nb; k++) {
        const fx = sx + (rng() - 0.5) * 13, fy = sy - 7 - rng() * 8;
        const r = 2.6 + rng() * 1.7;
        softBlob(ctx, fx, fy, r * 2.4, r * 2.2, "#e8b84a", 0.32);
        for (let p = 0; p < 7; p++) {
          const a = p / 7 * TAU + rng() * 0.3;
          ctx.fillStyle = p % 2 ? "#e8b23c" : "#f6d264";
          ctx.beginPath();
          ctx.ellipse(fx + Math.cos(a) * r * 0.62, fy + Math.sin(a) * r * 0.62, r * 0.62, r * 0.36, a, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = "#b8742a";
        ctx.beginPath();
        ctx.arc(fx, fy, r * 0.34, 0, TAU);
        ctx.fill();
        ctx.fillStyle = "#fff0b0";
        ctx.beginPath();
        ctx.arc(fx - 0.8, fy - 0.8, r * 0.16, 0, TAU);
        ctx.fill();
      }
    }
  }
  function drawNest(ctx, conf, seed) {
    if (!(conf.nest > 0.1)) return;
    const rng = makeRng(seed ^ 40535);
    const nx2 = 1016, ny2 = 638;
    ctx.save();
    ctx.fillStyle = mix("#6a5236", conf.ink, 0.35);
    ctx.beginPath();
    ctx.ellipse(nx2, ny2, 14, 8, -0.08, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rgba("#241c14", 0.75);
    ctx.beginPath();
    ctx.ellipse(nx2, ny2 - 2.4, 9.4, 4.6, -0.08, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 16; k++) {
      const a = rng() * TAU, r0 = 6 + rng() * 9;
      ctx.strokeStyle = rgba(k % 3 ? "#7a5e3c" : "#4a3a28", 0.85);
      ctx.lineWidth = 0.9 + rng() * 0.9;
      ctx.beginPath();
      ctx.moveTo(nx2 + Math.cos(a) * r0, ny2 + Math.sin(a) * r0 * 0.62);
      ctx.quadraticCurveTo(nx2 + Math.cos(a + 0.7) * r0 * 1.3, ny2 + Math.sin(a + 0.7) * r0 * 0.8 - 4, nx2 + Math.cos(a + 1.2) * r0 * 1.5, ny2 + Math.sin(a + 1.2) * r0 * 0.5 - 5);
      ctx.stroke();
    }
    const sa = Math.max(conf.snow, conf.frost * 0.7);
    if (sa > 0.3) {
      softBlob(ctx, nx2 - 2, ny2 - 7, 15, 5.4, conf.snowColor, 0.92 * Math.min(1, sa + 0.2));
      softBlob(ctx, nx2 - 4, ny2 - 8.4, 8, 2.6, "#ffffff", 0.8);
      softBlob(ctx, nx2 + 9, ny2 - 4, 7, 3.4, conf.snowColor, 0.8);
    }
    ctx.restore();
  }
  function drawIsland(ctx, conf, view, seed) {
    const rng = makeRng(seed ^ 5402);
    const snowAmt = Math.max(conf.snow, conf.frost * 0.62);
    const snowCol = conf.snowColor, snowSh = conf.snowShadow;
    const hillTop = mix(conf.ink, conf.mtn.green, 0.42);
    const hillMid = mix(conf.ink, conf.mtn.green, 0.18);
    const hillBot = mix(conf.ink, conf.water.deep, 0.46);
    const rimCol = conf.celestial ? conf.celestial.type === "moon" ? "#c9d2cc" : conf.celestial.glow : conf.mist;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ISLAND_TOP[0][0], ISLAND_TOP[0][1] + 3);
    for (let i = 1; i < ISLAND_TOP.length; i++) {
      const [x, y] = ISLAND_TOP[i];
      const [px, py] = ISLAND_TOP[i - 1];
      ctx.quadraticCurveTo((px + x) / 2, Math.min(py, y) - 1.5, x, y);
    }
    for (const [x, y] of ISLAND_BOTTOM) ctx.lineTo(x, y);
    ctx.closePath();
    const ig = ctx.createLinearGradient(0, 678, 0, 724);
    ig.addColorStop(0, hillTop);
    ig.addColorStop(0.42, hillMid);
    ig.addColorStop(1, hillBot);
    ctx.fillStyle = ig;
    ctx.fill();
    ctx.save();
    ctx.clip();
    const lg2 = ctx.createLinearGradient(0, 678, 0, 704);
    lg2.addColorStop(0, rgba(mix(hillTop, rimCol, 0.55), 0.5));
    lg2.addColorStop(1, rgba(hillTop, 0));
    ctx.fillStyle = lg2;
    ctx.fillRect(920, 676, 370, 32);
    for (let k = 0; k < 12; k++) {
      const x = 960 + rng() * 300, y = 696 + rng() * 20;
      softBlob(ctx, x, y, 14 + rng() * 22, 5 + rng() * 6, k % 2 ? mix(conf.ink, "#000", 0.2) : mix(conf.ink, "#8a8a72", 0.3), 0.24 + rng() * 0.16);
    }
    for (let k = 0; k < 4; k++) {
      const sx = 1068 - k * 7, sy = 700 + k * 4.2;
      ctx.fillStyle = rgba(mix("#7d7f74", conf.ink, 0.45 + k * 0.06), 0.85);
      ctx.beginPath();
      ctx.ellipse(sx, sy, 13 - k * 1.2, 3.2, 0.06, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(mix("#c8c4b0", rimCol, 0.4), 0.34);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(sx, sy - 1.2, 11 - k, 2, 0.06, Math.PI, TAU);
      ctx.stroke();
    }
    const rocks = [[938, 716, 16, 9], [952, 712, 11, 7], [1268, 716, 15, 8], [1256, 718, 10, 6], [982, 712, 9, 5]];
    for (const [rx, ry, rw, rh] of rocks) {
      const rg = ctx.createLinearGradient(rx, ry - rh, rx, ry + rh);
      rg.addColorStop(0, mix("#7d8078", hillMid, 0.35));
      rg.addColorStop(1, mix(conf.ink, "#000", 0.25));
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx - rw, ry + rh * 0.5);
      ctx.quadraticCurveTo(rx - rw * 0.9, ry - rh * 0.6, rx - rw * 0.2, ry - rh);
      ctx.quadraticCurveTo(rx + rw * 0.6, ry - rh * 0.9, rx + rw, ry + rh * 0.2);
      ctx.quadraticCurveTo(rx + rw * 0.8, ry + rh * 0.7, rx - rw, ry + rh * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(mix("#d8d4c0", rimCol, 0.5), 0.3);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rx - rw * 0.7, ry - rh * 0.4);
      ctx.quadraticCurveTo(rx - rw * 0.2, ry - rh * 0.95, rx + rw * 0.4, ry - rh * 0.7);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = rgba(mix(conf.ink, "#000", 0.3), 0.55);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(936, 720.5);
    for (const [x, y] of ISLAND_BOTTOM) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    if (snowAmt > 0.18) {
      const sa = clamp((snowAmt - 0.12) * 1.3, 0, 1);
      const thick = 4 + 12 * sa;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < ISLAND_TOP.length; i++) {
        const [x, y] = ISLAND_TOP[i];
        if (i === 0) ctx.moveTo(x, y - 2.5);
        else ctx.lineTo(x, y - 2.5);
      }
      for (let i = ISLAND_TOP.length - 1; i >= 0; i--) {
        const [x, y] = ISLAND_TOP[i];
        const t = thick * (0.45 + 0.9 * (0.5 + 0.5 * noise1(x * 0.05 + 3, 5)));
        ctx.lineTo(x, y + t);
      }
      ctx.closePath();
      const sg = ctx.createLinearGradient(0, 676, 0, 704);
      sg.addColorStop(0, "#ffffff");
      sg.addColorStop(0.45, snowCol);
      sg.addColorStop(1, mix(snowCol, snowSh, 0.75));
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = rgba(snowSh, 0.6);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < ISLAND_TOP.length; i++) {
        const [x, y] = ISLAND_TOP[i];
        const t = thick * (0.45 + 0.9 * (0.5 + 0.5 * noise1(x * 0.05 + 3, 5)));
        if (i === 0) ctx.moveTo(x, y + t);
        else ctx.lineTo(x, y + t);
      }
      ctx.stroke();
      ctx.restore();
    }
    if (snowAmt < 0.7) {
      for (let k = 0; k < 14; k++) {
        const gx = 974 + rng() * 285, gy = 690 + rng() * 12;
        for (let j = 0; j < 4; j++) {
          const a = -Math.PI * (0.25 + rng() * 0.5);
          const len = 5 + rng() * 8;
          ctx.strokeStyle = rgba(mix(conf.mtn.green, "#a8b46a", rng() * 0.5), 0.7);
          ctx.lineWidth = 1 + rng() * 0.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx + Math.cos(a) * len * 0.4, gy + Math.sin(a) * len * 0.6 - 2, gx + Math.cos(a) * len, gy + Math.sin(a) * len - 1);
          ctx.stroke();
        }
      }
    }
    drawReeds(ctx, conf, seed);
    drawNest(ctx, conf, seed);
    drawChrysanthemums(ctx, conf, seed);
    const pav = drawPavilion(ctx, conf, seed);
    drawTree(ctx, conf, seed);
    if (snowAmt > 0.3) softBlob(ctx, PAV_X - 30, PAV_BASE - 8, 22, 5, snowCol, 0.6 * Math.min(1, snowAmt + 0.2));
    return { lantern: pav.lantern, stove: pav.stove };
  }
  function drawClouds(ctx, conf, view, seed) {
    const c = conf.clouds;
    if (!c || !(c.cover > 0.02)) return;
    const rng = makeRng(seed ^ 1374496523);
    const span = view.x1 - view.x0;
    const type = c.type || "fair";
    let n, yMin, yMax, alphaBase;
    if (type === "fair") {
      n = 3 + c.cover * 10;
      yMin = 80;
      yMax = 450;
      alphaBase = 0.2;
    } else if (type === "overcast") {
      n = 8 + c.cover * 12;
      yMin = 0;
      yMax = 450;
      alphaBase = 0.28;
    } else if (type === "storm") {
      n = 12 + c.cover * 9;
      yMin = -20;
      yMax = 360;
      alphaBase = 0.4;
    } else if (type === "snow") {
      n = 8 + c.cover * 10;
      yMin = 0;
      yMax = 400;
      alphaBase = 0.32;
    } else if (type === "wind") {
      n = 8 + c.cover * 8;
      yMin = 80;
      yMax = 390;
      alphaBase = 0.28;
    } else {
      n = 8;
      yMin = 20;
      yMax = 430;
      alphaBase = 0.28;
    }
    const darkMix = c.darkMix ?? 0.42;
    if (type !== "fair" && type !== "wind") {
      for (let k = 0; k < 5; k++) {
        const y = 0 + rng() * 360;
        softBlob(ctx, (view.x0 + view.x1) / 2 + (rng() - 0.5) * 620, y, 640 + rng() * 420, 86 + rng() * 70, k % 2 ? c.color : c.dark, alphaBase * (0.26 + rng() * 0.22));
      }
    }
    for (let i = 0; i < n; i++) {
      const cy = yMin + Math.pow(rng(), 0.9) * (yMax - yMin);
      const cx = view.x0 - 130 + rng() * (span + 260);
      const w = 150 + rng() * 340 * (type === "fair" ? 1 : 1.35);
      const h = (type === "fair" ? 12 : 20) + rng() * 44;
      const dark = rng() < darkMix;
      const col = dark ? c.dark : c.color;
      const base = alphaBase * (0.5 + rng() * 0.7) * (0.55 + 0.45 * c.cover);
      const cnt = 5 + Math.floor(rng() * 4);
      for (let j = 0; j < cnt; j++) {
        softBlob(ctx, cx + (rng() - 0.5) * w * 1.3, cy + (rng() - 0.5) * h * 1.3, w * (0.24 + rng() * 0.36), h * (0.45 + rng() * 0.7), col, base * (0.5 + rng() * 0.6));
      }
    }
    if (type === "wind") {
      for (let i = 0; i < 8; i++) {
        const cy = 70 + rng() * 300;
        const cx = 180 + rng() * 1120;
        softBlob(ctx, cx, cy, 130 + rng() * 230, 5 + rng() * 7, i % 2 ? c.color : c.dark, 0.22 + rng() * 0.18);
        softBlob(ctx, cx + 90 + rng() * 120, cy - 8 + rng() * 16, 80 + rng() * 120, 4 + rng() * 5, c.color, 0.16);
      }
    }
  }
  function drawSky(ctx, conf, view, seed) {
    const rng = makeRng(seed ^ 23582);
    const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
    const stops = conf.sky;
    for (let i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
    ctx.fillStyle = g;
    ctx.fillRect(view.x0 - 10, 0, view.x1 - view.x0 + 20, (view.Hd || DH) + 8);
    if (conf.celestial) {
      const cel = conf.celestial;
      softBlob(ctx, cel.x * DW, cel.y * DH, 470, 430, cel.glow || cel.color || "#ffe6c0", 0.34 * (cel.glowA ?? 0.55));
    }
    if (conf.milkyway) {
      const mr = makeRng(seed ^ 14906);
      for (let i = 0; i < 32; i++) {
        const t = i / 31;
        const x = lerp(90, 1150, t) + (mr() - 0.5) * 44;
        const y = lerp(36, 405, t) + Math.sin(t * 3.4) * 38 + (mr() - 0.5) * 44;
        softBlob(ctx, x, y, 56 + mr() * 92, 20 + mr() * 34, i % 3 ? "#b9c8e6" : "#d8c8e0", 0.05 + mr() * 0.055);
      }
      for (let i = 0; i < 100; i++) {
        const t = mr();
        const x = lerp(60, 1180, t) + (mr() - 0.5) * 160;
        const y = lerp(16, 415, t) + Math.sin(t * 3.4) * 38 + (mr() - 0.5) * 110;
        ctx.fillStyle = rgba("#eef2fa", 0.25 + mr() * 0.55);
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + mr() * 0.9, 0, TAU);
        ctx.fill();
      }
    }
    if (conf.stars) {
      const sr = makeRng(seed ^ 22439);
      const n = Math.round(conf.stars * 1.15);
      for (let i = 0; i < n; i++) {
        const x = sr() * DW;
        const y = 6 + Math.pow(sr(), 1.3) * 440;
        const r = 0.6 + Math.pow(sr(), 2.3) * 1.55;
        const a = 0.18 + sr() * 0.58;
        const col = sr() < 0.22 ? "#dfe8ff" : sr() < 0.4 ? "#ffeccc" : "#f4f0e4";
        ctx.fillStyle = rgba(col, a);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
        if (r > 1.75) softBlob(ctx, x, y, r * 4.4, r * 4.4, "#e8eeff", 0.22);
      }
    }
    drawClouds(ctx, conf, view, seed);
    const hz = conf.sky[conf.sky.length - 1];
    const cx = (view.x0 + view.x1) / 2;
    softBlob(ctx, cx, 520, 840, 72, mix(hz, conf.mist, 0.55), 0.48);
    softBlob(ctx, cx, 536, 1100, 34, mix(hz, conf.mist, 0.8), 0.52);
    rgbOf(conf.sky[0]);
    softBlob(ctx, 120, 20, 420, 180, conf.sky[0], 0.16);
    softBlob(ctx, 1500, 40, 360, 200, conf.sky[0], 0.16);
    void rng;
  }
  function makeCelestialSprite(cel, conf, view) {
    const R = (view.sx + view.sy) / 2;
    const r = Math.max(4, (cel.r || 0.03) * 900 * R);
    const isGlow = cel.type === "glow";
    const glowR = isGlow ? Math.max(r * 5.2, 55 * R) : Math.max(r * 7.2, 56 * R);
    const size = Math.ceil(glowR * 2);
    const c = mkCanvas(size, size);
    const x = c.getContext("2d");
    const C = size / 2;
    const glowCol = cel.glow || cel.color || "#ffe6c0";
    if (isGlow) {
      const gg = x.createRadialGradient(C, C, 0, C, C, glowR);
      const a2 = cel.alpha ?? 0.4;
      gg.addColorStop(0, rgba(cel.color || "#fff4dc", a2));
      gg.addColorStop(0.35, rgba(glowCol, a2 * 0.5));
      gg.addColorStop(0.7, rgba(glowCol, a2 * 0.16));
      gg.addColorStop(1, rgba(glowCol, 0));
      x.fillStyle = gg;
      x.fillRect(0, 0, size, size);
      return { canvas: c, r, R };
    }
    const glowA = cel.glowA ?? 0.6;
    let g = x.createRadialGradient(C, C, r * 0.35, C, C, glowR);
    g.addColorStop(0, rgba(glowCol, Math.min(1, glowA * 0.95)));
    g.addColorStop(0.2, rgba(glowCol, glowA * 0.48));
    g.addColorStop(0.52, rgba(glowCol, glowA * 0.15));
    g.addColorStop(1, rgba(glowCol, 0));
    x.fillStyle = g;
    x.fillRect(0, 0, size, size);
    if (cel.halo) {
      x.save();
      x.globalCompositeOperation = "lighter";
      const hg = x.createRadialGradient(C, C, r * 2, C, C, r * 4);
      hg.addColorStop(0, rgba(glowCol, 0));
      hg.addColorStop(0.42, rgba(glowCol, 0.1));
      hg.addColorStop(0.52, rgba("#fff6dc", 0.15));
      hg.addColorStop(0.68, rgba(glowCol, 0.05));
      hg.addColorStop(1, rgba(glowCol, 0));
      x.fillStyle = hg;
      x.beginPath();
      x.arc(C, C, r * 4.1, 0, TAU);
      x.fill();
      x.restore();
    }
    const body = mkCanvas(size, size);
    const bx = body.getContext("2d");
    const a = cel.alpha ?? 1;
    bx.save();
    bx.globalAlpha = a;
    const dg = bx.createRadialGradient(C - r * 0.26, C - r * 0.3, r * 0.08, C, C, r);
    dg.addColorStop(0, cel.core || "#fff8e0");
    dg.addColorStop(0.68, cel.core || "#fff8e0");
    dg.addColorStop(1, cel.edge || "#ffcf88");
    bx.fillStyle = dg;
    bx.beginPath();
    bx.arc(C, C, r, 0, TAU);
    bx.fill();
    if (cel.type === "moon") {
      bx.save();
      bx.beginPath();
      bx.arc(C, C, r, 0, TAU);
      bx.clip();
      const mr = makeRng(14865);
      for (let i = 0; i < 6; i++) softBlob(bx, C + (mr() - 0.5) * r * 1.15, C + (mr() - 0.5) * r * 1.1, r * (0.2 + mr() * 0.3), r * (0.14 + mr() * 0.22), cel.edge || "#d8cda8", 0.34);
      bx.restore();
      bx.strokeStyle = rgba("#fffdf4", 0.55);
      bx.lineWidth = Math.max(1, r * 0.05);
      bx.beginPath();
      bx.arc(C, C, r * 0.985, 0, TAU);
      bx.stroke();
    } else {
      bx.strokeStyle = rgba("#fffdf0", 0.4);
      bx.lineWidth = Math.max(1, r * 0.06);
      bx.beginPath();
      bx.arc(C, C, r * 0.97, 0, TAU);
      bx.stroke();
    }
    if (cel.crescent) {
      bx.globalCompositeOperation = "destination-out";
      const off = r * 0.62;
      const cg = bx.createRadialGradient(C + off - r * 0.1, C - r * 0.08, r * 0.2, C + off, C, r * 1.06);
      cg.addColorStop(0, "rgba(0,0,0,1)");
      cg.addColorStop(0.8, "rgba(0,0,0,1)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      bx.fillStyle = cg;
      bx.beginPath();
      bx.arc(C + off, C, r * 1.08, 0, TAU);
      bx.fill();
      bx.globalCompositeOperation = "source-over";
      bx.strokeStyle = rgba("#fffbe8", 0.6);
      bx.lineWidth = Math.max(1, r * 0.07);
      bx.beginPath();
      bx.arc(C, C, r * 0.96, Math.PI * 0.62, Math.PI * 1.42);
      bx.stroke();
    }
    bx.restore();
    x.drawImage(body, 0, 0);
    if (cel.veil) {
      const vr = makeRng(30634);
      const cc = conf.clouds && conf.clouds.color || "#eee";
      for (let i = 0; i < 5; i++) softBlob(x, C + (vr() - 0.5) * r * 3.4, C + (vr() - 0.5) * r * 1.5 + r * 0.18, r * (1.2 + vr() * 1.5), r * (0.22 + vr() * 0.34), cc, 0.34 * cel.veil);
    }
    return { canvas: c, r, R };
  }
  function makeBolt(cfg, seed) {
    const rng = makeRng(seed ^ 45079);
    const x0 = cfg.x * DW, y0 = cfg.top * DH, y1 = cfg.bottom * DH;
    const main = [[x0, y0]];
    let x = x0;
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      x += (rng() - 0.5) * 32 + (rng() - 0.5) * 14;
      main.push([x, lerp(y0, y1, t) + (rng() - 0.5) * 8]);
    }
    const branches = [];
    for (let b = 0; b < 2; b++) {
      const st = main[3 + b * 2 + Math.floor(rng() * 2)];
      const dir = b === 0 ? 1 : -1;
      const pts = [[st[0], st[1]]];
      let bx = st[0], by = st[1];
      const bl = 42 + rng() * 42;
      for (let i = 1; i <= 4; i++) {
        bx += dir * (8 + rng() * 15);
        by += bl / 4 * (0.65 + rng() * 0.6);
        pts.push([bx, by]);
      }
      branches.push(pts);
    }
    return { main, branches, x: x0, top: y0, bottom: y1 };
  }
  function drawBolt(ctx, bolt, cfg, alpha = 1) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const paths = [bolt.main, ...bolt.branches];
    const stroke = (w, a, color) => {
      ctx.strokeStyle = rgba(color, a);
      ctx.lineWidth = w;
      for (const p of paths) {
        ctx.beginPath();
        ctx.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
        ctx.stroke();
      }
    };
    const col = cfg.color || "#ece4ff";
    stroke(14, 0.07 * alpha, col);
    stroke(7, 0.17 * alpha, col);
    stroke(2.8, 0.58 * alpha, col);
    stroke(1.25, 0.95 * alpha, "#fffaf2");
    softBlob(ctx, bolt.main[4][0], bolt.main[4][1], 66, 96, col, 0.14 * alpha);
    softBlob(ctx, bolt.x, bolt.top + 64, 84, 58, col, 0.11 * alpha);
    ctx.restore();
    void cfg;
  }
  function ridgePath(ctx, samples, baseY = 552) {
    ctx.beginPath();
    ctx.moveTo(samples[0][0], baseY);
    for (let i = 0; i < samples.length; i++) ctx.lineTo(samples[i][0], samples[i][1]);
    ctx.lineTo(samples[samples.length - 1][0], baseY);
    ctx.closePath();
  }
  function strokeCrest(ctx, samples, yMax = 9999, xMax = 9999) {
    ctx.beginPath();
    let pen = false;
    for (const [x, y] of samples) {
      if (y < yMax && x < xMax) {
        if (!pen) {
          ctx.moveTo(x, y);
          pen = true;
        } else ctx.lineTo(x, y);
      } else pen = false;
    }
    ctx.stroke();
  }
  function brushStroke(ctx, x0, y0, cx, cy, x1, y1, w, color, alpha) {
    ctx.save();
    ctx.strokeStyle = rgba(color, alpha);
    ctx.lineWidth = w;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.strokeStyle = rgba(mix(color, "#ffffff", 0.2), alpha * 0.32);
    ctx.lineWidth = Math.max(0.6, w * 0.38);
    ctx.beginPath();
    ctx.moveTo(x0 + 1, y0 + 1);
    ctx.quadraticCurveTo(cx + 1, cy + 1, x1, y1);
    ctx.stroke();
    ctx.restore();
  }
  var _veg = (() => {
    const rng = makeRng(24143);
    const list = [];
    for (let i = 0; i < 58; i++) {
      const x = 742 + rng() * 566;
      const ry = mainY(x);
      const deep = Math.pow(rng(), 1.7);
      let y = ry + 2 + deep * 64;
      if (y > 534) y = 534;
      const ridge = y < ry + 10;
      list.push({ x, y, h: 6 + rng() * 8, kind: ridge ? "pine" : rng() < 0.5 ? "pine" : "bush", seed: rng(), ridge });
    }
    for (const [x, y] of [[958, 432], [1004, 420], [1040, 446], [1072, 452], [1120, 462], [1152, 474], [1108, 404], [1146, 400], [1064, 386], [1078, 404], [936, 398], [904, 384], [868, 392], [1206, 488], [1238, 500], [886, 410]]) {
      list.push({ x: x + (rng() - 0.5) * 10, y: y + (rng() - 0.5) * 6, h: 7 + rng() * 6, kind: "pine", seed: rng(), ridge: true });
    }
    return list;
  })();
  function vegColor(c, conf) {
    const m = conf.mtn;
    if (conf.snow > 0.55) {
      const night = conf.celestial && conf.celestial.type === "moon";
      return night ? mix(conf.ink, "#0b1216", 0.42) : mix(conf.ink, conf.mist, 0.32);
    }
    let acc = null;
    if (c.seed < m.accentAmt) acc = c.seed * 1.7 % 1 < 0.5 ? m.accent : m.accent2;
    if (m.half) {
      const right = c.x > 1010;
      const p = right ? Math.min(0.95, m.accentAmt + 0.3) : m.accentAmt * 0.4;
      if (c.seed * 3.3 % 1 < p) acc = c.seed * 7.1 % 1 < 0.45 ? m.accent : m.accent2;
    }
    if (acc) return mix(acc, conf.ink, 0.24);
    return mix(conf.ink, m.green, 0.62);
  }
  function drawVeg(ctx, conf, seed) {
    const snowAmt = conf.snow;
    const frozen = snowAmt > 0.55;
    const rng = makeRng(seed ^ 32352);
    for (const c of _veg) {
      if (frozen && c.ridge && c.seed < 0.44) continue;
      const col = vegColor(c, conf);
      ctx.save();
      ctx.fillStyle = rgba(col, 0.9);
      const h = c.h * (frozen ? 0.9 : 1) * (0.8 + rng() * 0.35);
      if (c.kind === "pine") {
        const w = h * 0.34;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - h);
        ctx.lineTo(c.x + w * 0.62, c.y - h * 0.34);
        ctx.lineTo(c.x + w * 0.2, c.y - h * 0.34);
        ctx.lineTo(c.x + w * 0.55, c.y);
        ctx.lineTo(c.x - w * 0.55, c.y);
        ctx.lineTo(c.x - w * 0.2, c.y - h * 0.34);
        ctx.lineTo(c.x - w * 0.62, c.y - h * 0.34);
        ctx.closePath();
        ctx.fill();
        if (snowAmt > 0.45) {
          ctx.strokeStyle = rgba(conf.snowColor, 0.85);
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(c.x - w * 0.42, c.y - h * 0.5);
          ctx.lineTo(c.x, c.y - h);
          ctx.lineTo(c.x + w * 0.36, c.y - h * 0.55);
          ctx.stroke();
        }
      } else {
        const w = h * 0.56;
        const bs = makeRng(2304 + Math.floor(c.x * 7 + c.y * 13));
        for (let k = 0; k < 3; k++) {
          const ox = (bs() - 0.5) * w * 1.8;
          const oy = (bs() - 0.5) * h * 0.22;
          softBlob(ctx, c.x + ox, c.y - h * 0.34 + oy, w * 0.95, h * 0.44, col, 0.42);
          ctx.beginPath();
          ctx.ellipse(c.x + ox, c.y - h * 0.32 + oy, w * 0.42, h * 0.32, 0, 0, TAU);
          ctx.fill();
        }
        if (snowAmt > 0.45) softBlob(ctx, c.x, c.y - h * 0.7, w * 0.9, h * 0.26, conf.snowColor, 0.82);
      }
      ctx.restore();
    }
  }
  function drawSoftRidge(ctx, samples, o) {
    const baseY = 552;
    const yMin = Math.min(...samples.map((s) => s[1]));
    const x0 = samples[0][0], x1 = samples[samples.length - 1][0];
    ctx.save();
    ctx.globalAlpha = o.alpha ?? 1;
    const g = ctx.createLinearGradient(0, yMin - 4, 0, baseY);
    g.addColorStop(0, o.top);
    g.addColorStop(0.55, mix(o.top, o.bot, 0.6));
    g.addColorStop(1, o.bot);
    ridgePath(ctx, samples, baseY);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ridgePath(ctx, samples, baseY);
    ctx.clip();
    const rng = makeRng(4096 + (o.seed || 1));
    const height = baseY - yMin;
    if (o.snowAmt > 0.35) {
      const sl = yMin + height * 0.42 + 8;
      ctx.beginPath();
      for (const [x, y] of samples) ctx.lineTo(x, y);
      for (let i = samples.length - 1; i >= 0; i--) {
        const [x, y] = samples[i];
        ctx.lineTo(x, Math.min(baseY, Math.max(y, sl + noise1(x * 0.025, (o.seed || 1) + 3) * 14)));
      }
      ctx.closePath();
      const sg = ctx.createLinearGradient(0, yMin, 0, sl + 14);
      sg.addColorStop(0, rgba(mix("#ffffff", o.snowColor, 0.5), 0.92));
      sg.addColorStop(0.6, rgba(o.snowColor, 0.86));
      sg.addColorStop(1, rgba(mix(o.snowColor, o.snowShadow, 0.7), 0.72));
      ctx.fillStyle = sg;
      ctx.fill();
      for (let i = 0; i < 7; i++) {
        const x = x0 + rng() * (x1 - x0), y = yMin + 12 + rng() * Math.max(6, height * 0.42);
        softBlob(ctx, x, y, 20 + rng() * 46, 10 + rng() * 20, mix(o.snowShadow, o.top, 0.45), 0.16 + rng() * 0.16);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const x = x0 + rng() * (x1 - x0), y = yMin + 8 + rng() * Math.max(8, height * 0.7);
        softBlob(ctx, x, y, 28 + rng() * 60, 10 + rng() * 22, i % 2 ? mix(o.top, o.bot, 0.45) : mix(o.top, "#000000", 0.18), 0.14 + rng() * 0.16);
      }
    }
    ctx.restore();
    if (o.snowAmt > 0.2) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = rgba(o.snowShadow, 0.5);
      ctx.lineWidth = 2.4 + 4.4 * o.snowAmt;
      ctx.translate(0, 2.4);
      strokeCrest(ctx, samples, baseY - 16);
      ctx.stroke();
      ctx.translate(0, -2.4);
      ctx.strokeStyle = rgba(o.snowColor, 0.9);
      ctx.lineWidth = 1.8 + 3.4 * o.snowAmt;
      strokeCrest(ctx, samples, baseY - 16);
      ctx.stroke();
      ctx.strokeStyle = rgba("#ffffff", 0.55);
      ctx.lineWidth = 1.1;
      ctx.translate(0, -1);
      strokeCrest(ctx, samples, baseY - 20);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = rgba(o.rim, o.rimA ?? 0.22);
      ctx.lineWidth = 1.8;
      strokeCrest(ctx, samples, baseY - 14);
      ctx.stroke();
      ctx.restore();
    }
    const tn = Math.round((o.trees || 0) * 26);
    if (tn > 0) {
      const tr = makeRng(8704 + (o.seed || 1));
      const col = mix(mix(o.top, o.ink || "#1a2320", 0.5), "#000000", 0.12);
      for (let i = 0; i < tn; i++) {
        const x = x0 + 12 + tr() * Math.max(1, x1 - x0 - 24);
        let idx = 0;
        while (idx < samples.length - 1 && samples[idx][0] < x) idx++;
        const y = samples[idx][1];
        if (y > baseY - 16) continue;
        const h = 3.4 + tr() * 4.6, w = h * 0.42;
        ctx.fillStyle = rgba(col, 0.55 + tr() * 0.3);
        ctx.beginPath();
        ctx.moveTo(x, y - h);
        ctx.lineTo(x + w * 0.7, y + 0.5);
        ctx.lineTo(x - w * 0.7, y + 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawMainMountain(ctx, conf, seed) {
    const samples = _profiles.main;
    const baseY = 552;
    const rng = makeRng(seed ^ 4660);
    const snowAmt = conf.snow;
    const rimCol = conf.celestial && conf.celestial.type !== "glow" ? conf.celestial.type === "moon" ? "#e6e8dc" : conf.celestial.glow : mix(conf.mist, "#ffffff", 0.35);
    const mountainTop = conf.ink;
    const mountainMid = mix(conf.ink, conf.inkLight, 0.62);
    const mountainBot = mix(conf.inkLight, conf.mist, 0.58);
    const yMin = 190;
    ctx.save();
    const g = ctx.createLinearGradient(0, yMin, 0, baseY);
    g.addColorStop(0, mountainTop);
    g.addColorStop(0.46, mix(mountainTop, mountainMid, 0.65));
    g.addColorStop(0.8, mountainMid);
    g.addColorStop(1, mountainBot);
    ridgePath(ctx, samples, baseY);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ridgePath(ctx, samples, baseY);
    ctx.clip();
    const lightTone = mix(mountainMid, rimCol, 0.5);
    for (let i = 0; i < 14; i++) {
      const x = 720 + rng() * 620, y = 270 + rng() * 240;
      const light = i % 2 === 0;
      softBlob(ctx, x, y, 60 + rng() * 110, 34 + rng() * 60, light ? lightTone : mix(conf.ink, "#000000", 0.32), 0.16 + rng() * 0.14);
    }
    const strokeCol = mix(conf.ink, "#0a1014", 0.24);
    const strokeLight = mix(mountainMid, rimCol, 0.35);
    for (let i = 0; i < 26; i++) {
      const x = 770 + rng() * 560;
      const ry = mainY(x);
      if (ry > 505) continue;
      const y0 = ry + 8 + rng() * 36;
      const dir = x < APEX.x ? -1 : 1;
      const len = 14 + rng() * 44;
      const x1 = x + dir * (5 + rng() * 20), y1 = Math.min(baseY - 4, y0 + len);
      const mx = x + dir * (rng() * 10 - 2), my = (y0 + y1) / 2;
      brushStroke(ctx, x, y0, mx, my, x1, y1, 1 + rng() * 2.4, rng() < 0.32 ? strokeLight : strokeCol, 0.07 + rng() * 0.13);
    }
    ctx.restore();
    if (snowAmt > 0.05) {
      const snowCol = conf.snowColor, snowSh = conf.snowShadow;
      if (snowAmt < 0.35) {
        const thickBase = 5 + snowAmt * 48;
        const band = samples.filter(([x]) => x >= 726 && x <= 1374);
        const yBot = (x, y) => {
          const fade = clamp(1 - Math.max(0, x - 1090) / 280, 0.25, 1) * clamp((x - 726) / 60, 0.2, 1);
          const n = 0.5 + 0.35 * noise1(x * 0.033, 41) + 0.15 * noise1(x * 0.09, 17);
          return y + thickBase * fade * (0.5 + 0.9 * n);
        };
        ctx.save();
        ctx.beginPath();
        for (const [x, y] of band) ctx.lineTo(x, y);
        for (let i = band.length - 1; i >= 0; i--) {
          const [x, y] = band[i];
          ctx.lineTo(x, yBot(x, y));
        }
        ctx.closePath();
        const sg = ctx.createLinearGradient(0, 250, 0, 470);
        sg.addColorStop(0, rgba(snowCol, 0.96));
        sg.addColorStop(0.55, rgba(snowCol, 0.88));
        sg.addColorStop(1, rgba(mix(snowCol, snowSh, 0.75), 0.74));
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = rgba("#ffffff", 0.8);
        ctx.lineWidth = 2.2;
        ctx.lineJoin = "round";
        strokeCrest(ctx, samples, 520);
        ctx.stroke();
        const pa = Math.min(1, snowAmt * 3.6);
        for (const [px, py, rx, ry, a] of [[872, 382, 26, 8, 0.62], [906, 378, 22, 7, 0.58], [1118, 378, 26, 8, 0.56], [1146, 394, 22, 7, 0.5], [988, 302, 18, 9, 0.5], [1048, 262, 16, 7, 0.46]]) softBlob(ctx, px, py, rx, ry, snowCol, a * pa);
        ctx.restore();
      } else {
        const snowBase = 432 + (snowAmt - 0.35) / 0.65 * 68;
        const snowY = (x) => snowBase + noise1(x * 0.019, 91) * 15 + noise1(x * 0.058, 13) * 6;
        const band = samples.filter(([x]) => x >= 712 && x <= 1380);
        ctx.save();
        ctx.beginPath();
        for (const [x, y] of band) ctx.lineTo(x, y);
        for (let i = band.length - 1; i >= 0; i--) {
          const [x, y] = band[i];
          ctx.lineTo(x, Math.min(baseY, Math.max(y, snowY(x))));
        }
        ctx.closePath();
        const sg = ctx.createLinearGradient(0, 196, 0, snowBase + 22);
        sg.addColorStop(0, "#ffffff");
        sg.addColorStop(0.18, mix("#ffffff", snowCol, 0.55));
        sg.addColorStop(0.55, snowCol);
        sg.addColorStop(1, mix(snowCol, snowSh, 0.62));
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        for (const [x, y] of band) ctx.lineTo(x, y);
        for (let i = band.length - 1; i >= 0; i--) {
          const [x, y] = band[i];
          ctx.lineTo(x, Math.min(baseY, Math.max(y, snowY(x))));
        }
        ctx.closePath();
        ctx.clip();
        const wr = makeRng(24336);
        const shColor = mix(snowSh, conf.inkLight, 0.42);
        for (let i = 0; i < 16; i++) {
          const x = 790 + wr() * 540, y = 210 + wr() * 240;
          softBlob(ctx, x, y, 24 + wr() * 60, 16 + wr() * 40, i % 3 === 0 ? mix(rimCol, "#ffffff", 0.4) : shColor, 0.14 + wr() * 0.16);
        }
        for (let i = 0; i < 8; i++) {
          const x = 1040 + wr() * 150, y = 250 + wr() * 160;
          softBlob(ctx, x, y, 26 + wr() * 26, 60 + wr() * 50, shColor, 0.16 + wr() * 0.12);
        }
        for (let i = 0; i < 8; i++) {
          const idx = 8 + Math.floor(wr() * band.length * 0.62);
          const [x0, y0] = band[Math.min(band.length - 1, idx)];
          const len = 40 + wr() * 80;
          const x1 = Math.min(1330, x0 + len), xm = (x0 + x1) / 2;
          brushStroke(ctx, x0, y0 + 22 + wr() * 30, xm + (wr() - 0.5) * 20, y0 + 40 + wr() * 30, x1, y0 + 60 + wr() * 40, 2 + wr() * 3, shColor, 0.2 + wr() * 0.16);
        }
        ctx.restore();
        const sleet = !(conf.celestial && conf.celestial.type === "moon");
        const rockK = sleet ? 0.5 : 1;
        const rockCol = sleet ? mix(conf.ink, conf.mist, 0.34) : mix(conf.ink, "#0a1016", 0.25);
        const rr = makeRng(3084);
        const rockX = [880, 916, 958, 1004, 1050, 1100, 1150, 1200];
        for (const bx of rockX) {
          const ry = mainY(bx);
          if (ry > snowBase - 14) continue;
          const dir = bx < APEX.x ? -1 : 1;
          const nn = 1 + (rr() < 0.4 ? 1 : 0);
          for (let k = 0; k < nn; k++) {
            const x = bx + (rr() - 0.5) * 8;
            const y0 = ry + 24 + rr() * Math.min(52, Math.max(6, snowBase - ry - 30));
            const len = 10 + rr() * 22;
            const y1 = Math.min(snowBase + 4, y0 + len);
            brushStroke(ctx, x, y0, x + dir * (2 + rr() * 6), (y0 + y1) / 2, x + dir * (4 + rr() * 10), y1, 1.1 + rr() * 2, rockCol, (0.15 + rr() * 0.11) * rockK);
          }
        }
        for (let i = 0; i < 5; i++) {
          const x = 830 + rr() * 420;
          const ry = mainY(x);
          const y = ry + 10 + rr() * Math.max(4, snowBase - ry - 14);
          softBlob(ctx, x, y, 2.5 + rr() * 4, 1.8 + rr() * 2.2, rockCol, (0.14 + rr() * 0.1) * rockK);
        }
        ctx.strokeStyle = rgba("#ffffff", 0.9);
        ctx.lineWidth = 2.6;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        strokeCrest(ctx, samples, snowBase);
        ctx.stroke();
        ctx.restore();
        if (snowAmt > 0.96) {
          const or = makeRng(3341);
          const oldCol = mix(snowSh, conf.inkLight, 0.46);
          for (const [px, py, rx, ry, a] of [[838, 428, 40, 11, 0.34], [892, 452, 32, 9, 0.3], [1006, 436, 38, 10, 0.3], [1092, 462, 46, 11, 0.34], [1188, 468, 44, 10, 0.36], [1266, 480, 38, 9, 0.32], [930, 398, 26, 7, 0.22], [1150, 408, 30, 8, 0.24]]) {
            softBlob(ctx, px + (or() - 0.5) * 14, py + (or() - 0.5) * 6, rx, ry, oldCol, a);
          }
          softBlob(ctx, 1036, 272, 96, 30, "#ffffff", 0.38);
          softBlob(ctx, 1124, 336, 70, 26, "#ffffff", 0.28);
        }
      }
    }
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (snowAmt < 0.35) {
      ctx.strokeStyle = rgba(mix(rimCol, "#ffffff", 0.2), 0.42);
      ctx.lineWidth = 2;
      strokeCrest(ctx, samples, 520);
      ctx.stroke();
    }
    ctx.restore();
    drawVeg(ctx, conf, seed);
    ctx.restore();
  }
  function drawRidges(ctx, conf, view, seed) {
    const snowAmt = conf.snow;
    const farTop0 = mix(conf.ridgeFar, conf.snowColor, snowAmt * 0.45);
    const farBot0 = mix(conf.ridgeFar, conf.mist, 0.72);
    const midTop0 = mix(conf.ridgeMid, conf.snowColor, snowAmt * 0.42);
    const midBot0 = mix(conf.ridgeMid, conf.mist, 0.66);
    const rimCol = conf.celestial && conf.celestial.type !== "glow" ? conf.celestial.type === "moon" ? "#e6e8dc" : conf.celestial.glow : mix(conf.mist, "#ffffff", 0.35);
    const oBase = { ink: conf.ink, snowColor: conf.snowColor, snowShadow: conf.snowShadow, rim: rimCol };
    drawSoftRidge(ctx, _profiles.farBack, { ...oBase, top: mix(farTop0, conf.mist, 0.52), bot: mix(farBot0, conf.mist, 0.55), seed: 3, alpha: 0.9, snowAmt: snowAmt * 0.8, rimA: 0.14, trees: 0.3 });
    drawSoftRidge(ctx, _profiles.farRight, { ...oBase, top: mix(farTop0, conf.mist, 0.32), bot: mix(farBot0, conf.mist, 0.4), seed: 7, alpha: 0.94, snowAmt: snowAmt * 0.84, rimA: 0.2, trees: 0.55 });
    drawSoftRidge(ctx, _profiles.farLeft, { ...oBase, top: farTop0, bot: farBot0, seed: 8, alpha: 1, snowAmt: snowAmt * 0.86, rimA: 0.22, trees: 0.7 });
    softBlob(ctx, 560, 512, 210, 22, conf.mist, 0.4 * conf.mistA);
    softBlob(ctx, 1320, 520, 200, 20, conf.mist, 0.36 * conf.mistA);
    drawSoftRidge(ctx, _profiles.midRight, { ...oBase, top: mix(midTop0, conf.mist, 0.18), bot: midBot0, seed: 11, alpha: 1, snowAmt: snowAmt * 0.9, rimA: 0.26, trees: 1 });
    drawSoftRidge(ctx, _profiles.midLeft, { ...oBase, top: midTop0, bot: midBot0, seed: 23, alpha: 1, snowAmt: snowAmt * 0.88, rimA: 0.26, trees: 1 });
    softBlob(ctx, 800, 500, 150, 18, conf.mist, 0.42 * conf.mistA);
    softBlob(ctx, 1250, 506, 160, 18, conf.mist, 0.4 * conf.mistA);
    drawMainMountain(ctx, conf, seed);
    const a = conf.mistA, m = conf.mist, b = conf.mistBands;
    softBlob(ctx, 770, 508, 190, 22, m, 0.56 * a);
    softBlob(ctx, 900, 522, 270, 28, m, 0.62 * a);
    softBlob(ctx, 740, 538, 400, 24, m, 0.66 * a);
    softBlob(ctx, 1060, 532, 330, 24, m, 0.58 * a);
    softBlob(ctx, 1270, 526, 200, 24, m, 0.54 * a);
    softBlob(ctx, 860, 478, 120, 14, m, 0.32 * a * b);
    softBlob(ctx, 1220, 492, 140, 16, m, 0.38 * a * b);
    softBlob(ctx, 1050, 440, 180, 13, m, 0.24 * a * b);
    softBlob(ctx, 990, 404, 230, 16, m, 0.38 * a * b);
    softBlob(ctx, 1080, 418, 150, 12, m, 0.3 * a * b);
    void view;
  }
  function clipWater(ctx, view) {
    ctx.beginPath();
    ctx.rect(view.x0 - 8, HORIZON, view.x1 - view.x0 + 16, DH - HORIZON + 8);
    ctx.clip();
  }
  function clipBelow(ctx, view, y) {
    ctx.beginPath();
    ctx.rect(view.x0 - 8, y, view.x1 - view.x0 + 16, DH - y + 8);
    ctx.clip();
  }
  function flipDraw(ctx, view, img, aroundY, alpha, blurPx = 0) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (blurPx > 0) ctx.filter = `blur(${blurPx}px)`;
    ctx.translate(0, aroundY * 2);
    ctx.scale(1, -1);
    ctx.drawImage(img, 0, 0, img.width, img.height, view.x0, 0, view.x1 - view.x0, DH);
    ctx.restore();
  }
  function drawWaterBase(ctx, conf, view) {
    ctx.save();
    clipWater(ctx, view);
    const w = conf.water;
    const g = ctx.createLinearGradient(0, HORIZON, 0, DH + 10);
    g.addColorStop(0, rgba(w.top, Math.min(1, w.topA + 0.12)));
    g.addColorStop(0.28, rgba(w.top, w.topA));
    g.addColorStop(0.62, rgba(w.deep, w.deepA * 0.55));
    g.addColorStop(1, rgba(w.deep, w.deepA * 0.95));
    ctx.fillStyle = g;
    ctx.fillRect(view.x0 - 8, HORIZON, view.x1 - view.x0 + 16, DH - HORIZON + 10);
    if (conf.glow && conf.glow.alpha > 0.1) {
      softBlob(ctx, conf.glow.x * DW, HORIZON + 16, 360, 26, conf.glow.color, 0.3 * conf.glow.alpha);
    }
    ctx.restore();
  }
  function drawHorizonMist(ctx, conf, view) {
    const m = conf.mist, a = conf.mistA;
    ctx.save();
    softBlob(ctx, 720, 541, 900, 18, m, 0.46 * a);
    softBlob(ctx, 150, 541, 340, 20, m, 0.56 * a);
    softBlob(ctx, 1300, 541, 300, 18, m, 0.56 * a);
    softBlob(ctx, 480, 546, 420, 15, m, 0.42 * a);
    softBlob(ctx, 1180, 546, 320, 13, m, 0.36 * a);
    softBlob(ctx, 720, 556, 520, 20, m, 0.3 * a * conf.mistBands);
    ctx.restore();
    void view;
  }
  function drawRippleBands(ctx, conf, view, seed) {
    const rng = makeRng(seed ^ 8625);
    const n = Math.round(16 + 24 * conf.ripple);
    const w = conf.water;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const t = Math.pow(rng(), 0.85);
      const y = HORIZON + 7 + t * 350;
      const x = view.x0 - 20 + rng() * (view.x1 - view.x0 + 40);
      const len = (16 + rng() * 90) * (0.6 + 0.8 * t);
      const h = 0.7 + rng() * 1.1 + t * 0.6;
      const light = rng() < 0.62;
      ctx.fillStyle = light ? rgba(w.light, (0.1 + rng() * 0.24) * (0.6 + 0.5 * conf.ripple)) : rgba(w.deep, 0.08 + rng() * 0.1);
      ctx.beginPath();
      ctx.ellipse(x, y, len, h, 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 7; i++) {
      const y = 760 + i * 20 + rng() * 12;
      const x = 160 + rng() * 1280;
      ctx.fillStyle = rgba(i % 2 ? w.light : w.deep, i % 2 ? 0.08 + rng() * 0.06 : 0.06 + rng() * 0.05);
      ctx.beginPath();
      ctx.ellipse(x, y, 120 + rng() * 170, 2.4 + rng() * 2.6, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  function drawWindGlints(ctx, conf, view, seed) {
    if (!(conf.wind > 0.05)) return;
    const wf = conf.wind * (conf.rainfall ? Math.max(0.22, 1 - 0.62 * Math.min(1, (conf.rainfall.count || 0) / 120)) : 1);
    const wr = makeRng(seed ^ 7453);
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const t = Math.pow(wr(), 1.1);
      const y = HORIZON + 10 + t * 310;
      const x = 80 + wr() * 1440;
      const len = (20 + wr() * 80) * (0.6 + 0.6 * t);
      ctx.fillStyle = rgba(conf.water.light, (0.1 + wr() * 0.18) * wf);
      ctx.beginPath();
      ctx.ellipse(x, y, len, 0.9 + 0.8 * wr(), 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    void view;
  }
  function drawDepthFade(ctx, conf, view) {
    ctx.save();
    clipWater(ctx, view);
    const w = conf.water;
    const g = ctx.createLinearGradient(0, 650, 0, DH + 8);
    g.addColorStop(0, rgba(w.deep, 0));
    g.addColorStop(0.55, rgba(w.deep, w.deepA * 0.42));
    g.addColorStop(1, rgba(w.deep, w.deepA * 0.86));
    ctx.fillStyle = g;
    ctx.fillRect(view.x0 - 8, 650, view.x1 - view.x0 + 16, DH - 650 + 10);
    ctx.restore();
  }
  function drawGlitter(ctx, conf, view, seed) {
    const s = conf.shimmer;
    if (!s || !(s.strength > 0.02)) return;
    const gx = s.x * DW;
    const rng = makeRng(seed ^ 24855);
    ctx.save();
    softBlob(ctx, gx, 600, 26 + 34 * s.strength, 110, s.color, 0.16 * s.strength);
    for (let i = 0; i < 46; i++) {
      const t = Math.pow(rng(), 1.25);
      const y = HORIZON + 10 + t * 330;
      const spread = 8 + t * 74;
      const px = gx + (rng() - 0.5) * 2 * spread * 0.95 + (rng() - 0.5) * 12;
      const len = (3 + (9 + 34 * t) * rng()) * 0.75;
      const a = (0.16 + 0.54 * rng()) * s.strength * (1 - 0.52 * t);
      ctx.fillStyle = rgba(s.color, a);
      ctx.beginPath();
      ctx.ellipse(px, y, len, 0.9 + 1.5 * t * rng(), 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 10; i++) {
      const t = Math.pow(rng(), 1.6);
      const y = HORIZON + 14 + t * 240;
      const px = gx + (rng() - 0.5) * (20 + 60 * t);
      const len = 6 + 16 * rng();
      ctx.fillStyle = rgba(mix(s.color, "#ffffff", 0.6), (0.4 + 0.4 * rng()) * s.strength);
      ctx.beginPath();
      ctx.ellipse(px, y, len, 1.2 + 1.2 * rng(), 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    void view;
  }
  function drawShore(ctx, conf, view, seed) {
    const rng = makeRng(seed ^ 24330);
    const w = conf.water;
    ctx.save();
    for (const x of [940, 956, 975, 1e3, 1020, 1120, 1180, 1240, 1262, 1272]) {
      softBlob(ctx, x, 731 + rng() * 12, 3 + rng() * 4, 12 + rng() * 14, mix(conf.ink, w.deep, 0.4), 0.22);
    }
    for (let i = 0; i < 18; i++) {
      const x = 944 + rng() * 326, y = 722 + rng() * 3;
      ctx.fillStyle = rgba(w.light, 0.14 + rng() * 0.2);
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + rng() * 16, 1.3 + rng() * 1.1, 0, 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 8; i++) {
      const x = 965 + rng() * 290, y = 728 + rng() * 18;
      ctx.strokeStyle = rgba(w.light, 0.12 + rng() * 0.12);
      ctx.lineWidth = 0.9 + rng() * 0.7;
      ctx.beginPath();
      ctx.ellipse(x, y, 24 + rng() * 40, 3 + rng() * 2, 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.restore();
    void view;
  }
  var LOTUS = {
    pads: [[704, 856, 40, 11], [760, 880, 46, 12], [824, 862, 38, 10], [676, 888, 36, 9], [874, 890, 42, 11], [804, 902, 48, 12], [640, 868, 32, 9], [930, 874, 40, 10], [972, 894, 34, 9]],
    raised: [[686, 838, 24], [912, 846, 22]],
    blooms: [[740, 842, 1], [806, 850, 0.92], [862, 864, 1.05], [778, 892, 0.86], [900, 880, 0.82]],
    buds: [[886, 852, 0.8], [758, 862, 0.7], [830, 890, 0.7]]
  };
  function drawLotusBloom(ctx, x, y, sc) {
    ctx.save();
    softBlob(ctx, x, y + 6, 22 * sc, 8 * sc, "#ffd9e0", 0.22);
    ctx.strokeStyle = rgba("#44603c", 0.9);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y + 22);
    ctx.quadraticCurveTo(x + 3, y + 10, x, y + 2);
    ctx.stroke();
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.42;
      const lx = x + Math.cos(a) * 13 * sc, ly = y + Math.sin(a) * 9 * sc - 2 * sc;
      ctx.fillStyle = k % 2 ? "#f4b6bf" : "#f9cad0";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 11 * sc, 4.6 * sc, a, 0, TAU);
      ctx.fill();
    }
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.36;
      ctx.fillStyle = k % 2 ? "#fbe0e2" : "#f7cfd2";
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 8 * sc, y + Math.sin(a) * 6 * sc - 1, 8.6 * sc, 3.8 * sc, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "#f2d064";
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 4.6 * sc, 3.4 * sc, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#d9a03a";
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x - 4 + k * 2, y - 2.2 + k % 2 * 1.4, 0.9, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = rgba("#fff6f0", 0.55);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 6 * sc, y - 4 * sc);
    ctx.quadraticCurveTo(x, y - 13 * sc, x + 6 * sc, y - 4 * sc);
    ctx.stroke();
    ctx.restore();
  }
  function drawLotusBud(ctx, x, y, sc) {
    ctx.save();
    ctx.strokeStyle = rgba("#44603c", 0.9);
    ctx.lineWidth = 1.9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y + 20);
    ctx.quadraticCurveTo(x + 2, y + 9, x, y + 2);
    ctx.stroke();
    ctx.fillStyle = "#f2b2ba";
    ctx.beginPath();
    ctx.moveTo(x, y - 11 * sc);
    ctx.quadraticCurveTo(x + 6 * sc, y - 3 * sc, x + 2.4 * sc, y + 4 * sc);
    ctx.quadraticCurveTo(x, y + 5.4 * sc, x - 2.4 * sc, y + 4 * sc);
    ctx.quadraticCurveTo(x - 6 * sc, y - 3 * sc, x, y - 11 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba("#fff0f0", 0.6);
    ctx.beginPath();
    ctx.ellipse(x - 1.2, y - 3 * sc, 1.6 * sc, 4.6 * sc, 0.18, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  function drawLotus(ctx, conf, seed) {
    if (!(conf.lotus > 0.05)) return;
    const rng = makeRng(seed ^ 4208);
    const amt = clamp(conf.lotus, 0, 1.1);
    const L = LOTUS;
    const stem = (x0, y0, x1, y1) => {
      ctx.strokeStyle = rgba(mix("#3e5a3a", conf.ink, 0.25), 0.85);
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.2, (y0 + y1) / 2, x1, y1);
      ctx.stroke();
    };
    for (let i = 0; i < L.pads.length; i++) {
      const [x, y, rx, ry] = L.pads[i];
      if (rng() > 0.25 + 0.9 * amt) continue;
      softBlob(ctx, x, y + ry + 5, rx * 1.02, ry * 1.5, mix("#1e3a30", conf.water.deep, 0.4), 0.42);
      const pg = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
      pg.addColorStop(0, mix("#4f7a45", conf.ink, 0.28));
      pg.addColorStop(0.55, mix("#3a6038", conf.ink, 0.22));
      pg.addColorStop(1, mix("#284a30", conf.ink, 0.28));
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba("#c8d898", 0.34);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 0.94, ry * 0.9, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.strokeStyle = rgba("#a8c080", 0.18);
      ctx.lineWidth = 0.8;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(x, y + 1);
        ctx.lineTo(x + k * rx * 0.34, y - ry * 0.72);
        ctx.stroke();
      }
      ctx.fillStyle = rgba(conf.water.deep, 0.55);
      ctx.beginPath();
      ctx.moveTo(x + rx * 0.1, y + ry * 0.2);
      ctx.lineTo(x + rx * 0.98, y - ry * 0.1);
      ctx.lineTo(x + rx * 0.8, y + ry * 0.55);
      ctx.closePath();
      ctx.fill();
      if (rng() < 0.6) softBlob(ctx, x - rx * 0.25, y - ry * 0.35, 4, 2.2, "#fff6dc", 0.5);
    }
    for (const [x, y, r] of L.raised) {
      if (rng() > 0.3 + amt * 0.7) continue;
      stem(x, y + 44, x, y + 2);
      softBlob(ctx, x, y + 50, r * 0.9, 8, mix("#1e3a30", conf.water.deep, 0.4), 0.4);
      const pg = ctx.createLinearGradient(x - r, y - r * 0.8, x + r, y + r * 0.8);
      pg.addColorStop(0, "#5f8a4a");
      pg.addColorStop(1, "#2c5034");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.62, -0.22, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba("#d8e4a8", 0.4);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.92, r * 0.55, -0.22, Math.PI * 1.02, Math.PI * 1.9);
      ctx.stroke();
      for (let k = -2; k <= 2; k++) {
        ctx.strokeStyle = rgba("#c0d490", 0.22);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x, y + 1);
        ctx.lineTo(x + k * r * 0.4, y - r * 0.42);
        ctx.stroke();
      }
    }
    for (const [x, y, sc] of L.blooms) {
      if (rng() > 0.2 + 0.85 * amt) continue;
      drawLotusBloom(ctx, x, y, sc);
    }
    for (const [x, y, sc] of L.buds) {
      if (rng() > amt) continue;
      drawLotusBud(ctx, x, y, sc);
    }
  }
  function drawDuckweed(ctx, conf, seed) {
    if (!(conf.duckweed > 0.05)) return;
    const rng = makeRng(seed ^ 53444);
    const n = Math.round(90 * conf.duckweed);
    const cols = ["#7da257", "#93b364", "#5f8446", "#a8c070"];
    ctx.save();
    for (let i = 0; i < n; i++) {
      const nearShore = i % 5 === 0;
      const x = nearShore ? 930 + rng() * 150 : 590 + rng() * 460;
      const y = nearShore ? 734 + rng() * 24 : 826 + rng() * 70;
      const r = 1.1 + rng() * 1.7;
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = rgba(cols[Math.floor(rng() * cols.length)], 0.55 + rng() * 0.3);
        ctx.beginPath();
        ctx.ellipse(x + (rng() - 0.5) * 9, y + (rng() - 0.5) * 4, r, r * 0.62, 0, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawIce(ctx, conf, seed) {
    if (!(conf.ice > 0.05)) return;
    const rng = makeRng(seed ^ 7392);
    const ice = conf.ice;
    const floes = [[700, 838, 84, 17], [858, 874, 74, 15], [604, 888, 58, 12], [972, 860, 50, 11], [790, 900, 92, 14], [918, 902, 62, 10], [642, 850, 42, 9], [1006, 892, 38, 8], [944, 748, 54, 10], [1238, 752, 46, 9], [1128, 750, 42, 8], [680, 902, 64, 11], [1040, 872, 44, 9]];
    ctx.save();
    for (const [x, y, w, h] of floes) {
      if (rng() > 0.18 + ice * 0.95) continue;
      const sc = 0.72 + 0.42 * ice;
      const ww = w * sc * (0.85 + rng() * 0.3), hh = h * sc * (0.85 + rng() * 0.3);
      softBlob(ctx, x, y + 3, ww * 1.05, hh * 1.3, mix("#2c4450", conf.water.deep, 0.3), 0.32);
      const pts = [];
      const n = 12;
      const rr = makeRng(Math.floor(x * 13 + y * 7));
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU;
        const rad = 1 + (rr() - 0.5) * 0.34;
        pts.push([x + Math.cos(a) * ww * rad, y + Math.sin(a) * hh * rad]);
      }
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let k = 1; k < n; k++) ctx.lineTo(pts[k][0], pts[k][1]);
      ctx.closePath();
      const ig = ctx.createLinearGradient(x, y - hh, x, y + hh);
      if (ice > 0.7) {
        ig.addColorStop(0, rgba("#ffffff", 0.9));
        ig.addColorStop(0.45, rgba(conf.snowColor, 0.88));
        ig.addColorStop(1, rgba(mix("#c8dce8", conf.snowShadow, 0.5), 0.8));
      } else {
        ig.addColorStop(0, rgba("#eef5fa", 0.82));
        ig.addColorStop(0.5, rgba(mix("#cfe2ee", conf.water.light, 0.25), 0.68));
        ig.addColorStop(1, rgba(mix("#9fbccd", conf.water.deep, 0.3), 0.62));
      }
      ctx.fillStyle = ig;
      ctx.fill();
      ctx.strokeStyle = rgba("#ffffff", 0.6 * Math.min(1, 0.4 + ice));
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - ww * 0.72, y - hh * 0.25);
      ctx.quadraticCurveTo(x - ww * 0.3, y - hh * 1.02, x + ww * 0.35, y - hh * 0.8);
      ctx.stroke();
      ctx.strokeStyle = rgba(mix("#6f8ea2", conf.water.deep, 0.3), 0.42);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x - ww * 0.45, y - hh * 0.1);
      ctx.lineTo(x - ww * 0.08, y + hh * 0.25);
      ctx.lineTo(x + ww * 0.3, y + hh * 0.05);
      ctx.stroke();
      if (ice > 0.7) softBlob(ctx, x - ww * 0.1, y - hh * 0.2, ww * 0.72, hh * 0.62, "#ffffff", 0.72);
    }
    if (ice > 0.78) {
      const sr = makeRng(7397);
      for (let k = 0; k < 3; k++) {
        const x = 700 + k * 130 + sr() * 30, y = 878 + k * 9 + sr() * 6;
        softBlob(ctx, x, y, 86 - k * 12, 14, "#e8eef4", 0.62);
        softBlob(ctx, x - 8, y - 3, 60 - k * 10, 7, "#ffffff", 0.72);
        ctx.strokeStyle = rgba("#9fb6c6", 0.5);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 80 - k * 12, 12, 0, 0.15, Math.PI - 0.3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawForegroundWater(ctx, conf, view, seed) {
    drawLotus(ctx, conf, seed);
    drawDuckweed(ctx, conf, seed);
    drawIce(ctx, conf, seed);
    void view;
  }
  function drawDew(ctx, conf, seed) {
    const rng = makeRng(seed ^ 56951);
    const pts = [];
    for (const t of BRANCH.tips) pts.push([t[0], t[1]]);
    for (const t of TREE.tips) pts.push([t[0], t[1]]);
    for (const x of [950, 960, 1248, 1258, 1006, 1220]) for (let k = 0; k < 3; k++) pts.push([x + (rng() - 0.5) * 20, 690 + rng() * 24]);
    ctx.save();
    for (const [x, y] of pts) {
      if (rng() > 0.78) continue;
      const px = x + (rng() - 0.5) * 9, py = y + (rng() - 0.5) * 9;
      const r = 1.6 + rng() * 1.8;
      softBlob(ctx, px, py, r * 4, r * 4, "#fff6d8", 0.34 * conf.dew + 0.18);
      ctx.fillStyle = rgba("#fffbe8", 0.92);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba("#ffffff", 0.95);
      ctx.beginPath();
      ctx.arc(px - r * 0.3, py - r * 0.34, r * 0.36, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  var _grain = null;
  function getGrainTile() {
    if (_grain) return _grain;
    const s = 512;
    const c = mkCanvas(s, s);
    const x = c.getContext("2d");
    const img = x.createImageData(s, s);
    const d = img.data;
    const rng = makeRng(39447);
    for (let i = 0; i < s * s; i++) {
      let v = 128 + (rng() - 0.5) * 44 + (rng() < 0.02 ? (rng() - 0.5) * 70 : 0);
      v = clamp(v, 0, 255);
      d[i * 4] = clamp(v + (rng() - 0.5) * 6, 0, 255);
      d[i * 4 + 1] = v;
      d[i * 4 + 2] = clamp(v - 6, 0, 255);
      d[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    const fr = makeRng(61875);
    for (let k = 0; k < 110; k++) {
      const fx = fr() * s, fy = fr() * s, len = 6 + fr() * 24, a = fr() * Math.PI;
      x.strokeStyle = fr() < 0.5 ? "rgba(255,252,240,0.10)" : "rgba(40,36,28,0.08)";
      x.lineWidth = 0.6 + fr() * 0.6;
      x.beginPath();
      x.moveTo(fx, fy);
      x.quadraticCurveTo(fx + Math.cos(a) * len * 0.5 + (fr() - 0.5) * 5, fy + Math.sin(a) * len * 0.5 + (fr() - 0.5) * 5, fx + Math.cos(a) * len, fy + Math.sin(a) * len);
      x.stroke();
    }
    _grain = c;
    return c;
  }
  function applyAtmosphere(ctx, conf, view, seed) {
    const Wd = view.Wd, Hd = view.Hd;
    const dark = conf.bg === "dark";
    const def = dark ? { color: "#070b12", left: 0.46, right: 0.4, bottom: 0.24 } : { color: "#f7f2e5", left: 0.46, right: 0.4, bottom: 0.16 };
    const v = { ...def, ...conf.veils || {} };
    const col = v.color;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!view.portrait) {
      let g = ctx.createLinearGradient(0, 0, Wd * 0.46, 0);
      g.addColorStop(0, rgba(col, v.left * 1.12));
      g.addColorStop(0.3, rgba(col, v.left * 0.84));
      g.addColorStop(0.66, rgba(col, v.left * 0.34));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, Wd * 0.46, Hd);
      g = ctx.createLinearGradient(Wd * 0.6, 0, Wd, 0);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(0.36, rgba(col, v.right * 0.34));
      g.addColorStop(0.72, rgba(col, v.right * 0.82));
      g.addColorStop(1, rgba(col, v.right * 1.14));
      ctx.fillStyle = g;
      ctx.fillRect(Wd * 0.6, 0, Wd * 0.4, Hd);
      const tr = dark ? 0.34 : 0.28;
      softBlob(ctx, Wd * 0.88, Hd * 0.01, Wd * 0.3, Hd * 0.3, col, tr);
      softBlob(ctx, Wd * 0.99, Hd * 0.26, Wd * 0.28, Hd * 0.36, col, tr * 0.95);
      softBlob(ctx, Wd * 0.92, Hd * 0.52, Wd * 0.24, Hd * 0.22, col, tr * 0.42);
      g = ctx.createLinearGradient(0, Hd * 0.86, 0, Hd);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(1, rgba(col, v.bottom));
      ctx.fillStyle = g;
      ctx.fillRect(0, Hd * 0.86, Wd, Hd * 0.14);
    } else {
      let g = ctx.createLinearGradient(0, 0, 0, Hd * 0.24);
      g.addColorStop(0, rgba(col, dark ? 0.42 : 0.34));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, Wd, Hd * 0.24);
      g = ctx.createLinearGradient(0, Hd * 0.68, 0, Hd);
      g.addColorStop(0, rgba(col, 0));
      g.addColorStop(1, rgba(col, dark ? 0.62 : 0.5));
      ctx.fillStyle = g;
      ctx.fillRect(0, Hd * 0.68, Wd, Hd * 0.32);
      g = ctx.createLinearGradient(0, 0, Wd * 0.22, 0);
      g.addColorStop(0, rgba(col, 0.3));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, Wd * 0.22, Hd);
    }
    const vg = conf.vignette || { color: dark ? "#03060a" : "#2e261c", alpha: dark ? 0.46 : 0.2 };
    const rad = Math.hypot(Wd, Hd);
    const rr = ctx.createRadialGradient(Wd * 0.5, Hd * 0.46, Math.min(Wd, Hd) * 0.34, Wd * 0.5, Hd * 0.5, rad * 0.6);
    rr.addColorStop(0, rgba(vg.color, 0));
    rr.addColorStop(0.62, rgba(vg.color, vg.alpha * 0.38));
    rr.addColorStop(1, rgba(vg.color, vg.alpha));
    ctx.fillStyle = rr;
    ctx.fillRect(0, 0, Wd, Hd);
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = ctx.createPattern(getGrainTile(), "repeat");
    ctx.fillRect(0, 0, Wd, Hd);
    ctx.restore();
    ctx.restore();
    void seed;
  }
  function drawBoatGeometry(ctx, conf) {
    const snowAmt = Math.max(conf.snow, conf.frost * 0.6);
    const lit = conf.boatLantern;
    const hullTop = mix(conf.ink, "#3a3228", 0.45);
    const hullBot = mix(conf.ink, "#0b1012", 0.5);
    const rimCol = conf.bg === "dark" ? "#c8d2d4" : conf.celestial ? conf.celestial.glow : "#f5ead2";
    ctx.beginPath();
    ctx.moveTo(-64, -9);
    ctx.quadraticCurveTo(-56, 0, -36, 5);
    ctx.quadraticCurveTo(-12, 10, 14, 10);
    ctx.quadraticCurveTo(42, 9, 58, 2);
    ctx.quadraticCurveTo(65, -2, 69, -8);
    ctx.quadraticCurveTo(58, -2, 44, -1);
    ctx.quadraticCurveTo(20, 1, 0, 1);
    ctx.quadraticCurveTo(-30, 1, -50, -4);
    ctx.closePath();
    const hg = ctx.createLinearGradient(0, -9, 0, 12);
    hg.addColorStop(0, hullTop);
    hg.addColorStop(0.55, mix(hullTop, hullBot, 0.6));
    hg.addColorStop(1, hullBot);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = rgba(rimCol, conf.bg === "dark" ? 0.42 : 0.6);
    ctx.lineWidth = 1.3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-58, -6);
    ctx.quadraticCurveTo(-48, -1, -30, 1);
    ctx.stroke();
    if (snowAmt > 0.25) {
      const sa = clamp((snowAmt - 0.15) * 1.3, 0, 1);
      ctx.strokeStyle = rgba(conf.snowColor, 0.95);
      ctx.lineWidth = 2 + 2.6 * sa;
      ctx.beginPath();
      ctx.moveTo(-52, -4.2);
      ctx.quadraticCurveTo(-34, 0.4, -10, 1.6);
      ctx.quadraticCurveTo(16, 2.2, 44, -0.2);
      ctx.stroke();
      ctx.strokeStyle = rgba("#ffffff", 0.75);
      ctx.lineWidth = 0.9 + 0.8 * sa;
      ctx.beginPath();
      ctx.moveTo(-48, -4.6);
      ctx.quadraticCurveTo(-32, -0.4, -10, 0.4);
      ctx.stroke();
    }
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-9, 4);
    ctx.lineTo(-9, -8);
    ctx.quadraticCurveTo(-9, -25, 10, -26);
    ctx.quadraticCurveTo(31, -27, 35, -10);
    ctx.lineTo(35, 4);
    ctx.closePath();
    const cg = ctx.createLinearGradient(-9, -26, 35, 4);
    cg.addColorStop(0, mix(conf.ink, "#3f463c", 0.5));
    cg.addColorStop(0.6, mix(conf.ink, "#1b201c", 0.55));
    cg.addColorStop(1, mix(conf.ink, "#0c1010", 0.5));
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let k = 0; k < 6; k++) {
      const x = -6 + k * 8;
      ctx.strokeStyle = rgba(mix(conf.ink, "#a89a6a", 0.32), 0.28);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, -26);
      ctx.quadraticCurveTo(x + 2, -10, x, 5);
      ctx.stroke();
      ctx.strokeStyle = rgba(mix(conf.ink, "#000", 0.4), 0.32);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 3, -26);
      ctx.quadraticCurveTo(x + 5, -10, x + 3, 5);
      ctx.stroke();
    }
    const csh = ctx.createLinearGradient(-9, 0, 16, 0);
    csh.addColorStop(0, rgba("#000000", 0.45));
    csh.addColorStop(1, rgba("#000000", 0));
    ctx.fillStyle = csh;
    ctx.fillRect(-11, -28, 28, 34);
    ctx.restore();
    ctx.strokeStyle = rgba(rimCol, 0.4);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, -8);
    ctx.quadraticCurveTo(-9, -25, 10, -26);
    ctx.quadraticCurveTo(31, -27, 35, -10);
    ctx.stroke();
    if (snowAmt > 0.25) {
      const sa = clamp((snowAmt - 0.15) * 1.3, 0, 1);
      ctx.lineCap = "round";
      ctx.strokeStyle = rgba(conf.snowShadow, 0.6);
      ctx.lineWidth = 4.2 + 4.6 * sa;
      ctx.beginPath();
      ctx.moveTo(-7, -10);
      ctx.quadraticCurveTo(-7, -27, 11, -28);
      ctx.quadraticCurveTo(31, -28, 36, -12);
      ctx.stroke();
      ctx.strokeStyle = rgba(conf.snowColor, 0.96);
      ctx.lineWidth = 3 + 3.4 * sa;
      ctx.beginPath();
      ctx.moveTo(-7, -10);
      ctx.quadraticCurveTo(-7, -27, 11, -28);
      ctx.quadraticCurveTo(31, -28, 36, -12);
      ctx.stroke();
      ctx.strokeStyle = rgba("#ffffff", 0.7);
      ctx.lineWidth = 1.1 + 0.8 * sa;
      ctx.beginPath();
      ctx.moveTo(-6, -13);
      ctx.quadraticCurveTo(-6, -28, 11, -29);
      ctx.stroke();
    }
    ctx.restore();
    const dark = mix(conf.ink, "#131614", 0.5);
    ctx.strokeStyle = rgba(dark, 0.85);
    ctx.lineWidth = 1.15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-27, -9);
    ctx.quadraticCurveTo(8, -30, 54, -43);
    ctx.stroke();
    ctx.strokeStyle = rgba(rimCol, 0.32);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-26, -10);
    ctx.quadraticCurveTo(8, -31, 54, -44);
    ctx.stroke();
    ctx.strokeStyle = rgba(dark, 0.38);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(54, -43);
    ctx.quadraticCurveTo(57, -24, 57, -7);
    ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(-44, 3);
    ctx.quadraticCurveTo(-45, -9, -38, -13);
    ctx.quadraticCurveTo(-32, -14, -30, -8);
    ctx.quadraticCurveTo(-26, 0, -28, 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-37, -16, 4.3, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-50, -15.5);
    ctx.quadraticCurveTo(-37, -28, -24, -15.5);
    ctx.quadraticCurveTo(-37, -18.5, -50, -15.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(rimCol, 0.42);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-47, -16.4);
    ctx.quadraticCurveTo(-37, -26.5, -27, -16.2);
    ctx.stroke();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-35, -8);
    ctx.quadraticCurveTo(-28, -9, -24, -11);
    ctx.stroke();
    if (lit > 0.12) {
      ctx.strokeStyle = rgba(dark, 0.9);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-53, -5);
      ctx.lineTo(-55, -23);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-55, -23);
      ctx.lineTo(-56, -30);
      ctx.stroke();
      const gx = -56, gy = -36;
      const lg = ctx.createRadialGradient(gx - 1, gy - 1.4, 0.5, gx, gy, 7.4);
      if (lit > 0.28) {
        lg.addColorStop(0, "#fff8da");
        lg.addColorStop(0.55, "#ffd488");
        lg.addColorStop(1, "#e69646");
      } else {
        lg.addColorStop(0, "#b9644a");
        lg.addColorStop(1, "#5e2a22");
      }
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 5, 6.6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#1d1a18";
      ctx.fillRect(gx - 3, gy - 8.8, 6, 2.1);
      ctx.fillRect(gx - 2.6, gy + 6.4, 5.2, 2);
      if (lit > 0.28) {
        softBlob(ctx, gx, gy, 13, 13, "#ffcf86", 0.55 * Math.min(1, lit + 0.2));
        softBlob(ctx, gx, gy, 2.6, 3, "#fffbe8", 0.95);
      }
    }
  }
  function makeBoatSprite(conf, R) {
    const W = 240, H = 160, ox = 120, oy = 62;
    const c = mkCanvas(W * R, H * R);
    const x = c.getContext("2d");
    x.setTransform(R, 0, 0, R, 0, 0);
    x.save();
    x.beginPath();
    x.rect(-ox, 0, W, H - oy);
    x.clip();
    x.globalAlpha = 0.42;
    x.filter = "blur(1.3px)";
    x.translate(ox, oy);
    x.scale(1, -1);
    drawBoatGeometry(x, conf);
    x.restore();
    x.save();
    const wr = makeRng(45223);
    for (let k = 0; k < 8; k++) {
      const yy = oy + 3 + k * 5.6 + wr() * 3;
      x.strokeStyle = rgba(conf.water.deep, 0.34);
      x.lineWidth = 1.3;
      x.beginPath();
      x.moveTo(ox - 64 + wr() * 14, yy);
      x.lineTo(ox + 58 - wr() * 18, yy + (wr() - 0.5) * 2);
      x.stroke();
    }
    x.restore();
    x.save();
    x.translate(ox, oy);
    drawBoatGeometry(x, conf);
    x.restore();
    return { canvas: c, W, H, ox, oy, R };
  }
  function buildStatic(Wd, Hd, id, opts = {}) {
    const conf = getTermArt(id);
    const view = makeView(Wd, Hd);
    const seed = (hashStr(id) ^ (opts.seed ?? 2026) >>> 0) >>> 0;
    const skyC = mkCanvas(Wd, Hd);
    let c = skyC.getContext("2d");
    applyDesign(c, view);
    drawSky(c, conf, view, seed);
    const cels = [];
    if (conf.celestial) cels.push({ cel: conf.celestial, main: true, ...makeCelestialSprite(conf.celestial, conf, view) });
    if (conf.moon) cels.push({ cel: conf.moon, main: false, ...makeCelestialSprite(conf.moon, conf, view) });
    const ridgeC = mkCanvas(Wd, Hd);
    c = ridgeC.getContext("2d");
    applyDesign(c, view);
    drawRidges(c, conf, view, seed);
    const islandC = mkCanvas(Wd, Hd);
    c = islandC.getContext("2d");
    applyDesign(c, view);
    const anchors = drawIsland(c, conf, view, seed);
    const branchC = mkCanvas(Wd, Hd);
    c = branchC.getContext("2d");
    applyDesign(c, view);
    drawForegroundBranch(c, conf, seed);
    const bolt = conf.lightning ? makeBolt(conf.lightning, seed) : null;
    const base = mkCanvas(Wd, Hd);
    const b = base.getContext("2d");
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.drawImage(skyC, 0, 0);
    for (const cs of cels) {
      const d = designToDevice(view, cs.cel.x * DW, cs.cel.y * DH);
      b.drawImage(cs.canvas, Math.round(d[0] - cs.canvas.width / 2), Math.round(d[1] - cs.canvas.height / 2));
    }
    applyDesign(b, view);
    if (bolt) drawBolt(b, bolt, conf.lightning, 0.95);
    b.save();
    clipWater(b, view);
    flipDraw(b, view, skyC, HORIZON, 0.58, 2.2);
    b.restore();
    drawWaterBase(b, conf, view);
    if (bolt) {
      b.save();
      clipWater(b, view);
      drawBolt(b, bolt, conf.lightning, 0.22);
      softBlob(b, bolt.x, 548, 120, 12, conf.lightning.color || "#ece4ff", 0.18);
      b.restore();
    }
    b.save();
    b.restore();
    b.drawImage(ridgeC, 0, 0, ridgeC.width, ridgeC.height, view.x0, 0, view.x1 - view.x0, DH);
    b.save();
    clipWater(b, view);
    flipDraw(b, view, ridgeC, 550, 0.46, 2.8);
    b.restore();
    drawHorizonMist(b, conf, view);
    drawRippleBands(b, conf, view, seed);
    drawWindGlints(b, conf, view, seed);
    drawDepthFade(b, conf, view);
    drawGlitter(b, conf, view, seed);
    b.drawImage(islandC, 0, 0, islandC.width, islandC.height, view.x0, 0, view.x1 - view.x0, DH);
    b.save();
    clipBelow(b, view, ISLAND_WL);
    flipDraw(b, view, islandC, ISLAND_WL, 0.6, 2.8);
    b.restore();
    drawShore(b, conf, view, seed);
    drawForegroundWater(b, conf, view, seed);
    b.drawImage(branchC, 0, 0, branchC.width, branchC.height, view.x0, 0, view.x1 - view.x0, DH);
    if (conf.dew > 0.05) drawDew(b, conf, seed);
    applyAtmosphere(b, conf, view, seed);
    const boat = makeBoatSprite(conf, (view.sx + view.sy) / 2);
    return { base, view, conf, anchors, cel: cels[0] ? cels[0].cel : null, cels, bolt, boat, seed, id };
  }

  // src/scene.js
  var HORIZON2 = 540;
  var BOAT_X = 600;
  var BOAT_Y = 730;
  var PAV_X2 = 1160;
  var PAV_BASE2 = 682;
  var DEFAULT_SEED = 2026;
  var STILL_TIME = 6;
  var TAU2 = Math.PI * 2;
  var mod = (a, n) => (a % n + n) % n;
  var easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  var easeOut = (t) => 1 - Math.pow(1 - t, 3);
  var rnd = (a, b) => a + Math.random() * (b - a);
  var pickR = (arr) => arr[Math.floor(Math.random() * arr.length) % arr.length];
  var glowCache = /* @__PURE__ */ new Map();
  function glowSprite(color) {
    let c = glowCache.get(color);
    if (c) return c;
    c = mkCanvas(64, 64);
    const x = c.getContext("2d");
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
  var _snowSprite = null;
  function snowSprite() {
    if (_snowSprite) return _snowSprite;
    const c = mkCanvas(48, 48);
    const x = c.getContext("2d");
    const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.22, "rgba(255,255,255,0.96)");
    g.addColorStop(0.5, "rgba(255,252,246,0.52)");
    g.addColorStop(0.8, "rgba(255,250,240,0.12)");
    g.addColorStop(1, "rgba(255,250,240,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 48, 48);
    _snowSprite = c;
    return c;
  }
  var staticCache = /* @__PURE__ */ new Map();
  var _termIds = listTermIds();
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
      const lim = Wd * Hd > 26e5 ? 3 : 5;
      while (staticCache.size > lim) staticCache.delete(staticCache.keys().next().value);
    }
    return st;
  }
  function drawPetal(ctx, size, color, kind) {
    const s = size;
    if (kind === "blossom") {
      ctx.fillStyle = color;
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU2 / 5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62, s * 0.62, s * 0.38, a, 0, TAU2);
        ctx.fill();
      }
      ctx.fillStyle = rgba("#fff6f2", 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.24, 0, TAU2);
      ctx.fill();
      ctx.fillStyle = rgba("#e8b040", 0.9);
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.12, 0, TAU2);
      ctx.fill();
      return;
    }
    if (kind === "maple") {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + k * TAU2 / 5;
        const a2 = a + TAU2 / 10;
        ctx.lineTo(Math.cos(a) * s * 1.18, Math.sin(a) * s * 1.18);
        ctx.lineTo(Math.cos(a2) * s * 0.5, Math.sin(a2) * s * 0.5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(mix(color, "#3a1c12", 0.55), 0.85);
      ctx.lineWidth = Math.max(0.8, s * 0.14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(s * 0.12, s * 0.95);
      ctx.stroke();
      ctx.fillStyle = rgba("#ffe9b0", 0.24);
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, -s * 0.24, s * 0.34, s * 0.2, -0.5, 0, TAU2);
      ctx.fill();
      return;
    }
    if (kind === "ginkgo") {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.98);
      ctx.quadraticCurveTo(-s * 0.26, s * 0.38, -s * 1.16, -s * 0.02);
      ctx.quadraticCurveTo(-s * 1.24, -s * 0.78, -s * 0.46, -s * 1);
      ctx.quadraticCurveTo(-s * 0.12, -s * 0.66, 0, -s * 0.7);
      ctx.quadraticCurveTo(s * 0.12, -s * 0.66, s * 0.46, -s * 1);
      ctx.quadraticCurveTo(s * 1.24, -s * 0.78, s * 1.16, -s * 0.02);
      ctx.quadraticCurveTo(s * 0.26, s * 0.38, 0, s * 0.98);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(mix(color, "#7a4a1a", 0.52), 0.7);
      ctx.lineWidth = Math.max(0.7, s * 0.085);
      ctx.beginPath();
      ctx.moveTo(0, s * 0.98);
      ctx.lineTo(0, -s * 0.12);
      ctx.stroke();
      for (const k of [-0.68, -0.36, 0.36, 0.68]) {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.06);
        ctx.lineTo(k * s * 1.06, -s * 0.82);
        ctx.stroke();
      }
      ctx.fillStyle = rgba("#fff2bc", 0.32);
      ctx.beginPath();
      ctx.ellipse(-s * 0.36, -s * 0.46, s * 0.38, s * 0.22, -0.55, 0, TAU2);
      ctx.fill();
      return;
    }
    if (kind === "leaf") {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-s * 1.15, 0);
      ctx.quadraticCurveTo(-s * 0.15, -s * 0.78, s * 1.2, 0);
      ctx.quadraticCurveTo(-s * 0.15, s * 0.78, -s * 1.15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba(mix(color, "#3a2814", 0.6), 0.7);
      ctx.lineWidth = Math.max(0.7, s * 0.1);
      ctx.beginPath();
      ctx.moveTo(-s * 0.95, 0);
      ctx.lineTo(s * 1, 0);
      ctx.stroke();
      ctx.strokeStyle = rgba("#fff1c0", 0.34);
      ctx.lineWidth = Math.max(0.6, s * 0.08);
      ctx.beginPath();
      ctx.moveTo(-s * 0.55, -s * 0.1);
      ctx.quadraticCurveTo(0, -s * 0.42, s * 0.7, -s * 0.12);
      ctx.stroke();
      return;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.58, 0, 0, TAU2);
    ctx.fill();
    ctx.fillStyle = rgba("#ffffff", 0.34);
    ctx.beginPath();
    ctx.ellipse(-s * 0.28, -s * 0.18, s * 0.52, s * 0.26, -0.35, 0, TAU2);
    ctx.fill();
    ctx.fillStyle = rgba(mix(color, "#7a2a2a", 0.5), 0.5);
    ctx.beginPath();
    ctx.ellipse(s * 0.55, s * 0.05, s * 0.22, s * 0.32, 0.2, 0, TAU2);
    ctx.fill();
  }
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
  function drawBirdV(ctx, x, y, s, flap, color, alpha, lw = 0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha *= alpha;
    ctx.lineWidth = lw || Math.max(1, s * 0.22);
    ctx.lineCap = "round";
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
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.2, s * 0.19);
    const wy = flap * s * 0.5;
    ctx.beginPath();
    ctx.moveTo(-s * 1.2, -wy * 0.4);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.52 - wy * 0.6, 0, 0);
    ctx.quadraticCurveTo(s * 0.5, -s * 0.52 - wy * 0.6, s * 1.2, -wy * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, s * 0.06, s * 0.42, s * 0.17, 0, 0, TAU2);
    ctx.fill();
    ctx.lineWidth = Math.max(1, s * 0.15);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.02);
    ctx.lineTo(-s * 0.95, s * 0.12);
    ctx.stroke();
    ctx.restore();
  }
  function drawSwallow(ctx, x, y, s, rot, flap, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    const wy = flap * s * 0.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.36, s * 0.13, 0, 0, TAU2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.32, -s * 0.02, s * 0.115, 0, TAU2);
    ctx.fill();
    ctx.lineWidth = s * 0.085;
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, 0);
    ctx.lineTo(-s * 0.82, -s * 0.26 - flap * s * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.26, 0);
    ctx.lineTo(-s * 0.82, s * 0.24 - flap * s * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.12, -s * 0.04);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.58 - wy, -s * 0.62, -s * 0.95 - wy * 1.25);
    ctx.quadraticCurveTo(-s * 0.38, -s * 0.4 - wy * 0.45, -s * 0.1, s * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.08, s * 0.02);
    ctx.quadraticCurveTo(-s * 0.08, s * 0.46 - wy * 0.55, -s * 0.5, s * 0.8 - wy * 0.85);
    ctx.quadraticCurveTo(-s * 0.32, s * 0.32 - wy * 0.3, -s * 0.08, s * 0.07);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawEgret(ctx, x, y, s, flap, rot, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    const wy = flap * s * 0.5;
    ctx.lineWidth = Math.max(1, s * 0.045);
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.08);
    ctx.lineTo(-s * 1.15, s * 0.2 + wy * 0.06);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.12);
    ctx.lineTo(-s * 1.08, s * 0.34 + wy * 0.06);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.52, s * 0.2, 0, 0, TAU2);
    ctx.fill();
    ctx.lineWidth = s * 0.11;
    ctx.beginPath();
    ctx.moveTo(s * 0.42, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.78, -s * 0.1, s * 0.86, -s * 0.36);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.87, -s * 0.4, s * 0.105, 0, TAU2);
    ctx.fill();
    ctx.lineWidth = s * 0.055;
    ctx.beginPath();
    ctx.moveTo(s * 0.93, -s * 0.4);
    ctx.lineTo(s * 1.18, -s * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.18, -s * 0.1);
    ctx.quadraticCurveTo(-s * 0.05, -s * 0.75 - wy, -s * 0.75, -s * 1.12 - wy * 1.3);
    ctx.quadraticCurveTo(-s * 0.5, -s * 0.42 - wy * 0.5, -s * 0.34, -s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba(mix(color, "#8a9aa4", 0.55), 0.85);
    ctx.beginPath();
    ctx.moveTo(s * 0.12, s * 0.04);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.6 - wy * 0.4, -s * 0.6, s * 0.74 - wy * 0.7);
    ctx.quadraticCurveTo(-s * 0.38, s * 0.28 - wy * 0.22, -s * 0.12, s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  function drawCrow(ctx, x, y, s, flap, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.globalAlpha *= alpha;
    ctx.lineCap = "round";
    const wy = flap * s * 0.55;
    ctx.lineWidth = Math.max(1.2, s * 0.2);
    ctx.beginPath();
    ctx.moveTo(-s * 1.15, -s * 0.12 - wy * 0.5);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.62 - wy * 0.6, 0, 0);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.62 - wy * 0.6, s * 1.15, -s * 0.12 - wy * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, s * 0.06, s * 0.36, s * 0.16, 0, 0, TAU2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.06);
    ctx.lineTo(-s * 0.78, s * 0.24);
    ctx.lineTo(-s * 0.28, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.36, s * 0.02, s * 0.12, 0, TAU2);
    ctx.fill();
    ctx.restore();
  }
  function drawMagpie(ctx, x, y, s, t, alpha) {
    const bob = Math.sin(t * 1.15) * 1.1;
    const tailA = Math.sin(t * 2.1 + 0.6) * 0.05 + 0.5;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = "#20262b";
    ctx.lineWidth = s * 0.06;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.36);
    ctx.lineTo(s * 0.1, s * 0.72);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.26, s * 0.36);
    ctx.lineTo(s * 0.3, s * 0.72);
    ctx.stroke();
    ctx.save();
    ctx.translate(-s * 0.36, s * 0.18);
    ctx.rotate(-tailA);
    ctx.fillStyle = "#141a20";
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.16);
    ctx.quadraticCurveTo(s * 0.6, -s * 0.26, s * 1.42, -s * 0.12);
    ctx.quadraticCurveTo(s * 0.66, s * 0.2, s * 0.02, s * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba("#3a5a6a", 0.6);
    ctx.beginPath();
    ctx.moveTo(s * 0.5, -s * 0.12);
    ctx.quadraticCurveTo(s * 1, -s * 0.14, s * 1.25, -s * 0.08);
    ctx.quadraticCurveTo(s * 0.9, s * 0.04, s * 0.5, 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const bg = ctx.createLinearGradient(-s * 0.4, -s * 0.4, s * 0.4, s * 0.5);
    bg.addColorStop(0, "#1b222a");
    bg.addColorStop(0.55, "#10151b");
    bg.addColorStop(1, "#0a0e13");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.62, s * 0.38, -0.18, 0, TAU2);
    ctx.fill();
    ctx.fillStyle = "#e8ecee";
    ctx.beginPath();
    ctx.ellipse(s * 0.16, s * 0.16, s * 0.36, s * 0.22, -0.12, 0, TAU2);
    ctx.fill();
    ctx.fillStyle = rgba("#ffffff", 0.65);
    ctx.beginPath();
    ctx.ellipse(-s * 0.16, -s * 0.02, s * 0.3, s * 0.13, -0.5, 0, TAU2);
    ctx.fill();
    ctx.fillStyle = "#182029";
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.26);
    ctx.quadraticCurveTo(-s * 0.72, -s * 0.1, -s * 0.92, s * 0.26);
    ctx.quadraticCurveTo(-s * 0.46, s * 0.16, -s * 0.06, s * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba("#5c7f96", 0.55);
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.16);
    ctx.quadraticCurveTo(-s * 0.56, -s * 0.02, -s * 0.78, s * 0.18);
    ctx.stroke();
    ctx.fillStyle = "#0c1116";
    ctx.beginPath();
    ctx.arc(s * 0.56, -s * 0.36, s * 0.23, 0, TAU2);
    ctx.fill();
    ctx.fillStyle = "#2c3238";
    ctx.beginPath();
    ctx.moveTo(s * 0.74, -s * 0.42);
    ctx.lineTo(s * 1.06, -s * 0.36);
    ctx.lineTo(s * 0.74, -s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(245,248,250,0.92)";
    ctx.beginPath();
    ctx.arc(s * 0.63, -s * 0.4, s * 0.035, 0, TAU2);
    ctx.fill();
    ctx.restore();
  }
  function buildRuntime(st, reduced) {
    const conf = st.conf;
    const rng = makeRng((st.seed ^ 20903) >>> 0);
    const rt = { snow: [], rain: [], petals: [], leaves: [], fireflies: [], stars: [], glints: [], splashes: [], distant: [], reduced: !!reduced };
    const rm = reduced ? 0.38 : 1;
    if (conf.snowfall) {
      const sf = conf.snowfall;
      const n = Math.max(4, Math.round(sf.count * rm));
      for (let i = 0; i < n; i++) {
        const z = rng();
        rt.snow.push({
          x: rng() * 1740 - 60,
          y: rng() * 1010,
          z,
          r: sf.size * (0.5 + 1.55 * z),
          sp: sf.speed * (0.55 + 1 * z),
          wind: (sf.wind || 0) * (0.5 + 1.1 * z),
          ph: rng() * TAU2,
          sw: 7 + 20 * rng(),
          a: 0.32 + 0.46 * rng()
        });
      }
    }
    if (conf.rainfall) {
      const rf = conf.rainfall;
      const n = Math.max(8, Math.round(rf.count * rm));
      for (let i = 0; i < n; i++) {
        rt.rain.push({
          x: rng() * 1800 - 80,
          y: rng() * 1e3,
          sp: rf.speed * (0.72 + 0.6 * rng()),
          len: rf.len * (0.68 + 0.75 * rng()),
          a: rf.alpha * (0.55 + 0.7 * rng()),
          w: 0.8 + 1.2 * rng(),
          b: i % 4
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
          x0: 520 + rng() * 1040,
          y0: 430 + rng() * 420,
          vx: -(8 + rng() * 24),
          vy: 10 + rng() * 22,
          ph: rng() * TAU2,
          size: pf.size * (0.72 + 0.68 * rng()),
          color: pf.colors[Math.floor(rng() * pf.colors.length) % pf.colors.length],
          kind: pf.kind || "petal",
          rot: rng() * TAU2,
          vr: -1.8 + rng() * 3.6,
          a: 0.72 + 0.26 * rng()
        });
      }
    }
    if (conf.leaves) {
      const lf = conf.leaves;
      const n = Math.max(1, Math.round(lf.count * rm));
      for (let i = 0; i < n; i++) {
        rt.leaves.push({
          x0: 480 + rng() * 1060,
          y0: 400 + rng() * 440,
          vx: -(6 + rng() * 26),
          vy: 22 + rng() * 30,
          ph: rng() * TAU2,
          size: lf.size * (0.78 + 0.62 * rng()),
          color: lf.colors[Math.floor(rng() * lf.colors.length) % lf.colors.length],
          kind: lf.kind || "leaf",
          rot: rng() * TAU2,
          vr: -2.2 + rng() * 4.4,
          a: 0.78 + 0.2 * rng()
        });
      }
    }
    if (conf.fireflies > 0) {
      const n = Math.max(2, Math.round(conf.fireflies * (reduced ? 0.6 : 1)));
      for (let i = 0; i < n; i++) {
        rt.fireflies.push({
          x0: 560 + rng() * 760,
          y0: 590 + rng() * 255,
          ph: rng() * TAU2,
          sp: 0.6 + 0.8 * rng(),
          r: 5.5 + 5.5 * rng(),
          off: 0.75 + 0.35 * rng()
        });
      }
    }
    if (conf.stars > 0) {
      const n = clamp(Math.round(conf.stars * 0.32), 4, 56);
      for (let i = 0; i < n; i++) {
        let x = 24 + rng() * 1552;
        let y = 8 + Math.pow(rng(), 1.25) * 360;
        if (x > 560 && x < 1270 && y > 118) y = 8 + rng() * 106;
        rt.stars.push({ x, y, r: 0.75 + Math.pow(rng(), 2.2) * 1.5, ph: rng() * TAU2, sp: 0.5 + rng() * 1.9, a: 0.24 + rng() * 0.46, cross: rng() < 0.18, col: rng() < 0.25 ? "#dfe8ff" : rng() < 0.5 ? "#ffeccc" : "#f6f2e6" });
      }
    }
    const ng = reduced ? 10 : 18;
    for (let i = 0; i < ng; i++) {
      rt.glints.push({
        x0: 40 + rng() * 1520,
        y: 552 + rng() * 312,
        sp: 7 + rng() * 22,
        len: 14 + rng() * 52,
        ph: rng() * TAU2,
        a: 0.1 + rng() * 0.22,
        sp2: 0.4 + rng() * 0.9
      });
    }
    if (conf.birds && conf.birds.distant) {
      const br = makeRng((st.seed ^ 45525) >>> 0);
      for (let i = 0; i < conf.birds.distant; i++) {
        rt.distant.push({
          x: 520 + br() * 680,
          y: 78 + br() * 124,
          sp: 4 + br() * 6,
          size: 4.2 + br() * 2.6,
          ph: br() * TAU2,
          dir: br() < 0.25 ? -1 : 1,
          sp2: 0.7 + br() * 0.7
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
  function drawStars(ctx, rt, conf, t, la) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const s of rt.stars) {
      const tw = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(t * s.sp + s.ph), 2);
      ctx.globalAlpha = la * s.a * tw;
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU2);
      ctx.fill();
      if (s.cross) {
        const rr = s.r * 4.2;
        ctx.strokeStyle = s.col;
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = la * s.a * tw * 0.5;
        ctx.beginPath();
        ctx.moveTo(s.x - rr, s.y);
        ctx.lineTo(s.x + rr, s.y);
        ctx.moveTo(s.x, s.y - rr);
        ctx.lineTo(s.x, s.y + rr);
        ctx.stroke();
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
    const ink = mix(conf.ink, "#0b1012", 0.55);
    ctx.save();
    if (rt.distant.length) {
      const col = b.distantColor || mix(conf.ink, "#ffffff", 0.15);
      for (const d of rt.distant) {
        const x = 500 + mod(d.x - 500 + t * d.sp * d.dir, 760);
        const fy = clamp(Math.min(x - 500, 1240 - x) / 40, 0, 1);
        drawBirdV(ctx, x, d.y + Math.sin(t * 0.5 * d.sp2 + d.ph) * 5, d.size, Math.sin(t * 5.2 * d.sp2 + d.ph), col, la * 0.82 * fy, d.size * 0.24);
      }
    }
    if (b.geese) {
      const n = Math.min(9, b.geese | 0);
      const cx = 884 - 8 * (t - STILL_TIME);
      const cy = 146 + 5 * Math.sin(t * 0.26);
      const night = conf.celestial && conf.celestial.type === "moon";
      const col = b.distantColor || (night ? mix(conf.mist, "#fff6e2", 0.72) : ink);
      const list = [[0, 0]];
      for (let k = 1; k <= 3; k++) {
        if (list.length >= n) break;
        list.push([k * 40, 13 * k]);
        if (list.length < n) list.push([k * 36, -12 * k]);
      }
      for (let i = 0; i < list.length; i++) {
        const [ox, oy] = list[i];
        const fl = Math.sin(t * 4.4 + i * 0.45 + 0.4);
        drawGoose(ctx, cx + ox + Math.sin(t * 0.5 + i) * 1.8, cy + oy + Math.sin(t * 0.9 + i * 1.3) * 2, 15.2 - i * 0.72, fl, col, la * 0.94, -0.07 + fl * 0.035);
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
        drawSwallow(ctx, x, y, i === 0 ? 14.5 : 11.2, rot, fl, mix(conf.ink, "#0a0e12", 0.55), la * 0.95);
      }
    }
    if (b.egrets) {
      const n = Math.min(4, b.egrets | 0);
      for (let i = 0; i < n; i++) {
        const [x, y] = [654 + i * 58 + 13 * (t - STILL_TIME) + 10 * Math.sin(t * 0.3 + i * 1.6), 492 - i * 24 + 7 * Math.sin(t * 0.45 + 0.5 + i * 1.1)];
        const fl = Math.sin(t * 3.3 + i * 1.4);
        drawEgret(ctx, x, y, 27 - i * 3.5, fl, -0.05 + fl * 0.04, mix("#fbf8ee", conf.mist, 0.25), la * (i === 0 ? 0.97 : 0.88));
      }
    }
    if (b.magpie) {
      drawMagpie(ctx, 650 + Math.sin(t * 0.42 + 1) * 1.2, 64.5, 16.5, t, la);
      drawMagpie(ctx, 1018 + Math.sin(t * 0.42) * 1.4, 535, 17.5, t, la);
    }
    ctx.restore();
  }
  function drawSmoke(ctx, conf, t, la) {
    const amt = conf.smoke;
    if (!(amt > 0.05)) return;
    const col = mix("#e6e0d4", conf.mist, 0.45);
    const dark = conf.bg === "dark";
    const g = glowSprite(dark ? mix("#c9cdd4", "#9aa2ac", 0.3) : "#eae4d8");
    ctx.save();
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    const bx = PAV_X2 + 34, by = PAV_BASE2 - 68;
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
  function drawWaterLife(ctx, st, rt, t, la) {
    const conf = st.conf;
    const w = conf.water;
    ctx.save();
    const lightCol = mix(w.light, "#ffffff", 0.22);
    for (const g of rt.glints) {
      const x = 20 + mod(g.x0 + t * g.sp, 1620);
      const y = g.y + Math.sin(t * 0.7 + g.ph) * 3.2;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * g.sp2 + g.ph));
      const edge = clamp(Math.min(x - 20, 1600 - x) / 70, 0, 1);
      ctx.fillStyle = rgba(lightCol, g.a * tw * edge * la * (0.5 + 0.6 * conf.ripple));
      ctx.beginPath();
      ctx.ellipse(x, y, g.len * (0.6 + 0.4 * tw), 0.9 + 0.8 * tw, 0, 0, TAU2);
      ctx.fill();
    }
    const s = conf.shimmer;
    if (s && s.strength > 0.02) {
      const gx = s.x * 1600;
      const sr = makeRng((st.seed ^ 24999) >>> 0);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 26; i++) {
        const y = 550 + Math.pow(sr(), 1.2) * 322;
        const spread = 14 + (y - 540) * 0.28;
        const x = gx + (sr() - 0.5) * 2 * spread + Math.sin(t * 1.3 + i * 1.7) * 7;
        const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (1.1 + sr() * 1.7) + i * 2.3), 2.2);
        const len = (4 + sr() * 20) * (0.6 + (y - 540) / 420);
        const a = s.strength * (0.28 + 0.72 * tw) * (0.55 + 0.55 * sr());
        ctx.fillStyle = rgba(s.color, Math.min(1, a) * la * 0.85);
        ctx.beginPath();
        ctx.ellipse(x, y, len, 1 + 1.2 * tw, 0, 0, TAU2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
    if (rt.splashes.length) {
      const col = mix(conf.rainfall ? conf.rainfall.color : w.light, w.light, 0.45);
      for (const sp of rt.splashes) {
        const age = mod(t + sp.off * sp.T, sp.T);
        const p = age / 0.46;
        if (p >= 1) continue;
        const rx = (2.5 + p * 22) * sp.r;
        ctx.strokeStyle = rgba(col, 0.52 * (1 - p) * (1 - p) * la);
        ctx.lineWidth = 1.2 - 0.5 * p;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, rx, rx * 0.3, 0, 0, TAU2);
        ctx.stroke();
        if (p < 0.42) {
          const rr = 1.3 + p * 3.4;
          ctx.fillStyle = rgba("#ffffff", 0.72 * (1 - p / 0.42) * la);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 1.2, rr * 0.62, 0, TAU2);
          ctx.fill();
          ctx.fillStyle = rgba(col, 0.6 * (1 - p / 0.42) * la);
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y - 3.4 - p * 5, 0.9, 2.2, 0, 0, TAU2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  function boatState(t) {
    return {
      x: BOAT_X + Math.sin(t * 0.34 + 0.6) * 2.8,
      y: BOAT_Y + Math.sin(t * 1.05 + 0.3) * 1.9 + Math.sin(t * 0.47) * 0.7,
      rot: Math.sin(t * 0.82 + 1.1) * 0.014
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
    const lit = conf.boatLantern || 0;
    if (lit > 0.08) {
      const fl = 0.84 + 0.11 * Math.sin(t * 8.3 + 0.4) + 0.06 * Math.sin(t * 14.1 + 1.7);
      const gx = bs.x - 55, gy = bs.y - 37;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const g = glowSprite("#ffbe6a");
      let r = 16 + 11 * lit;
      ctx.globalAlpha = la * 0.48 * Math.min(1, lit + 0.15) * fl;
      ctx.drawImage(g, gx - r, gy - r, r * 2, r * 2);
      r = 7 + 5 * lit;
      ctx.globalAlpha = la * 0.54 * Math.min(1, lit + 0.15) * fl;
      ctx.drawImage(glowSprite("#fff0c8"), gx - r, gy - r, r * 2, r * 2);
      ctx.globalAlpha = la * 0.26 * lit * fl;
      ctx.drawImage(g, gx - 9, bs.y + 6, 18, 42);
      ctx.restore();
    }
  }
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
    if (conf.heroLeaf) {
      const hx = 856 + 26 * Math.sin(t * 0.42 + 0.8);
      const hy = 650 + 22 * Math.sin(t * 0.3 + 0.5) + 5 * Math.sin(t * 1.1);
      const rot = 0.42 + 0.46 * Math.sin(t * 0.62 + 0.3);
      const fl = 0.68 + 0.32 * Math.abs(Math.cos(t * 0.9));
      const g = glowSprite("#ffd890");
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = la * 0.2;
      ctx.drawImage(g, hx - 44, hy - 44, 88, 88);
      ctx.globalAlpha = la * 0.09;
      ctx.drawImage(g, hx - 78, hy - 30, 156, 60);
      ctx.restore();
      drawFlutter(ctx, hx, hy, rot, 18.5, "#cf8b2e", "ginkgo", 1 * la, fl);
      drawFlutter(ctx, hx + 1.5, hy - 1.5, rot - 0.1, 14, "#f7d070", "ginkgo", 0.9 * la, fl);
      ctx.save();
      ctx.globalAlpha = la * 0.16;
      drawFlutter(ctx, hx + 4, hy + 30, rot + 0.3, 15, "#e8b04a", "ginkgo", 1, 0.42);
      ctx.restore();
    }
  }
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
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y, r * 0.42, 0, TAU2);
        ctx.fill();
      }
    }
    ctx.restore();
    void conf;
  }
  function drawRain(ctx, st, rt, t, la) {
    const rf = st.conf.rainfall;
    if (!rf || !rt.rain.length) return;
    const dxdy = rf.slant * 0.36;
    const span = 1e3;
    ctx.save();
    ctx.lineCap = "round";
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
    ctx.beginPath();
    const far = (st.seed ^ 64017) >>> 0;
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
  function drawFireflies(ctx, rt, conf, t, la) {
    const col = conf.fireflyColor || "#f2e58a";
    const g = glowSprite(col);
    const g2 = glowSprite("#fffbe0");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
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
  function drawLights(ctx, st, rt, t, la) {
    const conf = st.conf;
    const an = st.anchors || {};
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const lit = conf.lantern || 0;
    if (lit > 0.04 && an.lantern) {
      const fl = 0.85 + 0.09 * Math.sin(t * 8.7) + 0.05 * Math.sin(t * 15.3 + 1.1) + 0.035 * Math.sin(t * 3.7 + 0.5);
      const [x, y] = an.lantern;
      const r = 42 + 38 * lit;
      ctx.globalAlpha = la * 0.6 * Math.min(1, lit + 0.14) * fl;
      ctx.drawImage(glowSprite("#ffb45c"), x - r * 1.25, y - r * 1.05, r * 2.5, r * 2.1);
      ctx.globalAlpha = la * 0.55 * Math.min(1, lit + 0.1) * fl;
      ctx.drawImage(glowSprite("#ffedc4"), x - 15, y - 15, 30, 30);
    }
    const stove = conf.stove || 0;
    if (stove > 0.04 && an.stove) {
      const pulse = 0.78 + 0.22 * Math.sin(t * 5.3 + 0.8) + 0.06 * Math.sin(t * 11.7);
      const [x, y] = an.stove;
      const r = 20 + 17 * stove;
      ctx.globalAlpha = la * 0.64 * Math.min(1, stove + 0.08) * pulse;
      ctx.drawImage(glowSprite("#ff8f43"), x - r * 1.9, y - r * 1.5, r * 3.8, r * 3);
      ctx.globalAlpha = la * 0.5 * Math.min(1, stove + 0.08) * pulse;
      ctx.drawImage(glowSprite("#ffe0a8"), x - 8, y - 8, 16, 16);
    }
    ctx.restore();
  }
  function drawFlash(ctx, st, t, la, env) {
    const lg = st.conf.lightning;
    if (!lg || env && env.reduced) return;
    const ph = mod(t + 2.9, 6);
    let fl = 0;
    if (ph < 0.045) fl = 1;
    else if (ph < 0.1) fl = 1 - (ph - 0.045) / 0.055;
    else if (ph > 0.1 && ph < 0.16) fl = 0.62 * (1 - (ph - 0.1) / 0.06);
    else if (ph > 0.21 && ph < 0.25) fl = 0.32 * (1 - (ph - 0.21) / 0.04);
    if (fl <= 0.01) return;
    const col = lg.color || "#ece4ff";
    const x = lg.x * 1440;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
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
  function drawLayer(ctx, st, env, t, la, S, dx, dy) {
    const { Wd, Hd } = env;
    const view = makeView(Wd, Hd);
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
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
    const light = mix(w.light, "#ffffff", 0.3);
    const e = easeOut(Math.min(1, r.age / 0.5));
    ctx.save();
    for (let j = 0; j < 3; j++) {
      const rr2 = (5 + r.age * 44 - j * 8) * r.amp;
      if (rr2 <= 2.5) continue;
      ctx.strokeStyle = rgba(light, (0.46 - j * 0.13) * k * k);
      ctx.lineWidth = (1.7 - j * 0.38) * (0.6 + 0.4 * k);
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + j * 1.4, rr2, rr2 * 0.3, 0, 0, TAU2);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "lighter";
    const g = glowSprite(mix(light, "#fff8e8", 0.4));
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
      if (b.kind === "snow") {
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
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, Wd, Hd);
    const cur = env.currentStatic;
    if (!cur) return;
    const S = env.S || 1;
    const dx = env.dx || 0, dy = env.dy || 0;
    if (env.fromStatic && env.fromStatic !== cur) {
      drawLayer(ctx, env.fromStatic, env, env.time, 1, S, dx, dy);
      const p = env.transP;
      if (p <= 2e-3) {
      } else drawLayer(ctx, cur, env, env.time, p, S, dx, dy);
    } else {
      drawLayer(ctx, cur, env, env.time, 1, S, dx, dy);
    }
    if (env.ripples.length || env.bursts.length) drawTransients(ctx, cur, env, S, dx, dy);
  }
  function getSceneMeta(id) {
    return getTermMeta(id);
  }
  function renderStill(ctx, W, H, id, opts = {}) {
    W = Math.max(2, Math.round(W || 1600));
    H = Math.max(2, Math.round(H || 900));
    const seed = (opts.seed ?? DEFAULT_SEED) >>> 0;
    const t = opts.time ?? STILL_TIME;
    const st = ensureStatic(id || "daxue", W, H, seed, 2200, false);
    const env = {
      Wd: W,
      Hd: H,
      reduced: false,
      capture: true,
      time: t,
      fromStatic: null,
      transP: 1,
      currentStatic: st,
      S: 1,
      dx: 0,
      dy: 0,
      ripples: [],
      bursts: []
    };
    ctx.save();
    try {
      composeFrame(ctx, env);
    } finally {
      ctx.restore();
    }
    return st;
  }
  function createLandscape(canvas2, opts = {}) {
    if (!canvas2 || !canvas2.getContext) throw new Error("createLandscape: canvas 2D context required");
    const ctx = canvas2.getContext("2d", { alpha: false });
    const reduced = !!opts.reducedMotion;
    const capture2 = !!opts.capture;
    const frozen = capture2 && !opts.animate;
    const seed = (opts.seed ?? DEFAULT_SEED) >>> 0;
    const timeScale = reduced ? 0.38 : 1;
    const state = {
      ctx,
      canvas: canvas2,
      opts,
      reduced,
      capture: capture2,
      frozen,
      seed,
      Wd: 0,
      Hd: 0,
      cssW: 0,
      cssH: 0,
      dpr: 1,
      currentId: null,
      fromId: null,
      transStart: 0,
      transDur: 0.95,
      time: STILL_TIME,
      running: false,
      raf: 0,
      lastTs: 0,
      par: { x: 0, y: 0 },
      parT: { x: 0, y: 0 },
      ripples: [],
      bursts: [],
      ready: false,
      first: false,
      destroyed: false,
      ro: null,
      onVis: null,
      resizeTimer: 0,
      prefetchTimer: 0
    };
    const fire = (name) => {
      try {
        if (typeof opts[name] === "function") opts[name]();
      } catch (e) {
      }
    };
    const markReady = () => {
      if (state.ready) return;
      state.ready = true;
      fire("onReady");
    };
    const markFirst = () => {
      if (state.first) return;
      state.first = true;
      fire("onFirstFrame");
    };
    function buildEnv(time, fromStatic, cur, transP, S, dx, dy) {
      return {
        Wd: state.Wd,
        Hd: state.Hd,
        reduced: state.reduced,
        capture: state.capture,
        time,
        fromStatic,
        transP,
        currentStatic: cur,
        S,
        dx,
        dy,
        ripples: state.ripples,
        bursts: state.bursts
      };
    }
    function renderFrame() {
      if (state.destroyed || !state.currentId || !state.Wd) return;
      let cur;
      try {
        cur = ensureStatic(state.currentId, state.Wd, state.Hd, state.seed, 1800, true);
      } catch (e) {
        return;
      }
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
      state.ripples.push({ x: dx, y: dy, age: 0, amp, seed: Math.random() * 1e3 });
      if (state.ripples.length > 14) state.ripples.shift();
    }
    function cssMetrics() {
      const rect = state.canvas.getBoundingClientRect ? state.canvas.getBoundingClientRect() : null;
      const cssW = rect && rect.width || state.cssW || 1440;
      const cssH = rect && rect.height || state.cssH || 900;
      return { cssW, cssH };
    }
    function resize() {
      if (state.destroyed) return;
      const rect = state.canvas.getBoundingClientRect ? state.canvas.getBoundingClientRect() : null;
      let cssW = Math.round(rect && rect.width || state.canvas.clientWidth || 0);
      let cssH = Math.round(rect && rect.height || state.canvas.clientHeight || 0);
      if (!cssW || !cssH) {
        cssW = state.cssW || 1440;
        cssH = state.cssH || 900;
      }
      const dpr = clamp(typeof window !== "undefined" && window.devicePixelRatio || 1, 1, 2);
      const Wd = Math.max(2, Math.round(cssW * dpr));
      const Hd = Math.max(2, Math.round(cssH * dpr));
      state.cssW = cssW;
      state.cssH = cssH;
      state.dpr = dpr;
      if (Wd !== state.Wd || Hd !== state.Hd) {
        state.Wd = Wd;
        state.Hd = Hd;
        state.canvas.width = Wd;
        state.canvas.height = Hd;
      }
      if (state.currentId) {
        try {
          ensureStatic(state.currentId, state.Wd, state.Hd, state.seed, 1800, true);
        } catch (e) {
        }
        renderFrame();
      } else if (state.Wd) {
        try {
          const st = ensureStatic("daxue", state.Wd, state.Hd, state.seed, 1800, true);
          state.ctx.setTransform(1, 0, 0, 1, 0, 0);
          state.ctx.drawImage(st.base, 0, 0, state.Wd, state.Hd);
        } catch (e) {
        }
      }
    }
    function step(ts) {
      if (!state.running || state.destroyed) return;
      if (!state.lastTs) state.lastTs = ts;
      let dt = (ts - state.lastTs) / 1e3;
      state.lastTs = ts;
      if (!(dt > 0)) dt = 0.016;
      dt = Math.min(dt, 0.05);
      state.time += dt * timeScale;
      if (state.ripples.length) {
        for (const r of state.ripples) r.age += dt;
        state.ripples = state.ripples.filter((r) => r.age < 1.9);
      }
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
      const k = Math.min(1, dt * 3.4);
      state.par.x += (state.parT.x - state.par.x) * k;
      state.par.y += (state.parT.y - state.par.y) * k;
      renderFrame();
      markFirst();
      state.raf = requestAnimationFrame(step);
    }
    function start() {
      if (state.destroyed || state.running) return;
      if (state.frozen) {
        renderFrame();
        markFirst();
        return;
      }
      state.running = true;
      state.lastTs = 0;
      state.raf = requestAnimationFrame(step);
    }
    function stop() {
      state.running = false;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    function setTerm(id, o = {}) {
      if (state.destroyed || !id) return;
      const instant = !!(o.instant || state.capture || state.reduced || !state.running);
      const prev = state.currentId;
      if (prev === id) {
        if (instant) {
          state.fromId = null;
        }
        renderFrame();
        return;
      }
      try {
        ensureStatic(id, state.Wd, state.Hd, state.seed, 1800, true);
      } catch (e) {
        return;
      }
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
        try {
          ensureStatic(next, state.Wd, state.Hd, state.seed, 1800, true);
        } catch (e) {
        }
        state.prefetchTimer = setTimeout(() => {
          state.prefetchTimer = 0;
          try {
            ensureStatic(prev, state.Wd, state.Hd, state.seed, 1800, true);
          } catch (e) {
          }
        }, 700);
      }, 900);
    }
    function addBurst(cssX, cssY) {
      const conf = getTermArt(state.currentId || "daxue");
      const snowish = Math.max(conf.snow || 0, conf.frost || 0);
      const heavySnow = conf.snowfall && conf.snowfall.count >= 40;
      let spec;
      if (heavySnow) spec = { kind: "snow" };
      else if (conf.petals) spec = { kind: conf.petals.kind || "petal", colors: conf.petals.colors, size: conf.petals.size };
      else if (conf.leaves) spec = { kind: conf.leaves.kind || "leaf", colors: conf.leaves.colors, size: conf.leaves.size };
      else if (snowish > 0.28 || conf.snowfall) spec = { kind: "snow" };
      else spec = { kind: "leaf", colors: conf.tree && conf.tree.leaf || ["#5c7a45"], size: 6.2 };
      const { cssW, cssH } = cssMetrics();
      const view = makeView(state.Wd, state.Hd);
      const [dx, dy] = cssToDesign(view, cssX, cssY, cssW, cssH);
      const cx = clamp(dx, 900, 1220), cy = clamp(dy - 14, 500, 660);
      const n = spec.kind === "snow" ? 24 : 16;
      for (let i = 0; i < n; i++) {
        const ang = rnd(-Math.PI * 0.92, -Math.PI * 0.08);
        const sp = rnd(24, 112);
        const kind = spec.kind;
        state.bursts.push({
          x: cx + rnd(-38, 38),
          y: cy + rnd(-26, 26),
          vx: Math.cos(ang) * sp + rnd(-16, 10),
          vy: Math.sin(ang) * sp * 0.8 + (kind === "snow" ? -12 : -6),
          g: kind === "snow" ? 26 : kind === "maple" || kind === "leaf" ? 62 : 42,
          ph: rnd(0, TAU2),
          rot: rnd(0, TAU2),
          vr: rnd(-3.2, 3.2),
          size: kind === "snow" ? rnd(2.6, 6.4) : spec.size * rnd(0.85, 1.75),
          color: kind === "snow" ? "#ffffff" : pickR(spec.colors),
          kind,
          life: rnd(1.5, 2.7),
          age: 0
        });
      }
      if (state.bursts.length > 110) state.bursts.splice(0, state.bursts.length - 110);
    }
    function tap(x, y) {
      if (state.destroyed) return "other";
      const { cssW, cssH } = cssMetrics();
      const nx2 = x / cssW, ny2 = y / cssH;
      if (nx2 >= 0.58 && nx2 <= 0.78 && ny2 >= 0.5 && ny2 <= 0.78) {
        addBurst(x, y);
        if (!state.running) renderFrame();
        return "tree";
      }
      const view = makeView(state.Wd, state.Hd);
      const [dx, dy] = cssToDesign(view, x, y, cssW, cssH);
      if (dy > HORIZON2 + 8 && dy < 890) {
        addRippleDesign(clamp(dx, view.x0 + 24, view.x1 - 24), clamp(dy, HORIZON2 + 20, 884), 1);
        if (!state.running) renderFrame();
        return "water";
      }
      return "other";
    }
    function ripple(x, y) {
      if (state.destroyed) return;
      const { cssW, cssH } = cssMetrics();
      const view = makeView(state.Wd, state.Hd);
      let [dx, dy] = cssToDesign(view, x, y, cssW, cssH);
      if (dy < HORIZON2 + 10) return;
      dx = clamp(dx, view.x0 + 24, view.x1 - 24);
      dy = clamp(dy, HORIZON2 + 20, 884);
      addRippleDesign(dx, dy, 1);
      if (!state.running) renderFrame();
    }
    function pointerMove(nx2, ny2) {
      if (state.destroyed || state.reduced || state.capture) return;
      state.parT.x = clamp((+nx2 || 0) * 2 - 1, -1, 1);
      state.parT.y = clamp((+ny2 || 0) * 2 - 1, -1, 1);
    }
    function destroy() {
      if (state.destroyed) return;
      state.destroyed = true;
      stop();
      if (state.prefetchTimer) clearTimeout(state.prefetchTimer);
      if (state.resizeTimer) clearTimeout(state.resizeTimer);
      if (state.ro) {
        try {
          state.ro.disconnect();
        } catch (e) {
        }
        state.ro = null;
      }
      if (state.onVis && typeof document !== "undefined") document.removeEventListener("visibilitychange", state.onVis);
      state.ripples = [];
      state.bursts = [];
      staticCache.clear();
    }
    if (typeof ResizeObserver !== "undefined") {
      state.ro = new ResizeObserver(() => {
        if (state.destroyed || state.capture) return;
        if (state.resizeTimer) clearTimeout(state.resizeTimer);
        state.resizeTimer = setTimeout(() => {
          state.resizeTimer = 0;
          resize();
        }, 130);
      });
      try {
        state.ro.observe(canvas2);
      } catch (e) {
      }
    }
    if (typeof document !== "undefined") {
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
      document.addEventListener("visibilitychange", state.onVis);
    }
    resize();
    return {
      setTerm,
      start,
      stop,
      resize,
      tap,
      ripple,
      pointerMove,
      getCurrentTerm: () => state.currentId,
      get time() {
        return state.time;
      },
      destroy
    };
  }

  // previews/scene/dev.js
  var q = new URLSearchParams(location.search);
  var mode = q.get("mode") || "single";
  var term = q.get("term") || "daxue";
  var stage = document.getElementById("stage");
  var errBox = document.getElementById("err");
  var hint = document.getElementById("hint");
  if (q.get("hint") !== "1") hint.style.display = "none";
  var TERMS = [
    "lichun",
    "yushui",
    "jingzhe",
    "chunfen",
    "qingming",
    "guyu",
    "lixia",
    "xiaoman",
    "mangzhong",
    "xiazhi",
    "xiaoshu",
    "dashu",
    "liqiu",
    "chushu",
    "bailu",
    "qiufen",
    "hanlu",
    "shuangjiang",
    "lidong",
    "xiaoxue",
    "daxue",
    "dongzhi",
    "xiaohan",
    "dahan"
  ];
  var NAMES = {
    lichun: "\u7ACB\u6625",
    yushui: "\u96E8\u6C34",
    jingzhe: "\u60CA\u86F0",
    chunfen: "\u6625\u5206",
    qingming: "\u6E05\u660E",
    guyu: "\u8C37\u96E8",
    lixia: "\u7ACB\u590F",
    xiaoman: "\u5C0F\u6EE1",
    mangzhong: "\u8292\u79CD",
    xiazhi: "\u590F\u81F3",
    xiaoshu: "\u5C0F\u6691",
    dashu: "\u5927\u6691",
    liqiu: "\u7ACB\u79CB",
    chushu: "\u5904\u6691",
    bailu: "\u767D\u9732",
    qiufen: "\u79CB\u5206",
    hanlu: "\u5BD2\u9732",
    shuangjiang: "\u971C\u964D",
    lidong: "\u7ACB\u51AC",
    xiaoxue: "\u5C0F\u96EA",
    daxue: "\u5927\u96EA",
    dongzhi: "\u51AC\u81F3",
    xiaohan: "\u5C0F\u5BD2",
    dahan: "\u5927\u5BD2"
  };
  var errors = [];
  window.__sceneErrors = errors;
  function fail(msg) {
    errors.push(String(msg));
    errBox.style.display = "block";
    errBox.textContent = errors.join("\n");
    console.error(msg);
  }
  window.addEventListener("error", (e) => fail("error: " + (e.message || e.error)));
  window.addEventListener("unhandledrejection", (e) => fail("rejection: " + (e.reason && e.reason.message ? e.reason.message : e.reason)));
  var errors2 = [];
  var origErr = console.error;
  console.error = (...a) => {
    errors2.push(a.map(String).join(" "));
    fail(a.map(String).join(" "));
    origErr.apply(console, a);
  };
  window.__terms = TERMS;
  window.__meta = {};
  for (const id of TERMS) window.__meta[id] = getSceneMeta(id);
  window.__timings = {};
  function single() {
    const capture = q.get("live") !== "1";
    const canvas = document.createElement("canvas");
    stage.appendChild(canvas);
    const t0 = performance.now();
    let built = 0;
    const ls = createLandscape(canvas, {
      capture,
      reducedMotion: q.get("rm") === "1",
      seed: Number(q.get("seed") || 2026),
      onReady: () => {
        built = performance.now() - t0;
        window.__timings.ready = Math.round(built);
      },
      onFirstFrame: () => {
        window.__timings.firstFrame = Math.round(performance.now() - t0);
      }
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
            resolve({ frames: samples.length, avgMs: +avg.toFixed(2), p95Ms: +p95.toFixed(2), fps: +(1e3 / avg).toFixed(1), dpr: window.devicePixelRatio, w: canvas.width, h: canvas.height, budget: 1e3 * ms / samples.length });
          }
        }
        requestAnimationFrame(tick);
      });
    }
    window.__tapTest = (nx2, ny2) => {
      const r = canvas.getBoundingClientRect();
      return ls.tap(nx2 * r.width, ny2 * r.height);
    };
    if (q.get("tap")) {
      const [nx, ny] = q.get("tap").split(",").map(Number);
      setTimeout(() => {
        window.__tapResult = window.__tapTest(nx, ny);
      }, 200);
      setTimeout(() => {
        if (q.get("eval")) {
          try {
            eval(q.get("eval"));
          } catch (e) {
            fail(e);
          }
        }
      }, 900);
    }
    hint.textContent = `${term} \xB7 ${capture ? "capture" : "live"} \xB7 ${window.__meta[term] ? window.__meta[term].bg : "?"} \xB7 DPR ${window.devicePixelRatio}`;
  }
  function still() {
    const W = 1600, H = 1e3;
    const canvas2 = document.createElement("canvas");
    canvas2.width = W;
    canvas2.height = H;
    canvas2.style.width = "100vw";
    canvas2.style.height = "100vh";
    stage.appendChild(canvas2);
    const ctx = canvas2.getContext("2d");
    const t02 = performance.now();
    renderStill(ctx, W, H, term, { seed: Number(q.get("seed") || 2026) });
    window.__timings.still = Math.round(performance.now() - t02);
    hint.textContent = `still ${term} \xB7 1600\xD71000 \xB7 ${window.__timings.still}ms`;
  }
  function sheet(useLive) {
    document.body.classList.add("sheet");
    for (const id of TERMS) {
      const cell = document.createElement("div");
      cell.className = "cell";
      const canvas2 = document.createElement("canvas");
      if (useLive) {
        canvas2.width = 480;
        canvas2.height = 300;
        cell.appendChild(canvas2);
        const b = document.createElement("b");
        b.textContent = `${NAMES[id]} \xB7 ${id}`;
        cell.appendChild(b);
        stage.appendChild(cell);
        const ls2 = createLandscape(canvas2, { capture: true, seed: 2026 });
        ls2.setTerm(id, { instant: true });
      } else {
        canvas2.width = 480;
        canvas2.height = 300;
        cell.appendChild(canvas2);
        const b = document.createElement("b");
        b.textContent = `${NAMES[id]} \xB7 ${id}`;
        cell.appendChild(b);
        stage.appendChild(cell);
        const ctx = canvas2.getContext("2d");
        const t02 = performance.now();
        renderStill(ctx, 480, 300, id, { seed: 2026 });
        window.__timings[id] = Math.round(performance.now() - t02);
      }
    }
    window.__sheetDone = true;
  }
  if (mode === "sheet") sheet(q.get("live") === "1");
  else if (mode === "still") still();
  else single();
})();
