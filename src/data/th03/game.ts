import type { Stage, Track } from '../types';
import { NO_CARDS } from '../th01/game';

export const overview = {
  lead: '神社旁边冒出一座遗迹，传说进去的人能实现一个愿望。九个人，两两对打。',
  intro: [
    '《东方梦时空》是东方 Project 的第三作，1997 年 12 月发售。它是系列里头一部对战型的弹幕射击：画面分成左右两半，两个人各打各的，把攻击送到对面去。八年后的《花映塚》用的是同一套玩法。',
    '博丽神社附近突然出现了一座遗迹。传说先进去的人能实现一个愿望，于是各路人马都来了，先得分出个胜负。',
    '遗迹其实是一艘船。船上的人来自另一个世界，她们要找的是「魔法」存在的证据。',
  ],
  facts: [
    { dt: '发售', dd: '1997 年 12 月（Comic Market 53）' },
    { dt: '平台', dd: 'NEC PC-9801' },
    { dt: '制作', dd: 'ZUN Soft（Amusement Makers）' },
    { dt: '类型', dd: '对战型弹幕射击' },
    { dt: '人物', dd: '9 位' },
  ],
  keyVisualAlt: '神社旁的树林里露出一座石造遗迹，入口亮着不属于这里的光',
  keyVisualEmblem: '梦',
  castLead: '七位参赛者，和遗迹里的两个人。',
  stagesTitle: '流程',
  stagesLead: '这一作没有固定的关卡。故事模式里先和其余的参赛者一场一场打，最后两场的对手是遗迹里的两个人。',
  cardsLead: NO_CARDS,
  teaser: [] as string[],
  groupNotes: {} as Record<string, string>,
  cardsNote: NO_CARDS,
  noCardsNote: NO_CARDS,
  system: [
    { name: '分屏对战', text: '画面左右各一半。两边各打各的敌人，把攻击送到对方那边，先撑不住的一方输。' },
    { name: '蓄力与量表', text: '按住射击键可以蓄力。量表攒到一定程度，能强化自己，也能向对面发动攻击。' },
    { name: 'Boss 攻击', text: '量表攒满，自己的人物会出现在对方的画面里当 Boss。每个人物的 Boss 攻击都有名字，比如灵梦的叫「Armored 阴阳玉」，魅魔的叫「幽幻乱舞」。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'rivals', label: '前半', titleZh: '争一个愿望', place: '遗迹外',
    text: '对手是其余的参赛者。巫女、恶灵、魔法使、魔女、公主、骚灵、科学家，谁赢了谁进去。',
    boss: ['reimu', 'mima', 'marisa', 'ellen', 'kotohime', 'kana', 'rikako'], bossLabel: '参赛者', scene: 'ruins-entrance',
    tracks: [
      { ja: '東方妖恋談', zh: '东方妖恋谈', use: '灵梦' },
      { ja: 'Reincarnation', zh: 'Reincarnation', use: '魅魔' },
      { ja: 'Dim. Dream', zh: 'Dim. Dream', use: '魔理沙' },
      { ja: 'Tabula rasa　～ 空白少女', zh: 'Tabula rasa ~ 空白少女', use: '爱莲' },
      { ja: 'Maniacal Princess', zh: 'Maniacal Princess', use: '小兔姬' },
      { ja: '夢消失　～ Lost Dream', zh: '梦消失 ~ Lost Dream', use: '卡娜' },
      { ja: '夢幻遊戯　～ Dream War', zh: '梦幻游戏 ~ Dream War', use: '理香子' },
      { ja: '魔法決戦！　～ Fight it out!', zh: '魔法决战！~ Fight it out!', use: '第七场' },
    ] },
  { id: 'ship', label: '最后两场', titleZh: '遗迹里的人', place: '遗迹（可能性空间移动船）',
    text: '进了遗迹才知道那是一艘船。先出来的是助手，然后是教授。',
    boss: ['chiyuri', 'yumemi'], bossLabel: '对手', scene: 'ship-interior',
    tracks: [
      { ja: 'Sailor of Time', zh: 'Sailor of Time', use: '千百合' },
      { ja: '非統一魔法世界論', zh: '非统一魔法世界论', use: '过场' },
      { ja: '魔法鐘愛', zh: '魔法钟爱', use: '梦美登场' },
      { ja: 'Strawberry Crisis!!', zh: 'Strawberry Crisis!!', use: '梦美' },
    ] },
];

export const otherTracks: Track[] = [
  { ja: '夢は時空を越えて', zh: '梦超越时空', use: '标题画面' },
  { ja: 'Selection', zh: 'Selection', use: '选择人物' },
  { ja: '久遠の夢', zh: '久远之梦', use: '结局（共用）' },
  { ja: '東方の青い空', zh: '东方的蓝天', use: '结局（白天）' },
  { ja: '永遠の満月', zh: '永远的满月', use: '结局（夜晚）' },
  { ja: 'Maple Dream...', zh: 'Maple Dream...', use: '制作人员名单' },
  { ja: '霊人の休日', zh: '灵人的假日', use: '登记名字' },
];

export const cast = ['reimu', 'mima', 'marisa', 'ellen', 'kotohime', 'kana', 'rikako', 'chiyuri', 'yumemi'];
