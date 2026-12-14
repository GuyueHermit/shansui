// 山岁 · SHANSUI — 程序化音景引擎 (src/audio.js)
// ---------------------------------------------------------------------------
// 零采样、零外部依赖：所有声音（琴/磬/木鱼/框鼓/水滴/鸟/虫/火/雷 + 风/雨/雪/水/虫鸣环境 +
// 卷积混响脉冲）都在此文件内由数学函数实时合成。不读取任何音频文件，不操作 DOM（只监听
// visibilitychange）。24 个节气各自对应一套五声调式（宫/商/角/徵/羽）+ 环境声配比。
//
// 用法（实时）：
//   import { createSoundscape } from './audio.js';
//   const audio = createSoundscape();
//   button.addEventListener('click', async () => { await audio.start(); });  // 用户手势后
//   audio.setTerm(TERM);            // 切调式/环境声，约 2.4s 交叉淡化 + 轻钟
//   audio.tap('water'|'tree'|'other');
//   audio.setMuted(true/false); audio.isMuted();
//   await audio.stop(); audio.dispose();
//
// 离线（演示视频 / 试听）：
//   const wav = await audio.renderTimeline(['lichun', ...], { secondsPerTerm: 2.2, intro: 1.5, tail: 3 });
//   // → ArrayBuffer(16-bit stereo WAV, 48kHz)
//
// 设计要点：
//   · 总线：pad / amb / tone(琴) / chime(磬) / perc(木鱼·鼓·雷) → 干声 + 混响发送 → 总线
//     → 30Hz 高通 → 温和压缩 → 软限幅 → 主淡入淡出 → destination。
//   · 混响：程序化生成立体声指数衰减噪声 IR（带早反射、能量归一），ConvolverNode(normalize=false)。
//   · 琴：Karplus-Strong 物理拨弦（分数延迟 + 阻尼平均滤波 + 慢速“吟”揉弦 + 琴体低通）。
//   · 磬/钟：非谐分音加法合成（1 : 2 : 2.76 : 4.07 : 5.40 + 低八度 hum + 微拍频），长衰减。
//   · 环境：循环无缝粉/棕/白噪声 → 带通/低通滤波 → 慢速 LFO 调制（风声/雨声/雪/水/炉火底噪），
//     叠加事件型雨滴、蟋蟀/蝉、鸟鸣、柴火噼啪、远雷（程序化 buffer）。
//   · 实时调度：150ms 定时器 + 0.9s 预排；所有音符/环境事件同样走 lookahead。停止/隐藏/销毁时
//     清掉全部定时器并挂起/关闭 AudioContext。
//   · 目标混音：整体 RMS ≈ -20 dBFS，峰值 < -3 dBFS；稀疏琴音是“主唱”，pad/环境是床。
// ---------------------------------------------------------------------------

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

/** FNV-1a 字符串哈希（给每候的随机流定种子，保证离线渲染可复现） */
function hashStr(s) {
  let h = 2166136261 >>> 0;
  const str = String(s);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 小型确定性 PRNG（mulberry32） */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ===========================================================================
// 1. 二十四节气音乐/环境参数表
// ===========================================================================
// root: 宫音（或调式主音）MIDI；mode: 五声调式；brightness: 0..1（琴/磬/风铃亮度、pad 滤波开合）
// events: 每秒事件密度（pluck 琴 / chime 磬 / drum 框鼓 / wood 木鱼·落叶）
// amb: 0..1 环境层权重（wind 风 / rain 雨 / snow 雪 / insects 虫 / water 水 / birds 鸟 / fire 炉火 / thunder 雷）
// cuckoo: 是否允许远处的“布谷”两音鸟鸣；cicada: 是否允许夏蝉底噪。
export const MODES = {
  gong: [0, 2, 4, 7, 9], // 宫：1 2 3 5 6
  shang: [0, 2, 5, 7, 10], // 商：2 3 5 6 1
  jue: [0, 3, 5, 8, 10], // 角：3 5 6 1 2
  zhi: [0, 2, 5, 7, 9], // 徵：5 6 1 2 3
  yu: [0, 3, 5, 7, 10], // 羽：6 1 2 3 5
};

const ALL_IDS = [
  'lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu',
  'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu',
  'liqiu', 'chushu', 'bailu', 'qiufen', 'hanlu', 'shuangjiang',
  'lidong', 'xiaoxue', 'daxue', 'dongzhi', 'xiaohan', 'dahan',
];

const PROFILES = {};
function defTerm(id, root, mode, o = {}) {
  PROFILES[id] = {
    id,
    root,
    mode,
    brightness: o.bright == null ? 0.55 : o.bright,
    pad: o.pad == null ? 0.95 : o.pad,
    cuckoo: !!o.cuckoo,
    cicada: !!o.cicada,
    events: Object.assign({ pluck: 0.4, chime: 0.12, drum: 0.06, wood: 0.06 }, o.events || {}),
    amb: Object.assign(
      { wind: 0, rain: 0, snow: 0, insects: 0, water: 0, birds: 0, fire: 0, thunder: 0 },
      o.amb || {}
    ),
  };
}

// —— 春：清润、初醒（D/G 宫、E 徵、D 羽） ——
defTerm('lichun', 50, 'gong', { bright: 0.62, pad: 0.92, cuckoo: true, events: { pluck: 0.42, chime: 0.11, drum: 0.055, wood: 0.045 }, amb: { wind: 0.32, water: 0.16, birds: 0.26, snow: 0.06 } });
defTerm('yushui', 50, 'gong', { bright: 0.5, pad: 0.95, cuckoo: true, events: { pluck: 0.36, chime: 0.12, drum: 0.055, wood: 0.04 }, amb: { wind: 0.28, rain: 0.55, water: 0.32, birds: 0.1 } });
defTerm('jingzhe', 52, 'zhi', { bright: 0.58, pad: 0.96, cuckoo: true, events: { pluck: 0.4, chime: 0.12, drum: 0.13, wood: 0.05 }, amb: { wind: 0.24, rain: 0.38, water: 0.18, birds: 0.14, thunder: 0.55 } });
defTerm('chunfen', 55, 'gong', { bright: 0.7, pad: 0.9, cuckoo: true, events: { pluck: 0.48, chime: 0.12, drum: 0.065, wood: 0.06 }, amb: { wind: 0.34, water: 0.38, birds: 0.52, rain: 0.08 } });
defTerm('qingming', 50, 'yu', { bright: 0.46, pad: 0.98, events: { pluck: 0.34, chime: 0.14, drum: 0.05, wood: 0.04 }, amb: { wind: 0.3, rain: 0.6, water: 0.26, birds: 0.08 } });
defTerm('guyu', 55, 'zhi', { bright: 0.64, pad: 0.92, cuckoo: true, events: { pluck: 0.44, chime: 0.11, drum: 0.065, wood: 0.06 }, amb: { wind: 0.26, rain: 0.46, water: 0.46, birds: 0.2, insects: 0.12 } });

// —— 夏：长昼、虫鸣、时雨、雷（G/A 宫徵羽、D 羽） ——
defTerm('lixia', 55, 'gong', { bright: 0.76, pad: 0.9, events: { pluck: 0.46, chime: 0.1, drum: 0.08, wood: 0.06 }, amb: { wind: 0.32, insects: 0.32, water: 0.42, birds: 0.26 } });
defTerm('xiaoman', 57, 'yu', { bright: 0.55, pad: 0.96, events: { pluck: 0.38, chime: 0.16, drum: 0.06, wood: 0.04 }, amb: { wind: 0.22, insects: 0.52, water: 0.56 } });
defTerm('mangzhong', 50, 'gong', { bright: 0.68, pad: 0.9, cuckoo: true, events: { pluck: 0.44, chime: 0.1, drum: 0.08, wood: 0.05 }, amb: { wind: 0.24, rain: 0.44, insects: 0.3, water: 0.32, birds: 0.12 } });
defTerm('xiazhi', 55, 'zhi', { bright: 0.78, pad: 0.88, cicada: true, events: { pluck: 0.46, chime: 0.11, drum: 0.09, wood: 0.07 }, amb: { wind: 0.24, insects: 0.82, water: 0.36, birds: 0.16 } });
defTerm('xiaoshu', 57, 'yu', { bright: 0.58, pad: 0.94, cicada: true, events: { pluck: 0.4, chime: 0.14, drum: 0.06, wood: 0.05 }, amb: { wind: 0.34, insects: 0.86, water: 0.44 } });
defTerm('dashu', 50, 'yu', { bright: 0.44, pad: 1.0, cicada: true, events: { pluck: 0.32, chime: 0.1, drum: 0.13, wood: 0.04 }, amb: { wind: 0.42, rain: 0.82, water: 0.32, insects: 0.22, thunder: 0.72 } });

// —— 秋：商音、高远、木叶（E/D/G 商、A/E 羽） ——
defTerm('liqiu', 52, 'shang', { bright: 0.6, pad: 0.94, events: { pluck: 0.42, chime: 0.13, drum: 0.06, wood: 0.14 }, amb: { wind: 0.46, insects: 0.36, water: 0.32, birds: 0.08 } });
defTerm('chushu', 50, 'shang', { bright: 0.58, pad: 0.94, events: { pluck: 0.4, chime: 0.14, drum: 0.06, wood: 0.12 }, amb: { wind: 0.5, water: 0.46, insects: 0.28, birds: 0.06 } });
defTerm('bailu', 57, 'yu', { bright: 0.52, pad: 0.98, events: { pluck: 0.34, chime: 0.19, drum: 0.05, wood: 0.08 }, amb: { wind: 0.26, water: 0.6, insects: 0.2 } });
defTerm('qiufen', 55, 'shang', { bright: 0.56, pad: 0.95, events: { pluck: 0.4, chime: 0.15, drum: 0.06, wood: 0.12 }, amb: { wind: 0.44, water: 0.36, insects: 0.12, birds: 0.08 } });
defTerm('hanlu', 52, 'yu', { bright: 0.5, pad: 0.97, events: { pluck: 0.34, chime: 0.15, drum: 0.055, wood: 0.15 }, amb: { wind: 0.5, water: 0.24, insects: 0.06, birds: 0.1 } });
defTerm('shuangjiang', 50, 'shang', { bright: 0.48, pad: 0.98, events: { pluck: 0.32, chime: 0.17, drum: 0.055, wood: 0.13 }, amb: { wind: 0.46, water: 0.2, snow: 0.08, birds: 0.05 } });

// —— 冬：羽音、低回、炉火、雪寂（A/G/D/E 羽） ——
defTerm('lidong', 57, 'yu', { bright: 0.42, pad: 1.0, events: { pluck: 0.32, chime: 0.13, drum: 0.06, wood: 0.06 }, amb: { wind: 0.42, fire: 0.48, water: 0.18, snow: 0.1 } });
defTerm('xiaoxue', 55, 'yu', { bright: 0.38, pad: 1.0, events: { pluck: 0.3, chime: 0.15, drum: 0.05, wood: 0.05 }, amb: { wind: 0.42, snow: 0.58, fire: 0.26, water: 0.12 } });
defTerm('daxue', 50, 'yu', { bright: 0.36, pad: 1.04, events: { pluck: 0.3, chime: 0.18, drum: 0.055, wood: 0.04 }, amb: { wind: 0.44, snow: 0.74, fire: 0.32, water: 0.14 } });
defTerm('dongzhi', 50, 'yu', { bright: 0.34, pad: 1.06, events: { pluck: 0.28, chime: 0.16, drum: 0.055, wood: 0.04 }, amb: { wind: 0.32, snow: 0.56, fire: 0.58, water: 0.14 } });
defTerm('xiaohan', 52, 'yu', { bright: 0.4, pad: 1.0, events: { pluck: 0.32, chime: 0.15, drum: 0.055, wood: 0.05 }, amb: { wind: 0.46, snow: 0.66, fire: 0.36, birds: 0.22 } });
defTerm('dahan', 50, 'yu', { bright: 0.36, pad: 1.04, events: { pluck: 0.28, chime: 0.16, drum: 0.05, wood: 0.04 }, amb: { wind: 0.5, snow: 0.78, fire: 0.3, water: 0.08 } });

// ===========================================================================
// 2. 全局混音常量（经离线渲染实测校准，见 tools/audio-analyze.py 与 docs）
// ===========================================================================
// 校准方法：tools/audio-stems.mjs 逐层独奏 + rawMix（旁路压缩/限幅/补偿），实测各层原始
// RMS/peak → 按设计目标反推系数（详见 task-2 说明与 tools/audio-analyze.py 输出）。
// 设计目标（raw，压缩前）：pad 铺底 RMS≈0.060；环境层在典型权重下 RMS≈0.02–0.05；乐音峰值
// pluck≈0.40 / bell≈0.37–0.39 / chime≈0.24 / drum≈0.24 / thunder≈0.36；事件稀疏、“声音主体”。
// 注：钟（chime/bell）经 chime 总线 + 混响（send 0.95）同相叠加后实测约 2× 干声电平，
// 故 bell 的 LEVELS 特意压到 pluck 以下（0.42→0.36），否则每候换钟会盖过琴音并顶高整体峰值。
// 换候钟干声增益 0.40 / 开场钟 0.50（实时 start 0.50、setTerm 0.40，与离线一致）：探针实测 0.58 时
// 在“前候尾段低谷”的边界（冬·大雪、精选·大雪）0.5s 窗跳变 +6.2 dB；降到 0.40 后约 +4.7–5.2 dB，
// 仍高于铺底、清晰可闻而不抢。大雪环境权重 snow .82→.74 / fire .36→.32 / wind .46→.44 略收，
// 让“小雪→大雪”的床级台阶更平顺（仍为冬候里雪意最重者）。
const PAD_GAIN = 0.13; // 低频 pad 总线系数（raw：0.13 → RMS≈0.060，峰值≈0.29）
const AMB_GAIN = 0.3; // 环境层总系数（各分量 base 已按“权重 1 时目标 RMS”分别标定，见 AMB_COMPONENTS）
const LEVELS = {
  pluck: 0.57,
  chime: 0.23,
  bell: 0.36,
  drum: 0.49,
  wood: 0.36,
  rustle: 0.36,
  drip: 0.29,
  bird: 0.26,
  cricket: 0.29,
  cicada: 0.27,
  crackle: 0.37,
  thunder: 0.48,
  tick: 0.34,
};
// 主链：highpass(30) → comp → makeup → soft-limiter → master(用户淡入淡出) → destination
// comp 配置：-12 dBFS / knee 12 / 2.5:1（轻胶水 + 峰值收敛）。Chrome 压缩器在阈值下有固定抬升
// ≈ 0.6×|thr|×(1−1/ratio) dB；实测该配置低电平增益 +2.11 dB（×1.275），故 MAKEUP_GAIN=1/1.275，
// 使“阈值以下”整条主链净增益 ≈ 0 dB——各层电平就是设计电平，只有峰值被轻压/软限幅。
// MASTER_TRIM：整曲总修剪 −0.70 dB（×0.923）。校准后 demo 实测 RMS −19.36 / peak −3.83 / LUFS −16.7；
// 再退 0.7 dB → 目标 RMS≈−20.0 / peak≈−4.5 / LUFS≈−17.4，峰值留 1.5 dB 余量，避免换曲/换设备时顶限幅。
const COMP_THRESHOLD = -12;
const COMP_KNEE = 12;
const COMP_RATIO = 2.5;
const MASTER_TRIM = 0.923;
const MAKEUP_GAIN = 0.784 * MASTER_TRIM;
const REVERB_SEND = { pad: 0.42, amb: 0.14, tone: 0.6, chime: 0.95, perc: 0.28 };
const MASTER_SOFT_KNEE = 0.7;

// ===========================================================================
// 3. 小型 DSP 工具（全部作用于 Float32Array，纯 JS，可离线/实时共用）
// ===========================================================================
function normalize(x, peak = 0.9) {
  let pk = 0;
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]);
    if (a > pk) pk = a;
  }
  if (pk < 1e-9) return x;
  const s = peak / pk;
  for (let i = 0; i < x.length; i++) x[i] *= s;
  return x;
}

