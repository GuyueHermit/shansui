// 山岁 SHANSUI — interface state, ring, sound, postcard, deep links.
// All scenery is procedural (src/scene.js), all sound is Web Audio (src/audio.js).

import {
  TERMS, SEASONS, termIndex, dateLabel, getTodayTerm, TODAY_TERM, ganzhiYear,
} from './terms.js';
import { createLandscape, getSceneMeta, renderStill } from './scene.js';
import { createSoundscape } from './audio.js';
import { renderPostcard } from './poster.js';

const $ = (sel, root = document) => root.querySelector(sel);
const mod = (n, m = 24) => ((n % m) + m) % m;
const pad2 = (n) => String(n).padStart(2, '0');
const reducedMotion = (() => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
})();

const els = {
  body: document.body,
  canvas: $('#scene'),
  intro: $('#intro'),
  ui: $('#ui'),
  hint: $('#hint'),
  termSeason: $('#term-season'),
  termOrdinal: $('#term-ordinal'),
  termName: $('#term-name'),
  termPinyin: $('#term-pinyin'),
  termEn: $('#term-en'),
  termDate: $('#term-date'),
  todayBtn: $('#today-btn'),
  todayLabel: $('#today-label'),
  poem: $('.poem'),
  poemLines: $('#poem-lines'),
  poemBy: $('#poem-by'),
  pentadsBox: $('.pentads'),
  pentads: $('#pentads'),
  noteText: $('#note-text'),
  ring: $('#ring'),
  ringSvg: $('#ring-svg'),
  ringStage: $('.ring-stage'),
  ringWrap: $('.ring-wrap'),
  ringTerm: $('#ring-term'),
  ringCount: $('#ring-count'),
  ringToday: $('#ring-today'),
  ringTodayLabel: $('#ring-today-label'),
  ringYear: $('#ring-year'),
  playBtn: $('#play-btn'),
  playLabel: $('#play-label'),
  soundBtn: $('#sound-btn'),
  soundLabel: $('#sound-label'),
  saveBtn: $('#save-btn'),
  aboutBtn: $('#about-btn'),
  prevBtn: $('#prev-btn'),
  nextBtn: $('#next-btn'),
  enterBtn: $('#enter-btn'),
  introTodayTerm: $('#intro-today-term'),
  introTodayDate: $('#intro-today-date'),
  topGanzhi: $('#top-ganzhi'),
  topYear: $('#top-year'),
  topDate: $('#top-date'),
  aboutToday: $('#about-today'),
  srStatus: $('#sr-status'),
  postcardModal: $('#postcard-modal'),
  postcardStage: $('#postcard-stage'),
  postcardImg: $('#postcard-img'),
  postcardLoading: $('#postcard-loading'),
  postcardDownload: $('#postcard-download'),
  postcardTitle: $('#postcard-title'),
  aboutModal: $('#about-modal'),
  aboutClose: $('.about-close'),
  toast: $('#toast'),
  themeMeta: $('meta[name="theme-color"]'),
};

const params = new URLSearchParams(location.search);
const state = {
  index: 0,
  todayIndex: 0,
  entered: false,
  playing: false,
  soundOn: false,
  muted: false,
  soundTouched: false,
  capture: params.get('capture') === '1',
  autoplayWanted: params.get('autoplay') === '1',
  ready: false,
  posterBusy: false,
  hintTimer: 0,
  hintHideTimer: 0,
  wheelAt: 0,
  lastSwitchAt: 0,
  textGen: 0,
  dragging: false,
};

let landscape = null;
let audio = null;
let activeModal = null;
let lastFocus = null;
let playTimer = 0;
let swapTimer = 0;
let toastTimer = 0;
let postcardURL = '';
const TERM_MS = 7000;

/* ------------------------------------------------------------------ */
/* text + metadata                                                     */
/* ------------------------------------------------------------------ */

