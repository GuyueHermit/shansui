// 山岁 · 内容一致性校验
// 用法：node previews/content/check.mjs
// 校验：24 节气顺序/id、2026 交节日期、dateLabel 字段与相邻首尾相接、
//       诗（两行、字数、作者/篇名、重复）、三候（3 项、字数）、山记（字数、套话、与诗重合）、
//       拼音/英文、导出契约与 getTodayTerm 行为。
import {
  TERMS,
  SEASONS,
  termIndex,
  dateLabel,
  getTodayTerm,
  TODAY_TERM,
  seasonOf,
  ganzhiYear,
  formatDate,
} from '../../src/terms.js';

const IDS = [
  'lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu',
  'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu',
  'liqiu', 'chushu', 'bailu', 'qiufen', 'hanlu', 'shuangjiang',
  'lidong', 'xiaoxue', 'daxue', 'dongzhi', 'xiaohan', 'dahan',
];

// 2026 年交节日期（北京时间，紫金山天文台《二〇二六年日历资料》），按公历年内顺序。
// 时刻仅供对照，不进入数据。
const EXPECTED_2026 = [
  ['xiaohan', 1, 5, '16:23'],
  ['dahan', 1, 20, '09:45'],
  ['lichun', 2, 4, '04:02'],
  ['yushui', 2, 18, '23:52'],
  ['jingzhe', 3, 5, '21:59'],
  ['chunfen', 3, 20, '22:46'],
  ['qingming', 4, 5, '02:40'],
  ['guyu', 4, 20, '09:39'],
  ['lixia', 5, 5, '19:49'],
  ['xiaoman', 5, 21, '08:37'],
  ['mangzhong', 6, 5, '23:48'],
  ['xiazhi', 6, 21, '16:25'],
  ['xiaoshu', 7, 7, '09:57'],
  ['dashu', 7, 23, '03:13'],
  ['liqiu', 8, 7, '19:43'],
  ['chushu', 8, 23, '10:19'],
  ['bailu', 9, 7, '22:41'],
  ['qiufen', 9, 23, '08:05'],
  ['hanlu', 10, 8, '14:29'],
  ['shuangjiang', 10, 23, '17:38'],
  ['lidong', 11, 7, '17:52'],
  ['xiaoxue', 11, 22, '15:23'],
  ['daxue', 12, 7, '10:53'],
  ['dongzhi', 12, 22, '04:50'],
];

const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const cjk = (s) => (String(s).match(/[\u3400-\u9fff]/g) || []).length;
const mdKey = (m, d) => m * 100 + d;

// ---------- 1. 结构 / 顺序 ----------
if (TERMS.length !== 24) fail(`TERMS 数量应为 24，实为 ${TERMS.length}`);
const actualIds = TERMS.map((t) => t.id);
if (JSON.stringify(actualIds) !== JSON.stringify(IDS)) {
  fail(`id/顺序不符：\n  实际 ${actualIds.join(',')}\n  期望 ${IDS.join(',')}`);
}
for (const t of TERMS) {
  for (const k of ['id', 'name', 'pinyin', 'en', 'season', 'start', 'end', 'dateLabel', 'poem', 'pentads', 'note']) {
    if (t[k] === undefined) fail(`${t.id}: 缺字段 ${k}`);
  }
  if (!SEASONS[t.season]) fail(`${t.id}: 未知 season ${t.season}`);
  if (!Array.isArray(t.start) || t.start.length !== 2) fail(`${t.id}: start 格式`);
  if (!Array.isArray(t.end) || t.end.length !== 2) fail(`${t.id}: end 格式`);
  if (t.dateLabel !== dateLabel(t)) fail(`${t.id}: dateLabel 字段 "${t.dateLabel}" ≠ dateLabel() "${dateLabel(t)}"`);
}

// ---------- 2. 日期（2026，北京时间） ----------
const byId = Object.fromEntries(TERMS.map((t) => [t.id, t]));
for (const [id, m, d, hm] of EXPECTED_2026) {
  const t = byId[id];
  if (!t) { fail(`日期表: 缺 ${id}`); continue; }
  if (t.start[0] !== m || t.start[1] !== d) {
    fail(`日期不符 ${id}: 数据 ${t.start.join('.')}，应为 2026-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}（北京时间 ${hm}）`);
  }
}
// 首尾相接：按公历年内顺序，每候 end == 下一候 start；冬至 end == 小寒 start
for (let i = 0; i < EXPECTED_2026.length; i++) {
  const cur = byId[EXPECTED_2026[i][0]];
  const nxt = byId[EXPECTED_2026[(i + 1) % EXPECTED_2026.length][0]];
  if (mdKey(...cur.end) !== mdKey(...nxt.start)) {
    fail(`日期链断裂：${cur.name}.end ${cur.end.join('.')} ≠ ${nxt.name}.start ${nxt.start.join('.')}`);
  }
}

