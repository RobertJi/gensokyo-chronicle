import type { Stage, Track } from '../types';

export const overview = {
  lead: '幻想乡里流行起一种卡牌，每一张封着某个人的一点能力。人人都在买，人人都在卖，没人知道是谁做的。',
  intro: [
    '《东方虹龙洞》是东方 Project 的第十八作，2021 年 5 月发售。这一作里主角可以花钱买卡牌，用别人的能力来闯关。',
    '卡牌叫「能力卡牌」，里面封着幻想乡住民的力量：巫女的阴阳玉、魔法使的八卦炉、吸血鬼的獠牙。有了它，谁都能用上别人的本事。牌越炒越贵。',
    '牌的原料是一种叫龙珠的矿石，出自妖怪之山的矿洞「虹龙洞」。把矿挖出来的是一只大蜈蚣，做成牌的是天狗的头领，让牌能够易手的是一位市场的神。这位神快要被人忘掉了，她需要一场热闹的买卖来续命。',
  ],
  facts: [
    { dt: '发售', dd: '2021 年 5 月 4 日' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '97 张（各难度分别编号）' },
  ],
  keyVisualAlt: '夜空里一道月光照出的彩虹，彩虹尽头是云上的集市',
  keyVisualEmblem: '虹',
  castLead: '四位自机，以及从山脚到云上的市场一路上会遇到的所有 Boss。',
  stagesLead: '顺着卡牌的来路往上找：山脚、森林、高地、矿洞口，最后是云上的市场。',
  cardsLead: '游戏里的符卡编号到 97，同一张符卡的各个难度分开编号。这里并成 52 条，每一条都写了名字的意思。说明：这里的「符卡」是 Boss 的弹幕，和故事里买卖的「能力卡牌」是两回事。',
  teaser: ['1', '29', '37', '57', '61', '81', '88', '96'],
  groupNotes: {
    '1 面': '三花的符卡是两句改过的吉利话。',
    '2 面': '高岭的符卡是森林和树叶。',
    '3 面': '山如的符卡全是高山植物：云间草、薄雪草、驹草。',
    '4 面': '魅须丸的符卡全是阴阳玉。',
    '5 面': '龙的符卡是四个带「星」「虹」「光」的汉语成语。',
    '6 面': '千亦的符卡没有前缀，讲的是市场：供物、收藏、买卖、领地、庇护所。',
    'Extra': '通关正篇后开放。先是典的三张，然后是百百世：蛊毒、采矿、吃龙。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡和能力卡牌还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '能力卡牌', text: '开局选一张牌带着。每打完一关会开一次店，用这一关赚的钱买一张新牌。牌有的增加子机，有的改变 Bomb，有的在中弹时救一命。买过的牌以后可以在开局时直接选。' },
    { name: '钱', text: '打倒敌人会掉钱，打得越快掉得越多。中弹一次会丢掉一部分钱。' },
    { name: '残机与 Bomb', text: '残机和 Bomb 的碎片也是以卡牌的样子掉出来的。' },
    { name: '反复玩', text: '牌是越攒越多的。第一次打不过，攒了牌下次就强一些，这是本作的设计思路。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleZh: '阵雨里的小贩', place: '妖怪之山的山脚',
    text: '刚下过一阵雨。路边有只猫在兜售卡牌。',
    midboss: ['mike'], boss: ['mike'], scene: 'mountain-foot-rain',
    tracks: [{ ja: '妖異達の通り雨', zh: '妖异们的阵雨', use: '道中' }, { ja: '大吉キトゥン', zh: '大吉小猫', use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleZh: '深绿里的断崖', place: '妖怪之山的森林',
    text: '山腰的密林和断崖。山童在这里做着卡牌的大买卖。',
    midboss: ['takane'], boss: ['takane'], scene: 'forest-cliff',
    tracks: [{ ja: '深緑に隠された断崖', zh: '藏在深绿里的断崖', use: '道中' }, { ja: 'バンデットリィテクノロジー', zh: 'Banditry Technology', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleZh: '驹草开着的雪原', place: '妖怪之山的高地',
    text: '树线以上，积雪终年不化，石缝里开着粉色的驹草。',
    midboss: ['sannyo'], boss: ['sannyo'], scene: 'alpine-snowfield',
    tracks: [{ ja: '駒草咲くパーペチュアルスノー', zh: '驹草盛开的万年雪', use: '道中' }, { ja: 'スモーキングドラゴン', zh: 'Smoking Dragon', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleZh: '荒废的矿山', place: '虹龙洞',
    text: '半山腰一处废弃的矿场，洞壁闪着虹色的光。',
    boss: ['misumaru'], scene: 'rainbow-dragon-cave',
    tracks: [{ ja: '廃れゆく産業遺構', zh: '日渐荒废的产业遗迹', use: '道中' }, { ja: '神代鉱石', zh: '神代矿石', use: 'Boss' }] },
  { id: 'st5', label: '5 面', titleZh: '逢魔之时', place: '妖怪之山山顶的上空',
    text: '黄昏，山顶上方聚起了云。天狗的头领在这里等着。',
    midboss: ['tsukasa'], boss: ['megumu'], scene: 'summit-dusk',
    tracks: [{ ja: '待ちわびた逢魔が時', zh: '期盼已久的逢魔之时', use: '道中' }, { ja: '星降る天魔の山', zh: '星降的天魔之山', use: 'Boss' }] },
  { id: 'st6', label: '6 面', titleZh: '月虹下的市场', place: '月虹市场',
    text: '夜里，月光照出一道彩虹。彩虹的尽头开着一处集市。',
    midboss: ['tsukasa'], boss: ['chimata'], scene: 'lunar-rainbow-market',
    tracks: [{ ja: 'ルナレインボー', zh: 'Lunar Rainbow', use: '道中' }, { ja: 'あの賑やかな市場は今どこに　～ Immemorial Marketeers', zh: '那热闹的市场如今在何处 ~ Immemorial Marketeers', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleZh: '地下的大线路网', place: '虹龙洞深处',
    text: '矿洞往下是纵横交错的坑道。挖矿的人还在里面。',
    midboss: ['tsukasa'], boss: ['momoyo'], scene: 'mine-tunnels',
    tracks: [{ ja: '幻想の地下大線路網', zh: '幻想的地下大线路网', use: '道中' }, { ja: '龍王殺しのプリンセス', zh: '弑龙王的公主', use: 'Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: '虹の架かる幻想郷', zh: '架着彩虹的幻想乡', use: '标题画面' },
  { ja: '風の循環　～ Wind Tour', zh: '风的循环 ~ Wind Tour', use: '结局' },
  { ja: '虹色の世界', zh: '虹色的世界', use: '制作人员名单' },
];

export const cast = ['reimu', 'marisa', 'sakuya', 'sanae', 'mike', 'takane', 'sannyo', 'misumaru', 'tsukasa', 'megumu', 'chimata', 'momoyo'];
