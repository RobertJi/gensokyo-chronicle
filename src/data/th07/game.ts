import type { Stage, Track } from '../types';

export const overview = {
  lead: '五月了，雪还在下。有人把幻想乡的春天收走了，为的是让冥界的一棵樱花树满开。',
  intro: [
    '《东方妖妖梦》是东方 Project 的第七作，2003 年夏天发售。红魔馆的女仆长咲夜从上一作的敌人变成了第三位自机，八云紫、西行寺幽幽子、魂魄妖梦、爱丽丝这些后来的常客都在这一作登场。',
    '故事发生在一个不肯结束的冬天。已经是五月，幻想乡还是大雪纷飞，偶尔却有樱花瓣从天上飘下来。灵梦、魔理沙和咲夜各有各的理由，都决定出门把春天找回来。',
    '她们追着花瓣越飞越高，穿过云层，闯过隔开生死的结界，来到亡灵居住的冥界。白玉楼的主人收集了整个幻想乡的春天，要让庭院里那棵从不满开的妖怪樱「西行妖」开花。',
  ],
  facts: [
    { dt: '发售', dd: '2003 年 8 月 17 日（Comic Market 64）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra 和 Phantasm' },
    { dt: '符卡', dd: '141 张（各难度分别编号）' },
  ],
  keyVisualAlt: '白玉楼庭院里将要满开的西行妖',
  keyVisualEmblem: '桜',
  castLead: '三位自机，以及从雪原到冥界一路上会遇到的所有 Boss。',
  stagesLead: '从下着雪的地面出发，穿过云层，登上通往白玉楼的石阶。',
  cardsLead: '游戏里的符卡编号到 141，同一张符卡的各个难度分开编号。这里把它们并成 90 条，每一条都写了名字的意思。',
  teaser: ['15', '41', '65', '89', '109', '113', '140'],
  groupNotes: {
    '自机': '本作的 Bomb 分高速和低速两种：不按低速键放的是一招，按住低速键放的是另一招。三位自机各有两种装备，一共十二张。',
    '1 面': '五月的山野还是一片白。冰之妖精和冬天的妖怪，谁也不急着把春天找回来。',
    '2 面': '迷途之家住着一只黑猫。她把阴阳师的纹章、道家的仙术和佛门的护法，统统收进了自己的符卡。',
    '3 面': '雪夜，魔法森林。打开爱丽丝的人偶匣，循着一根根丝线，能从法兰西一路走到蓬莱。',
    '4 面': '白玉楼的赏花宴还没开席，云上已响起了合奏。中间那段独奏要交给哪位姐妹，得看是谁来叩冥界的门。',
    '5 面': '沿着白玉楼的石阶拾级而上，妖梦以剑引路。饿鬼、地狱、畜生、修罗、人、天，佛家所说的六道，都要在她剑下走一遭。',
    '6 面': '西行妖下，幽幽子等着一位故人。读到最后一张「反魂蝶」，还请留意她把花开到了几分。',
    'Extra': '通关正篇后开放。先是橙，然后是她的主人八云蓝。',
    'Phantasm': '通关 Extra，并且累计收取 60 种以上的符卡之后开放。流程和 Extra 相似，Boss 换成了八云紫。',
  } as Record<string, string>,
  cardsNote: '',
  system: [
    { name: '樱点与森罗结界', text: '击破敌人、擦弹都会攒「樱点」。攒满之后自机周围张开「森罗结界」，这期间中弹一次不会掉残机，结界替你挡下。' },
    { name: '高速与低速的 Bomb', text: '同一种装备有两张 Bomb：正常移动时放一张，按住低速键时放另一张，范围和威力各有侧重。' },
    { name: '三位自机、六种装备', text: '灵梦判定小、火力分散；魔理沙速度快、火力集中；咲夜的飞刀角度可调，Bomb 最多。' },
    { name: 'Extra 之后还有 Phantasm', text: '本作在 Extra 之上多了一关 Phantasm。两关的道中几乎相同，但弹幕更密，Boss 从式神换成了式神的主人。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleJa: '白銀の春', titleZh: '白银之春', titleEn: 'Cherry petals',
    place: '下着雪的山野',
    text: '五月的雪原。冬天的妖怪和冰之妖精在这里过得正舒服。',
    midboss: ['cirno'], boss: ['letty'], scene: 'snowfield',
    tracks: [
      { ja: '無何有の郷　～ Deep Mountain', zh: '无何有之乡 ~ Deep Mountain', use: '道中' },
      { ja: 'クリスタライズシルバー', zh: 'Crystallize Silver', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleJa: 'マヨヒガの黒猫', titleZh: '迷途之家的黑猫', titleEn: 'It wanders here and there',
    place: '迷途之家',
    text: '深山里谁也找不到路的村落。住在这里的是一只猫。',
    midboss: ['chen'], boss: ['chen'], scene: 'mayohiga',
    tracks: [
      { ja: '遠野幻想物語', zh: '远野幻想物语', use: '道中' },
      { ja: 'ティアオイエツォン(withered leaf)', zh: '凋叶棕 (withered leaf)', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleJa: '人形租界の夜', titleZh: '人偶租界之夜', titleEn: 'Even a doll shed tears',
    place: '魔法森林上空',
    text: '下着雪的夜晚。森林里住着一位人偶使。',
    midboss: ['alice'], boss: ['alice'], scene: 'snowy-forest',
    tracks: [
      { ja: 'ブクレシュティの人形師', zh: '布加勒斯特的人偶师', use: '道中' },
      { ja: '人形裁判　～ 人の形弄びし少女', zh: '人偶裁判 ~ 玩弄人形的少女', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleJa: '雲の上の桜花結界', titleZh: '云上的樱花结界', titleEn: 'Sing a song of cherry tree',
    place: '云层之上，冥界的大门前',
    text: '云上已是春天，樱花瓣漫天飞舞。一道巨大的结界隔开了现世和冥界。',
    midboss: ['lily'], boss: ['prismriver'], scene: 'above-clouds',
    tracks: [
      { ja: '天空の花の都', zh: '天空的花都', use: '道中' },
      { ja: '幽霊楽団　～ Phantom Ensemble', zh: '幽灵乐团 ~ Phantom Ensemble', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleJa: '白玉楼階段の幻闘', titleZh: '白玉楼阶梯的幻斗', titleEn: 'Cherry petals have fallen',
    place: '冥界 通往白玉楼的石阶',
    text: '望不到头的石阶，两旁开满了樱花。守在这里的是白玉楼的庭师。',
    midboss: ['youmu'], boss: ['youmu'], scene: 'stairway',
    tracks: [
      { ja: '東方妖々夢　～ Ancient Temple', zh: '东方妖妖梦 ~ Ancient Temple', use: '道中' },
      { ja: '広有射怪鳥事　～ Till When?', zh: '广有射怪鸟事 ~ Till When?', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleJa: '彼の世に嬢の亡骸', titleZh: '彼世的少女亡骸', titleEn: 'Perfect Cherry Blossom',
    place: '白玉楼 西行妖之下',
    text: '庭院深处，一棵巨大的樱花树只差一点就要满开。树下站着亡灵的公主。',
    midboss: ['youmu'], boss: ['yuyuko'], scene: 'saigyou-ayakashi',
    tracks: [
      { ja: 'アルティメットトゥルース', zh: 'Ultimate Truth', use: '道中' },
      { ja: '幽雅に咲かせ、墨染の桜　～ Border of Life', zh: '优雅地绽放吧，墨染之樱 ~ Border of Life', use: 'Boss' },
      { ja: 'ボーダーオブライフ', zh: 'Border of Life', use: '最后的符卡' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleJa: '妖怪の式の式', titleZh: '妖怪的式神的式神', titleEn: 'Fox in Fairy land',
    place: '夜里的樱花林',
    text: '异变过后，冥界的结界还没修好。受托来修的妖怪没睡醒，出面的是她的式神。',
    midboss: ['chen'], boss: ['ran'], scene: 'night-sakura',
    tracks: [
      { ja: '妖々跋扈', zh: '妖妖跋扈', use: '道中' },
      { ja: '少女幻葬　～ Necro-Fantasy', zh: '少女幻葬 ~ Necro-Fantasy', use: 'Boss' },
    ],
  },
  {
    id: 'ph', label: 'Phantasm',
    titleJa: '人妖の境界', titleZh: '人妖的境界', titleEn: 'Phantasmagoria',
    place: '夜里的樱花林',
    text: '同一片樱花林，这一回主人终于醒了。',
    midboss: ['ran'], boss: ['yukari'], scene: 'night-sakura',
    tracks: [
      { ja: '妖々跋扈　～ Who done it!', zh: '妖妖跋扈 ~ Who done it!', use: '道中' },
      { ja: 'ネクロファンタジア', zh: 'Necrofantasia', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '妖々夢　～ Snow or Cherry Petal', zh: '妖妖梦 ~ Snow or Cherry Petal', use: '标题画面' },
  { ja: 'さくらさくら　～ Japanize Dream...', zh: '樱花樱花 ~ Japanize Dream...', use: '结局' },
  { ja: '春風の夢', zh: '春风之梦', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'sakuya', 'cirno', 'letty', 'chen', 'alice', 'lily',
  'prismriver', 'lunasa', 'merlin', 'lyrica', 'youmu', 'yuyuko', 'ran', 'yukari',
];