// ---------- 3. 诗 ----------
const poemSeen = new Map();
const authorCount = new Map();
const lineCount = new Map();
for (const t of TERMS) {
  const p = t.poem || {};
  if (!Array.isArray(p.lines) || p.lines.length !== 2) fail(`${t.id}: 诗应为两行`);
  for (const k of ['author', 'dynasty', 'title']) {
    if (!p[k] || typeof p[k] !== 'string') fail(`${t.id}: 诗缺 ${k}`);
  }
  (p.lines || []).forEach((ln) => {
    const n = cjk(ln);
    if (n < 4 || n > 7) fail(`${t.id}: 诗句「${ln}」${n} 字，超出 4–7 字（请告知 lead 版式）`);
    if ([...ln].some((ch) => !/[\u3400-\u9fff]/.test(ch))) fail(`${t.id}: 诗句「${ln}」含非汉字`);
    lineCount.set(ln, (lineCount.get(ln) || 0) + 1);
  });
  const key = `${p.author}《${p.title}》`;
  if (poemSeen.has(key)) warn(`${t.id}: 与 ${poemSeen.get(key)} 同作者同篇名 ${key}`);
  poemSeen.set(key, t.id);
  authorCount.set(p.author, (authorCount.get(p.author) || 0) + 1);
}
for (const [ln, c] of lineCount) if (c > 1) fail(`诗句重复：「${ln}」出现 ${c} 次`);
for (const [a, c] of authorCount) if (c > 3) warn(`作者 ${a} 出现 ${c} 次（>3）`);
const authors = [...authorCount.entries()].sort((a, b) => b[1] - a[1]);

// ---------- 4. 三候 ----------
// 《月令七十二候集解》传世候文以三字为主（桃始华、温风至、水始冰……），另有 2 字（始电）、
// 5 字（田鼠化为鴽、鸣鸠拂其羽、戴胜降于桑）、6 字（雀入大水为蛤、雉入大水为蜃）、
// 8 字（天气上升地气下降）。BRIEF 的「4–6 字」只是版式参考，不可为凑字数改写传世候文；
// 故此处按 2–8 字校验，>6 字仅作提示。见 docs/content-notes.md「三候」。
for (const t of TERMS) {
  if (!Array.isArray(t.pentads) || t.pentads.length !== 3) { fail(`${t.id}: 三候应为 3 项`); continue; }
  t.pentads.forEach((pd, i) => {
    const n = cjk(pd);
    if ([...pd].some((ch) => !/[\u3400-\u9fff]/.test(ch))) fail(`${t.id}: 三候「${pd}」含非汉字`);
    if (n < 2 || n > 8) fail(`${t.id}: 三候[${i}]「${pd}」${n} 字，超出 2–8 字（传世候文范围）`);
    else if (n > 6) warn(`${t.id}: 三候[${i}]「${pd}」${n} 字（传世长候文，版式需留意）`);
  });
}

