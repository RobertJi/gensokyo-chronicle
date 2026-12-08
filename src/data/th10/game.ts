import type { Stage, Track } from '../types';

export const overview = {
  lead: '秋天，有人上门要博丽神社关门，把香火让给山上新来的神。巫女和魔法使闯进了从不许外人踏足的妖怪之山。',
  intro: [
    '《东方风神录》是东方 Project 的第十作，2007 年夏天发售。前一作是对战，再往前三作讲的是同一批人，这一作从头换了舞台：妖怪之山、天狗和河童、一座从外面的世界搬来的神社。后来成为常客的早苗、文、荷取，都是从这里开始活跃的。',
    '故事发生在秋天。一个陌生的少女来到博丽神社，传了一句话：这里没有信仰，不如停业，把神社交给山上的神。灵梦的神社确实冷清，可是被人指着鼻子这么说，她不能不管。',
    '山上的神是外来户。外面的世界不再信神，一位风雨之神眼看要消失，索性带着整座神社和门前的湖搬进了幻想乡，要在这里重新收集信仰。主角沿着山麓的红叶、树海、溪谷、瀑布一路闯上山顶。',
  ],
  facts: [
    { dt: '发售', dd: '2007 年 8 月 17 日（Comic Market 72）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '110 张（各难度分别编号）' },
  ],
  keyVisualAlt: '红叶满山的妖怪之山和山顶的守矢神社',
  keyVisualEmblem: '風',
  castLead: '两位自机，以及从山脚到山顶一路上会遇到的所有 Boss。',
  stagesLead: '从山脚的红叶林出发，一路向上，直到山顶的神社和湖。',
  cardsLead: '游戏里的符卡编号到 110，同一张符卡的各个难度分开编号。这里并成 72 条，每一条都写了名字的意思。后半的符卡几乎全部出自长野县诹访地方的神话和祭祀。',
  teaser: ['39', '51', '68', '78', '94', '103', '110'],
  groupNotes: {
    '1 面': '秋神姐妹。姐姐只在 Hard 以上有一张符卡，其余都是妹妹的。',
    '2 面': '雏的符卡前缀是厄、疵、恶灵、创，全是灾和伤。',
    '3 面': '荷取的符卡一半是河童的科技，一半是河童的传说。',
    '4 面': '文的符卡用的是猿田彦的典故。猿田彦是日本神话里长鼻子、红脸的引路神，天狗的形象就是从他来的。',
    '5 面': '早苗的符卡讲的是「奇迹」：白昼现出的新星、分开的海、刮退敌军的神风。',
    '6 面': '神奈子的符卡全部取自诹访大社真实存在的祭祀和传说。',
    'Extra': '通关正篇后开放。先是神奈子，然后是守矢神社真正的主人诹访子。',
  } as Record<string, string>,
  cardsNote: '',
  system: [
    { name: '没有 Bomb', text: '这一作取消了 Bomb。按 X 键放出的是「灵击」，能清掉周围的弹，代价是消耗自己的火力。火力越低，攻击越弱。' },
    { name: '信仰点', text: '画面左下有一个「信仰」数值，决定得分道具值多少分。不停地击破敌人、拿道具，它就不掉；停下来，它就慢慢往下降。' },
    { name: '两位自机、六种装备', text: '灵梦和魔理沙各有三种装备，差别在子机的排布和射击方式上。' },
    { name: '符卡不再有奖励槽', text: '收取符卡的条件和以前一样：规定时间内不中弹、不用灵击。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleJa: '八百万の秋の神', titleZh: '八百万的秋之神',
    place: '妖怪之山的山麓',
    text: '满山红叶。秋天的神有两位，一位管叶子，一位管收成。',
    midboss: ['shizuha'], boss: ['minoriko'], scene: 'autumn-foothills',
    tracks: [
      { ja: '人恋し神様　～ Romantic Fall', zh: '眷恋人类的神明 ~ Romantic Fall', use: '道中' },
      { ja: '稲田姫様に叱られるから', zh: '因为会被稻田姬大人责骂', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleJa: '神々の疵痕', titleZh: '众神的疵痕',
    place: '妖怪之山的树海',
    text: '山腰上一片不见天日的密林。收集厄运的神想把人劝回去。',
    midboss: ['hina'], boss: ['hina'], scene: 'sea-of-trees',
    tracks: [
      { ja: '厄神様の通り道　～ Dark Road', zh: '厄神大人的通道 ~ Dark Road', use: '道中' },
      { ja: '運命のダークサイド', zh: '命运的阴暗面', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleJa: '瑕疵無き要塞', titleZh: '无瑕疵的要塞',
    place: '未踏的溪谷',
    text: '人类没到过的山谷，河童的住处。岩壁和红叶之间藏着他们的机器。',
    midboss: ['nitori'], boss: ['nitori'], scene: 'ravine',
    tracks: [
      { ja: '神々が恋した幻想郷', zh: '众神眷恋的幻想乡', use: '道中' },
      { ja: '芥川龍之介の河童　～ Candid Friend', zh: '芥川龙之介的河童 ~ Candid Friend', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleJa: '要塞の山', titleZh: '要塞之山',
    place: '九天瀑布',
    text: '山腰上的大瀑布，天狗的防线。哨兵发现了入侵者，记者奉命前来处理。',
    midboss: ['momiji'], boss: ['aya'], scene: 'waterfall',
    tracks: [
      { ja: 'フォールオブフォール　～ 秋めく滝', zh: 'Fall of Fall ~ 秋意渐浓之瀑', use: '道中' },
      { ja: '妖怪の山　～ Mysterious Mountain', zh: '妖怪之山 ~ Mysterious Mountain', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleJa: '霊山に風が吹く', titleZh: '灵山上风吹起',
    place: '守矢神社',
    text: '山顶上多出来一座神社。出来迎战的是去博丽神社传话的那个少女。',
    midboss: ['sanae'], boss: ['sanae'], scene: 'moriya-shrine',
    tracks: [
      { ja: '少女が見た日本の原風景', zh: '少女所见的日本原风景', use: '道中' },
      { ja: '信仰は儚き人間の為に', zh: '信仰是为了虚幻之人', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleJa: 'あゝ風の神よ神湖の地に', titleZh: '啊，风之神在神湖之地',
    place: '风神之湖',
    text: '神社后面是一片湖，湖上立着无数根巨大的木柱。风雨之神在这里等着。',
    boss: ['kanako'], scene: 'wind-god-lake',
    tracks: [
      { ja: '御柱の墓場　～ Grave of Being', zh: '御柱的墓场 ~ Grave of Being', use: '道中' },
      { ja: '神さびた古戦場　～ Suwa Foughten Field', zh: '神圣庄严的古战场 ~ Suwa Foughten Field', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleJa: '楽しき守矢神社', titleZh: '欢乐的守矢神社',
    place: '守矢神社',
    text: '事情了结之后，神社里办起了宴会。原来这里还住着另一位神。',
    midboss: ['kanako'], boss: ['suwako'], scene: 'moriya-shrine-night',
    tracks: [
      { ja: '明日ハレの日、ケの昨日', zh: '明日为晴，昨日为亵', use: '道中' },
      { ja: 'ネイティブフェイス', zh: 'Native Faith', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '封印されし神々', zh: '被封印的众神', use: '标题画面' },
  { ja: '麓の神社', zh: '山脚的神社', use: '结局' },
  { ja: '神は恵みの雨を降らす　～ Sylphid Dream', zh: '神明降下恩惠之雨 ~ Sylphid Dream', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'shizuha', 'minoriko', 'hina', 'nitori', 'momiji', 'aya', 'sanae', 'kanako', 'suwako',
];
