// 山岁帖 — 1600×1000 postcard composer.
// Draws the deterministic still via scene.renderStill, then typesets the
// same editorial system as the interface on top. All text is rendered by code.

import { SEASONS, TERMS, dateLabel } from './terms.js';

const PAPER = '#f3eee2';
const INK = '#17211f';
const CINNABAR = '#b23a2a';

function hexToRgba(hex, a) {
  const h = String(hex || '#c9a25e').replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16) || 201;
  const g = parseInt(n.slice(2, 4), 16) || 162;
  const b = parseInt(n.slice(4, 6), 16) || 94;
  return `rgba(${r},${g},${b},${a})`;
}

function spaced(ctx, text, x, y, gap, align = 'left') {
  const chars = Array.from(String(text));
  let total = 0;
  const widths = chars.map((c) => {
    const w = ctx.measureText(c).width;
    total += w;
    return w;
  });
  total += gap * Math.max(0, chars.length - 1);
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx, y);
    cx += widths[i] + gap;
  }
  return total;
}

function measureSpaced(ctx, text, gap) {
  const chars = Array.from(String(text));
  let total = 0;
  for (const c of chars) total += ctx.measureText(c).width;
  return total + gap * Math.max(0, chars.length - 1);
}

function vertical(ctx, text, x, y, size, gap, color) {
  const chars = Array.from(String(text));
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y + i * (size + gap));
  }
  return y + chars.length * (size + gap) - gap;
}

function wrapCJK(ctx, text, maxWidth) {
  const chars = Array.from(String(text));
  const noStart = '，。、；：？！）》」』”’…·';
  const lines = [];
  let line = '';
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0 && !noStart.includes(ch)) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function seal(ctx, x, y, size, chars, { rotate = -2.2 } = {}) {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate((rotate * Math.PI) / 180);
  const r = Math.max(2, size * 0.07);
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size / 2, size, size, r);
  ctx.fillStyle = CINNABAR;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.14)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#f8f2e7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cs = size * 0.44;
  ctx.font = `400 ${cs}px "Ma Shan Zheng", "STXingkai", "KaiTi", cursive`;
  const list = Array.from(chars);
  const lh = cs * 1.02;
  const totalH = list.length * lh;
  list.forEach((ch, i) => {
    ctx.fillText(ch, 0, -totalH / 2 + lh * (i + 0.5) + cs * 0.02);
  });
  ctx.restore();
}

function ramp(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || 1, Math.abs(y1 - y0) || 1);
}

/**
 * @param {object} o
 * @param {object} o.term     term object from TERMS
 * @param {number} o.index    0..23
 * @param {object} o.meta     { bg:'light'|'dark', accent }
 * @param {Function} o.renderStill  scene.renderStill(ctx, W, H, id, opts)
 * @param {number} [o.W] @param {number} [o.H] @param {number} [o.todayIndex]
 * @returns {Promise<{blob:Blob, width:number, height:number}>}
 */
