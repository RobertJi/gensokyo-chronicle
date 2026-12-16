import type { Stage, Track } from '../types';

export const overview = {
  facts: [
    { dt: '发售', dd: '2002 年 8 月 11 日（Comic Market 62）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '64 张' },
  ],
  keyVisualAlt: '雾之湖对岸的红魔馆',
  keyVisualEmblem: '紅',
  castLead: '两位自机，以及从神社到红魔馆深处一路上会遇到的所有 Boss。',
  stagesLead: '从神社出发，一路飞到洋馆的最深处。',
  cardsLead: '原版的 64 张敌方符卡、4 张自机符卡和《新典》追加的 3 张符卡，都可以在图鉴里观看弹幕演示。',
  /** 作品页上展示的几张符卡（首个编号） */
  teaser: ['6', '39', '51', '54', '56', '58', '64'],
  /** 符卡页各组的说明 */
  groupNotes: {
    '自机': '灵梦和魔理沙的 Bomb。按下 X 键放出，放的时候全身无敌。',
    '4 面': '帕秋莉会看对手下菜碟：你选的自机、装备和难度不同，她用的符卡也不同，一局里只会见到其中几张。五张双属性符卡，全部是五行「相生」的组合。',
    '6 面': '每一组符卡都有 Normal 和 Hard 以上两个版本，名字跟着难度升级：天罚变神罚，冥符变狱符。',
    'Extra': '通关正篇后开放。芙兰朵露的符名前缀从「禁忌」到「禁弹」，再到「秘弹」，最后是 QED。',
    'Extra Phantom': '2026 年重制版《东方红魔乡：新典》追加的阶段。在 Extra 关收取六张符卡，或者收取 QED「495 年的波纹」之后出现。',
  } as Record<string, string>,
  cardsNote: '难度以 2002 年原版为准。',
  lead: '盛夏的幻想乡被红雾遮住了太阳。巫女和魔法使循着雾，找到了湖心岛上那座红色的洋馆。',
  intro: [
    '《东方红魔乡》是东方 Project 的第六作，也是系列搬到 Windows 平台之后的第一作。今天大家熟悉的幻想乡，大半是从这一作开始成形的：红魔馆的一家人在这里登场，「符卡」系统也在这里第一次出现。',
    '故事发生在夏天。一片来历不明的红雾盖住了幻想乡，阳光照不进来，盛夏变得又冷又暗。博丽神社的巫女灵梦和魔法森林的魔法使魔理沙各自动身，朝着雾最浓的方向飞去。',
    '她们穿过夜里的森林，越过终年起雾的湖，闯进湖心岛上一座窗户极少的洋馆，从大门、图书馆、走廊一路打到馆顶。放出红雾的是洋馆的主人，一位怕阳光的吸血鬼大小姐。',
  ],
  system: [
    { name: '符卡', text: 'Boss 的每一招都有名字。体力槽变红、符名出现在画面右上，就是在宣言符卡。在规定时间内不中弹、不用 Bomb 打完，叫做「收取」。' },
    { name: '两位自机、四种装备', text: '灵梦和魔理沙各有两种装备，射击方式和 Bomb 都不一样。帕秋莉会根据你选的装备换符卡。' },
    { name: '五种难度', text: 'Easy、Normal、Hard、Lunatic，外加通关后开放的 Extra。Easy 打到 5 面就结束，见不到最终 Boss。' },
  ],
  remake: {
    name: '东方红魔乡：新典',
    date: '2026 年 9 月 10 日',
    platform: 'Steam、Nintendo Switch、Nintendo Switch 2、PlayStation 5',
    link: { href: '/th06/spellcards/#card-EX1', text: '看新典追加的三张符卡' },
    text: [
      '时隔 24 年的官方重制版，也是系列第一次登陆家用主机。游戏里同时收录两个版本：「新典」以高清规格重新制作了立绘、点图和界面，全部乐曲由 ZUN 重新编曲；「原典」尽量还原 2002 年的原版。',
      '新典加入了符卡练习模式和不限残机的挑战模式，并在 Extra 关的末尾追加了「Extra Phantom」阶段：芙兰朵露会再拿出三张高难度的新符卡。',
    ],
  },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleJa: '夢幻夜行絵巻', titleZh: '梦幻夜行绘卷', titleEn: 'Mystic Flier',
    place: '夜里的森林上空',
    text: '离开神社的第一段路。夜色里游荡着一个把自己裹在黑暗里的妖怪。',
    midboss: ['rumia'], boss: ['rumia'], scene: 'forest-night',
    tracks: [
      { ja: 'ほおずきみたいに紅い魂', zh: '如鬼灯般鲜红的魂', use: '道中' },
      { ja: '妖魔夜行', zh: '妖魔夜行', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleJa: '湖上の魔精', titleZh: '湖上的魔精', titleEn: 'Water Magus',
    place: '雾之湖',
    text: '终年起雾的大湖，夏天也凉。这里是妖精的地盘。',
    midboss: ['daiyousei'], boss: ['cirno'], scene: 'misty-lake',
    tracks: [
      { ja: 'ルーネイトエルフ', zh: 'Lunate Elf', use: '道中' },
      { ja: 'おてんば恋娘', zh: '活泼的纯情小姑娘', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleJa: '紅色の境', titleZh: '红色之境', titleEn: 'Scarlet Land',
    place: '红魔馆正门',
    text: '湖心岛上的红色洋馆近在眼前。门口站着一位门番。',
    midboss: ['meiling'], boss: ['meiling'], scene: 'mansion-gate',
    tracks: [
      { ja: '上海紅茶館　～ Chinese Tea', zh: '上海红茶馆 ~ Chinese Tea', use: '道中' },
      { ja: '明治十七年の上海アリス', zh: '明治十七年的上海爱丽丝', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleJa: '暗闇の館', titleZh: '漆黑之馆', titleEn: 'Save the mind.',
    place: '红魔馆 大图书馆',
    text: '馆里几乎没有窗户。书架一眼望不到头，深处坐着一位不爱被打扰的魔女。',
    midboss: ['koakuma'], boss: ['patchouli'], scene: 'library',
    tracks: [
      { ja: 'ヴワル魔法図書館', zh: '巴瓦鲁魔法图书馆', use: '道中' },
      { ja: 'ラクトガール　～ 少女密室', zh: 'Locked Girl ~ 少女密室', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleJa: '紅い月に瀟洒な従者を', titleZh: '红月之下潇洒的从者', titleEn: 'Elegant Servant',
    place: '红魔馆 走廊',
    text: '长得不合常理的走廊。女仆长亲自出来打扫闯入者。Easy 难度的旅程到这里为止。',
    midboss: ['sakuya'], boss: ['sakuya'], scene: 'corridor',
    tracks: [
      { ja: 'メイドと血の懐中時計', zh: '女仆与血之怀表', use: '道中' },
      { ja: '月時計　～ ルナ・ダイアル', zh: '月时计 ~ Luna Dial', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleJa: 'エリュシオンに血の雨', titleZh: '乐园里的血雨', titleEn: 'Elysion in the Scarlet',
    place: '红魔馆 馆顶',
    text: '红色的满月下，钟楼前，洋馆的主人在等。',
    midboss: ['sakuya'], boss: ['remilia'], scene: 'clock-tower',
    tracks: [
      { ja: 'ツェペシュの幼き末裔', zh: '采佩什的年幼末裔', use: '道中' },
      { ja: '亡き王女の為のセプテット', zh: '献给已逝公主的七重奏', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleJa: '東方紅魔狂', titleZh: '东方红魔狂', titleEn: 'Sister of Scarlet',
    place: '红魔馆 深处',
    text: '异变过后的某一天，大雨只罩着红魔馆下。馆的深处，有人头一次见到外面来的客人。',
    midboss: ['patchouli'], boss: ['flandre'], scene: 'basement',
    tracks: [
      { ja: '魔法少女達の百年祭', zh: '魔法少女们的百年祭', use: '道中' },
      { ja: 'U.N.オーエンは彼女なのか？', zh: 'U.N.Owen 就是她吗？', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '赤より紅い夢', zh: '比赤色更鲜红的梦', use: '标题画面' },
  { ja: '紅より儚い永遠', zh: '比红色更虚幻的永远', use: '结局' },
  { ja: '紅楼　～ Eastern Dream...', zh: '红楼 ~ Eastern Dream...', use: '制作人员名单' },
];

/** 人物页和首页的排列顺序 */
export const cast = [
  'reimu', 'marisa', 'rumia', 'daiyousei', 'cirno', 'meiling',
  'koakuma', 'patchouli', 'sakuya', 'remilia', 'flandre',
];
