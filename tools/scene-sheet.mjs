#!/usr/bin/env node
// Build the 24-frame contact sheet HTML from previews/scene/all/*.png, then screenshot it.
//   node tools/scene-sheet.mjs [--shot] [--cols=4]
// Output: previews/scene/sheet/index.html (+ sheet/overview.png when --shot)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { TERMS } from '../src/terms.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = { shot: false, cols: 4 };
for (const a of argv) {
  if (a === '--shot') opt.shot = true;
  else if (a.startsWith('--cols=')) opt.cols = Number(a.slice(7)) || 4;
}
const allDir = path.join(root, 'previews/scene/all');
const sheetDir = path.join(root, 'previews/scene/sheet');
fs.mkdirSync(sheetDir, { recursive: true });
const missing = TERMS.filter((t) => !fs.existsSync(path.join(allDir, t.id + '.png'))).map((t) => t.id);
if (missing.length) console.warn('missing previews:', missing.join(', '));

const cards = TERMS.map((t, i) => {
  const num = String(i + 1).padStart(2, '0');
  return `      <figure class="cell">
        <img src="../all/${t.id}.png" alt="${t.name}">
        <figcaption><span class="n">${num}</span><b>${t.name}</b><i>${t.id}</i></figcaption>
      </figure>`;
}).join('\n');

const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>山岁 · SHANSUI — 24 solar terms</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; background: #0c0e11; color: #e9e2d2; }
  body { padding: 34px 30px 30px; font-family: "Songti SC", "Noto Serif SC", "SimSun", Georgia, serif; }
  header { display: flex; align-items: baseline; justify-content: space-between; margin: 0 2px 22px; }
  h1 { font-size: 26px; font-weight: 500; letter-spacing: .16em; margin: 0; color: #f1e9d6; }
  h1 small { font-family: Georgia, serif; font-size: 11px; letter-spacing: .34em; opacity: .55; margin-left: 16px; }
  .meta { font-family: Georgia, serif; font-size: 11px; letter-spacing: .16em; opacity: .52; text-align: right; line-height: 1.7; }
  .grid { display: grid; grid-template-columns: repeat(${opt.cols}, 1fr); gap: 14px 14px; }
  .cell { margin: 0; position: relative; }
  .cell img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: 2px; box-shadow: 0 10px 26px rgba(0,0,0,.42); }
  figcaption { display: flex; align-items: baseline; gap: 7px; padding: 7px 2px 0; }
  figcaption .n { font-family: Georgia, serif; font-size: 9px; letter-spacing: .1em; opacity: .42; }
  figcaption b { font-weight: 500; font-size: 13px; letter-spacing: .2em; color: #f0e8d6; }
  figcaption i { font-style: normal; font-family: Georgia, serif; font-size: 9.5px; letter-spacing: .2em; opacity: .46; }
  footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid rgba(233,226,210,.12); font-family: Georgia, serif; font-size: 10px; letter-spacing: .16em; opacity: .5; display: flex; justify-content: space-between; }
</style></head>
<body>
  <header>
    <h1>山岁 · 同一座山，二十四次<small>SHANSUI — ONE MOUNTAIN, TWENTY-FOUR TIMES</small></h1>
    <div class="meta">栖云山 · 忘归亭<br>24 solar-term frames · 1440×900 · deterministic capture</div>
  </header>
  <div class="grid">
${cards}
  </div>
  <footer><span>立春 → 大寒 · 一岁一轮 · 24 frames</span><span>procedural Canvas 2D · no external assets</span></footer>
</body></html>
`;
fs.writeFileSync(path.join(sheetDir, 'index.html'), html, 'utf8');
console.log('sheet html ->', path.join(sheetDir, 'index.html'));

if (opt.shot) {
  const out = path.join(sheetDir, 'overview.png');
  execFileSync(process.execPath, [path.join(root, 'tools/shot.mjs'), path.join(sheetDir, 'index.html'), out, '--w=1600', '--h=1000', '--delay=2600', '--full'], { stdio: 'inherit', cwd: root });
}
