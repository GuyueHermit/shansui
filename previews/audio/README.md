# 山岁 · SHANSUI — 声音 / Audio

零采样、纯合成的 Web Audio 音景：`src/audio.js` 一个文件、零依赖、不读任何音频素材。
本目录是它的**离线渲染样例、听感代理分析图与自检记录**（实时路径本身在 `src/audio.js` 里，
由 `src/main.js` 在用户点击「入山 / 听山」后调用）。

## 1. 文件清单

| 文件 | 说明 |
| --- | --- |
| `sanshui-demo.wav` | **主 demo**：24 候全曲 57.3 s（intro 1.5 + 24×2.2 + tail 3.0），48 kHz / 16-bit / stereo |
| `shansui-spring/summer/autumn/winter.wav` | 四季各 6 候，每季 24.6 s（intro 1.2 + 6×3.4 + tail 3.0），可单季循环试听 |
| `sanshui-highlights.wav` | 精选 12 候 50.1 s（立春 惊蛰 清明 立夏 芒种 夏至 大暑 立秋 白露 秋分 大雪 冬至；每候 3.8 s） |
| `sanshui-film84.wav` | 影片配乐参考渲染 84.6 s（24 候 × 3.2 s，intro 4.6，tail 3.2）——与 `tools/film-audio.mjs` 默认参数完全一致，供影片管线对照 |
| `analysis.png` | 主 demo 的听感代理图：波形 / 短时 RMS / 频谱图 / 逐候 RMS / 逐候频段占比 / 自检清单 |
| `analysis-<label>.png` / `.json` | 其余 6 条 WAV 的同款分析图与量化指标（`analysis.json` 对应 demo；`analysis-film.*` 对应 film84） |
| `render-meta.json` | 每条 WAV 的渲染参数、时长、peak/RMS、clip、渲染耗时（与 `analysis-*.json` 的 `metaUsed` 对应） |
| `livecheck.json` / `livecheck.log` | 实时路径无头 Chrome 自检：**32/32 PASS**（真实点击入山、切候、点水/树/别处、静音、切后台、停止/重启、连续切候、销毁、销毁后重建） |
| `lab.html` + `lab.js` | 交互实验台（`tools/audio-lab.src.js` 打包而成）：可手点入山/切候/tap/静音/离线渲染 demo |
| `README.md` | 本文件 |

> 校准用的分层独奏 WAV（`stems/`）不随仓库保留——`tools/audio-stems.mjs` 可随时重生成。
> 探针与调试脚本（`audio-debug.tmp.mjs`、`audio-probe.tmp.mjs`、`probe-*.wav`）已清理。

## 2. 实测电平（全部 10/10 项自检 PASS）

| WAV | 时长 | peak | RMS | LUFS | 边界 0.5 s 最大跳变 | 逐候 RMS 展宽 | 立体声 corr / side-mid | clip |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **sanshui-demo** | 57.3 s | **−5.00 dBFS** @27.07 s | **−20.41 dBFS** | −17.79 | **3.80 dB** @立夏 | 3.53 dB（−24.1…−20.5） | 0.38 / −3.44 dB | 0 |
| spring | 24.6 s | −5.51 | −21.25 | −18.27 | 4.25 dB @惊蛰 | 2.87 dB | 0.38 / −3.50 dB | 0 |
| summer | 24.6 s | −4.42 | −21.25 | −18.28 | 1.10 dB | 2.99 dB | 0.35 / −3.15 dB | 0 |
| autumn | 24.6 s | −6.33 | −21.54 | −18.50 | 1.35 dB | 0.76 dB | 0.43 / −3.99 dB | 0 |
| winter | 24.6 s | −5.20 | −21.40 | −18.58 | 5.18 dB @大雪（1.0 s 窗 5.45） | 1.28 dB | 0.44 / −4.08 dB | 0 |
| highlights | 50.1 s | −5.06 | −21.25 | −18.56 | 4.65 dB @大雪（1.0 s 窗 5.76） | 3.30 dB | 0.39 / −3.54 dB | 0 |
| film84（影片参数） | 84.6 s | −4.19 @42.65 s | −21.00 | −18.30 | 4.63 dB @大雪 | 5.58 dB（−25.4 立春 … −19.8 大暑） | 0.40 / −3.66 dB | 0 |

