#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
山岁 · SHANSUI — 音频分析（listen-proxy：把“听感”变成可核对的数字与图）

用法（用带 numpy/Pillow 的 Python 运行；本机为 DSH 自带依赖解释器）：
  python tools/audio-analyze.py                       # 默认分析 previews/audio/sanshui-demo.wav
  python tools/audio-analyze.py --wav previews/audio/shansui-spring.wav --out previews/audio/analysis-spring.png
  python tools/audio-analyze.py --wav X.wav --meta M.json --json X.json --label 春

产物：
  - 终端摘要（overall / per-term / 边界跳变 / 静音 / 立体声 / 频段 / 起音密度 / checks）
  - --out 指定 PNG（波形 + 短时 RMS + 对数频谱图 + 每候 RMS 柱状 + 每候频段构成 + checks 页脚）
  - --json 结构化指标（供 task-2 / docs 引用）

指标口径：
  - peak / RMS / DC / clip：16-bit PCM 解码后（clip 记 |v|>=0.9999 的采样数；另报 |v|>=0.5 的过载计数）
  - LUFS：ITU-R BS.1770-4 K-weighting + 400ms/100ms 分块 + -70 LUFS 绝对门限 + -10 LU 相对门限（自实现，近似值）
  - 静音：0.25s 滑窗 RMS < -45 dBFS 记为静音；报最长连续静音
  - 边界跳变：候边界 b 两侧 0.5s 窗（[b-0.5,b) vs [b,b+0.5)）的 RMS 差；另报 1.0s 窗
  - 全局突跳：0.5s 窗 hop 0.25s 的相邻 RMS 差（排除开头的淡入区 [0,2.6s) 与结尾淡出 [T-1.2s,T]）
  - 立体声：L/R RMS 平衡（dB）、Pearson 相关、mid/side 能量比、side/mid 比
  - 频段：STFT(4096, hop 1024) 能量按 7 个频段汇总；频谱质心（幅度加权，30Hz–16kHz）
  - 起音：对数幅度谱 flux 自适应阈值峰值计数（近似“音符/事件密度”，含噪声起落，仅作参考）
  - 设计目标（BRIEF §6.3）：整体 RMS ≈ -20 dBFS (±3) → [-23,-17]；peak < -3 dBFS；无削波；
    边界跳变 <= 6 dB；无 > 8s 长静音；事件稀疏、立体声有宽度。
