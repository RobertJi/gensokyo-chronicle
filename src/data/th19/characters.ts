import type { Character } from '../types';
import { getCharacter as from06 } from '../th06/characters';
import { getCharacter as from07 } from '../th07/characters';
import { getCharacter as from10 } from '../th10/characters';
import { getCharacter as from11 } from '../th11/characters';
import { getCharacter as from12 } from '../th12/characters';
import { getCharacter as from13 } from '../th13/characters';
import { getCharacter as from15 } from '../th15/characters';
import { getCharacter as from16 } from '../th16/characters';
import { getCharacter as from17 } from '../th17/characters';
import { getCharacter as from18 } from '../th18/characters';

// 兽王园的 19 位都是可用人物。旧人物沿用前作的介绍，只换了本作的位置和主题曲。
// 各人在故事模式里的剧情，本站还没有逐条整理，所以旧人物的「本作中」只写了一两句。
// 新人物的称号只写了核对过的（美天、慧之子）；没核对到的留空。

const back = (
  c: Character, image: string, summary: string, story: string, theme: { ja: string; zh: string },
  more: Partial<Character> = {},
): Character => ({
  ...c,
  trivia: undefined,
  image,
  role: '可用人物', roleKind: 'player',
  summary, story: [story],
  themes: [{ ...theme, use: '本作的主题曲' }],
  ...more,
});