其他：DC ≈ 0（<1e-5）；无削波/near-clip；最安静 1 s 为 −39.6 dBFS（demo 尾部淡出），
−45 dBFS 以下最长 0.55 s（片头淡入 0.12–0.40 s、片尾 56.88–57.43 s），**无 >8 s 静默**；
最大 1 s 短时 RMS −19.56 dBFS（demo @8.25 s，惊蛰雷）；频谱质心约 630 Hz、平坦度 0.11（暖、暗、不刺）；
能量分布（demo，真实能量）：sub 3.5% / low 24.7% / low-mid 29.6% / mid 29.4% / upper-mid 8.2% / presence 3.4% / air 1.2%；
起音密度约 3.7 次/秒（demo），四季 2.7–3.2 次/秒；stereo 平衡 |Δ|<0.6 dB。

> 校准来由：最初 demo 过响（RMS −10.5，峰值 −0.5）。逐层独奏（`tools/audio-stems.mjs` + `rawMix`）量出各层 raw 电平后，
> 重定 `PAD_GAIN / AMB_GAIN / LEVELS / 压缩器 / 混响发送`，再加 −0.70 dB 总修剪（`MASTER_TRIM`）。
> 换候钟干声增益由 0.58 降到 0.40（开场 0.50）：原先在「冬·大雪」「精选·大雪」这类“前候尾段低谷 + 换候钟”的边界上
> 0.5 s 窗跳变达 +6.2 dB；降钟 + 略收大雪环境权重（snow .82→.74 / fire .36→.32 / wind .46→.44）后降到 +4.7–5.2 dB，
> 钟仍比铺底高约 3–4 dB，清晰可闻而不抢。

## 3. 声音设计（可摘入主 README 的“亮点 / 彩蛋 / 推荐音量”）

**一句话**：一座山在 24 个节气里呼吸——低暖的持续音是山体，稀疏的琴/磬/木鱼是“说话的人”，风、雨、雪、虫、水、鸟、炉火、远雷是天气。

**编曲规则**
- 24 候各有自己的 **五声调式 + 根音 + 亮度 + 琴/磬/鼓/木鱼密度 + 8 路环境权重**（参数表在 `src/audio.js` 顶部 `PROFILES`）：
  - 春（D/G 宫、E 徵、D 羽）：清润初醒——鸟、水、细雨；
  - 夏（G/A 宫、D 羽）：长昼虫鸣、时雨、雷——蝉、蟋蟀、雷；
  - 秋（E/D/G 商、A/E 羽）：商音高远、木叶——风、水、落叶木鱼渐密；
  - 冬（A/G/D/E 羽）：羽音低回——炉火、雪寂。
- **声音全部由数学函数生成**：琴 = Karplus-Strong 物理拨弦（分数延迟 + 阻尼平均滤波 + 慢速“吟”揉弦 + 琴体低通）；磬/钟 = 非谐分音加法合成（1 : 2 : 2.76 : 4.07 : 5.40 + 低八度 hum + 微拍频，长衰减）；框鼓、木鱼、水滴、鸟、蟋蟀/蝉、柴火噼啪、远雷均为程序化 buffer/振荡器；风/雨/雪/水/虫/火底噪 = 无缝循环粉/棕/白噪声 + 带通/低通 + 慢 LFO 扫频。
- **混响**：ConvolverNode + 程序化生成的立体声指数衰减噪声 IR（t60 ≈ 2.7 s、3.2 s 长、左右去相关、含早反射，`normalize=false`）；pad/琴/磬/木鱼/雷各有不同发送量。
- **主链**：30 Hz 高通 → 温和压缩（−12 dBFS / knee 12 / 2.5:1）→ 补偿增益 → 软限幅 → 主淡入淡出/静音 → 输出；RMS ≈ −20 dBFS、峰值 < −3 dBFS 的目标在整条链上校准。
- **稀疏**：事件密度低（琴 0.28–0.48 音/秒、磬 0.10–0.19、鼓 0.05–0.13、木鱼 0.04–0.15；环境事件雨滴/鸟/虫/柴火 0.03–0.5 次/秒）；留白是设计的一部分。