/** 首尾余弦淡入淡出（防爆音） */
function fadeEdges(x, sr, inSec = 0.004, outSec = 0.05) {
  const a = Math.min(x.length, Math.max(1, Math.round(inSec * sr)));
  const b = Math.min(x.length, Math.max(1, Math.round(outSec * sr)));
  for (let i = 0; i < a; i++) x[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / a);
  for (let i = 0; i < b; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / b);
  return x;
}

/** RBJ 双二阶滤波（就地处理，用于噪声塑形：lowpass / highpass / bandpass） */
function biquadInPlace(x, sr, type, f, q = 0.7) {
  const w0 = (TAU * f) / sr;
  const cw = Math.cos(w0);
  const sw = Math.sin(w0);
  const alpha = sw / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lowpass') {
    b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2;
    a0 = 1 + alpha; a1 = -2 * cw; a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2;
    a0 = 1 + alpha; a1 = -2 * cw; a2 = 1 - alpha;
  } else {
    b0 = alpha; b1 = 0; b2 = -alpha;
    a0 = 1 + alpha; a1 = -2 * cw; a2 = 1 - alpha;
  }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const xi = x[i];
    const yi = b0 * xi + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = xi; y2 = y1; y1 = yi;
    x[i] = yi;
  }
  return x;
}

/** 固定频率指数衰减正弦（递推振荡器，快；用于木鱼/鼓/水滴/火/雷的共鸣体） */
function addDampedSine(out, sr, freq, amp, { tau = 0.2, attack = 0.003, phase = 0, start = 0 } = {}) {
  const s0 = Math.floor(start * sr);
  if (s0 >= out.length || freq <= 0 || freq >= sr * 0.45) return;
  const decay = Math.exp(-1 / (tau * sr));
  const w = (TAU * freq) / sr;
  const ws = Math.sin(w), wc = Math.cos(w);
  let s = Math.sin(phase), c = Math.cos(phase);
  let dec = 1;
  const attS = Math.max(1, Math.round(attack * sr));
  for (let i = 0; s0 + i < out.length; i++) {
    dec *= decay;
    const a = amp * (i < attS ? i / attS : 1) * dec;
    out[s0 + i] += a * s;
    const ns = s * wc + c * ws;
    c = c * wc - s * ws;
    s = ns;
    if ((i & 8191) === 8191) {
      const m = Math.hypot(s, c) || 1;
      s /= m; c /= m;
    }
  }
}

// ===========================================================================
// 4. 乐器/事件波形合成
// ===========================================================================

/** 古琴式拨弦：Karplus-Strong（分数延迟 + 阻尼平均滤波 + 慢速“吟”揉弦 + 琴体低通） */
function synthPluck(sr, freq, { t60 = 3.0, bright = 0.55, seed = 1 } = {}) {
  const dur = Math.min(4.0, t60 + 0.45);
  const len = Math.floor(dur * sr);
  const out = new Float32Array(len);
  const N0 = sr / freq;
  const base = Math.max(3, Math.floor(N0));
  const rng = mulberry32((seed >>> 0) || 1);

  // 激励：一周期低通噪声（拨片/指甲触弦），带拨弦位置形状
  const excLen = base + 2;
  const exc = new Float32Array(excLen);
  const lpA = 0.1 + bright * 0.6;
  let lp = 0, mean = 0;
  for (let i = 0; i < excLen; i++) {
    const w = rng() * 2 - 1;
    lp += lpA * (w - lp);
    exc[i] = lp;
    mean += lp;
  }
  mean /= excLen;
  let exE = 0;
  for (let i = 0; i < excLen; i++) {
    const u = i / (excLen - 1);
    const shape = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)), 0.55) * (1 - 0.28 * u);
    const v = (exc[i] - mean) * shape;
    exc[i] = v;
    exE += v * v;
  }
  const exScale = 0.3 / (Math.sqrt(exE / excLen) || 1);
  for (let i = 0; i < excLen && i < len; i++) out[i] = exc[i] * exScale;

  // 反馈环：g = 每周期衰减系数（由 T60 决定）；damp = 高频额外阻尼
  const g = Math.pow(10, -3 / (t60 * freq));
  const damp = clamp(0.1 + (1 - bright) * 0.32, 0, 0.85);
  const vibFreq = 4.1 + rng() * 1.1;
  const vibDepth = 0.7 + rng() * 0.5;
  const vibDelay = 0.34, vibRamp = 0.75;
  let prevX = 0;
  const startN = base + 3;
  for (let n = startN; n < len; n++) {
    const tt = n / sr;
    const vib = vibDepth * Math.sin(TAU * vibFreq * (tt - vibDelay)) * clamp((tt - vibDelay) / vibRamp, 0, 1);
    const r = n - (N0 + vib);
    const i0 = Math.floor(r);
    const fr = r - i0;
    const a = i0 >= 0 ? out[i0] : 0;
    const b = i0 + 1 < n ? out[i0 + 1] : 0;
    const x = a + (b - a) * fr;
    const avg = 0.5 * (x + prevX);
    prevX = x;
    out[n] = g * (x + (avg - x) * damp);
  }

  // 琴体：一阶低通，去掉过于“铁丝”的高频
  const bodyA = 1 - Math.exp((-TAU * (1300 + 3000 * bright)) / sr);
  let y = 0;
  for (let n = 0; n < len; n++) {
    y += bodyA * (out[n] - y);
    out[n] = y;
  }
  fadeEdges(out, sr, 0.0025, 0.28);
  return normalize(out, 0.9);
}

