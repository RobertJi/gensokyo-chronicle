import type { Stage, Track } from '../types';
import { NO_CARDS } from '../th01/game';

export const overview = {
  lead: '魔界的人成群结队跑到这边来。四个人各自动身，去找魔界的神。',
  intro: [
    '《东方怪绮谈》是东方 Project 的第五作，1998 年 12 月发售，PC-98 时代的最后一作。玩法和上一作几乎一样，可以选的主角从两位变成了四位：灵梦、魔理沙、魅魔、幽香。',
    '据说通往魔界的门在山里的一个洞中。这阵子魔界的人大批涌到这边，主角进洞，穿过两个世界的交界，一路走到魔界深处的万魔殿。',
    '它是照着「最后一作」做的：音乐室里收了前几作几乎全部的曲子。下一作《红魔乡》要等到 2002 年，换了平台，也换了一批人物。',
  ],
  facts: [
    { dt: '发售', dd: '1998 年 12 月（Comic Market 55）' },
    { dt: '平台', dd: 'NEC PC-9801' },
    { dt: '制作', dd: 'ZUN Soft（Amusement Makers）' },
    { dt: '类型', dd: '纵向卷轴弹幕射击' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
  ],
  keyVisualAlt: '魔界的夜空下，一座宫殿悬在冰原的尽头',
  keyVisualEmblem: '绮',
  castLead: '四位自机，以及从山洞到万魔殿一路上的 Boss。',
  stagesLead: '山洞、交界、魔界的城镇、冰原、万魔殿。关卡名来自游戏内的标题。',
  cardsLead: NO_CARDS,
  teaser: [] as string[],
  groupNotes: {} as Record<string, string>,
  cardsNote: NO_CARDS,
  noCardsNote: NO_CARDS,
  system: [
    { name: '四位自机', text: '灵梦的攻击自动追踪，魔理沙集中在正前方，魅魔射得又快又密，幽香范围最广。' },
    { name: '沿用上一作', text: '慢速移动、擦弹加分这些都和《幻想乡》一样。' },
    { name: '4 面的两个 Boss', text: '雪和舞一起上场。先打倒谁，剩下的那一个就单独再打一场，弹幕和曲子都不同。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleJa: '万物神気', titleEn: 'Materialization', titleZh: '万物神气', place: '据说有魔界之门的山洞',
    text: '山里的一个洞。洞的深处有一扇门，门前有人守着。',
    boss: ['sara'], scene: 'makai-cave',
    tracks: [{ ja: 'Dream Express', zh: 'Dream Express', use: '道中' }, { ja: '魔法陣　～ Magic Square', zh: '魔法阵 ~ Magic Square', use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleJa: '魔空間', titleEn: 'Border Space', titleZh: '魔空间', place: '人间界与魔界的交界',
    text: '两个世界之间的空隙。迎面来了一个出门旅行的魔界人。',
    boss: ['louise'], scene: 'border-space',
    tracks: [{ ja: '夢想時空', zh: '梦想时空', use: '道中' }, { ja: '霊天　～ Spiritual Heaven', zh: '灵天 ~ Spiritual Heaven', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleJa: '魔界', titleEn: "Devil's World", titleZh: '魔界', place: '魔界的城镇',
    text: '魔界里有城镇，有人过日子。一个小女孩拦住了去路。',
    boss: ['alice'], scene: 'makai-town',
    tracks: [{ ja: 'Romantic Children', zh: 'Romantic Children', use: '道中' }, { ja: 'プラスチックマインド', zh: 'Plastic Mind', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleJa: '凍てつく世界で', titleEn: 'Ice Dream', titleZh: '在冻结的世界里', place: '冰雪世界',
    text: '城镇外面是一片冰原。一对魔法使搭档等在这里。',
    boss: ['yuki', 'mai'], scene: 'ice-world',
    tracks: [{ ja: 'メイプルワイズ', zh: 'Maple Wise', use: '道中' }, { ja: '禁断の魔法　～ Forbidden Magic', zh: '禁断的魔法 ~ Forbidden Magic', use: 'Boss（两人）' }, { ja: '真紅の少女　～ Crimson Dead!!', zh: '真红的少女 ~ Crimson Dead!!', use: 'Boss（只剩雪）' }, { ja: '裏切りの少女　～ Judas Kiss', zh: '背叛的少女 ~ Judas Kiss', use: 'Boss（只剩舞）' }] },
  { id: 'st5', label: '5 面', titleJa: '最後の審判', titleEn: 'Judgement Day', titleZh: '最后的审判', place: '万魔殿',
    text: '魔界之神的宫殿。Pandemonium 这个词是弥尔顿在《失乐园》里造的：被逐出天国的天使们给自己盖的殿堂。',
    boss: ['yumeko'], scene: 'pandemonium',
    tracks: [{ ja: 'the Last Judgement', zh: 'the Last Judgement', use: '道中' }, { ja: '悲しき人形　～ Doll of Misery', zh: '悲伤的人偶 ~ Doll of Misery', use: 'Boss' }] },
  { id: 'st6', label: '最终面', titleJa: '神戦', titleEn: 'Dream Battle', titleZh: '神战', place: '地点不明',
    text: '最后是造出魔界的神。',
    boss: ['shinki'], bossLabel: '最终 Boss', scene: 'makai-throne',
    tracks: [{ ja: '世界の果て　～ World\'s End', zh: '世界的尽头 ~ World\'s End', use: '道中' }, { ja: '神話幻想　～ Infinite Being', zh: '神话幻想 ~ Infinite Being', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleJa: '絵本のとびら開いて', titleEn: 'Open Sesami', titleZh: '打开绘本的门', place: '魔法之国',
    text: '通关后开放。3 面的小女孩抱着一本魔法书回来了。路上有扑克牌的士兵。',
    boss: ['alice'], scene: 'storybook-land',
    tracks: [{ ja: '不思議の国のアリス', zh: '不可思议之国的爱丽丝', use: '道中' }, { ja: 'the Grimoire of Alice', zh: 'the Grimoire of Alice', use: 'Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: '怪綺談　～ Mystic Square', zh: '怪绮谈 ~ Mystic Square', use: '标题画面' },
  { ja: '神社', zh: '神社', use: '坏结局' },
  { ja: 'Endless', zh: 'Endless', use: '好结局' },
  { ja: '久遠の楽園', zh: '久远的乐园', use: '好结局' },
  { ja: 'Mystic Dream', zh: 'Mystic Dream', use: '制作人员名单' },
  { ja: 'Peaceful Romancer', zh: 'Peaceful Romancer', use: 'Extra 结局' },
  { ja: '魂の休らむ所', zh: '灵魂安歇的地方', use: '登记名字' },
];

export const cast = ['reimu', 'marisa', 'mima', 'yuuka', 'sara', 'louise', 'alice', 'yuki', 'mai', 'yumeko', 'shinki'];
