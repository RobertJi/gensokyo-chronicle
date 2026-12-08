import type { Stage, Track } from '../types';

export const NO_CARDS = '旧作里还没有符卡。给弹幕起名字、出招前先宣言的规矩，是从《红魔乡》开始的。';

export const overview = {
  lead: '东方 Project 的第一作不是弹幕射击。巫女在画面底下跑来跑去，把一只阴阳玉打上去，翻掉所有的牌子。',
  intro: [
    '《东方灵异传》是东方 Project 的第一作，运行在日本电气的 PC-9801 电脑上。它是 ZUN 上大学时写的：1996 年 11 月在东京电机大学的校园祭上展出，1997 年 8 月和第二作一起在 Comic Market 上发售。',
    '玩法接近打砖块。画面上排着一片牌子，灵梦用御币抽、用脚铲、用符打，让阴阳玉弹来弹去，把牌子全部翻过来就过关。阴阳玉砸到自己也算失误。每到第五关是一场 Boss 战。',
    '全程 20 关。打完前 5 关会分成两条路：魔界，或者地狱。两条路的场景、Boss 和结局都不一样。',
  ],
  facts: [
    { dt: '展出', dd: '1996 年 11 月（东京电机大学第 20 回鸠山祭）' },
    { dt: '发售', dd: '1997 年 8 月（Comic Market 52）' },
    { dt: '平台', dd: 'NEC PC-9801' },
    { dt: '制作', dd: 'ZUN Soft（Amusement Makers）' },
    { dt: '类型', dd: '固定画面的动作射击（打砖块式）' },
    { dt: '关卡', dd: '20 关，中途分魔界、地狱两条路线' },
  ],
  keyVisualAlt: '神社的鸟居前，一只红白两色的阴阳玉悬在半空',
  keyVisualEmblem: '灵',
  castLead: '主角灵梦，和两条路线上的七个 Boss。Boss 的名字在游戏里用罗马字写，这里的汉字是通行的译法。',
  stagesTitle: '路线',
  stagesLead: '前 5 关在神社。之后选一条路走到底，每 5 关换一处场景、打一个 Boss。',
  cardsLead: NO_CARDS,
  teaser: [] as string[],
  groupNotes: {} as Record<string, string>,
  cardsNote: NO_CARDS,
  noCardsNote: NO_CARDS,
  system: [
    { name: '翻牌子', text: '每一关的目标是把画面上的牌子全部翻过来。能碰到牌子的只有阴阳玉。' },
    { name: '打阴阳玉', text: '灵梦只能左右移动。她用御币抽、滑铲、发射符札三种办法改变阴阳玉的方向。阴阳玉落下来砸到她，算失误。' },
    { name: '灵击', text: '相当于后来的 Bomb，次数有限，用了能清掉画面上的弹。' },
    { name: '两条路线', text: '第 5 关之后选魔界或者地狱。两边各有三个 Boss，结局也分开算。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'shrine', label: '共通', titleJa: '神社', titleZh: '神社', place: '1～5 面',
    text: '从博丽神社出发。第 5 关的守门人拦在门前。',
    boss: ['singyoku'], bossLabel: 'Boss', scene: 'shrine-gate',
    tracks: [{ ja: '永遠の巫女', zh: '永远的巫女', use: '1～4 面' }, { ja: 'The Positive and Negative', zh: 'The Positive and Negative', use: '5 面 Boss' }] },
  { id: 'makai1', label: '魔界', titleJa: 'ゲート', titleZh: '门', place: '6～10 面',
    text: '通往魔界的门。守在这里的是五只眼睛。',
    boss: ['yuugenmagan'], bossLabel: 'Boss', scene: 'makai-gate',
    tracks: [{ ja: 'Highly Responsive to Prayers', zh: 'Highly Responsive to Prayers', use: '6～9 面' }, { ja: '天使伝説', zh: '天使传说', use: '10 面 Boss' }] },
  { id: 'makai2', label: '魔界', titleJa: 'ヴィナの廃墟', titleZh: '维纳的废墟', place: '11～15 面',
    text: '魔界里的一片废墟。',
    boss: ['elis'], bossLabel: 'Boss', scene: 'vina-ruins',
    tracks: [{ ja: 'Oriental Magician', zh: 'Oriental Magician', use: '11～14 面' }, { ja: '魔鏡', zh: '魔镜', use: '15 面 Boss' }] },
  { id: 'makai3', label: '魔界', titleJa: '堕ちたる神殿', titleZh: '堕落的神殿', place: '16～20 面',
    text: '魔界路线的终点。神殿里是死之天使。',
    boss: ['sariel'], bossLabel: '最终 Boss', scene: 'fallen-temple',
    tracks: [{ ja: 'The Legend of KAGE', zh: 'The Legend of KAGE', use: '16～19 面' }, { ja: 'いざ、倒れ逝くその時まで', zh: '来吧，直到倒下逝去的那一刻', use: '最终 Boss 第一形态' }, { ja: '死なばもろとも', zh: '要死就一起死', use: '最终 Boss 第二形态' }] },
  { id: 'hell1', label: '地狱', titleJa: '祠', titleZh: '祠', place: '6～10 面',
    text: '通往地狱的路上有一座小祠。里面住着一个恶灵。',
    boss: ['mima'], bossLabel: 'Boss', scene: 'small-shrine',
    tracks: [{ ja: '東方怪奇談', zh: '东方怪奇谈', use: '6～9 面' }, { ja: '天使伝説', zh: '天使传说', use: '10 面 Boss' }] },
  { id: 'hell2', label: '地狱', titleJa: '炎の腐界', titleZh: '炎之腐界', place: '11～15 面',
    text: '烧着火的地底。',
    boss: ['kikuri'], bossLabel: 'Boss', scene: 'burning-underworld',
    tracks: [{ ja: '破邪の小太刀', zh: '破邪的小太刀', use: '11～14 面' }, { ja: '魔鏡', zh: '魔镜', use: '15 面 Boss' }] },
  { id: 'hell3', label: '地狱', titleJa: '静かなる神殿', titleZh: '寂静的神殿', place: '16～20 面',
    text: '地狱路线的终点。神殿里坐着一位剑士。',
    boss: ['konngara'], bossLabel: '最终 Boss', scene: 'silent-temple',
    tracks: [{ ja: '永遠の巫女', zh: '永远的巫女', use: '16～19 面' }, { ja: '星幽剣士', zh: '星幽剑士', use: '最终 Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: 'A Sacred Lot', zh: 'A Sacred Lot', use: '标题画面' },
  { ja: 'アイリス', zh: 'Iris', use: '结局' },
];

export const cast = ['reimu', 'singyoku', 'yuugenmagan', 'elis', 'sariel', 'mima', 'kikuri', 'konngara'];