/** 磬 / 钟：非谐分音加法合成（长衰减，微拍频） */
function synthChime(sr, freq, { t60 = 3.9, kind = 'chime', seed = 1 } = {}) {
  const dur = Math.min(5.2, t60 + 0.9);
  const len = Math.floor(dur * sr);
  const out = new Float32Array(len);
  const rng = mulberry32((seed >>> 0) || 1);
  const partials =
    kind === 'bell'
      ? [
          [0.5, 0.22, 1.35], [1.0, 1.0, 1.0], [1.0025, 0.36, 1.05],
          [2.0, 0.4, 0.62], [2.76, 0.28, 0.44], [4.07, 0.14, 0.3], [5.4, 0.075, 0.2],
        ]
      : [
          [0.5, 0.16, 1.3], [1.0, 1.0, 1.0], [1.003, 0.32, 0.92],
          [2.02, 0.36, 0.58], [2.76, 0.24, 0.42], [4.18, 0.11, 0.28], [5.62, 0.06, 0.2],
        ];
  const attS = Math.max(1, Math.round(0.008 * sr));
  for (const [ratio, amp, dec] of partials) {
    const f = freq * ratio;
    if (f > sr * 0.44) continue;
    const tau = (t60 * dec) / 6.9;
    const decay = Math.exp(-1 / (tau * sr));
    const w = (TAU * f) / sr;
    const ws = Math.sin(w), wc = Math.cos(w);
    const ph = rng() * TAU;
    let s = Math.sin(ph), c = Math.cos(ph);
    let decAcc = 1;
    for (let n = 0; n < len; n++) {
      decAcc *= decay;
      const a = amp * (n < attS ? n / attS : 1) * decAcc;
      out[n] += a * s;
      const ns = s * wc + c * ws;
      c = c * wc - s * ws;
      s = ns;
      if ((n & 8191) === 8191) {
        const m = Math.hypot(s, c) || 1;
        s /= m; c /= m;
      }
    }
  }
  // 槌/指触击的极短高频噪声
  const clickLen = Math.min(len, Math.round(0.02 * sr));
  let clp = 0;
  for (let i = 0; i < clickLen; i++) {
    const t = i / sr;
    const w = rng() * 2 - 1;
    clp += 0.3 * (w - clp);
    out[i] += clp * 0.1 * Math.exp(-t / 0.0035) * (1 - Math.exp(-t / 0.0008));
  }
  fadeEdges(out, sr, 0.004, 0.6);
  return normalize(out, kind === 'bell' ? 0.86 : 0.82);
}

/** 木鱼：短促中空共鸣 */
function synthWood(sr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const f = 360 + rng() * 140;
  const len = Math.ceil(0.42 * sr);
  const out = new Float32Array(len);
  addDampedSine(out, sr, f, 1.0, { tau: 0.035, attack: 0.0015, phase: rng() * 0.4 });
  addDampedSine(out, sr, f * 1.63, 0.42, { tau: 0.018, attack: 0.001 });
  addDampedSine(out, sr, f * 0.51, 0.38, { tau: 0.05, attack: 0.002 });
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const w = rng() * 2 - 1;
    lp += 0.5 * (w - lp);
    out[i] += lp * 0.16 * Math.exp(-t / 0.004) * (1 - Math.exp(-t / 0.0006));
  }
  fadeEdges(out, sr, 0.0008, 0.05);
  return normalize(out, 0.8);
}

/** 框鼓：软槌低频膜振动 + 皮面噪声 */
function synthDrum(sr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const f = 64 + rng() * 20;
  const len = Math.ceil(1.7 * sr);
  const out = new Float32Array(len);
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const ff = f * (1 + 0.55 * Math.exp(-t / 0.04));
    ph += (TAU * ff) / sr;
    const env = (1 - Math.exp(-t / 0.004)) * Math.exp(-t / 0.26);
    out[i] += 0.95 * env * Math.sin(ph);
  }
  addDampedSine(out, sr, f * 1.55, 0.24, { tau: 0.1, attack: 0.003 });
  addDampedSine(out, sr, f * 2.2, 0.1, { tau: 0.06, attack: 0.002 });
  const nz = new Float32Array(len);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const w = rng() * 2 - 1;
    lp += 0.06 * (w - lp);
    nz[i] = lp;
  }
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    out[i] += nz[i] * 1.9 * Math.exp(-t / 0.035) * (1 - Math.exp(-t / 0.003));
  }
  fadeEdges(out, sr, 0.002, 0.3);
  return normalize(out, 0.85);
}

/** 水滴 / 水花：上滑短正弦 + 极短溅水噪声；big=true 用于点击水面 */
function synthDrip(sr, { big = false, seed = 1 } = {}) {
  const rng = mulberry32((seed >>> 0) || 1);
  const f0 = big ? 430 + rng() * 260 : 640 + rng() * 420;
  const dur = big ? 0.66 : 0.34;
  const len = Math.ceil(dur * sr);
  const out = new Float32Array(len);
  const drops = big
    ? [
        { t: 0, f: f0, a: 1.0, tau: 0.05 },
        { t: 0.14 + rng() * 0.05, f: f0 * (1.15 + rng() * 0.2), a: 0.42, tau: 0.038 },
        { t: 0.31 + rng() * 0.06, f: f0 * (1.05 + rng() * 0.22), a: 0.2, tau: 0.03 },
      ]
    : [{ t: 0, f: f0, a: 1, tau: 0.03 + rng() * 0.02 }];
  for (const d of drops) {
    const s0 = Math.floor(d.t * sr);
    let ph = 0;
    for (let i = 0; s0 + i < len; i++) {
      const t = i / sr;
      const f = d.f * (1 - 0.36 * Math.exp(-t / 0.014)) * (1 + 0.06 * Math.exp(-t / 0.05));
      ph += (TAU * f) / sr;
      const env = (1 - Math.exp(-t / 0.002)) * Math.exp(-t / d.tau);
      out[s0 + i] += d.a * env * Math.sin(ph);
    }
  }
  const nz = new Float32Array(len);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const w = rng() * 2 - 1;
    lp += 0.45 * (w - lp);
    nz[i] = lp;
  }
  biquadInPlace(nz, sr, 'bandpass', big ? 1700 : 2600, 0.8);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    out[i] += nz[i] * (big ? 0.5 : 0.28) * Math.exp(-t / 0.014) * (1 - Math.exp(-t / 0.0015));
  }
  fadeEdges(out, sr, 0.001, 0.07);
  return normalize(out, 0.82);
}

/** 鸟鸣：4 种短句（上扬双鸣 / 下滑哨音 / 颤音 / 远处布谷两音），程序化 FM 感扫频 */
function synthBird(sr, style, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const notes = [];
  if (style === 3) {
    // 布谷：两个柔和低音（约 560 / 500 Hz）
    const f1 = 560 + rng() * 70;
    const f2 = 500 + rng() * 55;
    notes.push({ t: 0.02, d: 0.17, f0: f1, f1: f1 * 0.985, a: 0.72, vib: 0.008 });
    notes.push({ t: 0.32, d: 0.22, f0: f2, f1: f2 * 0.975, a: 0.55, vib: 0.008 });
  } else if (style === 0) {
    // 上扬短鸣 2–3 声
    const n = 2 + Math.floor(rng() * 2);
    const base = 2300 + rng() * 700;
    let t = 0.01;
    for (let i = 0; i < n; i++) {
      const f0 = base * (1 + i * 0.06 + rng() * 0.05);
      notes.push({ t, d: 0.06 + rng() * 0.04, f0, f1: f0 * (1.3 + rng() * 0.15), a: 0.62 + rng() * 0.3, vib: 0.03 });
      t += 0.095 + rng() * 0.06;
    }
  } else if (style === 1) {
    // 下滑哨音 2 声
    const base = 3000 + rng() * 700;
    let t = 0.01;
    for (let i = 0; i < 2; i++) {
      const f0 = base * (1 - i * 0.1);
      notes.push({ t, d: 0.11 + rng() * 0.05, f0, f1: f0 * (0.66 + rng() * 0.06), a: 0.6 + rng() * 0.25, vib: 0.025 });
      t += 0.17 + rng() * 0.07;
    }
  } else {
    // 颤音 5–7 声
    const base = 2700 + rng() * 600;
    const n = 5 + Math.floor(rng() * 3);
    let t = 0.01;
    for (let i = 0; i < n; i++) {
      notes.push({ t, d: 0.042, f0: base * (i % 2 ? 0.86 : 1), f1: base * (i % 2 ? 0.8 : 1.28), a: 0.4 + 0.22 * (1 - i / n), vib: 0.02 });
      t += 0.064;
    }
  }
  const total = notes.reduce((m, nt) => Math.max(m, nt.t + nt.d), 0) + 0.12;
  const len = Math.ceil(total * sr);
  const out = new Float32Array(len);
  for (const nt of notes) {
    const s0 = Math.floor(nt.t * sr);
    const nS = Math.floor(nt.d * sr);
    let ph = 0;
    for (let i = 0; i < nS && s0 + i < len; i++) {
      const u = i / nS;
      const t = i / sr;
      const f = nt.f0 + (nt.f1 - nt.f0) * u + Math.sin(TAU * 31 * t) * nt.f0 * nt.vib;
      ph += (TAU * f) / sr;
      const env = Math.pow(Math.sin(Math.PI * u), 0.72) * (0.72 + 0.28 * Math.sin(Math.PI * u * 2));
      out[s0 + i] += nt.a * env * Math.sin(ph);
    }
  }
  fadeEdges(out, sr, 0.004, 0.04);
  return normalize(out, style === 3 ? 0.55 : 0.5);
}

/** 虫：蟋蟀脉冲串 / 螽斯慢脉冲 / 蝉长颤（夏） */
function synthCricket(sr, style, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  if (style === 'cicada') {
    const dur = 1.3 + rng() * 1.0;
    const len = Math.ceil(dur * sr);
    const out = new Float32Array(len);
    const f1 = 5800 + rng() * 500;
    const f2 = f1 + 240 + rng() * 160;
    const amRate = 78 + rng() * 26;
    let p1 = 0, p2 = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      p1 += (TAU * f1) / sr;
      p2 += (TAU * f2) / sr;
      const trem = 0.5 + 0.5 * Math.sin(TAU * amRate * t);
      const env = Math.min(1, t / 0.3) * Math.min(1, (dur - t) / 0.5) * (0.78 + 0.22 * Math.sin(TAU * 0.7 * t));
      out[i] = env * (0.5 + 0.5 * trem) * (0.6 * Math.sin(p1) + 0.4 * Math.sin(p2));
    }
    return normalize(fadeEdges(out, sr, 0.04, 0.18), 0.42);
  }
  const katydid = style === 'katydid';
  const count = katydid ? 4 + Math.floor(rng() * 3) : 6 + Math.floor(rng() * 6);
  const period = katydid ? 0.135 + rng() * 0.045 : 0.045 + rng() * 0.013;
  const pd = katydid ? 0.055 + rng() * 0.015 : 0.016 + rng() * 0.005;
  const base = katydid ? 2800 + rng() * 400 : 4200 + rng() * 1000;
  const total = 0.03 + count * period + 0.1;
  const len = Math.ceil(total * sr);
  const out = new Float32Array(len);
  for (let k = 0; k < count; k++) {
    const t0 = 0.02 + k * period;
    const s0 = Math.floor(t0 * sr);
    const nS = Math.floor(pd * sr);
    const f = base * (1 + (rng() - 0.5) * 0.04);
    const amp = 0.65 + rng() * 0.35;
    let ph = 0;
    for (let i = 0; i < nS && s0 + i < len; i++) {
      const u = i / nS;
      ph += (TAU * f) / sr;
      const e = Math.pow(Math.sin(Math.PI * u), 1.15);
      out[s0 + i] += amp * e * (Math.sin(ph) + 0.22 * Math.sin(2 * ph));
    }
  }
  fadeEdges(out, sr, 0.004, 0.04);
  return normalize(out, 0.5);
}

/** 柴火噼啪：短噪声爆点 + 低频“噗” */
function synthCrackle(sr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const len = Math.ceil(0.16 * sr);
  const nz = new Float32Array(len);
  const tau = 0.0035 + rng() * 0.008;
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const w = rng() * 2 - 1;
    lp += 0.55 * (w - lp);
    nz[i] = (w - lp * 0.5) * Math.exp(-t / tau) * (1 - Math.exp(-t / 0.0006));
  }
  biquadInPlace(nz, sr, 'bandpass', 1700 + rng() * 1400, 0.7);
  let pk = 0;
  for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(nz[i]));
  const s = 0.85 / (pk || 1);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) out[i] = nz[i] * s;
  addDampedSine(out, sr, 150 + rng() * 190, 0.5, { tau: 0.018, attack: 0.001, phase: rng() * 2 });
  fadeEdges(out, sr, 0.0006, 0.04);
  return normalize(out, 0.72);
}

