# 山岁 · SHANSUI — 项目简报 / Team Brief

> 同一座山，二十四次。 / One mountain, twenty-four times.

## 1. 作品概念

一件**完全由代码实时生成**的交互山水：一座叫「栖云山」的山，山腰有「忘归亭」、一株老树、一叶小舟、一湖静水。
我们用 24 个中国节气（立春 → 大寒）做 24 帧——同一座山，同一座亭，同一棵树，同一叶舟，只是光线、天气、花叶与声音不同。
用户打开页面，先看到「今日」对应的节气（2026-12-14 → 大雪）；拖转「年轮」、滚轮或方向键，可以在山中走完一年；点「游山」自动播放；点水面起涟漪，点山亭摇落一树花/雪；可以把当前一帧存成「山岁帖」明信片。

**核心卖点（也是验收标准）**：
- **零素材**：没有一张图片、没有一段音频采样、没有第三方运行时库。山、雪、雨、花、鸟、灯、舟、字、琴声全部由 Canvas 2D / Web Audio 实时生成。
- **美**：要有展览级/电影静帧级的东方美学，不是 demo，不是模板。留白、墨色、颗粒、光、字、呼吸感。
- **活**：不是静态海报。水在动、雾在流、雪在落、灯在闪、舟在晃、鸟在飞、琴声在响；对鼠标/触摸/键盘有回应。
- **完整**：开场、24 帧、转场、音景、年轮交互、存帧、关于、移动端可用、无控制台错误、性能 50fps+。

## 2. 视觉方向

- 风格：**当代东方水墨 / 青绿山水 × 现代编辑设计 × 电影感**。参考气质：南宋小品山水的留白、金陵 / 石涛的墨色、现代博物馆展览海报、动画电影静帧。不要 clip-art、不要赛博霓虹、不要卡通扁平、不要 AI 味的堆砌光效。
- 色彩：低饱和、克制、有空气感；每帧一个主色 + 一个暖色点（灯笼/落日/印章）。夜与雪要冷得干净，春与夏要润，秋要暖而不燥。
- 材质：纸纹颗粒、墨色洇染边缘、雾的柔、水的碎光、金/朱砂的小面积点睛。
- 构图（16:9 基准；1440×900 / 1920×1080 为主）：
  - 左侧 0–30%：**文字安全区**。品牌、竖排大字节气名、日期、山记（左下）、控制条（左下）。可放置远景、水、雾，但不要高对比复杂细节；顶部 0–25% 可进一枝前景花枝（从左上/上缘伸出，x≈0.12–0.38，y≈0–0.24，作为画框）。
  - 右侧 80–100%：**文字安全区**。右上竖排诗（x≈0.875–0.94，y≈0.08–0.42）；右中三候（x≈0.80–0.94，y≈0.48–0.60）；右下年轮（x≈0.80–0.94，y≈0.65–0.93）。保持天空/远水/薄雾，不要放大体量物体。
  - 中央 30–80%：**画面主体**。主峰约在 x=0.50–0.70、y=0.20–0.55；湖面地平线约 y=0.58–0.62；湖心小岛/忘归亭/老树约 x=0.60–0.77、y=0.52–0.82；小舟约 x=0.33–0.42、y=0.76–0.84（可缓慢漂移）；倒影在 y>0.80 的水里。
  - 画面必须全幅铺满，不能有生硬矩形边界。文字区上方可留薄雾/暗角保证可读性。
- 一山一亭一树一舟一湖必须是**同一组**：24 帧里位置/形状稳定，只变季节、光线、天气、植被、水面与细节。
- 24 帧必须有可辨识的差异，不能只是换滤镜：季节色盘、时辰（晨/昼/暮/夜/雨/雪）、天气粒子、树枝花叶、水面状态、灯火、鸟、月亮/太阳都要参与叙事。建议给每帧 1 个「记忆点」：立春初梅、雨水细柳、惊蛰夜雷与桃、春分双燕、清明梨雨、谷雨新绿、立夏浓荫、小满湖月、芒种时雨、夏至长昼、小暑萤火荷风、大暑暴雨、立秋一叶、处暑晚风、白露月露、秋分平分秋色、寒露红枫菊、霜降霜枝、立冬炉火、小雪描边、大雪孤灯、冬至最长夜、小寒鹊、大寒旧雪新雪。
- 文字安全区不是硬边界：场景可以在其下继续，但对比度要低，保证墨色/纸色文字可读。