**彩蛋（按节气）**
- **惊蛰**：春雷（`thunder 0.55`）+ 框鼓加厚（drum 0.13）——“春雷惊百虫”。
- **大暑**：暴雨（`rain 0.82`，全年最重）+ 远雷（`thunder 0.72`）+ 蝉。
- **夏至 / 小暑 / 大暑**：蝉噪底（`cicada`）叠加蟋蟀；小暑虫声最密（`insects 0.86`）。
- **清明 / 雨水 / 谷雨**：雨声渐起；**白露**水声最丰（`water 0.60`）；**夏至/小满**水声亦重（0.56）。
- **春分**：鸟鸣最欢（`birds 0.52`）；立春/雨水/惊蛰/春分/谷雨/芒种有远处的**布谷两音**（`cuckoo`）。
- **立秋/处暑/寒露/霜降**：木鱼变成“落叶”——木鱼密度升到 0.12–0.15（全年最高）。
- **立冬/冬至**：炉火——冬至火最旺（`fire 0.58`）；**大雪**雪最重（`snow 0.74`），霜降已带一丝初雪（`snow 0.08`）。
- **换候钟**：每候换场时轻钟一记，音高取该候调式的 `root + 19`（高八度+五度）附近音；**开场钟**取 `root + 24`——所以 24 次换候的钟声跟着调式走，不是同一个音。
- **点水**：`tap('water')` 两声水珠（约 170 ms 内“大滴 + 小滴”），音高随机变化；**点树**：`tap('tree')` 叶响 + 木鱼 + 轻磬；**点别处**：`tap('other')` 一声闷木 tick。

**推荐音量**：整体按 −20 dBFS RMS / −17.8 LUFS 校准，属“安静但有存在感”的 ambient 电平。
网页里建议系统音量 40–60%、播放器/系统不额外增益；需要更“背景”时可整体降 3–6 dB（本 demo 峰值 −5 dBFS，留有余量，降 6 dB 仍不会削波）。
不适合当闹钟；适合戴耳机听细节（左右声道相关度仅 0.38，混响/环境/琴是立体声铺开的）。

## 4. 复现 / 重新生成

环境：Node 18+（`npm install` 装 `playwright-core`、`esbuild`）、Chrome（默认按 Windows 路径
`C:/Program Files/Google/Chrome/Application/chrome.exe` 查找；可用 `CHROME` 环境变量覆盖）、
Python 3 + numpy/Pillow（用于 `tools/audio-analyze.py`；可用 `PYTHON` 环境变量或直接替换下面的 `$py`）。

```powershell
cd shansui
# 0) 语法检查
node --check src/audio.js
# 1) 重新打包实验台（src/audio.js 改动后必须做，否则 lab 仍是旧代码）
npx esbuild tools/audio-lab.src.js --bundle --format=iife --outfile=previews/audio/lab.js
# 2) 离线渲染（全量：demo + 四季 + highlights + film84；--only=demo,winter 可只渲部分，meta 会合并保留）
node tools/audio-render.mjs
# 3) 听感代理分析（逐条出图 + json + 10 项自检；退出码 = FAIL 数）
$py = 'python'   # 或你的 Python 解释器路径；需 numpy + Pillow
& $py tools/audio-analyze.py --wav previews/audio/sanshui-demo.wav --label demo --json previews/audio/analysis.json --out previews/audio/analysis.png
# 其余季节：--wav previews/audio/shansui-spring.wav --label spring --json previews/audio/analysis-spring.json --out previews/audio/analysis-spring.png
# 4) 实时路径自检（无头 Chrome，32 项）
node tools/audio-livecheck.mjs
# 5) 可选：分层独奏（校准用；会把 stem WAV 写到 previews/audio/stems/）
node tools/audio-stems.mjs
```

`node tools/shot.mjs` 可给 `previews/audio/lab.html` 截图（实验台 UI）；`audio-render.mjs` / `audio-livecheck.mjs`
默认用 `--autoplay-policy=no-user-gesture-required` 启动无头 Chrome（livecheck 的 Phase B 另开默认策略的浏览器验证无手势路径）。

> 仓库瘦身说明：`sanshui-film84.wav`（15.5 MB，成片配乐参考）与 `previews/film/film-audio.wav`（15.5 MB）未入库，
> 可分别用 `node tools/audio-render.mjs` 与 `node tools/film-audio.mjs` 重新生成；`sanshui-demo.wav`、四季、
> highlights 与全部分析图/自检记录均已入库。

## 5. 实时 API（`src/audio.js` 导出）