/** 落叶 / 枝叶簌簌（立体声，点击树时用）；也用于秋日木叶事件 */
function synthRustle(sr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const dur = 0.78;
  const len = Math.ceil(dur * sr);
  const grains = [];
  const nG = 4 + Math.floor(rng() * 4);
  for (let k = 0; k < nG; k++) grains.push({ t: 0.03 + rng() * 0.38, w: 0.035 + rng() * 0.06, a: 0.4 + rng() * 0.6 });
  const chans = [];
  for (let ch = 0; ch < 2; ch++) {
    const crng = mulberry32((seed * 31 + ch * 7 + 3) >>> 0);
    const nz = new Float32Array(len);
    for (let i = 0; i < len; i++) nz[i] = crng() * 2 - 1;
    const b1 = nz.slice();
    biquadInPlace(b1, sr, 'bandpass', 2600 + ch * 300, 0.55);
    const b2 = nz.slice();
    biquadInPlace(b2, sr, 'bandpass', 5200 + ch * 400, 0.8);
    const x = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      let env = 0.12 * Math.exp(-t / 0.28);
      for (const g of grains) {
        const u = t - g.t;
        if (u > -0.04 && u < 0.26) env += g.a * Math.exp(-(u * u) / (2 * g.w * g.w));
      }
      env *= 1 - Math.exp(-t / 0.012);
      x[i] = (b1[i] * 0.8 + b2[i] * 0.42) * env;
    }
    fadeEdges(x, sr, 0.005, 0.12);
    chans.push(x);
  }
  let pk = 0;
  for (const x of chans) for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(x[i]));
  const s = 0.58 / (pk || 1);
  for (const x of chans) for (let i = 0; i < len; i++) x[i] *= s;
  return chans;
}

/** 远雷：低频棕噪滚动 + 中频隆隆 + 初裂 + 次声正弦；立体声 4s */
function synthThunder(sr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const dur = 4.0;
  const len = Math.ceil(dur * sr);
  const swells = [
    { t: 0.08, w: 0.42, a: 1.0 },
    { t: 0.55 + rng() * 0.25, w: 0.65, a: 0.72 },
    { t: 1.35 + rng() * 0.45, w: 0.85, a: 0.5 },
    { t: 2.35 + rng() * 0.5, w: 1.0, a: 0.28 },
  ];
  const envArr = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let e = 0;
    for (const s of swells) {
      const u = t - s.t;
      if (u > 0) e += s.a * Math.exp(-u / s.w) * (1 - Math.exp(-u / 0.07));
    }
    envArr[i] = e;
  }
  const chans = [];
  for (let ch = 0; ch < 2; ch++) {
    const crng = mulberry32((seed * 97 + ch * 13 + 5) >>> 0);
    const low = new Float32Array(len);
    let brown = 0, lp1 = 0, lp2 = 0;
    for (let i = 0; i < len; i++) {
      const w = crng() * 2 - 1;
      brown = (brown + 0.02 * w) / 1.02;
      lp1 += 0.022 * (brown - lp1);
      lp2 += 0.022 * (lp1 - lp2);
      low[i] = lp2 * 9.0;
    }
    const mid = new Float32Array(len);
    for (let i = 0; i < len; i++) mid[i] = crng() * 2 - 1;
    biquadInPlace(mid, sr, 'bandpass', 155 + ch * 12, 0.8);
    const crack = new Float32Array(len);
    for (let i = 0; i < len; i++) crack[i] = crng() * 2 - 1;
    biquadInPlace(crack, sr, 'bandpass', 900, 0.7);
    const x = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = envArr[i];
      const sub = Math.sin(TAU * (46 + 4 * Math.sin(TAU * 0.11 * t + ch * 0.8)) * t);
      const crackEnv = Math.exp(-t / 0.09) * (1 - Math.exp(-t / 0.012)) * (0.55 + 0.45 * Math.exp(-t / 0.5));
      x[i] =
        (low[i] +
          mid[i] * 0.42 * (0.55 + 0.45 * Math.exp(-t / 0.9)) +
          crack[i] * 0.55 * crackEnv +
          sub * 0.42) *
        env;
    }
    fadeEdges(x, sr, 0.02, 1.1);
    chans.push(x);
  }
  let pk = 0;
  for (const x of chans) for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(x[i]));
  const s = 0.9 / (pk || 1);
  for (const x of chans) for (let i = 0; i < len; i++) x[i] *= s;
  return chans;
}

/** 其他区域轻触：闷而软的一记 tick */
function synthTick(sr, seed) {
  const rng = mulberry32((seed >>> 0) || 1);
  const len = Math.ceil(0.16 * sr);
  const out = new Float32Array(len);
  addDampedSine(out, sr, 250 + rng() * 90, 1.0, { tau: 0.02, attack: 0.0015 });
  addDampedSine(out, sr, 520 + rng() * 120, 0.3, { tau: 0.01, attack: 0.001 });
  const nz = new Float32Array(len);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const w = rng() * 2 - 1;
    lp += 0.12 * (w - lp);
    nz[i] = lp * Math.exp(-t / 0.005) * (1 - Math.exp(-t / 0.0006));
  }
  biquadInPlace(nz, sr, 'lowpass', 1000, 0.7);
  let pk = 0;
  for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(nz[i]));
  const s = 0.7 / (pk || 1);
  for (let i = 0; i < len; i++) out[i] += nz[i] * s;
  fadeEdges(out, sr, 0.001, 0.05);
  return normalize(out, 0.75);
}

// —— 环境噪声循环缓冲（无缝循环：尾部叠进头部；见 makeNoisePair） ——

/**
 * 生成立体声无缝循环噪声。
 * 无缝技巧：生成 len+fade 样本；把 [len, len+fade) 的“尾巴”与头部 [0, fade) 做交叉淡化，
 * 使 out[0] ≈ raw[len]（紧接 out[len-1]=raw[len-1]），循环点连续。
 */
function makeNoisePair(sr, type, seconds, seed) {
  const len = Math.round(seconds * sr);
  const fade = Math.round(0.4 * sr);
  const raw = new Float32Array(len + fade);
  const out = new Float32Array(len);
  const chans = [];
  for (let ch = 0; ch < 2; ch++) {
    const rng = mulberry32((seed + ch * 1013) >>> 0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let brown = 0;
    for (let i = 0; i < raw.length; i++) {
      const w = rng() * 2 - 1;
      if (type === 'white') {
        raw[i] = w * 0.7;
      } else if (type === 'pink') {
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      } else {
        brown = (brown + 0.02 * w) / 1.02;
        raw[i] = brown * 3.2;
      }
    }
    for (let i = 0; i < len; i++) {
      if (i < fade) {
        const t = i / fade;
        out[i] = raw[i] * t + raw[len + i] * (1 - t);
      } else {
        out[i] = raw[i];
      }
    }
    chans.push(out.slice());
  }
  return chans;
}

/** 程序化混响脉冲：立体声去相关指数衰减噪声 + 早反射 + 暗化（能量归一，配合 normalize=false） */
function makeReverbIR(sr, { t60 = 2.7, seconds = 3.2, seed = 0x51a7 } = {}) {
  const len = Math.ceil(seconds * sr);
  const chans = [];
  const taps = [
    [0.013, 0.5], [0.021, -0.36], [0.032, 0.3], [0.047, 0.22], [0.063, -0.17], [0.083, 0.12],
  ];
  for (let ch = 0; ch < 2; ch++) {
    const rng = mulberry32((seed + ch * 977) >>> 0);
    const x = new Float32Array(len);
    let lp = 0;
    let hpLp = 0;
    const lpA = 1 - Math.exp((-TAU * 3400) / sr);
    const hpA = 1 - Math.exp((-TAU * 110) / sr);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const w = rng() * 2 - 1;
      lp += lpA * (w - lp);
      hpLp += hpA * (lp - hpLp);
      let v = (lp - hpLp) * Math.exp(-6.9 * t / t60);
      if (ch === 1) v *= 0.97;
      x[i] = v * (1 - Math.exp(-t / 0.014));
    }
    // 早反射
    for (let k = 0; k < taps.length; k++) {
      const [tt, aa] = taps[(k + ch * 2) % taps.length];
      const s0 = Math.floor((tt + ch * 0.004) * sr);
      if (s0 < len) x[s0] += aa * 0.55;
    }
    fadeEdges(x, sr, 0.002, 0.25);
    // 能量归一：Σx² = 1（每声道），使 wet 增益≈1 时稳态能量与干声同量级
    let e = 0;
    for (let i = 0; i < len; i++) e += x[i] * x[i];
    const s = 1 / Math.sqrt(e || 1);
    for (let i = 0; i < len; i++) x[i] *= s;
    chans.push(x);
  }
  return chans;
}

function makeLimiterCurve(n = 4097) {
  const curve = new Float32Array(n);
  const knee = MASTER_SOFT_KNEE;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const a = Math.abs(x);
    let y;
    if (a <= knee) y = a;
    else y = knee + (1 - knee) * Math.tanh((a - knee) / (1 - knee));
    curve[i] = x < 0 ? -y : y;
  }
  return curve;
}

// ===========================================================================
// 5. Web Audio 图：主链 / 混响 / 总线 / 环境层 / Pad
// ===========================================================================

function makeAudioBuffer(ctx, chans, sr) {
  const len = chans[0].length;
  const buf = ctx.createBuffer(chans.length, len, sr);
  for (let c = 0; c < chans.length; c++) buf.getChannelData(c).set(chans[c]);
  return buf;
}

/** 带缓存的程序化 buffer 获取。synthFn(sr) → Float32Array（单声道）或 [L, R] */
function getMonoBuffer(ctx, graph, key, synthFn) {
  let b = graph.cache.get(key);
  if (b) return b;
  const data = synthFn(ctx.sampleRate);
  const chans = Array.isArray(data) ? data : [data];
  b = makeAudioBuffer(ctx, chans, ctx.sampleRate);
  graph.cache.set(key, b);
  return b;
}

const NOISE_SECONDS = 7;
function getNoise(ctx, graph, type) {
  const key = 'noise:' + type;
  let b = graph.cache.get(key);
  if (b) return b;
  const seed = type === 'pink' ? 0x1234567 : type === 'brown' ? 0x2345678 : 0x3456789;
  b = makeAudioBuffer(ctx, makeNoisePair(ctx.sampleRate, type, NOISE_SECONDS, seed), ctx.sampleRate);
  graph.cache.set(key, b);
  return b;
}

/**
 * 构建主链、混响与五个发送总线。
 * raw=true 仅供离线校准（tools/audio-stems.mjs）：跳过压缩/补偿/限幅，直接测各层原始电平。
 */