## 3. 版式与界面（由 lead 实现，场景按此留白）

- 字体：`Ma Shan Zheng`（标题/节气大字，OFL，子集内嵌）；`Noto Serif SC`（正文/诗/UI，OFL，子集内嵌）。系统回退 `STXingkai` / `Noto Serif SC` / `Songti SC`。
- 纸色 `#f3eee2`，墨色 `#1a2320`，朱砂 `#b23a2a`，金 `#c9a25e`。每帧根据场景明暗切换 paper/ink 文本，用 `getSceneMeta(id).bg` 判断（`'light'` 场景用墨字，`'dark'` 场景用纸字），accent 用于大节气名/印章/年轮指针。
- 左侧：顶部品牌（印章 + 山岁 + SHANSUI + 栖云山·忘归亭）；竖排大字节气名；日期区间 + 英文名；左下「山记」两行；底部控制条（上一候 / 下一候 / 游山 / 存帧 / 听山 / 关于）。
- 右侧：竖排诗 + 作者；三候；年轮（拖动/点击/滚轮/←→ 切换，显示今日小红点、当前节气、四季）。
- 开场：全屏序幕（山岁、tagline、入山）；`?skipintro=1` 可跳过；`?term=daxue` 深链；`?autoplay=1` 自动游山；`?capture=1` 用于录制（禁用随机性、固定种子、无 intro）。**这些深链要配合实现**，方便 QA/录屏/分享。
- 音景：进入后默认开声（首次点击「入山」即可启动 AudioContext）；可静音；随节气变换调式/环境声（风、雨、雪、虫、水、鸟）和稀疏的琴/磬音；切换节气有轻钟声；点水/点树有回应。音色要克制、留白、不吵、不廉价；峰值不削波。

## 4. 技术约定

- 运行时**零外部依赖**：最终 `dist/index.html` 是单个自包含 HTML（内嵌 CSS/JS/字体子集）；双击即可打开（file://）。**不要运行时 fetch**、不要 CDN、不要外部图片/音频/字体。开发期 npm 仅用于 esbuild / playwright-core 测试。
- 除字体子集外，所有视觉/声音资源必须程序化生成。
- 模块结构（ES modules，esbuild 打包）：
  - `src/terms.js` — 24 节气内容（content-curator 负责）
  - `src/scene.js` — 程序化山水引擎（scene-artist 负责）
  - `src/audio.js` — Web Audio 音景（audio-composer 负责）
  - `src/main.js`, `src/styles.css`, `src/index.html`, `src/poster.js`, `build.mjs` — 界面、交互、存帧、构建（lead 负责）
  - `tools/` 下各自加自己的检查脚本；`previews/` 下放各自预览图（不放进最终 dist）。
- 不要修改别人 scope 里的文件；如需接口变更，先 message lead。
- 每个模块必须能独立测试；不依赖 DOM 中不存在的元素（场景只依赖传入 canvas；音频不依赖 DOM）。
- 代码质量：清晰、可复现（固定种子/确定性）、无控制台错误/警告、处理 resize/DPR、空闲时降低开销、`prefers-reduced-motion` 友好、页面隐藏时暂停/降频。
- 浏览器：Chrome 158 / Edge；桌面 1440×900、1920×1080 为主；移动端 390×844 尽力可用（canvas 自适应；文字布局有 responsive 方案）。

## 5. 文件与写入范围（write scopes）

