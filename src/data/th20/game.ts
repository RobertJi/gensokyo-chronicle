import type { Stage, Track } from '../types';

export const overview = {
  lead: '幻想乡里有什么事正在发生，察觉的人却没几个。异常集中在山脚一片不该踏进去的土地：圣域。',
  intro: [
    '《东方锦上京》是东方 Project 的第二十作，2025 年 8 月发售。',
    '这一回没有谁在闹事。幻想乡只是慢慢地不对劲起来，反应最明显的地方是妖怪之山山脚的圣域。主角带着「异变石」进去：那里面是她们至今解决过的所有异变的力量。',
    '圣域的地下有一座祭坛，祭坛后面是一座金字塔。金字塔是人造的山，里面封着一位石头的女神。有人来请她出手：为了不让外面的秽流进来，把幻想乡整个定住。',
    '说明：这一作发售不久，本站手头的资料有限。人物和符卡是按日文攻略 wiki 整理的，故事只写到能确认的程度，曲目和关卡名大多还空着。',
  ],
  facts: [
    { dt: '发售', dd: '2025 年 8 月 17 日（Comic Market 106）' },
    { dt: '体验版', dd: '2025 年 5 月 5 日（第二十二回博丽神社例大祭）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '本站收录 51 条，分难度共 113 档' },
  ],
  keyVisualAlt: '地底的洞窟里一座石砌的金字塔，塔顶透下一线天光',
  keyVisualEmblem: '锦',
  castLead: '两位自机，以及从圣域到金字塔深处一路上会遇到的 Boss。',
  stagesLead: '从山脚的圣域往下走：地下的祭坛，金字塔，金字塔最深处的神社。关卡的正式名称本站还没有核对，下面的小标题是按内容写的。',
  cardsLead: '这里收了 51 条符卡，每一条都写了名字的意思。排列按关卡顺序，每条都有弹幕演示，点图可以切换难度。',
  teaser: ['C3', 'C10', 'C17', 'C21', 'C28', 'C29', 'C37', 'C41'],
  groupNotes: {
    '1 面': '姥芽的符卡前缀都是「尘」。',
    '2 面': '魑魅的符卡是泽、森、山三处的「气」。',
    '3 面': '驯子的符卡是迷宫、墙和陷阱。',
    '4 面': '唯曼的符卡一半是直播和数据，一半是鹿。',
    '5 面': '丰姬的符卡出自海神之女丰玉姬的神话：两颗管潮水的宝珠。',
    '6 面': '阿梨夜的符卡讲石头、冬天和化石。',
    'Extra': '先是唯曼的三张，然后是妮娜的十张：八张以「真实」开头，全是阴谋论。',
  } as Record<string, string>,
  cardsNote: '符名、关卡和难度来自日文攻略 wiki。自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作自机的 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '异变石', text: '主角带着的石头，里面是以往历次异变的力量。它在游戏里怎么用，本站还没有整理。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleZh: '山姥的地盘', place: '圣域',
    text: '妖怪之山山脚的圣域。山姥们住在这里，不欢迎外人。',
    midboss: ['ubame'], boss: ['ubame'], scene: 'sanctuary-forest', tracks: [] },
  { id: 'st2', label: '2 面', titleZh: '山河之气', place: '圣域深处',
    text: '越往里走，人和妖怪越少。山林里的怪事多了起来。',
    midboss: ['chimi'], boss: ['chimi'], scene: 'sanctuary-stream', tracks: [] },
  { id: 'st3', label: '3 面', titleZh: '被忘掉的道祖神', place: '圣域地下的祭坛',
    text: '圣域的地下有一座古人留下的祭坛。祭坛上的神等了很久，终于等到有人来。',
    boss: ['nareko'], scene: 'underground-altar',
    tracks: [{ ja: 'どうせなら命を賭けて謎を解け', zh: '既然如此就赌上性命来解谜吧', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleZh: '人造的山', place: '大金字塔',
    text: '祭坛后面是一座金字塔。它是照着一座山的样子造的。',
    boss: ['yuiman'], scene: 'great-pyramid', tracks: [] },
  { id: 'st5', label: '5 面', titleZh: '月之民', place: '大金字塔内',
    text: '金字塔里有月之都的人。',
    boss: ['toyohime'], scene: 'pyramid-interior', tracks: [] },
  { id: 'st6', label: '6 面', titleZh: '石之女神', place: '金字塔最深处',
    text: '最深处封着一座神社，和神社里的石之女神。',
    boss: ['ariya'], scene: 'sealed-shrine', tracks: [] },
  { id: 'ex', label: 'Extra', titleZh: '信息之海的蜃', place: '金字塔内',
    text: '金字塔里还有一个刚醒来的：一只满脑子「真相」的蜃。',
    midboss: ['yuiman'], boss: ['nina'], scene: 'mirage-city', tracks: [] },
];

export const otherTracks: Track[] = [];

export const cast = ['reimu', 'marisa', 'ubame', 'chimi', 'nareko', 'yuiman', 'toyohime', 'ariya', 'nina'];
