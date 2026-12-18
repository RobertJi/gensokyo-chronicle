import type { CardNote, ExtraCard, OwnerRange } from '../types';
import raw from '../cards/th07.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th07.json。
// 妖妖梦里同一张符卡的各个难度各占一个编号，这里并成一条。

const ranges: OwnerRange[] = [
  { from: 1, to: 2, owner: 'cirno', stage: '1 面道中' },
  { from: 3, to: 10, owner: 'letty', stage: '1 面' },
  { from: 11, to: 14, owner: 'chen', stage: '2 面道中' },
  { from: 15, to: 26, owner: 'chen', stage: '2 面' },
  { from: 27, to: 28, owner: 'alice', stage: '3 面道中' },
  { from: 29, to: 44, owner: 'alice', stage: '3 面' },
  { from: 45, to: 48, owner: 'prismriver', stage: '4 面' },
  { from: 49, to: 52, owner: 'lunasa', stage: '4 面' },
  { from: 53, to: 56, owner: 'merlin', stage: '4 面' },
  { from: 57, to: 60, owner: 'lyrica', stage: '4 面' },
  { from: 61, to: 68, owner: 'prismriver', stage: '4 面' },
  { from: 69, to: 72, owner: 'youmu', stage: '5 面道中' },
  { from: 73, to: 88, owner: 'youmu', stage: '5 面' },
  { from: 89, to: 92, owner: 'youmu', stage: '6 面道中' },
  { from: 93, to: 116, owner: 'yuyuko', stage: '6 面' },
  { from: 117, to: 118, owner: 'chen', stage: 'Extra 道中' },
  { from: 119, to: 128, owner: 'ran', stage: 'Extra' },
  { from: 129, to: 130, owner: 'ran', stage: 'Phantasm 道中' },
  { from: 131, to: 141, owner: 'yukari', stage: 'Phantasm' },
];