function metaFor(term) {
  try {
    const m = getSceneMeta(term.id);
    if (m && (m.bg === 'light' || m.bg === 'dark')) {
      return { bg: m.bg, accent: m.accent || (SEASONS[term.season] || SEASONS.spring).color };
    }
  } catch (e) { /* fall through */ }
  return { bg: 'dark', accent: (SEASONS[term.season] || SEASONS.spring).color };
}

function termDate(term) {
  return term.dateLabel || dateLabel(term);
}

function poemBy(term) {
  const p = term.poem || {};
  const who = [p.dynasty, p.author].filter(Boolean).join(' · ');
  const title = p.title ? `《${p.title}》` : '';
  return who + title;
}

function applyMeta(term) {
  const meta = metaFor(term);
  const dark = meta.bg !== 'light';
  els.body.dataset.tone = dark ? 'dark' : 'light';
  els.body.style.setProperty('--accent', meta.accent);
  if (els.themeMeta) els.themeMeta.setAttribute('content', dark ? '#0b1110' : '#e9e2d2');
}

// Long couplets (7-character lines) are taller than the space above 三候.
// Mark them so CSS can set a slightly tighter column, then let 三候 follow the
// poem's real bottom edge — and never collide with the year ring below it.
function layoutUi() {
  if (!els.poem || !els.pentadsBox) return;
  const wide = window.innerWidth > 900;
  if (!wide) {
    els.pentadsBox.style.top = '';
    els.poem.classList.remove('is-tight');
    return;
  }
  const h = els.pentadsBox.getBoundingClientRect().height || 108;
  const ringTop = els.ringWrap ? els.ringWrap.getBoundingClientRect().top : Infinity;
  const maxTop = ringTop - h - 20;
  const base = window.innerHeight * 0.45;
  let poemBottom = els.poem.getBoundingClientRect().bottom;
  let top = Math.max(base, poemBottom + 20);
  if (top > maxTop) {
    els.poem.classList.add('is-tight');
    poemBottom = els.poem.getBoundingClientRect().bottom;
    top = Math.max(base, poemBottom + 20);
    if (top > maxTop) top = Math.max(poemBottom + 14, Math.min(top, maxTop));
  } else {
    els.poem.classList.remove('is-tight');
  }
  els.pentadsBox.style.top = Math.round(top) + 'px';
}

function applyText(term, index) {
  const season = SEASONS[term.season] || SEASONS.spring;
  els.termSeason.textContent = `${season.name} · ${season.verb}`;
  els.termOrdinal.textContent = String(index + 1);
  els.termName.textContent = term.name;
  els.termPinyin.textContent = term.pinyin || '';
  els.termEn.textContent = term.en || '';
  els.termDate.textContent = termDate(term);

  const lines = (term.poem && term.poem.lines) || [];
  els.poemLines.replaceChildren(...lines.map((line) => {
    const span = document.createElement('span');
    span.textContent = line;
    return span;
  }));
  const longest = lines.reduce((m, line) => Math.max(m, [...line].length), 0);
  els.poem.classList.toggle('is-long', longest >= 7);
  els.poem.classList.remove('is-tight');
  els.poemBy.textContent = poemBy(term);

  els.pentads.replaceChildren(...(term.pentads || []).slice(0, 3).map((p, i) => {
    const li = document.createElement('li');
    const idx = document.createElement('span');
    idx.className = 'p-index';
    idx.textContent = ['初候', '二候', '三候'][i] || '';
    const txt = document.createElement('span');
    txt.className = 'p-text';
    txt.textContent = p;
    li.append(idx, txt);
    return li;
  }));

  els.noteText.textContent = term.note || '';
  els.ringTerm.textContent = term.name;
  els.ringCount.textContent = `${index + 1} / 24`;
  els.ring.setAttribute('aria-valuenow', String(index + 1));
  els.ring.setAttribute('aria-valuetext', `${term.name}，${season.name}季，岁序 ${index + 1} / 24`);
  if (els.srStatus) els.srStatus.textContent = `当前节气：${term.name}，${season.name}季，岁序 ${index + 1} / 24。`;
  layoutUi();
}

