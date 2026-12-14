#!/usr/bin/env node
// 山岁 SHANSUI — interaction QA harness.
// Drives the built single-file app in headless Chrome and asserts the full
// visitor journey: boot → intro → enter → sound → navigate → ring → play →
// postcard → about → keyboard → mobile layout.
//
//   node tools/qa.mjs [--out=previews/qa] [--url=dist/index.html] [--quick]
import { chromium } from 'playwright-core';
import { pathToFileURL, fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const arg = (name, dflt) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : dflt;
};
const quick = args.includes('--quick');
const outDir = path.resolve(ROOT, arg('out', 'previews/qa'));
const target = arg('url', 'dist/index.html');
fs.mkdirSync(outDir, { recursive: true });

const fileUrl = pathToFileURL(path.resolve(ROOT, target)).href;
const results = [];
const errors = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail: String(detail).slice(0, 300) });
  console.log(`${ok ? '  PASS' : '  FAIL'}  ${name}${detail ? ` — ${String(detail).slice(0, 180)}` : ''}`);
};

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
});

function wire(page, tag) {
  page.on('pageerror', (e) => errors.push(`[${tag}] ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[${tag}] console: ${m.text()}`);
  });
  page.on('requestfailed', (r) => errors.push(`[${tag}] requestfailed: ${r.url()}`));
}

async function saveShot(page, name) {
  const p = path.join(outDir, name);
  await page.screenshot({ path: p });
  return p;
}

// Walk all 24 terms and assert the desktop composition never lets two text
// blocks (or a text block and the year ring) collide at this viewport.
async function desktopLayoutAudit(page, label) {
  const bad = await page.evaluate(async () => {
    const q = (s) => document.querySelector(s);
    const box = (s) => { const el = q(s); if (!el) return { x: 0, y: 0, right: 0, bottom: 0, w: 0, h: 0 }; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; };
    const vw = innerWidth, vh = innerHeight;
    const sels = ['.brand', '.top-meta', '.term', '.poem', '.pentads', '.note', '.dock', '.ring-wrap', '#today-btn'];
    const pairs = [
      ['.term', '.poem'], ['.term', '.pentads'], ['.term', '.note'],
      ['.poem', '.pentads'], ['.poem', '.ring-wrap'], ['.pentads', '.ring-wrap'],
      ['.pentads', '.note'], ['.note', '.ring-wrap'], ['.note', '.dock'],
      ['.dock', '.ring-wrap'], ['.brand', '.poem'], ['.brand', '.term'],
    ];
    const out = [];
    for (let i = 0; i < 24; i++) {
      window.SHANSUI.goTo(i, { instant: true });
      await new Promise((r) => setTimeout(r, 55));
      const name = window.SHANSUI.terms[i].name;
      for (const s of sels) {
        const b = box(s);
        if (b.w === 0 || b.h === 0) { out.push(`${name}: ${s} hidden`); continue; }
        if (b.x < -1 || b.y < -1 || b.right > vw + 1 || b.bottom > vh + 1) out.push(`${name}: ${s} out (${Math.round(b.x)},${Math.round(b.y)}–${Math.round(b.right)},${Math.round(b.bottom)})`);
      }
      for (const [a, b] of pairs) {
        const A = box(a), B = box(b);
        const ox = Math.min(A.right, B.right) - Math.max(A.x, B.x);
        const oy = Math.min(A.bottom, B.bottom) - Math.max(A.y, B.y);
        if (ox > 2 && oy > 2) out.push(`${name}: ${a}×${b} (${Math.round(ox)}×${Math.round(oy)})`);
      }
    }
    return out;
  });
  record(`desktop ${label}: all 24 terms fit with no clipped/overlapping blocks`, bad.length === 0, bad.slice(0, 8).join('; ') || '24/24 ok');
  await page.evaluate(() => window.SHANSUI.goTo(20, { instant: true }));
  await page.waitForTimeout(120);
}

