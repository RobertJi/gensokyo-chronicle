import type { Stage, Track } from '../types';

export const overview = {
  lead: '市场开过之后，土地没有了主人。没有主人的土地会荒掉，自然和灵会重新住进去，只要没有贪心的野兽来插一脚。',
  intro: [
    '《东方兽王园》是东方 Project 的第十九作，2023 年 8 月发售。它和《花映塚》一样是对战型的弹幕射击：画面分成左右两半，两个人各打各的，把弹送到对面去。',
    '起因在上一作。《虹龙洞》里市场的神开了市，凡是进了市场的东西都不再属于谁，连土地也一样。幻想乡成了一块没有主人的地。',
    '畜生界的动物灵闻着味道上来了。鬼杰组、劲牙组、刚欲同盟三家各派了新人到地上圈地，新人背后还站着一个鬼。',
    '说明：这一作各人的剧情，本站还没有可靠的资料逐条核对。这里先收人物、阵营、玩法、曲目和符卡。',
  ],
  facts: [
    { dt: '发售', dd: '2023 年 8 月 13 日（Comic Market 102，Steam 同日）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '类型', dd: '对战型弹幕射击' },
    { dt: '人物', dd: '19 位，全部可用' },
    { dt: '故事模式', dd: '每人 6 关，5 条命，中途不补' },
  ],
  keyVisualAlt: '黄昏的荒野上，狼、鹰和水獭的灵围着一块没有主人的土地',
  keyVisualEmblem: '兽',
  castLead: '全部 19 位可用人物。其中 5 位是这一作新登场的：美天、慧之子、血枪、日狭美、残无。',
  stagesTitle: '阵营',
  stagesLead: '这一作没有固定的关卡。故事模式里每个人物连打 6 场，对手因人而异。下面按阵营列出人物和各自的主题曲。',
  cardsLead: '兽王园是对战作。蓄满力把自己的 Boss 送到对面，Boss 就会在对方场地上放出符卡，一共 36 张。',
  teaser: [] as string[],
  groupNotes: {} as Record<string, string>,
  cardsNote: '「对战」由 Boss 攻击放出，「强化版」是等级更高时的同类符卡，「故事模式」只有当最终对手的电脑会用。',
  system: [
    { name: '分屏对战', text: '画面左右各一半。打掉自己这边的杂兵，弹就会被送到对面。' },
    { name: '幽灵与动物灵', text: '场上会出现幽灵。把幽灵打掉，会召来动物灵：狼、大鹰、水獭三种。' },
    { name: '蓄力攻击', text: '蓄力分四级。第一级是强化的射击，第二级因人而异，第三级强化送往对面的攻击，第四级把自己的 Boss 送到对方的场地上。' },
    { name: '护盾', text: '身上有一层自动张开的护盾。护盾被打破不算中弹。' },
    { name: '故事模式', text: '每个人物 6 关，开局 5 条命，中途不会补充。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'surface', label: '地上', titleZh: '被圈地的一方', place: '幻想乡',
    text: '巫女、魔法使、风祝、式神、狛犬、老鼠、月兔、火车、管狐、化狸，还有一个鬼。各人出门的理由不一样。',
    boss: ['reimu', 'marisa', 'sanae', 'ran', 'aunn', 'nazrin', 'seiran', 'rin', 'tsukasa', 'mamizou', 'suika'], bossLabel: '人物', scene: 'ownerless-land',
    tracks: [
      { ja: '世界は可愛く出来ている', zh: '世界生得如此可爱', use: '灵梦' },
      { ja: '魔獣スクランブル', zh: '魔兽紧急出动', use: '魔理沙' },
      { ja: '鬼は悠久の山に', zh: '鬼在悠久的山中', use: '萃香' },
    ] },
  { id: 'kiketsu', label: '鬼杰组', titleZh: '靠算计的一家', place: '畜生界',
    text: '组长是吉吊八千慧。新人孙美天是妖怪之山圣域里的猴子。',
    boss: ['yachie', 'biten'], bossLabel: '人物', scene: 'sanctuary-monkeys',
    tracks: [
      { ja: 'トータスドラゴン　～ 幸運と不運', zh: 'Tortoise Dragon ~ 幸运与不幸', use: '八千慧' },
      { ja: 'タイニーシャングリラ', zh: 'Tiny Shangri-La', use: '美天' },
    ] },
  { id: 'keiga', label: '劲牙组', titleZh: '靠拳脚的一家', place: '畜生界',
    text: '组长是骊驹早鬼。新人三头慧之子是魔法森林里的山犬。',
    boss: ['saki', 'enoko'], bossLabel: '人物', scene: 'forest-traps',
    tracks: [
      { ja: '聖徳太子のペガサス　～ Dark Pegasus', zh: '圣德太子的天马 ~ Dark Pegasus', use: '早鬼' },
      { ja: '勇敢で有閑な妖獣', zh: '勇敢而有闲的妖兽', use: '慧之子' },
    ] },
  { id: 'gouyoku', label: '刚欲同盟', titleZh: '什么都吃的一家', place: '畜生界、血池地狱',
    text: '盟主是饕餮尤魔。新人天火人血枪住在血池地狱。',
    boss: ['yuuma', 'chiyari'], bossLabel: '人物', scene: 'blood-pool-hell',
    tracks: [
      { ja: '強欲な獣のメメント', zh: '强欲之兽的 Memento', use: '尤魔' },
      { ja: '吸血怪獣チュパカブラ', zh: '吸血怪兽卓柏卡布拉', use: '血枪' },
    ] },
  { id: 'behind', label: '幕后', titleZh: '虚无的王国', place: '地狱',
    text: '日白残无，和跟着她的豫母都日狭美。',
    boss: ['hisami', 'zanmu'], bossLabel: '人物', scene: 'yomi-road',
    tracks: [
      { ja: '振り向かない黄泉の道', zh: '不回头的黄泉路', use: '日狭美' },
      { ja: '逸脱者達の無礙光　～ Kingdom of Nothingness.', zh: '逸脱者们的无碍光 ~ Kingdom of Nothingness.', use: '残无' },
    ] },
];

export const otherTracks: Track[] = [
  { ja: '獣の知性', zh: '兽的智性', use: '标题画面' },
  { ja: '獣王達の休息', zh: '兽王们的休息', use: '结局' },
  { ja: '獣に知性はあるか', zh: '兽有没有智性', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'sanae', 'ran', 'aunn', 'nazrin', 'seiran', 'rin', 'tsukasa', 'mamizou', 'yachie', 'saki',
  'yuuma', 'biten', 'enoko', 'chiyari', 'hisami', 'zanmu', 'suika',
];
