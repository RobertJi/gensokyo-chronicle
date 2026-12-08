import type { Character } from '../types';

// PC-98 时代的五作通称「旧作」。人物的名字、称号、所在的面，对过日文考据 wiki 的各作页面。
// 外貌是按旧作的设定图凭印象写的，没有逐条核对。旧作里没有「……程度的能力」这种写法，所以能力一栏空着。

export const characters: Character[] = [
  {
    id: 'reimu', name: '博丽灵梦', nameJa: '博麗靈夢', nameEn: 'Hakurei Reimu',
    title: '',
    species: '人类',
    residence: '博丽神社',
    role: '自机', roleKind: 'player',
    color: '#d9343f', emblem: '灵',
    summary: '博丽神社的巫女。旧作里她的名字写作「靈夢」，头发是紫色的，还不会飞。',
    profile: [
      '灵梦从第一作起就是主角。旧作里她的名字用旧字体写作「博麗靈夢」，到《红魔乡》才改成现在的「霊夢」。',
      '她手里最要紧的东西是阴阳玉，博丽神社最大的秘宝。',
      '旧作的灵梦不会飞。从第二作起，她出门都骑着一只会飞的老乌龟。',
    ],
    story: [
      '神社被人弄坏了。灵梦带着阴阳玉追了出去，门后有两条路：一条通魔界，一条通地狱。',
    ],
    themes: [{ ja: '永遠の巫女', zh: '永远的巫女', use: '1～4 面' }],
    look: '紫色的长发，头顶一只大大的红色蝴蝶结，身穿白衣红袴的巫女装束，手持一根系着白色纸垂的御币，脚边滚着一只红白两色的阴阳玉。',
  },
  {
    id: 'singyoku', name: '神玉', nameJa: 'SinGyoku（しんぎょく）', nameEn: 'SinGyoku',
    title: 'Gatekeeper', 
    species: '不明',
    residence: '博丽神社的门',
    role: '5 面 Boss', roleKind: 'boss',
    color: '#c9b46a', emblem: '玉',
    summary: '守门的。它有三个样子：一只大阴阳玉，一位男神官，一位女巫女。',
    profile: [
      '称号是 Gatekeeper，看门人。它守着神社通往魔界和地狱的门。',
      '打起来的时候，它在球、男人、女人三种形态之间来回变。',
      '旧作第一作的 Boss 名字都用罗马字写，括号里是假名读音。汉字「神玉」是后人按读音配上的。',
    ],
    story: [
      '两条路线共用的第一个 Boss。打倒它之后选路：魔界，或者地狱。',
    ],
    themes: [{ ja: 'The Positive and Negative', zh: 'The Positive and Negative', use: '神玉的主题曲' }],
    look: '一只悬在半空的巨大阴阳玉，红白两色，旁边站着一位身穿白衣的男神官和一位身穿红白装束的巫女，三者的轮廓半透明地叠在一起。',
  },
  {
    id: 'yuugenmagan', name: '幽玄魔眼', nameJa: 'YuugenMagan（ゆうげんまがん）', nameEn: 'YuugenMagan',
    title: 'EvilEyes',
    species: '不明',
    role: '魔界路线 10 面 Boss', roleKind: 'boss',
    color: '#8f6ad9', emblem: '眼',
    summary: '五只眼睛。没有身子，眼睛之间连着电光。',
    profile: [
      '称号是 EvilEyes，邪眼。它是五只浮在空中的眼睛，没有别的身体。',
      '汉字「幽玄魔眼」是后人按读音配上的。',
    ],
    story: [
      '魔界路线的第二个 Boss，守在魔界的门口。',
    ],
    themes: [{ ja: '天使伝説', zh: '天使传说', use: '10 面 Boss（两条路线共用）' }],
    look: '黑暗里浮着五只巨大的眼睛，排成五角形，眼睛之间连着蓝白色的电光。',
  },
  {
    id: 'mima', name: '魅魔', nameJa: '魅魔', nameEn: 'Mima',
    title: 'Revengeful Ghost',
    species: '恶灵',
    role: '地狱路线 10 面 Boss', roleKind: 'boss',
    color: '#3f8f6a', emblem: '魅',
    summary: '怀着怨恨的恶灵。旧作五作里她出场了四作，是这个时代的招牌人物。',
    profile: [
      '称号是 Revengeful Ghost，复仇的亡灵。她没有脚，下半身是幽灵的尾巴。',
      '第一作里她只是路上的一个 Boss，第二作成了最终 Boss，第三作和第五作里成了可以选的人物。',
      '《红魔乡》以后的作品里，她没有再出场过。',
    ],
    story: [
      '地狱路线的第二个 Boss，在一座小祠里。',
    ],
    themes: [{ ja: '天使伝説', zh: '天使传说', use: '10 面 Boss（两条路线共用）' }],
    look: '绿色的长发，头戴一顶蓝色的尖顶帽，身穿蓝色的长衣，腰部以下是一条半透明的幽灵尾巴，手持一根顶端是弯月的长杖。',
  },
  {
    id: 'elis', name: '依莉斯', nameJa: 'Elis（エリス）', nameEn: 'Elis',
    title: 'Innocence Devil',
    species: '恶魔',
    role: '魔界路线 15 面 Boss', roleKind: 'boss',
    color: '#d9a03f', emblem: '魔',
    summary: '魔界的小恶魔。长着蝙蝠翅膀，手里一根魔杖。',
    profile: [
      '称号是 Innocence Devil，天真的恶魔。',
    ],
    story: [
      '魔界路线的第三个 Boss，在「维纳的废墟」。',
    ],
    themes: [{ ja: '魔鏡', zh: '魔镜', use: '15 面 Boss（两条路线各有一个版本）' }],
    look: '金色的长发，头上一只红色蝴蝶结，背后一对蝙蝠翅膀，脸颊上有一枚星形的印记，身穿红白两色的短裙，手持一根顶端是星星的魔杖。',
  },
  {
    id: 'kikuri', name: '菊理', nameJa: 'Kikuri（きくり）', nameEn: 'Kikuri',
    title: 'Hellish Moon',
    species: '不明',
    role: '地狱路线 15 面 Boss', roleKind: 'boss',
    color: '#b87a3a', emblem: '月',
    summary: '一面圆盘，上面浮着一个女人的像。',
    profile: [
      '称号是 Hellish Moon，地狱之月。她的样子是一面巨大的圆盘。',
      '日本神话里有一位叫菊理媛的女神，伊邪那岐从黄泉逃回来和妻子争吵时，是她出来说了话。名字读音相同，有没有关系不清楚。',
    ],
    story: [
      '地狱路线的第三个 Boss，在「炎之腐界」。',
    ],
    themes: [{ ja: '魔鏡', zh: '魔镜', use: '15 面 Boss（两条路线各有一个版本）' }],
    look: '一面悬在火光里的巨大青铜圆盘，盘面上浮出一位闭着眼睛的长发女子的半身像。',
  },
  {
    id: 'sariel', name: '萨丽爱尔', nameJa: 'Sariel（サリエル）', nameEn: 'Sariel',
    title: 'Angel of Death',
    species: '天使',
    residence: '魔界的堕落神殿',
    role: '魔界路线最终 Boss', roleKind: 'final',
    color: '#6a8fd9', emblem: '翼',
    summary: '死之天使。魔界路线的尽头是她。',
    profile: [
      '称号是 Angel of Death，死亡天使。',
      '萨丽爱尔是犹太教和基督教传说里的天使，名字见于《以诺书》。后来的传说里，他有时被算作堕天使，有时被说成掌管死亡。',
    ],
    story: [
      '魔界路线的最终 Boss，在「堕落的神殿」。她有两个形态，各有一首曲子。',
    ],
    themes: [
      { ja: 'いざ、倒れ逝くその時まで', zh: '来吧，直到倒下逝去的那一刻', use: '第一形态' },
      { ja: '死なばもろとも', zh: '要死就一起死', use: '第二形态' },
    ],
    look: '蓝银色的长发，背后展开六只白色的羽翼，身穿蓝白两色的长袍，手持一根长杖，悬在一座倾颓的神殿上空。',
  },
  {
    id: 'konngara', name: '矜羯罗', nameJa: 'Konngara（こんがら）', nameEn: 'Konngara',
    title: 'Astral Knight',
    species: '不明',
    residence: '地狱的寂静神殿',
    role: '地狱路线最终 Boss', roleKind: 'final',
    color: '#c94a3a', emblem: '剑',
    summary: '星幽的剑士。地狱路线的尽头是她。',
    profile: [
      '称号是 Astral Knight，星幽骑士。主题曲叫《星幽剑士》。',
      '佛教里不动明王身边有八位童子，为首的两位叫矜羯罗和制吒迦。「こんがら」正是矜羯罗的日语读音。汉字是后人按这个读音配上的。',
    ],
    story: [
      '地狱路线的最终 Boss，在「寂静的神殿」。',
    ],
    themes: [{ ja: '星幽剣士', zh: '星幽剑士', use: '矜羯罗的主题曲' }],
    look: '黑色的长发束在脑后，额上一只角，身穿红色的武者装束，一只手握着一柄长刀，另一只手托着一只浅口的酒盏，端坐在昏暗的神殿里。',
  },
];

export const getCharacter = (id: string) => characters.find((c) => c.id === id);
