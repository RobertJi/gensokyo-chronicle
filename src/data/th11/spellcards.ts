import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th11.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th11.json。
// 地灵殿和风神录一样没有 Bomb 符卡，所以没有自机的条目。
// 4 面的「想起」按玩家选的搭档分成六组，每一局只会遇到其中一组。

const ranges: OwnerRange[] = [
  { from: 1, to: 2, owner: 'kisume', stage: '1 面道中' },
  { from: 3, to: 10, owner: 'yamame', stage: '1 面' },
  { from: 11, to: 14, owner: 'parsee', stage: '2 面道中' },
  { from: 15, to: 26, owner: 'parsee', stage: '2 面' },
  { from: 27, to: 30, owner: 'yuugi', stage: '3 面道中' },
  { from: 31, to: 42, owner: 'yuugi', stage: '3 面' },
  { from: 43, to: 46, owner: 'satori', stage: '4 面' },
  { from: 47, to: 58, owner: 'satori', stage: '4 面', group: '4 面 · 搭档是紫' },
  { from: 59, to: 70, owner: 'satori', stage: '4 面', group: '4 面 · 搭档是萃香' },
  { from: 71, to: 82, owner: 'satori', stage: '4 面', group: '4 面 · 搭档是文' },
  { from: 83, to: 94, owner: 'satori', stage: '4 面', group: '4 面 · 搭档是爱丽丝' },
  { from: 95, to: 106, owner: 'satori', stage: '4 面', group: '4 面 · 搭档是帕秋莉' },
  { from: 107, to: 118, owner: 'satori', stage: '4 面', group: '4 面 · 搭档是荷取' },
  { from: 119, to: 122, owner: 'rin', stage: '5 面道中' },
  { from: 123, to: 138, owner: 'rin', stage: '5 面' },
  { from: 139, to: 142, owner: 'rin', stage: '6 面道中' },
  { from: 143, to: 162, owner: 'utsuho', stage: '6 面' },
  { from: 163, to: 165, owner: 'sanae', stage: 'Extra 道中' },
  { from: 166, to: 175, owner: 'koishi', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  // ───────── 1 面 琪斯美、山女 ─────────
  '怪奇「釣瓶落としの怪」': {
    zh: '怪奇「钓瓶落之怪」', motif: 'rain',
    meaning: '钓瓶落是躲在树上、像吊桶一样落下来抓人的妖怪。「钓瓶」是井上打水的吊桶。琪斯美唯一的一张符卡，只在 Hard 以上出现。',
  },
  '罠符「キャプチャーウェブ」': {
    zh: '罠符「捕捉之网」', origin: 'Capture Web', motif: 'cage',
    meaning: 'Capture Web，捕猎用的网。「罠」是陷阱。',
  },
  '蜘蛛「石窟の蜘蛛の巣」': {
    zh: '蜘蛛「石窟的蜘蛛巢」', motif: 'cage',
    meaning: '日本古代的地方志《风土记》里，把不服朝廷的土著叫作「土蜘蛛」，说他们住在石窟里。上一张在 Hard 以上的版本。',
  },
  '瘴符「フィルドミアズマ」': {
    zh: '瘴符「弥漫瘴气」', origin: 'Filled Miasma', motif: 'ring',
    meaning: 'Miasma 是瘴气。细菌被发现以前，人们认为瘟疫是腐败的坏空气带来的。Filled Miasma，充满了瘴气。',
  },
  '瘴気「原因不明の熱病」': {
    zh: '瘴气「原因不明的热病」', motif: 'ring',
    meaning: '土蜘蛛传说里，武将源赖光得了一场查不出原因的热病，卧床不起。病根是一只化成僧人、夜里来到枕边的大蜘蛛。上一张在 Hard 以上的版本。',
  },

  // ───────── 2 面 帕露西 ─────────
  '妬符「グリーンアイドモンスター」': {
    zh: '妒符「绿眼怪物」', origin: 'Green-Eyed Monster', motif: 'spiral', hue: '#4fa86a',
    meaning: '英语里嫉妒的别名。莎士比亚在《奥赛罗》里把嫉妒写成一只绿眼的怪物，一边吞食人心，一边嘲弄它。道中 Boss 战的符卡。',
  },
  '嫉妬「緑色の目をした見えない怪物」': {
    zh: '嫉妒「看不见的绿眼怪物」', motif: 'spiral', hue: '#4fa86a',
    meaning: '长着绿眼睛、却看不见的怪物。嫉妒就是这样，看不见，可是一直跟在后面。上一张在 Hard 以上的版本。',
  },
  '花咲爺「華やかなる仁者への嫉妬」': {
    zh: '开花爷爷「对华丽的仁者的嫉妒」', motif: 'burst', hue: '#d9788f',
    meaning: '《开花爷爷》是日本家喻户晓的民间故事。好心的老爷爷养了一条狗，狗刨地的地方挖出了金币。邻居眼红，借走狗却只挖出破烂，一气之下把狗打死了。',
  },
  '花咲爺「シロの灰」': {
    zh: '开花爷爷「小白的灰」', motif: 'burst', hue: '#d9788f',
    meaning: '故事的后半段：狗的坟上长出一棵树，老爷爷把树做成臼，臼里又捣出金币。邻居把臼也烧了。老爷爷把灰撒到枯树上，枯树开满了花。「小白」是那条狗的名字。上一张在 Hard 以上的版本。',
  },
  '舌切雀「謙虚なる富者への片恨」': {
    zh: '剪舌麻雀「对谦虚的富人的怨恨」', motif: 'fan',
    meaning: '《剪舌麻雀》也是民间故事。老爷爷疼爱的麻雀偷吃了浆糊，被老太婆剪掉舌头赶走了。老爷爷去探望，麻雀请他在大小两只藤箱里挑一只带走，他挑了小的，里面全是财宝。',
  },
  '舌切雀「大きな葛籠と小さな葛籠」': {
    zh: '剪舌麻雀「大藤箱与小藤箱」', motif: 'fan',
    meaning: '故事的结尾：贪心的老太婆也去了，抢着要了大箱子，半路打开，里面爬出来的全是妖怪。上一张在 Hard 以上的版本。',
    pattern: '帕露西分成两个，一个撒小弹，一个撒大弹。撒大弹的是假的，打中它会招来一大片还击的弹。',
  },
  '恨符「丑の刻参り」': {
    zh: '恨符「丑时参拜」', motif: 'knives',
    meaning: '日本最有名的诅咒：半夜丑时（凌晨一点到三点）独自去神社，把代表仇人的草人钉在神木上。它的源头就是宇治桥姬的故事。',
  },
  '恨符「丑の刻参り七日目」': {
    zh: '恨符「丑时参拜第七日」', motif: 'knives',
    meaning: '丑时参拜要连续去七个晚上。第七天是满愿的日子，诅咒在这一夜应验。上一张在 Hard 以上的版本。',
  },

  // ───────── 3 面 勇仪 ─────────
  '鬼符「怪力乱神」': {
    zh: '鬼符「怪力乱神」', motif: 'burst',
    meaning: '出自《论语·述而》：「子不语怪力乱神。」孔子不谈怪异、勇力、悖乱、鬼神。勇仪的称号和能力用的都是这四个字。道中 Boss 战的符卡。',
  },
  '怪輪「地獄の苦輪」': {
    zh: '怪轮「地狱的苦轮」', motif: 'ring',
    meaning: '「苦轮」是佛教的说法：生死之苦像车轮一样转个不停，没有尽头。',
  },
  '枷符「咎人の外さぬ枷」': {
    zh: '枷符「罪人摘不掉的枷锁」', motif: 'ring',
    meaning: '套在罪人身上、取不下来的枷。勇仪自己的手脚上就戴着镣铐。上一张在 Hard 以上的版本。',
  },
  '力業「大江山嵐」': {
    zh: '力业「大江山岚」', motif: 'rain',
    meaning: '大江山在京都西北，传说是鬼王酒吞童子和手下盘踞的地方。「力业」是全凭力气的硬功夫，「岚」是暴风。',
  },
  '力業「大江山颪」': {
    zh: '力业「大江山颪」', motif: 'rain',
    meaning: '「颪」是日本造的汉字，读作 oroshi，指从山上刮下来的大风。上一张在 Hard 以上的版本。',
  },
  '四天王奥義「三歩必殺」': {
    zh: '四天王奥义「三步必杀」', motif: 'star',
    meaning: '走出三步，对手必倒。「四天王」指鬼当中最强的四个，勇仪和萃香都在其中。',
  },

  // ───────── 4 面 觉 ─────────
  '想起「テリブルスーヴニール」': {
    zh: '想起「恐怖的回忆」', origin: 'Terrible Souvenir', motif: 'beam', hue: '#c7679a',
    meaning: 'Souvenir 在法语里是「回忆」。Terrible Souvenir，可怕的回忆。觉先用这一招翻出对方心里的弹幕，后面的符卡才有的可用。',
  },
  '想起「恐怖催眠術」': {
    zh: '想起「恐怖催眠术」', motif: 'beam', hue: '#c7679a',
    meaning: '用催眠术把人心底最怕的东西勾出来。上一张在 Hard 以上的版本。',
  },
  // 搭档是紫
  '想起「二重黒死蝶」': {
    zh: '想起「二重黑死蝶」', motif: 'ring', hue: '#7a4fa8',
    meaning: '再现八云紫在《妖妖梦》里的符卡「魍魉『二重黑死蝶』」。两重的黑色死蝶。',
  },
  '想起「飛行虫ネスト」': {
    zh: '想起「飞行虫之巢」', origin: 'Nest', motif: 'beam', hue: '#7a4fa8',
    meaning: '再现紫的招式「飞光虫之巢」。原名里是会发光的飞虫，这里写成了「飞行虫」。',
  },
  '想起「波と粒の境界」': {
    zh: '想起「波与粒的境界」', motif: 'spiral', hue: '#7a4fa8',
    meaning: '再现紫的符卡「境符『波与粒的境界』」。光既是波又是粒子，这是量子力学的波粒二象性。',
    pattern: '米粒弹从中心一股股旋转着甩出来，转速不停变化，弹列像波纹一样荡开。',
  },
  // 搭档是萃香
  '想起「戸隠山投げ」': {
    zh: '想起「户隐山之投」', motif: 'burst', hue: '#d98a2b',
    meaning: '再现伊吹萃香的符卡。户隐山在长野县。神话里天照大神躲进岩洞，大力神把堵洞口的巨石远远扔了出去，落下的地方就成了户隐山。',
  },
  '想起「百万鬼夜行」': {
    zh: '想起「百万鬼夜行」', motif: 'ring', hue: '#d98a2b',
    meaning: '再现萃香的符卡。「百鬼夜行」是成群的妖怪在夜里游行，她把数字翻到了一百万。',
  },
  '想起「濛々迷霧」': {
    zh: '想起「濛濛迷雾」', motif: 'wave', hue: '#d98a2b',
    meaning: '再现萃香的符卡。萃香能把自己的身体散成雾。',
  },
  // 搭档是文
  '想起「風神木の葉隠れ」': {
    zh: '想起「风神木叶隐身术」', motif: 'spiral', hue: '#3a9c5a',
    meaning: '再现射命丸文在《风神录》里的符卡。「木叶隐」是忍术，用纷飞的树叶遮住身形。',
  },
  '想起「天狗のマクロバースト」': {
    zh: '想起「天狗的巨型下击暴流」', origin: 'Macroburst', motif: 'rain', hue: '#3a9c5a',
    meaning: '再现文的符卡。Macroburst 是气象学的词：雷雨云里的气流猛地砸向地面再向四周冲开，范围超过四公里的叫巨型下击暴流。',
  },
  '想起「鳥居つむじ風」': {
    zh: '想起「鸟居旋风」', motif: 'spiral', hue: '#3a9c5a',
    meaning: '再现文的符卡。「つむじ風」是旋风，鸟居是神社门口的牌坊。',
  },
  // 搭档是爱丽丝
  '想起「春の京人形」': {
    zh: '想起「春之京人偶」', motif: 'burst', hue: '#d9788f',
    meaning: '再现爱丽丝在《妖妖梦》里的符卡「雅符『春之京人偶』」。京人偶是京都出产的传统人偶。',
  },
  '想起「ストロードールカミカゼ」': {
    zh: '想起「稻草人偶神风」', origin: 'Straw Doll Kamikaze', motif: 'knives', hue: '#d9788f',
    meaning: '再现爱丽丝的符卡。Straw Doll 是稻草人偶，Kamikaze 是神风，也就是让人偶一个接一个撞上去。',
  },
  '想起「リターンイナニメトネス」': {
    zh: '想起「回归无生命」', origin: 'Return Inanimateness', motif: 'burst', hue: '#d9788f',
    meaning: '再现爱丽丝的符卡「魔操『Return Inanimateness』」。让人偶变回一件死物，也就是把它炸掉。',
  },
  // 搭档是帕秋莉
  '想起「マーキュリポイズン」': {
    zh: '想起「水银之毒」', origin: 'Mercury Poison', motif: 'ring', hue: '#b9c4d6',
    meaning: '再现帕秋莉在《红魔乡》里的符卡「金&水符『水银之毒』」。金加水，得到常温下呈液态的金属：水银。',
  },
  '想起「プリンセスウンディネ」': {
    zh: '想起「水精公主」', origin: 'Princess Undine', motif: 'beam', hue: '#4aa8e0',
    meaning: '再现帕秋莉在《红魔乡》里的符卡「水符『水精公主』」。Undine 是炼金术传说里四大元素精灵中的水精。',
  },
  '想起「賢者の石」': {
    zh: '想起「贤者之石」', motif: 'star', hue: '#d9b26a',
    meaning: '再现帕秋莉在《红魔乡》里的符卡「火水木金土符『贤者之石』」。贤者之石是炼金术追求的终极物质。',
  },
  // 搭档是荷取
  '想起「のびーるアーム」': {
    zh: '想起「延展手臂」', origin: 'Arm', motif: 'knives', hue: '#4aa8e0',
    meaning: '再现荷取在《风神录》里的符卡「河童『延展手臂』」。传说河童的两条胳膊在身体里是连着的，一边伸长，另一边就缩短。',
  },
  '想起「河童のポロロッカ」': {
    zh: '想起「河童之河口浪潮」', origin: 'Pororoca', motif: 'wave', hue: '#4aa8e0',
    meaning: '再现荷取在《风神录》里的符卡「水符『河童之河口浪潮』」。Pororoca 是亚马逊河的涌潮：大潮时海水倒灌进河口，逆流而上。',
  },
  '想起「光り輝く水底のトラウマ」': {
    zh: '想起「粼粼水底之心伤」', origin: 'Trauma', motif: 'rain', hue: '#4aa8e0',
    meaning: '再现荷取在《风神录》里的符卡「漂溺『粼粼水底之心伤』」。闪着光的水底留下的心理创伤，说的是溺水。',
  },

  // ───────── 5 面 阿燐 ─────────
  '猫符「キャッツウォーク」': {
    zh: '猫符「猫步」', origin: "Cat's Walk", motif: 'wave',
    meaning: "Cat's Walk，猫的步子。这时的阿燐还是一只黑猫。道中 Boss 战的符卡。",
  },
  '猫符「怨霊猫乱歩」': {
    zh: '猫符「怨灵猫乱步」', motif: 'wave',
    meaning: '带着怨灵的猫四处乱走。上一张在 Hard 以上的版本。',
  },
  '呪精「ゾンビフェアリー」': {
    zh: '咒精「僵尸妖精」', origin: 'Zombie Fairy', motif: 'ring',
    meaning: 'Zombie Fairy。被她用怨灵附了身的妖精，打倒了还会再爬起来。',
    pattern: '妖精被击落后变成一团灵体追着自机，过一会儿又活过来。',
  },
  '呪精「怨霊憑依妖精」': {
    zh: '咒精「怨灵附身妖精」', motif: 'ring',
    meaning: '被怨灵附身的妖精。上一张在 Hard 以上的版本。',
  },
  '恨霊「スプリーンイーター」': {
    zh: '恨灵「食脾者」', origin: 'Spleen Eater', motif: 'spiral',
    meaning: 'Spleen 是脾脏。古时候的西方人认为脾脏是坏脾气和怨气的来处，所以这个词也指怨恨。Spleen Eater，吃脾脏的，也是吃怨恨的。',
  },
  '屍霊「食人怨霊」': {
    zh: '尸灵「食人怨灵」', motif: 'spiral',
    meaning: '吃人的怨灵。上一张在 Hard 以上的版本。',
  },
  '贖罪「旧地獄の針山」': {
    zh: '赎罪「旧地狱的针山」', motif: 'knives',
    meaning: '针山是佛教地狱里的刑场：一座插满尖针的山，罪人被赶着往上爬。这里是废弃的旧地狱，针山还在。',
  },
  '贖罪「昔時の針と痛がる怨霊」': {
    zh: '赎罪「昔日的针与喊痛的怨灵」', motif: 'knives',
    meaning: '从前的针，和还在喊痛的怨灵。上一张在 Hard 以上的版本。',
  },
  '「死灰復燃」': {
    zh: '「死灰复燃」', motif: 'burst',
    meaning: '汉语成语，出自《史记·韩长孺列传》：「死灰独不复然乎？」烧尽的灰又烧了起来。',
  },
  '「小悪霊復活せし」': {
    zh: '「小恶灵复活了」', motif: 'burst',
    meaning: '小小的恶灵又活过来了。上一张在 Hard 以上的版本。',
  },

  // ───────── 6 面 阿燐、阿空 ─────────
  '妖怪「火焔の車輪」': {
    zh: '妖怪「火焰的车轮」', motif: 'ring',
    meaning: '火车这种妖怪原本是佛教里的「火之车」：一辆烧着的车，来接生前作恶的人下地狱。阿燐在 6 面半路上用的符卡。',
  },
  '核熱「ニュークリアフュージョン」': {
    zh: '核热「核聚变」', origin: 'Nuclear Fusion', motif: 'star',
    meaning: 'Nuclear Fusion，核聚变。轻的原子核撞在一起合成重的，放出巨大的能量。太阳就是这样发光的。',
    pattern: '一颗颗巨大的火球朝自机砸来，周围撒满蓝色的小弹。',
  },
  '核熱「ニュークリアエクスカーション」': {
    zh: '核热「核功率骤增」', origin: 'Nuclear Excursion', motif: 'star',
    meaning: 'Excursion 是核工程的术语，指反应堆的功率突然冲高、脱离控制。Hard 难度的版本。',
  },
  '核熱「核反応制御不能」': {
    zh: '核热「核反应失控」', motif: 'star',
    meaning: '核反应控制不住了。Lunatic 难度的版本。',
  },
  '爆符「プチフレア」': {
    zh: '爆符「小型耀斑」', origin: 'Petit Flare', motif: 'burst',
    meaning: 'Flare 是耀斑，太阳表面的剧烈爆发。Petit 是法语的「小」。Easy 难度的版本。',
  },
  '爆符「メガフレア」': {
    zh: '爆符「百万耀斑」', origin: 'Mega Flare', motif: 'burst',
    meaning: 'Mega 是表示百万倍的单位前缀。Normal 难度的版本。',
  },
  '爆符「ギガフレア」': {
    zh: '爆符「十亿耀斑」', origin: 'Giga Flare', motif: 'burst',
    meaning: 'Giga 是十亿倍。Hard 难度的版本。',
  },
  '爆符「ペタフレア」': {
    zh: '爆符「千兆耀斑」', origin: 'Peta Flare', motif: 'burst',
    meaning: 'Peta 是一千万亿倍，比 Giga 高出两级。Lunatic 难度的版本。',
  },
  '焔星「フィクストスター」': {
    zh: '焰星「恒星」', origin: 'Fixed Star', motif: 'ring',
    meaning: 'Fixed Star，恒星，也就是位置看上去不动的星。',
  },
  '焔星「プラネタリーレボリューション」': {
    zh: '焰星「行星公转」', origin: 'Planetary Revolution', motif: 'ring',
    meaning: 'Planetary Revolution，行星绕着恒星公转。Hard 难度的版本。',
  },
  '焔星「十凶星」': {
    zh: '焰星「十凶星」', motif: 'ring',
    meaning: '十颗不祥的星。中国神话里天上曾同时出现十个太阳，烤焦了大地，太阳里住的正是三足乌。Lunatic 难度的版本。',
  },
  '「地獄極楽メルトダウン」': {
    zh: '「地狱极乐熔毁」', origin: 'Meltdown', motif: 'star',
    meaning: 'Meltdown 是堆芯熔毁：反应堆冷却不了，燃料把自己烧化。地狱也好极乐也好，一起熔掉。',
  },
  '「ヘルズトカマク」': {
    zh: '「地狱的托卡马克」', origin: "Hell's Tokamak", motif: 'star',
    meaning: '托卡马克是苏联科学家发明的核聚变装置：用强磁场把上亿度的等离子体约束在一个甜甜圈形的空腔里。上一张在 Hard 以上的版本。',
  },
  '「地獄の人工太陽」': {
    zh: '「地狱的人工太阳」', motif: 'star',
    meaning: '核聚变装置常被叫作「人造太阳」。阿空在地底造出来的就是一个。',
    pattern: '阿空化成一个巨大的太阳，像引力一样把自机往她那边拉。',
  },
  '「サブタレイニアンサン」': {
    zh: '「地底的太阳」', origin: 'Subterranean Sun', motif: 'star',
    meaning: 'Subterranean Sun，地底的太阳。本作的英文副标题是 Subterranean Animism。上一张在 Hard 以上的版本。',
  },

  // ───────── Extra 早苗、恋 ─────────
  '秘法「九字刺し」': {
    zh: '秘法「九字刺」', motif: 'cage', hue: '#3a9c5a',
    meaning: '九字是「临兵斗者皆阵列在前」九个字的护身咒。念咒的人用手在空中横五道、竖四道划出一张格子，叫「九字切」。',
    pattern: '激光纵横交错，在画面上织成格子。',
  },
  '奇跡「ミラクルフルーツ」': {
    zh: '奇迹「神秘果」', origin: 'Miracle Fruit', motif: 'burst', hue: '#3a9c5a',
    meaning: 'Miracle Fruit 是西非的一种红色小浆果，中文叫神秘果。吃过它再吃酸的东西，尝起来是甜的。',
  },
  '神徳「五穀豊穣ライスシャワー」': {
    zh: '神德「五谷丰登米浴」', origin: 'Rice Shower', motif: 'rain', hue: '#3a9c5a',
    meaning: 'Rice Shower 是西式婚礼上朝新人撒米的习俗，祝他们富足多子。前面加上了神道祈愿常用的「五谷丰登」。',
    pattern: '红色的弹打到画面边缘，从落点散出一片米粒弹。',
  },
  '表象「夢枕にご先祖総立ち」': {
    zh: '表象「先祖托梦」', motif: 'beam',
    meaning: '日语里说死去的人或神佛「站在梦枕边」，就是托梦。这张符卡是历代祖先全体站到了枕边。「表象」是心理学的词，指心里浮现出来的形象。',
  },
  '表象「弾幕パラノイア」': {
    zh: '表象「弹幕偏执症」', origin: 'Paranoia', motif: 'cage',
    meaning: 'Paranoia 是偏执症、被害妄想：总觉得有人要害自己。',
  },
  '本能「イドの解放」': {
    zh: '本能「本我的解放」', origin: 'Id', motif: 'burst',
    meaning: 'Id 是弗洛伊德学说里的「本我」：人心里最原始的那部分，只管欲望，不讲道理。',
    pattern: '心形的弹一批批向外放出去。',
  },
  '抑制「スーパーエゴ」': {
    zh: '抑制「超我」', origin: 'Super-ego', motif: 'ring',
    meaning: 'Super-ego 是弗洛伊德学说里的「超我」：管着本我的那部分，也就是良心和规矩。',
    pattern: '和上一张成对：放出去的心形弹又被收回来。',
  },
  '反応「妖怪ポリグラフ」': {
    zh: '反应「妖怪测谎仪」', origin: 'Polygraph', motif: 'beam',
    meaning: 'Polygraph 是测谎仪，靠记录心跳、出汗这些身体反应来判断人有没有说谎。',
    pattern: '自机一动，激光就跟着转。',
  },
  '無意識「弾幕のロールシャッハ」': {
    zh: '无意识「弹幕的罗夏墨迹」', origin: 'Rorschach', motif: 'fan',
    meaning: '罗夏墨迹测验：给人看左右对称的墨水渍，问他看见了什么，用来探查人的无意识。',
  },
  '復燃「恋の埋火」': {
    zh: '复燃「恋的埋火」', motif: 'spiral',
    meaning: '「埋火」是埋在灰里、还没灭的炭火。压在心底没熄的恋情，又烧了起来。',
  },
  '深層「無意識の遺伝子」': {
    zh: '深层「无意识的基因」', motif: 'spiral',
    meaning: '「深层」指深层心理。荣格认为，无意识里有一层是全人类共有、一代代继承下来的。',
  },
  '「嫌われ者のフィロソフィ」': {
    zh: '「被厌恶者的哲学」', origin: 'Philosophy', motif: 'ring',
    meaning: '被人讨厌的人自有一套活法。觉这个种族天生惹人厌，恋的办法是闭上眼睛。',
  },
  '「サブタレイニアンローズ」': {
    zh: '「地底的蔷薇」', origin: 'Subterranean Rose', motif: 'burst', hue: '#c7679a',
    meaning: 'Subterranean Rose，开在地底的蔷薇。恋的最后一张符卡。',
  },
};

const observation: Record<number,string> = {
  1:'看桶底的长弹。它随桶的位置一轮轮向下发射时，青色圆弹仍聚在上方，随后才散落下来。',
  3:'红色蛛丝从中心向外铺开。盯着一条丝看，丝上的弹粒会一起改向，下一张绿网的偏转方向正好相反。',
  5:'先看外圈散开的弹粒，再看内圈新结的蛛网。两色蛛丝交替换向，网眼也跟着错开。',
  7:'一圈圈弹粒先在山女身边挤成密环，外层先松开，后面的弹列沿着相邻的空隙向外扩散。',
  9:'左右两个小涡和中央的大涡一起蓄弹。外圈解开后，留意从侧面斜穿过中央弹列的两股弹流。',
  11:'绿色圆弹沿着一条弯路逐颗亮起，留在原地。等整条路亮完，旧弹一起消退，帕露西换到另一侧。',
  13:'沿着绿光看它下一步转向哪里。两段绿光交叠时，前面留下的圆弹还在，整片弹幕要到换边时才消退。',
  15:'大玉飞过后，五瓣小花留在它身后。帕露西横移时，新的花枝会和前面的交错，老花逐渐转红。',
  17:'相背飞出的大玉会各留下一路花。注意花枝间向外展开的浅绿色圆弹，它们能穿过留在原地的花瓣。',
  19:'两侧的帕露西轮流换位。一个送出六颗大玉，另一个放出一圈小粒弹。纸鹤跟着小粒弹这边移动。',
  21:'两处分身各占一侧。盯着细小的环纹看，粒弹从大玉之间穿过，两边随后交换位置。',
  23:'先跟着红色细针看到场地边缘。蓝白光点会从这一带反向飞回，下一排针仍在朝外飞。',
  25:'七路细针同时打向四周，蓝白光点陆续从边沿返回。看近处交错的两排光点，它们的来向并不相同。',
};

export const spellcards = buildCards(raw, ranges, notes).map(card => {
  const guide=observation[card.id];
  if(!guide)return card;
  return {...card,preview:`th11-${card.id}` as const,pattern:card.pattern??guide,previewNote:guide};
});
