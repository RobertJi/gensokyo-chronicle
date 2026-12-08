import type { Stage, Track } from '../types';
import { NO_CARDS } from '../th01/game';

export const overview = {
  lead: '「幻想乡」三个字头一回出现，是这一作的标题。山里有一片湖，湖对面是一座洋馆，洋馆的主人在睡觉。',
  intro: [
    '《东方幻想乡》是东方 Project 的第四作，1998 年 8 月发售。玩法回到了纵向卷轴的弹幕射击，后来各作的样子在这一作里定了下来：主角从灵梦和魔理沙里选一个，按住键可以慢速移动，贴着弹飞有奖励。',
    '神社又被妖怪挤满了。来路指向山里的一片湖，湖水退下去以后露出一条路，通往一座叫梦幻馆的洋馆。',
    '洋馆的主人叫幽香。许多年后，她以「风见幽香」的名字在《花映塚》里再次登场。',
    '「幻想乡」这时候还只是标题。旧作里对舞台的说法是「东边某个国家的山里」，把它当地名用是 2002 年以后的事。',
  ],
  facts: [
    { dt: '发售', dd: '1998 年 8 月（Comic Market 54）' },
    { dt: '平台', dd: 'NEC PC-9801' },
    { dt: '制作', dd: 'ZUN Soft（Amusement Makers）' },
    { dt: '类型', dd: '纵向卷轴弹幕射击' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
  ],
  keyVisualAlt: '山间的湖面上起着雾，对岸露出一座洋馆的尖顶',
  keyVisualEmblem: '幻',
  castLead: '两位自机，以及从山路到梦幻馆一路上的 Boss。',
  stagesLead: '山路、湖、退了水的湖底、洋馆。关卡名来自游戏内的标题。',
  cardsLead: NO_CARDS,
  teaser: [] as string[],
  groupNotes: {} as Record<string, string>,
  cardsNote: NO_CARDS,
  noCardsNote: NO_CARDS,
  system: [
    { name: '两位自机', text: '灵梦的攻击范围广，魔理沙的火力集中。每人还有两种副武器可选。选了谁，1 面的时间和 4 面的 Boss 会跟着变。' },
    { name: '慢速移动', text: '按住键，移动会变慢，方便在弹缝里钻。这个操作从这一作开始有。' },
    { name: '擦弹', text: '贴着敌弹飞过去能加分。后来各作里的 Graze 是从这里来的。' },
    { name: 'Bomb', text: '灵梦的叫灵击，魔理沙的画面上写的是 Bomb。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleJa: '幻野／幻夜', titleEn: 'Phantom Land / Phantom Night', titleZh: '幻野／幻夜', place: '山路',
    text: '进山的路。灵梦走的是白天，魔理沙走的是夜里，标题和曲子也跟着不同。',
    boss: ['orange'], scene: 'mountain-path',
    tracks: [{ ja: 'Witching Dream', zh: 'Witching Dream', use: '道中（灵梦）' }, { ja: "Selene's light", zh: "Selene's light", use: '道中（魔理沙）' }, { ja: '装飾戦　～ Decoration Battle', zh: '装饰战 ~ Decoration Battle', use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleJa: '枯渇', titleEn: 'Lake of Blood', titleZh: '枯竭', place: '山里的湖上',
    text: '山里的湖。守湖的是一个吸血鬼少女。',
    midboss: ['kurumi'], boss: ['kurumi'], scene: 'blood-lake',
    tracks: [{ ja: 'Break the Sabbath', zh: 'Break the Sabbath', use: '道中' }, { ja: '紅響曲　～ Scarlet Phoneme', zh: '红响曲 ~ Scarlet Phoneme', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleJa: '冥幽', titleEn: 'Darkness', titleZh: '冥幽', place: '退了水的湖底',
    text: '湖水退了，湖底露出一条路。路的尽头是洋馆的大门。这一面的曲子是 Bad Apple!!：2009 年，它的一首改编曲配上一段黑白剪影动画，传遍了网络。',
    midboss: ['elly'], boss: ['elly'], scene: 'drained-lake',
    tracks: [{ ja: 'Bad Apple!!', zh: 'Bad Apple!!', use: '道中' }, { ja: '霊戦　～ Perdition crisis', zh: '灵战 ~ Perdition crisis', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleJa: '夢幻', titleEn: 'Dream of Frail Girl', titleZh: '梦幻', place: '梦幻馆内',
    text: '洋馆里面。没选的那一位主角追了上来。',
    boss: ['reimu', 'marisa'], bossLabel: '关底（没选的那一位）', scene: 'mugenkan-hall',
    tracks: [{ ja: 'アリスマエステラ', zh: 'Alice Maestra', use: '道中' }, { ja: '少女綺想曲　～ Capriccio', zh: '少女绮想曲 ~ Capriccio', use: 'Boss（灵梦）' }, { ja: '星の器　～ Casket of Star', zh: '星之器 ~ Casket of Star', use: 'Boss（魔理沙）' }] },
  { id: 'st5', label: '5 面', titleJa: '幻想', titleEn: 'Phantasmagoria', titleZh: '幻想', place: '梦幻馆最深处',
    text: '洋馆的最里面。主人刚被吵醒。',
    boss: ['yuuka'], scene: 'mugenkan-depths',
    tracks: [{ ja: 'Lotus Love', zh: 'Lotus Love', use: '道中' }, { ja: '眠れる恐怖　～ Sleeping Terror', zh: '沉睡的恐怖 ~ Sleeping Terror', use: 'Boss' }] },
  { id: 'st6', label: '最终面', titleJa: '追撃', titleEn: 'Raspberry Trap', titleZh: '追击', place: '地点不明',
    text: '幽香跑了。这一面是追着她打。',
    boss: ['yuuka'], bossLabel: '最终 Boss', scene: 'dream-border',
    tracks: [{ ja: 'Dream Land', zh: 'Dream Land', use: '道中' }, { ja: '幽夢　～ Inanimate Dream', zh: '幽梦 ~ Inanimate Dream', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleJa: 'すばらしい君に静かな瞑りを', titleEn: 'Puckish Angel', titleZh: '给出色的你一场安静的长眠', place: '梦幻世界',
    text: '通关后开放。梦幻世界里住着一对恶魔姐妹。',
    midboss: ['yuuka'], boss: ['mugetsu', 'gengetsu'], scene: 'dream-world-sky',
    tracks: [{ ja: '禁じざるをえない遊戯', zh: '不得不禁止的游戏', use: '道中' }, { ja: 'メイド幻想　～ Icemilk Magic', zh: '女仆幻想 ~ Icemilk Magic', use: 'Boss（梦月）' }, { ja: 'かわいい悪魔　～ Innocence', zh: '可爱的恶魔 ~ Innocence', use: 'Boss（幻月）' }] },
];

export const otherTracks: Track[] = [
  { ja: '幻想郷　～ Lotus Land Story', zh: '幻想乡 ~ Lotus Land Story', use: '标题画面' },
  { ja: 'Days', zh: 'Days', use: '坏结局' },
  { ja: 'Peaceful', zh: 'Peaceful', use: '好结局' },
  { ja: 'Arcadian Dream', zh: 'Arcadian Dream', use: '制作人员名单' },
  { ja: '幻想の住人', zh: '幻想的住民', use: '登记名字' },
];

export const cast = ['reimu', 'marisa', 'orange', 'kurumi', 'elly', 'yuuka', 'mugetsu', 'gengetsu'];
