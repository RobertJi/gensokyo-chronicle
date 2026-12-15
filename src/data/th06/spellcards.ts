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
    pattern: "左右各一道激光向中间合拢，把活动范围夹窄，同时撒下小弹。只在 Hard 以上出现。",
  },
  "夜符「ナイトバード」": {
    zh: "夜符「夜鸟」", origin: "Night Bird", motif: "fan", hue: "#4ad6c0",
    meaning: "Night Bird，夜里飞的鸟。",
    pattern: "一排排弧形的弹幕左右交替扫过来，像鸟轮流扇动两只翅膀。",
  },
  "闇符「ディマーケイション」": {
    zh: "暗符「境界线」", origin: "Demarcation", motif: "ring", hue: "#5b8cff",
    meaning: "Demarcation 是划定界线。可以理解成明与暗的分界。",
    pattern: "蓝、绿、红三色的环形弹幕交叉着展开，之后接一轮瞄准自机的弹。",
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
    pattern: "一圈圈花瓣形的弹幕从美铃身边绽开。",
  },
  "華符「セラギネラ９」": {
    zh: "华符「卷柏 9」", origin: "Selaginella 9", motif: "ring",
    meaning: "Selaginella 是卷柏属植物的学名。卷柏干枯后遇水又能舒展复活，中文俗称「九死还魂草」，符名里的 9 一般认为就是从这里来的。",
    pattern: "华符「芳华绚烂」的高难度版本，花瓣弹更密，层数更多。",
  },
  "虹符「彩虹の風鈴」": {
    zh: "虹符「彩虹的风铃」", motif: "spiral",
    meaning: "彩虹色的风铃。",
    pattern: "七色的弹幕排成几条旋臂，一边旋转一边向外甩，方向来回切换，像被风吹动的风铃。",
  },
  "幻符「華想夢葛」": {
    zh: "幻符「华想梦葛」", motif: "spiral",
    meaning: "由「华」「想」「梦」「葛」四个字拼成的造词，没有公认的出处。葛是一种藤蔓，可以想成梦里缠绕蔓延的花藤。只在 Hard 以上出现。",
  },
  "彩符「彩雨」": {
    zh: "彩符「彩雨」", motif: "rain",
    meaning: "彩色的雨。",
    pattern: "各色弹幕像雨一样成片落下，中间夹着瞄准自机的弹。",
  },
  "彩符「彩光乱舞」": {
    zh: "彩符「彩光乱舞」", motif: "rain",
    meaning: "彩色的光纷乱飞舞。彩符「彩雨」的高难度版本。",
    pattern: "彩色弹雨的密度大幅提高，落下的角度也更乱。",
  },
  "彩符「極彩颱風」": {
    zh: "彩符「极彩台风」", motif: "wave",
    meaning: "「极彩色」是日语里形容颜色浓艳到极点的词。浓艳的色彩卷成一场台风。",
    pattern: "美铃的最后一张符卡。大量彩色的米粒弹斜着扫过整个画面，像被强风刮着走。",
  },
  "火符「アグニシャイン」": {
    zh: "火符「火神之光」", origin: "Agni Shine", motif: "spiral", hue: "#ff6a3d",
    meaning: "Agni（阿耆尼）是印度神话里的火神。火神的光辉。",
    pattern: "火焰弹排成旋涡状，一圈圈向外旋出。",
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
    pattern: "黄色的大弹缓慢散开，中间夹着成排的小弹。",
  },
  "金符「メタルファティーグ」": {
    zh: "金符「金属疲劳」", origin: "Metal Fatigue", motif: "burst", hue: "#e8d27a",
    meaning: "Metal Fatigue，金属疲劳：金属反复受力之后，会在远低于正常强度的情况下突然断裂。",
    pattern: "金色大弹飞出一段距离后停住，裂成一圈小弹，正对应「断裂」。",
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
    pattern: "大弹和小弹都变密了。",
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
    pattern: "黄色大弹成群砸下，散开的角度更大。",
  },
  "金符「シルバードラゴン」": {
    zh: "金符「银龙」", origin: "Silver Dragon", motif: "spiral", hue: "#dfe6ee",
    meaning: "Silver Dragon，银色的龙。金符「金属疲劳」在高难度下的替代。",
    pattern: "银白色的弹排成长长的弯曲队列，像龙一样蜿蜒游动。",
  },
  "火＆土符「ラーヴァクロムレク」": {
    zh: "火&土符「环状熔岩带」", origin: "Lava Cromlech", motif: "ring", hue: "#ff8a3d",
    meaning: "Lava 是熔岩，Cromlech 是环状列石。火加土就是熔岩。五行里「火生土」。",
    pattern: "火焰弹和土黄色的大弹交替成环，一层层向外推。",
  },
  "木＆火符「フォレストブレイズ」": {
    zh: "木&火符「森林大火」", origin: "Forest Blaze", motif: "wave", hue: "#ff6a3d",
    meaning: "Forest Blaze，森林大火。木加火，树烧起来了。五行里「木生火」。",
    pattern: "横向飘来的叶片弹里混着向上窜的火焰弹。",
  },
  "水＆木符「ウォーターエルフ」": {
    zh: "水&木符「水精灵」", origin: "Water Elf", motif: "burst", hue: "#4ad6c0",
    meaning: "Water Elf，水的精灵。五行里「水生木」。",
    pattern: "蓝色的水泡弹和细小的水滴弹一起向四周散开。",
  },
  "金＆水符「マーキュリポイズン」": {
    zh: "金&水符「水银之毒」", origin: "Mercury Poison", motif: "ring", hue: "#b9c4d6",
    meaning: "Mercury Poison，水银的毒。金加水，得到的是常温下呈液态的金属：水银。五行里「金生水」。",
    pattern: "两种颜色的环形弹以不同速度交叉扩散。",
  },
  "土＆金符「エメラルドメガリス」": {
    zh: "土&金符「翡翠巨石」", origin: "Emerald Megalith", motif: "rain", hue: "#3fbf7f",
    meaning: "Emerald 是祖母绿，Megalith 是巨石。土里孕育出的宝石。五行里「土生金」。",
    pattern: "巨大的绿色弹拖着成串的小弹从上方砸下来。",
  },
  "奇術「ミスディレクション」": {
    zh: "奇术「误导」", origin: "Misdirection", motif: "knives",
    meaning: "Misdirection 是魔术术语：把观众的注意力引到别处，好在看不见的地方动手脚。「奇术」在日语里就是变戏法。",
    pattern: "咲夜先放出一轮红色弹幕，接着瞬间移到另一侧，朝自机掷出飞刀。盯着原来的位置就会中招。",
  },
  "奇術「幻惑ミスディレクション」": {
    zh: "奇术「幻惑误导」", origin: "Misdirection", motif: "knives",
    meaning: "奇术「误导」的高难度版本，加了「幻惑」二字。",
    pattern: "弹幕更密，瞬移之后掷出的飞刀也更多。",
  },
  "幻在「クロックコープス」": {
    zh: "幻在「钟表的残骸」", origin: "Clock Corpse", motif: "knives",
    meaning: "Clock Corpse，时钟的尸骸。钟停了，也就是时间停了。",
    pattern: "咲夜停住时间，在画面各处摆好飞刀；时间恢复流动的一瞬间，飞刀一齐飞出。",
  },
  "幻幽「ジャック・ザ・ルドビレ」": {
    zh: "幻幽「迷幻的杰克」", origin: "Jack the Ludo Bile", motif: "knives",
    meaning: "句式仿自十九世纪伦敦的连环杀手「开膛手杰克」（Jack the Ripper），同样使刀。后半的「ルドビレ」是造词，含义没有定说。",
    pattern: "幻在「钟表的残骸」的高难度版本。时间停止期间摆出的飞刀更多，方向也更刁钻。",
  },
  "幻象「ルナクロック」": {
    zh: "幻象「月神之钟」", origin: "Luna Clock", motif: "ring",
    meaning: "Luna Clock，月亮的钟。和她的主题曲《月时计》是同一个意象。",
    pattern: "先放出几圈环形弹，然后时间停止，飞刀出现在弹幕的空隙里，再一起动起来。",
  },
  "幻世「ザ・ワールド」": {
    zh: "幻世「世界」", origin: "The World", motif: "ring",
    meaning: "向漫画《JoJo 的奇妙冒险》致敬。书中反派 DIO 的替身就叫「世界」，能力是停止时间，他本人是吸血鬼，也用飞刀。",
    pattern: "幻象「月神之钟」的高难度版本。时间停止时摆出的飞刀数量大增。",
  },
  "メイド秘技「操りドール」": {
    zh: "女仆秘技「操线人偶」", motif: "fan",
    meaning: "「操り」是用线操纵，操线人偶就是提线木偶。飞刀像被线牵着一样中途变向。",
    pattern: "咲夜向四周撒出飞刀，飞刀在半空停住，转过刀尖对准自机，再刺过来。",
  },
  "メイド秘技「殺人ドール」": {
    zh: "女仆秘技「杀人人偶」", motif: "fan",
    meaning: "女仆秘技「操线人偶」的高难度版本，提线木偶变成了杀人的人偶。咲夜的代表符卡，后来的作品里一再出现。",
    pattern: "撒出的飞刀多出数倍，分几批停顿、变向、追击。",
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
    pattern: "红色的弹从上方和两侧像血雨一样成片落下。",
  },
  "獄符「千本の針の山」": {
    zh: "狱符「千根针的针山」", motif: "rain",
    meaning: "「针山」是日本地狱传说里的一处刑场：整座山插满尖针，罪人要被赶着爬上去。冥符「红色的冥界」的高难度版本，从冥界升级到了地狱。",
    pattern: "针一样细长的弹成片刺下，密度远高于冥符。",
  },
  "呪詛「ブラド・ツェペシュの呪い」": {
    zh: "诅咒「弗拉德·采佩什的诅咒」", motif: "knives",
    meaning: "弗拉德·采佩什是十五世纪瓦拉几亚大公弗拉德三世，外号「穿刺公」，小说《德古拉》的原型。蕾米莉亚自称是他的后裔。",
    pattern: "刀形的大弹划过画面，沿途留下一串红色小弹，过一会儿这些小弹自己动起来。",
  },
  "神術「吸血鬼幻想」": {
    zh: "神术「吸血鬼幻想」", motif: "knives",
    meaning: "吸血鬼的幻想。诅咒「弗拉德·采佩什的诅咒」的高难度版本。",
    pattern: "刀弹更多，留下的红弹散开的方向更乱。",
  },
  "紅符「スカーレットシュート」": {
    zh: "红符「绯红射击」", origin: "Scarlet Shoot", motif: "burst",
    meaning: "Scarlet Shoot，绯红的射击。Scarlet 也是她的姓。",
    pattern: "蕾米莉亚朝自机接连射出成团的红弹，每一团都由大、中、小三种弹组成，速度各不相同。",
  },
  "紅符「スカーレットマイスタ」": {
    zh: "红符「绯红之主」", origin: "Scarlet Meister", motif: "burst",
    meaning: "Meister 是德语的「大师」「名匠」。红符「绯红射击」的高难度版本。",
    pattern: "红弹团改成旋转着向整个画面扫射，几乎没有死角。",
  },
  "「レッドマジック」": {
    zh: "「Red Magic」", origin: "Red Magic", motif: "maze",
    meaning: "红色的魔法，也就是「红魔」。符名没有前缀，表示这是不属于任何分类的最后一招。",
    pattern: "大颗红弹在画面里穿行，身后拖出成排的小弹；小弹停留片刻后散开，一层层把空间填满。",
  },
  "「紅色の幻想郷」": {
    zh: "「红色的幻想乡」", motif: "maze",
    meaning: "把幻想乡染成红色。这既是红雾异变本身，也照应了作品名「红魔乡」。「Red Magic」的高难度版本，本作正篇的最后一张符卡。",
    pattern: "大弹和拖尾小弹的数量都翻了几倍，画面几乎全红。",
  },
  "月符「サイレントセレナ」": {
    zh: "月符「静息的月神」", origin: "Silent Selene", motif: "rain", hue: "#9ec9ff",
    meaning: "Selene（塞勒涅）是希腊神话里的月亮女神。寂静的月神。正篇里她身体不好，没用上日、月两种属性，到 Extra 才拿出来。",
    pattern: "淡蓝色的弹像月光一样从上方静静落下，同时有光柱从下往上升起。",
  },
  "日符「ロイヤルフレア」": {
    zh: "日符「皇家烈焰」", origin: "Royal Flare", motif: "spiral", hue: "#ff9a3d",
    meaning: "Flare 是耀斑，太阳表面的剧烈爆发。Royal 是王者的。对付吸血鬼最管用的就是太阳。",
    pattern: "火红的弹组成巨大的旋涡，一波波向整个画面扩张。",
  },
  "火水木金土符「賢者の石」": {
    zh: "火水木金土符「贤者之石」", motif: "star", hue: "#d9b26a",
    meaning: "贤者之石是炼金术追求的终极物质，传说能点石成金、炼出长生药。五种属性合在一起，才炼得出它。",
    pattern: "五颗颜色各异的魔法石环绕在帕秋莉身边，各自放出对应属性的弹幕。",
  },
  "禁忌「クランベリートラップ」": {
    zh: "禁忌「红莓陷阱」", origin: "Cranberry Trap", motif: "cage",
    meaning: "Cranberry 是蔓越莓，一种鲜红的小浆果。红莓做的陷阱。",
    pattern: "几个魔法阵沿着画面边缘移动，从四周朝中间射弹，把自机围在里面。",
  },
  "禁忌「レーヴァテイン」": {
    zh: "禁忌「莱瓦汀」", origin: "Lævateinn", motif: "beam",
    meaning: "莱瓦汀是北欧神话里由洛基打造的兵器，常被解释为一把剑或一根杖，名字有「害人之枝」的意思。",
    pattern: "芙兰朵露挥动一道横贯画面的火焰巨剑，剑扫过的地方留下成排的红弹。",
  },
  "禁忌「フォーオブアカインド」": {
    zh: "禁忌「四重存在」", origin: "Four of a Kind", motif: "cross",
    meaning: "Four of a Kind 是扑克里的「四条」：四张点数相同的牌。",
    pattern: "芙兰朵露分身成四个，四个人同时朝自机射弹。",
  },
  "禁忌「カゴメカゴメ」": {
    zh: "禁忌「笼中鸟」", motif: "cage",
    meaning: "「笼目笼目」（かごめかごめ）是日本的童谣和游戏：孩子们手拉手围成一圈转，圈里蒙着眼的「鬼」要猜出停下时站在自己身后的是谁。歌词唱的是笼中的鸟。",
    pattern: "绿色的弹排成纵横交错的格子，像笼子一样把自机关在里面；接着大弹撞过来，把笼子撞散。",
  },
  "禁忌「恋の迷路」": {
    zh: "禁忌「恋之迷宫」", motif: "maze",
    meaning: "恋爱的迷宫。",
    pattern: "以芙兰朵露为中心，一圈圈留着缺口的弹墙旋转着向外扩。自机只能跟着缺口绕着她转圈，方向还会中途反过来。",
  },
  "禁弾「スターボウブレイク」": {
    zh: "禁弹「星弧破碎」", origin: "Starbow Break", motif: "rain",
    meaning: "Starbow（星虹）是科幻里的设想：以接近光速飞行时，前方的星光会因为多普勒效应排成彩虹一样的光环。",
    pattern: "七种颜色的弹在上方排开，然后像碎掉的彩虹一样成片落下。",
  },
  "禁弾「カタディオプトリック」": {
    zh: "禁弹「折反射」", origin: "Catadioptric", motif: "fan",
    meaning: "Catadioptric 是光学术语「折反射」，指同时用到透镜折射和镜面反射的光学系统，一些望远镜就是这种结构。",
    pattern: "成串的蓝色大弹射向画面边缘，碰到墙壁就反弹回来。",
  },
  "禁弾「過去を刻む時計」": {
    zh: "禁弹「刻着过去的钟表」", motif: "cross",
    meaning: "钟表本该刻下将来的时间，这只钟刻的却是过去。",
    pattern: "两组十字形的激光像钟表指针一样在画面里旋转，自机要一边跟着转，一边躲芙兰朵露射来的弹。",
  },
  "秘弾「そして誰もいなくなるか？」": {
    zh: "秘弹「之后就一个人都没有了吗？」", motif: "ring",
    meaning: "出自阿加莎·克里斯蒂的推理小说《无人生还》（And Then There Were None），日文译名是「そして誰もいなくなった」。符名把它改成了疑问句。",
    pattern: "芙兰朵露从画面上消失，没有东西可打，只能撑到时间结束。先是一颗弹追着自机，随后弹幕从四面八方涌来。",
  },
  "ＱＥＤ「４９５年の波紋」": {
    zh: "QED「495 年的波纹」", motif: "wave",
    meaning: "Q.E.D. 是拉丁语「证明完毕」，写在数学证明的末尾，推理小说里也用它表示谜底揭晓。495 年是她在地下度过的岁月。",
    pattern: "一圈圈环形弹像水面的波纹一样扩散开来，碰到墙壁反弹，前后的波纹彼此交叠。她的体力越少，波纹出得越快。",
  },
};

