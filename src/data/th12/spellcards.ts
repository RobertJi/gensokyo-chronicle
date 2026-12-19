import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th12.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th12.json。
// 星莲船的自机有 Bomb 符卡，符名还没有核对到可靠的来源，暂时不收。

const ranges: OwnerRange[] = [
  { from: 1, to: 2, owner: 'nazrin', stage: '1 面道中' },
  { from: 3, to: 10, owner: 'nazrin', stage: '1 面' },
  { from: 11, to: 14, owner: 'kogasa', stage: '2 面道中' },
  { from: 15, to: 26, owner: 'kogasa', stage: '2 面' },
  { from: 27, to: 30, owner: 'ichirin', stage: '3 面道中' },
  { from: 31, to: 42, owner: 'ichirin', stage: '3 面' },
  { from: 43, to: 57, owner: 'murasa', stage: '4 面' },
  { from: 58, to: 61, owner: 'nazrin', stage: '5 面道中' },
  { from: 62, to: 77, owner: 'shou', stage: '5 面' },
  { from: 78, to: 100, owner: 'byakuren', stage: '6 面' },
  { from: 101, to: 103, owner: 'kogasa', stage: 'Extra 道中' },
  { from: 104, to: 113, owner: 'nue', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  // ───────── 1 面 娜兹玲 ─────────
  '棒符「ビジーロッド」': {
    zh: '棒符「忙碌探知棒」', origin: 'Busy Rod', motif: 'cross',
    meaning: 'Rod 是探矿术用的探测棒。Busy Rod，忙个不停的探测棒。道中 Boss 战的符卡，只在 Hard 以上出现。',
  },
  '捜符「レアメタルディテクター」': {
    zh: '搜符「稀有金属探测器」', origin: 'Rare Metal Detector', motif: 'beam',
    meaning: 'Rare Metal Detector，探测稀有金属的仪器。',
  },
  '捜符「ゴールドディテクター」': {
    zh: '搜符「黄金探测器」', origin: 'Gold Detector', motif: 'beam',
    meaning: 'Gold Detector，探金器。上一张在 Hard 以上的版本。',
  },
  '視符「ナズーリンペンデュラム」': {
    zh: '视符「娜兹玲灵摆」', origin: 'Nazrin Pendulum', motif: 'ring',
    meaning: 'Pendulum 是灵摆，一枚吊在绳上的坠子。探矿的人看它往哪边摆，来判断东西在哪里。',
  },
  '視符「高感度ナズーリンペンデュラム」': {
    zh: '视符「高感度娜兹玲灵摆」', motif: 'ring',
    meaning: '灵敏度调高了的灵摆。Hard 难度的版本。',
  },
  '守符「ペンデュラムガード」': {
    zh: '守符「灵摆防御」', origin: 'Pendulum Guard', motif: 'ring',
    meaning: 'Pendulum Guard，用灵摆做的防护。Lunatic 难度的版本。',
  },

  // ───────── 2 面 小伞 ─────────
  '大輪「からかさ後光」': {
    zh: '大轮「唐伞后光」', motif: 'fan',
    meaning: '「后光」是佛像背后的那圈光。撑开的伞从后面看，伞骨向四面散开，正像一圈后光。「大轮」是开得很大的一朵。道中 Boss 战的符卡。',
  },
  '大輪「ハロウフォゴットンワールド」': {
    zh: '大轮「Hello, Forgotten World」', origin: 'Hello Forgotten World', motif: 'fan',
    meaning: '你好，被遗忘的世界。「ハロウ」既可以读成 Hello，也和表示后光的 Halo 相近。小伞是被人忘掉的伞，幻想乡是被人忘掉的东西去的地方。上一张在 Hard 以上的版本。',
  },
  '傘符「パラソルスターシンフォニー」': {
    zh: '伞符「阳伞星交响曲」', origin: 'Parasol Star Symphony', motif: 'star',
    meaning: 'Parasol 是阳伞。Parasol Star 也是太东公司 1991 年一款游戏的名字，主角用一把伞当武器。',
  },
  '傘符「パラソルスターメモリーズ」': {
    zh: '伞符「阳伞星的回忆」', origin: 'Parasol Star Memories', motif: 'star',
    meaning: 'Parasol Star Memories，阳伞星的回忆。上一张在 Hard 以上的版本。',
  },
  '雨符「雨夜の怪談」': {
    zh: '雨符「雨夜怪谈」', motif: 'rain',
    meaning: '下雨的夜里讲的鬼故事。',
  },
  '雨傘「超撥水かさかさお化け」': {
    zh: '雨伞「超防水干爽伞妖」', motif: 'rain',
    meaning: '「かさかさ」是东西干透了的样子，又是两个「伞」字连在一起。防水做得太好、一点也不湿的伞妖怪。上一张在 Hard 以上的版本。',
  },
  '化符「忘れ傘の夜行列車」': {
    zh: '化符「遗忘之伞的夜行列车」', motif: 'beam',
    meaning: '电车是最容易落下雨伞的地方。夜班车上载的全是被忘掉的伞。',
  },
  '化鉄「置き傘特急ナイトカーニバル」': {
    zh: '化铁「备用伞特急夜晚狂欢号」', origin: 'Night Carnival', motif: 'beam',
    meaning: '「置き傘」是平时放在公司或学校、以防下雨的备用伞，常常一放就忘。「化铁」大概是妖怪（お化け）加铁道。上一张在 Hard 以上的版本。',
  },

  // ───────── 3 面 一轮与云山 ─────────
  '鉄拳「問答無用の妖怪拳」': {
    zh: '铁拳「问答无用的妖怪拳」', motif: 'burst',
    meaning: '「问答无用」是多说无益、不容分说。不听解释，先打一拳。道中 Boss 战的符卡。',
    pattern: '云山的巨拳一只接一只朝自机砸过来。',
  },
  '神拳「雲上地獄突き」': {
    zh: '神拳「云上地狱突刺」', motif: 'burst',
    meaning: '「地狱突刺」是职业摔角的招式：并拢指尖戳对手的喉咙。Hard 难度的版本。',
  },
  '神拳「天海地獄突き」': {
    zh: '神拳「天海地狱突刺」', motif: 'burst',
    meaning: '从云上换到了天和海。Lunatic 难度的版本。',
  },
  '拳符「天網サンドバッグ」': {
    zh: '拳符「天网沙袋」', origin: 'Sandbag', motif: 'cage',
    meaning: '「天网」出自《老子》的「天网恢恢，疏而不失」。Sandbag 在日语里指练拳用的沙袋。',
  },
  '連打「雲界クラーケン殴り」': {
    zh: '连打「云界克拉肯殴打」', origin: 'Kraken', motif: 'cage',
    meaning: 'Kraken 是北欧传说里的海怪，大得像一座岛，用无数触手把船拖进海底。云山的拳头多得像它的触手。Hard 难度的版本。',
  },
  '連打「キングクラーケン殴り」': {
    zh: '连打「帝王克拉肯殴打」', origin: 'King Kraken', motif: 'cage',
    meaning: 'King Kraken，海怪之王。Lunatic 难度的版本。',
  },
  '拳打「げんこつスマッシュ」': {
    zh: '拳打「拳骨扣杀」', origin: 'Smash', motif: 'burst',
    meaning: '「げんこつ」是攥紧的拳头，也指大人教训小孩时敲在头上的那一下。Smash 是猛击。',
  },
  '潰滅「天上天下連続フック」': {
    zh: '溃灭「天上天下连续勾拳」', origin: 'Hook', motif: 'burst',
    meaning: '「天上天下」出自释迦牟尼降生时说的「天上天下，唯我独尊」。Hook 是拳击的勾拳。上一张在 Hard 以上的版本。',
  },
  '大喝「時代親父大目玉」': {
    zh: '大喝「守旧老爹的怒目」', motif: 'beam',
    meaning: '「大喝」是禅师点醒弟子时那一声断喝。「時代親父」是脑筋守旧的老爹。「大目玉」字面是大眼珠，日语里「吃大目玉」是挨一顿痛骂。',
    pattern: '云山瞪大眼睛，从眼里射出粗大的激光。',
  },
  '忿怒「天変大目玉焼き」': {
    zh: '忿怒「天变大煎蛋」', motif: 'beam',
    meaning: '「忿怒」是佛教里明王的怒相。「目玉焼き」是单面煎的荷包蛋，这里借了「大目玉」的字面，是用眼睛把人烤焦。Hard 难度的版本。',
  },
  '忿怒「空前絶後大目玉焼き」': {
    zh: '忿怒「空前绝后大煎蛋」', motif: 'beam',
    meaning: '空前绝后的一次。Lunatic 难度的版本。',
  },

  // ───────── 4 面 村纱 ─────────
  '転覆「道連れアンカー」': {
    zh: '倾覆「同路人之锚」', origin: 'Anchor', motif: 'knives',
    meaning: '「道連れ」是拉着别人一起上路，常用在「拉人陪葬」上。把人一起拖下水的锚。',
    pattern: '巨大的船锚朝自机抛来，身后拖着水花一样的弹，再被收回去。',
  },
  '転覆「沈没アンカー」': {
    zh: '倾覆「沉没之锚」', origin: 'Anchor', motif: 'knives',
    meaning: '让船沉没的锚。Hard 难度的版本。',
  },
  '転覆「撃沈アンカー」': {
    zh: '倾覆「击沉之锚」', origin: 'Anchor', motif: 'knives',
    meaning: '把船击沉的锚。Lunatic 难度的版本。',
  },
  '溺符「ディープヴォーテックス」': {
    zh: '溺符「深海漩涡」', origin: 'Deep Vortex', motif: 'spiral',
    meaning: 'Deep Vortex，深处的漩涡。',
  },
  '溺符「シンカブルヴォーテックス」': {
    zh: '溺符「沉底漩涡」', origin: 'Sinkable Vortex', motif: 'spiral',
    meaning: 'Sinkable Vortex，能把船卷沉的漩涡。上一张在 Hard 以上的版本。',
  },
  '湊符「ファントムシップハーバー」': {
    zh: '凑符「幽灵船之港」', origin: 'Phantom Ship Harbor', motif: 'cross',
    meaning: 'Phantom Ship Harbor，幽灵船停靠的港口。「湊」是港的古字。',
  },
  '湊符「幽霊船の港」': {
    zh: '凑符「幽灵船之港」', motif: 'cross',
    meaning: '和上一张意思相同，换成了日语。Hard 难度的版本。',
  },
  '湊符「幽霊船永久停泊」': {
    zh: '凑符「幽灵船永久停泊」', motif: 'cross',
    meaning: '幽灵船再也不走了。Lunatic 难度的版本。',
  },
  '幽霊「シンカーゴースト」': {
    zh: '幽灵「下沉幽灵」', origin: 'Sinker Ghost', motif: 'wave',
    meaning: 'Sinker 是让东西沉下去的人，也是钓鱼用的铅坠。Normal 难度的版本，Easy 没有这张。',
  },
  '幽霊「忍び寄る柄杓」': {
    zh: '幽灵「悄悄靠近的长柄勺」', motif: 'wave',
    meaning: '船幽灵向船上的人讨长柄勺，拿到手就往船里舀水，把船灌沉。所以出海的人会备一把没有底的勺子。上一张在 Hard 以上的版本。',
  },

  // ───────── 5 面 娜兹玲、星 ─────────
  '宝塔「グレイテストトレジャー」': {
    zh: '宝塔「最伟大的宝物」', origin: 'Greatest Treasure', motif: 'beam',
    meaning: 'Greatest Treasure，最了不起的宝物，指毘沙门天的宝塔。娜兹玲把它找了回来，顺手用了一次。',
  },
  '宝塔「レイディアントトレジャー」': {
    zh: '宝塔「光辉宝物」', origin: 'Radiant Treasure', motif: 'beam',
    meaning: 'Radiant Treasure，放着光的宝物。',
  },
  '宝塔「レイディアントトレジャーガン」': {
    zh: '宝塔「光辉宝物枪」', origin: 'Radiant Treasure Gun', motif: 'beam',
    meaning: '把宝塔当枪使。上一张在 Hard 以上的版本。',
  },
  '光符「アブソリュートジャスティス」': {
    zh: '光符「绝对正义」', origin: 'Absolute Justice', motif: 'cross',
    meaning: 'Absolute Justice，绝对的正义。毘沙门天是护法的武神。',
  },
  '光符「正義の威光」': {
    zh: '光符「正义的威光」', motif: 'cross',
    meaning: '正义的威严和光辉。上一张在 Hard 以上的版本。',
  },
  '法力「至宝の独鈷杵」': {
    zh: '法力「至宝的独钴杵」', motif: 'knives',
    meaning: '独钴杵是密教的法器，一根两头尖的金属短杵，原型是古印度的兵器金刚杵，用来破除烦恼。',
  },
  '法灯「隙間無い法の独鈷杵」': {
    zh: '法灯「毫无间隙的法之独钴杵」', motif: 'knives',
    meaning: '「法灯」是把佛法比作照亮黑暗的灯。佛法没有空子可钻。上一张在 Hard 以上的版本。',
  },
  '光符「浄化の魔」': {
    zh: '光符「净化之魔」', motif: 'star',
    meaning: '用光来净化的魔法。',
  },
  '「コンプリートクラリフィケイション」': {
    zh: '「完全净化」', origin: 'Complete Clarification', motif: 'star',
    meaning: 'Clarification 是澄清、提纯。Complete Clarification，彻底净化干净。上一张在 Lunatic 难度的版本。',
  },

  // ───────── 6 面 白莲 ─────────
  '魔法「紫雲のオーメン」': {
    zh: '魔法「紫云之兆」', origin: 'Omen', motif: 'ring',
    meaning: 'Omen 是征兆。佛教说修行有成的人临终时，阿弥陀佛驾着紫色的云前来迎接，所以紫云是吉兆。',
  },
  '吉兆「紫の雲路」': {
    zh: '吉兆「紫色的云路」', motif: 'ring',
    meaning: '紫云铺成的路。Hard 难度的版本。',
  },
  '吉兆「極楽の紫の雲路」': {
    zh: '吉兆「极乐的紫色云路」', motif: 'ring',
    meaning: '通往极乐世界的紫云之路。Lunatic 难度的版本。',
  },
  '魔法「魔界蝶の妖香」': {
    zh: '魔法「魔界蝶的妖香」', motif: 'fan',
    meaning: '魔界的蝴蝶散出的、迷人心神的香气。',
  },
  '魔法「マジックバタフライ」': {
    zh: '魔法「魔法之蝶」', origin: 'Magic Butterfly', motif: 'fan',
    meaning: 'Magic Butterfly，魔法的蝴蝶。上一张在 Hard 以上的版本。',
  },
  '光魔「スターメイルシュトロム」': {
    zh: '光魔「星辰漩涡」', origin: 'Star Maelstrom', motif: 'spiral',
    meaning: 'Maelstrom 是大漩涡，原本是挪威海岸一处涡流的名字。',
  },
  '光魔「魔法銀河系」': {
    zh: '光魔「魔法银河系」', motif: 'spiral',
    meaning: '用魔法造出来的银河。上一张在 Hard 以上的版本。',
  },
  '大魔法「魔神復誦」': {
    zh: '大魔法「魔神复诵」', motif: 'beam',
    meaning: '「复诵」是把听到的话原样再念一遍。跟着魔神把咒文念出来。',
  },
  '「聖尼公のエア巻物」': {
    zh: '「圣尼公的空气卷轴」', origin: 'Air', motif: 'wave',
    meaning: '「尼公」是对尼姑的敬称，《信贵山缘起》里命莲的姐姐就被这样称呼。「エア」是 Air：她的经卷没有纸，经文直接浮在空中。',
  },
  '超人「聖白蓮」': {
    zh: '超人「圣白莲」', motif: 'burst',
    meaning: '用魔法把身体强化到超出常人，然后直接用自己的名字当符名。上一张在 Lunatic 难度的版本。',
    pattern: '白莲在画面里高速冲来冲去，身后留下一路弹。',
  },
  '飛鉢「フライングファンタスティカ」': {
    zh: '飞钵「Flying Fantastica」', origin: 'Flying Fantastica', motif: 'star',
    meaning: '《信贵山缘起》里，命莲让化缘的饭钵自己飞下山去讨布施。有一回富人把钵锁进了粮仓，钵就驮着整座粮仓飞回了山上。白莲的最后一张符卡。',
  },
  '飛鉢「伝説の飛空円盤」': {
    zh: '飞钵「传说中的飞空圆盘」', motif: 'star',
    meaning: '会飞的钵，就是传说里的飞碟。本作的英文副标题缩写正是 UFO。上一张在 Hard 以上的版本。',
  },

  // ───────── Extra 小伞、鵺 ─────────
  '傘符「大粒の涙雨」': {
    zh: '伞符「大颗的泪雨」', motif: 'rain',
    meaning: '「泪雨」是像眼泪一样的雨，也指为伤心事下的雨。',
  },
  '驚雨「ゲリラ台風」': {
    zh: '惊雨「游击台风」', origin: 'Guerrilla', motif: 'rain',
    meaning: '日本把毫无预兆、突然下起来的暴雨叫「游击暴雨」。这里升级成了台风。',
  },
  '後光「からかさ驚きフラッシュ」': {
    zh: '后光「唐伞惊吓闪光」', origin: 'Flash', motif: 'fan',
    meaning: '正篇里那张「唐伞后光」加上了吓人的闪光。',
  },
  '妖雲「平安のダーククラウド」': {
    zh: '妖云「平安时代的黑云」', origin: 'Dark Cloud', motif: 'wave',
    meaning: '《平家物语》里，鵺每夜裹着一团黑云飞来，罩在皇宫的屋顶上。',
  },
  '正体不明「忿怒のレッドＵＦＯ襲来」': {
    zh: '正体不明「愤怒的红色 UFO 来袭」', origin: 'Red UFO', motif: 'ring', hue: '#d9453a',
    meaning: '红色的飞碟。正篇里收集飞碟的系统有红、蓝、绿三种颜色，鵺一种一种放出来。',
  },
  '鵺符「鵺的スネークショー」': {
    zh: '鵺符「鵺的蛇秀」', origin: 'Snake Show', motif: 'wave',
    meaning: '日语里「鵺的」是一个现成的词，形容来路不明、捉摸不透。Snake Show 是耍蛇，鵺的尾巴是一条蛇。',
  },
  '正体不明「哀愁のブルーＵＦＯ襲来」': {
    zh: '正体不明「哀愁的蓝色 UFO 来袭」', origin: 'Blue UFO', motif: 'ring', hue: '#3a7bd9',
    meaning: '蓝色的飞碟。Blue 在英语里也是忧郁的意思。',
  },
  '鵺符「弾幕キメラ」': {
    zh: '鵺符「弹幕奇美拉」', origin: 'Chimera', motif: 'cage',
    meaning: 'Chimera 是希腊神话里的怪物：狮子的头，山羊的身体，蛇的尾巴。鵺也是几种动物拼成的。',
  },
  '正体不明「義心のグリーンＵＦＯ襲来」': {
    zh: '正体不明「义心的绿色 UFO 来袭」', origin: 'Green UFO', motif: 'ring', hue: '#3fa85a',
    meaning: '绿色的飞碟。「义心」是讲道义的心。',
  },
  '鵺符「アンディファインドダークネス」': {
    zh: '鵺符「未定义的黑暗」', origin: 'Undefined Darkness', motif: 'burst',
    meaning: 'Undefined Darkness，说不清是什么的一团黑。本作的英文副标题是 Undefined Fantastic Object。',
  },
  '正体不明「恐怖の虹色ＵＦＯ襲来」': {
    zh: '正体不明「恐怖的彩虹色 UFO 来袭」', origin: 'Rainbow UFO', motif: 'ring',
    meaning: '彩虹色的飞碟。正篇里集齐三种不同颜色，召出来的就是它。',
  },
  '「平安京の悪夢」': {
    zh: '「平安京的噩梦」', motif: 'maze',
    meaning: '平安京是当年的京城，今天的京都。鵺出现的那段日子，天皇每到深夜就被魇住。',
  },
  '恨弓「源三位頼政の弓」': {
    zh: '恨弓「源三位赖政之弓」', motif: 'knives',
    meaning: '射落鵺的武将源赖政晚年升到从三位，世称「源三位」。他那张弓是鵺的仇人。鵺的最后一张符卡。',
  },
};

const observation: Record<string,string> = {
  1: '两束探知棒向上交叉，再向下扫到纸鹤两侧。紫色米弹从画面上沿落下，Lunatic 的两束光靠得更近。',
  3: '先看斜下方的两束光。光线碰到场边后散出青色米弹，横向散开的米弹会慢慢转向下方。',
  5: '金色探测光从两边扫过。上一束光在场边留下的米弹还在下落，下一束光已经射出。',
  7: '三枚水晶一边公转一边收拢。蓝色小弹沿水晶的轨迹展开，红色大玉从中心穿过。',
  9: '五枚水晶向两侧展开，几乎碰到场边。实机片段止于首次展开，后续收拢和发射时机为推算。',
  10: '五枚水晶交替向内外移动。观察蓝色弹列围成的空隙，后段红色大玉的发射间隔会缩短。',
  11: '粉色光点沿旋臂展开，在外圈变成向场外飞散的米弹。Easy 有两条旋臂，Normal 增至三条。',
  13: '观察旋臂的数目和换向时刻。Hard 六路，Lunatic 八路。紫红光点在外围转成蓝绿色和黄色米弹。',
  15: '纸伞绕着小伞旋转，先向外飘，再回到弹幕中央。粉色小玉沿弧线排开，留意从下方折回的伞。',
  17: '伞与粉色弹列交错移动。观察伞周围的浅蓝色回击弹，实机中击破伞的时机会改变它们的位置。',
  19: '蓝色雨滴从光圈边缘落下。光圈缩小时，雨滴聚到正下方，等光圈展开才向两侧分散。',
  21: '雨滴从光圈边缘分成六个方向，斜向的弹会横穿中央。Hard 原片在展开后使用了 Bomb，后续为推算。',
  23: '两列伞交替穿过左右两侧。浅蓝札弹从队列散出，红色楔弹从正面排成放射状。',
  25: '除下落的浅蓝札弹，伞列还会向对面打出水平的深蓝札弹。观察两列交接时红色楔弹留下的空隙。',
  27: '先看左右同时落下的两拳。接下来单拳依次向下冲，前一轮留下的粉色小玉还在向外散开。',
  29: '两拳之间有一段蓄力时间。后续斜拳接连落下，留意拳头和向外飘的小玉之间的空隙。',
  30: '斜拳比 Hard 更紧凑。上一拳的云雾还没散开，下一拳已从上方出现。',
  31: '云山从场边出拳，拳头横穿后，粉色小玉从上沿分批落下。小玉速度不一，后排能追上前排。',
  33: '左右交替的五连拳把场地分成上下两段。出拳结束后，注意上方落下的小玉。',
  34: '七次连续出拳，紧接着是一阵快慢交错的粉色弹雨。换侧时要留意落在后面的小玉。',
  35: '一对拳头从场地两侧向中间合拢，由上到下分成四层。拳头退去后，光点从相碰的位置向外展开。',
  37: '拳头从左右交错横穿，随后四层几乎同时出拳。第二轮左右交换，Lunatic 还会留下两圈粉色光点。',
  39: '四只眼睛各发出一圈细光线，光头和光尾一起向外走。注意光线交叉时，下方还有一对拳头靠近。',
  41: '看光线之间不断变化的缺口。下方两拳靠近时，拳头附近还会向外散出红弹。',
  42: '四束扇形光线在中间多次相交。拳头收拢时红弹向四周散开，朝下的红弹很快就到场底。',
  43: '船锚顺着纸鹤的方向抛出。村纱会在收锚前横移，留在去程和回程上的两排水弹逐渐分开。',
  45: '留意锚身两侧逐渐散开的蓝色弹列。船锚撞到边缘后，附近还有一簇滞留的水弹。',
  46: '双层水弹沿船锚的路径排开，收回时和先前留下的水弹互相交叉。场底还能看到撞击溅起的弹。',
  47: '水滴起初成簇悬在原地，随后一齐向下加速。村纱侧移后，下一轮水滴落下的方向跟着改变。',
  49: '水滴一层层展开，挤在一起的弹列会向同一方向倾斜。越到后段，场上同时停留的水滴越多。',
  51: '多枚船锚同时向四周伸开，水弹从各条锚链旁散开。收锚时要同时看上一轮留下的弹。',
  53: '十枚船锚一齐展开，蓝白水弹分成两层，最外侧的锚又在场边溅起一阵水花。',
  54: '十二枚锚围成一圈，水弹沿锚链留下。看锚尖接近场边时散开的弹，它们会穿过正在收回的船锚。',
  55: '村纱在场地里反复隐现，每次现身都会留下几圈向外加速的紫色米弹。后半段现身间隔缩短。',
  56: '沿着紫色弹环找圆心。上一处的弹还没走远，下一处已经开始向外展开，Lunatic 的换位更快。',
  58: '先看蓝色光束里逐渐显出来的亮点。光束从内侧散开，小玉离开原来的直线，下一轮换成红色。',
  62: '宝塔的光束从中央向两侧分开，又在远处合拢。蓝光散成小玉时，寅丸星开始向左移动。',
  64: '蓝、红两轮光束交替。分开的两道弧光之间留着细线，光束散开后还有一圈从中心射出的针弹。',
  66: '蓝色光柱先在两侧亮起，再向中央合拢。黄楔弹从中间分成上下两排，Normal 还要看白色中玉。',
  68: '一排竖直的蓝色光柱把场地分成窄道。先看脚边的黄楔弹向哪边移动，再看中玉会从哪条道里穿过。',
  70: '绿光围绕中心转动。Easy 只有一条，Normal 还有第二条交错转动的光柱。后段光柱会随发光点移动。',
  72: '两道绿光旋转并逐渐错开中心，交点开始大幅移动。寅丸星还会向两侧发射红色椭圆弹。',
  74: '一排横贯场地的金色光柱从上到下依次亮起，散开的蓝色光弹先排成波浪，再脱离弹列。下一轮从左侧开始。',
  77: '先看场地两侧的光点。光柱转成红、蓝弹列时，上下两行波峰之间的空隙会很快移位。',
};

export const spellcards = buildCards(raw, ranges, notes).map(card => {
  const guide=observation[card.id];
  if(!guide)return card;
  return {...card, preview: `th12-${card.id}` as const, pattern:card.pattern??guide, previewNote:guide};
});
