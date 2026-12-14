# 山岁 · SHANSUI

> 同一座山，二十四次。
> 一件由代码实时生成的交互山水 —— 二十四节气 × 程序化画境 × 五声音景。

**▶ 在线体验（点开即玩，无需安装）：[guyuehermit.github.io/shansui](https://guyuehermit.github.io/shansui/)**
**★ GitHub 仓库：[github.com/GuyueHermit/shansui](https://github.com/GuyueHermit/shansui)**

![山岁 SHANSUI — 同一座山，二十四次。](og-cover.png)

![山岁 · 大雪](screenshots/01-daxue.png)

2026 年 12 月 14 日，有人问：「听说你很强，你可以随便做个东西来证明自己的实力吗？」
于是有了这座山。

没有图片，没有采样，没有第三方运行库。一座山、一座亭、一株老树、一叶小舟，
在 Canvas 2D 里被重画二十四遍；每一遍的光、雪、花、雾、雨、雷、雁、灯与声音，
都由当下的节气实时生成。**二十四节气走过，山还是那座山，只是换了一回人间。**

在线打开 **[guyuehermit.github.io/shansui](https://guyuehermit.github.io/shansui/)** 即可体验（无需注册/安装；推荐桌面 Chrome / Edge，手机亦可；声音在点击「入山」后启动）。
也可以离线打开 [`dist/index.html`](dist/index.html)（单文件，约 1.37 MB，完全离线）。
短片：[`previews/film/shansui-film.mp4`](previews/film/shansui-film.mp4)（83.4 秒，1440×900 / 30 fps / H.264 + AAC，含离线合成配乐，25.8 MB）。
截图集：[`screenshots/`](screenshots/)（桌面 8 候 + 片头 + 山岁帖弹层 + 关于 + 移动端 + 24 景总览 + 影片分镜）。
二十四景总览：[`previews/scene/sheet/overview.png`](previews/scene/sheet/overview.png)。

---

## 1. 怎么玩

**推荐**：桌面 Chrome / Edge，1440×900 或更大；打开 [在线版](https://guyuehermit.github.io/shansui/)（或本地 `dist/index.html`），点击「入山」。
声音需要一次点击才会启动（浏览器策略），入山后即开始「听山」；右下角或按钮可静音。

| 操作 | 效果 |
| --- | --- |
| 点击「入山」/ `Enter` | 进入主景；开启程序化音景（今日：大雪） |
| 拖动右下「年轮」/ 点击圆环 | 在 24 个节气间自由穿梭 |
| `←` `→` / 滚轮 / 底部前后按钮 | 上一候 / 下一候 |
| `Home` / `End`、`T` | 回到立春 / 到大寒、回到今日（大雪） |
| `P` 或「游山」 | 自动巡游（每 7 秒一候）；再按暂停 |
| `M` 或「听山」 | 静音 / 取消静音 |
| 点击水面 | 涟漪，一圈圈荡开，附近灯影随之摇晃 |
| 点击老树 / 岛屿 | 花、叶、雪、萤火落下（随节气） |
| `S` 或「存帧」 | 把当前一候渲染成 1600×1000 的「山岁帖」明信片并下载 PNG |
| `?` / `H` 或「关于」 | 快捷键、日期与考据说明、作品说明 |
| URL `?term=chunfen&skipintro=1` | 深链直达某一候画面（`lichun` … `dahan`；只带 `?term=` 则停在以该候为默认画面的入山页） |
| URL `?capture=1` | 确定性首帧模式（供截图/海报/影片使用，无界面动画） |

移动端（390×844）亦已适配：布局重排、年轮触控、山岁帖自适应；24 候全部通过无重叠审计。

### 24 候不是 24 张换色图

同一组山形骨架（一峰、一岛、一亭、一树、一舟）与同一套构图约束下，每个节气都有独立的
**天色 / 山色 / 水色 / 雾量 / 雨雪 / 风 / 光照 / 植被状态 / 飞鸟 / 灯火 / 粒子 / 镜头微动**：

- **春**：立春（梅枝初绽、晨光）→ 雨水（薄雾细雨、新绿）→ 惊蛰（夜雷、花醒）→ 春分（晴空、燕归）→ 清明（烟雨、纸伞般的水汽）→ 谷雨（雨丝、繁花）
- **夏**：立夏（青绿、云影）→ 小满（月夜、麦气、萤火）→ 芒种（阴云、雨脚）→ 夏至（蓝天、荷灯）→ 小暑（橘色晚霞、流萤）→ 大暑（暴雨、闪电、灯火）
- **秋**：立秋（淡金、落叶）→ 处暑（粉紫暮色、归雁）→ 白露（清宵、月与露）→ 秋分（金辉、橙树）→ 寒露（红枫、菊）→ 霜降（霜白、红树、薄日）
- **冬**：立冬（寒夜、星、橘灯）→ 小雪（初雪、疏枝）→ 大雪（雪峰、孤舟、暖亭）→ 冬至（长夜、新月、炉火）→ 小寒（雪霁、喜鹊）→ 大寒（岁暮、冰湖、归舟）

雪、雨、雾、云、星、月、闪电、飞鸟、落叶、花瓣、萤火、炊烟、灯晕、倒影、冰纹、水波……
全部由 `src/scene.js` + `src/art.js` 以 Canvas 2D 程序化绘制；无贴图、无外部素材。
每候一个确定性种子（`20260000 + index*97`），所以「山岁帖」与 `?capture=1` 的首帧可复现。

---

## 2. 内容：二十四节气，不是装饰

每一候在界面上呈现：

- **节气名**（书法：马善政体）与中英译名、日期区间、岁序 `n / 24`；
- **一首与节气相配的古诗**（竖排，含作者与篇名）；
- **三候**（初候 / 二候 / 三候），依《月令七十二候集解》传世候文；
- **一段原创「山记」**（18–34 字，写这一刻山中的光、物、人）。

### 2.1 日期与诗

- 2026 年 24 组交节 `start/end` 以**紫金山天文台《二〇二六年日历资料》**为准，并与**香港天文台**、**日本国立天文台 2026 暦要項**交叉核对；24 组全部一致。
- 24 首诗逐一核对出处；对网络误托与归属不稳者做了替换（详见 [`docs/content-notes.md`](docs/content-notes.md)）：
  - 小满：欧阳修《归田四时乐春夏二首 · 其二》「麦穗初齐稚子娇，桑叶正肥蚕食饱」（非托名《小满》）
  - 立冬：仇远《立冬即事二首 · 其一》「细雨生寒未有霜，庭前木叶半青黄」（非托名李白《立冬》）
  - 处暑：苏泂《长江二首 · 其二》「处暑无三日，新凉直万金」
  - 其余 21 首保留并逐字核对；异文与归属依据均记于 `docs/content-notes.md`。
- 72 条三候用传世候文（2–8 字）；小暑取现代通行「蟋蟀居宇 / 鹰始鸷」，异文「居壁 / 始击」并存档。
- 24 条「山记」全部原创；保留了大雪那句「灯先亮起来，替山等一个人。」

`node previews/content/check.mjs` 只读校验：24 节气 / 72 三候 / 24 诗 / 24 山记 → **通过（0 错误，1 项预期警告）**。

### 2.2 声音：一座山的四时

`src/audio.js`（零依赖、零采样）在 Web Audio 里合成：

- **五声音阶**：每候一个调式、主音、亮度、事件密度（`pluck` 琴 / `chime` 磬 / `drum` 框鼓 / `wood` 木鱼·落叶）；
- **环境层**：风、雨、雪、虫、水、鸟、炉火、远雷；每候独立权重与滤波；
- **24 候连续音景**：换候时 pad / 环境交叉淡化并落一记轻钟；支持点击水/树/别处的即时泛音与回落；
- **离线渲染**：`renderTimeline(ids, {secondsPerTerm, intro, tail})` 用 `OfflineAudioContext` 生成与实时同一套图的 48 kHz / 16-bit / stereo WAV，供影片与试听。

可听素材在 [`previews/audio/`](previews/audio/)：`sanshui-demo.wav`（24 候 57.3 s）、四季各 24.6 s、精选 12 候 50.1 s，以及听感代理分析图 `analysis.png`。
实测（最终版）：demo **peak −5.00 dBFS / RMS −20.41 dBFS / LUFS −17.79 / clip 0**；实时路径无头自检 **32/32 PASS**（入山、切候、点水/树/别处、静音、切后台、停止/重启、连续切候、销毁、销毁后重建）。

---

## 3. 工程：为什么它能在一次会话里长成

### 3.1 单文件、零运行时依赖

`node build.mjs` 把 `src/index.html` + CSS + ES modules（`terms / scene / art / audio / main / poster`）打包成一个自包含 HTML：

```
out  dist/index.html  ~1.37 MB
fonts  内嵌 2 个 woff2 子集（马善政体 + 思源宋体，按全站用字 1099 字裁剪：~420 KB + ~419 KB）
urls   1 个字面 http(s) 字符串（古籍来源说明文字），0 个外部 src/href
```

双击 `file://` 即可运行；不 fetch、不 CDN、不经服务器。构建脚本用 esbuild（开发期依赖）内联 JS/CSS，字体以 base64 `@font-face` 嵌入。

### 3.2 场景引擎（约 4,300 行 Canvas 2D）

- `src/art.js`：噪声、渐变、山脊、雾带、水面、倒影、云、星月、雨雪、闪电、树/花/叶/竹/梅、亭、舟、鸟、灯、萤火、冰纹等程序化画法；
- `src/scene.js`：每候的 profile（天色/山色/水色/天气/植被/灯火/粒子权重）、前后景层次、视差、粒子系统、交互（tap / ripple / pointerMove）、`capture` 确定性帧、`renderStill` 离屏渲染、`getSceneMeta`；
- 明暗自动分组：16 个 light 候（墨色字）与 8 个 dark 候（纸色字）；CSS 变量由 `data-tone` 驱动，右缘纸色/墨色 wash 保证竖排诗与三候在复杂画面上的可读性。

### 3.3 版式与交互

- 桌面：左侧标题巨字 + 竖排诗 + 三候 + 山记 + 年轮 + 底部工具坞；`layoutUi()` 按真实渲染高度动态排布三候，避开 7 言联句与年轮；`is-long` / `is-tight` 两档字号收紧；1366×768 / 1280×720 单独紧凑断点；≤600px 高隐藏三候与山记。
- 移动：标题、诗、三候、山记、年轮、工具坞重排；诗作者改横排小字；三候下移；年轮触控；山岁帖弹层适配。
- 无障碍：语义按钮、`aria-pressed`、`aria-live`、键盘全操作、`prefers-reduced-motion` 降级、`?` 关于面板；所有图标为内联 SVG。
- 山岁帖：`src/poster.js` 以 1600×1000 重绘当前候 + 竖排诗 + 三候 + 山记 + 年轮刻度 + 品牌，导出 PNG；桌面/移动均可保存。

### 3.4 验证：不是「看起来还行」

- `node tools/qa.mjs`（Playwright 无头 Chrome，真实交互 + 布局审计）→ **33/33 PASS**：
  - 入山、默认今日、音景运行/持续出音、**下一候/上一候/Home/End/年轮点击/滚轮/自动巡游/静音/今日**；
  - 山岁帖生成 1600×1000、下载名、Esc 关闭；关于面板、快捷键；
  - 24 候逐候内容完整；**1440×900、1366×768、1280×720 与 390×844 全部 24 候无裁切/无重叠**；
  - 移动端无横向溢出、无页面滚动、山岁帖面板适配；
  - 全程无 page error / console error / failed request。
  - 产物：`previews/qa/report.json` 与截图（`01-intro`、`02-main-daxue`、`03-main-dongzhi`、`04-main-lichun`、`05-postcard-*`、`06-about-modal`、`07–09-mobile-*`、`10-desktop-*`、`11-desktop-*`）。QA 原始截图约 20 MB，未入库；精选与最终截图见 [`screenshots/`](screenshots/)，运行 `node tools/qa.mjs` 可重新生成。
- `node previews/content/check.mjs` → 内容 0 错误（1 项预期警告：小雪 8 字长候）。
- `previews/audio/livecheck.log` → 音频实时路径 32/32 PASS；离线 6 条 WAV 10/10 项电平自检 PASS。
- 场景引擎自检：`previews/scene/qa.json` **19/19 PASS**（live FPS、tap 三区、reducedMotion、DPR2、390×844@2、确定性、renderStill、getSceneMeta 24 项）。
- 24 帧 capture 全量渲染：`previews/scene/all/*.png`（1440×900，0 console error；首帧 85–199 ms，含静态层预渲染）。单帧合计约 50 MB，未入库；总览见 [`previews/scene/sheet/overview.png`](previews/scene/sheet/overview.png)，运行 `node tools/scene-render-all.mjs` 可重新生成。
- 影片：`tools/film.mjs` 录屏 + 品红同步帧对齐离线配乐 + ffmpeg H.264/AAC 封装；`previews/film/film-info.json` 记录同步参数，`previews/film/film-sheet.png` 为 13 帧抽查；换候点与配乐逐点对齐（±0.1–0.2 s）。
- **线上部署验收**（2026-12-14，GitHub Pages）：`node tools/live-check.mjs` 真实访问 <https://guyuehermit.github.io/shansui/> → [`previews/deploy/live-check.json`](previews/deploy/live-check.json) **`pass: true`** —— 入山 → 大雪（音频 `running`，events 8，soundOn）→ 下一候冬至 → 存帧 1600×1000 → 直链 `?capture=1&term=chunfen`（春分，`tone=light`，canonical / og:image 正确）→ 深链 `?term=chunfen&skipintro=1` 直接入画（`introHidden`、`entered`、春分、`tone=light`）；全程 4 个同源请求、0 外部请求、0 失败请求、0 console/page error。`og-cover.png`（image/png，866,458 B）、成片 mp4（video/mp4，27,070,399 B）、截图均 200 可访问。

---

## 4. 影片

`previews/film/shansui-film.mp4`（83.4 秒，1440×900，30 fps，H.264 High / yuv420p + AAC 192 kbps / 48 kHz stereo，25.8 MB）。

叙事：**从今天（大雪）出发，走完二十四节气** ——
大雪 → 冬至 → 小寒 → 大寒 → 立春 → … → 立冬 → 小雪，最后收束于片尾。
配乐由 `renderTimeline` 按同一时间线离线渲染（24 候 × 3.2 s + 片头 4.6 s + 片尾 3.2 s），
画面与音乐在换候点对齐；片头保留「入山」与标题动画，片尾是作品落款。
配乐实测：**peak −4.19 dBFS / RMS −21.00 dBFS / LUFS −18.30 / clip 0**（10/10 电平自检 PASS）；
影片分镜抽查见 [`previews/film/film-sheet.png`](previews/film/film-sheet.png)（13 帧：片头、大雪、冬至、小寒、雨水、谷雨、芒种、处暑、霜降、片尾多帧）。
封装后的音轨独立复核（[`previews/film/audio-sync.json`](previews/film/audio-sync.json)）：AAC 音轨 **peak −4.55 dBFS / RMS −21.03 dBFS**；
与离线配乐做互相关，**mp4 音频 t=0 恰好对应配乐 0.400 s**（即设计的 0.4 s 音画对齐量），声画同步不是目测。

渲染链：Playwright `recordVideo`（1440×900）→ 检测开场 350 ms 品红同步帧 → 裁切对齐 →
ffmpeg `libx264 -crf 19` + `aac 192k` → `+faststart`。可复现：

```bash
node tools/film-audio.mjs      # 用最新 audio.js 渲染 84.6 s 配乐 → previews/film/film-audio.wav
node tools/film.mjs            # 录屏 + 同步 + 封装 → previews/film/shansui-film.mp4
```

> 复现说明：`ffmpeg` 需在 `PATH`（或设置 `FFMPEG` 环境变量）；Chrome 默认按 Windows 路径查找，可用 `CHROME` 覆盖。
> `film-audio.wav`（15.5 MB）与 `previews/audio/sanshui-film84.wav`（15.5 MB）体积较大、未入库，均可用上面的脚本重新生成；
> 成片 `shansui-film.mp4` 与配乐分析已入库。

---

## 5. 文件地图

```
shansui/
├─ index.html                   GitHub Pages 入口：与 dist/index.html 同字节（build 自动同步）
├─ dist/index.html              最终交付：单文件离线作品（约 1.37 MB）
├─ og-cover.png                 社交分享封面（1200×630，OG image；tools/og-cover.mjs 生成）
├─ .nojekyll                    GitHub Pages：跳过 Jekyll 处理
├─ README.md                    本文件
├─ screenshots/                 最终截图（桌面/移动/海报/总览）
├─ previews/
│  ├─ film/                     shansui-film.mp4 + film-sheet.png + 录制/同步/音频复核元数据
│  ├─ scene/all/*.png           24 候无界面 capture 帧（约 50 MB，未入库，可再生）
│  ├─ scene/sheet/overview.png  24 景联系表（1600×1819）
│  ├─ audio/                    demo / 四季 / 精选 WAV、分析图、lab、livecheck（film84 未入库，可再生）
│  ├─ qa/                       QA 报告（report.json；截图未入库，可再生）
│  ├─ deploy/                   线上部署验收 live-check.json
│  └─ content/                  内容校验脚本
├─ src/
│  ├─ terms.js                  24 候数据：日期、诗、三候、山记、拼音、英文
│  ├─ scene.js + art.js         Canvas 2D 场景引擎与画法库
│  ├─ audio.js                  程序化五声音景（实时 + 离线渲染）
│  ├─ main.js                   状态、路由、交互、年轮、自动巡游、山岁帖入口
│  ├─ poster.js                 1600×1000 山岁帖离屏绘制
│  ├─ styles.css / index.html   界面与版式
│  └─ dev.html / dev.js         场景开发预览页（仅开发用）
├─ tools/                       build/qa/gallery/shot/film/audio/scene/og-cover/live-check 等自动化脚本
├─ docs/content-notes.md        逐条内容来源、考异与取舍
├─ assets/fonts/                字体源文件与子集产物
└─ build.mjs                    单文件打包（esbuild + 字体子集内联）
```

> 仓库体积说明：为便于分享/克隆，`node_modules/`、24 帧单帧 PNG、QA 原始截图、两份 15.5 MB 的 84.6 s 配乐 WAV 未入库（均可由仓库内脚本重新生成，见上）；
> 其余源码、字体、成片、截图、音频样例（demo / 四季 / 精选 / 分析图）与全部 JSON 证据均已入库。

## 分享

**直接分享网页**：<https://guyuehermit.github.io/shansui/>（任何用户点开即用，无需登录；手机端自动重排）。

深链某一候画面（发帖时可直接指向一个画面）：`?term=daxue&skipintro=1`（大雪）、`?term=chunfen&skipintro=1`（春分）、`?term=jingzhe&skipintro=1`（惊蛰）、`?term=xiaoman&skipintro=1`（小满）、`?term=dashu&skipintro=1`（大暑）……
完整 id 见 `src/terms.js`；例如 <https://guyuehermit.github.io/shansui/?term=chunfen&skipintro=1>（直接入画）。
只带 `?term=chunfen` 则先停在入山页、并以该候为默认画面——同样可以分享，只是多一次点击。

**推荐配文（可直接复制）**：

> 做了一座山。
> 《山岁 SHANSUI》—— 同一座山，二十四次。
> 一座栖云山、一座忘归亭、一株老树、一叶小舟，被二十四节气重画二十四遍。
> 没有图片、没有采样、没有第三方库：画面与声音，都是打开网页那一刻实时生成的。
> 点开即入山 → https://guyuehermit.github.io/shansui/
> #二十四节气 #生成艺术 #WebAudio #Canvas

短版：

> 同一座山，二十四次。点开即入山 → https://guyuehermit.github.io/shansui/

分享卡片使用 [`og-cover.png`](og-cover.png)（1200×630）；已在 `<head>` 中写入 OG / Twitter Card 元信息（`og:title`、`og:description`、`og:image`、`og:url` 等）。
部分平台首次抓取会缓存旧卡片，若预览未更新可加 `?v=2` 或稍候重试。仓库地址：<https://github.com/GuyueHermit/shansui>。

## 制作手记：约 55 分钟，四个角色

这件作品由一次会话里的 Agent Team 完成（2026-12-14 21:24 起，约 22:20 成片）：

- **Lead（主创）**：概念与文案方向、视觉/版式/交互、年轮与山岁帖、单文件构建、QA、影片录制与声画同步、总集成。
- **scene-artist**：`src/scene.js` + `src/art.js` 的 24 候 Canvas 2D 场景引擎；独立渲染 24 帧、性能与确定性自检（19/19）。
- **audio-composer**：`src/audio.js` 零采样 Web Audio 五声音景（实时 + 离线）；电平校准、实时路径自检（32/32）与 84.6 s 配乐。
- **content-curator**：2026 交节日期、24 首诗、72 条三候、24 条山记的考订与替换；`docs/content-notes.md` 与内容检查脚本。

分工之外，所有交付都由 Lead 独立复跑验证后再集成：QA 33/33、内容校验、实时音频自检、24 帧截帧、影片抽帧对拍；
没有把「子代理说完成了」当作验收。最终文件以 `dist/index.html`（与仓库根 `index.html` 同字节）为准。

## 6. 边界与诚实说明

- **日期与今日**：作品按运行当天的日期判定「今日」；内容与影片录制于 2026-12-14（今日 = 大雪，丙午年）。`?term=` 可固定任一候；影片固定从大雪出发。
- **在线版**：纯静态托管于 GitHub Pages（`https://guyuehermit.github.io/shansui/`）；首次加载约 1.4 MB 单文件，之后可离线缓存。无后端、无统计、无登录；所有交互在浏览器本地完成。
- **声音**：受浏览器自动播放策略限制，需一次点击（入山/听山）才启动；无 Web Audio 的环境会静默降级，不影响画面与交互。
- **听感**：音频经电平、频谱、实时路径与边界跳变自动化验证；制作环境没有监听设备，**未做真人听审**，最终听感以实际播放为准。
- **兼容性**：以桌面 Chrome / Edge 为主目标并在这两条路径上验证；Safari / Firefox 未做逐项实测（音频与 Canvas 2D API 均为标准接口，理论可用，但未验证）。
- **24 候诗**的归属与异文是编辑选择而非唯一答案；依据与替换理由见 `docs/content-notes.md`，欢迎指正。
- 场景是程序化 2D 绘画，不是 3D 渲染或 AI 生成图像；「山」的骨架固定、气象变化是设计选择（同一座山，二十四次）。
- 构建期依赖 `esbuild`、`playwright-core`、`imageio-ffmpeg`（仅开发/录制用）；**作品运行时零依赖**。

## 7. 来源与致谢

- 交节日期：紫金山天文台《二〇二六年日历资料》、香港天文台、日本国立天文台 2026 暦要項。
- 三候：《月令七十二候集解》（识典古籍本）、中国气象局/中国气象网。
- 诗：搜韵、识典古籍《欧阳修集》《仇远集》《泠然斋诗集》、《全唐诗》《全宋诗》通行本；逐条比对记录见 `docs/content-notes.md`。
- 字体：马善政体（Ma Shan Zheng，SIL OFL）、思源宋体（Noto Serif SC，SIL OFL）；仅嵌入本站用字子集。
- 工具：Node.js、esbuild、Playwright、ffmpeg。
- 以及：一座山，二十四次。

---

*山岁 · SHANSUI — 零图片 · 零采样 · 零第三方库 · 仅代码与声音。*