| 任务 | 负责人 | 写入范围 |
|---|---|---|
| scene | scene-artist | `src/scene.js`, `src/art.js`（可选）, `tools/scene-*`, `previews/scene/**` |
| audio | audio-composer | `src/audio.js`, `tools/audio-*`, `previews/audio/**`, `assets/audio/**` |
| content | content-curator | `src/terms.js`, `docs/content-notes.md` |
| app-shell | lead | `src/index.html`, `src/styles.css`, `src/main.js`, `src/poster.js`, `build.mjs`, `tools/shot.mjs`, `tools/build-fonts.py`, `assets/fonts/**`, `README.md`, `screenshots/**` |
| qa | qa-reviewer（稍后） | `tools/qa-*`, `docs/QA.md`, `screenshots/qa/**`（不改 src；问题回报 lead/owner） |

## 6. 接口契约

### 6.1 `src/terms.js`（content-curator）

```js
export const TERMS = [
  {
    id: 'lichun',                 // 稳定 id：lichun, yushui, jingzhe, chunfen, qingming, guyu,
                                  // lixia, xiaoman, mangzhong, xiazhi, xiaoshu, dashu,
                                  // liqiu, chushu, bailu, qiufen, hanlu, shuangjiang,
                                  // lidong, xiaoxue, daxue, dongzhi, xiaohan, dahan
    name: '立春', pinyin: 'Lì Chūn', en: 'Beginning of Spring',
    season: 'spring',             // spring | summer | autumn | winter
    start: [2, 4],                // 该节气起始日（月, 日，2026 年；用于“今日节气”和日期区间）
    end: [2, 18],                 // 下一节气起始日（约）
    dateLabel: '02.04 — 02.18',
    poem: {
      lines: ['律回岁晚冰霜少', '春到人间草木知'],
      author: '张栻', dynasty: '宋', title: '立春偶成'
    },
    pentads: ['东风解冻', '蛰虫始振', '鱼陟负冰'],   // 三候，各 4–6 字
    note: '冰还在，水已经醒了。亭前那株老梅，先于山色开了一朵。', // 山记，1–2 句，现代中文，克制、有画面
  },
  // ... 24 项，立春→大寒顺序
];

export const SEASONS = {
  spring: { name: '春', verb: '生', en: 'SPRING' },
  summer: { name: '夏', verb: '长', en: 'SUMMER' },
  autumn: { name: '秋', verb: '收', en: 'AUTUMN' },
  winter: { name: '冬', verb: '藏', en: 'WINTER' },
};

export function getTodayTerm(date = new Date()) { /* 返回 TERMS 中当前节气对象 */ }
```

### 6.2 `src/scene.js`（scene-artist）

```js
export function createLandscape(canvas, opts = {}) {
  // canvas 由 main 提供并铺满视口；模块内部处理 DPR、resize、动画循环。
  return {
    setTerm(id, { instant = false, direction = 1 } = {}), // 切换并交叉淡化；支持快速连续调用（取最新）
    tap(x, y),            // 传入 CSS 像素坐标（相对 canvas 左上角）。命中水面→涟漪；命中树/亭→摇落花雪；返回 'water'|'tree'|'other'
    ripple(x, y),         // 手动触发涟漪（CSS px）
    start(), stop(),      // 开始/停止动画循环（main 在 intro/隐藏时可控制）
    resize(),             // 通常自动；可手动触发
    getCurrentTerm(),     // 返回当前 id
    destroy(),
  };
}
export function getSceneMeta(id) { /* 返回 { bg: 'light' | 'dark', accent: '#rrggbb' } */ }
export function renderStill(ctx, W, H, id, opts = {}); // 离屏绘制静态成图（含确定性天气粒子/花叶等），供 poster 导出；ctx 尺寸 W×H
```