function buildGraph(ctx, { raw = false } = {}) {
  const sr = ctx.sampleRate;
  const g = { ctx, sr, cache: new Map() };

  const mix = ctx.createGain();
  mix.gain.value = 1;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 30;
  hp.Q.value = 0.7;
  const comp = ctx.createDynamicsCompressor();
  // 注意：Chrome 的 DynamicsCompressorNode 在阈值以下仍有固定“抬升”
  // ≈ 0.6 × |threshold| × (1 − 1/ratio) dB（实测，knee=0 时精确成立；knee 越大略减）。
  // 当前配置（-12 dB / knee 12 / 2.5:1）在阈值以下实测抬升 +2.1 dB → MAKEUP_GAIN 已扣除。
  comp.threshold.value = COMP_THRESHOLD;
  comp.knee.value = COMP_KNEE;
  comp.ratio.value = COMP_RATIO;
  comp.attack.value = 0.02;
  comp.release.value = 0.35;
  const makeup = ctx.createGain();
  makeup.gain.value = raw ? 1 : MAKEUP_GAIN;
  const limiter = ctx.createWaveShaper();
  if (raw) {
    comp.threshold.value = 0;
    comp.knee.value = 0;
    comp.ratio.value = 1;
    limiter.curve = null;
    limiter.oversample = 'none';
  } else {
    limiter.curve = makeLimiterCurve();
    limiter.oversample = '2x';
  }
  const master = ctx.createGain();
  master.gain.value = 0;

  mix.connect(hp);
  hp.connect(comp);
  comp.connect(makeup);
  makeup.connect(limiter);
  limiter.connect(master);
  master.connect(ctx.destination);

  // 生成卷积混响
  const convolver = ctx.createConvolver();
  convolver.normalize = false;
  convolver.buffer = makeAudioBuffer(ctx, makeReverbIR(sr), sr);
  const reverbIn = ctx.createGain();
  reverbIn.gain.value = 1;
  const reverbWet = ctx.createGain();
  reverbWet.gain.value = 1.0;
  reverbIn.connect(convolver);
  convolver.connect(reverbWet);
  reverbWet.connect(mix);

  g.mix = mix;
  g.hp = hp;
  g.comp = comp;
  g.makeup = makeup;
  g.limiter = limiter;
  g.master = master;
  g.convolver = convolver;
  g.reverbIn = reverbIn;
  g.reverbWet = reverbWet;

  function makeBus(send) {
    const input = ctx.createGain();
    input.gain.value = 1;
    input.connect(mix);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      input.connect(s);
      s.connect(reverbIn);
    }
    return input;
  }
  g.pad = makeBus(REVERB_SEND.pad);
  g.amb = makeBus(REVERB_SEND.amb);
  g.tone = makeBus(REVERB_SEND.tone);
  g.chime = makeBus(REVERB_SEND.chime);
  g.perc = makeBus(REVERB_SEND.perc);

  g.dispose = function dispose() {
    const nodes = [mix, hp, comp, makeup, limiter, master, convolver, reverbIn, reverbWet, g.pad, g.amb, g.tone, g.chime, g.perc];
    for (const n of nodes) {
      try { n.disconnect(); } catch (e) { /* noop */ }
    }
    g.cache.clear();
  };
  return g;
}

/** 播放一个已合成 buffer：BufferSource → gain → StereoPanner → 总线；结束后自动断开 */
function playBuffer(ctx, graph, buffer, when, gain, pan, busName) {
  const t = Math.max(0.001, when || 0);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const g = ctx.createGain();
  g.gain.value = gain;
  let p = null;
  try {
    src.connect(g);
    if (typeof ctx.createStereoPanner === 'function') {
      p = ctx.createStereoPanner();
      p.pan.value = clamp(pan || 0, -1, 1);
      g.connect(p);
      p.connect(graph[busName] || graph.tone);
    } else {
      g.connect(graph[busName] || graph.tone);
    }
    src.start(t);
    src.stop(t + buffer.duration + 0.08);
  } catch (e) {
    try { src.disconnect(); g.disconnect(); if (p) p.disconnect(); } catch (e2) { /* noop */ }
    return null;
  }
  src.onended = function () {
    try {
      src.disconnect();
      g.disconnect();
      if (p) p.disconnect();
    } catch (e) { /* noop */ }
  };
  return src;
}

// —— 乐器触发器（缓存 buffer + 统一电平） ——
function triggerPluck(ctx, graph, when, midi, { gain = 1, pan = 0, brightness = 0.55 } = {}) {
  const tone = brightness < 0.45 ? 0 : brightness < 0.62 ? 1 : 2;
  const b = getMonoBuffer(ctx, graph, `pluck:${midi}:${tone}`, (sr) => {
    const bv = [0.36, 0.55, 0.74][tone];
    const lowBoost = clamp((52 - midi) / 14, 0, 1);
    const t60 = 2.55 + bv * 0.95 + lowBoost * 0.5;
    return synthPluck(sr, midiToHz(midi), { t60, bright: bv, seed: 101 + midi * 37 });
  });
  return playBuffer(ctx, graph, b, when, LEVELS.pluck * gain, pan, 'tone');
}

function triggerChime(ctx, graph, when, midi, { gain = 1, pan = 0, kind = 'chime' } = {}) {
  const b = getMonoBuffer(ctx, graph, `${kind}:${midi}`, (sr) =>
    synthChime(sr, midiToHz(midi), { kind, seed: 211 + midi * 53, t60: kind === 'bell' ? 4.6 : 3.9 })
  );
  return playBuffer(ctx, graph, b, when, (kind === 'bell' ? LEVELS.bell : LEVELS.chime) * gain, pan, 'chime');
}

function triggerDrum(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `drum:${variant}`, (sr) => synthDrum(sr, 3001 + variant * 71));
  return playBuffer(ctx, graph, b, when, LEVELS.drum * gain, pan, 'perc');
}

function triggerWood(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `wood:${variant}`, (sr) => synthWood(sr, 4001 + variant * 67));
  return playBuffer(ctx, graph, b, when, LEVELS.wood * gain, pan, 'perc');
}

function triggerRustle(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `rustle:${variant}`, (sr) => synthRustle(sr, 5001 + variant * 83));
  return playBuffer(ctx, graph, b, when, LEVELS.rustle * gain, pan, 'tone');
}

function triggerDrip(ctx, graph, when, { gain = 1, pan = 0, variant = 0, big = false } = {}) {
  const b = getMonoBuffer(ctx, graph, `drip:${big ? 'big' : 'sm'}:${variant}`, (sr) => synthDrip(sr, { big, seed: 6001 + variant * 59 }));
  return playBuffer(ctx, graph, b, when, LEVELS.drip * gain, pan, 'tone');
}

function triggerBird(ctx, graph, when, { gain = 1, pan = 0, style = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `bird:${style}:${variant}`, (sr) => synthBird(sr, style, 7001 + variant * 47));
  return playBuffer(ctx, graph, b, when, LEVELS.bird * gain, pan, 'tone');
}

function triggerCricket(ctx, graph, when, { gain = 1, pan = 0, style = 'cricket', variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `cricket:${style}:${variant}`, (sr) => synthCricket(sr, style, 8001 + variant * 61));
  const lvl = style === 'cicada' ? LEVELS.cicada : LEVELS.cricket;
  return playBuffer(ctx, graph, b, when, lvl * gain, pan, 'tone');
}

function triggerCrackle(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `crackle:${variant}`, (sr) => synthCrackle(sr, 9001 + variant * 43));
  return playBuffer(ctx, graph, b, when, LEVELS.crackle * gain, pan, 'perc');
}

function triggerThunder(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `thunder:${variant}`, (sr) => synthThunder(sr, 11001 + variant * 89));
  return playBuffer(ctx, graph, b, when, LEVELS.thunder * gain, pan, 'perc');
}

function triggerTick(ctx, graph, when, { gain = 1, pan = 0, variant = 0 } = {}) {
  const b = getMonoBuffer(ctx, graph, `tick:${variant}`, (sr) => synthTick(sr, 12001 + variant * 31));
  return playBuffer(ctx, graph, b, when, LEVELS.tick * gain, pan, 'tone');
}

// ===========================================================================
// 6. 环境层（风 / 雨 / 雪 / 虫底 / 水 / 炉火底噪）—— 无缝噪声循环 + 滤波 + LFO
// ===========================================================================
// 每个分量：key 对应 profile.amb[key]；weight 为该分量在层内的配比；base 为该分量的基础增益。
// mod: 幅度 LFO（慢呼吸/阵风）；freqLfo: 滤波器中心频率 LFO（风声起伏、水波移动）。
const AMB_COMPONENTS = [
  // 风：低频主体 + 较高“气声”，两者不同步摆动 → 阵风
  // base 标定：权重=1 时该 key 的环境层原始 RMS（rawMix）≈0.068（wind）/0.056（rain）/0.050（snow）
  // /0.042（insects）/0.048（water）/0.050（fire）——见 tools/audio-stems.mjs 实测。
  { key: 'wind', weight: 0.78, base: 2.25, buf: 'pink', filter: { type: 'bandpass', f: 330, q: 0.7 }, amp: { rate: 0.07, depth: 0.45 }, freq: { rate: 0.052, depth: 120 } },
  { key: 'wind', weight: 0.34, base: 2.25, buf: 'pink', filter: { type: 'bandpass', f: 880, q: 1.15 }, amp: { rate: 0.11, depth: 0.62 }, freq: { rate: 0.083, depth: 180 } },
  // 雨：宽频雨幕 + 低处雨雾
  { key: 'rain', weight: 0.62, base: 1.12, buf: 'white', filter: { type: 'bandpass', f: 2700, q: 0.45 }, amp: { rate: 0.17, depth: 0.2 }, freq: null },
  { key: 'rain', weight: 0.42, base: 1.12, buf: 'pink', filter: { type: 'bandpass', f: 540, q: 0.7 }, amp: { rate: 0.09, depth: 0.28 }, freq: null },
  // 雪：高处细碎“沙”声 + 低处闷空气
  { key: 'snow', weight: 0.4, base: 1.13, buf: 'white', filter: { type: 'bandpass', f: 5400, q: 0.5 }, amp: { rate: 0.13, depth: 0.35 }, freq: null },
  { key: 'snow', weight: 0.62, base: 1.13, buf: 'pink', filter: { type: 'lowpass', f: 560, q: 0.8 }, amp: { rate: 0.06, depth: 0.35 }, freq: null },
  // 水：湖面轻拍 + 细碎水光
  { key: 'water', weight: 0.74, base: 2.55, buf: 'pink', filter: { type: 'bandpass', f: 470, q: 1.1 }, amp: { rate: 0.125, depth: 0.55 }, freq: { rate: 0.071, depth: 110 } },
  { key: 'water', weight: 0.24, base: 2.55, buf: 'white', filter: { type: 'bandpass', f: 1900, q: 0.9 }, amp: { rate: 0.19, depth: 0.62 }, freq: null },
  // 虫底：很轻的高频夜气（蟋蟀/蝉事件之外的一层薄雾）
  { key: 'insects', weight: 0.26, base: 1.35, buf: 'white', filter: { type: 'bandpass', f: 4500, q: 4.5 }, amp: { rate: 0.21, depth: 0.5 }, freq: null },
  // 炉火：极低暖噪（噼啪事件之外的“炉膛”）
  { key: 'fire', weight: 0.74, base: 1.33, buf: 'brown', filter: { type: 'lowpass', f: 150, q: 0.7 }, amp: { rate: 0.23, depth: 0.45 }, freq: null },
];

