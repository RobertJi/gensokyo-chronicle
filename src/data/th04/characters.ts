import type { Character } from '../types';
import { getCharacter as from01 } from '../th01/characters';
import { getCharacter as from03 } from '../th03/characters';

// 称号、所在的面、道中与关底的划分来自日文考据 wiki 的幻想乡页面。人物的来历大多凭记忆写。

export const characters: Character[] = [
  {
    ...from01('reimu')!,
    image: 'th01/characters/reimu',
    title: '守护梦与传统的巫女', titleJa: '夢と伝統を保守する巫女',
    role: '自机，魔理沙线的 4 面 Boss', roleKind: 'player',
    summary: '神社又被妖怪挤满了。源头在山里的一片湖。',
    story: [
      '妖怪一批一批往神社涌。灵梦顺着来路找过去，找到了山里的湖，湖对面有一座洋馆。',
      '选魔理沙当主角时，灵梦会在 4 面出来拦路。',
    ],
    themes: [
      { ja: 'Witching Dream', zh: 'Witching Dream', use: '灵梦线 1 面' },
      { ja: '少女綺想曲　～ Capriccio', zh: '少女绮想曲 ~ Capriccio', use: '当 4 面 Boss 时' },
    ],
    trivia: [
      '《少女绮想曲》后来改编成了《永夜抄》里灵梦的主题曲《少女绮想曲 ~ Dream Battle》。',
    ],
  },
  {
    ...from03('marisa')!,
    image: 'th03/characters/marisa',
    title: '由魔法与红梦构成的存在', titleJa: '魔法と紅夢からなる存在',
    role: '自机，灵梦线的 4 面 Boss', roleKind: 'player',
    summary: '头一回在射击作里当主角。从这一作起，自机是「灵梦或魔理沙」。',
    profile: [
      '《封魔录》里她是敌人，《梦时空》里她是可以选的对战人物。到这一作，她和灵梦并排站在了选人画面上。',
      '她的攻击重火力，灵梦的攻击重范围。这个分工一直沿用到后来。',
    ],
    story: [
      '魔理沙也进了山。她那条线的 1 面是夜里。',
      '选灵梦当主角时，魔理沙会在 4 面出来拦路。',
    ],
    themes: [
      { ja: "Selene's light", zh: "Selene's light", use: '魔理沙线 1 面' },
      { ja: '星の器　～ Casket of Star', zh: '星之器 ~ Casket of Star', use: '当 4 面 Boss 时' },
    ],
  },
  {
    id: 'orange', name: '奥莲姬', nameJa: 'オレンジ', nameEn: 'Orange',
    title: '妖怪', titleJa: '妖怪オレンジ',
    species: '妖怪',
    role: '1 面 Boss', roleKind: 'boss',
    color: '#e08a3a', emblem: '橙',
    summary: '山路上的小妖怪。没什么来历，只是挡了路。',
    profile: [
      '游戏里管她叫「妖怪 Orange」，除此以外几乎没有说明。',
    ],
    story: [
      '进山路上第一个 Boss。',
    ],
    themes: [{ ja: '装飾戦　～ Decoration Battle', zh: '装饰战 ~ Decoration Battle', use: '1 面 Boss' }],
    look: '橙红色的短发，身穿浅色的短衣和短裤，手里转着一根指挥棒，站在山间的小路上。',
  },
  {
    id: 'kurumi', name: '胡桃', nameJa: 'くるみ', nameEn: 'Kurumi',
    title: '吸血少女', titleJa: '吸血少女くるみ',
    species: '吸血鬼',
    residence: '山里的湖',
    role: '2 面道中 Boss、关底 Boss', roleKind: 'boss',
    color: '#c9404f', emblem: '血',
    summary: '守着湖的吸血鬼少女。比《红魔乡》的那一家早了四年。',
    profile: [
      '胡桃守在山里的湖上，不让人靠近湖对面的洋馆。',
      '这一面的英文副题是 Lake of Blood，血之湖。',
    ],
    story: [
      '2 面的道中和关底都是她。',
    ],
    themes: [{ ja: '紅響曲　～ Scarlet Phoneme', zh: '红响曲 ~ Scarlet Phoneme', use: '2 面 Boss' }],
    look: '金色的长发，头上一只蝴蝶结，背后一对蝙蝠翅膀，身穿白色上衣和红色长裙，悬在一片泛红的湖面上空。',
  },
  {
    id: 'elly', name: '艾丽', nameJa: 'エリー', nameEn: 'Elly',
    title: '洋馆的门番', titleJa: '館の門番エリー',
    species: '不明',
    residence: '梦幻馆',
    role: '3 面道中 Boss、关底 Boss', roleKind: 'boss',
    color: '#b84a6a', emblem: '镰',
    summary: '梦幻馆的看门人，手里一把大镰刀。',
    profile: [
      '艾丽守着梦幻馆的大门。',
      '系列里的看门人不少，她排在《红魔乡》的红美铃前面。',
    ],
    story: [
      '湖水退下去，露出了通往洋馆的路。3 面的道中和关底都是她。',
    ],
    themes: [{ ja: '霊戦　～ Perdition crisis', zh: '灵战 ~ Perdition crisis', use: '3 面 Boss' }],
    look: '金色的卷发，头戴一顶系着缎带的宽檐帽，身穿红色的长裙，双手握着一把刃口弯成弧形的大镰刀，站在一扇紧闭的大门前。',
  },
  {
    id: 'yuuka', name: '幽香', nameJa: '幽香', nameEn: 'Yuuka',
    title: '',
    species: '妖怪',
    residence: '梦幻馆',
    role: '5 面 Boss、最终 Boss，Extra 道中 Boss', roleKind: 'final',
    color: '#27ae60', emblem: '花',
    summary: '梦幻馆的主人。主角闯进来的时候，她正在睡觉。',
    profile: [
      '幽香是住在梦幻馆最深处的妖怪，强得出名，平时没什么干劲。旧作里她只有名，没有姓。',
      '她后来以「风见幽香」的名字回到了《花映塚》，成了向日葵花田的主人。旧作的人物里，在《红魔乡》以后还登场的只有很少几位，她是其中之一。',
    ],
    story: [
      '5 面在洋馆的最深处，她刚被吵醒。打输了她转身就跑，最终面是追着她打。',
      'Extra 里她又露了一次面。',
    ],
    themes: [
      { ja: '眠れる恐怖　～ Sleeping Terror', zh: '沉睡的恐怖 ~ Sleeping Terror', use: '5 面 Boss' },
      { ja: '幽夢　～ Inanimate Dream', zh: '幽梦 ~ Inanimate Dream', use: '最终 Boss' },
    ],
    look: '绿色的长发，神情懒散，身穿红色格子的背心和长裤，里面是白衬衫，手里撑着一把阳伞，站在洋馆深处的走廊里。',
  },
  {
    id: 'mugetsu', name: '梦月', nameJa: '夢月', nameEn: 'Mugetsu',
    title: '',
    species: '恶魔',
    residence: '梦幻世界',
    role: 'Extra Boss（前半）', roleKind: 'extra',
    color: '#5a7fd9', emblem: '梦',
    summary: '梦幻世界里的恶魔姐妹，她是妹妹。一身女仆打扮。',
    profile: [
      '梦月和幻月是一对姐妹，住在梦幻世界。她穿着女仆装，可是并不伺候谁。',
    ],
    story: [
      'Extra 的 Boss 战先由她上场。',
    ],
    themes: [{ ja: 'メイド幻想　～ Icemilk Magic', zh: '女仆幻想 ~ Icemilk Magic', use: 'Extra Boss' }],
    look: '金色的短发，头上戴着白色的女仆头饰，身穿女仆装和白围裙，双手背在身后，笑得很无辜。',
  },
  {
    id: 'gengetsu', name: '幻月', nameJa: '幻月', nameEn: 'Gengetsu',
    title: '',
    species: '恶魔',
    residence: '梦幻世界',
    role: 'Extra Boss（后半）', roleKind: 'extra',
    color: '#e0c44a', emblem: '幻',
    summary: '梦幻世界里的恶魔姐妹，她是姐姐。长着一对白色的翅膀。',
    profile: [
      '幻月是梦月的姐姐。她长着天使一样的翅膀，却是恶魔。主题曲叫《可爱的恶魔》。',
      'Extra 的副题是 Puckish Angel，淘气的天使。',
    ],
    story: [
      '梦月倒下以后，她接着上场。',
    ],
    themes: [{ ja: 'かわいい悪魔　～ Innocence', zh: '可爱的恶魔 ~ Innocence', use: 'Extra Boss' }],
    look: '金色的短发，头上一只红色蝴蝶结，背后一对白色的羽翼，身穿粉白两色的连衣裙，歪着头笑。',
  },
];

export const getCharacter = (id: string) => characters.find((c) => c.id === id);