function updateTodayUI() {
  const today = TODAY_TERM || TERMS[state.todayIndex];
  const atToday = state.index === state.todayIndex;
  const todayText = `今日 · ${today.name}`;
  els.todayBtn.classList.toggle('is-away', !atToday);
  els.todayLabel.textContent = atToday ? todayText : '回到今日';
  els.todayBtn.title = atToday ? todayText : `回到今日（${today.name} · ${termDate(today)}）`;
  els.ringToday.classList.toggle('is-away', !atToday);
  els.ringTodayLabel.textContent = atToday ? todayText : '回到今日';
  els.ringToday.title = atToday ? todayText : `回到今日（${today.name}）`;
}

/* ------------------------------------------------------------------ */
/* ring (年轮)                                                         */
/* ------------------------------------------------------------------ */

function ringPoint(i, r = 92) {
  const a = (-90 + i * 15) * (Math.PI / 180);
  return [120 + r * Math.cos(a), 120 + r * Math.sin(a)];
}

function buildRing(index) {
  const today = state.todayIndex;
  const parts = [];
  parts.push('<circle class="ring-base" cx="120" cy="120" r="92"/>');
  if (index > 0) {
    const [ex, ey] = ringPoint(index, 92);
    const large = index * 15 > 180 ? 1 : 0;
    parts.push(`<path class="ring-progress" d="M 120 28 A 92 92 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}"/>`);
  }
  for (let i = 0; i < 24; i++) {
    const [x, y] = ringPoint(i);
    const cls = ['ring-dot'];
    if (i < index) cls.push('is-past');
    if (i === index) cls.push('is-current');
    if (i === today) cls.push('is-today');
    const r = i === index ? 4.7 : i === today ? 3.5 : 2.6;
    parts.push(`<circle class="${cls.join(' ')}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r}" data-i="${i}"/>`);
  }
  const [tx, ty] = ringPoint(today, 78);
  parts.push(`<circle class="ring-today-mark" cx="${tx.toFixed(2)}" cy="${ty.toFixed(2)}" r="2.1"/>`);
  const mids = [['spring', 2.5], ['summer', 8.5], ['autumn', 14.5], ['winter', 20.5]];
  for (const [key, mid] of mids) {
    const [x, y] = ringPoint(mid, 114);
    parts.push(`<text class="ring-season-label season-${key}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="middle" dominant-baseline="central">${SEASONS[key].name}</text>`);
  }
  els.ringSvg.innerHTML = parts.join('');
}

function ringIndexFromEvent(e) {
  const rect = els.ringStage.getBoundingClientRect();
  if (!rect.width || !rect.height) return state.index;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let ang = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
  ang = ((ang % 360) + 360) % 360;
  return Math.round(ang / 15) % 24;
}

function selectFromRing(e) {
  const i = ringIndexFromEvent(e);
  if (i !== state.index) goTo(i, { source: 'ring' });
}

function bindRing() {
  els.ring.addEventListener('pointerdown', (e) => {
    if (!state.entered || activeModal) return;
    if (e.target && e.target.closest && e.target.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    state.dragging = true;
    els.ring.classList.add('is-dragging');
    try { els.ring.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    selectFromRing(e);
    e.preventDefault();
  });
  els.ring.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    selectFromRing(e);
  });
  const end = (e) => {
    if (!state.dragging) return;
    state.dragging = false;
    els.ring.classList.remove('is-dragging');
    try { els.ring.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  };
  els.ring.addEventListener('pointerup', end);
  els.ring.addEventListener('pointercancel', end);
  els.ring.addEventListener('lostpointercapture', () => {
    state.dragging = false;
    els.ring.classList.remove('is-dragging');
  });
}

/* ------------------------------------------------------------------ */
/* navigation                                                          */
/* ------------------------------------------------------------------ */

function swapTo(term, index, fast) {
  const gen = ++state.textGen;
  if (fast) {
    applyText(term, index);
    els.ui.classList.remove('is-swapping');
    return;
  }
  els.ui.classList.add('is-swapping');
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => {
    if (gen !== state.textGen) return;
    applyText(term, index);
    requestAnimationFrame(() => {
      if (gen === state.textGen) els.ui.classList.remove('is-swapping');
    });
  }, 140);
}