function createAmbience(ctx, graph) {
  const comps = [];
  let started = false;
  for (const def of AMB_COMPONENTS) {
    const src = ctx.createBufferSource();
    src.buffer = getNoise(ctx, graph, def.buf);
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = def.filter.type;
    flt.frequency.value = def.filter.f;
    flt.Q.value = def.filter.q || 0.7;
    const mod = ctx.createGain();
    mod.gain.value = 1;
    const env = ctx.createGain();
    env.gain.value = 0;
    src.connect(flt);
    flt.connect(mod);
    mod.connect(env);
    env.connect(graph.amb);
    const lfos = [];
    if (def.amp) {
      const o = ctx.createOscillator();
      o.frequency.value = def.amp.rate;
      const d = ctx.createGain();
      d.gain.value = def.amp.depth;
      o.connect(d);
      d.connect(mod.gain);
      lfos.push(o);
    }
    if (def.freq) {
      const o = ctx.createOscillator();
      o.frequency.value = def.freq.rate;
      const d = ctx.createGain();
      d.gain.value = def.freq.depth;
      o.connect(d);
      d.connect(flt.frequency);
      lfos.push(o);
    }
    comps.push({ def, src, flt, mod, env, lfos });
  }
  return {
    start(when) {
      if (started) return;
      started = true;
      const t = Math.max(0, when || 0);
      for (const c of comps) {
        try { c.src.start(t); } catch (e) { /* noop */ }
        for (const o of c.lfos) {
          try { o.start(t); } catch (e) { /* noop */ }
        }
      }
    },
    setProfile(profile, when, tau) {
      const t = Math.max(0.001, when || 0);
      for (const c of comps) {
        const v = profile.amb[c.def.key] || 0;
        const target = c.def.base * c.def.weight * v * AMB_GAIN;
        c.env.gain.setTargetAtTime(target, t, tau);
      }
    },
    dispose() {
      for (const c of comps) {
        try { c.src.stop(); } catch (e) { /* noop */ }
        for (const o of c.lfos) { try { o.stop(); } catch (e) { /* noop */ } }
        for (const n of [c.src, c.flt, c.mod, c.env]) { try { n.disconnect(); } catch (e) { /* noop */ } }
      }
      comps.length = 0;
      started = false;
    },
  };
}

// ===========================================================================
// 7. Pad：低频暖色持续音（开五度 + 八度；双组微失谐 + 慢 LFO，随节气滑音）
// ===========================================================================
const PAD_VOICES = [
  { semi: -12, wave: 'sawtooth', gain: 0.34, detune: -2 },
  { semi: 0, wave: 'triangle', gain: 0.55, detune: 2 },
  { semi: 7, wave: 'sawtooth', gain: 0.22, detune: -4 },
  { semi: 12, wave: 'triangle', gain: 0.3, detune: 3 },
  { semi: 19, wave: 'sine', gain: 0.14, detune: 0 },
];

function createPad(ctx, graph) {
  const env = ctx.createGain();
  env.gain.value = 0;
  env.connect(graph.pad);
  const groups = [];
  const oscs = [];
  const lfos = [];
  const groupCfg = [
    { pan: -0.38, detune: -5, lfoRate: 0.043, ampRate: 0.067 },
    { pan: 0.38, detune: 5, lfoRate: 0.059, ampRate: 0.051 },
  ];
  for (const gc of groupCfg) {
    const g = ctx.createGain();
    g.gain.value = 0.9;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    lp.Q.value = 0.55;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 52;
    hp.Q.value = 0.7;
    g.connect(lp);
    lp.connect(hp);
    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = gc.pan;
      hp.connect(pan);
      pan.connect(env);
      groups.push({ g, lp, hp, pan, voices: [] });
    } else {
      hp.connect(env);
      groups.push({ g, lp, hp, pan: null, voices: [] });
    }
    const grp = groups[groups.length - 1];
    for (const v of PAD_VOICES) {
      const osc = ctx.createOscillator();
      osc.type = v.wave;
      osc.frequency.value = 146.83;
      osc.detune.value = gc.detune + v.detune;
      const vg = ctx.createGain();
      vg.gain.value = v.gain;
      osc.connect(vg);
      vg.connect(g);
      oscs.push(osc);
      grp.voices.push({ osc, vg, semi: v.semi });
    }
    const fl = ctx.createOscillator();
    fl.frequency.value = gc.lfoRate;
    const fd = ctx.createGain();
    fd.gain.value = 85;
    fl.connect(fd);
    fd.connect(lp.frequency);
    lfos.push(fl);
    const al = ctx.createOscillator();
    al.frequency.value = gc.ampRate;
    const ad = ctx.createGain();
    ad.gain.value = 0.1;
    al.connect(ad);
    ad.connect(g.gain);
    lfos.push(al);
  }
  return {
    start(when) {
      const t = Math.max(0, when || 0);
      for (const o of oscs) { try { o.start(t); } catch (e) { /* noop */ } }
      for (const o of lfos) { try { o.start(t); } catch (e) { /* noop */ } }
    },
    setProfile(profile, when, tau) {
      const t = Math.max(0.001, when || 0);
      const cutoff = 140 + profile.brightness * 720;
      for (const grp of groups) {
        grp.lp.frequency.setTargetAtTime(cutoff, t, tau);
        for (const v of grp.voices) {
          v.osc.frequency.setTargetAtTime(midiToHz(profile.root + v.semi), t, tau * 1.08);
        }
      }
      env.gain.setTargetAtTime(PAD_GAIN * profile.pad, t, tau);
    },
    dispose() {
      for (const o of oscs) { try { o.stop(); } catch (e) { /* noop */ } }
      for (const o of lfos) { try { o.stop(); } catch (e) { /* noop */ } }
      for (const grp of groups) {
        for (const n of [grp.g, grp.lp, grp.hp, grp.pan, ...grp.voices.map((v) => v.vg), ...grp.voices.map((v) => v.osc)]) {
          if (n) { try { n.disconnect(); } catch (e) { /* noop */ } }
        }
      }
      for (const o of lfos) { try { o.disconnect(); } catch (e) { /* noop */ } }
      try { env.disconnect(); } catch (e) { /* noop */ }
      groups.length = 0;
      oscs.length = 0;
      lfos.length = 0;
    },
  };
}

function applyProfileTo(amb, pad, profile, when, fade) {
  const tau = Math.max(0.02, fade / 3.4);
  amb.setProfile(profile, when, tau);
  pad.setProfile(profile, when, tau * 1.08);
}

// ===========================================================================
// 8. 音阶池 / 事件生成（离线与实时共用）
// ===========================================================================
function makePools(profile) {
  const semis = MODES[profile.mode] || MODES.gong;
  const root = profile.root;
  const pluck = [];
  const chime = [];
  for (const oct of [-1, 0]) {
    for (const s of semis) {
      const m = root + oct * 12 + s;
      if (m >= root - 12 && m <= root + 10) pluck.push(m);
    }
  }
  for (const oct of [1, 2]) {
    for (const s of semis) {
      const m = root + oct * 12 + s;
      if (m >= root + 12 && m <= root + 28) chime.push(m);
    }
  }
  pluck.sort((a, b) => a - b);
  chime.sort((a, b) => a - b);
  // 换候钟：最接近主音上方纯五度（root+19）的磬音；开场钟：最接近高八度主音（root+24）
  const nearest = (target) => {
    let best = chime[0];
    let bd = 1e9;
    for (const m of chime) {
      const d = Math.abs(m - target);
      if (d < bd) { bd = d; best = m; }
    }
    return best;
  };
  return { pluck, chime, bell: nearest(root + 19), open: nearest(root + 24) };
}

function makeState() {
  return { pluckIdx: null, chimeIdx: null, pluckSide: 1 };
}

function pickPluck(pools, state, rng) {
  const n = pools.pluck.length;
  if (state.pluckIdx == null) {
    state.pluckIdx = Math.min(n - 1, 2 + Math.floor(rng() * 4));
  } else {
    const steps = [-2, -1, -1, 0, 1, 1, 2];
    state.pluckIdx = clamp(state.pluckIdx + steps[Math.floor(rng() * steps.length)], 0, n - 1);
  }
  return pools.pluck[state.pluckIdx];
}

function pickChime(pools, state, rng) {
  const n = pools.chime.length;
  const lo = Math.min(n - 1, 5);
  if (state.chimeIdx == null) {
    state.chimeIdx = Math.min(n - 1, lo + Math.floor(rng() * Math.max(1, n - lo)));
  } else {
    const steps = [-2, -1, 0, 1, 1, 2];
    state.chimeIdx = clamp(state.chimeIdx + steps[Math.floor(rng() * steps.length)], Math.max(0, lo - 2), n - 1);
  }
  return pools.chime[state.chimeIdx];
}

function eventRates(profile) {
  const a = profile.amb;
  return {
    pluck: profile.events.pluck,
    chime: profile.events.chime,
    drum: profile.events.drum,
    wood: profile.events.wood,
    drip: a.rain * 2.4,
    bird: a.birds * 0.95,
    cricket: a.insects * 1.5,
    crackle: a.fire * 3.2,
    thunder: a.thunder > 0.35 ? 0.12 : 0,
  };
}

/** 统一事件派发：按 kind 选音/选采样变体/随机声像与力度 */
function fireEvent(ctx, graph, kind, when, profile, pools, state, rng, opt = {}) {
  const t = Math.max(0.002, when);
  switch (kind) {
    case 'pluck': {
      const midi = pickPluck(pools, state, rng);
      const vel = 0.62 + rng() * 0.3;
      state.pluckSide = -(state.pluckSide || 1);
      const pan = state.pluckSide * (0.18 + rng() * 0.16) + (rng() - 0.5) * 0.06;
      triggerPluck(ctx, graph, t, midi, { gain: vel, pan, brightness: profile.brightness });
      return midi;
    }
    case 'chime': {
      const midi = pickChime(pools, state, rng);
      triggerChime(ctx, graph, t, midi, { gain: 0.5 + rng() * 0.3, pan: (rng() * 2 - 1) * 0.45, kind: 'chime' });
      return midi;
    }
    case 'bell': {
      const midi = opt.midi != null ? opt.midi : pools.bell;
      triggerChime(ctx, graph, t, midi, {
        gain: opt.gain != null ? opt.gain : 0.62,
        pan: opt.pan != null ? opt.pan : (rng() * 2 - 1) * 0.18,
        kind: 'bell',
      });
      return midi;
    }
    case 'drum': {
      triggerDrum(ctx, graph, t, { gain: 0.7 + rng() * 0.3, pan: (rng() * 2 - 1) * 0.14, variant: Math.floor(rng() * 3) });
      return;
    }
    case 'wood': {
      if (rng() < 0.64) {
        triggerWood(ctx, graph, t, { gain: 0.42 + rng() * 0.24, pan: (rng() * 2 - 1) * 0.38, variant: Math.floor(rng() * 3) });
      } else {
        triggerRustle(ctx, graph, t, { gain: 0.42 + rng() * 0.2, pan: (rng() * 2 - 1) * 0.5, variant: Math.floor(rng() * 3) });
      }
      return;
    }
    case 'drip':
      triggerDrip(ctx, graph, t, { gain: 0.34 + rng() * 0.32, pan: (rng() * 2 - 1) * 0.55, variant: Math.floor(rng() * 6), big: false });
      return;
    case 'bird': {
      let style = Math.floor(rng() * 4);
      if (style === 3 && !profile.cuckoo) style = Math.floor(rng() * 3);
      triggerBird(ctx, graph, t, { gain: 0.36 + rng() * 0.28, pan: (rng() * 2 - 1) * 0.62, style, variant: style * 2 + Math.floor(rng() * 2) });
      return;
    }
    case 'cricket': {
      if (profile.cicada && rng() < 0.45) {
        triggerCricket(ctx, graph, t, { gain: 0.34 + rng() * 0.2, pan: (rng() * 2 - 1) * 0.55, style: 'cicada', variant: Math.floor(rng() * 3) });
      } else {
        const katydid = rng() < 0.32;
        triggerCricket(ctx, graph, t, { gain: 0.42 + rng() * 0.24, pan: (rng() * 2 - 1) * 0.62, style: katydid ? 'katydid' : 'cricket', variant: Math.floor(rng() * 4) });
      }
      return;
    }
    case 'crackle':
      triggerCrackle(ctx, graph, t, { gain: 0.28 + rng() * 0.5, pan: (rng() * 2 - 1) * 0.3, variant: Math.floor(rng() * 6) });
      return;
    case 'thunder':
      triggerThunder(ctx, graph, t, { gain: 0.72 + rng() * 0.16, pan: (rng() * 2 - 1) * 0.16, variant: Math.floor(rng() * 2) });
      return;
    default:
  }
}

