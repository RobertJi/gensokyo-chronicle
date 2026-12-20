import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th13.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th13.json。
// 道中 Boss 与关底 Boss 的划分对过日文攻略 wiki 的各关页面。
// 120–127 是 Overdrive：只在符卡练习模式里出现的加强版。
// 自机的 Bomb 符卡还没有收录。

const ranges: OwnerRange[] = [
  { from: 1, to: 14, owner: 'yuyuko', stage: '1 面' },
  { from: 15, to: 18, owner: 'kyouko', stage: '2 面道中' },
  { from: 19, to: 30, owner: 'kyouko', stage: '2 面' },
  { from: 31, to: 32, owner: 'kogasa', stage: '3 面道中' },
  { from: 33, to: 44, owner: 'yoshika', stage: '3 面' },
  { from: 45, to: 47, owner: 'seiga', stage: '4 面道中' },
  { from: 48, to: 59, owner: 'seiga', stage: '4 面' },
  { from: 60, to: 62, owner: 'tojiko', stage: '5 面道中' },
  { from: 63, to: 78, owner: 'futo', stage: '5 面' },
  { from: 79, to: 106, owner: 'miko', stage: '6 面' },
  { from: 107, to: 109, owner: 'nue', stage: 'Extra 道中' },
  { from: 110, to: 119, owner: 'mamizou', stage: 'Extra' },
  { from: 120, to: 120, owner: 'yuyuko', stage: 'Overdrive' },
  { from: 121, to: 121, owner: 'kyouko', stage: 'Overdrive' },
  { from: 122, to: 122, owner: 'yoshika', stage: 'Overdrive' },
  { from: 123, to: 123, owner: 'seiga', stage: 'Overdrive' },
  { from: 124, to: 124, owner: 'tojiko', stage: 'Overdrive' },
  { from: 125, to: 125, owner: 'futo', stage: 'Overdrive' },
  { from: 126, to: 126, owner: 'miko', stage: 'Overdrive' },
  { from: 127, to: 127, owner: 'mamizou', stage: 'Overdrive' },
];