- 场景必须按 6.2 的构图安全区组织；`renderStill` 在任意 W/H 下按同一构图比例绘制（poster 可能 1600×1000 或 1600×900）。
- `tap` 判定：水面区域（湖面）→ 涟漪；树/亭附近（约 x 0.58–0.78、y 0.50–0.78 的归一化区域）→ 花雪簌簌并返回 `'tree'`；其他返回 `'other'` 并可给一个轻涟漪或不动。
- 支持 `prefers-reduced-motion`（减少粒子/停止自动动效）与 `opts.capture`（固定种子、确定性帧，供录屏）。
- 初次 `start()` 后应尽快出画（首帧可先画一个完整静态底，再逐层加动效）。

### 6.3 `src/audio.js`（audio-composer）

```js
export function createSoundscape() {
  return {
    async start(),                 // 创建/恢复 AudioContext，淡入；需在用户手势后调用
    async stop(),                  // 淡出并挂起（保留实例）
    async setTerm(term, { instant = false } = {}), // term 为 TERMS 中对象；切调式/环境声/轻钟声
    async tap(kind),               // 'water' | 'tree' | 'other' → 轻回应
    setMuted(bool), isMuted(),
    dispose(),
    // 可选但很有价值：离线渲染一段音轨（用于演示视频 / 音频试听）
    async renderTimeline(termIds, { secondsPerTerm = 2.5, intro = 1.5, tail = 3, sampleRate = 48000 } = {}) // → ArrayBuffer(WAV)
  };
}
```

- 无采样、无外部文件；全部 Web Audio 合成。建议：低频 pad/弦乐氛围 + 季节调式（五声）+ 稀疏拨弦/磬/木鱼 + 风/雨/雪/虫/水环境噪声 + 轻混响（生成 impulse）。不要刺耳、不要循环感明显的 loop、不要大音量。
- 主输出加 compressor/limiter；目标整体 RMS ≈ -20 dBFS，峰值 < -3 dBFS；静音/切换要平滑无爆音。
- 隐藏页面/stop 时降噪或暂停；`dispose` 释放节点。
- `renderTimeline` 如实现：用 OfflineAudioContext 渲染并编码 WAV；可以独立产出 45–60 秒“游山”音轨给 lead 做视频。做不了也可先保证实时引擎。

### 6.4 交互/状态（lead）

- `main.js` 负责：状态 `{index, playing, muted, intro}`、URL 深链、年轮/按钮/键盘/滚轮、文字更新（节气名/日期/诗/三候/山记/季节/今日）、氛围色、主题 `data-tone`、调用 `scene.setTerm` / `audio.setTerm`、`scene.tap` → `audio.tap`、存帧、关于、开场。
- 场景不直接操作 DOM；音频不操作 DOM；terms 为纯数据。

## 7. 验收 / QA

- `node build.mjs` → `dist/index.html` 单文件；`file://` 打开可用；浏览器控制台无错误。
- 1440×900、1920×1080、390×844 截图检查：文字不重叠、不被裁切、可读；场景在安全区留白合理。
- 24 帧逐一截图检查（可自动生成 contact sheet）。
- 交互：拖动/点击年轮、←→、滚轮、游山、听山、点水、点树、存帧、关于、Escape、深链 `?term=` / `?skipintro=1` / `?autoplay=1`。
- 性能：主线程动画无明显卡顿；尽力测 60fps。
- 内容：诗、作者、三候、日期准确；无错别字；无英文拼写错误。
- 素材审计：`dist/index.html` 无外部请求（除内嵌 data URI）；无第三方 JS。

## 8. 协作

- 共享任务板：`team_task_list` → 领取自己的任务（`team_task_update` claim）→ 完成后 `complete`。
- 有接口/设计问题：`send_message` 给 lead；有阶段性成果（尤其 scene 第一张截图、audio 可运行）尽快告知，方便 lead 集成与反馈。
- 不要花时间在无关的完美主义上；先出能看/能跑的第一版，再迭代。**场景美术是最大风险，优先级最高：先出 1 张 1440×900 的「大雪」/「春分」预览，再铺 24 帧。**
- 完成后在 task 里写明：产出文件、如何预览、已知问题。好品味、克制、细节。开始吧。