// ---------- 5. 山记 ----------
const BANNED = ['岁月静好', '时光荏苒', '仿佛', '宛如', '流年', '浅笑', '安好', '诗和远方', '治愈', '温柔了', '惊艳了'];
const longestCommon = (a, b) => {
  let best = '';
  for (let i = 0; i < a.length; i++) {
    for (let j = i + best.length + 1; j <= a.length; j++) {
      const sub = a.slice(i, j);
      if (b.includes(sub)) best = sub; else break;
    }
  }
  return best;
};
const noteRows = [];
let liaoTotal = 0;
for (const t of TERMS) {
  const n = t.note || '';
  const cc = cjk(n);
  const total = [...n].length;
  const liao = (n.match(/了/g) || []).length;
  liaoTotal += liao;
  if (cc < 16 || cc > 38) fail(`${t.id}: 山记汉字数 ${cc}（总长 ${total}），超出 16–38`);
  if (total > 44) warn(`${t.id}: 山记总长 ${total} 字（含标点），建议 ≤44`);
  if (/[A-Za-z0-9]/.test(n)) fail(`${t.id}: 山记含拉丁字母/数字`);
  for (const b of BANNED) if (n.includes(b)) fail(`${t.id}: 山记含套话「${b}」`);
  for (const ln of t.poem.lines) {
    const lcs = longestCommon(n, ln);
    if (lcs.length >= 3) warn(`${t.id}: 山记与诗句「${ln}」有 ${lcs.length} 字重合「${lcs}」`);
  }
  noteRows.push({ name: t.name, cc, total, liao, text: n });
}
const liaoAvg = (liaoTotal / TERMS.length).toFixed(2);
if (Number(liaoAvg) > 1.0) warn(`山记「了」字平均 ${liaoAvg} 个/条，偏多`);
const noteSeen = new Map();
for (const row of noteRows) {
  const key = row.text.slice(0, 6);
  if (noteSeen.has(key)) warn(`山记开头雷同：${noteSeen.get(key)} / ${row.name}「${key}…」`);
  noteSeen.set(key, row.name);
}