function goTo(index, { instant = false, direction = 0, source = 'ui' } = {}) {
  const target = mod(index);
  if (target === state.index && !instant) return;
  const old = state.index;
  const now = performance.now();
  const fast = instant || source === 'ring' || reducedMotion || now - state.lastSwitchAt < 320;
  state.lastSwitchAt = now;
  state.index = target;
  const term = TERMS[target];
  let dir = direction;
  if (!dir) {
    if (target === mod(old + 1)) dir = 1;
    else if (target === mod(old - 1)) dir = -1;
    else dir = 1;
  }

  swapTo(term, target, fast);
  applyMeta(term);
  updateTodayUI();
  buildRing(target);
  updateURL();

  if (landscape) {
    try { landscape.setTerm(term.id, { instant, direction: dir }); } catch (err) { console.warn('scene setTerm', err); }
  }
  if (audio && state.soundOn) {
    try { Promise.resolve(audio.setTerm(term, { instant })).catch(() => {}); } catch (err) { /* ignore */ }
  }
  if (state.playing) scheduleNext();
  if (source !== 'play') hideHintSoon();
}

function step(delta, source = 'ui') {
  goTo(state.index + delta, { direction: delta, source });
}

/* ------------------------------------------------------------------ */
/* play (游山)                                                         */
/* ------------------------------------------------------------------ */

function clearPlayTimer() {
  if (playTimer) {
    clearTimeout(playTimer);
    playTimer = 0;
  }
}

function scheduleNext() {
  clearPlayTimer();
  if (!state.playing || activeModal || document.hidden) return;
  playTimer = window.setTimeout(() => {
    playTimer = 0;
    if (!state.playing || activeModal || document.hidden) return;
    goTo(state.index + 1, { direction: 1, source: 'play' });
  }, TERM_MS);
}

function updatePlayUI() {
  els.playBtn.classList.toggle('is-playing', state.playing);
  els.playBtn.setAttribute('aria-pressed', String(state.playing));
  els.playLabel.textContent = state.playing ? '停步' : '游山';
  els.playBtn.title = state.playing ? '停步（空格）' : '游山（空格）';
}

function startPlay() {
  if (state.playing) return;
  state.playing = true;
  updatePlayUI();
  if (!state.soundOn && !state.muted && !state.soundTouched && !state.capture) startAudio();
  scheduleNext();
}

function stopPlay() {
  if (!state.playing) return;
  state.playing = false;
  clearPlayTimer();
  updatePlayUI();
}

function togglePlay() {
  if (state.playing) stopPlay();
  else startPlay();
}

/* ------------------------------------------------------------------ */
/* sound (听山)                                                        */
/* ------------------------------------------------------------------ */

function updateSoundUI() {
  const on = state.soundOn && !state.muted;
  els.soundBtn.classList.toggle('is-muted', !on);
  els.soundBtn.setAttribute('aria-pressed', String(on));
  els.soundLabel.textContent = state.soundOn ? (state.muted ? '已静音' : '听山') : '听山';
  els.soundBtn.title = on ? '听山（M）' : state.soundOn ? '已静音 · 点此开声（M）' : '开启声音（M）';
}

async function startAudio() {
  if (!audio) return false;
  if (state.soundOn) {
    try {
      if (!state.muted) await audio.setTerm(TERMS[state.index], { instant: true });
    } catch (err) { /* ignore */ }
    updateSoundUI();
    return true;
  }
  try {
    await audio.start();
    state.soundOn = true;
    state.muted = false;
    try { await audio.setTerm(TERMS[state.index], { instant: true }); } catch (err) { /* ignore */ }
    updateSoundUI();
    return true;
  } catch (err) {
    console.warn('sound start failed', err);
    state.soundOn = false;
    updateSoundUI();
    toast('声音未能开启 · 点「听山」再试');
    return false;
  }
}