const notes: Record<string, CardNote> = {
  // ───────── 1 面 幽幽子 ─────────
  '符牒「死蝶の舞」': {
    zh: '符牒「死蝶之舞」', motif: 'fan', hue: '#d0619c',
    meaning: '「符牒」是暗号、只有自己人才懂的记号。死蝶是幽幽子的蝴蝶，被它碰到的活物会死。Hard 以上的版本名字后面多了「- 樱花 -」。',
  },
  '幽蝶「ゴーストスポット」': {
    zh: '幽蝶「灵异地点」', origin: 'Ghost Spot', motif: 'ring', hue: '#d0619c',
    meaning: 'Ghost Spot，闹鬼的地方。Hard 以上的版本同样加了「- 樱花 -」。',
  },
  '冥符「常夜桜」': {
    zh: '冥符「常夜樱」', motif: 'burst', hue: '#d0619c',
    meaning: '「常夜」是永远不亮的夜。冥界的夜里一直开着的樱花。',
  },
  '桜符「西行桜吹雪」': {
    zh: '樱符「西行樱吹雪」', motif: 'rain', hue: '#d0619c',
    meaning: '「樱吹雪」是樱花像雪一样纷纷落下。西行是平安末年的歌僧，白玉楼那棵妖怪樱「西行妖」的名字就从他来。只在 Hard 以上出现。',
  },

  // ───────── 2 面 响子 ─────────
  '響符「マウンテンエコー」': {
    zh: '响符「山谷回声」', origin: 'Mountain Echo', motif: 'wave',
    meaning: 'Mountain Echo，山里的回声，也就是山彦本身。道中 Boss 战的符卡。',
  },
  '響符「マウンテンエコースクランブル」': {
    zh: '响符「山谷回声乱流」', origin: 'Mountain Echo Scramble', motif: 'wave',
    meaning: 'Scramble 是搅乱。回声撞来撞去，乱成一团。上一张在 Hard 以上的版本。',
  },
  '響符「パワーレゾナンス」': {
    zh: '响符「强力共振」', origin: 'Power Resonance', motif: 'ring',
    meaning: 'Resonance 是共振、共鸣。',
    pattern: '弹碰到画面边缘会弹回来，来回几次之后变成另一种弹。',
  },
  '山彦「ロングレンジエコー」': {
    zh: '山彦「远距离回声」', origin: 'Long Range Echo', motif: 'cage',
    meaning: 'Long Range Echo，从很远的地方传回来的回声。',
    pattern: '弹飞出画面，再从左右和上方反射回来。',
  },
  '山彦「アンプリファイエコー」': {
    zh: '山彦「增幅回声」', origin: 'Amplify Echo', motif: 'cage',
    meaning: 'Amplify 是放大。回声越传越响。上一张在 Hard 以上的版本。',
  },
  '大声「チャージドクライ」': {
    zh: '大声「蓄力呐喊」', origin: 'Charged Cry', motif: 'burst',
    meaning: 'Charged Cry，憋足了气的一声喊。',
  },
  '大声「チャージドヤッホー」': {
    zh: '大声「蓄力呀吼」', origin: 'Charged Yahoo', motif: 'burst',
    meaning: '「ヤッホー」是日本人登山时朝山谷喊的那一声，为的就是听回声。上一张在 Hard 以上的版本。',
  },

  // ───────── 3 面 小伞、芳香 ─────────
  '虹符「アンブレラサイクロン」': {
    zh: '虹符「雨伞气旋」', origin: 'Umbrella Cyclone', motif: 'spiral',
    meaning: 'Umbrella Cyclone，伞转起来的旋风。小伞在道中 Boss 战用的符卡，只在 Hard 以上出现。',
  },
  '回復「ヒールバイデザイア」': {
    zh: '回复「欲望疗伤」', origin: 'Heal by Desire', motif: 'ring',
    meaning: 'Heal by Desire，靠欲望来疗伤。神灵是欲望变的，她把神灵吃下去。',
    pattern: '场上的小灵被打散后变成蓝色的神灵，飘向芳香，她吸进去就回复体力。',
  },
  '毒爪「ポイズンレイズ」': {
    zh: '毒爪「剧毒抹杀」', origin: 'Poison Raze', motif: 'knives',
    meaning: 'Raze 是夷平、抹掉。僵尸的指甲又长又硬，传说带着尸毒。',
  },
  '毒爪「ポイズンマーダー」': {
    zh: '毒爪「剧毒谋杀」', origin: 'Poison Murder', motif: 'knives',
    meaning: 'Poison Murder，毒杀。上一张在 Hard 以上的版本。',
  },
  '欲符「稼欲霊招来」': {
    zh: '欲符「招来求财之灵」', motif: 'beam',
    meaning: '「稼欲」是想赚的欲望。把这种欲望化成的神灵招过来。',
    pattern: '她放出激光，同时召来大量蓝色的神灵，再把它们吸进去回复体力。',
  },
  '欲霊「スコアデザイアイーター」': {
    zh: '欲灵「吞噬得分欲者」', origin: 'Score Desire Eater', motif: 'beam',
    meaning: 'Score Desire Eater，吃掉「想要分数」这种欲望的家伙。蓝色的神灵在游戏里正好是加分用的。上一张在 Hard 以上的版本。',
  },

  // ───────── 4 面 青娥 ─────────
  '邪符「ヤンシャオグイ」': {
    zh: '邪符「养小鬼」', origin: 'Yǎng xiǎo guǐ', motif: 'spiral',
    meaning: '中文「养小鬼」的音译。这是流传在华南和东南亚的邪术：把夭折孩童的魂拘来供养，使唤它替自己办事。道中 Boss 战的符卡，Normal 难度的版本。',
  },
  '邪符「グーフンイエグイ」': {
    zh: '邪符「孤魂野鬼」', origin: 'Gū hún yě guǐ', motif: 'spiral',
    meaning: '中文「孤魂野鬼」的音译：没有后人祭祀、四处游荡的鬼。上一张在 Hard 以上的版本。',
  },
  '入魔「ゾウフォルゥモォ」': {
    zh: '入魔「走火入魔」', origin: 'Zǒu huǒ rù mó', motif: 'burst',
    meaning: '中文「走火入魔」的音译。原本是道家炼气的说法：功夫练岔了，气乱走，人就疯了。',
    pattern: '芳香在下方挡着。把她打倒，青娥会让她当场复活。',
  },
  '降霊「死人タンキー」': {
    zh: '降灵「死人童乩」', origin: 'Tâng-ki', motif: 'beam',
    meaning: '「タンキー」是闽南语「童乩」的音译。童乩是闽台民间信仰里的灵媒，神明附在他身上说话。这里被附身的是个死人。',
  },
  '通霊「トンリン芳香」': {
    zh: '通灵「通灵芳香」', origin: 'Tōng líng', motif: 'beam',
    meaning: '「トンリン」是中文「通灵」的音译，后面是芳香的名字。上一张在 Hard 以上的版本。',
  },
  '道符「タオ胎動」': {
    zh: '道符「道胎动」', origin: 'Tao', motif: 'wave',
    meaning: '「タオ」是「道」的中文读音。道像胎儿一样在腹中动了起来：有什么东西要出生了。',
  },

  // ───────── 5 面 屠自古、布都 ─────────
  '雷矢「ガゴウジサイクロン」': {
    zh: '雷矢「元兴寺气旋」', origin: 'Gagouji Cyclone', motif: 'knives', hue: '#e3c84a',
    meaning: '「ガゴウジ」是元兴寺。奈良的元兴寺钟楼上传说住着吃人的鬼，被一个有雷神之力的少年制服，日本人从此拿「ガゴゼ」吓唬小孩。元兴寺的前身是苏我氏建的飞鸟寺。Normal 和 Hard 难度的版本，Easy 没有这张。',
    pattern: '黄色的箭形弹走着锯齿形的路线飞过来。',
  },
  '雷矢「ガゴウジトルネード」': {
    zh: '雷矢「元兴寺龙卷」', origin: 'Gagouji Tornado', motif: 'knives', hue: '#e3c84a',
    meaning: '从气旋升级成了龙卷风。Lunatic 难度的版本。',
  },
  '天符「雨の磐舟」': {
    zh: '天符「雨之磐舟」', motif: 'rain',
    meaning: '天磐船是日本神话里的石船。物部氏的祖神饶速日命就是乘着它从天上降到人间的。「雨」和「天」在日语里都读 ame。',
    pattern: '布都乘着船在画面两端之间来回，船过之处洒下一片弹。',
  },
  '天符「天の磐舟よ天へ昇れ」': {
    zh: '天符「天之磐舟哟升天吧」', motif: 'rain',
    meaning: '天磐船啊，升回天上去。上一张在 Hard 以上的版本。',
  },
  '投皿「物部の八十平瓮」': {
    zh: '投皿「物部的八十平瓮」', motif: 'ring',
    meaning: '「平瓮」是祭神用的浅陶盘，「八十」是很多。《日本书纪》记载，崇神天皇命物部氏的祖先做了「物部八十平瓮」当祭器。布都的盘子就是这个，她拿来扔。',
  },
  '炎符「廃仏の炎風」': {
    zh: '炎符「废佛的炎风」', motif: 'burst', hue: '#e0552a',
    meaning: '佛教刚传入日本时，物部氏主张排佛。物部守屋带人烧了佛殿和佛塔，把佛像扔进了水里。',
    pattern: '火焰从画面上方落下来。',
  },
  '炎符「桜井寺炎上」': {
    zh: '炎符「樱井寺炎上」', motif: 'burst', hue: '#e0552a',
    meaning: '樱井寺是苏我氏一方最早的佛寺之一，日本最初的几位尼姑住在那里。「炎上」是烧起来。上一张在 Hard 以上的版本。',
  },
  '聖童女「大物忌正餐」': {
    zh: '圣童女「大物忌正餐」', motif: 'spiral',
    meaning: '「大物忌」是伊势神宫里的一种神职，由年幼的女孩担任，每天给神供奉饭食。「正餐」就是那顿饭。',
    pattern: '弹幕排成一架旋转的风车。',
  },

  // ───────── 6 面 神子 ─────────
  '名誉「十二階の色彩」': {
    zh: '名誉「十二阶的色彩」', motif: 'beam',
    meaning: '冠位十二阶是圣德太子在 603 年定下的官阶：官员分十二等，用冠的颜色来区别。',
  },
  '名誉「十二階の冠位」': {
    zh: '名誉「十二阶的冠位」', motif: 'beam',
    meaning: '和上一张说的是同一件事，从颜色换成了官位本身。Hard 以上的版本。',
  },
  '仙符「日出ずる処の道士」': {
    zh: '仙符「日出之处的道士」', motif: 'ring',
    meaning: '607 年，太子派使者给隋炀帝送国书，开头是「日出处天子致书日没处天子」。这里把「天子」换成了「道士」。',
    pattern: '弹排成同心的圆环向外扩散，难度越高层数越多。',
  },
  '仙符「日出ずる処の天子」': {
    zh: '仙符「日出之处的天子」', motif: 'ring',
    meaning: '国书的原话。据说隋炀帝看了很不高兴。上一张在 Hard 以上的版本。',
  },
  '召喚「豪族乱舞」': {
    zh: '召唤「豪族乱舞」', motif: 'cross',
    meaning: '「豪族」是飞鸟时代把持朝政的大氏族，物部氏和苏我氏是其中最大的两家。',
    pattern: '布都和屠自古被叫出来助战，各自放一阵弹再退下。',
  },
  '秘宝「斑鳩寺の天球儀」': {
    zh: '秘宝「斑鸠寺的天球仪」', motif: 'star',
    meaning: '兵库县的斑鸠寺和圣德太子有渊源，寺里藏着一颗表面刻着陆地和海洋的石球，相传是太子的东西。',
  },
  '秘宝「聖徳太子のオーパーツ」': {
    zh: '秘宝「圣德太子的欧帕兹」', origin: 'OOPArts', motif: 'star',
    meaning: 'OOPArts 是「不该出现在那个年代的出土物」。飞鸟时代不该有地球仪，所以斑鸠寺那颗石球常被拿来当例子。Lunatic 难度的版本。',
  },
  '光符「救世観音の光後光」': {
    zh: '光符「救世观音的佛光」', motif: 'burst', hue: '#e8c85a',
    meaning: '救世观音是法隆寺梦殿里供奉的佛像，相传是照着圣德太子的身量造的，千百年来被白布裹着，不许人看。',
    pattern: '各种颜色的弹高速直线射向四面八方，整体慢慢旋转。',
  },
  '光符「グセフラッシュ」': {
    zh: '光符「救世闪光」', origin: 'Guse Flash', motif: 'burst', hue: '#e8c85a',
    meaning: '「グセ」是「救世」的读音。上一张在 Hard 以上的版本。',
  },
  '眼光「十七条のレーザー」': {
    zh: '眼光「十七条的激光」', origin: 'Laser', motif: 'beam',
    meaning: '十七条宪法是太子在 604 年颁布的十七条训诫，写给朝廷的官员。',
    pattern: '绕着她的激光正好是十七道。',
  },
  '神光「逆らう事なきを宗とせよ」': {
    zh: '神光「以无忤为宗」', motif: 'beam',
    meaning: '十七条宪法第一条：「以和为贵，无忤为宗。」不要违逆，这是根本。上一张在 Hard 以上的版本。',
  },
  '「星降る神霊廟」': {
    zh: '「星降的神灵庙」', motif: 'star',
    meaning: '星星落进神灵庙。6 面道中的曲子叫「小小欲望的星空」，漫天的神灵就是那片星。',
    pattern: '光弹从上方落下，靠近自机时停一下，然后转向追过来。',
  },
  '「生まれたての神霊」': {
    zh: '「新生的神灵」', motif: 'star',
    meaning: '刚刚诞生的神灵。上一张在 Hard 以上的版本，也是神子的最后一张符卡。',
  },

  // ───────── Extra 鵺、猯藏 ─────────
  'アンノウン「軌道不明の鬼火」': {
    zh: 'Unknown「轨道不明的鬼火」', origin: 'Unknown', motif: 'wave',
    meaning: '飞行路线弄不清的鬼火。鵺的三张都以「不明」为题。',
  },
  'アンノウン「姿態不明の空魚」': {
    zh: 'Unknown「姿态不明的空鱼」', origin: 'Unknown', motif: 'wave',
    meaning: '「空鱼」是 Skyfish：据说在天上高速飞行、只有摄像机拍得到的棒状生物，后来被证实是飞虫的残影。',
  },
  'アンノウン「原理不明の妖怪玉」': {
    zh: 'Unknown「原理不明的妖怪球」', origin: 'Unknown', motif: 'ring',
    meaning: '不知道凭什么动起来的妖怪球。',
  },
  '壱番勝負「霊長化弾幕変化」': {
    zh: '一番胜负「灵长化弹幕变化」', motif: 'burst',
    meaning: '「一番胜负」是第一场比试。灵长指灵长类，这一场她把弹幕变成人的样子。',
  },
  '弐番勝負「肉食化弾幕変化」': {
    zh: '二番胜负「肉食化弹幕变化」', motif: 'burst',
    meaning: '第二场。肉食指食肉的野兽。',
  },
  '参番勝負「延羽化弾幕変化」': {
    zh: '三番胜负「延羽化弹幕变化」', motif: 'fan',
    meaning: '第三场。「延羽」是展开翅膀，弹幕变成了鸟。',
  },
  '四番勝負「両生化弾幕変化」': {
    zh: '四番胜负「两生化弹幕变化」', motif: 'ring',
    meaning: '第四场。两生指两栖类，也就是青蛙。',
  },
  '伍番勝負「鳥獣戯画」': {
    zh: '五番胜负「鸟兽戏画」', motif: 'maze',
    meaning: '《鸟兽人物戏画》是京都高山寺收藏的绘卷，成于平安末年到镰仓初年，画的是兔子、青蛙和猴子像人一样相扑、射箭、做法事，常被称作日本最早的漫画。',
  },
  '六番勝負「狸の化け学校」': {
    zh: '六番胜负「狸猫的变化学校」', motif: 'cage',
    meaning: '教狸猫怎么变化的学校。',
  },
  '七番勝負「野生の離島」': {
    zh: '七番胜负「野生的离岛」', motif: 'wave',
    meaning: '「离岛」是远离本土的岛，说的是她的老家佐渡。',
  },
  '変化「まぬけ巫女の偽調伏」': {
    zh: '变化「呆巫女的假降伏」', motif: 'cross',
    meaning: '「调伏」是佛教的说法，指降伏妖魔。她变成巫女的样子，学着巫女退治妖怪。这是对上灵梦时的名字；换成别的自机，符名和弹幕会不一样。',
  },
  '「マミゾウ化弾幕十変化」': {
    zh: '「猯藏化弹幕十变化」', motif: 'star',
    meaning: '她的称号就是「化狸 十变化」。',
  },
  '狢符「満月のポンポコリン」': {
    zh: '貉符「满月的嘭嘭咚」', motif: 'ring', hue: '#e8c85a',
    meaning: '「貉」是狸的别名，佐渡就这样叫。日本的童谣里，狸猫在满月的夜里拍着肚皮当鼓打，「ポンポコ」就是那个声音。猯藏的最后一张符卡。',
  },

  // ───────── Overdrive ─────────
  '桜符「桜吹雪地獄」': {
    zh: '樱符「樱吹雪地狱」', motif: 'rain', hue: '#d0619c',
    meaning: '名字接着正篇的「西行樱吹雪」。樱花落得像地狱一样密。',
  },
  '山彦「ヤマビコの本領発揮エコー」': {
    zh: '山彦「山彦大显身手的回声」', motif: 'cage',
    meaning: '「本領発揮」是拿出看家本事。山彦认真起来的回声。',
  },
  '毒爪「死なない殺人鬼」': {
    zh: '毒爪「不死的杀人鬼」', motif: 'knives',
    meaning: '杀不死的杀人者。她本来就是死人。',
  },
  '道符「ＴＡＯ胎動　～道～」': {
    zh: '道符「TAO 胎动 ～道～」', origin: 'Tao', motif: 'wave',
    meaning: '「道胎动」的加强版，把 Tao 写成了大写的拉丁字母，后面又补了一个汉字「道」。',
  },
  '怨霊「入鹿の雷」': {
    zh: '怨灵「入鹿之雷」', motif: 'knives', hue: '#e3c84a',
    meaning: '苏我入鹿是苏我氏最后的掌权者，645 年在宫中被刺杀，苏我本家随之覆灭。后世有他化为怨灵作祟的传说。',
  },
  '聖童女「太陽神の贄」': {
    zh: '圣童女「太阳神的祭品」', motif: 'spiral',
    meaning: '「贄」是献给神的供品。伊势神宫供奉的天照大神是太阳神。',
  },
  '「神霊大宇宙」': {
    zh: '「神灵大宇宙」', motif: 'star',
    meaning: '神灵铺成的宇宙。',
  },
  '「ワイルドカーペット」': {
    zh: '「野性地毯」', origin: 'Wild Carpet', motif: 'maze',
    meaning: 'Wild Carpet，野兽铺成的地毯。',
  },
};

