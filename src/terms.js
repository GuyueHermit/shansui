// 山岁 · 二十四节气内容数据
// 诗：公有领域古典诗词，作者、篇名与文字经校订；来源与考异见 docs/content-notes.md。
// 三候：传统物候（《月令七十二候集解》一系，取现代通行写法）。
// 山记：为本作原创的现代短文，与栖云山、忘归亭、老树、小舟、湖、灯、石阶同一世界。
// 日期为 2026 年交节日期（北京时间，紫金山天文台《二〇二六年日历资料》）；
// 相邻节气首尾相接，dateLabel 字段与 dateLabel(term) 一致。
// 注：数据由 content-curator 校订；修改前请同步 docs/content-notes.md。

export const TERMS = [
  {
    id: 'lichun',
    name: '立春',
    pinyin: 'Lì Chūn',
    en: 'Beginning of Spring',
    season: 'spring',
    start: [2, 4],
    end: [2, 18],
    dateLabel: '02.04 — 02.18',
    poem: {
      lines: ['律回岁晚冰霜少', '春到人间草木知'],
      author: '张栻',
      dynasty: '宋',
      title: '立春偶成',
    },
    pentads: ['东风解冻', '蛰虫始振', '鱼陟负冰'],
    note: '冰还在，水已经醒了。亭前那株老梅，先于山色开了一朵。',
  },
  {
    id: 'yushui',
    name: '雨水',
    pinyin: 'Yǔ Shuǐ',
    en: 'Rain Water',
    season: 'spring',
    start: [2, 18],
    end: [3, 5],
    dateLabel: '02.18 — 03.05',
    poem: {
      lines: ['天街小雨润如酥', '草色遥看近却无'],
      author: '韩愈',
      dynasty: '唐',
      title: '早春呈水部张十八员外',
    },
    pentads: ['獭祭鱼', '候雁北', '草木萌动'],
    note: '雨细得不成线，山被洗得更远。柳条先绿了，很浅，像刚调好的颜色还没敢往山上涂。',
  },
  {
    id: 'jingzhe',
    name: '惊蛰',
    pinyin: 'Jīng Zhé',
    en: 'Awakening of Insects',
    season: 'spring',
    start: [3, 5],
    end: [3, 20],
    dateLabel: '03.05 — 03.20',
    poem: {
      lines: ['微雨众卉新', '一雷惊蛰始'],
      author: '韦应物',
      dynasty: '唐',
      title: '观田家',
    },
    pentads: ['桃始华', '仓庚鸣', '鹰化为鸠'],
    note: '夜里第一声雷，从山那边滚过来。桃枝听见了，便亮了。',
  },
  {
    id: 'chunfen',
    name: '春分',
    pinyin: 'Chūn Fēn',
    en: 'Spring Equinox',
    season: 'spring',
    start: [3, 20],
    end: [4, 5],
    dateLabel: '03.20 — 04.05',
    poem: {
      lines: ['仲春初四日', '春色正中分'],
      author: '徐铉',
      dynasty: '宋',
      title: '春分日',
    },
    pentads: ['玄鸟至', '雷乃发声', '始电'],
    note: '昼夜各执一半。燕子剪开薄雾，把春天分成两行。',
  },
  {
    id: 'qingming',
    name: '清明',
    pinyin: 'Qīng Míng',
    en: 'Pure Brightness',
    season: 'spring',
    start: [4, 5],
    end: [4, 20],
    dateLabel: '04.05 — 04.20',
    poem: {
      lines: ['梨花风起正清明', '游子寻春半出城'],
      author: '吴惟信',
      dynasty: '宋',
      title: '苏堤清明即事',
    },
    pentads: ['桐始华', '田鼠化为鴽', '虹始见'],
    note: '雨落了一夜，白花瓣贴在石阶上。扫阶的人还没来，谁也没舍得踩。',
  },
  {
    id: 'guyu',
    name: '谷雨',
    pinyin: 'Gǔ Yǔ',
    en: 'Grain Rain',
    season: 'spring',
    start: [4, 20],
    end: [5, 5],
    dateLabel: '04.20 — 05.05',
    poem: {
      lines: ['谷雨春光晓', '山川黛色青'],
      author: '元稹',
      dynasty: '唐',
      title: '咏廿四气诗 · 谷雨三月中',
    },
    pentads: ['萍始生', '鸣鸠拂其羽', '戴胜降于桑'],
    note: '雨断断续续下了几天，新叶把山盖严了。小舟划过湖面，绿痕分开，半天才合上。',
  },
  {
    id: 'lixia',
    name: '立夏',
    pinyin: 'Lì Xià',
    en: 'Beginning of Summer',
    season: 'summer',
    start: [5, 5],
    end: [5, 21],
    dateLabel: '05.05 — 05.21',
    poem: {
      lines: ['绿树阴浓夏日长', '楼台倒影入池塘'],
      author: '高骈',
      dynasty: '唐',
      title: '山亭夏日',
    },
    pentads: ['蝼蝈鸣', '蚯蚓出', '王瓜生'],
    note: '蝉还没来，树影先厚了。亭子里的人，开始等一阵风。',
  },
  {
    id: 'xiaoman',
    name: '小满',
    pinyin: 'Xiǎo Mǎn',
    en: 'Grain Buds',
    season: 'summer',
    start: [5, 21],
    end: [6, 5],
    dateLabel: '05.21 — 06.05',
    poem: {
      lines: ['麦穗初齐稚子娇', '桑叶正肥蚕食饱'],
      author: '欧阳修',
      dynasty: '宋',
      title: '归田四时乐春夏二首 · 其二',
    },
    pentads: ['苦菜秀', '靡草死', '麦秋至'],
    note: '月亮落在湖心，不圆，也不缺。麦子在山外灌浆，有风经过，就低下去一片。',
  },
  {
    id: 'mangzhong',
    name: '芒种',
    pinyin: 'Máng Zhòng',
    en: 'Grain in Ear',
    season: 'summer',
    start: [6, 5],
    end: [6, 21],
    dateLabel: '06.05 — 06.21',
    poem: {
      lines: ['时雨及芒种', '四野皆插秧'],
      author: '陆游',
      dynasty: '宋',
      title: '时雨',
    },
    pentads: ['螳螂生', '鵙始鸣', '反舌无声'],
    note: '雨下得急，山外水田亮得晃眼。人弯着腰，一垄垄往后退；山这边，青苔爬上了石阶。',
  },
  {
    id: 'xiazhi',
    name: '夏至',
    pinyin: 'Xià Zhì',
    en: 'Summer Solstice',
    season: 'summer',
    start: [6, 21],
    end: [7, 7],
    dateLabel: '06.21 — 07.07',
    poem: {
      lines: ['昼晷已云极', '宵漏自此长'],
      author: '韦应物',
      dynasty: '唐',
      title: '夏至避暑北池',
    },
    pentads: ['鹿角解', '蜩始鸣', '半夏生'],
    note: '白天长到了尽头。日影停在阶前，久久不肯走。',
  },
  {
    id: 'xiaoshu',
    name: '小暑',
    pinyin: 'Xiǎo Shǔ',
    en: 'Minor Heat',
    season: 'summer',
    start: [7, 7],
    end: [7, 23],
    dateLabel: '07.07 — 07.23',
    poem: {
      lines: ['倏忽温风至', '因循小暑来'],
      author: '元稹',
      dynasty: '唐',
      title: '咏廿四气诗 · 小暑六月节',
    },
    pentads: ['温风至', '蟋蟀居宇', '鹰始鸷'],
    note: '风从湖面吹过来，连荷花都是温的。天黑以后，芦苇里亮起一盏盏小灯。',
  },
  {
    id: 'dashu',
    name: '大暑',
    pinyin: 'Dà Shǔ',
    en: 'Major Heat',
    season: 'summer',
    start: [7, 23],
    end: [8, 7],
    dateLabel: '07.23 — 08.07',
    poem: {
      lines: ['赤日几时过', '清风无处寻'],
      author: '曾几',
      dynasty: '宋',
      title: '大暑',
    },
    pentads: ['腐草为萤', '土润溽暑', '大雨时行'],
    note: '大雨来时，整座山都安静下来。只有雷声，替它说话。',
  },
  {
    id: 'liqiu',
    name: '立秋',
    pinyin: 'Lì Qiū',
    en: 'Beginning of Autumn',
    season: 'autumn',
    start: [8, 7],
    end: [8, 23],
    dateLabel: '08.07 — 08.23',
    poem: {
      lines: ['乳鸦啼散玉屏空', '一枕新凉一扇风'],
      author: '刘翰',
      dynasty: '宋',
      title: '立秋',
    },
    pentads: ['凉风至', '白露降', '寒蝉鸣'],
    note: '暑气没退，风先空了一点。石阶上落了第一片叶子，谁也没听见。',
  },
  {
    id: 'chushu',
    name: '处暑',
    pinyin: 'Chǔ Shǔ',
    en: 'End of Heat',
    season: 'autumn',
    start: [8, 23],
    end: [9, 7],
    dateLabel: '08.23 — 09.07',
    poem: {
      lines: ['处暑无三日', '新凉直万金'],
      author: '苏泂',
      dynasty: '宋',
      title: '长江二首 · 其二',
    },
    pentads: ['鹰乃祭鸟', '天地始肃', '禾乃登'],
    note: '太阳落山以后，风终于不像白天那么烫。小舟停在湖心，没人催它靠岸。',
  },
  {
    id: 'bailu',
    name: '白露',
    pinyin: 'Bái Lù',
    en: 'White Dew',
    season: 'autumn',
    start: [9, 7],
    end: [9, 23],
    dateLabel: '09.07 — 09.23',
    poem: {
      lines: ['露从今夜白', '月是故乡明'],
      author: '杜甫',
      dynasty: '唐',
      title: '月夜忆舍弟',
    },
    pentads: ['鸿雁来', '玄鸟归', '群鸟养羞'],
    note: '露水先落在草叶上，后落在鞋尖上。月亮照着湖，像一封没有地址的信。',
  },
  {
    id: 'qiufen',
    name: '秋分',
    pinyin: 'Qiū Fēn',
    en: 'Autumn Equinox',
    season: 'autumn',
    start: [9, 23],
    end: [10, 8],
    dateLabel: '09.23 — 10.08',
    poem: {
      lines: ['金气秋分', '风清露冷秋期半'],
      author: '谢逸',
      dynasty: '宋',
      title: '点绛唇 · 金气秋分',
    },
    pentads: ['雷始收声', '蛰虫坯户', '水始涸'],
    note: '秋色平分。山一半给枫，一半给月；湖在中间，谁也不偏。',
  },
  {
    id: 'hanlu',
    name: '寒露',
    pinyin: 'Hán Lù',
    en: 'Cold Dew',
    season: 'autumn',
    start: [10, 8],
    end: [10, 23],
    dateLabel: '10.08 — 10.23',
    poem: {
      lines: ['袅袅凉风动', '凄凄寒露零'],
      author: '白居易',
      dynasty: '唐',
      title: '池上',
    },
    pentads: ['鸿雁来宾', '雀入大水为蛤', '菊有黄华'],
    note: '绿意又退了一层，枫叶红了一寸。菊花在亭外，替秋天守着香。',
  },
  {
    id: 'shuangjiang',
    name: '霜降',
    pinyin: 'Shuāng Jiàng',
    en: "Frost's Descent",
    season: 'autumn',
    start: [10, 23],
    end: [11, 7],
    dateLabel: '10.23 — 11.07',
    poem: {
      lines: ['霜降水返壑', '风落木归山'],
      author: '白居易',
      dynasty: '唐',
      title: '岁晚',
    },
    pentads: ['豺乃祭兽', '草木黄落', '蛰虫咸俯'],
    note: '清早的霜只薄薄一层，像月光走时忘了收。踩过石阶，脚印很快就没了。',
  },
  {
    id: 'lidong',
    name: '立冬',
    pinyin: 'Lì Dōng',
    en: 'Beginning of Winter',
    season: 'winter',
    start: [11, 7],
    end: [11, 22],
    dateLabel: '11.07 — 11.22',
    poem: {
      lines: ['细雨生寒未有霜', '庭前木叶半青黄'],
      author: '仇远',
      dynasty: '宋末元初',
      title: '立冬即事二首 · 其一',
    },
    pentads: ['水始冰', '地始冻', '雉入大水为蜃'],
    note: '湖面结了第一层薄冰，小舟靠岸歇着。亭里生起火，炉上坐着一壶水，白气慢慢升起来。',
  },
  {
    id: 'xiaoxue',
    name: '小雪',
    pinyin: 'Xiǎo Xuě',
    en: 'Minor Snow',
    season: 'winter',
    start: [11, 22],
    end: [12, 7],
    dateLabel: '11.22 — 12.07',
    poem: {
      lines: ['花雪随风不厌看', '更多还肯失林峦'],
      author: '戴叔伦',
      dynasty: '唐',
      title: '小雪',
    },
    pentads: ['虹藏不见', '天气上升地气下降', '闭塞而成冬'],
    note: '雪还没铺满山，只够给枝头描一个边。湖还是青的，小舟先白了。',
  },
  {
    id: 'daxue',
    name: '大雪',
    pinyin: 'Dà Xuě',
    en: 'Major Snow',
    season: 'winter',
    start: [12, 7],
    end: [12, 22],
    dateLabel: '12.07 — 12.22',
    poem: {
      lines: ['终南阴岭秀', '积雪浮云端'],
      author: '祖咏',
      dynasty: '唐',
      title: '终南望余雪',
    },
    pentads: ['鹖鴠不鸣', '虎始交', '荔挺出'],
    note: '天暗了，雪还没下来。灯先亮起来，替山等一个人。',
  },
  {
    id: 'dongzhi',
    name: '冬至',
    pinyin: 'Dōng Zhì',
    en: 'Winter Solstice',
    season: 'winter',
    start: [12, 22],
    end: [1, 5],
    dateLabel: '12.22 — 01.05',
    poem: {
      lines: ['天时人事日相催', '冬至阳生春又来'],
      author: '杜甫',
      dynasty: '唐',
      title: '小至',
    },
    pentads: ['蚯蚓结', '麋角解', '水泉动'],
    note: '一年里夜最长的一天。太阳早早就落了，灯点得比平时早，炉火也肯多烧一会儿。',
  },
  {
    id: 'xiaohan',
    name: '小寒',
    pinyin: 'Xiǎo Hán',
    en: 'Minor Cold',
    season: 'winter',
    start: [1, 5],
    end: [1, 20],
    dateLabel: '01.05 — 01.20',
    poem: {
      lines: ['小寒连大吕', '欢鹊垒新巢'],
      author: '元稹',
      dynasty: '唐',
      title: '咏廿四气诗 · 小寒十二月节',
    },
    pentads: ['雁北乡', '鹊始巢', '雉始雊'],
    note: '老树上的喜鹊衔来一根枯枝，没放稳，又掉了。雪从枝头簌簌落下来，它也不恼。',
  },
  {
    id: 'dahan',
    name: '大寒',
    pinyin: 'Dà Hán',
    en: 'Major Cold',
    season: 'winter',
    start: [1, 20],
    end: [2, 4],
    dateLabel: '01.20 — 02.04',
    poem: {
      lines: ['旧雪未及消', '新雪又拥户'],
      author: '邵雍',
      dynasty: '宋',
      title: '大寒吟',
    },
    pentads: ['鸡始乳', '征鸟厉疾', '水泽腹坚'],
    note: '雪落了一夜。石阶只扫出一半，另一半的路，留给雪；踩上去，底下那层还是旧的。',
  },
];