const notes: Record<string, CardNote> = {
  // ───────── 1 面 ─────────
  '霜符「フロストコラムス」': {
    zh: '霜符「霜柱」', origin: 'Frost Columns', motif: 'rain',
    meaning: 'Frost Columns，霜柱：冬夜里土壤中的水分结冰，把地表顶起来的一根根细冰柱。',
    preview: 'th07-1',
    pattern: '琪露诺换位后，冰雾仍沿原来的方向向下延伸。蓝白米弹从雾中分批射出，Hard 每圈四路，Lunatic 增至八路。',
  },
  '寒符「リンガリングコールド」': {
    zh: '寒符「延长的冬日」', origin: 'Lingering Cold', motif: 'ring',
    meaning: 'Lingering Cold，久久不散的寒气。说的正是这个到五月还不肯走的冬天。',
    preview: 'th07-3',
    pattern: '青色圆弹瞄准自机排成一列，随后像鸟翼一样向两侧展开。刚避开中间的大玉，还要留意雾里散出的蓝弹。',
  },
  '冬符「フラワーウィザラウェイ」': {
    zh: '冬符「花之凋零」', origin: 'Flower Wither Away', motif: 'burst',
    meaning: 'Flower Wither Away，花枯萎凋谢。冬天一到，花就谢了。',
    preview: 'th07-7',
    pattern: '五道弧光卷成花瓣，光点折回时沿途撒出白色米弹。Normal 还多出两路慢弹，先分开，再折返交叉。',
  },
  '白符「アンデュレイションレイ」': {
    zh: '白符「波状光」', origin: 'Undulation Ray', motif: 'beam',
    meaning: 'Undulation 是波浪般的起伏。起伏波动的光线。冬符在 Hard 难度下的替代。',
    preview: 'th07-9',
    pattern: '一串光点绕蕾蒂向外旋转。蓝色米弹从光点成排飞出，逐渐拉成弧线，后面还跟着细长的光束。',
  },
  '怪符「テーブルターニング」': {
    zh: '怪符「桌灵转」', origin: 'Table-Turning', motif: 'spiral',
    meaning: 'Table-Turning 是十九世纪欧美流行的降灵术：众人围坐，手按桌面，桌子会自己转动或倾斜来「回答」问题。日本的「狐狗狸」就是它传过去以后变成的。',
    preview: 'th07-10',
    pattern: '五个方向同时展开蓝色箭头弹。外圈渐渐拉开，内侧的小花还在旋转。蕾蒂换位后，前后两轮的弹列会交错穿过。',
  },

  // ───────── 2 面 橙 ─────────
  '仙符「鳳凰卵」': {
    zh: '仙符「凤凰卵」', motif: 'ring',
    meaning: '凤凰的蛋。橙的符卡大多取自中国的神仙方术和日本的阴阳道。',
    preview: 'th07-11',
    pattern: '先找半透明的气泡。红色与橙色的鳞弹从气泡边缘散开，减速后各自转向，先前整齐的两圈会渐渐错开。',
  },
  '仙符「鳳凰展翅」': {
    zh: '仙符「凤凰展翅」', motif: 'fan',
    meaning: '凤凰张开翅膀，也是中国武术里常见的招式名。仙符「凤凰卵」在 Hard 以上的替代：蛋孵出来了。',
    preview: 'th07-13',
    pattern: '蓝色鳞弹沿圆周向右转，绿色向左转。先看两圈相遇的位置，再跟着同一列弹看它怎样分层。',
  },
  '式符「飛翔晴明」': {
    zh: '式符「飞翔晴明」', motif: 'star',
    meaning: '晴明指平安时代的阴阳师安倍晴明。他的纹章是五芒星，叫「晴明桔梗」。',
    preview: 'th07-15',
    pattern: '橙飞过五芒星的五个角，每到一角就留下红蓝弹环，外侧还有几排扇形弹。下一趟从另一侧起笔，弹列转向后交叉穿过。',
  },
  '陰陽「道満晴明」': {
    zh: '阴阳「道满晴明」', motif: 'star',
    meaning: '芦屋道满是传说中和安倍晴明斗法的阴阳师。日本海女的护身符上把两人的记号并排画在一起：晴明的五芒星和道满的九字格子，合称「晴明道满」。',
    preview: 'th07-17',
    pattern: '五个星角的青色鳞弹一起折向。蓝色小圆弹随后绕着橙铺开，下一颗星画出时，前一轮的圆弹还在向外飞。',
  },
  '陰陽「晴明大紋」': {
    zh: '阴阳「晴明大纹」', motif: 'star',
    meaning: '晴明的大纹章，也就是一个巨大的五芒星。',
    preview: 'th07-18',
    pattern: '留意五芒星外缘的慢弹。青色鳞弹转向后加速很慢，下一轮粉色弹列会从前一轮的间隙中穿过。',
  },
  '天符「天仙鳴動」': {
    zh: '天符「天仙鸣动」', motif: 'burst',
    meaning: '天仙是道教里品级最高的仙人。「鸣动」是轰隆作响、大地震颤。',
    preview: 'th07-19',
    pattern: '橙斜穿画面时留下红色扇形弹，横穿和折返时沿途撒下弹环。红弹同时变白，从各自的位置加速下落。',
  },
  '翔符「飛翔韋駄天」': {
    zh: '翔符「飞翔韦驮天」', motif: 'knives',
    meaning: '韦驮天是佛教的护法神，以跑得快著称。日语里形容人飞奔就说「韦驮天跑」。',
    preview: 'th07-21',
    pattern: '蓝、红两串小环分别沿两条对角线铺开。黄环从左侧竖直落下，再横向铺到中央，最后一圈橙色鳞弹旋开。',
  },
  '童符「護法天童乱舞」': {
    zh: '童符「护法天童乱舞」', motif: 'burst',
    meaning: '护法童子是侍奉高僧和修行者的童子模样的神灵，替主人驱邪办事。和式神是同一类存在。',
    preview: 'th07-22',
    pattern: '蓝色弹环沿斜线迅速张开，红色弹列迎面穿过。留意右侧落下的黄色弹列，以及最后从中间旋开的橙色鳞弹。',
  },
  '仙符「屍解永遠」': {
    zh: '仙符「尸解永远」', motif: 'ring',
    meaning: '尸解是道教的一种成仙方式：假装死去，留下一具躯壳或一件替身物，本人已经成仙离开。这样成的仙叫「尸解仙」。',
    preview: 'th07-23',
    pattern: '同一圈鳞弹的两端最快，腰部最慢，展开时像两片花瓣。橙换位后，红蓝两种朝向的花瓣会彼此叠在一起。',
  },
  '鬼符「鬼門金神」': {
    zh: '鬼符「鬼门金神」', motif: 'cross',
    meaning: '鬼门是东北方，阴阳道认为鬼从这个方位出入。金神是阴阳道里最凶的方位神，冒犯了他所在的方位会祸及全家。',
    preview: 'th07-25',
    pattern: '橙悬在原地，每次发射时改变双瓣的朝向。盯住最先伸出的两端，下一层慢弹会从它们之间展开。',
  },
  '方符「奇門遁甲」': {
    zh: '方符「奇门遁甲」', motif: 'maze',
    meaning: '奇门遁甲是中国古代的术数，按时间和方位推算吉凶，传说可以用来排兵布阵、隐身遁形。',
    preview: 'th07-26',
    pattern: '青色慢弹沿不同方向叠成花瓣，蓝绿快弹会先穿到外侧。橙移开后，上一轮的花心还留在原地。',
  },

  // ───────── 3 面 爱丽丝 ─────────
  '操符「乙女文楽」': {
    zh: '操符「少女文乐」', motif: 'fan',
    meaning: '文乐是日本的人偶戏，通常由三个人合力操纵一个人偶。「乙女文乐」是其中由女性一人操纵一个人偶的流派。',
    pattern: '道中 Boss 战的符卡，只在 Hard 以上出现。',
  },
  '蒼符「博愛の仏蘭西人形」': {
    zh: '苍符「博爱的法兰西人偶」', motif: 'ring', hue: '#4a78c9',
    meaning: '法兰西人偶。「博爱」出自法国的国训「自由、平等、博爱」。爱丽丝的人偶符卡各用一种颜色和一个地名。',
  },
  '蒼符「博愛のオルレアン人形」': {
    zh: '苍符「博爱的奥尔良人偶」', motif: 'ring', hue: '#4a78c9',
    meaning: '奥尔良是法国城市，圣女贞德因解了奥尔良之围而被称作「奥尔良的少女」。法兰西人偶在 Lunatic 下的替代。',
  },
  '紅符「紅毛の和蘭人形」': {
    zh: '红符「红发的荷兰人偶」', motif: 'spiral', hue: '#d2453d',
    meaning: '「和兰」是荷兰的旧写法。江户时代的日本人管荷兰人叫「红毛人」。',
  },
  '白符「白亜の露西亜人形」': {
    zh: '白符「白垩的俄罗斯人偶」', motif: 'burst', hue: '#9aa7b8',
    meaning: '「露西亚」是俄罗斯的旧写法。白垩是白色的石灰岩，这里取它的白，配雪国。红符在 Hard 以上的替代。',
  },
  '闇符「霧の倫敦人形」': {
    zh: '暗符「雾之伦敦人偶」', motif: 'wave', hue: '#5a5a72',
    meaning: '雾都伦敦的人偶。',
  },
  '廻符「輪廻の西蔵人形」': {
    zh: '回符「轮回的西藏人偶」', motif: 'spiral', hue: '#c98a2b',
    meaning: '西藏的人偶。藏传佛教讲轮回转世，所以配「轮回」。暗符在 Hard 下的替代。',
  },
  '雅符「春の京人形」': {
    zh: '雅符「春之京人偶」', motif: 'burst', hue: '#d9788f',
    meaning: '京人偶是京都出产的传统人偶。京都是风雅之地，所以叫「雅符」。暗符在 Lunatic 下的替代。',
  },
  '咒詛「魔彩光の上海人形」': {
    zh: '咒诅「魔彩光的上海人偶」', motif: 'beam', hue: '#cf3f7a',
    meaning: '上海人偶是爱丽丝最常带在身边的人偶。「上海」也是制作组「上海爱丽丝幻乐团」名字的一部分。',
    pattern: '人偶放出多道彩色的激光。',
  },
  '咒詛「首吊り蓬莱人形」': {
    zh: '咒诅「上吊的蓬莱人偶」', motif: 'beam', hue: '#cf3f7a',
    meaning: '蓬莱是传说中东海上的仙山。蓬莱人偶是爱丽丝的另一个代表人偶，《蓬莱人形》也是 ZUN 一张音乐专辑的名字。上海人偶在 Lunatic 下的替代。',
  },

  // ───────── 4 面 三姐妹 ─────────
  '騒符「ファントムディニング」': {
    zh: '骚符「幽灵絮语」', origin: 'Phantom Dinning', motif: 'burst',
    meaning: 'Din 是嘈杂的喧闹声。幽灵们的吵闹。三姐妹开场的合奏。',
  },
  '騒符「ライブポルターガイスト」': {
    zh: '骚符「活着的骚灵」', origin: 'Live Poltergeist', motif: 'burst',
    meaning: 'Poltergeist 是德语，意思是「吵闹的灵」，也就是骚灵。Live 可以读作「活的」，也可以读作「现场演出」。开场合奏在 Hard 以上的替代。',
  },
  '弦奏「グァルネリ・デル・ジェス」': {
    zh: '弦奏「耶稣的瓜奈里」', origin: 'Guarneri del Gesù', motif: 'wave',
    meaning: '十八世纪意大利制琴师朱塞佩·瓜奈里的外号。他做的小提琴和斯特拉迪瓦里琴齐名，帕格尼尼的爱琴就是其中一把。露娜萨的独奏。',
  },
  '神弦「ストラディヴァリウス」': {
    zh: '神弦「斯特拉迪瓦里」', origin: 'Stradivarius', motif: 'wave',
    meaning: '斯特拉迪瓦里琴，史上最有名的小提琴。露娜萨独奏在 Hard 下的替代。',
  },
  '偽弦「スードストラディヴァリウス」': {
    zh: '伪弦「伪斯特拉迪瓦里」', origin: 'Pseudo Stradivarius', motif: 'wave',
    meaning: 'Pseudo 是「伪」。冒牌的斯特拉迪瓦里琴，世上流传的赝品确实多得数不清。露娜萨独奏在 Lunatic 下的替代。',
  },
  '管霊「ヒノファンタズム」': {
    zh: '管灵「日野幻想」', origin: 'Hino Phantasm', motif: 'spiral',
    meaning: '一般认为 Hino 指日本爵士小号手日野皓正。梅露兰的独奏。',
  },
  '冥管「ゴーストクリフォード」': {
    zh: '冥管「灵之克里福德」', origin: 'Ghost Clifford', motif: 'spiral',
    meaning: '一般认为 Clifford 指美国爵士小号手克利福德·布朗，他二十五岁时死于车祸。梅露兰独奏在 Hard 下的替代。',
  },
  '管霊「ゴーストクリフォード -Lunatic-」': {
    zh: '管灵「灵之克里福德 -Lunatic-」', origin: 'Ghost Clifford', motif: 'spiral',
    meaning: '冥管「灵之克里福德」的 Lunatic 版本，前缀从「冥管」换成了「管灵」。',
  },
  '冥鍵「ファツィオーリ冥奏」': {
    zh: '冥键「法奇奥里冥奏」', origin: 'Fazioli', motif: 'rain',
    meaning: 'Fazioli（法奇奥里）是意大利的钢琴品牌，1981 年创立，以手工打造的顶级三角钢琴闻名。莉莉卡的独奏。',
  },
  '鍵霊「ベーゼンドルファー神奏」': {
    zh: '键灵「贝森朵夫神奏」', origin: 'Bösendorfer', motif: 'rain',
    meaning: 'Bösendorfer（贝森朵夫）是维也纳的老牌钢琴厂，1828 年创立。莉莉卡独奏在 Hard 以上的替代：「冥奏」升格成了「神奏」。',
  },
  '合葬「プリズムコンチェルト」': {
    zh: '合葬「棱镜协奏曲」', origin: 'Prism Concerto', motif: 'star',
    meaning: 'Prism 取自三姐妹的姓 Prismriver，Concerto 是协奏曲。「合葬」是把「合奏」的「奏」换成了同音的「葬」。',
  },
  '騒葬「スティジャンリバーサイド」': {
    zh: '骚葬「冥河边缘」', origin: 'Stygian Riverside', motif: 'star',
    meaning: 'Stygian 是「冥河的」。Styx 是希腊神话里隔开阴阳两界的河。合葬在 Hard 以上的替代。',
  },
  '大合葬「霊車コンチェルトグロッソ」': {
    zh: '大合葬「灵车大协奏曲」', origin: 'Concerto Grosso', motif: 'ring',
    meaning: 'Concerto Grosso（大协奏曲）是巴洛克时期的体裁：一小组独奏乐器和整个乐队你来我往。三个人的乐团正好是那一小组。前面加了「灵车」。',
    pattern: '三姐妹的最后一张符卡。三人围成一圈旋转，同时向内外放弹。',
  },
  '大合葬「霊車コンチェルトグロッソ改」': {
    zh: '大合葬「灵车大协奏曲改」', origin: 'Concerto Grosso', motif: 'ring',
    meaning: '大协奏曲的 Hard 版本，名字后面加了一个「改」。',
  },
  '大合葬「霊車コンチェルトグロッソ怪」': {
    zh: '大合葬「灵车大协奏曲怪」', origin: 'Concerto Grosso', motif: 'ring',
    meaning: '大协奏曲的 Lunatic 版本。日语里「怪」和「改」同音，都念 kai。',
  },

  // ───────── 5 面 妖梦 ─────────
  '幽鬼剣「妖童餓鬼の断食」': {
    zh: '幽鬼剑「妖童饿鬼的断食」', motif: 'knives',
    meaning: '妖梦的符卡按佛教的六道排列，这是第一道：饿鬼道。堕入饿鬼道的人永远吃不到东西，食物到嘴边就化成火。对饿鬼来说，「断食」是再残酷不过的玩笑。',
  },
  '餓鬼剣「餓鬼道草紙」': {
    zh: '饿鬼剑「饿鬼道草纸」', motif: 'knives',
    meaning: '《饿鬼草纸》是平安时代末期的绘卷，画的是饿鬼道里的种种惨状，现在是日本的国宝。',
  },
  '餓王剣「餓鬼十王の報い」': {
    zh: '饿王剑「饿鬼十王的报应」', motif: 'knives',
    meaning: '十王是冥府里审判亡者的十位王，阎罗王是其中之一。人死后要依次过十王的堂，按生前的罪业受报。',
  },
  '獄界剣「二百由旬の一閃」': {
    zh: '狱界剑「二百由旬之一闪」', motif: 'cross',
    meaning: '第二道：地狱道。由旬是古印度的长度单位，约合一头牛走一天的路程。二百由旬是白玉楼庭院的大小。一刀横贯整个庭院。',
    pattern: '画面上先布满缓慢的大弹，妖梦一闪而过，被刀斩到的大弹全部裂成小弹散开。',
  },
  '獄炎剣「業風閃影陣」': {
    zh: '狱炎剑「业风闪影阵」', motif: 'cross',
    meaning: '业风是地狱里随罪人的恶业刮起的狂风。',
  },
  '獄神剣「業風神閃斬」': {
    zh: '狱神剑「业风神闪斩」', motif: 'cross',
    meaning: '业风闪影阵的 Lunatic 版本，「狱炎」升格成了「狱神」。',
  },
  '畜趣剣「無為無策の冥罰」': {
    zh: '畜趣剑「无为无策之冥罚」', motif: 'burst',
    meaning: '第三道：畜生道。「趣」和「道」同义，畜趣就是畜生道。「无为无策」是束手无策，「冥罚」是神佛在暗中降下的惩罚。',
  },
  '修羅剣「現世妄執」': {
    zh: '修罗剑「现世妄执」', motif: 'burst',
    meaning: '第四道：修罗道，好斗者的归宿。「妄执」是放不下的执念。对尘世的执着。',
  },
  '人界剣「悟入幻想」': {
    zh: '人界剑「悟入幻想」', motif: 'wave',
    meaning: '第五道：人间道。「悟入」是佛教用语，悟得真理而进入其中。在这里，悟到的是幻想。',
  },
  '人世剣「大悟顕晦」': {
    zh: '人世剑「大悟显晦」', motif: 'wave',
    meaning: '「大悟」是彻底的觉悟。「显晦」是显露与隐没、明与暗。',
  },
  '人神剣「俗諦常住」': {
    zh: '人神剑「俗谛常住」', motif: 'wave',
    meaning: '佛教把真理分成两层：超越言语的「真谛」和世俗层面的「俗谛」。「常住」是永恒不变。',
  },
  '天上剣「天人の五衰」': {
    zh: '天上剑「天人之五衰」', motif: 'rain',
    meaning: '第六道：天道。天人寿命极长，但终究会死，临终前会出现五种衰相：衣服变脏，头上的花冠枯萎，腋下出汗，身体发臭，坐不安席。',
  },
  '天界剣「七魄忌諱」': {
    zh: '天界剑「七魄忌讳」', motif: 'rain',
    meaning: '七魄是道教说的附在人身上的七种阴气之灵。',
  },
  '天神剣「三魂七魄」': {
    zh: '天神剑「三魂七魄」', motif: 'rain',
    meaning: '道教认为人有三魂七魄，魂主精神，魄主形体。妖梦姓「魂魄」。',
  },
  '六道剣「一念無量劫」': {
    zh: '六道剑「一念无量劫」', motif: 'cage',
    meaning: '六道走完，是总括的六道剑。「一念」是一瞬间的念头，「无量劫」是长得无法计量的时间。一瞬之中包含着无尽的时间。',
    pattern: '6 面道中的符卡。妖梦在自机周围连斩数刀，刀痕交织成网，随后刀痕化作弹幕散开。',
  },

  // ───────── 6 面 幽幽子 ─────────
  '亡郷「亡我郷」': {
    zh: '亡乡「亡我乡」', motif: 'beam',
    meaning: '「亡我」是失去自我。四个难度各有副题：彷徨的魂、宿罪、无路之路、自尽。连起来，是一个人走向死亡的经过。',
  },
  '亡舞「生者必滅の理」': {
    zh: '亡舞「生者必灭之理」', motif: 'spiral',
    meaning: '「生者必灭，会者定离」是佛教的话：活着的必定会死，相聚的必定分离。四个难度的副题是眩惑、死蝶、毒蛾、魔境。',
  },
  '華霊「ゴーストバタフライ」': {
    zh: '华灵「幽灵蝶」', origin: 'Ghost Butterfly', motif: 'ring',
    meaning: 'Ghost Butterfly，幽灵蝴蝶。在日本，蝴蝶自古被看作亡魂的化身。这一组符卡每个难度的名字都不一样。',
  },
  '華霊「スワローテイルバタフライ」': {
    zh: '华灵「凤蝶」', origin: 'Swallowtail Butterfly', motif: 'ring',
    meaning: 'Swallowtail Butterfly 是凤蝶，后翅拖着燕尾一样的突起。Normal 难度的版本。',
  },
  '華霊「ディープルーティドバタフライ」': {
    zh: '华灵「深固难徙之蝶」', origin: 'Deep-Rooted Butterfly', motif: 'ring',
    meaning: 'Deep-rooted 是根扎得很深、难以拔除。Hard 难度的版本。',
  },
  '華霊「バタフライディルージョン」': {
    zh: '华灵「蝶幻」', origin: 'Butterfly Delusion', motif: 'ring',
    meaning: 'Delusion 是妄想、错觉。Lunatic 难度的版本。',
  },
  '幽曲「リポジトリ・オブ・ヒロカワ」': {
    zh: '幽曲「埋骨于弘川」', origin: 'Repository of Hirokawa', motif: 'spiral',
    meaning: 'Hirokawa 是大阪的弘川寺，歌僧西行在这里圆寂，墓也在这里。Repository 是安放之处。四个难度的副题是伪灵、亡灵、幻灵、神灵。',
  },
  '桜符「完全なる墨染の桜」': {
    zh: '樱符「完全墨染的樱花」', motif: 'fan',
    meaning: '墨染樱出自京都的传说：平安时代有人悼念亡友，对着樱树咏歌，愿它今年开成丧服的墨色，樱花果真开成了淡墨色。这里指西行妖。四个难度的副题是封印、亡我、春眠、开花。',
    pattern: '幽幽子身后的巨扇完全展开，花瓣一样的弹铺满整个画面。',
  },
  '「反魂蝶」': {
    zh: '「反魂蝶」', motif: 'wave',
    meaning: '「反魂」是把死者的魂唤回来。传说西行曾在高野山用反魂之术，拿人骨造出过一个人。四个难度的副题是一分咲、三分咲、五分咲、八分咲，说的是樱花开到几成。最多只到八分，西行妖终究没有满开。',
    pattern: '本作正篇的最后一张符卡。幽幽子化作剪影，打不到，只能撑到时间结束。蝴蝶弹和激光一波波从西行妖下涌出，背景音乐换成《Border of Life》。',
  },

  // ───────── Extra ─────────
  '鬼符「青鬼赤鬼」': {
    zh: '鬼符「青鬼赤鬼」', motif: 'cross',
    meaning: '青鬼和赤鬼是日本民间故事里最常见的一对鬼。',
    pattern: '橙作为道中 Boss 的符卡。画面两侧出现一蓝一红两个光球，各自放出同色的弹幕。',
  },
  '鬼神「飛翔毘沙門天」': {
    zh: '鬼神「飞翔毘沙门天」', motif: 'star',
    meaning: '毘沙门天是佛教四天王里守护北方的多闻天，在日本被当作武神供奉。',
  },
  '式神「仙狐思念」': {
    zh: '式神「仙狐思念」', motif: 'burst',
    meaning: '仙狐是修炼成仙的狐。蓝本人就是九尾的妖狐。',
  },
  '式神「十二神将の宴」': {
    zh: '式神「十二神将之宴」', motif: 'ring',
    meaning: '十二神将是安倍晴明役使的十二个式神，又叫十二天将。',
    pattern: '十二个魔法阵围成一圈，各自放出弹幕。',
  },
  '式輝「狐狸妖怪レーザー」': {
    zh: '式辉「狐狸妖怪激光」', motif: 'beam',
    meaning: '狐和狸在日本都是出名的会变化、会骗人的动物。名字很直白：狐狸妖怪放的激光。',
  },
  '式輝「四面楚歌チャーミング」': {
    zh: '式辉「迷人的四面楚歌」', origin: 'Charming', motif: 'cage',
    meaning: '四面楚歌出自楚汉相争，项羽被围垓下，四面传来楚地的歌声。后面接了一个英语的 Charming（迷人）。',
  },
  '式輝「プリンセス天狐 -Illusion-」': {
    zh: '式辉「天狐公主 -Illusion-」', origin: 'Princess', motif: 'spiral',
    meaning: '天狐是活过千年的狐，狐里位阶最高的一种。名字整体借用了日本一位女魔术师的艺名「Princess 天功」，所以带着副题 Illusion（幻术）。',
  },
  '式弾「アルティメットブディスト」': {
    zh: '式弹「终极佛教徒」', origin: 'Ultimate Buddhist', motif: 'cross',
    meaning: 'Ultimate Buddhist，终极的佛教徒。',
    pattern: '激光组成一个巨大的「卍」字，绕着蓝旋转。',
  },
  '式弾「ユーニラタルコンタクト」': {
    zh: '式弹「单方面接触」', origin: 'Unilateral Contact', motif: 'burst',
    meaning: 'Unilateral Contact，单方面的接触。',
  },
  '式神「橙」': {
    zh: '式神「橙」', motif: 'spiral',
    meaning: '蓝把自己的式神橙叫了出来。符卡的名字就是式神的名字。',
    pattern: '橙绕着蓝高速旋转，一边转一边撒弹。',
  },
  '「狐狗狸さんの契約」': {
    zh: '「狐狗狸的契约」', motif: 'ring',
    meaning: '狐狗狸是日本的降灵游戏，和碟仙是一类：几个人用手指按住硬币，请来的灵会让硬币在纸上移动作答。它是十九世纪从西方的「桌灵转」传来变成的，1 面蕾蒂的怪符用的就是这个典故。',
  },
  '幻神「飯綱権現降臨」': {
    zh: '幻神「饭纲权现降临」', motif: 'burst',
    meaning: '饭纲权现是日本长野县饭纲山的神，形象是骑着白狐的乌鸦天狗。使役狐灵的法术「饭纲法」也因他得名。',
    pattern: '蓝的最后一张符卡，弹幕分成几个阶段，一段比一段密。',
  },

  // ───────── Phantasm ─────────
  '式神「前鬼後鬼の守護」': {
    zh: '式神「前鬼后鬼的守护」', motif: 'cross',
    meaning: '前鬼和后鬼是修验道的开祖役小角收服的一对夫妻鬼，一前一后护卫着他。',
    pattern: '蓝作为道中 Boss 的符卡。',
  },
  '式神「憑依荼吉尼天」': {
    zh: '式神「凭依荼吉尼天」', motif: 'spiral',
    meaning: '荼吉尼天源自印度的空行母，传到日本后变成骑白狐的女神，和稻荷神合在了一起。让这位狐之神附在自己身上。',
  },
  '結界「夢と現の呪」': {
    zh: '结界「梦与现实的诅咒」', motif: 'burst',
    meaning: '梦与现实。紫的符卡几乎都以一对相反的概念命名，她操纵的是两者之间的那条界线。',
  },
  '結界「動と静の均衡」': {
    zh: '结界「动与静的均衡」', motif: 'ring',
    meaning: '动与静。',
  },
  '結界「光と闇の網目」': {
    zh: '结界「光与暗的网目」', motif: 'cage',
    meaning: '光与暗织成的网眼。',
    pattern: '激光纵横交错，把画面切成一格一格。',
  },
  '罔両「ストレートとカーブの夢郷」': {
    zh: '罔两「直线与曲线的梦乡」', origin: 'Straight & Curve', motif: 'wave',
    meaning: '罔两是影子外缘那一圈淡淡的虚影，《庄子》里有「罔两问景」的寓言。直线与曲线。',
    pattern: '直着飞的弹和拐弯的弹混在一起。',
  },
  '罔両「八雲紫の神隠し」': {
    zh: '罔两「八云紫的神隐」', motif: 'burst',
    meaning: '神隐是指人突然失踪，旧时认为是被神怪带走了。幻想乡里的神隐，多半是紫干的。',
    pattern: '紫从画面上消失，过一会儿在别处出现，放出弹幕后再次消失。',
  },
  '罔両「禅寺に棲む妖蝶」': {
    zh: '罔两「栖息于禅寺的妖蝶」', motif: 'spiral',
    meaning: '住在禅寺里的妖蝶。',
  },
  '魍魎「二重黒死蝶」': {
    zh: '魍魉「二重黑死蝶」', motif: 'ring',
    meaning: '魍魉是山川木石间精怪的总称，和「罔两」同音。两重的黑色死蝶。',
  },
  '式神「八雲藍」': {
    zh: '式神「八云蓝」', motif: 'spiral',
    meaning: '和蓝的式神「橙」一样，紫把自己的式神蓝叫了出来。',
    pattern: '蓝绕着紫高速旋转，一边转一边撒弹。',
  },
  '「人間と妖怪の境界」': {
    zh: '「人类与妖怪的境界」', motif: 'cage',
    meaning: '人与妖怪的分界。幻想乡得以存在，靠的就是这条界线。',
  },
  '結界「生と死の境界」': {
    zh: '结界「生与死的境界」', motif: 'spiral',
    meaning: '生与死的分界，也是这一作故事的主题：冥界和现世之间那道被打开的结界。',
    pattern: '密集的弹幕旋臂一圈圈向外旋，是紫最有名的一张符卡。',
  },
  '紫奥義「弾幕結界」': {
    zh: '紫奥义「弹幕结界」', motif: 'maze',
    meaning: '用弹幕本身筑成的结界。「紫奥义」是以自己的名字冠名的终极招式。',
    pattern: '打不掉，只能撑到时间结束。弹幕在自机周围排成一层层圆环，停顿片刻后向内收拢，要从环与环的缺口里钻出去。',
  },
};