const observation:Record<string,string>={
  1:'蓝环一轮四圈，先拢向幽幽子，再向外散开。下一轮旋向相反。Normal 起红弹会中途瞄准，Hard 和 Lunatic 另有左右两股斜射。',
  5:'先看中心的蓝环转红，成对向两侧散开。随后五圈紫弹从左到右依次出现，相邻两圈反向旋转。紫弹脱离圆环后，前后速度差会把每一点拉成一列。',
  9:'蓝色弹列交替射向上方和两侧。触边后的白米弹会停留片刻，随后加速穿回场内。越到后面，下一扇蓝弹来得越早。',
  13:'每圈十二路，顺时针与逆时针交替。贴近幽幽子处的米弹弯成花瓣，到了下半场逐渐拉直。Lunatic 每两圈之间比 Hard 少约十分之一秒。',
  120:'两股樱吹雪各有节奏。顺时针的一股每次转过固定角度，逆时针的一股出得慢些，起始角也在变。看下半场两股米弹交叉留下的空隙。',
  15:'响子把红色鳞弹射出场外，折返时已经变成杏仁形的长弹。Easy 两扇，Normal 三扇。上方的回声先到，随后要留意两侧。',
  17:'先出场的鳞弹不一定先回来。绕过场外角落的那几列要多走一段，上方和两侧的黄弹会在场内交叉。Hard 四扇，Lunatic 五扇。',
  19:'蓝框从两侧和上下同时收紧。鳞弹在里面反复折返，框消失时沿最后的方向加速飞散。每轮从 Easy 的两排十路增加到 Lunatic 的七排十八路。',
  23:'三扇红鳞弹从响子上方飞走，先后变成小玉、中玉和大玉折返。Easy 每扇二十四路，Normal 三十六路。注意下一轮响子靠近哪一边。',
  25:'每扇七十二路。Hard 前两扇回场时是浅紫色中玉，最后一扇才是大玉。Lunatic 三扇全是大玉，注意上方与两侧交错的弧线。',
  121:'鳞弹绕响子整整一圈，连正下方也有去程弹。等大玉从上面和两侧相遇，再看下方折回的一排。',
  27:'看蓝圈移动的方向。它一边缩小一边带着鳞弹折返，破裂后仍在飞的弹还有机会被下一个圈捕获。Easy 是单发，Normal 是三路扇射。',
  29:'紫色鳞弹在蓝圈内反复折返，圈一破就沿各自的方向飞散。Hard 一轮齐射三十二路。Lunatic 把快慢两圈错开，出弹间隔也减半。',
  31:'小伞一边转伞，一边把快慢三层彩弹排成交错的弧线。Hard 有两臂，Lunatic 增到三臂，最慢一层的速度还不到最外层的一半。先看快弹打开的缺口，再留意落在后面的慢弹。',
  33:'两侧幽灵先发蓝弹，间隔逐渐缩短，随后换成红弹。每次发射都有四支互相垂直的弹列。Hard 和 Lunatic 还要看芳香身边的杏仁弹，起初停在近处，张开后才向外加速。',
  37:'紫色苦无沿弧线依次显形，先缓缓散开，再一齐加速。Easy 从左、右、左依次划过三次，Normal 在更低的位置多划一次。',
  39:'蓝色苦无横切过紫色的弧线。看爪痕两边沿相反方向飞出的弹，Lunatic 还叠了一层起步更慢的苦无。',
  122:'红色的两道爪痕一上一下穿过蓝紫两色。三色苦无张开后，留意下半场短暂出现的菱形空隙。',
  41:'红色苦无在芳香周围一簇一簇张开，先慢下来，再向外加速。青色神灵被吸回时，直光束向场边推进。第二轮比第一轮多一束。',
  43:'红色苦无间隔出场，每一簇比上一簇多两路。光束离开芳香后两两反向弯折，交织成一圈花瓣。第一轮三十二束，第二轮三十四束。',
};

export const spellcards = buildCards(raw, ranges, notes).map(card => {
  const guide=observation[card.id];
  if(!guide)return card;
  return {...card,preview:`th13-${card.id}` as const,pattern:guide,previewNote:guide};
});
