import type { Character } from '../types';
import { getCharacter as from01 } from '../th01/characters';
import { getCharacter as from03 } from '../th03/characters';
import { getCharacter as from04 } from '../th04/characters';

// 称号、所在的面、道中与关底的划分来自日文考据 wiki 的怪绮谈页面。人物的来历大多凭记忆写。

export const characters: Character[] = [
  {
    ...from01('reimu')!,
    image: 'th01/characters/reimu',
    role: '自机', roleKind: 'player',
    summary: '魔界的人成群结队跑到这边来。她去找魔界管事的人说理。',
    story: [
      '据说山里有个洞，洞里有通往魔界的门。这阵子魔界的人大批涌过来，灵梦决定进去找能做主的人。',
      '她的攻击会自动追着敌人打。',
    ],
    themes: [{ ja: 'Dream Express', zh: 'Dream Express', use: '1 面' }],
  },
  {
    ...from03('marisa')!,
    image: 'th03/characters/marisa',
    title: '',
    role: '自机', roleKind: 'player',
    summary: '四位主角里，她的火力最集中。',
    profile: ['《封魔录》里她是敌人，从《梦时空》起一直是可以选的人物。旧作里她穿的是紫色的衣服。'],
    story: [
      '魔理沙的攻击集中在正前方，副武器是魔法飞弹，Bomb 是激光。',
    ],
    themes: [{ ja: 'Dream Express', zh: 'Dream Express', use: '1 面' }],
  },
  {
    ...from01('mima')!,
    image: 'th01/characters/mima',
    title: '',
    role: '自机', roleKind: 'player',
    summary: '头一回当闯关的主角，也是最后一回。这一作之后她没有再出场。',
    story: [
      '魅魔的射击又快又密。',
      '旧作到这一作为止。《红魔乡》以后的作品里，她没有再出场过。',
    ],
    themes: [{ ja: 'Dream Express', zh: 'Dream Express', use: '1 面' }],
  },
  {
    ...from04('yuuka')!,
    image: 'th04/characters/yuuka',
    role: '自机', roleKind: 'player',
    summary: '上一作的最终 Boss，这一作成了可以选的主角。',
    story: [
      '幽香的攻击范围最广，Bomb 是一颗心。',
    ],
    themes: [{ ja: 'Dream Express', zh: 'Dream Express', use: '1 面' }],
  },
  {
    id: 'sara', name: '萨拉', nameJa: 'サラ', nameEn: 'Sara',
    title: '魔界的门番', titleJa: '魔界の門番',
    species: '魔界人',
    residence: '魔界',
    role: '1 面 Boss', roleKind: 'boss',
    color: '#d9788f', emblem: '门',
    summary: '守着魔界大门的人。',
    profile: [
      '据说通往魔界的门在一个山洞里。萨拉守着这扇门。',
    ],
    story: [
      '1 面的 Boss。',
    ],
    themes: [{ ja: '魔法陣　～ Magic Square', zh: '魔法阵 ~ Magic Square', use: '1 面 Boss' }],
    look: '粉色的短发，身穿红色的短衣，神情认真，张开双臂站在山洞深处一扇发着光的门前。',
  },
  {
    id: 'louise', name: '露易兹', nameJa: 'ルイズ', nameEn: 'Louise',
    title: '魔界人', titleJa: '魔界人',
    species: '魔界人',
    residence: '魔界',
    role: '2 面 Boss', roleKind: 'boss',
    color: '#e0c44a', emblem: '旅',
    summary: '一个普通的魔界居民，正要去人间旅行。',
    profile: [
      '露易兹不是守卫，只是个出门旅行的魔界人，在两个世界的交界处和主角撞上了。',
    ],
    story: [
      '2 面的 Boss。',
    ],
    themes: [{ ja: '霊天　～ Spiritual Heaven', zh: '灵天 ~ Spiritual Heaven', use: '2 面 Boss' }],
    look: '金色的长发编成两条辫子，头戴一顶白色的宽檐帽，身穿浅色的旅行装，眯着眼睛笑，手里提着一只小行李箱。',
  },
  {
    id: 'alice', name: '爱丽丝', nameJa: 'アリス', nameEn: 'Alice',
    title: '死之少女', titleJa: '死の少女',
    species: '魔界人',
    residence: '魔界的城镇',
    role: '3 面 Boss、Extra Boss', roleKind: 'boss',
    color: '#4a7fd9', emblem: '绘',
    summary: '魔界的小女孩。输了不服气，抱着一本魔法书又来了一次。',
    profile: [
      '爱丽丝头一回登场就是在这里。这时候她还是个孩子，只有名，没有姓。',
      'Extra 里她以「魔法之国的爱丽丝」的身份再战，手里多了一本魔法书，按颜色使出好几种魔法。',
      '五年后的《妖妖梦》里，她的名字成了爱丽丝·玛格特洛依德，改用人偶。她怀里那本从不翻开的书，一般认为就是这一本。',
    ],
    story: [
      '3 面在魔界的城镇，Boss 是她。Extra 的关底也是她。',
    ],
    themes: [
      { ja: 'プラスチックマインド', zh: 'Plastic Mind', use: '3 面 Boss' },
      { ja: '不思議の国のアリス', zh: '不可思议之国的爱丽丝', use: 'Extra 道中' },
      { ja: 'the Grimoire of Alice', zh: 'the Grimoire of Alice', use: 'Extra Boss' },
    ],
    trivia: [
      'Extra 的关卡名是「打开绘本的门」，道中 Boss 是扑克牌士兵。这些都出自《爱丽丝梦游仙境》。',
    ],
    look: '金色的短发，头上系着一条蓝色的发带，身穿蓝色的吊带裙和白衬衫，怀里抱着一本和她上半身差不多大的厚书。',
  },
  {
    id: 'yuki', name: '雪', nameJa: 'ユキ', nameEn: 'Yuki',
    title: '魔法使', titleJa: '魔法使い',
    species: '魔界人',
    residence: '魔界',
    role: '4 面 Boss（与舞一起）', roleKind: 'boss',
    color: '#d9483a', emblem: '炎',
    summary: '用火的魔法使，和舞搭档。话多，性子急。',
    profile: [
      '雪和舞是一对搭档，两个人一起上场。雪用火，舞用冰。',
      '先打倒哪一个，剩下的那一个就会单独再打一场，曲子也跟着换。剩下雪的时候，曲子是《真红的少女》。',
    ],
    story: [
      '4 面是一片冰天雪地，Boss 是她们两个。',
    ],
    themes: [
      { ja: '禁断の魔法　～ Forbidden Magic', zh: '禁断的魔法 ~ Forbidden Magic', use: '4 面 Boss（两人）' },
      { ja: '真紅の少女　～ Crimson Dead!!', zh: '真红的少女 ~ Crimson Dead!!', use: '4 面 Boss（只剩雪）' },
    ],
    look: '金色的短发，头戴一顶黑色的帽子，身穿黑色的衣裙，一只手掌上托着一团火，站在雪地里，表情不服气。',
  },
  {
    id: 'mai', name: '舞', nameJa: 'マイ', nameEn: 'Mai',
    title: '魔法使', titleJa: '魔法使い',
    species: '魔界人',
    residence: '魔界',
    role: '4 面 Boss（与雪一起）', roleKind: 'boss',
    color: '#6ab0e0', emblem: '冰',
    summary: '用冰的魔法使，和雪搭档。平时不说话，搭档一倒就变了脸。',
    profile: [
      '舞在雪身边的时候安安静静。雪先倒下的话，她会说搭档碍手碍脚，然后拿出真本事。',
      '这时候的曲子叫《背叛的少女 ~ Judas Kiss》。Judas Kiss 是「犹大之吻」：《圣经》里犹大用一个吻指认耶稣，把他出卖了。',
    ],
    story: [
      '4 面的 Boss，和雪一起上场。',
    ],
    themes: [
      { ja: '禁断の魔法　～ Forbidden Magic', zh: '禁断的魔法 ~ Forbidden Magic', use: '4 面 Boss（两人）' },
      { ja: '裏切りの少女　～ Judas Kiss', zh: '背叛的少女 ~ Judas Kiss', use: '4 面 Boss（只剩舞）' },
    ],
    look: '浅蓝色的短发，头上一只粉色蝴蝶结，背后一对小小的白色翅膀，身穿白色的衣裙，面无表情，指尖凝着冰晶。',
  },
  {
    id: 'yumeko', name: '梦子', nameJa: '夢子', nameEn: 'Yumeko',
    title: '魔界女仆', titleJa: '魔界メイド',
    species: '魔界人',
    residence: '万魔殿',
    role: '5 面 Boss', roleKind: 'boss',
    color: '#c9404f', emblem: '仆',
    summary: '魔界之神身边的女仆，使短剑。魔界人里数她最强。',
    profile: [
      '梦子是神绮造出来的魔界人里最强的一个，贴身伺候神绮。',
      '使飞刀的女仆，四年后《红魔乡》里又有一位。',
    ],
    story: [
      '5 面在万魔殿，拦在神绮前面的是她。',
    ],
    themes: [{ ja: '悲しき人形　～ Doll of Misery', zh: '悲伤的人偶 ~ Doll of Misery', use: '5 面 Boss' }],
    look: '金色的长发，头上戴着白色的女仆头饰，身穿红色的女仆装和白围裙，双手的指缝间各夹着几把短剑。',
  },
  {
    id: 'shinki', name: '神绮', nameJa: '神綺', nameEn: 'Shinki',
    title: '魔界之神', titleJa: '魔界の神',
    species: '神',
    residence: '万魔殿',
    role: '最终 Boss', roleKind: 'final',
    color: '#b83a4a', emblem: '绮',
    summary: '魔界是她造的，魔界里的人也是她造的。',
    profile: [
      '神绮是魔界的创造者。山、城、冰原，连同住在里面的每一个魔界人，都出自她的手。',
      '标题「怪绮谈」里的「绮」，和她名字里的是同一个字。',
    ],
    story: [
      '主角闯到万魔殿，最后见到的是她。',
    ],
    themes: [{ ja: '神話幻想　～ Infinite Being', zh: '神话幻想 ~ Infinite Being', use: '最终 Boss' }],
    look: '银白色的长发在头侧扎成一束，身穿红色的长袍，背后展开六只翅膀，神情温和，悬在一座宫殿的上空。',
  },
];

export const getCharacter = (id: string) => characters.find((c) => c.id === id);