const extras: ExtraCard[] = [
  {
    no: "P1", owner: "reimu", ja: "霊符「夢想封印」", zh: "灵符「梦想封印」",
    stage: "自机 Bomb", group: "自机", place: "before", motif: "burst",
    meaning: "博丽巫女的招牌封印术。「梦想」在这里是梦幻、空想的意思，把妖怪封进梦与幻之中。",
    pattern: "放出数颗彩色光玉，自动追着敌人飞过去炸开。灵梦用「灵符」装备时的 Bomb。",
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
    pattern: "大颗的彩色星星从魔理沙身边旋转着向四周扩散。魔理沙用「魔符」装备时的 Bomb。",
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
    pattern: "2026 年《新典》追加的符卡，弹幕说明待补。",
  },
  {
    no: "EX2", owner: "flandre", ja: "呪弾「這い寄る血痕」", zh: "咒弹「伏行之血痕」",
    stage: "Extra Phantom", group: "Extra Phantom", place: "after", motif: "wave", diffs: ['PH'],
    meaning: "「這い寄る」是贴着地面爬过来。慢慢爬近的血迹。",
    pattern: "2026 年《新典》追加的符卡，弹幕说明待补。",
  },
  {
    no: "EX3", owner: "flandre", ja: "「弾幕の心臓」", zh: "「弹幕的心脏」",
    stage: "Extra Phantom", group: "Extra Phantom", place: "after", motif: "burst", diffs: ['PH'],
    meaning: "弹幕的心脏。和姐姐的「Red Magic」一样没有符名前缀，是 Extra Phantom 的最后一张。",
    pattern: "2026 年《新典》追加的符卡，弹幕说明待补。",
  },
];

export const spellcards = buildCards(raw, ranges, notes, extras);
