import type { CardNote, ExtraCard, OwnerRange } from '../types';
import raw from '../cards/th06.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th06.json（2002 年原版）。
// 这里只写两样东西：每段编号归谁，以及每张符卡的解说。

const ranges: OwnerRange[] = [
  { from: 1, to: 3, owner: 'rumia', stage: '1 面' },
  { from: 4, to: 7, owner: 'cirno', stage: '2 面' },
  { from: 8, to: 9, owner: 'meiling', stage: '3 面道中' },
  { from: 10, to: 14, owner: 'meiling', stage: '3 面' },
  { from: 15, to: 32, owner: 'patchouli', stage: '4 面' },
  { from: 33, to: 34, owner: 'sakuya', stage: '5 面道中' },
  { from: 35, to: 40, owner: 'sakuya', stage: '5 面' },
  { from: 41, to: 41, owner: 'sakuya', stage: '6 面道中' },
  { from: 42, to: 51, owner: 'remilia', stage: '6 面' },
  { from: 52, to: 54, owner: 'patchouli', stage: 'Extra 道中' },
  { from: 55, to: 64, owner: 'flandre', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  "月符「ムーンライトレイ」": {
    zh: "月符「月光」", origin: "Moonlight Ray", motif: "beam", hue: "#9ec9ff",
    meaning: "Moonlight Ray，月光的光束。操纵黑暗的妖怪，第一张符卡用的却是夜里唯一的光。",
    pattern: "左右两道蓝色光束向内收拢。每圈小圆弹中有一颗瞄准发射瞬间的自机，在光束间小幅挪动就能引开它。",
  },
  "夜符「ナイトバード」": {
    zh: "夜符「夜鸟」", origin: "Night Bird", motif: "fan", hue: "#4ad6c0",
    meaning: "Night Bird，夜里飞的鸟。",
    pattern: "弹列以自机为中心，像鸟翼一样向两侧展开。Hard 和 Lunatic 分别叠成两层和三层。Easy 需等第一段通常攻击超时才会出现。",
  },
  "闇符「ディマーケイション」": {
    zh: "暗符「境界线」", origin: "Demarcation", motif: "ring", hue: "#5b8cff",
    meaning: "Demarcation 是划定界线。可以理解成明与暗的分界。",
    pattern: "蓝、绿、红三色米弹依次减速展开，再沿圆周的切线交叉飞出。露米娅换位时会连发四波瞄准弹。Lunatic 的米弹有内外两层。",
  },
  "氷符「アイシクルフォール」": {
    zh: "冰符「冰瀑」", origin: "Icicle Fall", motif: "rain", preview: "icicle-fall",
    meaning: "Icicle Fall，坠落的冰柱。",
    pattern: "冰柱弹从两侧向中间斜着落下。Easy 难度没有正面的那排弹，贴在琪露诺正下方就完全打不到，这是系列里最出名的安全点。",
  },
  "雹符「ヘイルストーム」": {
    zh: "雹符「冰雹暴风」", origin: "Hailstorm", motif: "rain", preview: "hailstorm",
    meaning: "Hailstorm，雹暴。冰符「冰瀑」在高难度下的替代。",
    pattern: "冰雹向四周成束射出，每束三颗，随后交错落下。Hard 起手八向，Lunatic 起手十三向。每打完八波，琪露诺就换一次位置，下一轮弹路更多、弹速更快。",
  },
  "凍符「パーフェクトフリーズ」": {
    zh: "冻符「完美冻结」", origin: "Perfect Freeze", motif: "burst", preview: "perfect-freeze",
    meaning: "Perfect Freeze，完全冻结。",
    pattern: "琪露诺撒出彩弹，突然把它们冻成白色，悬在半空。趁白弹静止，她又朝自机打出几排扇形蓝弹。解冻时，白弹各自换了方向，和下一轮彩弹交错飞过。",
  },
  "雪符「ダイアモンドブリザード」": {
    zh: "雪符「钻石风暴」", origin: "Diamond Blizzard", motif: "burst", preview: "diamond-blizzard",
    meaning: "Diamond Blizzard，钻石般的暴风雪。严寒里空气中的水汽直接结成细小冰晶，在阳光下闪烁，叫做「钻石尘」。",
    pattern: "琪露诺一边换位，一边向四周撒出快慢不一的冰针。后发的快针追上先发的慢针，从不同位置飞来的弹路交错在一起。",
  },
  "華符「芳華絢爛」": {
    zh: "华符「芳华绚烂」", motif: "ring",
    meaning: "花开得正盛、灿烂夺目。「华」既是花，也指中华。",
    pattern: "两组黄弹朝相反方向旋出，交织成花瓣。Easy 每组四路，Normal 每组六路，瞄准自机的红色弹环也更密。",
  },
  "華符「セラギネラ９」": {
    zh: "华符「卷柏 9」", origin: "Selaginella 9", motif: "ring",
    meaning: "Selaginella 是卷柏属植物的学名。卷柏干枯后遇水又能舒展复活，中文俗称「九死还魂草」，符名里的 9 一般认为就是从这里来的。",
    pattern: "黄弹先减速聚成一圈，向内折返，再斜着穿过弹带。红色弹环从中扩散。Hard 每组黄弹五路，Lunatic 六路。",
  },
  "虹符「彩虹の風鈴」": {
    zh: "虹符「彩虹的风铃」", motif: "spiral",
    meaning: "彩虹色的风铃。",
    pattern: "美铃缓缓下降，成排的七色米弹沿直线飞出。每一排的发射角都错开一点，转满一圈后反向。Hard 和 Lunatic 还会出现交叉的反向弹列和慢一拍的青弹。",
  },
  "幻符「華想夢葛」": {
    zh: "幻符「华想梦葛」", motif: "spiral",
    meaning: "由「华」「想」「梦」「葛」四个字拼成的造词，没有公认的出处。葛是一种藤蔓，可以想成梦里缠绕蔓延的花藤。只在 Hard 以上出现。",
    pattern: "不同颜色的弹束时疏时密。Hard 的弹更密，Lunatic 的弹更快，空隙也跟着移动。",
  },
  "彩符「彩雨」": {
    zh: "彩符「彩雨」", motif: "rain",
    meaning: "彩色的雨。",
    pattern: "彩色的米粒弹从两侧斜落。先看清一侧的弹路，再找另一侧的空隙。",
  },
  "彩符「彩光乱舞」": {
    zh: "彩符「彩光乱舞」", motif: "rain",
    meaning: "彩色的光纷乱飞舞。彩符「彩雨」的高难度版本。",
    pattern: "彩雨变密，右上方飞来的弹尤其多，两侧的斜线在下半场交叉。",
  },
  "彩符「極彩颱風」": {
    zh: "彩符「极彩台风」", motif: "wave",
    meaning: "「极彩色」是日语里形容颜色浓艳到极点的词。浓艳的色彩卷成一场台风。",
    pattern: "美铃的最后一张符卡。大量彩色的米粒弹斜着扫过整个画面，像被强风刮着走。",
  },
  "火符「アグニシャイン」": {
    zh: "火符「火神之光」", origin: "Agni Shine", motif: "spiral", hue: "#ff6a3d",
    meaning: "Agni（阿耆尼）是印度神话里的火神。火神的光辉。",
    pattern: "弧形的火焰一列接一列转过来。每列都会弯曲，外侧的空隙随之改变。",
  },
  "水符「プリンセスウンディネ」": {
    zh: "水符「水精公主」", origin: "Princess Undine", motif: "beam", hue: "#4aa8e0",
    meaning: "Undine（温蒂妮）是欧洲炼金术传说里四大元素精灵中的水精，通常是少女的样子。",
    pattern: "蓝色激光封住去路，同时放出大颗的水泡弹和瞄准自机的弹。",
  },
  "木符「シルフィホルン」": {
    zh: "木符「风灵的角笛」", origin: "Sylphy Horn", motif: "wave", hue: "#6cc24a",
    meaning: "Sylph（西尔芙）是四大元素精灵里的风精。帕秋莉的「木」属性把风也包括在内。",
    pattern: "绿色的叶片弹成串地从侧面吹过来，轨迹带着弧度。",
  },
  "土符「レイジィトリリトン」": {
    zh: "土符「慵懒三石塔」", origin: "Lazy Trilithon", motif: "ring", hue: "#d9a441",
    meaning: "Trilithon（三石塔）是两根立石顶上横架一块石头的结构，英国巨石阵就是由它组成的。Lazy 是慵懒。",
    pattern: "土黄色小弹到达画面下方时突然转向，还要留心弹列之间的慢速大弹。",
  },
  "金符「メタルファティーグ」": {
    zh: "金符「金属疲劳」", origin: "Metal Fatigue", motif: "burst", hue: "#e8d27a",
    meaning: "Metal Fatigue，金属疲劳：金属反复受力之后，会在远低于正常强度的情况下突然断裂。",
    pattern: "八颗大弹先排成一圈，停下后各自分裂成八颗小弹。",
  },
  "火符「アグニシャイン上級」": {
    zh: "火符「火神之光 上级」", origin: "Agni Shine", motif: "spiral", hue: "#ff6a3d",
    meaning: "火符「火神之光」的上级版。",
    pattern: "火焰旋涡的条数更多，火焰弹也更大。",
  },
  "木符「シルフィホルン上級」": {
    zh: "木符「风灵的角笛 上级」", origin: "Sylphy Horn", motif: "wave", hue: "#6cc24a",
    meaning: "木符「风灵的角笛」的上级版。",
    pattern: "叶片弹的数量增加，从两侧同时吹来。",
  },
  "土符「レイジィトリリトン上級」": {
    zh: "土符「慵懒三石塔 上级」", origin: "Lazy Trilithon", motif: "ring", hue: "#d9a441",
    meaning: "土符「慵懒三石塔」的上级版。",
    pattern: "下方转向的小弹排得更密，绕过大弹时要给转折后的弹路留出空间。",
  },
  "火符「アグニレイディアンス」": {
    zh: "火符「火神的光辉」", origin: "Agni Radiance", motif: "spiral", hue: "#ff6a3d",
    meaning: "Radiance 是比 Shine 更强的光辉、辐射。火符系列的最上位。",
    pattern: "在火焰旋涡之上，再加上成片的大火球。",
  },
  "水符「ベリーインレイク」": {
    zh: "水符「湖葬」", origin: "Bury in Lake", motif: "beam", hue: "#4aa8e0",
    meaning: "Bury in Lake，葬在湖里。水符系列的上位，名字一下子阴沉了许多。",
    pattern: "多道蓝色激光交错着切割画面，空隙里填满水弹。",
  },
  "木符「グリーンストーム」": {
    zh: "木符「翠绿风暴」", origin: "Green Storm", motif: "wave", hue: "#6cc24a",
    meaning: "Green Storm，绿色的风暴。木符系列的最上位。",
    pattern: "绿色叶片弹铺满画面，像被狂风卷起的树叶。",
  },
  "土符「トリリトンシェイク」": {
    zh: "土符「三石塔的震动」", origin: "Trilithon Shake", motif: "ring", hue: "#d9a441",
    meaning: "三石塔摇晃起来。土符系列的最上位，慵懒的石塔这回动了。",
    pattern: "转向的小弹之间又多了瞄向自机的大弹。引开大弹后，再从小弹之间穿过。",
  },
  "金符「シルバードラゴン」": {
    zh: "金符「银龙」", origin: "Silver Dragon", motif: "spiral", hue: "#dfe6ee",
    meaning: "Silver Dragon，银色的龙。金符「金属疲劳」在高难度下的替代。",
    pattern: "银色弹群先在帕秋莉身边聚成三层，随后加速飞出。Hard 分八路，Lunatic 分十路。",
  },
  "火＆土符「ラーヴァクロムレク」": {
    zh: "火&土符「环状熔岩带」", origin: "Lava Cromlech", motif: "ring", hue: "#ff8a3d",
    meaning: "Lava 是熔岩，Cromlech 是环状列石。火加土就是熔岩。五行里「火生土」。",
    pattern: "两圈火焰向外扩散，土黄色小弹在下方折向一侧。火焰从 Easy 的八路增加到 Lunatic 的二十路。",
  },
  "木＆火符「フォレストブレイズ」": {
    zh: "木&火符「森林大火」", origin: "Forest Blaze", motif: "wave", hue: "#ff6a3d",
    meaning: "Forest Blaze，森林大火。木加火，树烧起来了。五行里「木生火」。",
    pattern: "两侧吹来的绿叶穿过弯曲的火焰弹列。火焰之间的空隙会被侧面的绿叶横穿。",
  },
  "水＆木符「ウォーターエルフ」": {
    zh: "水&木符「水精灵」", origin: "Water Elf", motif: "burst", hue: "#4ad6c0",
    meaning: "Water Elf，水的精灵。五行里「水生木」。",
    pattern: "蓝色水泡之间穿插着细长的绿弹。水泡的扇面中间留有空隙，Hard 起水泡变大。",
  },
  "金＆水符「マーキュリポイズン」": {
    zh: "金&水符「水银之毒」", origin: "Mercury Poison", motif: "ring", hue: "#b9c4d6",
    meaning: "Mercury Poison，水银的毒。金加水，得到的是常温下呈液态的金属：水银。五行里「金生水」。",
    pattern: "银色和蓝色的弹列朝相反方向转动，交叉处不断移动。两组弹列分别从十五路增加到二十八路。",
  },
  "土＆金符「エメラルドメガリス」": {
    zh: "土&金符「翡翠巨石」", origin: "Emerald Megalith", motif: "rain", hue: "#3fbf7f",
    meaning: "Emerald 是祖母绿，Megalith 是巨石。土里孕育出的宝石。五行里「土生金」。",
    pattern: "巨大的绿色弹拖着成串的小弹从上方砸下来。",
  },
  "奇術「ミスディレクション」": {
    zh: "奇术「误导」", origin: "Misdirection", motif: "knives",
    meaning: "Misdirection 是魔术术语：把观众的注意力引到别处，好在看不见的地方动手脚。「奇术」在日语里就是变戏法。",
    pattern: "咲夜边移动边放出一圈圈红弹，接着瞬移到另一侧，连发三波扇形刀弹后回到中间。",
  },
  "奇術「幻惑ミスディレクション」": {
    zh: "奇术「幻惑误导」", origin: "Misdirection", motif: "knives",
    meaning: "奇术「误导」的高难度版本，加了「幻惑」二字。",
    pattern: "红弹尚未散去，咲夜就从画面的另一边出现。成排的刀弹从新的发射点射向自机。",
  },
  "幻在「クロックコープス」": {
    zh: "幻在「钟表的残骸」", origin: "Clock Corpse", motif: "knives",
    meaning: "Clock Corpse，时钟的尸骸。钟停了，也就是时间停了。",
    pattern: "散弹突然停住。咲夜在空隙中排好蓝色刀弹，时间恢复时，瞄准自机的刀弹和散弹一起飞来。",
  },
  "幻幽「ジャック・ザ・ルドビレ」": {
    zh: "幻幽「迷幻的杰克」", origin: "Jack the Ludo Bile", motif: "knives",
    meaning: "句式仿自十九世纪伦敦的连环杀手「开膛手杰克」（Jack the Ripper），同样使刀。后半的「ルドビレ」是造词，含义没有定说。",
    pattern: "时间停止前先散出大弹，随后布下的蓝色刀弹从多处指向自机。复动时要离开它们的交点。",
  },
  "幻象「ルナクロック」": {
    zh: "幻象「月神之钟」", origin: "Luna Clock", motif: "ring",
    meaning: "Luna Clock，月亮的钟。和她的主题曲《月时计》是同一个意象。",
    pattern: "蓄力后时间停止，蓝色和绿色的刀弹在自机上方排开。Normal 在时停之前还会放出一圈米粒弹。",
  },
  "幻世「ザ・ワールド」": {
    zh: "幻世「世界」", origin: "The World", motif: "ring",
    meaning: "向漫画《JoJo 的奇妙冒险》致敬。书中反派 DIO 的替身就叫「世界」，能力是停止时间，他本人是吸血鬼，也用飞刀。",
    pattern: "咲夜展开火焰弹环，时停期间部分火焰改变朝向。新布下的蓝、绿刀弹随时间恢复一起飞出。",
  },
  "メイド秘技「操りドール」": {
    zh: "女仆秘技「操线人偶」", motif: "fan",
    meaning: "「操り」是用线操纵，操线人偶就是提线木偶。飞刀像被线牵着一样中途变向。",
    pattern: "窄角度的红色刀弹追着蓝色弹列飞出。时间停止后又出现绿弹，其中一部分会在边缘反射。",
  },
  "メイド秘技「殺人ドール」": {
    zh: "女仆秘技「杀人人偶」", motif: "fan",
    meaning: "女仆秘技「操线人偶」的高难度版本，提线木偶变成了杀人的人偶。咲夜的代表符卡，后来的作品里一再出现。",
    pattern: "三层蓝色刀弹向四周展开，红色刀弹密集跟上。时停中再添一批绿色刀弹，复动时三色交错。",
  },
  "奇術「エターナルミーク」": {
    zh: "奇术「永恒的温顺」", origin: "Eternal Meek", motif: "burst",
    meaning: "Eternal Meek，永远的温顺、顺从。可以读作她对主人的态度。",
    pattern: "咲夜朝各个方向不停地乱射蓝色小弹，没有固定的规律，全凭反应躲。",
  },
  "天罰「スターオブダビデ」": {
    zh: "天罚「大卫之星」", origin: "Star of David", motif: "star",
    meaning: "大卫之星是由两个正三角形叠成的六芒星，犹太教的标志。吸血鬼降下「天罚」，用的偏偏是圣洁的符号。",
    pattern: "几个光点之间拉出激光，在画面上连成六芒星的网，网眼里飞来蓝色的弹。",
  },
  "神罰「幼きデーモンロード」": {
    zh: "神罚「年幼的恶魔领主」", origin: "Demon Lord", motif: "star",
    meaning: "年幼的恶魔领主，说的就是蕾米莉亚自己。天罚「大卫之星」的高难度版本，「天罚」升格成了「神罚」。",
    pattern: "激光网更密，网眼里的弹更多、更快。",
  },
  "冥符「紅色の冥界」": {
    zh: "冥符「红色的冥界」", motif: "rain",
    meaning: "被染成红色的冥界。",
    pattern: "十六路向下弯落的红弹与二十四路交叉弹叠在一起，沿同一条轨迹的弹会接连飞过。",
  },
  "獄符「千本の針の山」": {
    zh: "狱符「千根针的针山」", motif: "rain",
    meaning: "「针山」是日本地狱传说里的一处刑场：整座山插满尖针，罪人要被赶着爬上去。冥符「红色的冥界」的高难度版本，从冥界升级到了地狱。",
    pattern: "刀弹彼此交叉，针弹碰到上沿或左右两侧会折回。Hard 有十二路针弹，Lunatic 增至三十二路。",
  },
  "呪詛「ブラド・ツェペシュの呪い」": {
    zh: "诅咒「弗拉德·采佩什的诅咒」", motif: "knives",
    meaning: "弗拉德·采佩什是十五世纪瓦拉几亚大公弗拉德三世，外号「穿刺公」，小说《德古拉》的原型。蕾米莉亚自称是他的后裔。",
    pattern: "刀形的大弹划过画面，沿途留下一串红色小弹，过一会儿这些小弹自己动起来。",
  },
  "神術「吸血鬼幻想」": {
    zh: "神术「吸血鬼幻想」", motif: "knives",
    meaning: "吸血鬼的幻想。诅咒「弗拉德·采佩什的诅咒」的高难度版本。",
    pattern: "大玉向四周散开，沿途留下一串串红色小弹。小弹随后从各自的位置散开，连成新的弹墙。",
  },
  "紅符「スカーレットシュート」": {
    zh: "红符「绯红射击」", origin: "Scarlet Shoot", motif: "burst",
    meaning: "Scarlet Shoot，绯红的射击。Scarlet 也是她的姓。",
    pattern: "蕾米莉亚朝自机接连射出成团的红弹，每一团都由大、中、小三种弹组成，速度各不相同。",
  },
  "紅符「スカーレットマイスタ」": {
    zh: "红符「绯红之主」", origin: "Scarlet Meister", motif: "burst",
    meaning: "Meister 是德语的「大师」「名匠」。红符「绯红射击」的高难度版本。",
    pattern: "红色弹团先朝自机连射，随后沿圆周扫过。下一轮的连射次数和扫射方向都会改变。",
  },
  "「レッドマジック」": {
    zh: "「Red Magic」", origin: "Red Magic", motif: "maze",
    meaning: "红色的魔法，也就是「红魔」。符名没有前缀，表示这是不属于任何分类的最后一招。",
    pattern: "大颗红弹在边缘反射。沿途留下的小弹先停在原地，等到信号出现后再同时散开。",
  },
  "「紅色の幻想郷」": {
    zh: "「红色的幻想乡」", motif: "maze",
    meaning: "把幻想乡染成红色。这既是红雾异变本身，也照应了作品名「红魔乡」。「Red Magic」的高难度版本，本作正篇的最后一张符卡。",
    pattern: "密集的大玉向外展开，沿途留下小弹。小弹一齐散开时，新一轮大玉又会从中心飞出。",
  },
  "月符「サイレントセレナ」": {
    zh: "月符「静息的月神」", origin: "Silent Selene", motif: "rain", hue: "#9ec9ff",
    meaning: "Selene（塞勒涅）是希腊神话里的月亮女神。寂静的月神。正篇里她身体不好，没用上日、月两种属性，到 Extra 才拿出来。",
    pattern: "水蓝色的米粒弹列从帕秋莉身边向外排开，路数逐渐增加。头顶落下的深蓝弹从列间穿过。",
  },
  "日符「ロイヤルフレア」": {
    zh: "日符「皇家烈焰」", origin: "Royal Flare", motif: "spiral", hue: "#ff9a3d",
    meaning: "Flare 是耀斑，太阳表面的剧烈爆发。Royal 是王者的。对付吸血鬼最管用的就是太阳。",
      pattern: "三个发射点从画面中心旋转着向外移，成对的红弹逐渐加速，展开成巨大的旋涡。",
  },
  "火水木金土符「賢者の石」": {
    zh: "火水木金土符「贤者之石」", motif: "star", hue: "#d9b26a",
    meaning: "贤者之石是炼金术追求的终极物质，传说能点石成金、炼出长生药。五种属性合在一起，才炼得出它。",
    pattern: "五颗颜色各异的魔法石环绕在帕秋莉身边，各自放出对应属性的弹幕。",
  },
  "禁忌「クランベリートラップ」": {
    zh: "禁忌「红莓陷阱」", origin: "Cranberry Trap", motif: "cage",
    meaning: "Cranberry 是蔓越莓，一种鲜红的小浆果。红莓做的陷阱。",
    pattern: "移动的魔法阵分别发射固定角度的紫弹和瞄准自机的蓝弹。蓝弹跟着走位改变方向。",
  },
  "禁忌「レーヴァテイン」": {
    zh: "禁忌「莱瓦汀」", origin: "Lævateinn", motif: "beam",
    meaning: "莱瓦汀是北欧神话里由洛基打造的兵器，常被解释为一把剑或一根杖，名字有「害人之枝」的意思。",
    pattern: "芙兰朵露挥动一道横贯画面的火焰巨剑，剑扫过的地方留下成排的红弹。",
  },
  "禁忌「フォーオブアカインド」": {
    zh: "禁忌「四重存在」", origin: "Four of a Kind", motif: "cross",
    meaning: "Four of a Kind 是扑克里的「四条」：四张点数相同的牌。",
    pattern: "本体和三个分身各自展开弹环。浅色的米粒弹告一段落后，四个发射点又各自放出不同颜色的中弹。",
  },
  "禁忌「カゴメカゴメ」": {
    zh: "禁忌「笼中鸟」", motif: "cage",
    meaning: "「笼目笼目」（かごめかごめ）是日本的童谣和游戏：孩子们手拉手围成一圈转，圈里蒙着眼的「鬼」要猜出停下时站在自己身后的是谁。歌词唱的是笼中的鸟。",
    pattern: "绿色小弹织成方格。黄色大玉穿过格子，沿途的绿弹散开。每六发一轮，第四和第六发瞄向自机。",
  },
  "禁忌「恋の迷路」": {
    zh: "禁忌「恋之迷宫」", motif: "maze",
    meaning: "恋爱的迷宫。",
    pattern: "青色米弹绕成螺旋，三层蓝色圆弹留出逆时针移动的缺口。本段演示只覆盖蓝色阶段，后续红色弹墙的缺口改为顺时针移动。",
  },
  "禁弾「スターボウブレイク」": {
    zh: "禁弹「星弧破碎」", origin: "Starbow Break", motif: "rain",
    meaning: "Starbow（星虹）是科幻里的设想：以接近光速飞行时，前方的星光会因为多普勒效应排成彩虹一样的光环。",
    pattern: "七色中弹在空中成片出现，短暂停留后以不同的速度落下。",
  },
  "禁弾「カタディオプトリック」": {
    zh: "禁弹「折反射」", origin: "Catadioptric", motif: "fan",
    meaning: "Catadioptric 是光学术语「折反射」，指同时用到透镜折射和镜面反射的光学系统，一些望远镜就是这种结构。",
      pattern: "成串的蓝色大玉越过画面边缘，在画面外折返，再裹着小弹飞回来。",
  },
  "禁弾「過去を刻む時計」": {
    zh: "禁弹「刻着过去的钟表」", motif: "cross",
    meaning: "钟表本该刻下将来的时间，这只钟刻的却是过去。",
      pattern: "上下两组十字光束朝相反方向旋转，各自的中心横向移动。芙兰朵露同时向两侧和自机发射红弹。",
  },
  "秘弾「そして誰もいなくなるか？」": {
    zh: "秘弹「之后就一个人都没有了吗？」", motif: "ring",
    meaning: "出自阿加莎·克里斯蒂的推理小说《无人生还》（And Then There Were None），日文译名是「そして誰もいなくなった」。符名把它改成了疑问句。",
    pattern: "芙兰朵露消失，前半段要引开追着自机出现的弹环。随后不同颜色的弹幕从四周向内收拢，撑到倒计时结束即可。",
  },
  "ＱＥＤ「４９５年の波紋」": {
    zh: "QED「495 年的波纹」", motif: "wave",
    meaning: "Q.E.D. 是拉丁语「证明完毕」，写在数学证明的末尾，推理小说里也用它表示谜底揭晓。495 年是她在地下度过的岁月。",
    pattern: "一圈圈密集的弹幕缓慢扩散。芙兰朵露的体力越低，下一道波纹出现得越快。",
  },
};

const extras: ExtraCard[] = [
  {
    no: "P1", owner: "reimu", ja: "霊符「夢想封印」", zh: "灵符「梦想封印」",
    stage: "自机 Bomb", group: "自机", place: "before", motif: "burst",
    meaning: "博丽巫女的招牌封印术。「梦想」在这里是梦幻、空想的意思，把妖怪封进梦与幻之中。",
    pattern: "七颗彩色光玉自动追向目标，沿途和炸开时都会消弹。灵梦用「灵符」装备时的 Bomb。",
  },
  {
    no: "P2", owner: "reimu", ja: "夢符「封魔陣」", zh: "梦符「封魔阵」",
    stage: "自机 Bomb", group: "自机", place: "before", motif: "cross",
    meaning: "封住妖魔的结界阵。",
    pattern: "以灵梦为中心展开十字形的结界，把画面上的弹幕清掉。灵梦用「梦符」装备时的 Bomb。",
  },
  {
    no: "P3", owner: "marisa", ja: "魔符「スターダストレヴァリエ」", zh: "魔符「星尘幻想」", origin: "Stardust Reverie",
    stage: "自机 Bomb", group: "自机", place: "before", motif: "star",
    meaning: "Stardust 是星尘，Reverie 是白日梦、幻想曲。合起来是「星尘的幻想」。",
    pattern: "大颗的彩色星星沿八个方向旋出，清除沿途的弹幕。魔理沙用「魔符」装备时的 Bomb。",
  },
  {
    no: "P4", owner: "marisa", ja: "恋符「マスタースパーク」", zh: "恋符「极限火花」", origin: "Master Spark",
    stage: "自机 Bomb", group: "自机", place: "before", motif: "beam",
    meaning: "Master Spark 直译是「主宰的火花」。前缀「恋符」的由来没有定说，它后来成了魔理沙的标志。",
    pattern: "向正前方轰出一道粗大的光炮，持续数秒。魔理沙用「恋符」装备时的 Bomb，也是她在整个系列里的招牌。",
  },
  {
    no: "EX1", owner: "flandre", ja: "呪弾「フラジャイルウィング」", zh: "咒弹「易碎之翼」", origin: "Fragile Wing",
    stage: "Extra Phantom", group: "Extra Phantom", place: "after", motif: "fan", diffs: ['PH'],
    meaning: "Fragile Wing，易碎的翅膀。让人想到她那对挂着结晶的翅膀。前缀从「禁弹」变成了「咒弹」。",
    pattern: "七色结晶像翅膀一样向两边张开，稍作停顿后转向自机。其间穿插固定方向的结晶。",
  },
  {
    no: "EX2", owner: "flandre", ja: "呪弾「這い寄る血痕」", zh: "咒弹「伏行之血痕」",
    stage: "Extra Phantom", group: "Extra Phantom", place: "after", motif: "wave", diffs: ['PH'],
    meaning: "「這い寄る」是贴着地面爬过来。慢慢爬近的血迹。",
    pattern: "芙兰朵露留在中央。红色大玉向外飞去，沿途留下的小弹稍后散开，逐渐占满原来的空隙。",
  },
  {
    no: "EX3", owner: "flandre", ja: "「弾幕の心臓」", zh: "「弹幕的心脏」",
    stage: "Extra Phantom", group: "Extra Phantom", place: "after", motif: "burst", diffs: ['PH'],
    meaning: "弹幕的心脏。和姐姐的「Red Magic」一样没有符名前缀，是 Extra Phantom 的最后一张。",
    pattern: "红色弹环先从前方逼近，随后前后两侧都出现了七色结晶。留意身后上行的结晶，及时往前挪动。",
  },
];

export const spellcards = buildCards(raw, ranges, notes, extras).map(card => ({
  ...card, preview: card.preview ?? `th06-${card.id}` as const,
}));