export const SEASONS = {
  spring: { name: '春', verb: '生', en: 'SPRING', color: '#b9786a' },
  summer: { name: '夏', verb: '长', en: 'SUMMER', color: '#4f9187' },
  autumn: { name: '秋', verb: '收', en: 'AUTUMN', color: '#b7833f' },
  winter: { name: '冬', verb: '藏', en: 'WINTER', color: '#7d90ae' },
};

/** 节气名/id → 索引 */
export function termIndex(key) {
  if (typeof key === 'number') return ((key % 24) + 24) % 24;
  const k = String(key || '').trim().toLowerCase();
  const i = TERMS.findIndex((t) => t.id === k || t.name === key || t.en.toLowerCase() === k);
  return i < 0 ? -1 : i;
}

export function dateLabel(term) {
  const f = (n) => String(n).padStart(2, '0');
  return `${f(term.start[0])}.${f(term.start[1])} — ${f(term.end[0])}.${f(term.end[1])}`;
}

/** 今天的节气（按 2026 年交节日期近似；1 月 1–4 日归冬至） */
export function getTodayTerm(date = new Date()) {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  // 按公历年内顺序：小寒(1.5) 大寒(1.20) 立春(2.4) ... 冬至(12.22)
  const ordered = [...TERMS].sort((a, b) => {
    const ka = a.start[0] * 100 + a.start[1];
    const kb = b.start[0] * 100 + b.start[1];
    return ka - kb;
  });
  let cur = TERMS.find((t) => t.id === 'dongzhi');
  for (const t of ordered) {
    const k = t.start[0] * 100 + t.start[1];
    if (k <= md) cur = t;
  }
  return cur;
}

export const TODAY_TERM = getTodayTerm();

export function seasonOf(term) {
  return SEASONS[term.season] || SEASONS.spring;
}

/** 2026-12-14 → 丙午年 */
export function ganzhiYear(date = new Date()) {
  const stems = '甲乙丙丁戊己庚辛壬癸';
  const branches = '子丑寅卯辰巳午未申酉戌亥';
  const y = date.getFullYear();
  return stems[((y - 4) % 10 + 10) % 10] + branches[((y - 4) % 12 + 12) % 12];
}

export function formatDate(date = new Date()) {
  const f = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}.${f(date.getMonth() + 1)}.${f(date.getDate())}`;
}
