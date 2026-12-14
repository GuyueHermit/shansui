// 山岁 · 实时音景自检 / realtime soundscape self-check
// 用 Playwright 无头 Chrome 打开 previews/audio/lab.html，通过真实点击「入山」建立 AudioContext，
// 逐项驱动公开 API：setTerm / tap / setMuted / visibilitychange / stop / dispose / 二次 start，
// 抓取 console/pageerror/unhandledrejection，记录每个阶段的状态与事件计数，输出 PASS/FAIL。
//
// 用法：node tools/audio-livecheck.mjs
// 产物：previews/audio/livecheck.json + previews/audio/livecheck.log
//
// 两个阶段：
//   A. --autoplay-policy=no-user-gesture-required（模拟 lead 页面里“点击入山”后的完整实时路径）
//   B. 默认自动播放策略（验证：无手势时 start() 不会抛未捕获错误 / 不崩；真实点击后能恢复出声）
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'previews', 'audio');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LAB_URL = pathToFileURL(path.join(OUT, 'lab.html')).href;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const report = { startedAt: new Date().toISOString(), phases: {}, checks: [], errors: [] };
let fails = 0;
function check(name, ok, detail = '') {
  if (!ok) fails++;
  report.checks.push({ name, ok: !!ok, detail: String(detail) });
  console.log(`  [${ok ? 'PASS' : 'FAIL'}] ${name}${detail ? ' — ' + detail : ''}`);
}
function note(msg) {
  console.log('  · ' + msg);
}

function installErrorCapture(page, bucket) {
  page.on('pageerror', (e) => bucket.push('pageerror: ' + (e && e.message)));
  page.on('console', (m) => {
    if (m.type() === 'error') bucket.push('console.error: ' + m.text());
  });
}

async function waitFor(fn, timeoutMs = 6000, step = 100) {
  const t0 = Date.now();
  let last = null;
  while (Date.now() - t0 < timeoutMs) {
    try {
      last = await fn();
      if (last && last.ok) return last;
    } catch (e) {
      last = { ok: false, err: String(e && e.message) };
    }
    await sleep(step);
  }
  return last || { ok: false };
}