"""
import argparse
import json
import math
import os
import re
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
AUDIO_DIR = os.path.join(ROOT, "previews", "audio")

# ---------------------------------------------------------------------------
# 0. 常量 / 字体 / 配色
# ---------------------------------------------------------------------------
TARGET_RMS_LO, TARGET_RMS_HI, TARGET_RMS = -23.0, -17.0, -20.0
TARGET_PEAK_MAX = -3.0
BOUNDARY_JUMP_MAX = 6.0
QUIET_MAX_SECONDS = 8.0
QUIET_THRESHOLD_DB = -45.0

FONT_CANDIDATES = {
    "bold": ["C:/Windows/Fonts/msyhbd.ttc", "C:/Windows/Fonts/simhei.ttf", "C:/Windows/Fonts/segoeuib.ttf"],
    "reg": ["C:/Windows/Fonts/msyh.ttc", "C:/Windows/Fonts/simhei.ttf", "C:/Windows/Fonts/segoeui.ttf"],
    "mono": ["C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/segoeui.ttf"],
    "monob": ["C:/Windows/Fonts/consolab.ttf", "C:/Windows/Fonts/consola.ttf", "C:/Windows/Fonts/segoeuib.ttf"],
}
_font_cache = {}


def font(kind, size):
    key = (kind, size)
    if key in _font_cache:
        return _font_cache[key]
    for p in FONT_CANDIDATES[kind]:
        if os.path.exists(p):
            try:
                f = ImageFont.truetype(p, size)
                _font_cache[key] = f
                return f
            except Exception:
                pass
    f = ImageFont.load_default()
    _font_cache[key] = f
    return f


BG = (13, 15, 18)
PANEL = (20, 23, 27)
PANEL_EDGE = (42, 47, 53)
GRID = (46, 52, 58)
TEXT = (233, 227, 214)
DIM = (140, 148, 154)
FAINT = (92, 100, 106)
GOLD = (214, 170, 96)
GOLD_DIM = (150, 122, 74)
TEAL = (104, 200, 182)
ROSE = (224, 128, 116)
GREEN = (146, 199, 124)
RED = (232, 100, 96)
SEASON_COLOR = {
    "spring": (143, 191, 122),
    "summer": (224, 138, 90),
    "autumn": (217, 164, 65),
    "winter": (143, 183, 217),
    "other": (170, 176, 182),
}
BAND_COLORS = [
    (70, 86, 120),    # sub
    (86, 120, 140),   # low
    (96, 160, 156),   # lowmid
    (150, 190, 120),  # mid
    (214, 186, 96),   # uppermid
    (226, 146, 92),   # presence
    (232, 118, 104),  # air
]
BAND_DEFS = [
    ("sub <60", 0, 60),
    ("low 60–150", 60, 150),
    ("lowmid 150–400", 150, 400),
    ("mid 400–1k", 400, 1000),
    ("uppermid 1k–2.5k", 1000, 2500),
    ("presence 2.5k–6k", 2500, 6000),
    ("air 6k–16k", 6000, 16000),
]

# 24 节气中文名兜底（优先从 src/terms.js 解析）
TERM_FALLBACK = {
    "lichun": "立春", "yushui": "雨水", "jingzhe": "惊蛰", "chunfen": "春分", "qingming": "清明", "guyu": "谷雨",
    "lixia": "立夏", "xiaoman": "小满", "mangzhong": "芒种", "xiazhi": "夏至", "xiaoshu": "小暑", "dashu": "大暑",
    "liqiu": "立秋", "chushu": "处暑", "bailu": "白露", "qiufen": "秋分", "hanlu": "寒露", "shuangjiang": "霜降",
    "lidong": "立冬", "xiaoxue": "小雪", "daxue": "大雪", "dongzhi": "冬至", "xiaohan": "小寒", "dahan": "大寒",
}


def load_terms():
    """从 src/terms.js 解析 id → {name, season}；失败则用兜底表。"""
    out = {}
    p = os.path.join(ROOT, "src", "terms.js")
    try:
        src = open(p, encoding="utf-8").read()
        for m in re.finditer(r"id:\s*'([a-z]+)'[\s\S]{0,160}?name:\s*'([^']+)'[\s\S]{0,400}?season:\s*'([a-z]+)'", src):
            out[m.group(1)] = {"name": m.group(2), "season": m.group(3)}
    except Exception:
        pass
    for k, v in TERM_FALLBACK.items():
        out.setdefault(k, {"name": v, "season": "other"})
    return out


# ---------------------------------------------------------------------------
# 1. WAV 读取
# ---------------------------------------------------------------------------
def read_wav(path):
    raw = open(path, "rb").read()
    if raw[:4] != b"RIFF" or raw[8:12] != b"WAVE":
        raise ValueError("not a RIFF/WAVE file: " + path)
    pos = 12
    fmt = None
    pcm = None
    while pos + 8 <= len(raw):
        cid = raw[pos:pos + 4]
        size = struct.unpack("<I", raw[pos + 4:pos + 8])[0]
        body = raw[pos + 8:pos + 8 + size]
        if cid == b"fmt ":
            fmt = struct.unpack("<HHIIHH", body[:16])
        elif cid == b"data":
            pcm = np.frombuffer(body, dtype="<i2")
        pos += 8 + size + (size & 1)
    if fmt is None or pcm is None:
        raise ValueError("missing fmt/data chunk: " + path)
    tag, ch, sr, _br, _align, bits = fmt
    if tag != 1 or bits != 16:
        raise ValueError(f"expected 16-bit PCM, got tag={tag} bits={bits}")
    x = pcm.astype(np.float32) / 32768.0
    x = x.reshape(-1, ch)
    return {"sr": int(sr), "ch": int(ch), "raw": pcm, "L": x[:, 0].astype(np.float64), "R": x[:, min(1, ch - 1)].astype(np.float64), "bits": bits}


# ---------------------------------------------------------------------------
# 2. 基础工具：dB、RMS、分块
# ---------------------------------------------------------------------------
def db(v):
    return 20.0 * math.log10(max(float(v), 1e-12))


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0


def rms_db(x):
    return db(rms(x))


def seg_slice(x, sr, t0, t1):
    a = max(0, int(round(t0 * sr)))
    b = min(len(x), int(round(t1 * sr)))
    return x[a:b]


def window_rms(x, sr, win, hop, start=0.0, end=None):
    """滑窗 RMS：返回 (times, rms[linear])。"""
    end = len(x) / sr if end is None else end
    n = int(round(win * sr))
    h = int(round(hop * sr))
    i0 = max(0, int(round(start * sr)))
    i1 = min(len(x), int(round(end * sr)))
    if n <= 0 or i1 - i0 < n:
        return np.array([]), np.array([])
    cs = np.concatenate([[0.0], np.cumsum(x * x)])
    starts = np.arange(i0, i1 - n + 1, h)
    means = (cs[starts + n] - cs[starts]) / n
    times = (starts + n / 2.0) / sr
    return times, np.sqrt(np.maximum(means, 0.0))


# ---------------------------------------------------------------------------
# 3. LUFS（BS.1770-4 近似实现：K-weighting + 400ms/100ms + 门限）
# ---------------------------------------------------------------------------
def kweight_coeffs(sr):
    # ITU-R BS.1770-4 模拟原型（48k 标准系数即由此公式得到）
    f0 = 1681.974450955533
    G = 3.999843853973347
    Q = 0.7071752369554196
    K = math.tan(math.pi * f0 / sr)
    Vh = 10.0 ** (G / 20.0)
    Vb = Vh ** 0.4996667741545416
    a0 = 1.0 + K / Q + K * K
    b1 = [(Vh + Vb * K / Q + K * K) / a0, 2.0 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a1 = [1.0, 2.0 * (K * K - 1.0) / a0, (1.0 - K / Q + K * K) / a0]
    f0 = 38.13547087602444
    Q = 0.5003270373238773
    K = math.tan(math.pi * f0 / sr)
    a0 = 1.0 + K / Q + K * K
    b2 = [1.0, -2.0, 1.0]
    a2 = [1.0, 2.0 * (K * K - 1.0) / a0, (1.0 - K / Q + K * K) / a0]
    return (b1, a1), (b2, a2)


def biquad_freq(b, a, nfft, sr):
    # 注意：w 是数字角频率（rad/sample）= 2π·k/nfft（不是 2π·k/sr！）
    w = 2.0 * np.pi * np.arange(nfft // 2 + 1, dtype=np.float64) / nfft
    z = np.exp(-1j * w)
    return (b[0] + b[1] * z + b[2] * z * z) / (a[0] + a[1] * z + a[2] * z * z)


def kweight_filter(x, sr):
    n = len(x)
    nfft = 1
    while nfft < n + sr:
        nfft <<= 1
    H = np.ones(nfft // 2 + 1, dtype=np.complex128)
    for b, a in kweight_coeffs(sr):
        H *= biquad_freq(b, a, nfft, sr)
    X = np.fft.rfft(x, nfft)
    y = np.fft.irfft(X * H, nfft)[:n]
    return y


def lufs_integrated(L, R, sr):
    """BS.1770-4 近似：双声道权重 1.0，400ms 块 / 100ms hop，绝对 -70 / 相对 -10 门限。"""
    kL = kweight_filter(L, sr)
    kR = kweight_filter(R, sr)
    blk = int(round(0.4 * sr))
    hop = int(round(0.1 * sr))
    if len(kL) < blk:
        return float("nan")
    csL = np.concatenate([[0.0], np.cumsum(kL * kL)])
    csR = np.concatenate([[0.0], np.cumsum(kR * kR)])
    starts = np.arange(0, len(kL) - blk + 1, hop)
    pL = (csL[starts + blk] - csL[starts]) / blk
    pR = (csR[starts + blk] - csR[starts]) / blk
    power = pL + pR
    loud = -0.691 + 10.0 * np.log10(np.maximum(power, 1e-12))
    abs_mask = loud > -70.0
    if not np.any(abs_mask):
        return float("-inf")
    rel = -0.691 + 10.0 * math.log10(float(np.mean(power[abs_mask]))) - 10.0
    mask = abs_mask & (loud > rel)
    if not np.any(mask):
        return float("-inf")
    return float(-0.691 + 10.0 * math.log10(float(np.mean(power[mask]))))


# ---------------------------------------------------------------------------
# 4. STFT / 频段 / 频谱图 / 起音
# ---------------------------------------------------------------------------
def stft_mag(mono, sr, n_fft=4096, hop=1024):
    win = np.hanning(n_fft).astype(np.float64)
    n = len(mono)
    if n < n_fft:
        mono = np.pad(mono, (0, n_fft - n))
        n = n_fft
    n_frames = 1 + (n - n_fft) // hop
    # 分块 rfft（避免一次性 big matrix 过大）
    mags = np.empty((n_fft // 2 + 1, n_frames), dtype=np.float32)
    scale = 2.0 / np.sum(win)
    for k in range(n_frames):
        s = k * hop
        seg = mono[s:s + n_fft] * win
        mags[:, k] = (np.abs(np.fft.rfft(seg)) * scale).astype(np.float32)
    freqs = np.fft.rfftfreq(n_fft, 1.0 / sr)
    times = (np.arange(n_frames) * hop + n_fft / 2.0) / sr
    return freqs, times, mags


def band_energies(freqs, mags, t0=None, t1=None, times=None):
    """按 BAND_DEFS 汇总能量（幅度平方和）。"""
    if times is not None and t0 is not None:
        m = (times >= t0) & (times < t1)
        mags = mags[:, m]
    p = mags.astype(np.float64) ** 2
    out = []
    for _name, f0, f1 in BAND_DEFS:
        m = (freqs >= f0) & (freqs < f1)
        out.append(float(p[m, :].sum()))
    return np.array(out)


def welch_psd(mono, sr, n_fft=8192, hop=None):
    """线性频率 Welch 平均功率谱（用于质心/平坦度/各频段真实能量占比）。
    注意：不能用对数频率重采样后的 STFT 幅度算这些指标——对数 bin 会高估高频权重。"""
    mono = np.asarray(mono, dtype=np.float64)
    if hop is None:
        hop = n_fft // 2
    win = np.hanning(n_fft)
    n = len(mono)
    freqs = np.fft.rfftfreq(n_fft, 1.0 / sr)
    acc = np.zeros(len(freqs), dtype=np.float64)
    cnt = 0
    if n <= n_fft:
        x = np.zeros(n_fft)
        x[:n] = mono
        acc += np.abs(np.fft.rfft(x * win)) ** 2
        cnt = 1
    else:
        starts = np.arange(0, n - n_fft + 1, max(1, hop))
        for k in starts:
            seg = mono[k:k + n_fft]
            acc += np.abs(np.fft.rfft((seg - seg.mean()) * win)) ** 2
            cnt += 1
    return freqs, acc / max(cnt, 1)


def band_energy_psd(freqs, psd):
    """按 BAND_DEFS 汇总功率谱能量（占比如实反映真实能量分布）。"""
    out = []
    for _name, f0, f1 in BAND_DEFS:
        m = (freqs >= f0) & (freqs < f1)
        out.append(float(psd[m].sum()))
    return np.array(out)


def centroid_psd(freqs, psd, f_lo=30.0, f_hi=16000.0):
    m = (freqs >= f_lo) & (freqs <= f_hi)
    f = freqs[m]
    p = psd[m]
    s = float(p.sum())
    return float((f * p).sum() / s) if s > 0 else 0.0


def flatness_psd(freqs, psd, f_lo=100.0, f_hi=8000.0):
    """功率谱几何均值/算术均值（0=纯音/窄带，1=白噪）。"""
    m = (freqs >= f_lo) & (freqs <= f_hi)
    p = psd[m] + 1e-20
    if p.size == 0:
        return 0.0
    gm = float(np.exp(np.mean(np.log(p))))
    am = float(np.mean(p))
    return gm / am if am > 0 else 0.0


def spectral_centroid(freqs, mags, times=None, t0=None, t1=None):
    if times is not None and t0 is not None:
        m = (times >= t0) & (times < t1)
        mags = mags[:, m]
    if mags.size == 0:
        return 0.0
    m = (freqs >= 30) & (freqs <= 16000)
    f = freqs[m][:, None]
    a = mags[m, :].astype(np.float64)
    denom = a.sum()
    if denom <= 0:
        return 0.0
    return float((f * a).sum() / denom)


def spectral_flatness(freqs, mags, t0=None, t1=None, times=None):
    """100Hz–8kHz 功率谱几何均值/算术均值（0=纯音，1=白噪）。"""
    if times is not None and t0 is not None:
        m = (times >= t0) & (times < t1)
        mags = mags[:, m]
    m = (freqs >= 100) & (freqs <= 8000)
    p = mags[m, :].astype(np.float64) ** 2 + 1e-18
    if p.size == 0:
        return 0.0
    gm = np.exp(np.mean(np.log(p), axis=0))
    am = np.mean(p, axis=0)
    return float(np.mean(gm / np.maximum(am, 1e-18)))


def detect_onsets(mono, sr, n_fft=2048, hop=512):
    """对数谱 flux + 局部自适应阈值 → 起音时刻（近似“音符/事件密度”）。"""
    win = np.hanning(n_fft)
    n = len(mono)
    n_frames = 1 + (n - n_fft) // hop
    if n_frames < 8:
        return np.array([])
    freqs = np.fft.rfftfreq(n_fft, 1.0 / sr)
    m = (freqs >= 80) & (freqs <= 9000)
    lm = np.empty((int(m.sum()), n_frames), dtype=np.float32)
    for k in range(n_frames):
        seg = mono[k * hop:k * hop + n_fft] * win
        mag = np.abs(np.fft.rfft(seg)) * (2.0 / np.sum(win))
        lm[:, k] = np.log1p(mag[m] * 40.0).astype(np.float32)
    d = np.maximum(0.0, np.diff(lm, axis=1))
    flux = d.mean(axis=0)
    # 平滑 + 局部自适应阈值（±0.35s 中位数 + 1.6×MAD）
    kk = max(3, int(round(0.35 * sr / hop)))
    pad = np.pad(flux, (kk, kk), mode="edge")
    med = np.array([np.median(pad[i:i + 2 * kk + 1]) for i in range(len(flux))])
    mad = np.array([np.median(np.abs(pad[i:i + 2 * kk + 1] - med[i])) for i in range(len(flux))])
    thr = med + np.maximum(1.6 * mad, 0.004)
    min_gap = max(1, int(round(0.09 * sr / hop)))
    cand = np.where(flux > thr)[0]
    onsets = []
    last = -10 ** 9
    for i in cand:
        if i - last >= min_gap:
            if i > 0 and i + 1 < len(flux) and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]:
                onsets.append((i + 1) * hop / sr + n_fft / (2.0 * sr))
                last = i
            elif i == 0:
                onsets.append(n_fft / (2.0 * sr))
                last = i
    return np.array(onsets)


# ---------------------------------------------------------------------------
# 5. 核心分析
# ---------------------------------------------------------------------------
def analyze(wav_path, meta=None, label=None, verbose=True):
    w = read_wav(wav_path)
    sr, ch = w["sr"], w["ch"]
    L, R = w["L"], w["R"]
    n = len(L)
    T = n / sr
    mono = 0.5 * (L + R)
    raw = w["raw"]

    m = {}
    m["file"] = os.path.basename(wav_path)
    m["label"] = label or os.path.splitext(os.path.basename(wav_path))[0]
    m["sampleRate"] = sr
    m["channels"] = ch
    m["bits"] = w["bits"]
    m["seconds"] = round(T, 3)
    m["samples"] = int(n)
    m["bytes"] = os.path.getsize(wav_path)

    # --- 电平 ---
    peak = float(max(np.max(np.abs(L)), np.max(np.abs(R))))
    peak_l = float(np.max(np.abs(L)))
    peak_r = float(np.max(np.abs(R)))
    peak_i = int(np.argmax(np.maximum(np.abs(L), np.abs(R))))
    rms_all = float(np.sqrt((np.mean(L * L) + np.mean(R * R)) / 2.0))
    rms_l, rms_r = rms(L), rms(R)
    clip = int(np.sum(np.abs(raw) >= 32767))
    near_clip = int(np.sum(np.abs(raw) >= 0.99 * 32767))
    dc_l, dc_r = float(np.mean(L)), float(np.mean(R))
    m["peak"] = round(peak, 5)
    m["peakDb"] = round(db(peak), 2)
    m["peakL"] = round(peak_l, 5)
    m["peakR"] = round(peak_r, 5)
    m["peakTime"] = round(peak_i / sr, 3)
    m["rms"] = round(rms_all, 5)
    m["rmsDb"] = round(db(rms_all), 2)
    m["rmsL"] = round(rms_l, 5)
    m["rmsR"] = round(rms_r, 5)
    m["rmsLdb"] = round(db(rms_l), 2)
    m["rmsRdb"] = round(db(rms_r), 2)
    m["crestDb"] = round(db(peak) - db(rms_all), 2)
    m["clip"] = clip
    m["nearClip"] = near_clip
    m["dcL"] = round(dc_l, 6)
    m["dcR"] = round(dc_r, 6)
    m["lufs"] = round(lufs_integrated(L, R, sr), 2)

    # --- 立体声 ---
    mid = 0.5 * (L + R)
    side = 0.5 * (L - R)
    rms_mid, rms_side = rms(mid), rms(side)
    corr = float(np.corrcoef(L, R)[0, 1]) if n > 2 else 0.0
    m["stereo"] = {
        "balanceDb": round(db(rms_l) - db(rms_r), 2),
        "corr": round(corr, 3),
        "midRms": round(rms_mid, 5),
        "sideRms": round(rms_side, 5),
        "sideMidDb": round(db(rms_side) - db(rms_mid), 2),
    }

    # --- 滑窗 RMS ---
    t04, r04 = window_rms(mono, sr, 0.4, 0.1)
    r04_db = np.array([db(v) for v in r04])
    t10, r10 = window_rms(mono, sr, 1.0, 0.25)
    r10_db = np.array([db(v) for v in r10])
    t30, r30 = window_rms(mono, sr, 3.0, 0.25)
    r30_db = np.array([db(v) for v in r30])
    m["shortTermRms"] = {
        "max1sDb": round(float(r10_db.max()), 2) if len(r10_db) else None,
        "max1sAt": round(float(t10[int(np.argmax(r10_db))]), 2) if len(r10_db) else None,
        "min1sDb": round(float(r10_db.min()), 2) if len(r10_db) else None,
        "min1sAt": round(float(t10[int(np.argmin(r10_db))]), 2) if len(r10_db) else None,
        "max3sDb": round(float(r30_db.max()), 2) if len(r30_db) else None,
    }

    # --- 静音 / 长静音检查（0.25s 窗 < -45 dBFS）---
    tq, rq = window_rms(mono, sr, 0.25, 0.05)
    q_db = np.array([db(v) for v in rq]) if len(rq) else np.array([])
    quiet_runs = []
    if len(q_db):
        is_q = q_db < QUIET_THRESHOLD_DB
        i = 0
        while i < len(is_q):
            if is_q[i]:
                j = i
                while j + 1 < len(is_q) and is_q[j + 1]:
                    j += 1
                quiet_runs.append((float(tq[i]), float(tq[j]) - float(tq[i]) + 0.25))
                i = j + 1
            else:
                i += 1
    longest_q = max([d for _t, d in quiet_runs], default=0.0)
    m["quiet"] = {
        "thresholdDb": QUIET_THRESHOLD_DB,
        "longestSeconds": round(longest_q, 2),
        "runs": [[round(a, 2), round(b, 2)] for a, b in quiet_runs][:12],
    }

    # --- 频段 / 频谱质心 / 平坦度 ---
    freqs, stimes, smags = stft_mag(mono, sr, 4096, 1024)  # 仅用于频谱图显示
    wfreqs, wpsd = welch_psd(mono, sr)
    bands = band_energy_psd(wfreqs, wpsd)
    bsum = float(bands.sum())
    m["bands"] = {BAND_DEFS[i][0]: round(100.0 * float(bands[i]) / max(bsum, 1e-18), 2) for i in range(len(BAND_DEFS))}
    m["bandsEnergy"] = [round(float(v), 4) for v in bands]
    m["spectralCentroidHz"] = round(centroid_psd(wfreqs, wpsd), 1)
    m["spectralFlatness"] = round(flatness_psd(wfreqs, wpsd), 4)

    # --- 起音密度 ---
    onsets = detect_onsets(mono, sr)
    m["onsets"] = {"count": int(len(onsets)), "perSecond": round(len(onsets) / max(T, 1e-9), 2)}

    # --- 分段（term 边界来自 meta）---
    terms = load_terms()
    segs = []
    ids = []
    intro = spt = tail = None
    if meta:
        ids = meta.get("ids") or []
        opts = meta.get("opts") or {}
        intro = float(opts.get("intro", 1.5))
        spt = float(opts.get("secondsPerTerm", 2.5))
        tail = float(opts.get("tail", 3.0))
    if ids and spt:
        nterm = len(ids)
        for k, tid in enumerate(ids):
            t0 = 0.0 if k == 0 else intro + k * spt
            t1 = intro + (k + 1) * spt
            t1 = min(t1, T)
            if t1 <= t0:
                continue
            sl = seg_slice(mono, sr, t0, t1)
            sL = seg_slice(L, sr, t0, t1)
            sR = seg_slice(R, sr, t0, t1)
            pk = float(max(np.max(np.abs(sL)), np.max(np.abs(sR))))
            r = rms(sl)
            seg_mono = seg_slice(mono, sr, t0, t1)
            wf2, wp2 = welch_psd(seg_mono, sr)
            be = band_energy_psd(wf2, wp2)
            bs = float(be.sum())
            on = int(np.sum((onsets >= t0) & (onsets < t1)))
            tinfo = terms.get(tid, {"name": tid, "season": "other"})
            segs.append({
                "id": tid, "name": tinfo["name"], "season": tinfo["season"],
                "t0": round(t0, 2), "t1": round(t1, 2),
                "rmsDb": round(db(r), 2), "peakDb": round(db(pk), 2),
                "centroidHz": round(centroid_psd(wf2, wp2), 1),
                "flatness": round(flatness_psd(wf2, wp2), 4),
                "bandsPct": [round(100.0 * float(be[i]) / max(bs, 1e-18), 2) for i in range(len(BAND_DEFS))],
                "onsets": on,
            })
        m["terms"] = segs
        m["timeline"] = {"intro": intro, "secondsPerTerm": spt, "tail": tail, "ids": ids}
        seg_rms = [s["rmsDb"] for s in segs]
        m["termRms"] = {"min": min(seg_rms), "max": max(seg_rms), "mean": round(float(np.mean(seg_rms)), 2), "spread": round(max(seg_rms) - min(seg_rms), 2)}

        # --- 候边界跳变（0.5s / 1.0s 窗）---
        jumps = []
        for k in range(1, nterm):
            b = intro + k * spt
            if b + 0.5 >= T or b - 0.5 < 0:
                continue
            pre = rms(seg_slice(mono, sr, b - 0.5, b))
            post = rms(seg_slice(mono, sr, b, b + 0.5))
            pre1 = rms(seg_slice(mono, sr, b - 1.0, b))
            post1 = rms(seg_slice(mono, sr, b, b + 1.0))
            jumps.append({
                "t": round(b, 2), "to": ids[k],
                "jump05": round(db(post) - db(pre), 2),
                "jump10": round(db(post1) - db(pre1), 2),
            })
        m["boundaryJumps"] = jumps
        jmax = max((abs(j["jump05"]) for j in jumps), default=0.0)
        jmax10 = max((abs(j["jump10"]) for j in jumps), default=0.0)
        jarg = max(jumps, key=lambda j: abs(j["jump05"])) if jumps else None
        m["boundaryJumpMax"] = {"abs05": round(jmax, 2), "abs10": round(jmax10, 2), "at": jarg["t"] if jarg else None, "to": jarg["to"] if jarg else None}
    else:
        m["terms"] = []
        m["termRms"] = None
        m["boundaryJumps"] = []
        m["boundaryJumpMax"] = None

    # --- 全局 0.5s 窗突跳（排除淡入淡出）---
    tg, rg = window_rms(mono, sr, 0.5, 0.25)
    g_db = np.array([db(v) for v in rg]) if len(rg) else np.array([])
    abrupt = []
    if len(g_db) > 2:
        for i in range(1, len(g_db)):
            t = float(tg[i])
            if t < 2.6 or t > T - 1.2:
                continue
            d = float(g_db[i] - g_db[i - 1])
            if abs(d) > 3.0:
                abrupt.append({"t": round(t, 2), "delta": round(d, 2)})
    abrupt.sort(key=lambda x: -abs(x["delta"]))
    m["abrupt"] = {"thresholdDb": 3.0, "max": round(max((abs(a["delta"]) for a in abrupt), default=0.0), 2), "events": abrupt[:8]}

    # --- checks ---
    checks = []

    def chk(name, ok, detail):
        checks.append({"name": name, "ok": bool(ok), "detail": detail})

    chk("RMS in [-23,-17] dBFS", TARGET_RMS_LO <= m["rmsDb"] <= TARGET_RMS_HI, f"{m['rmsDb']} dBFS")
    chk("peak < -3 dBFS", m["peakDb"] < TARGET_PEAK_MAX, f"{m['peakDb']} dBFS @ {m['peakTime']}s")
    chk("no clipping", clip == 0 and near_clip == 0, f"clip={clip}, nearClip={near_clip}")
    chk("|DC| < 0.002", abs(dc_l) < 0.002 and abs(dc_r) < 0.002, f"L {dc_l:+.5f} R {dc_r:+.5f}")
    if m["boundaryJumpMax"]:
        jm = m["boundaryJumpMax"]
        chk("boundary jump <= 6 dB", jm["abs05"] <= BOUNDARY_JUMP_MAX, f"max |Δ| {jm['abs05']} dB (0.5s) / {jm['abs10']} dB (1.0s) @ {jm['at']}s → {jm['to']}")
    chk("no quiet > 8 s", longest_q <= QUIET_MAX_SECONDS, f"longest {longest_q:.2f}s")
    chk("short-term 1s RMS < -12 dBFS", (m["shortTermRms"]["max1sDb"] or -99) < -12.0, f"max 1s {m['shortTermRms']['max1sDb']} dBFS @ {m['shortTermRms']['max1sAt']}s")
    chk("stereo width (corr<0.98, side/mid > -16 dB)", corr < 0.98 and m["stereo"]["sideMidDb"] > -16.0, f"corr {corr:.2f}, side/mid {m['stereo']['sideMidDb']} dB, bal {m['stereo']['balanceDb']} dB")
    if m["termRms"]:
        chk("term RMS spread <= 6 dB", m["termRms"]["spread"] <= 6.0, f"{m['termRms']['min']}…{m['termRms']['max']} dBFS")
    chk("LUFS within -23…-17", -23.0 <= m["lufs"] <= -17.0, f"{m['lufs']} LUFS")
    m["checks"] = checks
    m["allOk"] = all(c["ok"] for c in checks)

    if verbose:
        print_summary(m)
    return m, {"freqs": freqs, "stimes": stimes, "smags": smags, "t04": t04, "r04_db": r04_db, "t10": t10, "r10_db": r10_db, "t30": t30, "r30_db": r30_db, "L": L, "R": R, "mono": mono, "onsets": onsets}


def print_summary(m):
    p = print
    p("=" * 78)
    p(f" 山岁 · 音频分析  {m['label']}  ({m['file']})")
    p(f" {m['seconds']} s · {m['sampleRate']} Hz · {m['channels']}ch · {m['bits']}-bit · {m['bytes']/1048576:.2f} MB")
    p("-" * 78)
    p(f" 电平   peak {m['peakDb']:+.2f} dBFS @ {m['peakTime']}s  (L {db(m['peakL']):+.2f} / R {db(m['peakR']):+.2f})   RMS {m['rmsDb']:+.2f} dBFS   crest {m['crestDb']:.2f} dB   LUFS {m['lufs']:+.2f}")
    p(f"        clip {m['clip']}  nearClip {m['nearClip']}  DC L {m['dcL']:+.5f} / R {m['dcR']:+.5f}")
    st = m["stereo"]
    p(f" 立体声 L {m['rmsLdb']:+.2f} / R {m['rmsRdb']:+.2f} dBFS  balance {st['balanceDb']:+.2f} dB  corr {st['corr']:.3f}  side/mid {st['sideMidDb']:+.2f} dB")
    p(f" 短时   max 1s {m['shortTermRms']['max1sDb']:+.2f} dBFS @ {m['shortTermRms']['max1sAt']}s   min 1s {m['shortTermRms']['min1sDb']:+.2f} dBFS @ {m['shortTermRms']['min1sAt']}s   max 3s {m['shortTermRms']['max3sDb']:+.2f}")
    p(f" 静音   <{QUIET_THRESHOLD_DB:.0f} dBFS 最长 {m['quiet']['longestSeconds']:.2f} s   runs {m['quiet']['runs']}")
    p(f" 频谱   质心 {m['spectralCentroidHz']:.0f} Hz   平坦度 {m['spectralFlatness']:.4f}   起音 {m['onsets']['count']} 次 / {m['onsets']['perSecond']:.2f} 次每秒")
    p(" 频段   " + "  ".join(f"{k}={v:.1f}%" for k, v in m["bands"].items()))
    if m["terms"]:
        tr = m["termRms"]
        p(f" 分段   {len(m['terms'])} 候  RMS {tr['min']:+.2f}…{tr['max']:+.2f} (mean {tr['mean']:+.2f}, spread {tr['spread']:.2f} dB)")
        p("        " + "  ".join(f"{s['name']}{s['rmsDb']:+.1f}" for s in m["terms"]))
        jm = m["boundaryJumpMax"]
        p(f" 边界   0.5s 窗 |Δ| max {jm['abs05']} dB / 1.0s 窗 max {jm['abs10']} dB @ {jm['at']}s → {jm['to']}")
        worst = sorted(m["boundaryJumps"], key=lambda j: -abs(j["jump05"]))[:5]
        p("        最大边界: " + "  ".join(f"{j['to']}@{j['t']}s:{j['jump05']:+.1f}dB" for j in worst))
    p(f" 突跳   0.5s 窗 |Δ|>{m['abrupt']['thresholdDb']} dB（排除淡入淡出）: max {m['abrupt']['max']} dB  {m['abrupt']['events']}")
    p("-" * 78)
    for c in m["checks"]:
        p(f"  [{'PASS' if c['ok'] else 'FAIL'}] {c['name']}  —  {c['detail']}")
    p("=" * 78)


# ---------------------------------------------------------------------------
# 6. 绘图（PIL；深色“山岁”配色）
# ---------------------------------------------------------------------------
def _lerp(c1, c2, t):
    return tuple(int(round(c1[i] + (c2[i] - c1[i]) * t)) for i in range(3))


def _cmap_lut(stops, n=256):
    # stops: [(pos, (r,g,b)), ...]
    out = []
    for i in range(n):
        t = i / (n - 1)
        for k in range(len(stops) - 1):
            a, ca = stops[k]
            b, cb = stops[k + 1]
            if a <= t <= b:
                out.append(_lerp(ca, cb, (t - a) / max(b - a, 1e-9)))
                break
        else:
            out.append(stops[-1][1])
    return np.array(out, dtype=np.uint8)


SPEC_CMAP = _cmap_lut([
    (0.0, (9, 11, 15)),
    (0.18, (16, 26, 38)),
    (0.38, (22, 54, 70)),
    (0.56, (32, 96, 100)),
    (0.70, (92, 138, 104)),
    (0.82, (196, 164, 88)),
    (0.92, (242, 208, 140)),
    (1.0, (255, 248, 232)),
])


def _fmt_time(t):
    return f"{int(t // 60)}:{int(t % 60):02d}" if t >= 60 else f"{t:.0f}s"


def make_plot(m, feats, out_path, label=None):
    L, R, mono = feats["L"], feats["R"], feats["mono"]
    sr = m["sampleRate"]
    T = m["seconds"]
    W, H = 1800, 1230
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img, "RGBA")

    X0, X1 = 72, W - 28
    PW = X1 - X0

    def tx(t):
        return X0 + int(round((t / T) * PW))

    # 面板几何
    WAVE = (84, 258)
    RMS = (290, 470)
    SPEC = (502, 830)
    BARS = (862, 1040)
    BANDS = (862, 1040)
    BX0, BX1 = 72, 876
    EX0, EX1 = 936, W - 28

    terms = m.get("terms") or []
    ids = [s["id"] for s in terms]
    tinfo = load_terms()
    title = f"山岁 · SHANSUI — 音景分析 / soundscape analysis"
    sub = f"{label or m['label']} · {m['seconds']:.1f}s · {m['sampleRate']} Hz stereo · " \
          f"peak {m['peakDb']:+.2f} dBFS · RMS {m['rmsDb']:+.2f} dBFS · LUFS {m['lufs']:+.1f} · clip {m['clip']}"
    d.text((X0, 16), title, font=font("bold", 21), fill=TEXT)
    d.text((X0, 48), sub, font=font("reg", 12), fill=DIM)
    d.text((W - 30, 20), "listening proxy · tools/audio-analyze.py", font=font("mono", 10), fill=FAINT, anchor="ra")

    def panel(rect, fill=PANEL, edge=PANEL_EDGE):
        y0, y1 = rect
        d.rectangle([X0, y0, X1, y1], fill=fill, outline=edge)
        return y0, y1

    def section(y, en, zh):
        d.text((X0 + 8, y + 5), en, font=font("monob", 10), fill=GOLD)
        d.text((X0 + 8 + int(d.textlength(en, font=font("monob", 10))) + 8, y + 6), zh, font=font("reg", 10), fill=DIM)

    # 交替显示候名（每候约 70px；两行错开）
    def term_labels(y_base, y_alt, color=DIM, fsize=10):
        f = font("reg", fsize)
        for i, s in enumerate(terms):
            cy = y_base if i % 2 == 0 else y_alt
            cx = tx((s["t0"] + s["t1"]) / 2.0)
            d.text((cx, cy), tinfo.get(s["id"], {"name": s["id"]})["name"], font=f, fill=color, anchor="ma")

    # ---------- 1) 波形 ----------
    y0, y1 = WAVE
    panel(WAVE)
    section(y0, "WAVEFORM", "波形（L 青 / R 玫；上下为满幅 ±1）")
    # 候边界 + 候名
    for i, s in enumerate(terms):
        if i > 0:
            x = tx(s["t0"])
            d.line([(x, y0 + 1), (x, y1 - 1)], fill=(58, 64, 70), width=1)
    term_labels(y0 + 3, y0 + 15, color=(150, 156, 162), fsize=10)
    ymid = (y0 + y1) // 2
    d.line([(X0, ymid), (X1, ymid)], fill=(52, 58, 64), width=1)
    # 每像素列 min/max 包络
    n = len(L)
    for px in range(PW):
        a = int(px * n / PW)
        b = max(a + 1, int((px + 1) * n / PW))
        ylo, yhi = y0 + 30, y1 - 4
        hh = yhi - ylo
        for arr, col in ((R, (224, 128, 116, 150)), (L, (104, 200, 182, 190))):
            seg = arr[a:b]
            mn, mx = float(seg.min()), float(seg.max())
            ya = ymid - int(round(mx * (hh / 2.0)))
            yb = ymid - int(round(mn * (hh / 2.0)))
            ya = max(ylo, min(yhi, ya))
            yb = max(ylo, min(yhi, yb))
            if yb <= ya:
                yb = ya + 1
            d.line([(X0 + px, ya), (X0 + px, yb)], fill=col, width=1)
    # 峰值标记
    pxp = tx(m["peakTime"])
    d.line([(pxp, y0 + 2), (pxp, y1 - 4)], fill=(232, 100, 96, 120), width=1)
    d.text((min(pxp + 4, X1 - 80), y1 - 14), f"peak {m['peakDb']:+.2f} dBFS", font=font("mono", 9), fill=ROSE)

    # ---------- 2) 短时 RMS ----------
    y0, y1 = RMS
    panel(RMS)
    section(y0, "SHORT-TERM RMS", "短时 RMS（细 0.4s / 粗 1.0s / 金 3.0s）；阴影为 -20±3 dBFS 目标带，竖线为候边界")
    lo_db, hi_db = -46.0, -8.0

    def ty(v):
        v = max(lo_db, min(hi_db, v))
        return y1 - 8 - int(round((v - lo_db) / (hi_db - lo_db) * (y1 - y0 - 16)))

    # 目标带
    d.rectangle([X0 + 1, ty(TARGET_RMS_HI), X1 - 1, ty(TARGET_RMS_LO)], fill=(214, 170, 96, 26))
    for v, col in ((TARGET_RMS_HI, (120, 100, 66)), (TARGET_RMS_LO, (120, 100, 66)), (TARGET_RMS, (150, 126, 82))):
        d.line([(X0 + 1, ty(v)), (X1 - 1, ty(v))], fill=col, width=1)
    d.text((X0 + 5, ty(TARGET_RMS) - 12), "-20 dBFS", font=font("mono", 9), fill=(170, 146, 100))
    # y 轴刻度
    for v in (-40, -35, -30, -25, -20, -15, -10):
        d.text((X0 - 6, ty(v)), f"{v}", font=font("mono", 9), fill=FAINT, anchor="rm")
    # 候边界
    for i, s in enumerate(terms):
        if i > 0:
            x = tx(s["t0"])
            d.line([(x, y0 + 1), (x, y1 - 1)], fill=(50, 56, 62), width=1)
    # 曲线
    def curve(times, vals_db, col, w, alpha=255):
        pts = [(tx(float(t)), ty(float(v))) for t, v in zip(times, vals_db)]
        if len(pts) >= 2:
            c = (col[0], col[1], col[2], alpha)
            d.line(pts, fill=c, width=w, joint="curve")
    curve(feats["t04"], feats["r04_db"], TEAL, 1, 150)
    curve(feats["t10"], feats["r10_db"], (240, 234, 220), 2, 230)
    curve(feats["t30"], feats["r30_db"], GOLD, 3, 255)
    # 图例
    lx = X1 - 330
    for i, (txt, col) in enumerate((("0.4 s", TEAL), ("1.0 s", (240, 234, 220)), ("3.0 s", GOLD))):
        d.line([(lx + i * 92, y0 + 14), (lx + i * 92 + 18, y0 + 14)], fill=col, width=3)
        d.text((lx + i * 92 + 23, y0 + 8), txt, font=font("mono", 9), fill=DIM)

    # ---------- 3) 频谱图（对数频率）----------
    y0, y1 = SPEC
    panel(SPEC)
    section(y0, "SPECTROGRAM", "频谱图（对数频率 45 Hz–16 kHz，STFT 4096/1024，-95…-25 dB）")
    freqs, stimes, smags = feats["freqs"], feats["stimes"], feats["smags"]
    fmin, fmax = 45.0, 16000.0
    n_f = 150
    n_t = min(1500, max(200, PW))
    f_edges = np.geomspace(fmin, fmax, n_f + 1)
    # 每个对数频带取带内最大幅度（避免窄峰被平均掉）
    db_img = np.empty((n_f, n_t), dtype=np.float32)
    # 时间重采样：取每个时间列附近帧的 max
    t_edges = np.linspace(0, T, n_t + 1)
    fr = freqs
    for i in range(n_f):
        msk = (fr >= f_edges[i]) & (fr < f_edges[i + 1])
        if not np.any(msk):
            msk = np.zeros(len(fr), dtype=bool)
            msk[np.argmin(np.abs(fr - (f_edges[i] + f_edges[i + 1]) / 2))] = True
        band = np.max(smags[msk, :], axis=0)
        # 帧 → 列
        col_idx = np.clip(np.searchsorted(stimes, t_edges[:-1] + 1e-9), 0, len(stimes) - 1)
        # 每列取该列覆盖的帧的 max（用累积最大值做区间查询）
        lo = col_idx
        hi = np.clip(np.searchsorted(stimes, t_edges[1:] - 1e-9), 0, len(stimes) - 1)
        hi = np.maximum(hi, lo)
        vals = np.empty(n_t, dtype=np.float32)
        for j in range(n_t):
            vals[j] = float(band[lo[j]:hi[j] + 1].max())
        db_img[i, :] = vals
    db_img = 20.0 * np.log10(np.maximum(db_img, 1e-9))
    vmin, vmax = -95.0, -25.0
    norm = np.clip((db_img - vmin) / (vmax - vmin), 0.0, 1.0)
    rgb = SPEC_CMAP[(norm * 255).astype(np.uint8)]  # (n_f, n_t, 3)；行 0 = 低频 → 图上方放高频
    rgb = rgb[::-1, :, :]
    spec_img = Image.fromarray(rgb, "RGB").resize((PW, y1 - y0 - 18), Image.BILINEAR)
    img.paste(spec_img, (X0, y0 + 18))
    # 频率网格
    for f, lab in ((100, "100"), (250, "250"), (500, "500"), (1000, "1k"), (2000, "2k"), (4000, "4k"), (8000, "8k"), (16000, "16k")):
        yy = y0 + 18 + int(round((1.0 - (math.log(f / fmin) / math.log(fmax / fmin))) * (y1 - y0 - 18)))
        d.line([(X0 + 1, yy), (X1 - 1, yy)], fill=(255, 255, 255, 26), width=1)
        d.text((X0 + 4, yy - 9), lab, font=font("mono", 8), fill=(220, 220, 220, 170))
    # 候边界
    for i, s in enumerate(terms):
        if i > 0:
            x = tx(s["t0"])
            d.line([(x, y0 + 18), (x, y1 - 1)], fill=(255, 255, 255, 32), width=1)
    # 时间刻度
    step = 5 if T <= 70 else 10
    for tt in range(0, int(T) + 1, step):
        x = tx(tt)
        d.line([(x, y1 - 6), (x, y1 - 1)], fill=(170, 170, 170), width=1)
        d.text((x, y1 + 3), f"{tt}s", font=font("mono", 8), fill=FAINT, anchor="ma")

    # ---------- 4a) 每候 RMS 柱状 ----------
    y0, y1 = BARS
    d.rectangle([BX0, y0, BX1, y1], fill=PANEL, outline=PANEL_EDGE)
    d.text((BX0 + 8, y0 + 5), "PER-TERM RMS", font=font("monob", 10), fill=GOLD)
    d.text((BX0 + 8 + int(d.textlength("PER-TERM RMS", font=font("monob", 10))) + 8, y0 + 6), "每候 RMS（dBFS）", font=font("reg", 10), fill=DIM)
    if terms:
        y_top, y_bot = y0 + 30, y1 - 20
        v_lo, v_hi = -26.0, -14.0

        def by(v):
            v = max(v_lo, min(v_hi, v))
            return y_bot - int(round((v - v_lo) / (v_hi - v_lo) * (y_bot - y_top)))

        # 目标带
        d.rectangle([BX0 + 30, by(TARGET_RMS_HI), BX1 - 6, by(TARGET_RMS_LO)], fill=(214, 170, 96, 24))
        for v in (-26, -24, -22, -20, -18, -16, -14):
            d.line([(BX0 + 30, by(v)), (BX1 - 6, by(v))], fill=(42, 47, 53), width=1)
            d.text((BX0 + 26, by(v)), f"{v}", font=font("mono", 8), fill=FAINT, anchor="rm")
        d.line([(BX0 + 30, by(TARGET_RMS)), (BX1 - 6, by(TARGET_RMS))], fill=(150, 126, 82), width=1)
        nseg = len(terms)
        avail = (BX1 - 6) - (BX0 + 34)
        step = avail / nseg
        bw = max(6, int(step * 0.62))
        for i, s in enumerate(terms):
            cx = BX0 + 34 + int((i + 0.5) * step)
            v = s["rmsDb"]
            col = SEASON_COLOR.get(s["season"], SEASON_COLOR["other"])
            d.rectangle([cx - bw // 2, by(v), cx + bw // 2, y_bot], fill=(col[0], col[1], col[2], 205))
            d.line([(cx - bw // 2, by(v)), (cx + bw // 2, by(v))], fill=(250, 246, 236), width=1)
            d.text((cx, by(v) - 11), f"{v:.1f}", font=font("mono", 8), fill=(214, 208, 196), anchor="ma")
            d.text((cx, y_bot + 4), tinfo.get(s["id"], {"name": s["id"]})["name"][0], font=font("reg", 8), fill=FAINT, anchor="ma")
        # 季节分隔
        for i in range(1, nseg):
            if terms[i]["season"] != terms[i - 1]["season"]:
                x = BX0 + 34 + int(i * step)
                d.line([(x, y_top - 4), (x, y_bot)], fill=(120, 126, 132, 140), width=1)
        # 目标带文字
        d.text((BX1 - 10, by(TARGET_RMS_HI) + 2), "-17", font=font("mono", 8), fill=(160, 140, 96), anchor="ra")
        d.text((BX1 - 10, by(TARGET_RMS_LO) - 10), "-23", font=font("mono", 8), fill=(160, 140, 96), anchor="ra")

    # ---------- 4b) 每候频段构成（100% 堆叠）----------
    y0, y1 = BANDS
    d.rectangle([EX0, y0, EX1, y1], fill=PANEL, outline=PANEL_EDGE)
    d.text((EX0 + 8, y0 + 5), "SPECTRAL BALANCE", font=font("monob", 10), fill=GOLD)
    d.text((EX0 + 8 + int(d.textlength("SPECTRAL BALANCE", font=font("monob", 10))) + 8, y0 + 6), "每候频段能量构成（%）", font=font("reg", 10), fill=DIM)
    if terms:
        y_top, y_bot = y0 + 30, y1 - 18
        avail = (EX1 - 8) - (EX0 + 34)
        step = avail / len(terms)
        bw = max(6, int(step * 0.66))
        for i, s in enumerate(terms):
            cx = EX0 + 34 + int((i + 0.5) * step)
            pct = s["bandsPct"]
            acc = 0.0
            for bi, p in enumerate(pct):
                a = y_bot - int(round(acc / 100.0 * (y_bot - y_top)))
                acc += p
                b = y_bot - int(round(acc / 100.0 * (y_bot - y_top)))
                if b < a:
                    col = BAND_COLORS[bi]
                    d.rectangle([cx - bw // 2, b, cx + bw // 2, a], fill=col)
            d.text((cx, y_bot + 4), tinfo.get(s["id"], {"name": s["id"]})["name"][0], font=font("reg", 8), fill=FAINT, anchor="ma")
        for i in range(1, len(terms)):
            if terms[i]["season"] != terms[i - 1]["season"]:
                x = EX0 + 34 + int(i * step)
                d.line([(x, y_top - 4), (x, y_bot)], fill=(120, 126, 132, 140), width=1)
        # 图例（两行）
        lx = EX0 + 34
        for bi, (name, _f0, _f1) in enumerate(BAND_DEFS):
            col = BAND_COLORS[bi]
            d.rectangle([lx, y1 + 6, lx + 9, y1 + 14], fill=col)
            d.text((lx + 13, y1 + 4), name, font=font("mono", 8), fill=DIM)
            lx += int(d.textlength(name, font=font("mono", 8))) + 28
            if lx > EX1 - 110:
                break

    # ---------- 页脚：指标 + checks ----------
    fy = 1086
    d.line([(X0, fy - 8), (X1, fy - 8)], fill=(42, 47, 53), width=1)
    st = m["stereo"]
    line1 = (f"peak {m['peakDb']:+.2f} dBFS @ {m['peakTime']:.1f}s   ·   RMS {m['rmsDb']:+.2f} dBFS   ·   LUFS {m['lufs']:+.1f}   ·   crest {m['crestDb']:.1f} dB   ·   "
             f"clip {m['clip']} / near {m['nearClip']}   ·   DC L {m['dcL']:+.5f} R {m['dcR']:+.5f}   ·   stereo corr {st['corr']:.2f} / side-mid {st['sideMidDb']:+.1f} dB / bal {st['balanceDb']:+.2f} dB")
    d.text((X0, fy), line1, font=font("mono", 10), fill=(222, 216, 204))
    line2 = (f"spectral centroid {m['spectralCentroidHz']:.0f} Hz   ·   flatness {m['spectralFlatness']:.3f}   ·   onsets {m['onsets']['count']} ({m['onsets']['perSecond']:.2f}/s)   ·   "
             f"quiet<{QUIET_THRESHOLD_DB:.0f}dB longest {m['quiet']['longestSeconds']:.2f}s   ·   abrupt |Δ|>3dB max {m['abrupt']['max']:.1f} dB")
    d.text((X0, fy + 20), line2, font=font("mono", 10), fill=(200, 194, 182))

    # checks 行（带颜色）
    cx = X0
    cy = fy + 46
    fchk = font("mono", 9)
    for c in m["checks"]:
        txt = ("PASS " if c["ok"] else "FAIL ") + c["name"]
        col = GREEN if c["ok"] else RED
        wlen = int(d.textlength(txt, font=fchk))
        if cx + wlen > X1 - 10:
            cx = X0
            cy += 16
        d.rectangle([cx, cy + 1, cx + 4, cy + 9], fill=col)
        d.text((cx + 8, cy), txt, font=fchk, fill=col)
        cx += wlen + 24
    # 图例：季节
    lx = X0
    ly = cy + 22
    for name, key in (("春 spring", "spring"), ("夏 summer", "summer"), ("秋 autumn", "autumn"), ("冬 winter", "winter")):
        col = SEASON_COLOR[key]
        d.rectangle([lx, ly + 1, lx + 9, ly + 9], fill=col)
        d.text((lx + 13, ly - 1), name, font=font("reg", 9), fill=DIM)
        lx += 92
    d.text((X1, ly), "design target: RMS -20±3 dBFS · peak < -3 dBFS · boundary jump ≤ 6 dB · no quiet > 8 s", font=font("mono", 9), fill=FAINT, anchor="ra")

    img.save(out_path)
    return out_path


# ---------------------------------------------------------------------------
# 7. CLI
# ---------------------------------------------------------------------------
def find_meta(meta_path, wav_path, label):
    if meta_path and os.path.exists(meta_path):
        raw = json.load(open(meta_path, encoding="utf-8"))
    else:
        cand = os.path.join(AUDIO_DIR, "render-meta.json")
        if not os.path.exists(cand):
            return None
        raw = json.load(open(cand, encoding="utf-8"))
    jobs = raw.get("jobs") if isinstance(raw, dict) else None
    if jobs:
        base = os.path.basename(wav_path)
        for j in jobs:
            if j.get("file") == base:
                return j
        if label:
            for j in jobs:
                if j.get("key") == label or j.get("file") == label:
                    return j
        return None
    return raw if isinstance(raw, dict) else None


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    ap = argparse.ArgumentParser(description="山岁 · 音频分析（listen-proxy）")
    ap.add_argument("--wav", default=os.path.join(AUDIO_DIR, "sanshui-demo.wav"))
    ap.add_argument("--meta", default=None, help="render-meta.json / samples-meta.json（默认自动找 previews/audio/render-meta.json 中匹配条目）")
    ap.add_argument("--out", default=None, help="PNG 输出路径（默认 previews/audio/analysis.png；非 demo 时自动加 -<label>）")
    ap.add_argument("--json", default=None, help="指标 JSON 输出路径")
    ap.add_argument("--label", default=None)
    ap.add_argument("--no-plot", action="store_true")
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args()

    if not os.path.exists(args.wav):
        print(f"WAV not found: {args.wav}", file=sys.stderr)
        return 2
    label = args.label or os.path.splitext(os.path.basename(args.wav))[0]
    meta = find_meta(args.meta, args.wav, label)
    m, feats = analyze(args.wav, meta, label, verbose=not args.quiet)
    is_demo = os.path.basename(args.wav) == "sanshui-demo.wav"
    out_png = args.out or os.path.join(AUDIO_DIR, "analysis.png" if is_demo else f"analysis-{label}.png")
    out_json = args.json or os.path.join(AUDIO_DIR, "analysis.json" if is_demo else f"analysis-{label}.json")
    m["metaUsed"] = bool(meta)
    if not args.no_plot:
        make_plot(m, feats, out_png, label=label)
        print(f"plot → {out_png}")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(m, f, ensure_ascii=False, indent=2)
    print(f"json → {out_json}")
    return 0 if m["allOk"] else 1


if __name__ == "__main__":
    sys.exit(main())
