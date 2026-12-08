import type { Character } from '../types';
import { getCharacter as from01 } from '../th01/characters';
import { getCharacter as from02 } from '../th02/characters';

// 称号来自日文考据 wiki 的梦时空页面。人物的来历大多凭记忆写，没有逐条核对。

export const characters: Character[] = [
  {
    ...from01('reimu')!,
    image: 'th01/characters/reimu',
    title: '守护梦与传统的巫女', titleJa: '夢と伝統を保守する巫女',
    role: '可用人物', roleKind: 'player',
    summary: '神社旁边冒出一座遗迹，看热闹的人把神社挤得没法待。',
    story: [
      '博丽神社附近突然出现了一座遗迹。传说先进去的人能实现一个愿望，各路人马都来了。',
      '灵梦是嫌吵才去的。',
    ],
    themes: [{ ja: '東方妖恋談', zh: '东方妖恋谈', use: '灵梦的主题曲' }],
  },
  {
    ...from01('mima')!,
    image: 'th01/characters/mima',
    title: '把命运交给久远之梦的精神', titleJa: '久遠の夢に運命を任せる精神',
    role: '可用人物', roleKind: 'player',
    summary: '上一作的最终 Boss，这一作可以选她来用。',
    story: [
      '魅魔也来争那个愿望。',
    ],
    themes: [{ ja: 'Reincarnation', zh: 'Reincarnation', use: '魅魔的主题曲' }],
  },
  {
    ...from02('marisa')!,
    title: '由魔法与红梦构成的存在', titleJa: '魔法と紅夢からなる存在',
    role: '可用人物', roleKind: 'player',
    summary: '上一作的 4 面 Boss，这一作头一回可以选她来用。',
    profile: [
      '魔理沙在上一作是魅魔的手下，这一作她自己来了。从这一作起，她一直是可以选的人物。',
      '上一作她是红头发。从这一作起头发成了金色，一直到今天。',
    ],
    story: [
      '魔理沙也来争那个愿望。',
    ],
    themes: [{ ja: 'Dim. Dream', zh: 'Dim. Dream', use: '魔理沙的主题曲' }],
    look: '金色的长发，头戴一顶紫色的宽檐尖顶魔女帽，身穿紫色的魔女裙，骑着一把扫帚，身边绕着几颗发光的小球。',
  },
  {
    id: 'ellen', name: '爱莲', nameJa: 'エレン', nameEn: 'Ellen',
    title: '勤快又梦想着恋爱的魔女', titleJa: 'はたらきもので恋を夢見る魔女',
    species: '魔女',
    role: '可用人物', roleKind: 'boss',
    color: '#e0b84a', emblem: '恋',
    summary: '活了很久的魔女，记性不好。身边跟着一只猫。',
    profile: [
      '爱莲是一位魔女，寿命很长，所以很多事记不住。她开着一家魔法店，养着一只猫。',
    ],
    story: [
      '七位参赛者之一。',
    ],
    themes: [{ ja: 'Tabula rasa　～ 空白少女', zh: 'Tabula rasa ~ 空白少女', use: '爱莲的主题曲' }],
    trivia: [
      'Tabula rasa 是拉丁语的「白板」，哲学里指人生下来时一片空白的心。配上她的记性，是「空白少女」。',
    ],
    look: '蓬松的金色卷发，头上一只红色蝴蝶结，身穿红白两色的连衣裙，怀里抱着一只白猫，脸上是没睡醒似的笑。',
  },
  {
    id: 'kotohime', name: '小兔姬', nameJa: '小兎姫', nameEn: 'Kotohime',
    title: '在弹幕里梦见美的公主', titleJa: '弾幕に美を夢みる姫',
    species: '人类',
    role: '可用人物', roleKind: 'boss',
    color: '#c9404f', emblem: '姬',
    summary: '自称公主，也自称警察。喜欢收集东西，脑子有点不对劲。',
    profile: [
      '小兔姬的来历她自己每次说得都不一样。能确定的是她爱收藏，看见喜欢的就想带回去。',
      '她的称号里说她在弹幕里看见了「美」。弹幕要好看，这个想法后来成了整个系列的规矩。',
    ],
    story: [
      '七位参赛者之一。',
    ],
    themes: [{ ja: 'Maniacal Princess', zh: 'Maniacal Princess', use: '小兔姬的主题曲' }],
    look: '红色的长发，身穿紫色的和服，系着宽腰带，笑得有些出神，身后堆着她收来的各种小玩意。',
  },
  {
    id: 'kana', name: '卡娜·安娜贝拉尔', nameJa: 'カナ・アナベラル', nameEn: 'Kana Anaberal',
    title: '失去了梦的少女骚灵', titleJa: '夢を失った少女騒霊',
    species: '骚灵',
    role: '可用人物', roleKind: 'boss',
    color: '#4f8fd9', emblem: '骚',
    summary: '一个少女的梦变成的骚灵。原来的主人把她忘了。',
    profile: [
      '骚灵是西方传说里弄出怪声、挪动家具的鬼。卡娜是从一个少女的梦里生出来的，少女长大了，她没处可去。',
      '《妖妖梦》里的普莉兹姆利巴三姐妹也是骚灵。',
    ],
    story: [
      '七位参赛者之一。',
    ],
    themes: [{ ja: '夢消失　～ Lost Dream', zh: '梦消失 ~ Lost Dream', use: '卡娜的主题曲' }],
    look: '金色的短发，头戴一顶系着缎带的白色宽檐帽，身穿蓝白两色的洋装，手里举着一块路边的交通标志牌，身体微微透明。',
  },
  {
    id: 'rikako', name: '朝仓理香子', nameJa: '朝倉理香子', nameEn: 'Asakura Rikako',
    title: '寻找梦的科学', titleJa: '夢を探す科学',
    species: '人类',
    role: '可用人物', roleKind: 'boss',
    color: '#7a5ac9', emblem: '科',
    summary: '在一个人人都用魔法的地方，她偏要信科学。',
    profile: [
      '理香子是个科学家。身边的人都用魔法，她也会用，可她看不上。',
      '她和后面那位教授正好反过来：教授来自只有科学的世界，一心想找魔法。',
    ],
    story: [
      '七位参赛者之一。',
    ],
    themes: [{ ja: '夢幻遊戯　～ Dream War', zh: '梦幻游戏 ~ Dream War', use: '理香子的主题曲' }],
    look: '紫色的长发，戴着一副眼镜，身穿白色的实验服，一只手插在口袋里，另一只手拿着一只冒着烟的烧瓶。',
  },
  {
    id: 'chiyuri', name: '北白河千百合', nameJa: '北白河ちゆり', nameEn: 'Kitashirakawa Chiyuri',
    title: '穿越时间的梦幻住民', titleJa: '時をかける夢幻の住人',
    species: '人类',
    residence: '外面的世界',
    role: '倒数第二场的对手，可用人物', roleKind: 'boss',
    color: '#e0c44a', emblem: '时',
    summary: '教授的助手，穿水手服。遗迹其实是她们开来的船。',
    profile: [
      '千百合是冈崎梦美的助手，跟着教授坐船从另一个世界过来。',
      '「愿望能实现」是她们放出去的话，为的是把会用魔法的人引来。',
    ],
    story: [
      '打完其余的参赛者，遗迹里出来迎战的先是她。',
    ],
    themes: [{ ja: 'Sailor of Time', zh: 'Sailor of Time', use: '千百合的主题曲' }],
    look: '金色的头发扎成两条马尾，身穿白色的水手服，说话的样子像个男孩，站在一艘飞船的舱门口。',
  },
  {
    id: 'yumemi', name: '冈崎梦美', nameJa: '岡崎夢美', nameEn: 'Okazaki Yumemi',
    title: '梦幻传说', titleJa: '夢幻伝説',
    species: '人类',
    residence: '外面的世界',
    role: '最后一场的对手，可用人物', roleKind: 'final',
    color: '#d4274a', emblem: '梦',
    summary: '另一个世界来的年轻教授。她那边没有魔法，她是来找证据的。',
    profile: [
      '梦美来自一个科学解释了一切的世界。她主张世上还有一种没被算进去的力量：魔法。学界没人信，她就自己造了船，跨到别的世界来找。',
      '找到的地方就是幻想乡。遗迹是她的船，愿望是她的饵，参赛者是她要的样本。',
    ],
    story: [
      '最后一场的对手。赢了她，她会兑现那个愿望，每个人物得到的东西不一样。',
    ],
    themes: [
      { ja: 'Strawberry Crisis!!', zh: 'Strawberry Crisis!!', use: '梦美的主题曲' },
      { ja: '魔法鐘愛', zh: '魔法钟爱', use: '梦美登场' },
    ],
    look: '红色的长发编成一条麻花辫，身穿红色的衣裙，肩上披着一件红色的披风，双手叉腰，站在一间摆满仪器的舱室里。',
  },
];

export const getCharacter = (id: string) => characters.find((c) => c.id === id);