async function runDesktop() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  wire(page, 'desktop');
  await page.goto(fileUrl, { waitUntil: 'load', timeout: 40000 });
  await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(1700);

  // --- boot / intro
  const introVisible = await page.evaluate(() => {
    const el = document.querySelector('#intro');
    const cs = getComputedStyle(el);
    return !el.hidden && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.5;
  });
  record('intro visible after boot', introVisible);
  await saveShot(page, '01-intro.png');

  // --- enter
  await page.click('#enter-btn');
  await page.waitForTimeout(2400);
  const afterEnter = await page.evaluate(() => ({
    entered: document.body.classList.contains('entered'),
    introHidden: (() => { const e = document.querySelector('#intro'); const cs = getComputedStyle(e); return e.hidden || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05; })(),
    uiVisible: Number(getComputedStyle(document.querySelector('#ui')).opacity) > 0.9,
    term: document.querySelector('#term-name').textContent,
    tone: document.body.dataset.tone,
    audio: window.SHANSUI && window.SHANSUI.audio ? window.SHANSUI.audio.getState() : null,
  }));
  record('enters the mountain (intro closes, UI shows)', afterEnter.entered && afterEnter.introHidden && afterEnter.uiVisible, JSON.stringify({ term: afterEnter.term, tone: afterEnter.tone }));
  record('default term is today 大雪', afterEnter.term === '大雪', afterEnter.term);
  record('soundscape running with audio context', afterEnter.audio && afterEnter.audio.ctxState === 'running' && afterEnter.audio.events > 0, JSON.stringify(afterEnter.audio && { ctx: afterEnter.audio.ctxState, events: afterEnter.audio.events, term: afterEnter.audio.term }));
  await saveShot(page, '02-main-daxue.png');

  // --- audio events keep flowing
  const ev1 = await page.evaluate(() => window.SHANSUI.audio.getState().events);
  await page.waitForTimeout(2600);
  const ev2 = await page.evaluate(() => window.SHANSUI.audio.getState().events);
  record('scheduler keeps producing notes', ev2 > ev1, `${ev1} → ${ev2}`);
  const audioUI = await page.evaluate(() => ({ label: document.querySelector('#sound-label').textContent, pressed: document.querySelector('#sound-btn').getAttribute('aria-pressed') }));
  record('sound button reflects sound-on', audioUI.label === '听山' && audioUI.pressed === 'true', JSON.stringify(audioUI));

  // --- navigate with next button (大雪 → 冬至)
  await page.click('#next-btn');
  await page.waitForTimeout(1600);
  let st = await page.evaluate(() => ({ term: document.querySelector('#term-name').textContent, ring: document.querySelector('#ring-term').textContent, audioTerm: window.SHANSUI.audio.getState().term, idx: window.SHANSUI.state.index, url: location.search }));
  record('next → 冬至 (text, ring, audio, URL)', st.term === '冬至' && st.ring === '冬至' && st.audioTerm === 'dongzhi' && st.idx === 21 && /term=/i.test(st.url), JSON.stringify(st));
  await saveShot(page, '03-main-dongzhi.png');

  // --- keyboard left/right + home
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(900);
  st = await page.evaluate(() => ({ term: document.querySelector('#term-name').textContent, idx: window.SHANSUI.state.index }));
  record('ArrowLeft → back to 大雪', st.term === '大雪' && st.idx === 20, JSON.stringify(st));
  await page.keyboard.press('Home');
  await page.waitForTimeout(1900);
  st = await page.evaluate(() => ({ term: document.querySelector('#term-name').textContent, idx: window.SHANSUI.state.index }));
  record('Home → 立春', st.term === '立春' && st.idx === 0, JSON.stringify(st));
  await saveShot(page, '04-main-lichun.png');

  // --- ring click: click 立夏 (index 6) on the ring
  const ringPt = await page.evaluate(() => {
    const r = document.querySelector('.ring-stage').getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const rad = r.width * (92 / 240);
    const a = (-90 + 6 * 15) * Math.PI / 180;
    return { x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a) };
  });
  await page.mouse.click(ringPt.x, ringPt.y);
  await page.waitForTimeout(1100);
  st = await page.evaluate(() => ({ term: document.querySelector('#term-name').textContent, idx: window.SHANSUI.state.index }));
  record('ring click → 立夏', st.term === '立夏' && st.idx === 6, JSON.stringify(st));

  // --- sound toggle
  await page.click('#sound-btn');
  await page.waitForTimeout(500);
  const muted = await page.evaluate(() => ({ label: document.querySelector('#sound-label').textContent, muted: window.SHANSUI.audio.getState().muted, pressed: document.querySelector('#sound-btn').getAttribute('aria-pressed') }));
  record('sound button mutes (已静音)', muted.muted === true && muted.label === '已静音' && muted.pressed === 'false', JSON.stringify(muted));
  await page.click('#sound-btn');
  await page.waitForTimeout(500);
  const unmuted = await page.evaluate(() => ({ label: document.querySelector('#sound-label').textContent, muted: window.SHANSUI.audio.getState().muted }));
  record('sound button unmutes (听山)', unmuted.muted === false && unmuted.label === '听山', JSON.stringify(unmuted));

  // --- play / pause auto-tour
  await page.click('#play-btn');
  await page.waitForTimeout(700);
  const playing = await page.evaluate(() => ({ playing: window.SHANSUI.state.playing, cls: document.querySelector('#play-btn').classList.contains('is-playing'), label: document.querySelector('#play-label').textContent, pressed: document.querySelector('#play-btn').getAttribute('aria-pressed') }));
  record('play begins auto-tour (is-playing, 停步)', playing.playing === true && playing.cls === true && playing.label === '停步' && playing.pressed === 'true', JSON.stringify(playing));
  const beforeIdx = await page.evaluate(() => window.SHANSUI.state.index);
  await page.waitForTimeout(7700);
  const afterIdx = await page.evaluate(() => ({ idx: window.SHANSUI.state.index, term: document.querySelector('#term-name').textContent }));
  record('auto-tour advances after 7 s', afterIdx.idx === (beforeIdx + 1) % 24, `${beforeIdx} → ${afterIdx.idx} (${afterIdx.term})`);
  await page.click('#play-btn');
  await page.waitForTimeout(400);
  const paused = await page.evaluate(() => ({ playing: window.SHANSUI.state.playing, label: document.querySelector('#play-label').textContent }));
  record('play button pauses auto-tour', paused.playing === false && paused.label === '游山', JSON.stringify(paused));

  // --- postcard
  const pIdx = await page.evaluate(() => window.SHANSUI.state.index);
  await page.click('#save-btn');
  await page.waitForSelector('#postcard-stage.is-ready', { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(600);
  const card = await page.evaluate(async () => {
    const img = document.querySelector('#postcard-img');
    const dl = document.querySelector('#postcard-download');
    let data = null;
    try {
      const r = await fetch(img.src);
      const b = await r.blob();
      data = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
    } catch (e) { data = null; }
    return {
      modalOpen: !document.querySelector('#postcard-modal').hidden,
      ready: document.querySelector('#postcard-stage').classList.contains('is-ready'),
      natural: [img.naturalWidth, img.naturalHeight],
      download: dl.getAttribute('download'),
      href: dl.getAttribute('href') ? dl.getAttribute('href').slice(0, 5) : '',
      data,
    };
  });
  record('postcard modal opens & renders 1600×1000', card.modalOpen && card.ready && card.natural[0] === 1600 && card.natural[1] === 1000, JSON.stringify({ natural: card.natural, ready: card.ready }));
  record('postcard download link names the term', /^山岁-.*\.png$/.test(card.download || '') && card.href === 'blob:', `${card.download} / ${card.href}`);
  if (card.data) {
    fs.writeFileSync(path.join(outDir, `05-postcard-${pIdx}.png`), Buffer.from(card.data.split(',')[1], 'base64'));
  }
  await saveShot(page, '05-postcard-modal.png');

  // close postcard with Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const closed = await page.evaluate(() => document.querySelector('#postcard-modal').hidden);
  record('Escape closes postcard', closed === true);

  // --- about
  await page.click('#about-btn');
  await page.waitForTimeout(500);
  const about = await page.evaluate(() => ({ open: !document.querySelector('#about-modal').hidden, today: document.querySelector('#about-today').textContent.trim(), keys: document.querySelectorAll('#about-modal .about-keys > *').length }));
  record('about modal opens with today line + shortcut list', about.open && about.today.length > 0 && about.keys >= 5, JSON.stringify(about));
  await saveShot(page, '06-about-modal.png');
  await page.click('#about-modal .modal-close');
  await page.waitForTimeout(450);
  record('about modal closes', await page.evaluate(() => document.querySelector('#about-modal').hidden) === true);

  // --- today button returns to 大雪
  await page.click('#today-btn');
  await page.waitForTimeout(1100);
  st = await page.evaluate(() => ({ term: document.querySelector('#term-name').textContent, idx: window.SHANSUI.state.index, away: document.querySelector('#today-btn').classList.contains('is-away') }));
  record('今日 button returns to 大雪', st.term === '大雪' && st.idx === 20 && st.away === false, JSON.stringify(st));

  // --- wheel navigation
  await page.mouse.move(720, 460);
  await page.mouse.wheel(0, 120);
  await page.waitForTimeout(900);
  const wheeled = await page.evaluate(() => ({ idx: window.SHANSUI.state.index, term: document.querySelector('#term-name').textContent }));
  record('wheel scrolls to next term', wheeled.idx === 21, JSON.stringify(wheeled));

  // --- every term renders distinct text + ring + meta without errors
  const sweep = await page.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 24; i++) {
      window.SHANSUI.goTo(i, { instant: true });
      await new Promise((r) => setTimeout(r, 30));
      out.push({
        i,
        name: document.querySelector('#term-name').textContent,
        ring: document.querySelector('#ring-term').textContent,
        count: document.querySelector('#ring-count').textContent,
        tone: document.body.dataset.tone,
        meta: window.SHANSUI.landscape && window.SHANSUI.landscape.getSceneMeta ? window.SHANSUI.landscape.getSceneMeta(window.SHANSUI.terms[i].id) : null,
        audioTerm: window.SHANSUI.audio ? window.SHANSUI.audio.getState().term : null,
        noteLen: document.querySelector('#note-text').textContent.trim().length,
        poemLines: document.querySelectorAll('#poem-lines > *').length,
        pentads: document.querySelectorAll('#pentads li').length,
      });
    }
    return out;
  });
  const bad = sweep.filter((s) => s.name !== s.ring || s.count !== `${s.i + 1} / 24` || s.poemLines < 1 || s.pentads !== 3 || s.noteLen < 8);
  record('all 24 terms render complete content', bad.length === 0, bad.length ? JSON.stringify(bad.slice(0, 3)) : `24/24 ok, tones: ${[...new Set(sweep.map((s) => s.tone))].join('/')}`);
  await desktopLayoutAudit(page, '1440×900');
  await page.evaluate(() => window.SHANSUI.goTo(20, { instant: true }));
  await page.waitForTimeout(500);

  await page.close();
}

