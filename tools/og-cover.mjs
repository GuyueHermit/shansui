// 山岁 · 社交分享封面（1200×630，OG image）
// 用法：node tools/og-cover.mjs  →  og-cover.png（仓库根；GitHub Pages 直接可访问）
// 背景取 previews/scene/hero-daxue.png（无界面 capture 首帧），左侧排字，右侧竖排诗。
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const bgB64 = fs.readFileSync(path.join(ROOT, 'previews/scene/hero-daxue.png')).toString('base64');
const mszB64 = fs.readFileSync(path.join(ROOT, 'assets/fonts/MaShanZheng-Regular.ttf')).toString('base64');

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
@font-face{font-family:MSZ;src:url(data:font/ttf;base64,${mszB64}) format('truetype')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#0a1114;color:#f4efe4;font-family:'Noto Serif SC','Songti SC',serif}
.bg{position:absolute;inset:0;background:url(data:image/png;base64,${bgB64}) center 42%/cover no-repeat}
.vignette{position:absolute;inset:0;background:
  linear-gradient(90deg, rgba(6,11,13,.94) 0%, rgba(6,11,13,.86) 30%, rgba(6,11,13,.42) 52%, rgba(6,11,13,.06) 72%, rgba(6,11,13,.02) 100%),
  linear-gradient(180deg, rgba(6,11,13,.35) 0%, rgba(6,11,13,0) 26%, rgba(6,11,13,0) 62%, rgba(6,11,13,.66) 100%),
  radial-gradient(120% 100% at 64% 42%, rgba(6,11,13,0) 42%, rgba(6,11,13,.42) 100%)}
.grain{position:absolute;inset:0;opacity:.5;background-image:radial-gradient(rgba(255,255,255,.045) .6px, transparent .7px);background-size:3px 3px;mix-blend-mode:overlay}
.top{position:absolute;left:74px;right:70px;top:54px;display:flex;justify-content:space-between;align-items:center;font-size:15px;letter-spacing:.2em;color:rgba(244,239,228,.78)}
.loc{display:flex;align-items:center;gap:13px}
.seal{width:34px;height:34px;border-radius:5px;background:#b4462f;color:#f8f2e6;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'KaiTi','STKaiti',serif;font-size:13px;line-height:1.02;letter-spacing:0;box-shadow:0 2px 10px rgba(0,0,0,.35)}
.meta{display:flex;align-items:center;gap:12px;font-size:13px;letter-spacing:.18em;color:rgba(244,239,228,.66)}
.meta i{width:22px;height:1px;background:rgba(244,239,228,.4)}
.left{position:absolute;left:74px;top:118px;width:720px}
.title{font-family:MSZ,'KaiTi',serif;font-size:196px;line-height:.92;letter-spacing:.02em;color:#f6f1e6;text-shadow:0 8px 42px rgba(0,0,0,.55),0 1px 0 rgba(255,255,255,.1);display:flex;align-items:flex-end;gap:26px}
.stamp{width:66px;height:66px;border-radius:7px;background:#b4462f;color:#f8f2e6;font-family:'KaiTi','STKaiti',serif;font-size:23px;line-height:1.05;display:flex;flex-direction:column;align-items:center;justify-content:center;letter-spacing:0;transform:translateY(-22px);box-shadow:0 4px 16px rgba(0,0,0,.35);flex:none}
.tagline{font-family:MSZ,'KaiTi',serif;font-size:58px;line-height:1.15;margin-top:24px;color:#f3eee3;letter-spacing:.02em;text-shadow:0 3px 22px rgba(0,0,0,.5)}
.rule{width:48px;height:2px;background:#b4462f;margin:26px 0 18px;box-shadow:0 0 14px rgba(180,70,47,.55)}
.sub{font-size:23px;letter-spacing:.16em;color:rgba(244,239,228,.9);font-weight:500}
.sub span{color:rgba(244,239,228,.55);margin:0 8px}
.pills{display:flex;gap:10px;margin-top:24px}
.pill{font-size:13px;letter-spacing:.14em;color:rgba(244,239,228,.82);border:1px solid rgba(244,239,228,.28);border-radius:99px;padding:8px 15px;background:rgba(8,14,16,.34);backdrop-filter:blur(2px)}
.pill b{color:#f0c9a0;font-weight:600}
.poem{position:absolute;right:74px;top:112px;display:flex;flex-direction:row-reverse;gap:22px;align-items:flex-start}
.poem .lines{writing-mode:vertical-rl;font-family:MSZ,'KaiTi',serif;font-size:33px;line-height:1.55;letter-spacing:.12em;color:#f5f0e5;text-shadow:0 2px 16px rgba(0,0,0,.65);display:flex;gap:4px}
.poem .side{writing-mode:vertical-rl;font-size:12px;letter-spacing:.22em;color:rgba(244,239,228,.62);margin-top:6px;text-shadow:0 1px 8px rgba(0,0,0,.6)}
.foot{position:absolute;left:74px;right:70px;bottom:42px;display:flex;justify-content:space-between;align-items:center}
.en{font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:.3em;color:rgba(244,239,228,.58);text-transform:uppercase}
.url{display:flex;align-items:center;gap:10px;font-size:14px;letter-spacing:.08em;color:#f4efe4;background:rgba(8,14,16,.5);border:1px solid rgba(244,239,228,.24);border-radius:99px;padding:9px 16px}
.url b{color:#f0c9a0;font-weight:600;letter-spacing:.12em}
.right-vig{position:absolute;inset:0;background:linear-gradient(270deg, rgba(6,11,13,.55) 0%, rgba(6,11,13,0) 26%)}
</style></head><body>
<div class="bg"></div><div class="vignette"></div><div class="right-vig"></div><div class="grain"></div>
<div class="top">
  <div class="loc"><span class="seal"><span>栖</span><span>云</span></span><span>栖云山 · 忘归亭</span></div>
  <div class="meta"><span>丙午 · 2026</span><i></i><span>二十四节气</span></div>
</div>
<div class="left">
  <div class="title">山岁<span class="stamp"><span>山</span><span>岁</span></span></div>
  <div class="tagline">同一座山，二十四次。</div>
  <div class="rule"></div>
  <div class="sub">一件由代码实时生成的交互山水<span>·</span>点开即入山</div>
  <div class="pills">
    <span class="pill"><b>24</b> 节气 · 实时生成</span>
    <span class="pill">零图片 · 零采样 · 零第三方库</span>
    <span class="pill">约 3 分钟走完一年</span>
  </div>
</div>
<div class="poem">
  <div class="lines"><span>终南阴岭秀</span><span>积雪浮云端</span></div>
  <div class="side">唐 · 祖咏《终南望余雪》</div>
</div>
<div class="foot">
  <div class="en">Shansui — One Mountain, Twenty-Four Times</div>
  <div class="url"><b>guyuehermit.github.io/shansui</b><span>↗</span></div>
</div>
</body></html>`;

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(500);
const out = path.join(ROOT, 'og-cover.png');
await page.screenshot({ path: out, type: 'png' });
await browser.close();
const kb = (fs.statSync(out).size / 1024).toFixed(0);
console.log('saved', out, `1200×630 ${kb} KB`);
