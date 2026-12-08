import type { Stage, Track } from '../types';

export const overview = {
  lead: '冬天，神社旁喷出了间歇泉，怨灵跟着泉水涌上地面。妖怪下不去的地底，只能让人类去看个究竟。',
  intro: [
    '《东方地灵殿》是东方 Project 的第十一作，2008 年夏天发售。舞台是幻想乡的脚下：一座被废弃的地狱，和住在里面的、被地上厌弃的妖怪。',
    '从前地狱嫌地方太大，搬了家，旧址就空了出来。鬼离开地上以后在这里建了一座城，叫旧都。地上的妖怪和他们立了约定：地上的妖怪不进地底，鬼则负责把留在旧地狱的怨灵看住，不让它们出去。',
    '这年冬天，博丽神社附近喷出一口间歇泉，怨灵跟着泉水冒到了地上。约定出了岔子，妖怪却不能亲自下去。八云紫她们把灵梦和魔理沙推了下去，自己留在地上，隔着道具指挥。',
    '主角穿过风穴、深道、旧都和地灵殿，在灼热地狱遗址的最深处，见到了一只吞下太阳之力的地狱鸦。',
  ],
  facts: [
    { dt: '发售', dd: '2008 年 8 月 16 日（Comic Market 74）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '175 张（各难度分别编号）' },
  ],
  keyVisualAlt: '地底深处的灼热地狱遗址和悬在其中的人工太阳',
  keyVisualEmblem: '地',
  castLead: '两位自机，以及从洞口到地底最深处一路上会遇到的所有 Boss。六位搭档留在地上，没有列在这里。',
  stagesLead: '从地上的风穴钻进去，一路向下，直到旧地狱的最深处。',
  cardsLead: '游戏里的符卡编号到 175，同一张符卡的各个难度分开编号。这里并成 77 条，每一条都写了名字的意思。4 面有 72 个编号是照着六位搭档的符卡再现的，一局只会遇到其中一组。',
  teaser: ['11', '27', '39', '43', '135', '157', '168', '175'],
  groupNotes: {
    '1 面': '琪斯美只在 Hard 以上有一张符卡，其余都是山女的：一半蛛网，一半疫病。',
    '2 面': '帕露西的符卡全是嫉妒：绿眼的怪物、两个民间故事里嫉妒邻居的人、丑时参拜。',
    '3 面': '勇仪的符卡讲的是鬼的蛮力，以及大江山。',
    '4 面': '觉自己的符卡只有这一组。打完它，她就开始翻主角的记忆。',
    '4 面 · 搭档是紫': '灵梦带着紫的阴阳玉时，觉再现的是八云紫的符卡。',
    '4 面 · 搭档是萃香': '灵梦的搭档是萃香时，再现的是这三张。',
    '4 面 · 搭档是文': '灵梦的搭档是文时，再现的是这三张。',
    '4 面 · 搭档是爱丽丝': '魔理沙的搭档是爱丽丝时，再现的是这三张。',
    '4 面 · 搭档是帕秋莉': '魔理沙的搭档是帕秋莉时，再现的是这三张，全部出自《红魔乡》。',
    '4 面 · 搭档是荷取': '魔理沙的搭档是荷取时，再现的是这三张，全部出自《风神录》。',
    '5 面': '阿燐的符卡是猫、怨灵、被附身的妖精，和旧地狱留下的刑具。',
    '6 面': '先是阿燐的一张，然后是阿空。阿空的符卡名几乎全是核能和天文的词。',
    'Extra': '通关正篇后开放。先是早苗的三张，然后是恋。恋的符卡名用的是心理学的词。',
  } as Record<string, string>,
  cardsNote: '',
  system: [
    { name: '搭档', text: '灵梦和魔理沙各有三位搭档可选，一共六种装备。搭档决定射击方式和特殊能力，也决定一路上的对话，和 4 面 Boss 用哪一组符卡。' },
    { name: '没有 Bomb', text: '和上一作一样，按 X 键放出的是「灵击」，要消耗自己的火力。' },
    { name: '通信强度', text: '擦弹会让搭档的通信变强，得分道具跟着升值。停下不擦，它就慢慢回落。' },
    { name: '难度偏高', text: '本作在整个系列里以难著称，弹速快、密度高，可用的火力又要拿去换灵击。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleJa: '忘恩の地から吹く風', titleZh: '从忘恩之地吹来的风',
    place: '幻想风穴',
    text: '通往地底的洞口，一股风从深处吹上来。洞里住着被地上赶走的妖怪。',
    midboss: ['kisume'], boss: ['yamame'], scene: 'wind-cave',
    tracks: [
      { ja: '暗闇の風穴', zh: '黑暗的风穴', use: '道中' },
      { ja: '封じられた妖怪　～ Lost Place', zh: '被封印的妖怪 ~ Lost Place', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleJa: '地上と過去を結ぶ深道', titleZh: '连接地上与过去的深道',
    place: '地狱的深道',
    text: '一条笔直向下的竖穴，尽头有一座桥。过了桥就是旧地狱。',
    midboss: ['parsee'], boss: ['parsee'], scene: 'deep-road-bridge',
    tracks: [
      { ja: '渡る者の途絶えた橋', zh: '无人过往的桥', use: '道中' },
      { ja: '緑眼のジェラシー', zh: '绿眼的嫉妒', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleJa: '忘れられた雪の旧都', titleZh: '被遗忘的雪之旧都',
    place: '旧地狱街道（旧都）',
    text: '地底下着雪。鬼建起来的城灯火通明，街上全是喝酒的。',
    midboss: ['yuugi'], boss: ['yuugi'], scene: 'former-capital',
    tracks: [
      { ja: '旧地獄街道を行く', zh: '走在旧地狱的街道上', use: '道中' },
      { ja: '華のさかづき大江山', zh: '华之酒杯大江山', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleJa: '誰からも好かれない恐怖の目', titleZh: '谁都不喜欢的恐怖之眼',
    place: '地灵殿',
    text: '旧都中央的洋馆，地上铺着彩色玻璃。半路上有一只黑猫跟了过来。',
    midboss: ['rin'], boss: ['satori'], scene: 'palace-of-earth-spirits',
    tracks: [
      { ja: 'ハートフェルトファンシー', zh: 'Heartfelt Fancy', use: '道中' },
      { ja: '少女さとり　～ 3rd eye', zh: '少女觉 ~ 3rd eye', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleJa: '昔時の業火', titleZh: '昔日的业火',
    place: '灼热地狱遗址',
    text: '地灵殿后院往下，是从前焚烧罪人的地方。火还没有灭，怨灵四处飘荡。',
    midboss: ['rin'], boss: ['rin'], scene: 'blazing-hell',
    tracks: [
      { ja: '廃獄ララバイ', zh: '废狱摇篮曲', use: '道中' },
      { ja: '死体旅行　～ Be of good cheer!', zh: '尸体旅行 ~ Be of good cheer!', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleJa: '荒々しき二つ目の太陽', titleZh: '狂暴的第二个太阳',
    place: '灼热地狱遗址的最深处',
    text: '越往下越热。地底的尽头悬着一个太阳。',
    midboss: ['rin'], boss: ['utsuho'], scene: 'underground-sun',
    tracks: [
      { ja: '業火マントル', zh: '业火地幔', use: '道中' },
      { ja: '霊知の太陽信仰　～ Nuclear Fusion', zh: '灵知的太阳信仰 ~ Nuclear Fusion', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleJa: '地獄のラブリービジター', titleZh: '来自地狱的可爱访客',
    place: '守矢神社',
    text: '回到地上，去妖怪之山找给地狱鸦力量的神算账。神社里还来了另一位客人。',
    midboss: ['sanae'], boss: ['koishi'], scene: 'moriya-shrine-winter',
    tracks: [
      { ja: 'ラストリモート', zh: 'Last Remote', use: '道中' },
      { ja: 'ハルトマンの妖怪少女', zh: '哈德曼的妖怪少女', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '地霊達の起床', zh: '地灵们的起床', use: '标题画面' },
  { ja: '地霊達の帰宅', zh: '地灵们的归家', use: '结局' },
  { ja: 'エネルギー黎明　～ Future Dream...', zh: '能源黎明 ~ Future Dream...', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'kisume', 'yamame', 'parsee', 'yuugi', 'satori', 'rin', 'utsuho', 'sanae', 'koishi',
];
