import type { Stage, Track } from '../types';

export const overview = {
  lead: '开春，幻想乡的天上飞着一艘船。传言说那是载满财宝的宝船。巫女、魔法使和山上的风祝各自追了上去。',
  intro: [
    '《东方星莲船》是东方 Project 的第十二作，2009 年夏天发售。早苗在这一作里第一次成为自机，自机从两位变成了三位。',
    '故事接着上一作。地底的间歇泉喷发时，被埋在下面的不只是怨灵，还有一艘船，和守着船的几个妖怪。她们回到地上，驾着船满天找东西。地上的人只看见一艘会飞的船，传来传去就成了「七福神的宝船」。',
    '同一时间，天上多了许多红红绿绿的小飞碟。主角一路追船，一路顺手把飞碟收了。追到船上才明白：这艘船要去魔界，船上的妖怪要救的是一位很久以前被人类封印的僧人。而解开封印要用的东西，正是主角一路收来的那些飞碟。',
  ],
  facts: [
    { dt: '发售', dd: '2009 年 8 月 15 日（Comic Market 76）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '113 张（各难度分别编号）' },
  ],
  keyVisualAlt: '春天的晴空里，一艘木造的大船穿过云层',
  keyVisualEmblem: '船',
  castLead: '三位自机，以及从地面到魔界一路上会遇到的所有 Boss。',
  stagesLead: '从残雪未消的地面起飞，追着船穿过云层，登船，最后跟着船进入魔界。',
  cardsLead: '游戏里的符卡编号到 113，同一张符卡的各个难度分开编号。这里并成 69 条，每一条都写了名字的意思。后半的符卡大多和佛教有关，白莲的故事出自平安时代的绘卷《信贵山缘起》。',
  teaser: ['11', '39', '56', '70', '94', '97', '106', '113'],
  groupNotes: {
    '1 面': '娜兹玲的符卡全是找东西的工具：探测棒、探测器、灵摆。',
    '2 面': '小伞的符卡讲的是被人忘掉的伞，和下雨天。',
    '3 面': '出拳的是云山。符名一半是拳击和摔角的词，一半是佛教的词。',
    '4 面': '村纱的符卡是锚、漩涡、幽灵船，全是让船沉没的东西。',
    '5 面': '先是娜兹玲拿宝塔用的一张，然后是星。星的符卡是宝塔的光，和护法神的正义。',
    '6 面': '白莲的符卡前半是魔法，后半回到了她的出处：尼公、经卷、飞钵。',
    'Extra': '通关正篇后开放。先是小伞的三张，然后是鵺。鵺的符卡一半是飞碟，一半是《平家物语》里那只怪物。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '飞碟', text: '敌人会掉出红、蓝、绿三种颜色的小飞碟。集齐三个同色的，会召出一只大飞碟，它会把画面上的道具吸走，在限定时间内把它打破才有奖励。红色给残机碎片，绿色给 Bomb 碎片，蓝色加分。三种颜色各一个，召出来的是彩虹色的。' },
    { name: 'Bomb 回来了', text: '前两作用火力换灵击的做法取消了，这一作恢复了按个数计的 Bomb。残机和 Bomb 都靠攒碎片来增加。' },
    { name: '三位自机、六种装备', text: '灵梦、魔理沙、早苗各有两种装备。早苗的两种一种是蛇，一种是青蛙。' },
    { name: '飞碟的取舍', text: '有的小飞碟会不停变色，要等它变到想要的颜色再去拿。收哪种颜色、什么时候召出大飞碟，是这一作打法的核心。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleJa: '春の湊に舟の影', titleZh: '春日港湾的船影',
    place: '残雪未消的春日小路',
    text: '雪还没化完，花已经开了。有人拿着探测棒在路上找东西。',
    midboss: ['nazrin'], boss: ['nazrin'], scene: 'spring-path',
    tracks: [
      { ja: '春の湊に', zh: '在春之港', use: '道中' },
      { ja: '小さな小さな賢将', zh: '小小的贤将', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleJa: '雲に潜む不明の恐怖', titleZh: '潜藏云中的不明恐惧',
    place: '春天的云中',
    text: '追着船钻进云里。云里有东西想吓人一跳。',
    midboss: ['kogasa'], boss: ['kogasa'], scene: 'spring-clouds',
    tracks: [
      { ja: '閉ざせし雲の通い路', zh: '封闭的云中通路', use: '道中' },
      { ja: '万年置き傘にご注意を', zh: '请注意万年的遗忘伞', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleJa: '高速の廃墟と巨人', titleZh: '高速的废墟与巨人',
    place: '飞行中的船外',
    text: '终于追上了船。船身古旧，像一座在天上飞的废墟。守船的人和一团云迎了上来。',
    midboss: ['ichirin'], boss: ['ichirin'], scene: 'ship-exterior',
    tracks: [
      { ja: 'スカイルーイン', zh: 'Sky Ruin', use: '道中' },
      { ja: '時代親父とハイカラ少女', zh: '守旧老爹与时髦少女', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleJa: '聖輦と不吉の船長', titleZh: '圣辇与不祥的船长',
    place: '圣辇船内',
    text: '船舱里空空荡荡，没有财宝。船自己朝着一个方向开。',
    boss: ['murasa'], scene: 'ship-interior',
    tracks: [
      { ja: '幽霊客船の時空を越えた旅', zh: '幽灵客船的穿越时空之旅', use: '道中' },
      { ja: 'キャプテン・ムラサ', zh: 'Captain Murasa', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleJa: '魔界の赤黒い封印', titleZh: '魔界的红黑封印',
    place: '魔界',
    text: '船穿过了边界。魔界的天是暗红色的，封印就在前面。',
    midboss: ['nazrin'], boss: ['shou'], scene: 'makai',
    tracks: [
      { ja: '魔界地方都市エソテリア', zh: '魔界地方都市 Esoteria', use: '道中' },
      { ja: '虎柄の毘沙門天', zh: '虎纹的毘沙门天', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleJa: '八苦を滅した尼公', titleZh: '灭除八苦的尼公',
    place: '法界',
    text: '魔界深处一片被隔开的空间。封印解开，里面的人走了出来。',
    boss: ['byakuren'], scene: 'hokkai',
    tracks: [
      { ja: '法界の火', zh: '法界之火', use: '道中' },
      { ja: '感情の摩天楼　～ Cosmic Mind', zh: '感情的摩天楼 ~ Cosmic Mind', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleZh: '夜空里的不明飞行物',
    place: '幻想乡的夜空',
    text: '白莲的事了结了，天上的飞碟却还在飞。夜里，放出它们的人现了身。',
    midboss: ['kogasa'], boss: ['nue'], scene: 'night-sky-ufo',
    tracks: [
      { ja: '夜空のユーフォーロマンス', zh: '夜空中的 UFO 传奇', use: '道中' },
      { ja: '平安のエイリアン', zh: '平安时代的外星人', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '青空の影', zh: '青空之影', use: '标题画面' },
  { ja: '妖怪寺', zh: '妖怪寺', use: '结局' },
  { ja: '空の帰り道　～ Sky Dream', zh: '天空的归途 ~ Sky Dream', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'sanae', 'nazrin', 'kogasa', 'ichirin', 'murasa', 'shou', 'byakuren', 'nue',
];