export const characters: Character[] = [
  back(from06('reimu')!, 'th06/characters/reimu',
    '动物灵涌到了地上，到处圈地。神社也在它们看中的地盘里。',
    '幻想乡里多出了大批动物灵。灵梦出门去查它们是哪来的、想干什么。',
    { ja: '世界は可愛く出来ている', zh: '世界生得如此可爱' }),
  back(from06('marisa')!, 'th06/characters/marisa',
    '魔法森林里也来了不认识的野兽。',
    '魔理沙是另一位从一开始就能选的人物。',
    { ja: '魔獣スクランブル', zh: '魔兽紧急出动' },
    { title: '普通的魔法使', titleJa: '普通の魔法使い' }),
  back(from10('sanae')!, 'th10/characters/sanae',
    '守矢神社的风祝。山上的地盘同样有人惦记。',
    '早苗是可用人物之一。',
    { ja: '少女が見た日本の原風景', zh: '少女所见的日本原风景' },
    { profile: [...from10('sanae')!.profile.slice(0, 2), '她认真、有礼貌，对自己侍奉的神深信不疑。在幻想乡住下来以后，她渐渐习惯了这里的做法。'] }),
  back(from07('ran')!, 'th07/characters/ran',
    '八云紫的式神，九尾的狐。',
    '蓝是可用人物之一。',
    { ja: '妖々跋扈　～ Who done it!', zh: '妖妖跋扈 ~ Who done it!' }),
  back(from16('aunn')!, 'th16/characters/aunn',
    '博丽神社的狛犬。看门是她的本分。',
    '阿吽是可用人物之一。',
    { ja: '一対の神獣', zh: '一对神兽' }),
  back(from12('nazrin')!, 'th12/characters/nazrin',
    '毘沙门天的部下，带着一群老鼠。',
    '娜兹玲是可用人物之一。',
    { ja: '春の湊に', zh: '在春之港' }),
  back(from15('seiran')!, 'th15/characters/seiran',
    '留在地上的月兔。',
    '清兰是可用人物之一。',
    { ja: '忘れがたき、よすがの緑', zh: '难以忘怀的故土之绿' }),
  back(from11('rin')!, 'th11/characters/rin',
    '地底的火车，和灵打了一辈子交道。',
    '阿燐是可用人物之一。',
    { ja: '死体旅行　～ Be of good cheer!', zh: '尸体旅行 ~ Be of good cheer!' }),
  back(from18('tsukasa')!, 'th18/characters/tsukasa',
    '大天狗养的管狐，最会在别人耳边说话。',
    '典是可用人物之一。',
    { ja: '待ちわびた逢魔が時', zh: '期盼已久的逢魔之时' }),
  back(from13('mamizou')!, 'th13/characters/mamizou',
    '佐渡来的化狸头领。',
    '猯藏是可用人物之一。',
    { ja: '佐渡の二ッ岩', zh: '佐渡的二岩' }),
  back(from17('yachie')!, 'th17/characters/yachie',
    '畜生界鬼杰组的组长。地上出现了没有主人的土地，她不会放过。',
    '《鬼形兽》里的三大势力这次都把手伸到了地上。八千慧新收的部下是孙美天。',
    { ja: 'トータスドラゴン　～ 幸運と不運', zh: 'Tortoise Dragon ~ 幸运与不幸' },
    { role: '可用人物 · 鬼杰组', roleKind: 'boss' }),
  back(from17('saki')!, 'th17/characters/saki',
    '畜生界劲牙组的组长。',
    '早鬼新收的部下是三头慧之子。她说这只山犬比得上地狱的看门犬刻耳柏洛斯。',
    { ja: '聖徳太子のペガサス　～ Dark Pegasus', zh: '圣德太子的天马 ~ Dark Pegasus' },
    { role: '可用人物 · 劲牙组', roleKind: 'boss' }),

  {
    id: 'yuuma', name: '饕餮尤魔', nameJa: '饕餮尤魔', nameEn: 'Toutetsu Yuuma',
    title: '',
    species: '饕餮', ability: '什么都能吸收程度的能力',
    role: '可用人物 · 刚欲同盟', roleKind: 'boss',
    color: '#b8423a', emblem: '饕',
    summary: '畜生界第三股势力「刚欲同盟」的盟主。什么都吃，吃下去的都变成自己的。',
    profile: [
      '饕餮是中国古书里的怪物，贪吃到把自己的身子也吃了下去。商周的青铜器上常铸着它的脸。《山海经》里有一种羊身人面的怪兽，后人说那就是饕餮。',
      '尤魔的样子像一只羔羊。她领着刚欲同盟，和鬼杰组、劲牙组并称畜生界的三大势力。',
      '她头一回露面是在 2021 年的《东方刚欲异闻》里。',
    ],
    story: [
      '刚欲同盟也盯上了地上的土地。尤魔手下新来的是天火人血枪。',
    ],
    themes: [{ ja: '強欲な獣のメメント', zh: '强欲之兽的 Memento', use: '本作的主题曲' }],
    look: '头上一对弯曲的羊角，角上系着丝带，神情懒散，手里拿着一把比人还高的大勺子，身后是暗红色的地底洞窟。',
  },
  {
    id: 'biten', name: '孙美天', nameJa: '孫美天', nameEn: 'Son Biten',
    title: '小小圣域的大圣', titleJa: '小さな聖域の大聖',
    species: '猿神', ability: '操纵野生猿猴程度的能力',
    residence: '妖怪之山的圣域',
    role: '可用人物 · 鬼杰组的新人', roleKind: 'boss',
    color: '#d9a23a', emblem: '猿',
    summary: '山里的猴子，自称孙悟空转世。新加入鬼杰组，实际上另有主人。',
    profile: [
      '美天住在妖怪之山的圣域里，是那一带猴群的头。她说自己是孙悟空转世。',
      '她吞下了大量的灵，力量跟着涨了上来。经日白残无引荐，她进了鬼杰组。',
      '「大圣」是孙悟空给自己封的名号：齐天大圣。',
    ],
    story: [
      '她是鬼杰组派到地上的人。可她真正听的是残无的话：她是残无安在鬼杰组里的眼线。',
    ],
    themes: [{ ja: 'タイニーシャングリラ', zh: 'Tiny Shangri-La', use: '本作的主题曲' }],
    look: '金褐色的短发，身后一条长长的猴尾，头上戴着一只金色的头箍，身穿便于活动的短衣，手里横着一根长棍，蹲在山林间的一块岩石上。',
  },
  {
    id: 'enoko', name: '三头慧之子', nameJa: '三頭慧ノ子', nameEn: 'Mitsugashira Enoko',
    title: '森闲的刻耳柏洛斯', titleJa: '森閑のケルベロス',
    species: '山犬', ability: '操纵陷阱程度的能力',
    residence: '魔法森林',
    role: '可用人物 · 劲牙组的新人', roleKind: 'boss',
    color: '#7a9a5a', emblem: '犬',
    summary: '死不了的山犬。新加入劲牙组，实际上另有主人。',
    profile: [
      '慧之子是住在魔法森林里的山犬。很久以前，她吃了日白残无还是人的时候留下的肉身，从此背上了诅咒。',
      '后来残无给了她一颗宝玉，她成了真正不老不死的身子。她的手是一副捕兽夹。',
      '刻耳柏洛斯是希腊神话里看守冥界大门的三头犬，和她的姓「三头」对得上。',
    ],
    story: [
      '经残无引荐，她进了劲牙组。和美天一样，她也是残无安进去的眼线。',
    ],
    themes: [{ ja: '勇敢で有閑な妖獣', zh: '勇敢而有闲的妖兽', use: '本作的主题曲' }],
    look: '白色的短发，头上一对灰紫色的犬耳，身后一条灰色的大尾巴，身穿露肩的白色荷叶边上衣，外束紫色的胸衣，下身是一条粉紫色的裙子，胸前挂着一颗绿色的宝玉，两只手腕上扣着带锯齿的红色捕兽夹。',
    portraitAlt: '灰绿色的蓬松短发，头上一对竖起的犬耳，颈上戴着项圈，两只手是带锯齿的铁制捕兽夹，身后是光线昏暗的森林。',
  },
  {
    id: 'chiyari', name: '天火人血枪', nameJa: '天火人ちやり', nameEn: 'Tenkajin Chiyari',
    title: '',
    species: '天火人',
    residence: '血池地狱',
    role: '可用人物 · 刚欲同盟的新人', roleKind: 'boss',
    color: '#c9404f', emblem: '血',
    summary: '住在血池地狱的吸血怪兽，尤魔的朋友。',
    profile: [
      '「天火」是日本九州一带传说里从天上落下来的怪火，落在谁家屋顶，谁家就要失火。',
      '她的主题曲叫《吸血怪兽卓柏卡布拉》。卓柏卡布拉是上世纪九十年代从波多黎各传开的怪物，据说专吸山羊的血，名字在西班牙语里就是「吸山羊的」。',
    ],
    story: [
      '她是刚欲同盟这边的新人。',
    ],
    themes: [{ ja: '吸血怪獣チュパカブラ', zh: '吸血怪兽卓柏卡布拉', use: '本作的主题曲' }],
    look: '深紫色的长卷发，头顶一只红色的尖角，耳朵尖尖的，身穿一件宽松的浅绿色短袖衫，衣摆上有潦草的字迹，下身是深绿色的短裤，裤腿上别着几支小管，身后拖着一条深红色的尾巴，赤着脚，身边飘着几团红色的鬼火。',
    portraitAlt: '暗红色的头发，神情轻松，身穿深色的短衣，手里提着一杆细长的红色长枪，身后是一片暗红色的池水和升腾的热气。',
  },
  {
    id: 'hisami', name: '豫母都日狭美', nameJa: '豫母都日狭美', nameEn: 'Yomotsu Hisami',
    title: '',
    species: '黄泉丑女',
    residence: '地狱',
    role: '可用人物', roleKind: 'boss',
    color: '#7a4fa8', emblem: '泉',
    summary: '黄泉国的女鬼，日白残无的追随者。',
    profile: [
      '日本神话里，伊邪那岐到黄泉国去找死去的妻子，看见了她腐烂的样子，转身就逃。妻子派去追他的，是一群叫「豫母都志许卖」的女鬼，也就是黄泉丑女。',
      '伊邪那岐把头上的发饰扔在地上，发饰变成了山葡萄。女鬼们停下来吃，他才得以脱身。',
    ],
    story: [
      '她跟在残无身边。主题曲的名字是《不回头的黄泉路》。',
    ],
    themes: [{ ja: '振り向かない黄泉の道', zh: '不回头的黄泉路', use: '本作的主题曲' }],
    look: '深紫色的长发，发间和衣上缠着葡萄藤和成串的葡萄，身穿深色的长裙，面带微笑，站在一条通向黑暗的石阶前。',
  },
  {
    id: 'zanmu', name: '日白残无', nameJa: '日白残無', nameEn: 'Nippaku Zanmu',
    title: '',
    species: '鬼',
    residence: '地狱',
    role: '可用人物 · 幕后', roleKind: 'final',
    color: '#b89a3e', emblem: '无',
    summary: '曾经是人类僧人的鬼。鬼杰组和劲牙组的新人，都是她安排进去的。',
    profile: [
      '残无原本是人，是一位僧人，后来成了鬼。',
      '她的名字应该来自日本战国时代的禅僧残梦。传说那位僧人活了几百年，能把源平合战讲得像亲眼见过一样。',
      '主题曲里的「无碍光」是佛经里的词：照到哪里都没有东西挡得住的光。英文副题是 Kingdom of Nothingness，虚无的王国。',
    ],
    story: [
      '孙美天进鬼杰组，三头慧之子进劲牙组，都是她引荐的，两人都是她的眼线。她是这一作的幕后人物。',
    ],
    themes: [{ ja: '逸脱者達の無礙光　～ Kingdom of Nothingness.', zh: '逸脱者们的无碍光 ~ Kingdom of Nothingness.', use: '本作的主题曲' }],
    look: '深紫黑色的长发，头上长着几只黄黑相间的小角，角上系着红色的流苏，身穿镶黄边的绿色宽袖上衣和蓝色的及膝裤，脚踩木屐，屈起一条腿坐在土堆上，脚边散落着红色的骷髅。',
    portraitAlt: '浅金色的长发，头上一对角，神情从容，身披一件旧僧衣，一只手拿着一根长杖，身后空无一物，只有一片昏黄的光。',
  },
  {
    id: 'suika', name: '伊吹萃香', nameJa: '伊吹萃香', nameEn: 'Ibuki Suika',
    title: '小小的百鬼夜行', titleJa: '小さな百鬼夜行',
    species: '鬼', ability: '操纵密与疏程度的能力', abilityJa: '密と疎を操る程度の能力',
    role: '可用人物', roleKind: 'player',
    color: '#d98a3a', emblem: '萃',
    summary: '鬼当中最强的「四天王」之一。个子小，力气大，葫芦里的酒永远喝不完。',
    profile: [
      '鬼很久以前就离开了地上，幻想乡里的人几乎忘了它们。萃香是自己跑回来的。',
      '她操纵的是「密」和「疏」：能把东西聚到一处，也能把它散开。她可以把自己散成雾，可以变成一群小小的自己，也可以把人的心思聚拢起来。',
      '她头一回登场是 2004 年的格斗作《东方萃梦想》。那一回幻想乡里隔三天就开一次宴会，没人说得出为什么：是她把大家的心思「萃」到了一起。这里的称号也是那一作的。',
      '她手里的葫芦「伊吹瓢」从不离身，里面的酒喝不完。',
    ],
    story: [
      '萃香是可用人物之一。《地灵殿》里她是灵梦的搭档之一，人没有到场，这一回是本人上阵。',
    ],
    trivia: [
      '「伊吹」是滋贺县的伊吹山。传说大江山的鬼王酒吞童子就出身在那一带。',
    ],
    themes: [{ ja: '鬼は悠久の山に', zh: '鬼在悠久的山中', use: '本作的主题曲' }],
    look: '浅茶色的长发，头上两根又长又弯的角，其中一根系着缎带，身穿白色的无袖上衣和紫色的长裙，手腕上拴着锁链，一只手举着一只葫芦，脸上带着酒后的红晕。',
  },
];

export const getCharacter = (id: string) => characters.find((c) => c.id === id);