// ===========================================================================
// 9. 离线渲染：renderTimeline → 16-bit stereo WAV
// ===========================================================================
function encodeWav16(chL, chR, sampleRate) {
  const n = chL.length;
  const bytes = 44 + n * 4;
  const buf = new ArrayBuffer(bytes);
  const view = new DataView(buf);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  const toI16 = (v) => {
    const c = v < -1 ? -1 : v > 1 ? 1 : v;
    return c < 0 ? Math.round(c * 32768) : Math.round(c * 32767);
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, bytes - 8, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 2, true); // stereo
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    view.setInt16(o, toI16(chL[i]), true);
    view.setInt16(o + 2, toI16(chR[i]), true);
    o += 4;
  }
  return buf;
}

function normalizeTermIds(termIds) {
  if (termIds == null) return ALL_IDS.slice();
  const arr = Array.isArray(termIds) ? termIds : [termIds];
  const ids = arr.map((t) => (typeof t === 'string' ? t : t && t.id)).filter((x) => typeof x === 'string' && x);
  return ids.length ? ids : ALL_IDS.slice();
}

function mergeProfile(base, override) {
  return {
    id: base.id,
    root: override.root != null ? override.root : base.root,
    mode: override.mode || base.mode,
    brightness: override.brightness != null ? override.brightness : base.brightness,
    pad: override.pad != null ? override.pad : base.pad,
    bell: override.bell != null ? override.bell : base.bell != null ? base.bell : 1,
    cuckoo: override.cuckoo != null ? override.cuckoo : base.cuckoo,
    cicada: override.cicada != null ? override.cicada : base.cicada,
    events: Object.assign({}, base.events, override.events || {}),
    amb: Object.assign({}, base.amb, override.amb || {}),
  };
}

/**
 * 离线渲染一段“游山”音轨（与实时引擎共用同一套合成/混音/事件逻辑）。
 * @param {Array<string|{id:string}>} termIds 节气 id 序列（默认全年 24 候）
 * @param {object} opts { secondsPerTerm=2.5, intro=1.5, tail=3, sampleRate=48000, format='wav', override? }
 * @returns {Promise<ArrayBuffer>} 16-bit stereo PCM WAV
 */
export async function renderTimeline(termIds, opts = {}) {
  const ids = normalizeTermIds(termIds);
  const spt = clamp(Number(opts.secondsPerTerm) || 2.5, 0.6, 30);
  const intro = clamp(opts.intro == null ? 1.5 : Number(opts.intro), 0, 12);
  const tail = clamp(opts.tail == null ? 3 : Number(opts.tail), 0.8, 12);
  const sampleRate = clamp(Number(opts.sampleRate) || 48000, 22050, 96000);
  const override = opts.override || null;
  const n = ids.length;
  const total = intro + n * spt + tail;
  const OfflineCtx =
    (typeof OfflineAudioContext !== 'undefined' && OfflineAudioContext) ||
    (typeof webkitOfflineAudioContext !== 'undefined' && webkitOfflineAudioContext) ||
    null;
  if (!OfflineCtx) throw new Error('[audio] OfflineAudioContext is not available');
  const ctx = new OfflineCtx(2, Math.ceil(total * sampleRate), sampleRate);
  const graph = buildGraph(ctx, { raw: !!opts.rawMix });
  const amb = createAmbience(ctx, graph);
  const pad = createPad(ctx, graph);
  amb.start(0);
  pad.start(0);

  const profiles = ids.map((id) => {
    const base = PROFILES[id] || PROFILES.daxue;
    return override ? mergeProfile(base, override) : base;
  });

  // 主淡入淡出（线性，尾部给混响/余音留出 3s 余量）。
  // noFade 仅用于校准探针（tools/audio-stems.mjs）：旁路淡入淡出，让首事件也在满电平下被量到。
  const master = graph.master.gain;
  const fadeInT = clamp(0.55 + intro * 0.55, 0.6, 2.4);
  if (opts.noFade) {
    master.setValueAtTime(1, 0);
  } else {
    master.setValueAtTime(0, 0);
    master.linearRampToValueAtTime(1, fadeInT);
    const outStart = Math.max(fadeInT + 0.15, intro + n * spt - 0.2);
    master.setValueAtTime(1, outStart);
    master.linearRampToValueAtTime(0, total - 0.06);
  }

  // 初始节的 pad/环境
  applyProfileTo(amb, pad, profiles[0], 0.06, 0.95);

  // 逐候排事件
  for (let i = 0; i < n; i++) {
    const prof = profiles[i];
    const segStart = i === 0 ? 0 : intro + i * spt;
    const segEnd = i === 0 ? intro + spt : intro + (i + 1) * spt;
    const rng = mulberry32((hashStr(prof.id) * 2654435761 + i * 7919 + 17) >>> 0);
    const pools = makePools(prof);
    const st = makeState();
    const rates = eventRates(prof);
    const fire = (kind, t, extra) => fireEvent(ctx, graph, kind, t, prof, pools, st, rng, extra);
    const bellAmt = prof.bell == null ? 1 : prof.bell;

    // 换候：交叉淡化 pad/环境 + 轻钟（开场钟在 0.55s）
    if (i === 0) {
      if (bellAmt > 0) fire('bell', 0.56, { midi: pools.open, gain: 0.5 * bellAmt, pan: -0.1 });
    } else {
      const t = segStart;
      applyProfileTo(amb, pad, prof, t, 1.7);
      if (bellAmt > 0) fire('bell', t + 0.03, { midi: pools.bell, gain: 0.4 * bellAmt, pan: (rng() * 2 - 1) * 0.2 });
    }

    // 琴：每候先落一音（约 +0.35s），之后按密度稀疏延续。
    // 速率 ≈ 0 的候（仅校准用的 override）整组跳过——否则“每候首音”会无条件落下。
    if (rates.pluck > 0.01) {
      let t = i === 0 ? 0.98 + rng() * 0.24 : segStart + 0.34 + rng() * 0.32;
      while (t < segEnd - 0.22) {
        fire('pluck', t);
        t += (0.68 + rng() * 0.72) / Math.max(0.18, rates.pluck);
      }
    }
    // 磬
    if (rates.chime > 0.01) {
      let t = i === 0 ? 1.95 + rng() * 0.45 : segStart + 0.9 + rng() * 1.2;
      while (t < segEnd - 0.28) {
        fire('chime', t);
        t += (0.7 + rng() * 0.7) / Math.max(0.06, rates.chime);
      }
    }
    // 框鼓
    if (rates.drum > 0.01) {
      let t = i === 0 ? 1.4 + rng() * 0.5 : segStart + 0.55 + rng() * 1.5;
      while (t < segEnd - 0.2) {
        fire('drum', t);
        t += (0.7 + rng() * 0.7) / Math.max(0.04, rates.drum);
      }
    }
    // 木鱼 / 落叶
    if (rates.wood > 0.01) {
      let t = i === 0 ? 2.25 + rng() * 0.45 : segStart + 0.75 + rng() * 1.7;
      while (t < segEnd - 0.16) {
        fire('wood', t);
        t += (0.7 + rng() * 0.7) / Math.max(0.04, rates.wood);
      }
    }
    // 环境事件：雨滴 / 鸟 / 虫 / 柴火
    const ambKinds = [
      ['drip', rates.drip, 0.15, 0.5, 0.05],
      ['bird', rates.bird, 0.2, 0.9, 0.04],
      ['cricket', rates.cricket, 0.12, 0.65, 0.03],
      ['crackle', rates.crackle, 0.12, 0.55, 0.02],
    ];
    for (const [kind, rate, a, b, jitter] of ambKinds) {
      if (!(rate > 0.01)) continue;
      let tt = segStart + a + rng() * b;
      while (tt < segEnd - jitter) {
        fire(kind, tt);
        tt += (0.62 + rng() * 0.8) / rate;
      }
    }
    // 雷：惊蛰 / 大暑 / 其他 thunder 权重高的候，每候一记远雷（余音滚入下一候）
    if (prof.amb.thunder > 0.35) {
      const tt = (i === 0 ? 0.9 : segStart + 0.22) + rng() * 0.28;
      if (tt < total - 1.4) fire('thunder', tt);
    }
  }

  const rendered = await ctx.startRendering();
  const L = rendered.getChannelData(0);
  const R = rendered.numberOfChannels > 1 ? rendered.getChannelData(1) : L;
  const wav = encodeWav16(L, R, rendered.sampleRate);
  try {
    amb.dispose();
    pad.dispose();
    graph.dispose();
  } catch (e) { /* noop */ }
  return wav;
}

// ===========================================================================
// 10. 实时音景：createSoundscape()
// ===========================================================================
const REALTIME_KINDS = ['pluck', 'chime', 'drum', 'wood', 'drip', 'bird', 'cricket', 'crackle', 'thunder'];

/**
 * 创建音景实例（不立即占用音频设备；start() 时才创建 AudioContext）。
 * @returns {{
 *   start: () => Promise<boolean>, stop: () => Promise<void>,
 *   setTerm: (term: string|{id:string}, opts?: {instant?: boolean}) => Promise<void>,
 *   tap: (kind?: 'water'|'tree'|'other') => Promise<void>,
 *   setMuted: (m: boolean) => boolean, isMuted: () => boolean,
 *   getState: () => object, dispose: () => void,
 *   renderTimeline: (ids: any, opts?: object) => Promise<ArrayBuffer>
 * }}
 */