const bomb = (
  no: string, owner: string, ja: string, zh: string, stage: string, motif: CardNote['motif'], meaning: string, origin?: string,
): ExtraCard => ({ no, owner, ja, zh, origin, stage, group: '自机', place: 'before', motif, meaning });

const extras: ExtraCard[] = [
  bomb('P1', 'reimu', '霊符「夢想封印　散」', '灵符「梦想封印 散」', '灵符 高速 Bomb', 'burst', '梦想封印的扩散版。光玉向四周散开，清掉大范围的弹幕。'),
  bomb('P2', 'reimu', '霊符「夢想封印　集」', '灵符「梦想封印 集」', '灵符 低速 Bomb', 'ring', '梦想封印的集中版。光玉聚向敌人，威力集中在一点。'),
  bomb('P3', 'reimu', '夢符「封魔陣」', '梦符「封魔阵」', '梦符 高速 Bomb', 'cross', '封住妖魔的结界阵，和上一作同名。'),
  bomb('P4', 'reimu', '夢符「二重結界」', '梦符「二重结界」', '梦符 低速 Bomb', 'cage', '里外两层的结界。博丽巫女的本行就是管结界。'),
  bomb('P5', 'marisa', '魔符「スターダストレヴァリエ」', '魔符「星尘幻想」', '魔符 高速 Bomb', 'star', 'Stardust 是星尘，Reverie 是白日梦。', 'Stardust Reverie'),
  bomb('P6', 'marisa', '魔符「ミルキーウェイ」', '魔符「银河」', '魔符 低速 Bomb', 'spiral', 'Milky Way，银河。', 'Milky Way'),
  bomb('P7', 'marisa', '恋符「ノンディレクショナルレーザー」', '恋符「非定向光线」', '恋符 高速 Bomb', 'beam', 'Non-Directional Laser，不朝着固定方向的激光：几道激光绕着魔理沙旋转。据说这一招是她看了帕秋莉的魔法后学来的。', 'Non-Directional Laser'),
  bomb('P8', 'marisa', '恋符「マスタースパーク」', '恋符「极限火花」', '恋符 低速 Bomb', 'beam', '魔理沙的招牌光炮，每一作都有。', 'Master Spark'),
  bomb('P9', 'sakuya', '幻符「インディスクリミネイト」', '幻符「无差别」', '幻符 高速 Bomb', 'knives', 'Indiscriminate，不加区别。飞刀朝四面八方无差别地撒出去。', 'Indiscriminate'),
  bomb('P10', 'sakuya', '幻符「殺人ドール」', '幻符「杀人人偶」', '幻符 低速 Bomb', 'knives', '上一作她当 Boss 时的代表符卡，这回轮到玩家来用。'),
  bomb('P11', 'sakuya', '時符「パーフェクトスクウェア」', '时符「完美空间」', '时符 高速 Bomb', 'cage', 'Perfect Square，完美的方形空间。在自己周围划出一块时间停止的区域。', 'Perfect Square'),
  bomb('P12', 'sakuya', '時符「プライベートスクウェア」', '时符「私人空间」', '时符 低速 Bomb', 'cage', 'Private Square，只属于自己的空间。让周围的时间变慢，只有自己照常行动。', 'Private Square'),
];

export const spellcards = buildCards(raw, ranges, notes, extras);