// —— 阶段 A：正常实时路径（含自动播放豁免，等价于用户点击后的状态） ——
async function phaseA() {
  console.log('\n=== Phase A · 实时路径（真实点击入山 → 换候/点水/静音/切后台/停/再入山/销毁）===');
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--hide-scrollbars'],
  });
  const ctxB = await browser.newContext();
  const page = await ctxB.newPage();
  page.setDefaultTimeout(30000);
  const errs = [];
  installErrorCapture(page, errs);
  const phase = { checks: [], snapshots: [], errs };
  report.phases.A = phase;
  const snap = async (label) => {
    const st = await page.evaluate(() => (window.__lab ? window.__lab.liveState() : null));
    phase.snapshots.push({ label, t: Date.now(), state: st });
    return st;
  };
  const ck = (name, ok, detail) => {
    check(name, ok, detail);
    phase.checks.push({ name, ok: !!ok, detail: String(detail || '') });
  };

  try {
    await page.goto(LAB_URL, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 15000 });
    await page.evaluate(() => {
      window.__errs = [];
      window.addEventListener('error', (e) => window.__errs.push('error: ' + (e.message || e.type)));
      window.addEventListener('unhandledrejection', (e) => window.__errs.push('unhandledrejection: ' + ((e.reason && e.reason.message) || e.reason)));
    });
    ck('lab ready & createSoundscape exported', await page.evaluate(() => typeof window.__lab.liveCreate === 'function' && window.__lab.TERMS.length === 24), '24 terms');

    // --- 1) start 之前：setTerm / tap 必须安全（不抛错、不建 context、无事件） ---
    await page.evaluate(() => window.__lab.liveCreate());
    await page.evaluate(() => window.__lab.liveSetTerm('yushui', { instant: true }));
    await page.evaluate(() => window.__lab.liveTap('water'));
    await page.evaluate(() => window.__lab.liveTap('tree'));
    const s0 = await snap('pre-start');
    ck('setTerm/tap before start: no ctx, no events, no throw', s0 && s0.term === 'yushui' && s0.events === 0 && s0.ctxState === 'none' && s0.started === false, JSON.stringify({ term: s0 && s0.term, ctx: s0 && s0.ctxState, events: s0 && s0.events }));

    // --- 2) 真实点击「入山」 ---
    await page.click('#btn-live-start');
    const up = await waitFor(async () => {
      const st = await page.evaluate(() => window.__lab.liveState());
      return { ok: !!(st && st.running && st.ctxState === 'running'), st };
    }, 6000);
    ck('real click on 入山 → ctx running', !!up.ok, JSON.stringify({ ctx: up.st && up.st.ctxState, running: up.st && up.st.running, term: up.st && up.st.term }));
    const t0 = Date.now();
    // 采样 4.2s：验证事件在持续生成、currentTime 在走
    const samples = [];
    for (let i = 0; i < 9; i++) {
      await sleep(500);
      const st = await page.evaluate(() => window.__lab.liveState());
      samples.push({ dt: ((Date.now() - t0) / 1000).toFixed(1), events: st.events, ct: +st.currentTime.toFixed(2), cache: st.cacheSize, tick: st.timers.tick, err: st.lastError });
    }
    phase.samples = samples;
    const ev0 = samples[0].events;
    const evLast = samples[samples.length - 1].events;
    ck('events flowing after start', evLast > 0 && samples.every((s) => !s.err), `events ${ev0}→${evLast} in ${samples[samples.length - 1].dt}s; cache=${samples[samples.length - 1].cache}; tick=${samples[samples.length - 1].tick}`);
    ck('context clock advancing', samples[samples.length - 1].ct > samples[0].ct + 2.5, `currentTime ${samples[0].ct}→${samples[samples.length - 1].ct}`);

    // --- 3) 换候（非 instant：2.4s 交叉淡化 + 轻钟），再换一次 ---
    const beforeTerm = await snap('before-setTerm');
    await page.evaluate(() => window.__lab.liveSetTerm('qingming'));
    await sleep(900);
    const midTerm = await snap('setTerm+0.9s');
    await sleep(2200);
    const afterTerm = await snap('setTerm+3.1s');
    ck('setTerm qingming applied & events continue (bell + notes)', afterTerm.term === 'qingming' && afterTerm.events > beforeTerm.events && afterTerm.running, `term=${afterTerm.term}, events ${beforeTerm.events}→${afterTerm.events}, running=${afterTerm.running}`);
    ck('setTerm mid-fade: still running', midTerm.running === true && midTerm.ctxState === 'running', `running=${midTerm.running}`);
    await page.evaluate(() => window.__lab.liveSetTerm('xiazhi'));
    await sleep(2800);
    const afterTerm2 = await snap('setTerm xiazhi +2.8s');
    ck('second setTerm xiazhi applied', afterTerm2.term === 'xiazhi' && afterTerm2.running && afterTerm2.events > afterTerm.events, `term=${afterTerm2.term}, events ${afterTerm.events}→${afterTerm2.events}`);
    // instant 换候
    await page.evaluate(() => window.__lab.liveSetTerm('daxue', { instant: true }));
    await sleep(900);
    const afterInstant = await snap('setTerm instant daxue');
    ck('setTerm instant works', afterInstant.term === 'daxue' && afterInstant.running, `term=${afterInstant.term}`);

    // --- 4) tap 三种交互（water=双滴 +2；tree=木/叶/磬 +2；other=轻 tick +1） ---
    await sleep(600);
    const bTap = await snap('before-tap');
    await page.evaluate(() => window.__lab.liveTap('water'));
    await sleep(450);
    const aWater = await snap('tap water');
    await page.evaluate(() => window.__lab.liveTap('tree'));
    await sleep(450);
    const aTree = await snap('tap tree');
    await page.evaluate(() => window.__lab.liveTap('other'));
    await sleep(450);
    const aOther = await snap('tap other');
    const dWater = aWater.events - bTap.events;
    const dTree = aTree.events - aWater.events;
    const dOther = aOther.events - aTree.events;
    ck('tap(water) spawns droplet(s)', dWater >= 1, `Δevents=${dWater}`);
    ck('tap(tree) spawns rustle/chime', dTree >= 1, `Δevents=${dTree}`);
    ck('tap(other) spawns tick', dOther >= 1, `Δevents=${dOther}`);

    // --- 5) 静音 / 恢复；静音时 tap 被忽略 ---
    const mMute = await page.evaluate(() => window.__lab.liveSetMuted(true));
    const isM1 = await page.evaluate(() => window.__lab.liveIsMuted());
    await sleep(500);
    const stMuted = await snap('muted');
    // control window: ambient scheduler events still count while muted, so
    // compare the tap window against a quiet 450 ms control window instead of
    // assuming the scheduler is silent. Four taps would add >=4 events if the
    // mute guard were missing; the guard makes the delta match ambient noise.
    await sleep(450);
    const stMutedCtrl = await snap('muted-control');
    const ambient = stMutedCtrl.events - stMuted.events;
    const evBeforeMuteTap = stMutedCtrl.events;
    await page.evaluate(async () => { for (let i = 0; i < 4; i++) await window.__lab.liveTap('water'); });
    await sleep(450);
    const stMutedTap = await snap('muted+tap');
    const mutedTapDelta = stMutedTap.events - evBeforeMuteTap;
    ck('setMuted(true) → isMuted true / state.muted true', mMute === true && isM1 === true && stMuted.muted === true, `muted=${stMuted.muted}`);
    ck('tap ignored while muted', mutedTapDelta <= Math.max(1, ambient + 1), `4 taps Δevents=${mutedTapDelta} (ambient control Δ=${ambient})`);
    const mUnmute = await page.evaluate(() => window.__lab.liveSetMuted(false));
    const isM2 = await page.evaluate(() => window.__lab.liveIsMuted());
    await sleep(1400);
    const stUnmuted = await snap('unmuted');
    ck('setMuted(false) → unmuted & events resume', mUnmute === false && isM2 === false && stUnmuted.muted === false && stUnmuted.events > stMutedTap.events, `events ${stMutedTap.events}→${stUnmuted.events}`);

    // --- 6) 切后台：先尝试真实切标签页，不行再降级为 visibility 覆盖 ---
    let visMode = 'real-tab';
    const page2 = await ctxB.newPage();
    await page2.goto('about:blank');
    await page2.bringToFront();
    await sleep(1000);
    let h = await page.evaluate(() => ({ vis: document.visibilityState, hidden: document.hidden, st: window.__lab.liveState() }));
    if (!(h.hidden || h.vis === 'hidden')) {
      visMode = 'override';
      await page2.close();
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await sleep(1100);
      h = await page.evaluate(() => ({ vis: document.visibilityState, hidden: document.hidden, st: window.__lab.liveState() }));
    }
    phase.visibilityMode = visMode;
    note(`visibility mode: ${visMode}`);
    const hEv0 = h.st.events;
    await sleep(1400);
    const h2 = await page.evaluate(() => ({ st: window.__lab.liveState() }));
    ck('page hidden → scheduler stops, master fades, ctx suspends (after ~0.44s)', h.st.hidden === true && h.st.running === false && h.st.ctxState === 'suspended' && h.st.timers.tick === false, `hidden=${h.st.hidden}, running=${h.st.running}, ctx=${h.st.ctxState}, tick=${h.st.timers.tick}`);
    ck('no events generated while hidden', h2.st.events === hEv0, `events ${hEv0}→${h2.st.events} over 1.4s`);
    // 恢复前台
    if (visMode === 'real-tab') {
      await page.bringToFront();
    } else {
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
        document.dispatchEvent(new Event('visibilitychange'));
      });
    }
    const back = await waitFor(async () => {
      const st = await page.evaluate(() => window.__lab.liveState());
      return { ok: !!(st && st.hidden === false && st.running === true && st.ctxState === 'running'), st };
    }, 5000);
    await sleep(2200);
    const back2 = await snap('visible+2.2s');
    ck('page visible again → resumes & events continue', !!back.ok && back2.events > h2.st.events, `running=${back.st && back.st.running}, ctx=${back.st && back.st.ctxState}, events ${h2.st.events}→${back2.events}`);

    // --- 7) stop：淡出 + 挂起 + 清定时器；重复 stop 安全 ---
    const beforeStop = await snap('before-stop');
    await page.evaluate(() => window.__lab.liveStop());
    await page.evaluate(() => window.__lab.liveStop()); // 幂等
    await sleep(1400);
    const stopped = await snap('stopped+1.4s');
    const evS0 = stopped.events;
    await sleep(700);
    const stopped2 = await snap('stopped+2.1s');
    ck('stop() → started/running false, ctx suspended, tick timer cleared', stopped.started === false && stopped.running === false && stopped.ctxState === 'suspended' && stopped.timers.tick === false, JSON.stringify({ started: stopped.started, running: stopped.running, ctx: stopped.ctxState, tick: stopped.timers.tick }));
    ck('no events after stop', stopped2.events === evS0, `events ${evS0}→${stopped2.events}`);
    ck('events before stop were flowing', beforeStop.events > 0, `events=${beforeStop.events}`);

    // --- 8) 再次 start（从挂起恢复） ---
    await page.evaluate(() => window.__lab.liveStart());
    const reUp = await waitFor(async () => {
      const st = await page.evaluate(() => window.__lab.liveState());
      return { ok: !!(st && st.running && st.started && st.ctxState === 'running'), st };
    }, 5000);
    await sleep(2200);
    const re2 = await snap('restart+2.2s');
    ck('restart() after stop → running & events resume', !!reUp.ok && re2.events > stopped2.events, `ctx=${reUp.st && reUp.st.ctxState}, events ${stopped2.events}→${re2.events}`);

    // --- 9) 快速连续换候（churn）不崩、不遗留 ---
    for (const id of ['lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu']) {
      await page.evaluate((t) => window.__lab.liveSetTerm(t), id);
      await sleep(110);
    }
    await page.evaluate(() => window.__lab.liveSetTerm('guyu', { instant: true }));
    await sleep(1600);
    const churn = await snap('after-churn');
    ck('rapid setTerm churn: term correct, still running, no error', churn.term === 'guyu' && churn.running && churn.ctxState === 'running' && !churn.lastError, `term=${churn.term}, events=${churn.events}, lastError=${churn.lastError}`);

    // --- 10) dispose：关闭 context、清定时器；dispose 后 API 安全；start 拒绝可被捕获 ---
    await page.evaluate(() => window.__lab.liveDispose());
    await sleep(700);
    const disp = await snap('disposed+0.7s');
    const rDisposed = await page.evaluate(async () => {
      try {
        await window.__lab.liveStart();
        return { ok: true };
      } catch (e) {
        return { ok: false, msg: String((e && e.message) || e) };
      }
    });
    await page.evaluate(async () => {
      await window.__lab.liveTap('water');
      await window.__lab.liveSetTerm('lichun');
      window.__lab.liveSetMuted(true);
      window.__lab.liveDispose();
    });
    await sleep(900);
    const disp2 = await snap('disposed+1.6s');
    ck('dispose() → disposed true, ctx closed, timers cleared', disp.disposed === true && disp.ctxState === 'closed' && disp.timers.tick === false && disp.timers.suspend === false, JSON.stringify({ disposed: disp.disposed, ctx: disp.ctxState, timers: disp.timers }));
    ck('start() after dispose rejects with readable error (catchable, not uncaught)', rDisposed.ok === false && /disposed/.test(rDisposed.msg || ''), rDisposed.msg || 'resolved?!');
    ck('tap/setTerm/setMuted/dispose after dispose are safe no-ops', disp2.disposed === true && disp2.events === disp.events, `events ${disp.events}→${disp2.events}`);

    // --- 11) 销毁后重新创建并 start（页面里重新入山） ---
    await page.evaluate(() => window.__lab.liveCreate());
    await page.click('#btn-live-start');
    const fresh = await waitFor(async () => {
      const st = await page.evaluate(() => window.__lab.liveState());
      return { ok: !!(st && st.running && st.ctxState === 'running' && st.events > 0), st };
    }, 6000);
    ck('fresh soundscape after dispose: click 入山 → running & events', !!fresh.ok, JSON.stringify({ ctx: fresh.st && fresh.st.ctxState, events: fresh.st && fresh.st.events }));
    await page.evaluate(() => window.__lab.liveDispose());
    await sleep(500);

    // --- 12) 无未捕获错误 ---
    const uncaught = await page.evaluate(() => window.__errs || []);
    const pageErrs = [...errs];
    phase.uncaught = uncaught;
    phase.pageErrors = pageErrs;
    ck('no console errors / pageerrors / unhandled rejections in phase A', uncaught.length === 0 && pageErrs.length === 0, JSON.stringify({ uncaught, pageErrs }).slice(0, 300));
  } catch (e) {
    phase.fatal = String((e && e.stack) || e);
    ck('phase A completed without harness exception', false, String((e && e.message) || e));
  } finally {
    report.phases.A.errs = errs;
    await browser.close();
  }
}