export async function renderPostcard({
  term, index, meta = {}, renderStill, todayIndex = -1, W = 1600, H = 1000,
}) {
  if (typeof document !== 'undefined' && document.fonts && document.fonts.load) {
    try {
      await Promise.all([
        document.fonts.load('160px "Ma Shan Zheng"', '山岁大雪'),
        document.fonts.load('500 20px "Noto Serif SC"', '同一座山二十四次'),
        document.fonts.load('400 14px "Noto Serif SC"', '山记栖云山忘归亭'),
      ]);
      await document.fonts.ready;
    } catch (e) { /* fonts already best-effort */ }
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. the landscape itself (deterministic, full composition incl. particles)
  if (typeof renderStill === 'function') {
    renderStill(ctx, W, H, term.id, { seed: 20260000 + index * 97, poster: true });
  } else {
    ctx.fillStyle = '#0d1513';
    ctx.fillRect(0, 0, W, H);
  }

  const dark = meta.bg === 'dark';
  const main = dark ? PAPER : INK;
  const soft = dark ? 'rgba(243,238,226,.8)' : 'rgba(23,33,31,.76)';
  const dim = dark ? 'rgba(243,238,226,.56)' : 'rgba(23,33,31,.52)';
  const accent = meta.accent || '#c9a25e';
  const cinnabar = dark ? '#d05a40' : CINNABAR;
  const season = SEASONS[term.season] || SEASONS.spring;
  const glow = dark ? 'rgba(4,8,7,.62)' : 'rgba(246,241,231,.78)';

  // 2. cinematic safe-zone shading
  ramp(ctx, 0, 0, 620, 0, [[0, dark ? 'rgba(4,8,7,.6)' : 'rgba(243,238,226,.58)'], [0.55, dark ? 'rgba(4,8,7,.26)' : 'rgba(243,238,226,.2)'], [1, 'rgba(0,0,0,0)']]);
  ramp(ctx, W, 0, W - 520, 0, [[0, dark ? 'rgba(4,8,7,.58)' : 'rgba(243,238,226,.68)'], [0.56, dark ? 'rgba(4,8,7,.22)' : 'rgba(243,238,226,.38)'], [1, 'rgba(0,0,0,0)']]);
  ramp(ctx, 0, 0, 0, 160, [[0, dark ? 'rgba(4,8,7,.4)' : 'rgba(243,238,226,.3)'], [1, 'rgba(0,0,0,0)']]);
  ramp(ctx, 0, H, 0, H - 260, [[0, dark ? 'rgba(4,8,7,.66)' : 'rgba(243,238,226,.56)'], [0.55, dark ? 'rgba(4,8,7,.24)' : 'rgba(243,238,226,.16)'], [1, 'rgba(0,0,0,0)']]);

  const shadow = (on) => {
    if (on) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = dark ? 22 : 16;
      ctx.shadowOffsetY = 1;
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
  };

  // 3. brand
  seal(ctx, 88, 72, 46, '栖云');
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  shadow(true);
  ctx.fillStyle = main;
  ctx.font = '400 44px "Ma Shan Zheng", "STXingkai", "KaiTi", cursive';
  ctx.fillText('山岁', 150, 112);
  shadow(false);
  ctx.fillStyle = soft;
  ctx.font = '500 10.5px "Noto Serif SC", "Songti SC", serif';
  let bx = 153;
  bx += spaced(ctx, 'SHANSUI', bx, 136, 5.2) + 14;
  ctx.fillStyle = dim;
  ctx.fillRect(bx, 130, 20, 1);
  bx += 30;
  ctx.fillStyle = soft;
  spaced(ctx, '栖云山 · 忘归亭', bx, 136, 2.4);

  // 4. top-right meta
  ctx.font = '500 11px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = dim;
  spaced(ctx, '丙午 · 2026', W - 88, 98, 3.4, 'right');

  // 5. term block (left)
  const tx = 92;
  const ty = 198;
  ctx.font = '500 12px "Noto Serif SC", "Songti SC", serif';
  // kicker
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(tx + 4, 190, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = main;
  let kx = tx + 18;
  kx += spaced(ctx, `${season.name} · ${season.verb}`, kx, 194, 3.2) + 16;
  ctx.fillStyle = dim;
  ctx.fillRect(kx, 188, 26, 1);
  kx += 36;
  ctx.fillStyle = dim;
  spaced(ctx, '岁序', kx, 194, 3);
  ctx.fillStyle = main;
  spaced(ctx, String(index + 1), kx + 42, 194, 1.5);
  ctx.fillStyle = dim;
  spaced(ctx, '/ 24', kx + 62, 194, 2.4);

  // huge vertical term name
  const nameSize = 168;
  ctx.save();
  shadow(true);
  ctx.fillStyle = main;
  ctx.font = `400 ${nameSize}px "Ma Shan Zheng", "STXingkai", "KaiTi", cursive`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const chars = Array.from(term.name);
  const nameTop = 214;
  const step = nameSize * 1.0;
  chars.forEach((ch, i) => {
    ctx.fillText(ch, tx + 62, nameTop + i * step + (i === 1 ? 4 : 0));
  });
  ctx.restore();
  shadow(false);

  // meta under name
  const metaY = nameTop + chars.length * step + 26;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '500 16px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = soft;
  const pY = metaY + 18;
  let px = tx;
  px += spaced(ctx, term.pinyin || '', px, pY, 2.4) + 14;
  ctx.fillStyle = dim;
  ctx.fillText('·', px, pY - 1);
  px += 16;
  ctx.fillStyle = soft;
  ctx.font = '500 12px "Noto Serif SC", "Songti SC", serif';
  spaced(ctx, (term.en || '').toUpperCase(), px, pY - 1, 2.6);

  ctx.font = '500 13px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = soft;
  spaced(ctx, dateLabel(term), tx, pY + 30, 2.8);
  if (todayIndex === index) {
    ctx.fillStyle = cinnabar;
    ctx.beginPath();
    ctx.arc(tx + 176, pY + 25.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    spaced(ctx, '今日', tx + 186, pY + 30, 2.4);
  }

  // 6. poem (right, vertical)
  const poemX = W - 88;
  const poemTop = 152;
  ctx.save();
  shadow(true);
  ctx.fillStyle = main;
  ctx.font = '500 25px "Noto Serif SC", "Songti SC", serif';
  const poemGap = 9;
  const pLines = term.poem?.lines || [];
  const lastPoemY = pLines.reduce((acc, line, i) => {
    return vertical(ctx, line, poemX - i * 38, poemTop, 25, poemGap, main);
  }, poemTop);
  shadow(false);
  const authorInk = dark ? 'rgba(243,238,226,.7)' : 'rgba(23,33,31,.66)';
  ctx.fillStyle = authorInk;
  ctx.font = '500 11.5px "Noto Serif SC", "Songti SC", serif';
  const by = `${term.poem?.dynasty || ''}${term.poem?.dynasty ? ' · ' : ''}${term.poem?.author || ''}${term.poem?.title ? '《' + term.poem.title + '》' : ''}`;
  // 23-character attributions (小满) are the longest column; a slightly tighter
  // author line keeps 三候 clear of it, and 三候 is placed below wherever it ends.
  const authorBottom = vertical(ctx, by, poemX - (pLines.length - 1) * 38 - 44, poemTop + 60, 11, 3.8, authorInk);
  ctx.restore();

  // 7. pentads (right) — always below the author column, never on top of it
  const pRight = W - 88;
  let py = Math.max(470, authorBottom + 34);
  ctx.save();
  shadow(true);
  ctx.font = '500 10px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = dark ? 'rgba(243,238,226,.72)' : 'rgba(23,33,31,.68)';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  spaced(ctx, '三候', pRight, py, 4.6, 'right');
  ctx.fillStyle = dark ? 'rgba(243,238,226,.72)' : 'rgba(23,33,31,.68)';
  ctx.fillRect(pRight - 66, py - 4, 22, 1);
  py += 34;
  const labels = ['初候', '二候', '三候'];
  ctx.font = '500 15px "Noto Serif SC", "Songti SC", serif';
  ((term.pentads || []).slice(0, 3)).forEach((p, i) => {
    ctx.fillStyle = main;
    ctx.textAlign = 'right';
    ctx.fillText(p, pRight, py);
    const tw = ctx.measureText(p).width;
    ctx.fillStyle = dark ? 'rgba(243,238,226,.74)' : 'rgba(23,33,31,.68)';
    ctx.font = '500 10px "Noto Serif SC", "Songti SC", serif';
    ctx.textAlign = 'right';
    ctx.fillText(labels[i], pRight - tw - 12, py - 1);
    ctx.font = '500 15px "Noto Serif SC", "Songti SC", serif';
    py += 31;
  });
  ctx.restore();

  // 8. note (bottom-left)
  const noteX = 88;
  const noteW = 368;
  let noteFont = 16.5;
  let noteLH = 34;
  ctx.font = `400 ${noteFont}px "Noto Serif SC", "Songti SC", serif`;
  let lines = wrapCJK(ctx, term.note || '', noteW);
  if (lines.length > 2) {
    noteFont = 15;
    noteLH = 30;
    ctx.font = `400 ${noteFont}px "Noto Serif SC", "Songti SC", serif`;
    lines = wrapCJK(ctx, term.note || '', noteW + 16);
  }
  lines = lines.slice(0, 3);
  const noteBottom = 934;
  const noteTop = noteBottom - (lines.length - 1) * noteLH;
  ctx.save();
  shadow(true);
  ctx.fillStyle = soft;
  ctx.font = `400 ${noteFont}px "Noto Serif SC", "Songti SC", serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  lines.forEach((ln, i) => ctx.fillText(ln, noteX, noteTop + i * noteLH));
  ctx.restore();
  // 山记 label
  ctx.fillStyle = dim;
  ctx.font = '500 10px "Noto Serif SC", "Songti SC", serif';
  spaced(ctx, '山记', noteX, noteTop - 30, 5);
  ctx.fillRect(noteX + 44, noteTop - 34, 22, 1);

  // 9. year strip (bottom-right)
  const sx0 = 700;
  const sx1 = W - 100;
  const sy = 918;
  const stepX = (sx1 - sx0) / 23;
  // hairline
  ctx.strokeStyle = dark ? 'rgba(243,238,226,.14)' : 'rgba(23,33,31,.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sx0, sy);
  ctx.lineTo(sx1, sy);
  ctx.stroke();
  for (let i = 0; i < 24; i++) {
    const x = sx0 + i * stepX;
    const s = SEASONS[TERMS[i].season] || SEASONS.spring;
    ctx.globalAlpha = i === index ? 1 : i < index ? 0.8 : 0.38;
    ctx.fillStyle = i === index ? accent : (dark ? s.color : s.color);
    if (i === index) {
      ctx.beginPath();
      ctx.arc(x, sy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(x, sy, 9.5, 0, Math.PI * 2);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, sy, i === todayIndex ? 3.4 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (i === todayIndex && i !== index) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = cinnabar;
      ctx.beginPath();
      ctx.arc(x, sy - 12, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // active label above; 立春/大寒 at ends
  ctx.font = '500 17px "Noto Serif SC", "Songti SC", serif';
  ctx.fillStyle = main;
  ctx.textAlign = 'center';
  const activeX = Math.max(sx0 + 26, Math.min(sx1 - 26, sx0 + index * stepX));
  ctx.fillText(term.name, activeX, sy - 24);
  ctx.fillStyle = dim;
  ctx.font = '500 9.5px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = 'left';
  spaced(ctx, '立春', sx0, sy + 26, 2.4);
  ctx.textAlign = 'right';
  spaced(ctx, '大寒', sx1, sy + 26, 2.4, 'right');
  ctx.textAlign = 'center';
  ctx.fillStyle = dim;
  ctx.font = '500 8.5px "Noto Serif SC", "Songti SC", serif';
  ctx.fillText('二十四节气', (sx0 + sx1) / 2, sy + 26);

  // 10. footer
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = dim;
  ctx.font = '500 9.5px "Noto Serif SC", "Songti SC", serif';
  ctx.textAlign = 'left';
  let fx = 88;
  fx += spaced(ctx, '山岁 SHANSUI', fx, 970, 2.8) + 14;
  ctx.fillRect(fx, 964, 20, 1);
  fx += 30;
  spaced(ctx, '同一座山，二十四次', fx, 970, 2.6);
  ctx.fillStyle = dim;
  spaced(ctx, '栖云山 · 忘归亭', W - 88, 970, 2.6, 'right');

  // subtle bottom hairline? no — keep full bleed.

  const blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  return { blob, width: W, height: H };
}