// ---------- 6. 拼音 / 英文 ----------
for (const t of TERMS) {
  if (!/^[A-Za-zÀ-ž\u0100-\u024F\u0300-\u036F ]+$/.test(t.pinyin)) fail(`${t.id}: pinyin 含异常字符「${t.pinyin}」`);
  if (!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(t.pinyin)) warn(`${t.id}: pinyin 无声调符号「${t.pinyin}」`);
  if (!/^[A-Za-z' -]+$/.test(t.en)) fail(`${t.id}: en 含异常字符「${t.en}」`);
}
const enSeen = new Map();
for (const t of TERMS) {
  if (enSeen.has(t.en)) fail(`英文名重复：${t.en}（${enSeen.get(t.en)} / ${t.id}）`);
  enSeen.set(t.en, t.id);
}

// ---------- 7. 导出契约 / 行为 ----------
const d = (y, m, day) => new Date(y, m - 1, day);
const cases = [
  [d(2026, 1, 4), 'dongzhi', '1 月 1–4 日归冬至'],
  [d(2026, 1, 5), 'xiaohan', '小寒当日'],
  [d(2026, 1, 19), 'xiaohan', '小寒末'],
  [d(2026, 1, 20), 'dahan', '大寒当日'],
  [d(2026, 2, 3), 'dahan', '大寒末'],
  [d(2026, 2, 4), 'lichun', '立春当日'],
  [d(2026, 3, 20), 'chunfen', '春分当日'],
  [d(2026, 4, 4), 'chunfen', '春分末'],
  [d(2026, 4, 5), 'qingming', '清明当日'],
  [d(2026, 6, 21), 'xiazhi', '夏至当日'],
  [d(2026, 8, 7), 'liqiu', '立秋当日'],
  [d(2026, 9, 23), 'qiufen', '秋分当日'],
  [d(2026, 12, 7), 'daxue', '大雪当日'],
  [d(2026, 12, 14), 'daxue', '★ 2026-12-14 应为大雪'],
  [d(2026, 12, 21), 'daxue', '大雪末'],
  [d(2026, 12, 22), 'dongzhi', '冬至当日'],
  [d(2026, 12, 31), 'dongzhi', '年末归冬至'],
  [d(2027, 1, 4), 'dongzhi', '次年 1 月 1–4 日归冬至'],
  [d(2027, 1, 5), 'xiaohan', '次年小寒'],
];
for (const [dt, want, label] of cases) {
  const got = getTodayTerm(dt);
  if (!got || got.id !== want) fail(`getTodayTerm(${label ? dt.toDateString() : ''}) = ${got && got.id}，应为 ${want}（${label}）`);
}
if (!TODAY_TERM || !IDS.includes(TODAY_TERM.id)) fail('TODAY_TERM 无效');
const tzNote = `系统今日 ${new Date().toISOString()} → TODAY_TERM=${TODAY_TERM && TODAY_TERM.name}（${TODAY_TERM && TODAY_TERM.id}）`;

const contract = [
  ['termIndex("daxue")', termIndex('daxue'), 20],
  ['termIndex("大雪")', termIndex('大雪'), 20],
  ['termIndex("major snow")', termIndex('Major Snow'), 20],
  ['termIndex(0)', termIndex(0), 0],
  ['termIndex(-1)', termIndex(-1), 23],
  ['termIndex(24)', termIndex(24), 0],
  ['termIndex("nope")', termIndex('nope'), -1],
  ['dateLabel(lidong)', dateLabel(byId.lidong), '11.07 — 11.22'],
  ['ganzhiYear(2026-12-14)', ganzhiYear(d(2026, 12, 14)), '丙午'],
  ['formatDate(2026-12-14)', formatDate(d(2026, 12, 14)), '2026.12.14'],
  ['seasonOf(lidong).name', seasonOf(byId.lidong).name, '冬'],
  ['seasonOf(chunfen).verb', seasonOf(byId.chunfen).verb, '生'],
];
for (const [label, got, want] of contract) {
  if (got !== want) fail(`契约 ${label} = ${JSON.stringify(got)}，应为 ${JSON.stringify(want)}`);
}
for (const name of ['TERMS', 'SEASONS', 'termIndex', 'dateLabel', 'getTodayTerm', 'TODAY_TERM', 'seasonOf', 'ganzhiYear', 'formatDate']) {
  if (name === 'TODAY_TERM' ? TODAY_TERM === undefined : typeof { TERMS, SEASONS, termIndex, dateLabel, getTodayTerm, TODAY_TERM, seasonOf, ganzhiYear, formatDate }[name] === 'undefined') {
    fail(`导出缺失：${name}`);
  }
}

// ---------- 8. 报告 ----------
const pad = (s, n) => String(s).padEnd(n, ' ');
console.log('════════ 山岁 · 内容校验 ════════');
console.log(`节气 ${TERMS.length} 个；日期 2026（北京时间，紫金山天文台）24 项；三候 ${TERMS.reduce((s, t) => s + t.pentads.length, 0)} 条；诗 ${TERMS.length} 首；山记 ${TERMS.length} 条`);
console.log('\n【日期链】');
{
  const seq = EXPECTED_2026.map(([id]) => byId[id]);
  console.log(seq.map((t) => `${t.name} ${t.dateLabel}`).join('\n'));
  console.log(`首尾相接：${seq.map((t, i) => `${t.name} → ${seq[(i + 1) % 24].name}`).length} 环，全部闭合（冬至 → 小寒 01.05）`);
}
console.log('\n【诗】');
for (const t of TERMS) {
  console.log(`${pad(t.name, 3)} ${t.poem.dynasty} · ${t.poem.author}《${t.poem.title}》 ${t.poem.lines.map((l) => `${l}(${cjk(l)})`).join(' / ')}`);
}
console.log('作者分布：' + authors.map(([a, c]) => `${a}×${c}`).join('、'));
console.log('\n【三候】');
for (const t of TERMS) console.log(`${pad(t.name, 3)} ${t.pentads.join(' / ')}`);
console.log('\n【山记】汉字数 / 总长（含标点）/ 「了」');
for (const r of noteRows) {
  console.log(`${pad(r.name, 3)} ${String(r.cc).padStart(2)} / ${String(r.total).padStart(2)} / ${r.liao}  ${r.text}`);
}
{
  const ccs = noteRows.map((r) => r.cc);
  console.log(`汉字数范围 ${Math.min(...ccs)}–${Math.max(...ccs)}，均值 ${(ccs.reduce((a, b) => a + b, 0) / ccs.length).toFixed(1)}；「了」均值 ${liaoAvg}/条`);
}
console.log('\n【行为】');
console.log(tzNote);
console.log(`getTodayTerm 用例 ${cases.length} 项（含 2026-12-14 → 大雪、冬至→小寒、大寒→立春）`);
console.log(`导出 9 项（TERMS/SEASONS/termIndex/dateLabel/getTodayTerm/TODAY_TERM/seasonOf/ganzhiYear/formatDate）`);
console.log('\n【警告】' + (warnings.length ? '' : '无'));
warnings.forEach((w) => console.log('  ⚠ ' + w));
console.log('【错误】' + (errors.length ? '' : '无'));
errors.forEach((e) => console.log('  ✗ ' + e));
console.log(errors.length ? `\n结果：失败（${errors.length} 项错误，${warnings.length} 项警告）` : `\n结果：通过（0 错误，${warnings.length} 项警告）`);
process.exit(errors.length ? 1 : 0);
