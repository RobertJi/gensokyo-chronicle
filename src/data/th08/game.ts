import type { Stage, Track } from '../types';

export const overview = {
  lead: '中秋的前夜，天上的满月被人换成了假货。人类和妖怪两两搭档，把夜晚停住，赶在天亮前去找真正的月亮。',
  intro: [
    '《东方永夜抄》是东方 Project 的第八作，2004 年夏天发售。前两作登场的人物在这里汇到了一起：自机不再是一个人，而是一个人类搭一个妖怪，四组八人。',
    '故事发生在中秋赏月的前一晚。妖怪们发现天上的月亮缺了一点，是个冒牌货。满月是妖怪力量的来源，这事非同小可。四组人马各自出发，为了争取时间，她们把夜晚停住了：找不回真月亮，天就不亮。',
    '线索指向迷途竹林深处的一座古宅「永远亭」。那里住着从月亮逃来的人：千年前的辉夜姬和她的药师。换掉月亮，是为了让月之都的使者再也找不到来地上的路。',
  ],
  facts: [
    { dt: '发售', dd: '2004 年 8 月 15 日（Comic Market 66）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面（4 面和 6 面各有两条路线），另有 Extra' },
    { dt: '符卡', dd: '222 张（各难度分别编号，含 17 张 Last Word）' },
  ],
  keyVisualAlt: '迷途竹林上空的满月和永远亭',
  keyVisualEmblem: '月',
  castLead: '四组八位自机，以及从夜晚的森林到永远亭一路上会遇到的所有 Boss。灵梦和魔理沙两边都算。',
  stagesLead: '夜里十一点出发，天亮之前必须找到真正的月亮。',
  cardsLead: '游戏里的符卡编号到 222。这里把同名的各难度并成 114 条，加上八位自机的 16 张，每一条都写了名字的意思。',
  teaser: ['26', '75', '98', '136', '168', '172', '205'],
  groupNotes: {
    '自机': '八位自机各有两张：平时按 Bomb 键放的「符卡」，和中弹的一瞬间按下 Bomb 键才会放出的「Last Spell」。后者更强，消耗也更多。',
    '3 面': '慧音的符卡从头到尾是一部日本史：创世的神灵、初代天皇、皇统的四次危机、三种神器，最后是神话里的天界。',
    '4 面 A': '用咏唱组或红魔组时遇到灵梦。她把自己历代的 Bomb 全拿出来当了符卡，每一张在 Hard 以上都换一个更强的名字。',
    '4 面 B': '用结界组或幽冥组时遇到魔理沙。她的符卡是一套天文名词。',
    '5 面': '铃仙的符卡名是汉字后面跟一个片假名的读法。',
    '6 面 A': '第一次打到 6 面时的路线，对手是永琳。',
    '6 面 B': '同一队通关过 A 路线之后才会进入的路线，对手是辉夜。五张符卡是《竹取物语》里的五道难题，之后的「永夜返」是 Last Spell。',
    'Extra': '通关正篇后开放。先是白泽形态的慧音，然后是藤原妹红。',
    'Last Word': '符卡练习模式里的 17 张特别符卡，每个人物一张，各有各的解锁条件。它们不在正篇里出现，难度是全作最高的一档。',
  } as Record<string, string>,
  cardsNote: '',
  system: [
    { name: '人妖搭档', text: '正常移动时是人类出手，按住低速键换成妖怪。两人的射击方式完全不同，画面左下的槽会显示你现在偏向哪一边。' },
    { name: '时刻', text: '游戏从夜里十一点开始，每过一关时钟往前走。收集敌人掉下的「刻符」可以让时间走得慢一些。凌晨五点还没通关，天就亮了，算作失败。' },
    { name: 'Last Spell', text: '中弹的瞬间按 Bomb 键，会放出比平时更强的 Last Spell。Boss 一方也有：体力耗尽之后，如果攒够了刻符，对方会追加一张不会让你掉残机的 Last Spell。' },
    { name: '符卡练习与 Last Word', text: '见过的符卡可以在「符卡练习」里单独挑战。满足特定条件后，还会出现每个人物专属的 Last Word。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleJa: '蛍火の行方', titleZh: '萤火的去向',
    place: '夜里的森林',
    text: '夜晚停住了，森林里的萤火虫格外亮。',
    midboss: ['wriggle'], boss: ['wriggle'], scene: 'firefly-forest',
    tracks: [
      { ja: '幻視の夜　～ Ghostly Eyes', zh: '幻视之夜 ~ Ghostly Eyes', use: '道中' },
      { ja: '蠢々秋月　～ Mooned Insect', zh: '蠢蠢的秋月 ~ Mooned Insect', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleJa: '人間の消える道', titleZh: '人类消失的道路',
    place: '通往人类村落的夜路',
    text: '夜里走这条路的人，常常就这么不见了。路上有歌声。',
    midboss: ['mystia'], boss: ['mystia'], scene: 'night-road',
    tracks: [
      { ja: '夜雀の歌声　～ Night Bird', zh: '夜雀的歌声 ~ Night Bird', use: '道中' },
      { ja: 'もう歌しか聞こえない', zh: '已经只能听见歌声了', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleJa: '歴史喰いの懐郷', titleZh: '食史兽的怀乡',
    place: '人类村落',
    text: '本该有村落的地方空空如也。有人把村子的历史吃掉了。',
    midboss: ['keine'], boss: ['keine'], scene: 'human-village',
    tracks: [
      { ja: '懐かしき東方の血　～ Old World', zh: '令人怀念的东方之血 ~ Old World', use: '道中' },
      { ja: 'プレインエイジア', zh: 'Plain Asia', use: 'Boss' },
    ],
  },
  {
    id: 'st4a', label: '4 面 A',
    titleJa: '伝説の夢の国', titleZh: '传说中的梦之国',
    place: '迷途竹林',
    text: '咏唱组和红魔组的路线。竹林里等着的是博丽的巫女，她认定眼前的妖怪就是让夜晚不亮的元凶。',
    midboss: ['reimu'], boss: ['reimu'], scene: 'bamboo-forest',
    tracks: [
      { ja: '永夜の報い　～ Imperishable Night', zh: '永夜的报应 ~ Imperishable Night', use: '道中' },
      { ja: '少女綺想曲　～ Dream Battle', zh: '少女绮想曲 ~ Dream Battle', use: 'Boss' },
    ],
  },
  {
    id: 'st4b', label: '4 面 B',
    titleJa: '魔力を含む土の下', titleZh: '蕴含魔力的土之下',
    place: '迷途竹林',
    text: '结界组和幽冥组的路线。拦路的换成了魔法使，理由是一样的。',
    midboss: ['marisa'], boss: ['marisa'], scene: 'bamboo-forest',
    tracks: [
      { ja: '永夜の報い　～ Imperishable Night', zh: '永夜的报应 ~ Imperishable Night', use: '道中' },
      { ja: '恋色マスタースパーク', zh: '恋色 Master Spark', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleJa: '穢き世の美しき檻', titleZh: '秽世的美丽牢笼',
    place: '永远亭 长廊',
    text: '竹林深处的古宅。走廊长得没有尽头，一群兔子挡在路上。',
    midboss: ['tewi'], boss: ['reisen'], scene: 'eientei-corridor',
    tracks: [
      { ja: 'シンデレラケージ　～ Kagome-Kagome', zh: '灰姑娘的笼子 ~ Kagome-Kagome', use: '道中' },
      { ja: '狂気の瞳　～ Invisible Full Moon', zh: '狂气之瞳 ~ Invisible Full Moon', use: 'Boss' },
    ],
  },
  {
    id: 'st6a', label: '6 面 A',
    titleJa: '姫を隠す夜空の珠', titleZh: '藏起公主的夜空之珠',
    place: '永远亭 虚假的通路',
    text: '第一次来到这里，药师会把你引进一条假的通道。通道尽头是星空，没有公主。',
    midboss: ['eirin'], boss: ['eirin'], scene: 'false-passage',
    tracks: [
      { ja: 'ヴォヤージュ1969', zh: 'Voyage 1969', use: '道中' },
      { ja: '千年幻想郷　～ History of the Moon', zh: '千年幻想乡 ~ History of the Moon', use: 'Boss' },
    ],
  },
  {
    id: 'st6b', label: '6 面 B',
    titleJa: '五つの難題', titleZh: '五个难题',
    place: '永远亭 真正的满月之下',
    text: '再次来到这里，才会走上真正的通路。巨大的满月下，辉夜姬拿出了当年难倒五位求婚者的宝物。',
    midboss: ['eirin'], boss: ['kaguya'], scene: 'true-moon',
    tracks: [
      { ja: 'ヴォヤージュ1970', zh: 'Voyage 1970', use: '道中' },
      { ja: '竹取飛翔　～ Lunatic Princess', zh: '竹取飞翔 ~ Lunatic Princess', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleJa: '蓬莱人形', titleZh: '蓬莱人形',
    place: '满月下的迷途竹林',
    text: '辉夜说，满月的夜里去竹林试试胆量吧。竹林里住着另一个死不了的人。',
    midboss: ['keine'], boss: ['mokou'], scene: 'bamboo-fire',
    tracks: [
      { ja: 'エクステンドアッシュ　～ 蓬莱人', zh: 'Extend Ash ~ 蓬莱人', use: '道中' },
      { ja: '月まで届け、不死の煙', zh: '飘上月球，不死之烟', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '永夜抄　～ Eastern Night.', zh: '永夜抄 ~ Eastern Night.', use: '标题画面' },
  { ja: 'エターナルドリーム　～ 幽玄の槭樹', zh: 'Eternal Dream ~ 幽玄的枫树', use: '结局' },
  { ja: '東方妖怪小町', zh: '东方妖怪小町', use: 'Last Word' },
];

export const cast = [
  'reimu', 'yukari', 'marisa', 'alice', 'sakuya', 'remilia', 'youmu', 'yuyuko',
  'wriggle', 'mystia', 'keine', 'tewi', 'reisen', 'eirin', 'kaguya', 'mokou',
];
