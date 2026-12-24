import type { Stage, Track } from '../types';

export const overview = {
  lead: '春天，幻想乡一年四季的花同时开了。没有犯人，也不用解决。每隔六十年，都会来这么一次。',
  intro: [
    '《东方花映塚》是东方 Project 的第九作，2005 年夏天发售。它和前几作的玩法完全不同：画面一分为二，两个人各打各的，把弹幕送到对方那边去，谁先撑不住谁输。这种对战玩法上一次出现，还是 PC-98 时代的《东方梦时空》。',
    '故事发生在春天。樱花、向日葵、彼岸花、铃兰，不管什么季节的花全都开了，妖精们兴奋得满天乱飞。巫女、魔法使、女仆、庭师，还有天狗记者，各自出门去找原因。',
    '原因在三途河边。每隔六十年，会有数量惊人的幽灵从外界涌进幻想乡，负责摆渡的死神忙不过来，无处可去的幽灵就附在了花上。主角们最后见到的是来抓人的阎魔，她把每一个送上门的人都结结实实地教训了一顿。',
  ],
  facts: [
    { dt: '发售', dd: '2005 年 8 月 14 日（Comic Market 68）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '类型', dd: '对战型弹幕射击' },
    { dt: '人物', dd: '16 位，其中 5 位是新登场' },
    { dt: '符卡', dd: '35 张，没有编号' },
  ],
  keyVisualAlt: '开满彼岸花的三途河畔和紫色的樱花',
  keyVisualEmblem: '花',
  castLead: '全部 16 位可用人物。前 11 位来自前三作，后 5 位是这一作新登场的。',
  stagesTitle: '流程',
  stagesLead: '这一作没有固定的关卡。故事模式里每个人物要连打九场，对手和场地因人而异。',
  cardsLead: '对战作的符卡不多：每个人物蓄力到一定程度时放出的一两张，加上亲自到对方画面里当 Boss 的一张，一共 35 张。',
  teaser: ['C3', 'C12', 'C22', 'C29', 'C31', 'C33', 'C35'],
  groupNotes: {} as Record<string, string>,
  cardsNote: '花映塚的符卡没有编号，也不分难度，这里按人物排列。演示分 Lv2、Lv3 和 Boss 三种放法，左上角的 Level 越高，弹越多越快。',
  system: [
    { name: '分屏对战', text: '画面左右各一半，两边各打各的敌人。你消灭敌人、连锁引爆，弹幕就会被送到对方那边。先被打光体力的一方输。' },
    { name: '蓄力攻击', text: '按住射击键蓄力，蓄得越久等级越高。Lv1 是人物自己的特殊攻击，Lv2 和 Lv3 会宣言符卡，把成套的弹幕送过去。' },
    { name: 'Boss 攻击', text: '蓄到最高一级，你的人物会亲自出现在对方的画面里当 Boss，放出专属的符卡。对方要么撑过去，要么把你打回来。' },
    { name: '故事模式与对战模式', text: '故事模式连打九场，看每个人物各自的剧情。对战模式可以和电脑或另一位玩家打，16 位人物全部能用。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'early', label: '前半',
    titleZh: '满山遍野的花',
    place: '幻想乡各处',
    text: '前几场的对手从其他人物里抽取，场地跟着对手走：雾之湖、迷途竹林、冥界的石阶。越往后，对手撑得越久。',
    boss: [], scene: 'flower-field',
    tracks: [
      { ja: '春色小径　～ Colorful Path', zh: '春色小径 ~ Colorful Path', use: '灵梦' },
      { ja: 'オリエンタルダークフライト', zh: 'Oriental Dark Flight', use: '魔理沙' },
      { ja: 'フラワリングナイト', zh: 'Flowering Night', use: '咲夜' },
    ],
  },
  {
    id: 'rivals', label: '后半',
    titleZh: '花田里的新面孔',
    place: '妖怪之山、无名之丘、太阳花田',
    text: '后几场是每个人物固定的对手。这一作新登场的三位大多在这里出现：追着新闻跑的天狗，铃兰花田里的人偶，向日葵花田的主人。',
    boss: ['aya', 'medicine', 'yuuka'], bossLabel: '新登场', scene: 'sunflower-field',
    tracks: [
      { ja: '風神少女 (Short Version)', zh: '风神少女 (Short Version)', use: '文' },
      { ja: 'ポイズンボディ　～ Forsaken Doll', zh: 'Poison Body ~ Forsaken Doll', use: '梅蒂欣' },
      { ja: '今昔幻想郷　～ Flower Land', zh: '今昔幻想乡 ~ Flower Land', use: '幽香' },
    ],
  },
  {
    id: 'river', label: '终盘',
    titleZh: '三途河边偷懒的死神',
    place: '三途河畔',
    text: '多数人物的倒数第二场。河岸上开满了彼岸花，等着渡河的幽灵排成长队，摆渡人却在打瞌睡。',
    boss: ['komachi'], bossLabel: '对手', scene: 'sanzu-river',
    tracks: [{ ja: '彼岸帰航　～ Riverside View', zh: '彼岸归航 ~ Riverside View', use: '小町' }],
  },
  {
    id: 'final', label: '最终场',
    titleZh: '紫樱之下的审判',
    place: '无缘塚',
    text: '多数人物的最后一场。无缘塚是埋葬无人认领的死者的地方，这里的樱花是紫色的。阎魔在这里等着，要说的话很多。',
    boss: ['eiki'], bossLabel: '对手', scene: 'muenzuka',
    tracks: [{ ja: '六十年目の東方裁判　～ Fate of Sixty Years', zh: '第六十年的东方裁判 ~ Fate of Sixty Years', use: '映姬' }],
  },
];

export const otherTracks: Track[] = [
  { ja: '花映塚　～ Higan Retour', zh: '花映塚 ~ Higan Retour', use: '标题画面' },
  { ja: 'おてんば恋娘の冒険', zh: '活泼纯情小姑娘的冒险', use: '琪露诺' },
  { ja: 'お宇佐さまの素い幡', zh: '宇佐大人的白旗', use: '帝' },
  { ja: '花は幻想のままに', zh: '花如幻想一般', use: '结局' },
];

export const cast = [
  'reimu', 'marisa', 'sakuya', 'youmu', 'reisen', 'cirno', 'lyrica', 'merlin', 'lunasa',
  'mystia', 'tewi', 'aya', 'medicine', 'yuuka', 'komachi', 'eiki',
];