// —— 阶段 B：默认自动播放策略（无手势调用 start() 的行为 + 真实点击后恢复） ——
async function phaseB() {
  console.log('\n=== Phase B · 无手势 start() 的守卫（默认 autoplay 策略）===');
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--mute-audio', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  const errs = [];
  installErrorCapture(page, errs);
  const phase = { checks: [], errs, pageWarnings: [] };
  report.phases.B = phase;
  page.on('console', (m) => {
    if (m.type() === 'warning') phase.pageWarnings.push(m.text());
  });
  const ck = (name, ok, detail) => {
    check(name, ok, detail);
    phase.checks.push({ name, ok: !!ok, detail: String(detail || '') });
  };
  const snap = async (label) => {
    const st = await page.evaluate(() => (window.__lab ? window.__lab.liveState() : null));
    phase.snapshots = phase.snapshots || [];
    phase.snapshots.push({ label, state: st });
    return st;
  };
  try {
    await page.goto(LAB_URL, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 15000 });
    await page.evaluate(() => {
      window.__errs = [];
      window.addEventListener('error', (e) => window.__errs.push('error: ' + (e.message || e.type)));
      window.addEventListener('unhandledrejection', (e) => window.__errs.push('unhandledrejection: ' + ((e.reason && e.reason.message) || e.reason)));
    });
    await page.evaluate(() => window.__lab.liveCreate());
    await page.evaluate(() => window.__lab.liveSetTerm('daxue', { instant: true }));
    // 无手势直接 start()：不让 evaluate 等待它（可能一直 pending），记录其 Promise 结果
    await page.evaluate(() => {
      window.__startP = window.__lab.liveStart().then(
        () => 'resolved',
        (e) => 'rejected: ' + ((e && e.message) || e)
      );
    });
    await sleep(1200);
    const sNoGesture = await snap('start-no-gesture+1.2s');
    note(`no-gesture start(): ctx=${sNoGesture && sNoGesture.ctxState}, running=${sNoGesture && sNoGesture.running}, started=${sNoGesture && sNoGesture.started}, events=${sNoGesture && sNoGesture.events}`);
    phase.noGestureState = sNoGesture;
    // 不强制要求一定是 suspended（不同 Chrome/平台 headless 可能自动放行）；只要求：不抛未捕获错误、状态自洽。
    ck('start() without gesture: no uncaught error / no crash', (await page.evaluate(() => window.__errs || [])).length === 0 && sNoGesture && sNoGesture.disposed === false, JSON.stringify({ ctx: sNoGesture && sNoGesture.ctxState, errs: await page.evaluate(() => window.__errs || []) }));
    if (sNoGesture && sNoGesture.ctxState === 'suspended') {
      ck('headless default policy blocks autoplay → ctx stays suspended until gesture (guard path exercised)', sNoGesture.started === true, `started=${sNoGesture.started}, running=${sNoGesture.running}`);
    } else {
      note('headless auto-allowed AudioContext without gesture (platform-dependent); guard path not exercised here');
    }
    // 真实点击后应能出声 / 保持 running
    await page.click('#btn-live-start');
    const up = await waitFor(async () => {
      const st = await page.evaluate(() => window.__lab.liveState());
      return { ok: !!(st && st.ctxState === 'running' && st.events > 0), st };
    }, 7000);
    const pRes = await page.evaluate(() => (window.__startP ? window.__startP : 'n/a'));
    await sleep(1400);
    const after = await snap('after-click+1.4s');
    ck('real click after pending start() → ctx running & events', !!up.ok && after.running === true, JSON.stringify({ ctx: after.ctxState, events: after.events, startPromise: pRes }));
    ck('pending/rejected start() promise settles cleanly', pRes === 'resolved' || /rejected/.test(String(pRes)), String(pRes));
    ck('no uncaught errors after gesture', (await page.evaluate(() => window.__errs || [])).length === 0, JSON.stringify(await page.evaluate(() => window.__errs || [])));
    await page.evaluate(() => window.__lab.liveDispose());
    await sleep(600);
  } catch (e) {
    phase.fatal = String((e && e.stack) || e);
    ck('phase B completed without harness exception', false, String((e && e.message) || e));
  } finally {
    phase.errs = errs;
    await browser.close();
  }
}

console.log('山岁 · 实时音景自检 / SHANSUI realtime audio self-check');
await phaseA();
await phaseB();

report.finishedAt = new Date().toISOString();
report.fails = fails;
report.total = report.checks.length;
fs.writeFileSync(path.join(OUT, 'livecheck.json'), JSON.stringify(report, null, 2));
const lines = [];
lines.push(`SHANSUI live audio self-check · ${report.startedAt}`);
for (const c of report.checks) lines.push(`[${c.ok ? 'PASS' : 'FAIL'}] ${c.name}${c.detail ? ' — ' + c.detail : ''}`);
lines.push(`TOTAL ${report.total} · FAIL ${fails}`);
fs.writeFileSync(path.join(OUT, 'livecheck.log'), lines.join('\n') + '\n');
console.log(`\n===== livecheck: ${report.total - fails}/${report.total} PASS, ${fails} FAIL =====`);
console.log('log → previews/audio/livecheck.log, json → previews/audio/livecheck.json');
process.exit(fails ? 1 : 0);