export function createSoundscape() {
  let ctx = null;
  let graph = null;
  let amb = null;
  let pad = null;
  let started = false;
  let running = false;
  let disposed = false;
  let hadCtx = false; // dispose 后 getState 仍能诚实报告 ctx 已被关闭（'closed' 而非 'none'）
  let muted = false;
  let hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
  let currentProfile = PROFILES[ALL_IDS[0]];
  let currentPools = makePools(currentProfile);
  let currentRates = eventRates(currentProfile);
  let state = makeState();
  let next = {};
  let lastBellAt = -1e9;
  let rng = mulberry32(((Date.now() & 0xffff) ^ 0x5a17) >>> 0);
  const stats = { events: 0, lastError: null };
  const timers = { tick: null, suspend: null, stopWait: null };

  function makeNextTimes(now) {
    return {
      pluck: now + 1.15,
      chime: now + 2.3,
      drum: now + 2.9,
      wood: now + 3.5,
      drip: now + 1.7,
      bird: now + 1.9,
      cricket: now + 1.6,
      crackle: now + 1.8,
      thunder: now + 4.6 + rng() * 3.2,
    };
  }

  function fadeMaster(target, dur) {
    if (!graph || !ctx) return;
    try {
      const t = ctx.currentTime;
      const g = graph.master.gain;
      g.setTargetAtTime(target, t, Math.max(0.015, dur / 3.6));
    } catch (e) { /* noop */ }
  }

  function ensureGraph() {
    if (graph || disposed) return;
    const AC =
      (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ||
      (typeof AudioContext !== 'undefined' ? AudioContext : null);
    if (!AC) {
      stats.lastError = 'AudioContext unavailable';
      return;
    }
    ctx = new AC({ latencyHint: 'interactive' });
    hadCtx = true;
    graph = buildGraph(ctx);
    amb = createAmbience(ctx, graph);
    pad = createPad(ctx, graph);
    const t0 = ctx.currentTime;
    amb.start(t0);
    pad.start(t0);
    graph.master.gain.value = 0;
    currentPools = makePools(currentProfile);
    currentRates = eventRates(currentProfile);
    state = makeState();
  }

  function fireRT(kind, when, extra) {
    if (!ctx || !graph) return;
    try {
      fireEvent(ctx, graph, kind, when, currentProfile, currentPools, state, rng, extra || {});
      stats.events++;
    } catch (e) {
      stats.lastError = String((e && e.message) || e);
    }
  }

  function tick() {
    if (!running || hidden || disposed || !ctx || !graph) return;
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const horizon = now + 0.9;
    const rates = currentRates;
    for (const kind of REALTIME_KINDS) {
      let t = next[kind];
      if (!(t > now - 0.6)) t = now + 0.06;
      let guard = 0;
      while (t <= horizon && guard++ < 8) {
        const rate = rates[kind] || 0;
        if (rate <= 0.001) {
          t = now + 0.7;
          break;
        }
        if (t < now + 0.035) t = now + 0.035;
        fireRT(kind, t);
        t += (0.68 + rng() * 0.72) / rate;
      }
      next[kind] = t;
    }
  }

  function startScheduler() {
    if (timers.tick) return;
    next = makeNextTimes(ctx ? ctx.currentTime : 0);
    timers.tick = setInterval(tick, 140);
    tick();
  }

  function stopScheduler() {
    if (timers.tick) {
      clearInterval(timers.tick);
      timers.tick = null;
    }
  }

  function onVisibility() {
    hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
    if (!graph || !ctx || !started || disposed) return;
    if (timers.suspend) {
      clearTimeout(timers.suspend);
      timers.suspend = null;
    }
    if (hidden) {
      stopScheduler();
      running = false;
      fadeMaster(0, 0.2);
      timers.suspend = setTimeout(() => {
        timers.suspend = null;
        if (hidden && started && !disposed && ctx && ctx.state === 'running') {
          try {
            const p = ctx.suspend();
            if (p && p.catch) p.catch(() => {});
          } catch (e) { /* noop */ }
        }
      }, 440);
    } else {
      try {
        const p = ctx.state === 'suspended' ? ctx.resume() : null;
        if (p && p.catch) p.catch(() => {});
      } catch (e) { /* noop */ }
      if (!running) {
        running = true;
        applyProfileTo(amb, pad, currentProfile, ctx.currentTime + 0.02, 1.6);
        startScheduler();
        fadeMaster(muted ? 0 : 1, 0.55);
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility);
  }

  async function start() {
    if (disposed) throw new Error('[audio] soundscape disposed');
    started = true;
    try {
      if (!graph) ensureGraph();
      if (!ctx || !graph) throw new Error(stats.lastError || '[audio] AudioContext unavailable');
      let res = null;
      if (ctx.state === 'suspended') {
        res = ctx.resume();
      }
      if (hidden) {
        if (res) await res;
        return true;
      }
      const now = ctx.currentTime;
      if (!running) {
        running = true;
        applyProfileTo(amb, pad, currentProfile, now + 0.02, 1.8);
        startScheduler();
        fadeMaster(muted ? 0 : 1, 0.9);
        // 入山一记轻钟 + 第一声琴（避免开局空等）
        if (now - lastBellAt > 2.5) {
          fireRT('bell', now + 0.62, { midi: currentPools.open, gain: 0.5, pan: -0.1 });
          lastBellAt = now;
        }
        next.pluck = Math.min(next.pluck, now + 1.15);
      } else {
        fadeMaster(muted ? 0 : 1, 0.5);
        startScheduler();
      }
      if (res) await res;
      return true;
    } catch (e) {
      started = false;
      running = false;
      stopScheduler();
      stats.lastError = String((e && e.message) || e);
      throw e instanceof Error ? e : new Error(String(e));
    }
  }

  async function stop() {
    started = false;
    running = false;
    stopScheduler();
    if (timers.suspend) {
      clearTimeout(timers.suspend);
      timers.suspend = null;
    }
    if (graph && ctx) {
      fadeMaster(0, 0.55);
      timers.suspend = setTimeout(() => {
        timers.suspend = null;
        if (!started && !hidden && ctx && ctx.state === 'running') {
          try {
            const p = ctx.suspend();
            if (p && p.catch) p.catch(() => {});
          } catch (e) { /* noop */ }
        }
      }, 950);
      await new Promise((resolve) => {
        timers.stopWait = setTimeout(() => {
          timers.stopWait = null;
          resolve();
        }, 700);
      });
    }
  }

  async function setTerm(term, options = {}) {
    if (disposed) return;
    const id = typeof term === 'string' ? term : term && term.id;
    const profile = PROFILES[id] || PROFILES.daxue;
    currentProfile = profile;
    currentPools = makePools(profile);
    currentRates = eventRates(profile);
    if (!graph || !ctx || !started || hidden) return;
    const now = ctx.currentTime;
    const instant = !!options.instant;
    const fade = instant ? 0.08 : 2.4;
    try {
      applyProfileTo(amb, pad, currentProfile, now + 0.02, fade);
    } catch (e) {
      stats.lastError = String((e && e.message) || e);
    }
    state.pluckIdx = null;
    state.chimeIdx = null;
    if (!instant) {
      if (now - lastBellAt > 0.42) {
        fireRT('bell', now + 0.04, { midi: currentPools.bell, gain: 0.4, pan: (rng() * 2 - 1) * 0.2 });
        lastBellAt = now;
      }
      next.pluck = now + 0.55 + rng() * 0.35;
      next.chime = Math.max(next.chime || 0, now + 2.0);
      next.drum = Math.max(next.drum || 0, now + 1.8);
      next.wood = Math.max(next.wood || 0, now + 1.5);
    } else {
      next.pluck = now + 0.28;
    }
    for (const k of ['drip', 'bird', 'cricket', 'crackle', 'thunder']) {
      if (!(next[k] > now + 0.3)) next[k] = now + 0.3 + rng() * 0.6;
    }
    if (currentProfile.amb.thunder > 0.35) next.thunder = now + 2.4 + rng() * 4;
  }

  async function tap(kind) {
    if (disposed || !ctx || !graph || !started || hidden || muted) return;
    if (ctx.state !== 'running' || !running) return;
    const now = ctx.currentTime + 0.012;
    try {
      if (kind === 'water') {
        fireEvent(ctx, graph, 'drip', now, currentProfile, currentPools, state, rng, { gain: 1.0, pan: (rng() * 2 - 1) * 0.3, variant: Math.floor(rng() * 3), big: true });
        stats.events++;
        setTimeout(() => {
          if (disposed || !started || hidden || muted || !ctx || ctx.state !== 'running') return;
          try {
            fireEvent(ctx, graph, 'drip', ctx.currentTime + 0.02, currentProfile, currentPools, state, rng, { gain: 0.42, pan: (rng() * 2 - 1) * 0.4, variant: Math.floor(rng() * 6), big: false });
            stats.events++;
          } catch (e) { /* noop */ }
        }, 170);
      } else if (kind === 'tree') {
        fireEvent(ctx, graph, 'wood', now, currentProfile, currentPools, state, rng, { gain: 1.35, pan: -0.1, variant: 0 });
        // 直接触发一阵枝叶簌簌 + 一声轻磬
        triggerRustle(ctx, graph, now + 0.01, { gain: 1.0, pan: (rng() * 2 - 1) * 0.25, variant: Math.floor(rng() * 3) });
        const chimeMidi = currentPools.chime[clamp(4 + Math.floor(rng() * 4), 0, currentPools.chime.length - 1)];
        triggerChime(ctx, graph, now + 0.08, chimeMidi, { gain: 0.72, pan: (rng() * 2 - 1) * 0.3, kind: 'chime' });
        stats.events += 2;
      } else {
        triggerTick(ctx, graph, now, { gain: 1.0, pan: (rng() * 2 - 1) * 0.2, variant: Math.floor(rng() * 3) });
        stats.events++;
      }
    } catch (e) {
      stats.lastError = String((e && e.message) || e);
    }
  }

  function setMuted(m) {
    muted = !!m;
    if (graph && ctx) {
      const target = muted || !started || hidden || disposed ? 0 : 1;
      fadeMaster(target, muted ? 0.3 : 0.45);
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  function getState() {
    return {
      started,
      running,
      muted,
      hidden,
      disposed,
      term: currentProfile.id,
      ctxState: ctx ? ctx.state : disposed && hadCtx ? 'closed' : 'none',
      currentTime: ctx ? ctx.currentTime : 0,
      events: stats.events,
      lastError: stats.lastError,
      cacheSize: graph ? graph.cache.size : 0,
      timers: { tick: !!timers.tick, suspend: !!timers.suspend },
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    started = false;
    running = false;
    stopScheduler();
    if (timers.suspend) { clearTimeout(timers.suspend); timers.suspend = null; }
    if (timers.stopWait) { clearTimeout(timers.stopWait); timers.stopWait = null; }
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
    try { if (amb) amb.dispose(); } catch (e) { /* noop */ }
    try { if (pad) pad.dispose(); } catch (e) { /* noop */ }
    try { if (graph) graph.dispose(); } catch (e) { /* noop */ }
    try {
      if (ctx && ctx.state !== 'closed') {
        const p = ctx.close();
        if (p && p.catch) p.catch(() => {});
      }
    } catch (e) { /* noop */ }
    amb = null;
    pad = null;
    graph = null;
    ctx = null;
  }

  return {
    start,
    stop,
    setTerm,
    tap,
    setMuted,
    isMuted,
    getState,
    dispose,
    renderTimeline: (ids, opts) => renderTimeline(ids, opts),
  };
}

// 供工具/测试使用的内部导出（不属于公开契约，可忽略）
export const __audioInternals = {
  PROFILES,
  MODES,
  ALL_IDS,
  LEVELS,
  PAD_GAIN,
  AMB_GAIN,
  MAKEUP_GAIN,
  eventRates,
  makePools,
  synthPluck,
  synthChime,
  synthWood,
  synthDrum,
  synthDrip,
  synthBird,
  synthCricket,
  synthCrackle,
  synthRustle,
  synthThunder,
  synthTick,
  makeNoisePair,
  makeReverbIR,
  makeLimiterCurve,
  encodeWav16,
  fireEvent,
};
