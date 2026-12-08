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
  '招符「弾幕万来」': { zh: '招符「弹幕万来」', motif: 'burst',
    meaning: '日本店家爱挂的吉利话是「千客万来」，客人络绎不绝。她招来的是弹幕。' },
  '招符「弾災招福」': { zh: '招符「弹灾招福」', motif: 'burst',
    meaning: '改自吉利话「除灾招福」。灾没除掉，换成了弹。' },

  // 2 面 高岭
  '森符「木隠れの技術」': { zh: '森符「木隐的技术」', motif: 'rain', hue: '#4f9a57',
    meaning: '「木隐」是藏在树丛里。山童借森林的气隐身，这是她的看家本事。' },
  '森符「極・木隠れの技術」': { zh: '森符「极·木隐的技术」', motif: 'rain', hue: '#4f9a57', meaning: 'Hard 难度的版本。' },
  '森符「真・木隠れの技術」': { zh: '森符「真·木隐的技术」', motif: 'rain', hue: '#4f9a57', meaning: 'Lunatic 难度的版本。' },
  '森符「最奥の森域」': { zh: '森符「最深处的森域」', motif: 'cross', hue: '#4f9a57', meaning: '森林最里面、外人到不了的地方。' },
  '森符「極・最奥の森域」': { zh: '森符「极·最深处的森域」', motif: 'cross', hue: '#4f9a57', meaning: 'Hard 难度的版本。' },
  '森符「真・最奥の森域」': { zh: '森符「真·最深处的森域」', motif: 'cross', hue: '#4f9a57', meaning: 'Lunatic 难度的版本。' },
  '葉技「グリーンスパイラル」': { zh: '叶技「绿色螺旋」', origin: 'Green Spiral', motif: 'spiral', hue: '#4f9a57',
    meaning: 'Green Spiral，绿色的螺旋。',
    pattern: '小弹绕着大弹一圈圈转着飞过来。' },
  '葉技「グリーンサイクロン」': { zh: '叶技「绿色气旋」', origin: 'Green Cyclone', motif: 'spiral', hue: '#4f9a57', meaning: 'Hard 难度的版本。' },
  '葉技「グリーントルネード」': { zh: '叶技「绿色龙卷」', origin: 'Green Tornado', motif: 'spiral', hue: '#4f9a57', meaning: 'Lunatic 难度的版本。' },

  // 3 面 山如
  '山符「動天の雲間草」': { zh: '山符「动天的云间草」', motif: 'ring',
    meaning: '云间草是长在高山岩缝里的小草，开白花。名字的意思是「云之间的草」。' },
  '山怪「驚愕の雲間草」': { zh: '山怪「惊愕的云间草」', motif: 'ring', meaning: '上一张在 Hard 以上的版本。' },
  '山符「妖光輝く薄雪草」': { zh: '山符「妖光闪耀的薄雪草」', motif: 'beam',
    meaning: '薄雪草就是雪绒花，叶子上覆着一层白绒毛，像落了薄雪。',
    pattern: '五道激光扫过去，沿途撒下光弹。' },
  '山怪「妖魔犇めく薄雪草」': { zh: '山怪「妖魔拥挤的薄雪草」', motif: 'beam', meaning: '「犇めく」是挤成一团。上一张在 Hard 以上的版本。' },
  '山花「殺戮の駒草」': { zh: '山花「杀戮的驹草」', motif: 'burst', hue: '#e86a8f',
    meaning: '驹草是她的姓，也是她的花。' },
  '山花「殺戮の山の女王」': { zh: '山花「杀戮的山之女王」', motif: 'burst', hue: '#e86a8f',
    meaning: '驹草的别称是「高山植物的女王」。上一张在 Hard 以上的版本。' },

  // 4 面 魅须丸
  '玉符「虹龍陰陽玉」': { zh: '玉符「虹龙阴阳玉」', motif: 'ring',
    meaning: '用虹龙洞的龙珠做的阴阳玉。',
    pattern: '阴阳玉在画面的上边和左右两边反弹，带着一点下坠。' },
  '玉符「陰陽神玉」': { zh: '玉符「阴阳神玉」', motif: 'ring', meaning: 'Lunatic 难度的版本，多了一批更大的阴阳玉。' },
  '玉将「クイーンオブインヤンスフィア」': { zh: '玉将「阴阳玉女王」', origin: 'Queen of Yin-Yang Sphere', motif: 'cage',
    meaning: '「玉将」是日本将棋里的王。Queen of Yin-Yang Sphere，阴阳玉里的女王。' },
  '女王珠「虹の扉の向こうに」': { zh: '女王珠「在彩虹之门的彼端」', motif: 'cage',
    meaning: '彩虹之门的那一边。虹龙洞的洞口，通往的是龙的矿脉。上一张在 Hard 以上的版本。' },
  '「陰陽サフォケイション」': { zh: '「阴阳窒息」', origin: 'Yin-Yang Suffocation', motif: 'ring',
    meaning: 'Suffocation 是窒息。阴阳玉多得让人喘不过气。魅须丸的最后一张符卡。' },

  // 5 面 龙
  '禍星「星火燎原の舞」': { zh: '祸星「星火燎原之舞」', motif: 'star',
    meaning: '汉语成语「星火燎原」：一点火星可以烧掉整片原野。「祸星」是带来灾祸的星。',
    pattern: '星形的弹先排在弯曲的轨道上，过一会儿散开，朝自机飞来。' },
  '禍星「星火燎原乱舞」': { zh: '祸星「星火燎原乱舞」', motif: 'star', meaning: '上一张在 Hard 以上的版本。' },
  '星風「虹彩陸離の舞」': { zh: '星风「虹彩陆离之舞」', motif: 'beam',
    meaning: '改自成语「光彩陆离」，把「光」换成了「虹」。' },
  '星風「虹彩陸離乱舞」': { zh: '星风「虹彩陆离乱舞」', motif: 'beam', meaning: '上一张在 Hard 以上的版本。' },
  '光馬「天馬行空の舞」': { zh: '光马「天马行空之舞」', motif: 'fan',
    meaning: '汉语成语「天马行空」：神马在天上奔驰，无拘无束。' },
  '光馬「天馬行空乱舞」': { zh: '光马「天马行空乱舞」', motif: 'fan', meaning: '上一张在 Hard 以上的版本。' },
  '虹光「光風霽月」': { zh: '虹光「光风霁月」', motif: 'star',
    meaning: '汉语成语「光风霁月」：雨过天晴，风清月朗。也用来形容人胸怀坦荡。龙的最后一张符卡。' },

  // 6 面 千亦
  '「無主への供物」': { zh: '「献给无主的供物」', motif: 'fan',
    meaning: '献给「无主」的供品。日本推理小说里有一部名作叫《献给虚无的供物》，名字只差一个字。',
    pattern: '这一张要撑过一段时间才能打掉。' },
  '「弾幕狂蒐家の妄執」': { zh: '「弹幕狂收藏家的执念」', motif: 'burst',
    meaning: '「狂蒐家」是收东西收到发狂的人。这场事件里，人人都成了这样。' },
  '「バレットマーケット」': { zh: '「弹幕市场」', origin: 'Bullet Market', motif: 'ring',
    meaning: 'Bullet Market，买卖弹幕的市场。',
    pattern: '一种弹朝她飞去，像被她收购了，再变成另一种弹追着自机来。' },
  '「密度の高いバレットマーケット」': { zh: '「高密度的弹幕市场」', motif: 'ring', meaning: 'Hard 难度的版本。' },
  '「弾幕自由市場」': { zh: '「弹幕自由市场」', motif: 'ring', meaning: 'Lunatic 难度的版本。' },
  '「虹人環」': { zh: '「虹人环」', motif: 'spiral',
    meaning: '彩虹和人围成的环。集市是在彩虹下、由人围出来的。',
    pattern: '这一张打不掉，只能撑到时间结束。菱形的弹排成旋转的长列，中途会反转。' },
  '「バレットドミニオン」': { zh: '「弹幕领地」', origin: 'Bullet Dominion', motif: 'cage',
    meaning: 'Dominion 是统治、领地。' },
  '「暴虐のバレットドミニオン」': { zh: '「暴虐的弹幕领地」', motif: 'cage', meaning: 'Hard 难度的版本。' },
  '「無動のバレットドミニオン」': { zh: '「无动的弹幕领地」', motif: 'cage', meaning: 'Lunatic 难度的版本。' },
  '「弾幕のアジール」': { zh: '「弹幕的庇护所」', origin: 'Asyl', motif: 'star',
    meaning: 'Asyl 是德语的「庇护所」。日本的历史学者用这个词来讲中世的集市：进了集市，就和外面的主从、债务都断了关系，谁也不能在里面抓人。千亦的最后一张符卡。',
    pattern: '一共四个阶段，每过三十秒强制换一个。' },

  // Extra
  '狐符「フォックスワインダー」': { zh: '狐符「狐狸卷线」', origin: 'Fox Winder', motif: 'wave',
    meaning: 'Winder 是卷线器。弹幕游戏里把首尾相连、蜿蜒甩动的弹列也叫 Winder。' },
  '管狐「シリンダーフォックス」': { zh: '管狐「圆筒狐」', origin: 'Cylinder Fox', motif: 'beam',
    meaning: 'Cylinder 是圆筒。管狐住在竹筒里。' },
  '星狐「天狐龍星の舞」': { zh: '星狐「天狐龙星之舞」', motif: 'star',
    meaning: '天狐是活过千年、升了天的狐。名字里还嵌着主人「龙」和她的星。' },
  '蠱毒「カニバリスティックインセクト」': { zh: '蛊毒「同类相食之虫」', origin: 'Cannibalistic Insect', motif: 'burst',
    meaning: '蛊毒是中国古代的巫术：把许多毒虫关进一个罐子，让它们互相吞食，最后活下来的那只就是「蛊」。' },
  '蠱毒「ケイブスウォーマー」': { zh: '蛊毒「洞穴虫群」', origin: 'Cave Swarmer', motif: 'ring', meaning: 'Swarm 是成群的虫。' },
  '蠱毒「スカイペンドラ」': { zh: '蛊毒「天空蜈蚣」', origin: 'Sky Pendra', motif: 'wave',
    meaning: '蜈蚣的学名叫 Scolopendra，她把前半截换成了 Sky。' },
  '採掘「積もり続けるマインダンプ」': { zh: '采掘「越堆越高的矿渣堆」', origin: 'Mine Dump', motif: 'rain',
    meaning: 'Mine Dump 是矿山堆废石的地方。' },
  '採掘「マインブラスト」': { zh: '采掘「矿山爆破」', origin: 'Mine Blast', motif: 'burst', meaning: 'Mine Blast，开矿用的爆破。' },
  '採掘「妖怪達のシールドメソッド」': { zh: '采掘「妖怪们的盾构法」', origin: 'Shield Method', motif: 'cage',
    meaning: 'Shield Method 是盾构法：用一个圆筒形的钢盾顶着往前挖，修地铁隧道用的就是它。' },
  '大蜈蚣「スネークイーター」': { zh: '大蜈蚣「食蛇者」', origin: 'Snake Eater', motif: 'wave', meaning: 'Snake Eater，吃蛇的。' },
  '大蜈蚣「ドラゴンイーター」': { zh: '大蜈蚣「食龙者」', origin: 'Dragon Eater', motif: 'wave',
    meaning: '从吃蛇升到吃龙。她的称号是「漆黑的食龙者」。' },
  '「蠱毒のグルメ」': { zh: '「蛊毒的美食家」', motif: 'burst',
    meaning: '日本有一部漫画叫《孤独的美食家》，「孤独」和「蛊毒」在日语里同音。' },
  '「蟲姫さまの輝かしく落ち着かない毎日」': { zh: '「虫公主殿下光辉而不安宁的每一天」', motif: 'star',
    meaning: '一个长得像轻小说书名的符名。百百世的最后一张符卡。' },
};

export const spellcards = buildCards(raw, ranges, notes);
