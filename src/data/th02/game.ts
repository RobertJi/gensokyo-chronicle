import type { Stage, Track } from '../types';
import { NO_CARDS } from '../th01/game';

export const overview = {
  lead: '巫女从山里修行回来，神社被妖怪占了。从这一作起，东方是纵向卷轴的弹幕射击。',
  intro: [
    '《东方封魔录》是东方 Project 的第二作，1997 年 8 月和第一作同时发售。上一作的灵梦只能在地上左右跑，这一作她上了天：系列里头一部纵向卷轴的弹幕射击游戏。',
    '灵梦在山里修行了一阵，回到神社，发现里面住满了妖怪和幽灵。她骑上会飞的老乌龟玄爷，一路追到幕后的人那里。',
    '后来的另一位主角雾雨魔理沙，是在这一作里头一回登场的。她这时候是敌人。',
  ],
  facts: [
    { dt: '发售', dd: '1997 年 8 月（Comic Market 52）' },
    { dt: '平台', dd: 'NEC PC-9801' },
    { dt: '制作', dd: 'ZUN Soft（Amusement Makers）' },
    { dt: '类型', dd: '纵向卷轴弹幕射击' },
    { dt: '关卡', dd: '5 面，另有 Extra' },
  ],
  keyVisualAlt: '天刚亮时的神社上空，一位巫女坐在乌龟背上飞着',
  keyVisualEmblem: '封',
  castLead: '灵梦和她的乌龟，以及一路上的 Boss。3 面的 Boss 在游戏里没有名字，这里没有单列。',
  stagesLead: '从神社出发，穿过一片叫幻梦界的地方，打进灵魔殿。关卡名来自游戏内的标题。',
  cardsLead: NO_CARDS,
  teaser: [] as string[],
  groupNotes: {} as Record<string, string>,
  cardsNote: NO_CARDS,
  noCardsNote: NO_CARDS,
  system: [
    { name: '三种装备', text: '出发前选一种：机动型移动快、射击范围广，但阴阳玉不攻击；防御型的阴阳玉发射宽幅的弹；攻击型的阴阳玉发射导弹。' },
    { name: '灵击', text: '相当于后来的 Bomb。三种装备的灵击各不相同。' },
    { name: 'Extra', text: '通关后开放的追加关卡，从这一作开始有。它的副题是 for Lunatic Gamers。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleJa: '紫野', titleEn: 'Purple Dawn', titleZh: '紫野', place: '博丽神社',
    text: '天刚亮的神社。石阶、长桥，然后是一辆战车。',
    boss: ['rika'], scene: 'shrine-dawn',
    tracks: [{ ja: '博麗　～ Eastern Wind', zh: '博丽 ~ Eastern Wind', use: '道中' }, { ja: "She's in a temper!!", zh: "She's in a temper!!", use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleJa: '雷獣', titleEn: 'Midnight Rainstorm', titleZh: '雷兽', place: '夜里的树林',
    text: '半夜下起了暴雨。红色的树林里等着一位武士。',
    boss: ['meira'], scene: 'red-forest-storm',
    tracks: [{ ja: 'End of Daylight', zh: 'End of Daylight', use: '道中' }, { ja: 'やみのちから', zh: '暗之力', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleJa: '紅夢', titleEn: 'Scarlet Dream', titleZh: '红梦', place: '幻梦界',
    text: '去灵魔殿要经过幻梦界。这一面的 Boss 站在台座上，在游戏里没有名字。',
    boss: [], scene: 'dream-world',
    tracks: [{ ja: '幻夢界', zh: '幻梦界', use: '道中' }, { ja: '死を賭して', zh: '赌上性命', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleJa: '霊魔', titleEn: 'Revengeful Ghost', titleZh: '灵魔', place: '灵魔殿',
    text: '灵魔殿的里面和庭院。守在这里的是一位魔法使。',
    boss: ['marisa'], scene: 'reimaden',
    tracks: [{ ja: 'ひもろぎ、むらさきにもえ', zh: '神篱，燃作紫色', use: '道中' }, { ja: '恋色マジック', zh: '恋色魔法', use: 'Boss' }] },
  { id: 'st5', label: '5 面', titleJa: '封魔', titleEn: '東方封魔録 and ...', titleZh: '封魔', place: '灵魔殿深处',
    text: '最后一面。打到后来，背景换成了一颗带环的星球，越来越大。',
    boss: ['mima'], bossLabel: '最终 Boss', scene: 'ringed-planet',
    tracks: [{ ja: '東方封魔録　～ 幽幻乱舞', zh: '东方封魔录 ~ 幽幻乱舞', use: '道中' }, { ja: 'Complete Darkness', zh: 'Complete Darkness', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleJa: '異空', titleEn: 'for Lunatic Gamers', titleZh: '异空', place: '异空间',
    text: '通关后开放。里香又来了，这次开的是会飞的战车。',
    boss: ['rika'], scene: 'strange-sky',
    tracks: [{ ja: 'エキストララブ', zh: 'Extra Love', use: '道中' }, { ja: '戦車むすめのみるゆめ', zh: '战车少女做的梦', use: 'Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: '東方封魔録　～ 浄土曼荼羅', zh: '东方封魔录 ~ 净土曼荼罗', use: '标题画面' },
  { ja: '遠野の森', zh: '远野之森', use: '结局' },
  { ja: '昔話わんだーらんど', zh: '昔话 Wonderland', use: '制作人员名单' },
];

export const cast = ['reimu', 'genjii', 'rika', 'meira', 'marisa', 'mima'];