async function runCompact() {
  for (const [w, h] of [[1366, 768], [1280, 720]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    wire(page, `desktop-${w}`);
    await page.goto(fileUrl + '?capture=1&term=daxue', { waitUntil: 'load', timeout: 40000 });
    await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 12000 }).catch(() => {});
    await page.waitForTimeout(700);
    await desktopLayoutAudit(page, `${w}×${h}`);
    await page.evaluate(() => window.SHANSUI.goTo(21, { instant: true }));
    await page.waitForTimeout(500);
    await saveShot(page, `10-desktop-${w}x${h}-dongzhi.png`);
    await page.evaluate(() => window.SHANSUI.goTo(20, { instant: true }));
    await page.waitForTimeout(500);
    await saveShot(page, `11-desktop-${w}x${h}-daxue.png`);
    await page.close();
  }
}

async function runMobile() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  wire(page, 'mobile');
  await page.goto(fileUrl, { waitUntil: 'load', timeout: 40000 });
  await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(2000);
  await saveShot(page, '07-mobile-intro.png');
  await page.tap('#enter-btn');
  await page.waitForTimeout(2600);
  const m = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const box = (s) => { const r = q(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, bottom: r.bottom, right: r.right }; };
    const vw = innerWidth, vh = innerHeight;
    const off = [];
    for (const sel of ['.brand', '.top-meta', '.term', '.poem', '.pentads', '.note', '.dock', '.ring-wrap', '#today-btn']) {
      const b = box(sel);
      if (b.w === 0 || b.h === 0) { off.push(`${sel}: hidden`); continue; }
      if (b.x < -1 || b.y < -1 || b.right > vw + 1 || b.bottom > vh + 1) off.push(`${sel}: out ${JSON.stringify(b)}`);
    }
    const overlaps = [];
    const pairs = [['.term', '.poem'], ['.note', '.dock'], ['.note', '.ring-wrap'], ['.term', '.note'], ['.poem', '.pentads'], ['.dock', '.ring-wrap'], ['.term', '.pentads']];
    for (const [a, b] of pairs) {
      const A = box(a), B = box(b);
      if (A.w && B.w && A.x < B.right && B.x < A.right && A.y < B.bottom && B.y < A.bottom) overlaps.push(`${a}×${b}`);
    }
    return {
      entered: document.body.classList.contains('entered'),
      term: q('#term-name').textContent,
      off,
      overlaps,
      scroll: { sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: vw, ih: vh },
      note: q('#note-text').textContent.trim().length,
      pentads: q('#pentads').getBoundingClientRect().height,
    };
  });
  record('mobile: enters and shows 大雪', m.entered && m.term === '大雪', m.term);
  record('mobile: nothing spills off-screen (大雪)', m.off.length === 0, m.off.join('; '));
  record('mobile: no UI block overlaps (大雪)', m.overlaps.length === 0, m.overlaps.join('; '));
  record('mobile: no page scroll', m.scroll.sw <= m.scroll.iw + 1 && m.scroll.sh <= m.scroll.ih + 1, JSON.stringify(m.scroll));
  await saveShot(page, '08-mobile-main.png');

  // --- every term on a phone: nothing clipped, nothing overlapping
  const mobileSweep = await page.evaluate(async () => {
    const box = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; };
    const vw = innerWidth, vh = innerHeight;
    const sels = ['.brand', '.top-meta', '.term', '.poem', '.pentads', '.note', '.dock', '.ring-wrap', '#today-btn'];
    const pairs = [['.term', '.poem'], ['.note', '.dock'], ['.note', '.ring-wrap'], ['.term', '.note'], ['.poem', '.pentads'], ['.dock', '.ring-wrap'], ['.term', '.pentads'], ['.poem', '.note'], ['.pentads', '.note'], ['.term', '.brand'], ['.term', '.top-meta']];
    const bad = [];
    for (let i = 0; i < 24; i++) {
      window.SHANSUI.goTo(i, { instant: true });
      await new Promise((r) => setTimeout(r, 55));
      const name = window.SHANSUI.terms[i].name;
      for (const s of sels) {
        const b = box(s);
        if (b.w === 0 || b.h === 0) { bad.push(`${name}: ${s} hidden`); continue; }
        if (b.x < -1 || b.y < -1 || b.right > vw + 1 || b.bottom > vh + 1) bad.push(`${name}: ${s} out (${Math.round(b.x)},${Math.round(b.y)}–${Math.round(b.right)},${Math.round(b.bottom)})`);
      }
      for (const [a, b] of pairs) {
        const A = box(a), B = box(b);
        const ox = Math.min(A.right, B.right) - Math.max(A.x, B.x);
        const oy = Math.min(A.bottom, B.bottom) - Math.max(A.y, B.y);
        if (ox > 2 && oy > 2) bad.push(`${name}: ${a}×${b} (${Math.round(ox)}×${Math.round(oy)})`);
      }
    }
    return bad;
  });
  record('mobile: all 24 terms fit with no clipped/overlapping blocks', mobileSweep.length === 0, mobileSweep.slice(0, 8).join('; ') || '24/24 ok');
  await page.evaluate(() => window.SHANSUI.goTo(20, { instant: true }));
  await page.waitForTimeout(500);

  // mobile: postcard must fit
  await page.tap('#save-btn');
  await page.waitForSelector('#postcard-stage.is-ready', { timeout: 12000 }).catch(() => {});
  await page.waitForTimeout(600);
  const mcard = await page.evaluate(() => {
    const p = document.querySelector('.postcard-panel').getBoundingClientRect();
    const img = document.querySelector('#postcard-img');
    return { x: p.x, y: p.y, right: p.right, bottom: p.bottom, iw: innerWidth, ih: innerHeight, natural: [img.naturalWidth, img.naturalHeight] };
  });
  record('mobile: postcard panel fits viewport', mcard.x >= -1 && mcard.y >= -1 && mcard.right <= mcard.iw + 1 && mcard.bottom <= mcard.ih + 1 && mcard.natural[0] === 1600, JSON.stringify(mcard));
  await saveShot(page, '09-mobile-postcard.png');
  await page.close();
}

console.log(`\n山岁 QA — ${path.relative(ROOT, path.resolve(ROOT, target))}\n`);
try {
  await runDesktop();
  if (!quick) await runCompact();
  if (!quick) await runMobile();
} catch (err) {
  record('harness completed', false, err.message);
  console.error(err);
}

const realErrors = errors.filter((e) => !/favicon/.test(e));
record('no page errors / console errors / failed requests', realErrors.length === 0, realErrors.slice(0, 4).join(' | '));

const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify({ target, at: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, results, errors: realErrors }, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed${failed.length ? `, ${failed.length} FAILED` : ''} — report: ${path.relative(ROOT, path.join(outDir, 'report.json'))}\n`);
await browser.close();
process.exit(failed.length ? 1 : 0);