async function toggleSound() {
  state.soundTouched = true;
  if (!audio) {
    toast('此环境未能启用声音');
    return;
  }
  if (!state.soundOn) {
    state.muted = false;
    await startAudio();
    return;
  }
  state.muted = !state.muted;
  try {
    await audio.setMuted(state.muted);
  } catch (err) { /* ignore */ }
  updateSoundUI();
}

function maybeStartAudio() {
  if (!state.entered || state.capture || state.soundOn || state.muted || state.soundTouched) return;
  startAudio();
}

/* ------------------------------------------------------------------ */
/* hint / toast / announce                                             */
/* ------------------------------------------------------------------ */

function hideHintSoon() {
  if (!els.hint) return;
  clearTimeout(state.hintTimer);
  clearTimeout(state.hintHideTimer);
  els.hint.classList.remove('is-visible');
}

function showHintLater() {
  if (state.capture || !els.hint) return;
  clearTimeout(state.hintTimer);
  clearTimeout(state.hintHideTimer);
  state.hintTimer = window.setTimeout(() => {
    if (state.entered && !activeModal && !state.capture) els.hint.classList.add('is-visible');
  }, 1500);
  state.hintHideTimer = window.setTimeout(() => {
    els.hint.classList.remove('is-visible');
  }, 11000);
}

function toast(msg, ms = 2600) {
  if (!els.toast) return;
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('is-visible'), ms);
}

/* ------------------------------------------------------------------ */
/* modals                                                              */
/* ------------------------------------------------------------------ */

function modalFocusables(modal) {
  return [...modal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);
}

