import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th18.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th18.json（No. 87 的原数据漏了右引号，已补）。
// 道中 Boss 与关底 Boss 的划分对过日文攻略 wiki 的各关页面（1 面和 Extra 除外）：正篇的道中 Boss 都没有符卡。

const ranges: OwnerRange[] = [
  { from: 1, to: 8, owner: 'mike', stage: '1 面' },
  { from: 9, to: 20, owner: 'takane', stage: '2 面' },
  { from: 21, to: 32, owner: 'sannyo', stage: '3 面' },
  { from: 33, to: 44, owner: 'misumaru', stage: '4 面' },
  { from: 45, to: 60, owner: 'megumu', stage: '5 面' },
  { from: 61, to: 84, owner: 'chimata', stage: '6 面' },
  { from: 85, to: 87, owner: 'tsukasa', stage: 'Extra 道中' },
  { from: 88, to: 97, owner: 'momoyo', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  // 1 面 三花
  '招符「弾幕万来」': { preview: 'th18-1', zh: '招符「弹幕万来」', motif: 'burst',
    meaning: '「弹幕万来」化用日本店铺常见的吉语「千客万来」，祝愿顾客络绎不绝。豪德寺三花是招财猫，符名借招徕顾客的说法形容接连而来的弹幕。' },
  '招符「弾災招福」': { preview: 'th18-5', zh: '招符「弹灾招福」', motif: 'burst',
    meaning: '「招福」是招来福气。招财猫常被人摆在店门口祈求生意兴隆，身为招财猫的豪德寺三花招来的「弹灾」，则是如灾祸般降临的弹幕。' },

  // 2 面 高岭
  '森符「木隠れの技術」': { preview: 'th18-9', zh: '森符「木隐的技术」', motif: 'rain', hue: '#4f9a57',
    meaning: '日语「木隠れ」指藏身于树木之间。山童山城高岭能操纵森林的气息，借林木掩藏自己的身形。' },
  '森符「極・木隠れの技術」': { preview: 'th18-11', zh: '森符「极·木隐的技术」', motif: 'rain', hue: '#4f9a57', meaning: '「木隐」是借树木遮蔽身形。山童山城高岭能操纵森林之气，藏身于枝叶之间。「极」表示这门隐身术已臻纯熟。' },
  '森符「真・木隠れの技術」': { preview: 'th18-12', zh: '森符「真·木隐的技术」', motif: 'rain', hue: '#4f9a57', meaning: '「木隐」指将身形隐入林木之间。「真」取真正、本领尽显之意，点出山童操纵森林之气的看家本领。' },
  '森符「最奥の森域」': { preview: 'th18-13', zh: '森符「最深处的森域」', motif: 'cross', hue: '#4f9a57', meaning: '森林最里面、外人到不了的地方。' },
  '森符「極・最奥の森域」': { preview: 'th18-15', zh: '森符「极·最深处的森域」', motif: 'cross', hue: '#4f9a57', meaning: '「最奥」指最深处，「森域」是森林所覆盖的地带。「极」强调山林幽深，已到少有人迹之处。' },
  '森符「真・最奥の森域」': { preview: 'th18-16', zh: '森符「真·最深处的森域」', motif: 'cross', hue: '#4f9a57', meaning: '「最奥」意为最深处，指山林深处人迹罕至的地方。「森域」是山童栖息的森林地带，「真」在这里有显露其本来面貌的意思。' },
  '葉技「グリーンスパイラル」': { preview: 'th18-17', zh: '叶技「绿色螺旋」', origin: 'Green Spiral', motif: 'spiral', hue: '#4f9a57',
    meaning: 'Green Spiral，绿色的螺旋。',
    pattern: '小弹绕着大弹一圈圈转着飞过来。' },
  '葉技「グリーンサイクロン」': { preview: 'th18-19', zh: '叶技「绿色气旋」', origin: 'Green Cyclone', motif: 'spiral', hue: '#4f9a57', meaning: 'Green Cyclone 意为绿色的气旋。山城高岭能操纵森林之气，气旋卷起满林绿叶，便有了绿色。' },
  '葉技「グリーントルネード」': { preview: 'th18-20', zh: '叶技「绿色龙卷」', origin: 'Green Tornado', motif: 'spiral', hue: '#4f9a57', meaning: 'Tornado 指龙卷风。Green Tornado 描绘的是树叶随旋风腾空而起，聚成一道绿色风柱的景象。' },

  // 3 面 山如
  '山符「動天の雲間草」': { preview: 'th18-21', zh: '山符「动天的云间草」', motif: 'ring',
    meaning: '云间草是长在高山岩缝里的小草，开白花。名字的意思是「云之间的草」。' },
  '山怪「驚愕の雲間草」': { preview: 'th18-23', zh: '山怪「惊愕的云间草」', motif: 'ring', meaning: '云间草是生长在高山岩缝间的植物，开白色小花。日语的「雲間」指云层之间，「惊愕」有惊骇之意。' },
  '山符「妖光輝く薄雪草」': { preview: 'th18-25', zh: '山符「妖光闪耀的薄雪草」', motif: 'beam',
    meaning: '薄雪草就是雪绒花，叶子上覆着一层白绒毛，像落了薄雪。',
    pattern: '五道激光扫过去，沿途撒下光弹。' },
  '山怪「妖魔犇めく薄雪草」': { preview: 'th18-27', zh: '山怪「妖魔拥挤的薄雪草」', motif: 'beam', meaning: '薄雪草的叶片覆有白色绒毛，像落了一层薄雪。「犇めく」读作 hishimeku，形容妖魔密密挤在一起的景象。' },
  '山花「殺戮の駒草」': { preview: 'th18-29', zh: '山花「杀戮的驹草」', motif: 'burst', hue: '#e86a8f',
    meaning: '驹草是生长在高山碎石坡上的粉色小花，花形像马的脸，因而得名。「驹草」也是山女郎驹草山如的姓氏。' },
  '山花「殺戮の山の女王」': { preview: 'th18-31', zh: '山花「杀戮的山之女王」', motif: 'burst', hue: '#e86a8f',
    meaning: '驹草能在寒冷贫瘠的高山碎石地开花，在日本有「高山植物的女王」之称。「山之女王」也让人联想到以驹草为姓的山如。' },

  // 4 面 魅须丸
  '玉符「虹龍陰陽玉」': { preview: 'th18-33', zh: '玉符「虹龙阴阳玉」', motif: 'ring',
    meaning: '阴阳玉是饰有阴阳纹样的宝玉。玉造魅须丸是制作勾玉的神明，也能制作阴阳玉。「虹龙」取自出产龙珠的虹龙洞。',
    pattern: '阴阳玉在画面的上边和左右两边反弹，带着一点下坠。' },
  '玉符「陰陽神玉」': { preview: 'th18-36', zh: '玉符「阴阳神玉」', motif: 'ring', meaning: '「阴阳玉」是饰有阴阳两仪纹样的宝玉。「神玉」点出制玉者的身份，玉造魅须丸是能制造勾玉的神明。' },
  '玉将「クイーンオブインヤンスフィア」': { preview: 'th18-37', zh: '玉将「阴阳玉女王」', origin: 'Queen of Yin-Yang Sphere', motif: 'cage',
    meaning: '「玉将」是日本将棋里的王。Queen of Yin-Yang Sphere，阴阳玉里的女王。' },
  '女王珠「虹の扉の向こうに」': { preview: 'th18-39', zh: '女王珠「在彩虹之门的彼端」', motif: 'cage',
    meaning: '彩虹之门的那一边。虹龙洞的洞口，通往的是龙的矿脉。' },
  '「陰陽サフォケイション」': { preview: 'th18-41', zh: '「阴阳窒息」', origin: 'Yin-Yang Suffocation', motif: 'ring',
    meaning: 'Suffocation 意为窒息。「阴阳」指玉造魅须丸所造的阴阳玉，符名形容被宝玉围得喘不过气的压迫感。' },

  // 5 面 龙
  '禍星「星火燎原の舞」': { preview: 'th18-45', zh: '祸星「星火燎原之舞」', motif: 'star',
    meaning: '汉语成语「星火燎原」：一点火星可以烧掉整片原野。「祸星」是带来灾祸的星。',
    pattern: '星形的弹先排在弯曲的轨道上，过一会儿散开，朝自机飞来。' },
  '禍星「星火燎原乱舞」': { preview: 'th18-47', zh: '祸星「星火燎原乱舞」', motif: 'star', meaning: '「星火燎原」指一点小火星足以烧遍原野，常比喻微小的力量迅速壮大。「乱舞」形容火星四散飞舞的样子。' },
  '星風「虹彩陸離の舞」': { preview: 'th18-49', zh: '星风「虹彩陆离之舞」', motif: 'beam',
    meaning: '「虹彩」是彩虹般的光色。「陆离」形容色彩繁多、错杂相映。「虹彩陆离」写的是舞动时流转不定的七彩光芒。' },
  '星風「虹彩陸離乱舞」': { preview: 'th18-51', zh: '星风「虹彩陆离乱舞」', motif: 'beam', meaning: '「虹彩」指彩虹的七色光彩，「陆离」形容各种颜色交错闪耀。「乱舞」写虹光四散飞舞的情景。' },
  '光馬「天馬行空の舞」': { preview: 'th18-53', zh: '光马「天马行空之舞」', motif: 'fan',
    meaning: '汉语成语「天马行空」：神马在天上奔驰，无拘无束。' },
  '光馬「天馬行空乱舞」': { preview: 'th18-55', zh: '光马「天马行空乱舞」', motif: 'fan', meaning: '「天马行空」本指神马驰骋于天空，引申为不受拘束、自由奔放。「乱舞」形容天马纵横飞驰的姿态。' },
  '虹光「光風霽月」': { preview: 'th18-57', zh: '虹光「光风霁月」', motif: 'star',
    meaning: '「光风霁月」形容雨后天晴，风清月明，也比喻人胸怀坦荡。「霁」指雨雪止息、天空放晴。' },

  // 6 面 千亦
  '「無主への供物」': { preview: 'th18-61', zh: '「献给无主的供物」', motif: 'fan',
    meaning: '「无主」指不属于任何人的状态。天弓千亦是掌管市场的神，交易时货物脱离原来的主人，便会有片刻无主。「供物」是献给神明的祭品。',
    pattern: '这一张要撑过一段时间才能打掉。' },
  '「弾幕狂蒐家の妄執」': { preview: 'th18-65', zh: '「弹幕狂收藏家的执念」', motif: 'burst',
    meaning: '「蒐」意为搜集，「狂蒐家」指醉心于搜罗藏品的人。「妄执」是因迷惑而产生的执着，这里指一心想要集齐能力卡的欲望。' },
  '「バレットマーケット」': { preview: 'th18-69', zh: '「弹幕市场」', origin: 'Bullet Market', motif: 'ring',
    meaning: 'Bullet Market，买卖弹幕的市场。',
    pattern: '一种弹朝她飞去，像被她收购了，再变成另一种弹追着自机来。' },
  '「密度の高いバレットマーケット」': { preview: 'th18-71', zh: '「高密度的弹幕市场」', motif: 'ring', meaning: 'Bullet Market 意为买卖弹幕的市场。「高密度」既形容弹幕密集，也让人想到市集里摩肩接踵的人群。' },
  '「弾幕自由市場」': { preview: 'th18-72', zh: '「弹幕自由市场」', motif: 'ring', meaning: '「自由市场」指由买卖双方自由交易的市场。天弓千亦掌管买卖与所有权的转移，在她的市场上，弹幕也成了可以交易的商品。' },
  '「虹人環」': { preview: 'th18-73', zh: '「虹人环」', motif: 'spiral',
    meaning: '彩虹和人围成的环。集市是在彩虹下、由人围出来的。',
    pattern: '这一张打不掉，只能撑到时间结束。菱形的弹排成旋转的长列，中途会反转。' },
  '「バレットドミニオン」': { preview: 'th18-77', zh: '「弹幕领地」', origin: 'Bullet Dominion', motif: 'cage',
    meaning: 'Dominion 是统治、领地。' },
  '「暴虐のバレットドミニオン」': { preview: 'th18-79', zh: '「暴虐的弹幕领地」', motif: 'cage', meaning: 'Dominion 既指统治权，也指受其支配的领地。「暴虐」形容统治者恃强凌人，符名把弹幕笼罩的范围比作这样的领地。' },
  '「無動のバレットドミニオン」': { preview: 'th18-80', zh: '「无动的弹幕领地」', motif: 'cage', meaning: 'Dominion 指统治或领地。「无动」取静止不动之意，「无动的弹幕领地」让人想到边界牢不可移的领域。' },
  '「弾幕のアジール」': { preview: 'th18-81', zh: '「弹幕的庇护所」', origin: 'Asyl', motif: 'star',
    meaning: 'Asyl 是德语中的庇护所。日本中世的市集有时享有特殊的保护与豁免，进入其中的人可以暂时摆脱外界的束缚。千亦是守护市场的神明。',
    pattern: '一共四个阶段，每过三十秒强制换一个。' },

  // Extra
  '狐符「フォックスワインダー」': { preview: 'th18-85', zh: '狐符「狐狸卷线」', origin: 'Fox Winder', motif: 'wave',
    meaning: 'Winder 是卷线器。弹幕游戏里把首尾相连、蜿蜒甩动的弹列也叫 Winder。' },
  '管狐「シリンダーフォックス」': { preview: 'th18-86', zh: '管狐「圆筒狐」', origin: 'Cylinder Fox', motif: 'beam',
    meaning: 'Cylinder 是圆筒。管狐住在竹筒里。' },
  '星狐「天狐龍星の舞」': { preview: 'th18-87', zh: '星狐「天狐龙星之舞」', motif: 'star',
    meaning: '《玄中记》记载，狐狸修炼千年后能与天相通，称为「天狐」。「龙星」中的「龙」也让人联想到管狐菅牧典所侍奉的大天狗饭纲丸龙。' },
  '蠱毒「カニバリスティックインセクト」': { preview: 'th18-88', zh: '蛊毒「同类相食之虫」', origin: 'Cannibalistic Insect', motif: 'burst',
    meaning: '蛊毒是中国古代的巫术：把许多毒虫关进一个罐子，让它们互相吞食，最后活下来的那只就是「蛊」。' },
  '蠱毒「ケイブスウォーマー」': { preview: 'th18-89', zh: '蛊毒「洞穴虫群」', origin: 'Cave Swarmer', motif: 'ring', meaning: 'Cave 指洞穴，Swarmer 指成群涌来的生物。「洞穴虫群」描绘了矿洞里群虫蜂拥而出的景象。' },
  '蠱毒「スカイペンドラ」': { preview: 'th18-90', zh: '蛊毒「天空蜈蚣」', origin: 'Sky Pendra', motif: 'wave',
    meaning: '「蛊毒」指传说中把多种毒虫放在一起相斗而制成的毒。符名中的「スカイ」是英语 sky，意为天空。「ペンドラ」取自蜈蚣属的学名 Scolopendra，合起来便是飞在天上的蜈蚣。' },
  '採掘「積もり続けるマインダンプ」': { preview: 'th18-91', zh: '采掘「越堆越高的矿渣堆」', origin: 'Mine Dump', motif: 'rain',
    meaning: 'Mine Dump 是矿山堆废石的地方。' },
  '採掘「マインブラスト」': { preview: 'th18-92', zh: '采掘「矿山爆破」', origin: 'Mine Blast', motif: 'burst', meaning: 'Mine Blast，开矿用的爆破。' },
  '採掘「妖怪達のシールドメソッド」': { preview: 'th18-93', zh: '采掘「妖怪们的盾构法」', origin: 'Shield Method', motif: 'cage',
    meaning: 'Shield Method 是盾构法：用一个圆筒形的钢盾顶着往前挖，修地铁隧道用的就是它。' },
  '大蜈蚣「スネークイーター」': { preview: 'th18-94', zh: '大蜈蚣「食蛇者」', origin: 'Snake Eater', motif: 'wave', meaning: 'Snake Eater，吃蛇的。' },
  '大蜈蚣「ドラゴンイーター」': { preview: 'th18-95', zh: '大蜈蚣「食龙者」', origin: 'Dragon Eater', motif: 'wave',
    meaning: 'Dragon Eater 意为吞食龙的生灵。姬虫百百世是栖息在虹龙洞的大蜈蚣，称号便是「漆黑的食龙者」。' },
  '「蠱毒のグルメ」': { preview: 'th18-96', zh: '「蛊毒的美食家」', motif: 'burst',
    meaning: '日本有一部漫画叫《孤独的美食家》，「孤独」和「蛊毒」在日语里同音。' },
  '「蟲姫さまの輝かしく落ち着かない毎日」': { preview: 'th18-97', zh: '「虫公主殿下光辉而不安宁的每一天」', motif: 'star',
    meaning: '「虫公主」点出姬虫百百世的名字和大蜈蚣的身份。「輝かしく」意为光辉灿烂，「落ち着かない」形容忙乱而不得安宁的日子。' },
};

export const spellcards = buildCards(raw, ranges, notes);