```js
import { createSoundscape } from './audio.js';
const audio = createSoundscape();
await audio.start();                         // 用户手势里调用；resume + 淡入 + 开场钟/首琴
audio.setTerm(termOrId, { instant: false });// 传 TERM 对象或 id 都可；约 2.4 s 交叉淡化 + 轻钟；instant=true 0.08 s 无钟
audio.tap('water' | 'tree' | 'other');       // 点景反馈；未启动/静音/后台时安全忽略
audio.setMuted(true); audio.isMuted();       // 平滑淡出/淡入（约 0.3/0.45 s）
await audio.stop();                          // 淡出（0.55 s）后挂起 AudioContext
audio.dispose();                             // 停调度/清定时器/断连/关闭 ctx；之后 start() 以可捕获的 Error 拒绝
const wav = await audio.renderTimeline(ids, { secondsPerTerm: 2.2, intro: 1.5, tail: 3.0, sampleRate: 48000 });
```

- `start()` 前调用 `setTerm`/`tap` 安全：`setTerm` 只记住目标候（start 时直接以该候开场），`tap` 无 ctx 直接返回。
- `start()` 返回 Promise；失败（无 AudioContext / resume 被拒 / 已 dispose）时 reject 一个可读 Error（`[audio] soundscape disposed` 等），**调用方需 `try/catch` 或 `.catch()`**（`main.js` 已这样处理）。
- 页面隐藏（`visibilitychange`）：停止调度、主淡出、约 0.44 s 后挂起 AudioContext；恢复可见：resume + 重新应用当前候 + 恢复调度与淡入。
- 调度：150 ms 定时器 + 0.9 s 预排（lookahead）；环境事件、琴/磬/鼓/木鱼/雷同走预排；`dispose`/`stop`/后台都会清定时器，无泄漏（livecheck 验证 `timers.tick=false`）。
- `getState()` 调试口：`{started, running, muted, hidden, disposed, term, ctxState, currentTime, events, lastError, cacheSize, timers:{tick,suspend}}`。
- 离线 `renderTimeline` 与实时共用同一套合成/混音/调度代码（`OfflineAudioContext` + 同一 `buildGraph`），所以 WAV 即实时听感的忠实预演；调式/事件/噪声均由 `hashStr(id)` 定种，**可复现**（同一 Chrome 重渲两次，peak/RMS/时长等指标完全一致）。

## 6. 已知限制 / 说明

- **只能“看”不能“听”**：无人耳试听，所有结论来自量化指标 + 波形/频谱图/逐层独奏分析；听感偏好在真实设备上仍需 lead/用户最终确认。
- **LUFS 用自实现的 BS.1770-4 近似**（K 加权 biquad + 400 ms 块/75% 重叠 + −70 LUFS 绝对门 + −10 LU 相对门；不含真峰值过采样）；与专业表可能有 ±0.2–0.5 LU 偏差，仅作相对参考（demo −17.8 LUFS 与 −20.4 dBFS RMS 的关系符合立体声节目 +2.3…2.6 dB 的常见差值）。
- **无头 Chrome 的 autoplay 策略**：livecheck Phase B 中无手势 `start()` 也会成功（headless 放行），所以“autoplay 被拒 → start() reject”的浏览器行为只能在真实浏览器里由 `main.js` 的 catch 兜底；代码路径本身已覆盖（dispose 后 start 拒绝等）。
- **实时 CPU**：常驻节点数量固定（pad 振荡器与 LFO、10 路环境噪声源与 LFO、卷积混响），事件节点短命且到期断开；150 ms 定时器单次只排 ≤0.9 s 内的事件。无头自检只验证了行为（无报错、定时器清干净），**未在真实设备上量实时 CPU/听感**；极低端设备可考虑调低 `REVERB_SEND` 或减少环境分量（未做自动降级）。
- **多标签/多实例**：同一页面只应保留一个 `createSoundscape()` 实例（`main.js` 已如此）；同时开两个标签会各自出声。
- **无头渲染速度**：demo 57 s 离线渲染约 7–8 s（离线上下文比实时快约 7×）；Chrome 版本变化可能改变压缩器/卷积细节，数值可能小幅漂移，重跑 `audio-render` + `audio-analyze` 即可。
- **Safari/Firefox** 未测：只用标准节点（`ConvolverNode`、`DynamicsCompressorNode`、`AudioBufferSourceNode`、`setTargetAtTime` 等），`OfflineAudioContext` 的 `startRendering()` Promise 形式在旧 Safari 上可能不可用（实时路径不受影响；`renderTimeline` 仅用于离线导出）。
- `analysis.png` 的“边界”按 0.5 s 窗定义；`1.0 s` 窗数值同时给出（winter 5.45 / highlights 5.76 dB，均 <6）。`highlights` 的大雪边界 1.0 s 窗 5.76 dB 是最大的一项，若后续想更保守可再把换候钟降 0.5–1 dB。