function openModal(modal, focusEl) {
  if (activeModal) closeModal({ restoreFocus: false });
  lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  activeModal = modal;
  modal.hidden = false;
  els.body.classList.add('modal-open');
  clearPlayTimer();
  hideHintSoon();
  const target = focusEl || modal.querySelector('[data-close]');
  window.requestAnimationFrame(() => {
    try { (target || modal).focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  });
}

function closeModal({ restoreFocus = true } = {}) {
  if (!activeModal) return;
  const modal = activeModal;
  activeModal = null;
  modal.hidden = true;
  els.body.classList.remove('modal-open');
  if (restoreFocus && lastFocus && document.contains(lastFocus)) {
    try { lastFocus.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
  }
  lastFocus = null;
  if (state.playing) scheduleNext();
}

function trapFocus(e) {
  if (!activeModal || e.key !== 'Tab') return;
  const list = modalFocusables(activeModal);
  if (!list.length) {
    e.preventDefault();
    return;
  }
  const first = list[0];
  const last = list[list.length - 1];
  const cur = document.activeElement;
  if (e.shiftKey) {
    if (cur === first || !activeModal.contains(cur)) {
      e.preventDefault();
      last.focus();
    }
  } else if (cur === last || !activeModal.contains(cur)) {
    e.preventDefault();
    first.focus();
  }
}

/* ------------------------------------------------------------------ */
/* postcard (存帧)                                                     */
/* ------------------------------------------------------------------ */

async function saveFrame() {
  if (state.posterBusy) return;
  if (state.capture) { /* capture still allows poster in QA */ }
  state.posterBusy = true;
  const term = TERMS[state.index];
  const index = state.index;

  els.postcardStage.classList.remove('is-ready');
  els.postcardImg.removeAttribute('src');
  els.postcardImg.alt = `山岁帖 · ${term.name}`;
  els.postcardTitle.textContent = `把「${term.name}」这一帧，寄给自己。`;
  els.postcardDownload.setAttribute('href', '#');
  els.postcardDownload.setAttribute('download', `山岁-${term.name}.png`);
  els.postcardDownload.setAttribute('aria-disabled', 'true');
  openModal(els.postcardModal, els.postcardModal.querySelector('.modal-close'));

  try {
    // let the modal paint its loading state before the heavy still is drawn
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    await new Promise((res) => setTimeout(res, 60));
    const meta = metaFor(term);
    const { blob } = await renderPostcard({
      term,
      index,
      meta,
      renderStill,
      todayIndex: state.todayIndex,
      W: 1600,
      H: 1000,
    });
    if (postcardURL) {
      try { URL.revokeObjectURL(postcardURL); } catch (err) { /* ignore */ }
      postcardURL = '';
    }
    postcardURL = URL.createObjectURL(blob);
    await new Promise((resolve, reject) => {
      els.postcardImg.onload = () => resolve();
      els.postcardImg.onerror = () => reject(new Error('postcard image failed to load'));
      els.postcardImg.src = postcardURL;
      if (els.postcardImg.complete && els.postcardImg.naturalWidth) resolve();
    });
    els.postcardDownload.setAttribute('href', postcardURL);
    els.postcardDownload.setAttribute('download', `山岁-${term.name}-${term.id}.png`);
    els.postcardDownload.removeAttribute('aria-disabled');
    els.postcardStage.classList.add('is-ready');
    if (els.srStatus) els.srStatus.textContent = `山岁帖已备好：${term.name}。`;
  } catch (err) {
    console.error('postcard failed', err);
    closeModal();
    toast('落款未成，请再试一次');
  } finally {
    state.posterBusy = false;
  }
}

/* ------------------------------------------------------------------ */
/* enter / intro                                                       */
/* ------------------------------------------------------------------ */

function markReady() {
  if (state.ready) return;
  state.ready = true;
  requestAnimationFrame(() => {
    els.body.classList.remove('is-loading');
    requestAnimationFrame(() => {
      try { els.body.classList.add('is-ready'); } catch (err) { /* ignore */ }
    });
  });
}

function enter() {
  if (state.entered) return;
  state.entered = true;
  hideHintSoon();
  els.intro.classList.add('is-leaving');
  window.setTimeout(() => { els.intro.hidden = true; }, 1180);
  els.body.classList.add('entered');
  if (landscape && landscape.start) {
    try { landscape.start(); } catch (err) { /* ignore */ }
  }
  showHintLater();
  updateURL();
  if (!state.capture && !state.soundTouched && !state.muted) startAudio();
  if (state.autoplayWanted) startPlay();
}

function enterImmediate() {
  state.entered = true;
  els.intro.hidden = true;
  els.intro.classList.add('is-leaving');
  els.body.classList.add('entered');
  showHintLater();
  updateURL();
  if (state.autoplayWanted) startPlay();
}

/* ------------------------------------------------------------------ */
/* deep link                                                           */
/* ------------------------------------------------------------------ */

function updateURL() {
  if (state.capture) return;
  try {
    const url = new URL(location.href);
    url.searchParams.set('term', TERMS[state.index].id);
    url.searchParams.delete('skipintro');
    url.searchParams.delete('autoplay');
    url.searchParams.delete('capture');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  } catch (err) { /* file:// or old browser — sharing still works via the term param */ }
}

/* ------------------------------------------------------------------ */
/* scene interactions                                                  */
/* ------------------------------------------------------------------ */

function onCanvasTap(e) {
  if (!state.entered || activeModal) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  hideHintSoon();
  let kind = 'other';
  try {
    if (landscape && typeof landscape.tap === 'function') {
      const rect = els.canvas.getBoundingClientRect();
      kind = landscape.tap(e.clientX - rect.left, e.clientY - rect.top) || 'other';
    }
  } catch (err) {
    console.warn('scene tap', err);
  }
  if (audio && state.soundOn) {
    try { Promise.resolve(audio.tap(kind)).catch(() => {}); } catch (err) { /* ignore */ }
  }
}

function onCanvasMove(e) {
  if (!state.entered || !landscape || typeof landscape.pointerMove !== 'function') return;
  const rect = els.canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  try {
    landscape.pointerMove((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  } catch (err) { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* keyboard / wheel                                                    */
/* ------------------------------------------------------------------ */

function onKeyDown(e) {
  if (activeModal) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    trapFocus(e);
    return;
  }
  if (!state.entered) {
    if (e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button, a'))) {
      e.preventDefault();
      enter();
    }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target;
  const tag = (t && t.tagName ? t.tagName : '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
  const onButton = !!(t && t.closest && t.closest('button, a'));
  switch (e.key) {
    case 'ArrowLeft':
      e.preventDefault();
      step(-1, 'key');
      break;
    case 'ArrowRight':
      e.preventDefault();
      step(1, 'key');
      break;
    case ' ':
    case 'Spacebar':
      if (onButton) return;
      e.preventDefault();
      togglePlay();
      break;
    case 's':
    case 'S':
      e.preventDefault();
      saveFrame();
      break;
    case 'm':
    case 'M':
      e.preventDefault();
      state.soundTouched = true;
      toggleSound();
      break;
    case '?':
    case '/':
      e.preventDefault();
      openAbout();
      break;
    case 'Home':
      e.preventDefault();
      goTo(0, { source: 'key' });
      break;
    case 't':
    case 'T':
      e.preventDefault();
      goTo(state.todayIndex, { source: 'key' });
      break;
    case 'Enter':
      if (!onButton && !e.repeat) { e.preventDefault(); togglePlay(); }
      break;
    default:
      break;
  }
}

function onWheel(e) {
  if (!state.entered || activeModal) return;
  if (e.target && e.target.closest && e.target.closest('.modal-panel')) return;
  const now = performance.now();
  if (now - state.wheelAt < 720) return;
  if (Math.abs(e.deltaY) < 10 && Math.abs(e.deltaX) < 10) return;
  state.wheelAt = now;
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  step(d > 0 ? 1 : -1, 'wheel');
  e.preventDefault();
}

/* ------------------------------------------------------------------ */
/* about                                                               */
/* ------------------------------------------------------------------ */

function openAbout() {
  const today = TODAY_TERM || TERMS[state.todayIndex];
  if (els.aboutToday) {
    const now = new Date();
    els.aboutToday.innerHTML = `今日 · ${today.name}<br><span class="about-dim">${termDate(today)} · ${ganzhiYear(now)}年</span>`;
  }
  openModal(els.aboutModal, els.aboutClose);
}

/* ------------------------------------------------------------------ */
/* init                                                                */
/* ------------------------------------------------------------------ */

function initToday() {
  const now = new Date();
  const today = TODAY_TERM || getTodayTerm(now);
  state.todayIndex = Math.max(0, termIndex(today.id));
  if (els.topGanzhi) els.topGanzhi.textContent = ganzhiYear(now);
  if (els.topYear) els.topYear.textContent = String(now.getFullYear());
  if (els.topDate) els.topDate.textContent = `${pad2(now.getMonth() + 1)}.${pad2(now.getDate())}`;
  if (els.introTodayTerm) els.introTodayTerm.textContent = today.name;
  if (els.introTodayDate) els.introTodayDate.textContent = termDate(today);
  if (els.ringYear) els.ringYear.textContent = `${ganzhiYear(now)} · ${now.getFullYear()}`;
}

function initScene() {
  if (!els.canvas) return;
  try {
    landscape = createLandscape(els.canvas, {
      capture: state.capture,
      reducedMotion,
      onReady: markReady,
      onFirstFrame: markReady,
    });
    if (landscape && landscape.setTerm) {
      landscape.setTerm(TERMS[state.index].id, { instant: true });
    }
    if (landscape && landscape.start) landscape.start();
  } catch (err) {
    console.error('scene init failed', err);
    landscape = null;
    window.setTimeout(markReady, 60);
  }
  els.canvas.addEventListener('pointerdown', onCanvasTap);
  els.canvas.addEventListener('pointermove', onCanvasMove, { passive: true });
}

function initAudio() {
  if (state.capture) return;
  try {
    audio = createSoundscape();
  } catch (err) {
    console.warn('audio init failed', err);
    audio = null;
  }
}

function bindEvents() {
  els.enterBtn.addEventListener('click', () => enter());
  els.prevBtn.addEventListener('click', () => step(-1, 'ui'));
  els.nextBtn.addEventListener('click', () => step(1, 'ui'));
  els.playBtn.addEventListener('click', () => {
    state.soundTouched = state.soundTouched || false;
    togglePlay();
  });
  els.saveBtn.addEventListener('click', () => saveFrame());
  els.soundBtn.addEventListener('click', () => toggleSound());
  els.aboutBtn.addEventListener('click', () => openAbout());
  els.todayBtn.addEventListener('click', () => goTo(state.todayIndex, { source: 'ui' }));
  els.ringToday.addEventListener('click', (e) => {
    e.stopPropagation();
    goTo(state.todayIndex, { source: 'ui' });
  });

  for (const modal of [els.postcardModal, els.aboutModal]) {
    if (!modal) continue;
    modal.addEventListener('click', (e) => {
      const closer = e.target && e.target.closest ? e.target.closest('[data-close]') : null;
      if (closer) {
        e.preventDefault();
        closeModal();
      }
    });
  }

  bindRing();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('wheel', onWheel, { passive: false });

  // First gesture after a ?skipintro=1 entry wakes the soundscape (default: sound on).
  window.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest && e.target.closest('#sound-btn, #enter-btn, #intro')) return;
    maybeStartAudio();
  }, true);
  window.addEventListener('keydown', (e) => {
    if (e.target && e.target.closest && e.target.closest('#sound-btn')) return;
    if (state.entered && !activeModal) maybeStartAudio();
  }, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearPlayTimer();
      try { if (audio && state.soundOn) audio.stop(); } catch (err) { /* ignore */ }
    } else {
      if (audio && state.soundOn && !state.muted && !state.capture) {
        try { Promise.resolve(audio.start()).catch(() => {}); } catch (err) { /* ignore */ }
      }
      if (state.playing) scheduleNext();
    }
  });

  window.addEventListener('beforeunload', () => {
    try { landscape && landscape.destroy && landscape.destroy(); } catch (err) { /* ignore */ }
    try { audio && audio.dispose && audio.dispose(); } catch (err) { /* ignore */ }
    if (postcardURL) { try { URL.revokeObjectURL(postcardURL); } catch (err) { /* ignore */ } }
  });
}

function init() {
  initToday();
  const fromUrl = termIndex(params.get('term'));
  state.index = fromUrl >= 0 ? fromUrl : state.todayIndex;

  initAudio();
  applyText(TERMS[state.index], state.index);
  window.addEventListener('resize', layoutUi, { passive: true });
  try { document.fonts.ready.then(() => layoutUi()); } catch (err) { /* ignore */ }
  applyMeta(TERMS[state.index]);
  buildRing(state.index);
  updateTodayUI();
  updatePlayUI();
  updateSoundUI();

  bindEvents();
  initScene();
  showHintLaterFallback();

  const skip = state.capture || params.get('skipintro') === '1';
  if (skip) {
    clearTimeout(state.hintTimer);
    enterImmediate();
  } else {
    // intro is visible until the visitor chooses 入山
    els.intro.hidden = false;
  }

  // Scene readiness fallback: never leave the visitor staring at the boot paper.
  window.setTimeout(markReady, 1500);

  // Small public handle for QA, the console-curious, and the capture pipeline.
  window.SHANSUI = {
    version: '1.0',
    terms: TERMS,
    get state() { return state; },
    get audio() { return audio; },
    get landscape() { return landscape; },
    goTo,
    saveFrame,
    enter,
  };
}

function showHintLaterFallback() {
  // enter()/enterImmediate() call showHintLater(); nothing else needed.
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
