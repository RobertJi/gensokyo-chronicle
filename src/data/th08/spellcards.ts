import { record } from '../../lib/th08/catalog';
import { patterns, playerPatterns } from '../../lib/th08/notes';
import type { CardNote, ExtraCard, OwnerRange, SpellCard } from '../types';
import raw from '../cards/th08.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th08.json。
// 永夜抄的符卡编号到 222，同名的各难度并成一条。

const ranges: OwnerRange[] = [
  { from: 1, to: 2, owner: 'wriggle', stage: '1 面道中' },
  { from: 3, to: 13, owner: 'wriggle', stage: '1 面' },
  { from: 14, to: 17, owner: 'mystia', stage: '2 面道中' },
  { from: 18, to: 32, owner: 'mystia', stage: '2 面' },
  { from: 33, to: 36, owner: 'keine', stage: '3 面道中' },
  { from: 37, to: 54, owner: 'keine', stage: '3 面' },
  { from: 55, to: 77, owner: 'reimu', stage: '4 面 A' },
  { from: 78, to: 100, owner: 'marisa', stage: '4 面 B' },
  { from: 101, to: 119, owner: 'reisen', stage: '5 面' },
  { from: 120, to: 147, owner: 'eirin', stage: '6 面 A' },
  { from: 148, to: 151, owner: 'eirin', stage: '6 面 B 道中', group: '6 面 B' },
  { from: 152, to: 191, owner: 'kaguya', stage: '6 面 B' },
  { from: 192, to: 194, owner: 'keine', stage: 'Extra 道中' },
  { from: 195, to: 205, owner: 'mokou', stage: 'Extra' },
  { from: 206, to: 206, owner: 'wriggle', stage: 'Last Word' },
  { from: 207, to: 207, owner: 'mystia', stage: 'Last Word' },
  { from: 208, to: 208, owner: 'keine', stage: 'Last Word' },
  { from: 209, to: 209, owner: 'reisen', stage: 'Last Word' },
  { from: 210, to: 210, owner: 'eirin', stage: 'Last Word' },
  { from: 211, to: 211, owner: 'kaguya', stage: 'Last Word' },
  { from: 212, to: 212, owner: 'mokou', stage: 'Last Word' },
  { from: 213, to: 213, owner: 'tewi', stage: 'Last Word' },
  { from: 214, to: 214, owner: 'keine', stage: 'Last Word' },
  { from: 215, to: 215, owner: 'reimu', stage: 'Last Word' },
  { from: 216, to: 216, owner: 'marisa', stage: 'Last Word' },
  { from: 217, to: 217, owner: 'sakuya', stage: 'Last Word' },
  { from: 218, to: 218, owner: 'youmu', stage: 'Last Word' },
  { from: 219, to: 219, owner: 'alice', stage: 'Last Word' },
  { from: 220, to: 220, owner: 'remilia', stage: 'Last Word' },
  { from: 221, to: 221, owner: 'yuyuko', stage: 'Last Word' },
  { from: 222, to: 222, owner: 'yukari', stage: 'Last Word' },
];

const notes: Record<string, CardNote> = {
  // ───────── 1 面 莉格露 ─────────
  '蛍符「地上の流星」': {
    zh: '萤符「地上的流星」', motif: 'rain',
    meaning: '「地上的流星」指掠过草丛的萤火虫。萤火在夜色中划出的光迹，宛如流星贴着地面飞过。',
  },
  '蛍符「地上の彗星」': {
    zh: '萤符「地上的彗星」', motif: 'rain',
    meaning: '彗星靠近太阳时会拖出明亮的彗尾。「地上的彗星」借这条光尾描写萤火虫掠过夜色的样子。',
  },
  '灯符「ファイヤフライフェノメノン」': {
    zh: '灯符「萤光现象」', origin: 'Firefly Phenomenon', motif: 'ring',
    meaning: 'Firefly Phenomenon，萤火虫现象。',
  },
  '蠢符「リトルバグ」': {
    zh: '蠢符「小虫」', origin: 'Little Bug', motif: 'burst',
    meaning: 'Little Bug 意为小虫。「蠢」的本义是虫子蠕动，字形上方是「春」，下方是两只「虫」。',
  },
  '蠢符「リトルバグストーム」': {
    zh: '蠢符「小虫风暴」', origin: 'Little Bug Storm', motif: 'burst',
    meaning: '「蠢」有虫群蠕动之意。Little Bug Storm 指许多小虫聚在一起，飞舞起来如同一场风暴。',
  },
  '蠢符「ナイトバグストーム」': {
    zh: '蠢符「夜虫风暴」', origin: 'Nightbug Storm', motif: 'spiral',
    meaning: 'Nightbug 直译为夜间活动的虫，也是萤火虫妖怪莉格露的姓氏。「夜虫风暴」指夜里群虫飞舞的景象。',
  },
  '蠢符「ナイトバグトルネード」': {
    zh: '蠢符「夜虫龙卷」', origin: 'Nightbug Tornado', motif: 'spiral',
    meaning: '「夜虫」指夜间活动的昆虫，也暗合莉格露的姓氏 Nightbug。Tornado 是龙卷风，形容虫群旋转升腾的样子。',
  },
  '隠蟲「永夜蟄居」': {
    zh: '隐虫「永夜蛰居」', motif: 'ring',
    meaning: '蛰居是虫子躲在土里过冬，也指人闭门不出。永远不亮的夜里，虫子藏了起来。',
  },

  // ───────── 2 面 米斯蒂娅 ─────────
  '声符「梟の夜鳴声」': {
    zh: '声符「枭的夜鸣声」', motif: 'wave',
    meaning: '猫头鹰在夜里的叫声。',
  },
  '声符「木菟咆哮」': {
    zh: '声符「木菟咆哮」', motif: 'wave',
    meaning: '木菟是头上长着两撮耳羽的猫头鹰，也就是角鸮。',
  },
  '蛾符「天蛾の蠱道」': {
    zh: '蛾符「天蛾的蛊道」', motif: 'spiral',
    meaning: '天蛾是一类飞得很快的大蛾，日语名里带个「雀」字。蛊道是用毒虫下咒的巫术。',
  },
  '毒符「毒蛾の鱗粉」': {
    zh: '毒符「毒蛾的鳞粉」', motif: 'burst',
    meaning: '蛾翅上覆盖着细小的鳞片，排列如同屋瓦。鳞片脱落时看起来像一层细粉，因而称作「鳞粉」。',
  },
  '猛毒「毒蛾の暗闇演舞」': {
    zh: '猛毒「毒蛾的黑暗演舞」', motif: 'burst',
    meaning: '「演舞」指表演舞蹈。「黑暗演舞」把毒蛾在黑夜中振翅飞舞的姿态喻作一场舞蹈。',
  },
  '鷹符「イルスタードダイブ」': {
    zh: '鹰符「祸延疾冲」', origin: 'Ill-Starred Dive', motif: 'knives',
    meaning: 'Ill-starred 是命途多舛、注定倒霉。带来厄运的俯冲。',
  },
  '夜盲「夜雀の歌」': {
    zh: '夜盲「夜雀之歌」', motif: 'ring',
    meaning: '「夜雀」是传说中夜里以叫声迷惑路人的妖怪。「夜盲」指人在昏暗处难以看清事物。夜雀米斯蒂娅能用歌声使人陷入夜盲。',
    pattern: '画面整个暗下来，只有自机周围一小圈看得见，弹幕从黑暗里突然冒出来。',
  },
  '夜雀「真夜中のコーラスマスター」': {
    zh: '夜雀「午夜中的合唱指挥」', origin: 'Chorus Master', motif: 'ring',
    meaning: 'Chorus Master 是合唱团的指挥。午夜的合唱指挥。',
    pattern: '同样会让画面变暗，可见的范围比上一张更小。',
  },

  // ───────── 3 面 慧音 ─────────
  '産霊「ファーストピラミッド」': {
    zh: '产灵「最初的金字塔」', origin: 'First Pyramid', motif: 'star',
    meaning: '产灵是神道里生成万物的灵力，日本神话开头出现的造化之神名字里就有这两个字。First Pyramid，最初的金字塔。',
    pattern: '使魔排成三角形，沿着三条边放弹。',
  },
  '始符「エフェメラリティ137」': {
    zh: '始符「短命的 137」', origin: 'Ephemerality 137', motif: 'burst',
    meaning: 'Ephemerality 指生命短暂、世事无常。《古事记》记载日本初代天皇神武天皇享年一百三十七岁，符名中的数字便取自这段记载。',
  },
  '野符「武烈クライシス」': {
    zh: '野符「武烈的危机」', origin: 'Crisis', motif: 'cross',
    meaning: '据《日本书纪》记载，武烈天皇去世时没有子嗣，群臣不得不另寻皇位继承人。「危机」指皇统面临中断的局面。',
  },
  '野符「将門クライシス」': {
    zh: '野符「将门的危机」', origin: 'Crisis', motif: 'cross',
    meaning: '平将门是十世纪的关东武将，起兵占据关东后自称「新皇」，两个月后兵败身死。',
  },
  '野符「義満クライシス」': {
    zh: '野符「义满的危机」', origin: 'Crisis', motif: 'cross',
    meaning: '足利义满是室町幕府的第三代将军，权势压过天皇，有一种说法认为他打算让自己的儿子继承皇位。',
  },
  '野符「GHQクライシス」': {
    zh: '野符「GHQ 的危机」', origin: 'Crisis', motif: 'cross',
    meaning: 'GHQ 是二战后占领日本的盟军总司令部。当时天皇制是存是废，一度悬而未决。',
  },
  '国符「三種の神器　剣」': {
    zh: '国符「三种神器 剑」', motif: 'knives',
    meaning: '草薙剑是日本皇位传承的三种神器之一。神话中，须佐之男斩杀八岐大蛇后，从大蛇的尾巴里发现了这把剑。',
  },
  '国符「三種の神器　玉」': {
    zh: '国符「三种神器 玉」', motif: 'ring',
    meaning: '八尺琼勾玉是日本皇位传承的三种神器之一。勾玉是弯曲如逗号的玉饰，神话中曾与镜子一起悬挂在天岩户外的树枝上。',
  },
  '国符「三種の神器　鏡」': {
    zh: '国符「三种神器 镜」', motif: 'beam',
    meaning: '八咫镜是日本皇位传承的三种神器之一。相传天照大神躲进天岩户后，众神借镜中的倒影引她走出岩洞。',
  },
  '国体「三種の神器　郷」': {
    zh: '国体「三种神器 乡」', motif: 'star',
    meaning: '「乡」指幻想乡。「三种神器」原指象征日本皇位的剑、镜、勾玉，符名借神器之名来称呼幻想乡本身。',
  },
  '終符「幻想天皇」': {
    zh: '终符「幻想天皇」', motif: 'beam',
    meaning: '「幻想天皇」可理解为存在于幻想中的天皇。「终」有终结之意，与掌管历史的慧音所书写的帝王兴亡相合。',
  },
  '虚史「幻想郷伝説」': {
    zh: '虚史「幻想乡传说」', motif: 'beam',
    meaning: '「虚史」指虚构的历史。上白泽慧音能吞噬和创造历史，幻想乡流传的故事也可以成为她笔下的史书。',
  },
  '未来「高天原」': {
    zh: '未来「高天原」', motif: 'spiral',
    meaning: '高天原是日本神话中众神居住的天上世界，由天照大神统领。传说天孙琼琼杵尊便是从这里降临人间的。',
  },

  // ───────── 4 面 A 灵梦 ─────────
  '夢符「二重結界」': {
    zh: '梦符「二重结界」', motif: 'cage',
    meaning: '「二重」指里外两层。「结界」是以法术划定的界域，用来隔开界内与界外。',
    pattern: '画面上套着里外两层方形结界，弹碰到其中一层，会从另一层上冒出来。',
  },
  '夢境「二重大結界」': {
    zh: '梦境「二重大结界」', motif: 'cage',
    meaning: '「二重」指两层相叠，「大结界」指范围广阔的结界。博丽巫女的职责之一便是维护幻想乡与外界之间的界限。',
  },
  '霊符「夢想封印　散」': {
    zh: '灵符「梦想封印 散」', motif: 'burst',
    meaning: '「梦想」有梦幻之意，「封印」指用法术封住妖力。「散」表示灵力向四方散布。',
  },
  '散霊「夢想封印　寂」': {
    zh: '散灵「梦想封印 寂」', motif: 'burst',
    meaning: '「寂」在日语中可读作 sabi。日本美学用这个字形容历经岁月后显出的古朴与幽静，譬如石灯笼上生出的苔痕。',
  },
  '夢符「封魔陣」': {
    zh: '梦符「封魔阵」', motif: 'cross',
    meaning: '「封魔」是以法术封住妖魔，封魔阵便是博丽巫女为此布下的阵法。',
  },
  '神技「八方鬼縛陣」': {
    zh: '神技「八方鬼缚阵」', motif: 'cross',
    meaning: '「八方」指东、西、南、北和四个斜向，泛指四面八方。「鬼缚阵」是从各方束缚鬼怪的阵法。',
  },
  '神技「八方龍殺陣」': {
    zh: '神技「八方龙杀阵」', motif: 'cross',
    meaning: '「八方」指四正四隅，合起来就是所有方向。「龙杀阵」意为用以屠龙的阵法。',
  },
  '霊符「夢想封印　集」': {
    zh: '灵符「梦想封印 集」', motif: 'ring',
    meaning: '「集」有聚拢、汇合之意。「梦想封印」是博丽巫女的封印术，符名中的「集」指灵力汇聚于一处。',
  },
  '回霊「夢想封印　侘」': {
    zh: '回灵「梦想封印 侘」', motif: 'ring',
    meaning: '「侘」在日语中读作 wabi，原有失意、孤寂之意。在茶道中，它指从朴素清简的事物里体会到的美，譬如粗陶茶碗上未经雕琢的纹理。',
  },
  '境界「二重弾幕結界」': {
    zh: '境界「二重弹幕结界」', motif: 'maze',
    meaning: '「二重」指内外两层。「弹幕结界」指用密集的弹幕划出界限，将内外隔开。',
  },
  '大結界「博麗弾幕結界」': {
    zh: '大结界「博丽弹幕结界」', motif: 'maze',
    meaning: '「博丽」是巫女灵梦的姓氏。博丽大结界将幻想乡与外界隔开，「博丽弹幕结界」则指灵梦以弹幕划出的界域。',
  },
  '神霊「夢想封印　瞬」': {
    zh: '神灵「梦想封印 瞬」', motif: 'star',
    meaning: '「瞬」本指眨眼，引申为极短的时间。灵梦以「瞬」形容这道封印在眨眼间便能完成。',
    pattern: '灵梦在画面上瞬间移动，每到一处就留下一串符札。',
  },

  // ───────── 4 面 B 魔理沙 ─────────
  '魔符「ミルキーウェイ」': {
    zh: '魔符「银河」', origin: 'Milky Way', motif: 'spiral',
    meaning: 'Milky Way 指银河。晴朗的夜晚，银河横贯天空，如同一道乳白色的光带。',
    pattern: '星形的弹排成旋臂，从两侧像银河一样流过画面。',
  },
  '魔空「アステロイドベルト」': {
    zh: '魔空「小行星带」', origin: 'Asteroid Belt', motif: 'spiral',
    meaning: 'Asteroid Belt 指小行星带。太阳系的主小行星带位于火星和木星的轨道之间。',
  },
  '魔符「スターダストレヴァリエ」': {
    zh: '魔符「星尘幻想」', origin: 'Stardust Reverie', motif: 'star',
    meaning: 'Stardust 是星尘，Reverie 是出神时的遐想。合起来有置身漫天星尘中做梦的意味。',
  },
  '黒魔「イベントホライズン」': {
    zh: '黑魔「事件视界」', origin: 'Event Horizon', motif: 'ring',
    meaning: 'Event Horizon 是事件视界。对黑洞而言，这是连光也无法从内部逃出的边界。',
  },
  '恋符「ノンディレクショナルレーザー」': {
    zh: '恋符「非定向光线」', origin: 'Non-Directional Laser', motif: 'beam',
    meaning: 'Non-Directional 意为没有固定的指向，Laser 指激光。符名可译作无定向激光。',
    pattern: '几道激光以魔理沙为中心旋转，同时放出星弹。',
  },
  '恋風「スターライトタイフーン」': {
    zh: '恋风「星光台风」', origin: 'Starlight Typhoon', motif: 'spiral',
    meaning: 'Starlight Typhoon，星光的台风。',
  },
  '恋符「マスタースパーク」': {
    zh: '恋符「极限火花」', origin: 'Master Spark', motif: 'beam',
    meaning: 'Master Spark 是魔理沙的招牌魔炮。Spark 本指火花、电光，中文译名「极限火花」取其威力之大。',
    pattern: '一道占掉大半个画面的光炮朝自机轰过来，持续数秒。',
  },
  '恋心「ダブルスパーク」': {
    zh: '恋心「二重火花」', origin: 'Double Spark', motif: 'beam',
    meaning: 'Double Spark 意为双重的火花。「恋心」指恋慕之情，火花也可用来比喻心动的一瞬。',
  },
  '光符「アースライトレイ」': {
    zh: '光符「地球光」', origin: 'Earthlight Ray', motif: 'beam',
    meaning: 'Earthlight 是地球反射的阳光。月牙初现时，月面背光的部分有时也隐约可见，照亮那里的正是地球光。',
    pattern: '激光从画面下方朝上射，像是从地面照向天空。',
  },
  '光撃「シュート・ザ・ムーン」': {
    zh: '光击「击月」', origin: 'Shoot the Moon', motif: 'beam',
    meaning: 'Shoot the Moon 字面意为射向月亮，英语中也有孤注一掷、力求全胜的意思。',
  },
  '魔砲「ファイナルスパーク」': {
    zh: '魔炮「Final Spark」', origin: 'Final Spark', motif: 'beam',
    meaning: 'Final Spark 意为最后的火花。魔理沙将自己的光之魔法称作魔炮，用火花来形容迸发的强光。',
    pattern: '比极限火花更粗的光炮，几乎填满整个画面。',
  },
  '魔砲「ファイナルマスタースパーク」': {
    zh: '魔炮「Final Master Spark」', origin: 'Final Master Spark', motif: 'beam',
    meaning: '「魔炮」是魔理沙对强力光之魔法的称呼。Master Spark 译作「极限火花」，Final 有最终、压轴之意。',
  },

  // ───────── 5 面 铃仙 ─────────
  '波符「赤眼催眠(マインドシェイカー)」': {
    zh: '波符「赤眼催眠（Mind Shaker）」', origin: 'Mind Shaker', motif: 'ring',
    meaning: 'Mind Shaker 意为摇撼心智之物。铃仙能操纵波长，使直视她红眼的人陷入幻觉，「赤眼催眠」即指这种能力。',
    pattern: '环形弹幕扩散到一半，她的眼睛一闪，所有弹变得半透明并挪了位置，再恢复成实体。',
  },
  '幻波「赤眼催眠(マインドブローイング)」': {
    zh: '幻波「赤眼催眠（Mind Blowing）」', origin: 'Mind Blowing', motif: 'ring',
    meaning: 'Mind Blowing 有令人震撼、目眩神迷之意。「赤眼催眠」指铃仙以红眼扰乱人的感知，使人产生幻觉。',
  },
  '狂符「幻視調律(ビジョナリチューニング)」': {
    zh: '狂符「幻视调律（Visionary Tuning）」', origin: 'Visionary Tuning', motif: 'wave',
    meaning: 'Visionary 是看见幻象的，Tuning 是调音、调频。把人的视觉调到幻象的频率上。',
  },
  '狂視「狂視調律(イリュージョンシーカー)」': {
    zh: '狂视「狂视调律（Illusion Seeker）」', origin: 'Illusion Seeker', motif: 'wave',
    meaning: '「调律」原指校准乐器的音高。「狂视调律」借调音比喻铃仙调乱人的视觉，Illusion Seeker 意为追寻幻象的人。',
  },
  '懶符「生神停止(アイドリングウェーブ)」': {
    zh: '懒符「生神停止（Idling Wave）」', origin: 'Idling Wave', motif: 'cage',
    meaning: '「生神」按音读可读作「せいしん」，与「精神」同音。Idling 指机器空转，Wave 指波。「生神停止」借谐音形容心神停滞、思绪空转。',
  },
  '懶惰「生神停止(マインドストッパー)」': {
    zh: '懒惰「生神停止（Mind Stopper）」', origin: 'Mind Stopper', motif: 'cage',
    meaning: '「生神」通常指活着的神，按音读也可读作「せいしん」，与「精神」同音。Mind Stopper 意为使思维停顿之物，与「精神停止」的读法相合。',
  },
  '散符「真実の月(インビジブルフルムーン)」': {
    zh: '散符「真实之月（Invisible Full Moon）」', origin: 'Invisible Full Moon', motif: 'ring',
    meaning: 'Invisible Full Moon，看不见的满月。真正的月亮被藏了起来，这也是她主题曲的副标题。',
    pattern: '弹幕以她为中心一圈圈扩散，中途整圈消失，再在别处出现。',
  },
  '月眼「月兎遠隔催眠術(テレメスメリズム)」': {
    zh: '月眼「月兔远隔催眠术（Tele-Mesmerism）」', origin: 'Tele-Mesmerism', motif: 'spiral',
    meaning: 'Mesmerism 是催眠术，得名于十八世纪的德国医生梅斯梅尔。Tele- 是远距离。月兔之间本来就能隔空传递心声。',
  },

  // ───────── 6 面 A 永琳 ─────────
  '天丸「壺中の天地」': {
    zh: '天丸「壶中的天地」', motif: 'cage',
    meaning: '出自《后汉书》：卖药的老翁壶公每天收摊后跳进一只壶里，壶中别有一番天地。「丸」是药丸。',
    pattern: '一圈使魔把自机围在中间，一边缩小包围一边朝里放弹。',
  },
  '覚神「神代の記憶」': {
    zh: '觉神「神代的记忆」', motif: 'beam',
    meaning: '「神代」指日本神话中由众神统治的远古时代。「神代的记忆」可理解为八意永琳留存至今的远古记忆。',
  },
  '神符「天人の系譜」': {
    zh: '神符「天人的族谱」', motif: 'beam',
    meaning: '「族谱」是按世代记载家族血缘和传承的谱系。「天人的族谱」便是记载天上诸人世系的家谱。',
    pattern: '激光像族谱的线一样层层分叉。',
  },
  '蘇活「生命遊戯　-ライフゲーム-」': {
    zh: '苏活「生命游戏 -Life Game-」', origin: 'Life Game', motif: 'cage',
    meaning: '数学家康威在 1970 年设计的「生命游戏」：格子里的细胞按简单的规则生灭，却能演化出无穷的花样。',
  },
  '蘇生「ライジングゲーム」': {
    zh: '苏生「Rising Game」', origin: 'Rising Game', motif: 'cage',
    meaning: 'Rising 有起身、复起的意思。「苏生」指恢复生机，Rising Game 可解作让生命重新苏醒的游戏。',
  },
  '操神「オモイカネディバイス」': {
    zh: '操神「思兼装置」', origin: 'Omoikane Device', motif: 'ring',
    meaning: '思兼是日本神话里的智慧之神，全名「八意思兼神」，永琳的姓「八意」就从这里来。天照大神躲进岩洞时，是他想出办法把她引了出来。',
  },
  '神脳「オモイカネブレイン」': {
    zh: '神脑「思兼脑」', origin: 'Omoikane Brain', motif: 'ring',
    meaning: '思兼神是日本神话中以智慧著称的神。天照大神隐入天岩户时，众神请他出谋划策。「思兼脑」借这位神的智慧来形容有「月之头脑」之称的永琳。',
  },
  '天呪「アポロ１３」': {
    zh: '天咒「阿波罗 13」', origin: 'Apollo 13', motif: 'burst',
    meaning: '阿波罗 13 号是 1970 年的登月任务，飞到半路氧气罐爆炸，没能登月，三名宇航员九死一生才回到地球。在月之民看来，这是月亮对地上人的诅咒。',
  },
  '秘術「天文密葬法」': {
    zh: '秘术「天文密葬法」', motif: 'star',
    meaning: '把天上的东西秘密埋葬的法术。她藏起真月亮、切断地上与月亮之间通路的，就是这一类术。',
    pattern: '使魔围住自机，彼此之间连成网，弹从网上射向中间。',
  },
  '禁薬「蓬莱の薬」': {
    zh: '禁药「蓬莱之药」', motif: 'spiral',
    meaning: '蓬莱之药是永琳做出来的不老不死之药。《竹取物语》的结尾，辉夜姬回月亮前把它留给了天皇。喝下它是月之都的重罪，所以叫「禁药」。',
    pattern: '永琳的最后一张符卡，弹幕分成几个阶段，越到后面越快。',
  },

  // ───────── 6 面 B ─────────
  '薬符「壺中の大銀河」': {
    zh: '药符「壶中的大银河」', motif: 'cage',
    meaning: '《后汉书》记载，费长房跟随卖药的老人跳进壶里，才发现壶中另有天地。永琳是药师，她这只小小的药壶里，竟容得下一整条银河。',
  },
  '難題「龍の頸の玉　-五色の弾丸-」': {
    zh: '难题「龙颈之玉 -五色的弹丸-」', motif: 'burst',
    meaning: '《竹取物语》中，辉夜姬要大伴御行取来龙颈上放出五色光芒的宝珠。日语中「玉」和「弾」都可读作 tama，副题「五色的弹丸」便借用了这个谐音。',
    pattern: '五种颜色的弹从辉夜身边成串射出。',
  },
  '神宝「ブリリアントドラゴンバレッタ」': {
    zh: '神宝「Brilliant Dragon Bullet」', origin: 'Brilliant Dragon Bullet', motif: 'burst',
    meaning: 'Brilliant Dragon Bullet 意为光辉的龙之弹。《竹取物语》中，辉夜姬向求婚者索取的龙颈宝珠能放出五色光芒。',
  },
  '難題「仏の御石の鉢　-砕けぬ意思-」': {
    zh: '难题「佛的御石之钵 -不碎的意志-」', motif: 'beam',
    meaning: '《竹取物语》中，辉夜姬请石作皇子去天竺取释迦牟尼用过的石钵。副题「不碎的意志」里的「意志」与「石」在日语中同读作 ishi。',
    pattern: '石钵向四周放出激光。',
  },
  '神宝「ブディストダイアモンド」': {
    zh: '神宝「Buddhist Diamond」', origin: 'Buddhist Diamond', motif: 'beam',
    meaning: 'Buddhist Diamond 意为佛门的金刚石。佛教常以金刚比喻坚不可摧之物，也用它比喻能破除烦恼的智慧。',
  },
  '難題「火鼠の皮衣　-焦れぬ心-」': {
    zh: '难题「火鼠的皮衣 -不焦躁的内心-」', motif: 'wave',
    meaning: '《竹取物语》中，辉夜姬向阿倍御主人索取火鼠的皮衣。相传这种衣服投入火中也不会烧焦。副题借「焦」字兼指衣裳受火与人心焦躁。',
    pattern: '火焰状的弹幕成片烧过来。',
  },
  '神宝「サラマンダーシールド」': {
    zh: '神宝「Salamander Shield」', origin: 'Salamander Shield', motif: 'wave',
    meaning: 'Salamander 是欧洲传说中能栖身火焰的火蜥蜴。Shield 意为盾牌，「火蜥蜴之盾」便有抵御烈火之意。',
  },
  '難題「燕の子安貝　-永命線-」': {
    zh: '难题「燕的子安贝 -永命线-」', motif: 'beam',
    meaning: '《竹取物语》中，辉夜姬请石上麻吕从燕巢中取来子安贝。子安贝是旧时用来祈求平安生产的宝螺。「永命线」指长得没有尽头的生命线。',
  },
  '神宝「ライフスプリングインフィニティ」': {
    zh: '神宝「Life Spring Infinity」', origin: 'Life Spring Infinity', motif: 'beam',
    meaning: 'Life Spring 可理解为生命之泉，Infinity 意为无穷。符名描绘的是泉水长流不竭、生命生生不息的景象。',
  },
  '難題「蓬莱の弾の枝　-虹色の弾幕-」': {
    zh: '难题「蓬莱的弹枝 -虹色的弹幕-」', motif: 'rain',
    meaning: '《竹取物语》中，辉夜姬请车持皇子取来蓬莱山的玉枝。那棵树银根金茎，结着白玉果实。日语中「弾」与「玉」都可读作 tama，「弹枝」便借用了这个谐音。',
    pattern: '七种颜色的弹排成一行行，像结在枝上的果实一样落下。',
  },
  '神宝「蓬莱の玉の枝　-夢色の郷-」': {
    zh: '神宝「蓬莱的玉枝 -梦色之乡-」', motif: 'rain',
    meaning: '《竹取物语》记载，东海的蓬莱山上有一棵树，根是银的，茎是金的，果实是白玉。辉夜姬要车持皇子取来的「玉枝」，正是这棵树的一枝。',
  },
  '「永夜返し」': {
    zh: '「永夜返」', motif: 'maze',
    meaning: '「永夜返」指辉夜解开使夜晚停滞的法术，让时间重新流动。「初月」「三日月」「上弦」「待宵」写的是月亮从初现到将圆的变化。',
    pattern: '撑不过去也不会输，时间一到，夜就亮了。',
  },

  // ───────── Extra ─────────
  '旧史「旧秘境史　-オールドヒストリー-」': {
    zh: '旧史「旧秘境史 -Old History-」', origin: 'Old History', motif: 'cross',
    meaning: '「秘境」指与外界隔绝、少有人知的地方。Old History 意为旧日的历史，指慧音所守护的幻想乡往事。',
  },
  '転世「一条戻り橋」': {
    zh: '转世「一条戾桥」', motif: 'wave',
    meaning: '一条戾桥是京都堀川上的一座桥。传说有位僧人在桥上赶上了父亲的出殡队伍，一番祈祷，亡父竟然暂时活了过来，桥因此得名「戾」，也就是「返回」。阴阳师安倍晴明把式神藏在这座桥下。',
    pattern: '弹飞出去之后会掉头往回走。',
  },
  '新史「新幻想史　-ネクストヒストリー-」': {
    zh: '新史「新幻想史 -Next History-」', origin: 'Next History', motif: 'cross',
    meaning: '满月之夜，慧音会化身白泽，拥有创造历史的能力。Next History 可解作尚待书写的历史，「新幻想史」指幻想乡由此展开的新篇章。',
  },
  '時効「月のいはかさの呪い」': {
    zh: '时效「月岩笠的诅咒」', motif: 'knives',
    meaning: '月岩笠是《竹取物语》中奉天皇之命到富士山焚毁不死药的使者。在妹红的回忆中，她在山上杀死了月岩笠，夺走了不死药。「时效」借追诉罪行的期限，点出这桩旧事已过去千余年。',
  },
  '不死「火の鳥　-鳳翼天翔-」': {
    zh: '不死「火鸟 -凤翼天翔-」', motif: 'fan',
    meaning: '「火鸟」是手冢治虫的漫画《火之鸟》，讲的正是一代代人追求不死鸟之血的故事。「凤翼天翔」是漫画《圣斗士星矢》里凤凰座一辉的绝招。',
    pattern: '火焰聚成凤凰的形状，一只接一只朝自机飞来。',
  },
  '藤原「滅罪寺院傷」': {
    zh: '藤原「灭罪寺院伤」', motif: 'cross',
    meaning: '奈良的法华寺全称「法华灭罪之寺」，建在藤原不比等的宅邸旧址上。妹红姓藤原，一般认为她的父亲就是以不比等为原型的。',
  },
  '不死「徐福時空」': {
    zh: '不死「徐福时空」', motif: 'spiral',
    meaning: '徐福是秦朝的方士，奉秦始皇之命带着童男童女出海寻找蓬莱的不死药，一去不回。传说他到了日本。',
  },
  '滅罪「正直者の死」': {
    zh: '灭罪「正直者之死」', motif: 'beam',
    meaning: '「灭罪」指消除罪业，「正直者」指诚实的人。ZUN 的音乐专辑《蓬莱人形》初版附有一则故事，讲一群自称正直者的人误入乐园，接连死去。',
    pattern: '一道激光横扫过来。老老实实一路躲的人会被它扫到，要反着来，迎着激光穿过去才行。符名说的就是这个机关。',
  },
  '虚人「ウー」': {
    zh: '虚人「无」', motif: 'ring',
    meaning: '「ウー」一般认为是汉字「无」的中文读音。虚空之人，一无所有。',
  },
  '不滅「フェニックスの尾」': {
    zh: '不灭「不死鸟之尾」', origin: 'Phoenix', motif: 'burst',
    meaning: '不死鸟的尾羽。《最终幻想》系列里，让倒下的同伴复活的道具就叫这个名字。',
  },
  '蓬莱「凱風快晴　-フジヤマヴォルケイノ-」': {
    zh: '蓬莱「凯风快晴 -Fujiyama Volcano-」', origin: 'Fujiyama Volcano', motif: 'burst',
    meaning: '「凯风快晴」是葛饰北斋《富岳三十六景》里的一幅，画的是晨光里通红的富士山，俗称「赤富士」。副题是「富士山火山」。富士山是烧掉不死药的地方。',
    pattern: '红色的弹在自机附近接连炸开，像火山喷发。',
  },
  '「パゼストバイフェニックス」': {
    zh: '「不死鸟附体」', origin: 'Possessed by Phoenix', motif: 'cage',
    meaning: 'Possessed by Phoenix，被不死鸟附身。',
    pattern: '妹红从画面上消失，附在自机身上，弹幕就从自机所在的位置冒出来。打不到她，只能撑到时间结束。',
  },
  '「蓬莱人形」': {
    zh: '「蓬莱人形」', motif: 'spiral',
    meaning: '蓬莱是传说中藏有不死药的仙山。「人形」在日语中指人偶。藤原妹红服下蓬莱之药，仍有人的形貌，却已不老不死，因而有「蓬莱人形」之称。',
  },
  '「インペリシャブルシューティング」': {
    zh: '「Imperishable Shooting」', origin: 'Imperishable Shooting', motif: 'ring',
    meaning: 'Imperishable 意为不朽的、永不消逝的，Shooting 指射击。永夜抄的英文副标题 Imperishable Night 也以这个词形容长夜。',
    pattern: '妹红的最后一张符卡，只能撑到时间结束。她一次次炸成碎片，又一次次复活，每复活一次弹幕就换一种。',
  },

  // ───────── Last Word ─────────
  '「季節外れのバタフライストーム」': {
    zh: '「不合季节的蝴蝶风暴」', origin: 'Butterfly Storm', motif: 'burst',
    meaning: '「不合季节」指事物出现在时令之外。秋意渐浓的夜里，蝴蝶竟成群飞起，如同一场突如其来的风暴。',
  },
  '「ブラインドナイトバード」': {
    zh: '「盲目的夜雀」', origin: 'Blind Nightbird', motif: 'ring',
    meaning: 'Blind Nightbird 字面意为失明的夜鸟。相传夜雀的歌声会使人在黑夜中看不见东西，米斯蒂娅正是这样的夜雀。',
  },
  '「日出づる国の天子」': {
    zh: '「日出国之天子」', motif: 'beam',
    meaning: '「日出国之天子」取自《隋书·倭国传》记载的国书。国书以「日出处天子」自称，以「日没处天子」称隋帝，借日出日落指两国所在的东方和西方。',
  },
  '「幻朧月睨(ルナティックレッドアイズ)」': {
    zh: '「幻胧月睨（Lunatic Red Eyes）」', origin: 'Lunatic Red Eyes', motif: 'ring',
    meaning: '「睨」指斜眼看人。Lunatic 有疯狂之意，词源与拉丁语中表示月亮的 luna 有关。月兔铃仙能以一双红眼扰乱人的感知，「幻胧月睨」把月色、幻觉和目光连在了一起。',
  },
  '「天網蜘網捕蝶の法」': {
    zh: '「天网蛛网捕蝶之法」', motif: 'cage',
    meaning: '「天网」指笼罩天地、无处可逃的大网。「蛛网捕蝶」取蜘蛛结网捕捉蝴蝶的形象，形容法术布下的罗网之密。',
    pattern: '激光织成一张密网，自机像蝴蝶一样被困在网眼里。',
  },
  '「蓬莱の樹海」': {
    zh: '「蓬莱的树海」', motif: 'rain',
    meaning: '「蓬莱」是传说中仙人居住的海上神山。「树海」形容森林连绵不绝，如同大海，也让人联想到富士山麓的青木原树海。',
  },
  '「フェニックス再誕」': {
    zh: '「不死鸟重生」', origin: 'Phoenix', motif: 'fan',
    meaning: '不死鸟是传说中能从火焰与灰烬中重生的神鸟。妹红服过蓬莱之药，拥有不老不死之身。',
  },
  '「エンシェントデューパー」': {
    zh: '「远古的骗术」', origin: 'Ancient Duper', motif: 'beam',
    meaning: 'Ancient Duper 意为远古的骗子。《古事记》里的因幡白兔哄骗海中的「和邇」排成一列，声称要数清它们的数目，自己却踩着它们的背渡过了海。',
  },
  '「無何有浄化」': {
    zh: '「无何有净化」', motif: 'burst',
    meaning: '「无何有之乡」出自《庄子·逍遥游》，指空无一物的广阔境地。「无何有净化」可理解为将万物洗净，归于空无。',
  },
  '「夢想天生」': {
    zh: '「梦想天生」', motif: 'star',
    meaning: '「夢想天生」与日语的「無想転生」同音，后者是漫画《北斗神拳》中的奥义。灵梦天生能在空中飞翔，施展此术时甚至能从一切事物的束缚中浮离。',
  },
  '「ブレイジングスター」': {
    zh: '「Blazing Star」', origin: 'Blazing Star', motif: 'beam',
    meaning: 'Blazing Star 意为燃烧的星，也可用来指彗星。魔理沙骑着扫帚划过夜空，正像一颗拖着光尾的彗星。',
  },
  '「デフレーションワールド」': {
    zh: '「Deflation World」', origin: 'Deflation World', motif: 'knives',
    meaning: 'Deflation 有收缩之意，Deflation World 可理解为收缩的世界。咲夜能操纵时间，这里的收缩也可以理解为时间间隔的压缩。',
  },
  '「待宵反射衛星斬」': {
    zh: '「待宵反射卫星斩」', motif: 'cross',
    meaning: '「待宵」指等待明月升起的夜晚，尤指农历八月十四、中秋前夜。月亮是地球的卫星，月光来自它反射的阳光。',
  },
  '「グランギニョル座の怪人」': {
    zh: '「Grand Guignol 座的怪人」', origin: 'Grand Guignol', motif: 'ring',
    meaning: 'Grand Guignol 是巴黎一家以恐怖剧闻名的剧场，名字来自法国木偶戏的主角吉尼奥尔。「座」在日语中可指剧场。整个题名让人联想到《歌剧魅影》的日文名《オペラ座の怪人》。',
  },
  '「スカーレットディスティニー」': {
    zh: '「Scarlet Destiny」', origin: 'Scarlet Destiny', motif: 'knives',
    meaning: 'Scarlet 意为绯红，也是蕾米莉亚的姓氏。Destiny 是命运，点出这位吸血鬼操纵命运的能力。',
  },
  '「西行寺無余涅槃」': {
    zh: '「西行寺无余涅槃」', motif: 'fan',
    meaning: '「西行寺」是幽幽子的姓氏。「无余涅槃」是佛教用语，指烦恼已尽，今生的身心也已止息，不再受生死轮回之苦。',
  },
  '「深弾幕結界　-夢幻泡影-」': {
    zh: '「深弹幕结界 -梦幻泡影-」', motif: 'maze',
    meaning: '「结界」是以法术划出的界域，八云紫以重重弹幕构成这道结界。「梦幻泡影」出自《金刚经》中的「一切有为法，如梦幻泡影」。梦境、幻象、水泡和影子都难以长久留驻，佛经借此说明世间事物的无常。',
  },
};

const bomb = (
  no: string, owner: string, ja: string, zh: string, stage: string, motif: CardNote['motif'], meaning: string, origin?: string,
): ExtraCard => ({ no, owner, ja, zh, origin, stage, group: '自机', place: 'before', motif, meaning });

const extras: ExtraCard[] = [
  bomb('P1', 'reimu', '霊符「夢想妙珠」', '灵符「梦想妙珠」', '符卡', 'burst', '「妙珠」有神奇宝珠的意思。博丽巫女以阴阳玉为宝物，「梦想妙珠」便有梦中宝珠的意味。'),
  bomb('P2', 'reimu', '神霊「夢想封印　瞬」', '神灵「梦想封印 瞬」', 'Last Spell', 'star', '「梦想封印」是灵梦封住妖魔的法术。「瞬」指眨眼的工夫，形容封印在一瞬间完成。'),
  bomb('P3', 'yukari', '境符「四重結界」', '境符「四重结界」', '符卡', 'cage', '「四重」是四层相叠。结界是用法术划出的界域，内外共有四层界限。'),
  bomb('P4', 'yukari', '境界「永夜四重結界」', '境界「永夜四重结界」', 'Last Spell', 'cage', '「永夜」指迟迟不见天明的夜晚。「四重结界」是八云紫所设的四层界限。'),
  bomb('P5', 'marisa', '恋符「マスタースパーク」', '恋符「极限火花」', '符卡', 'beam', 'Master 有高手、大师之意，Spark 指火花或电火花。Master Spark 是魔理沙为自己的魔法光炮所取的名字。', 'Master Spark'),
  bomb('P6', 'marisa', '魔砲「ファイナルスパーク」', '魔炮「Final Spark」', 'Last Spell', 'beam', 'Final Spark 意为最后的火花。Spark 既可指火星，也可指放电时迸发的电光。', 'Final Spark'),
  bomb('P7', 'alice', '魔符「アーティフルサクリファイス」', '魔符「Artful Sacrifice」', '符卡', 'burst', 'Artful Sacrifice 意为巧妙的牺牲。爱丽丝以自己操纵的人偶作祭品，借此施展魔法。', 'Artful Sacrifice'),
  bomb('P8', 'alice', '魔操「リターンイナニメトネス」', '魔操「Return Inanimateness」', 'Last Spell', 'burst', 'Inanimateness 指没有生命的状态。人偶受魔法驱使时宛如活物，魔法一解，便又成了无生命之物。', 'Return Inanimateness'),
  bomb('P9', 'sakuya', '幻符「殺人ドール」', '幻符「杀人人偶」', '符卡', 'knives', '「杀人人偶」指能自行行凶的人偶。Doll 是洋娃娃，和「杀人」连在一起，便有了恐怖故事的意味。'),
  bomb('P10', 'sakuya', '幻葬「夜霧の幻影殺人鬼」', '幻葬「夜雾的幻影杀人鬼」', 'Last Spell', 'knives', '夜雾里的幻影杀人鬼，让人想到雾都伦敦的开膛手杰克。'),
  bomb('P11', 'remilia', '紅符「不夜城レッド」', '红符「不夜城 Red」', '符卡', 'cross', '「不夜城」指入夜后仍灯火通明的城市。Red 是红色，正是吸血鬼蕾米莉亚所居红魔馆的颜色。', 'Red'),
  bomb('P12', 'remilia', '紅魔「スカーレットデビル」', '红魔「Scarlet Devil」', 'Last Spell', 'cross', 'Scarlet Devil 意为绯红的恶魔。Scarlet 既是绯红色，也是红魔馆的主人蕾米莉亚的姓氏。', 'Scarlet Devil'),
  bomb('P13', 'youmu', '人符「現世斬」', '人符「现世斩」', '符卡', 'knives', '佛教以过去、现在、未来为三世，「现世」指今生。「现世斩」即斩断尘世牵绊的一剑。'),
  bomb('P14', 'youmu', '人鬼「未来永劫斬」', '人鬼「未来永劫斩」', 'Last Spell', 'knives', '「未来永劫」指从今往后无穷无尽的岁月。「劫」是佛教用来计量极漫长时间的单位。'),
  bomb('P15', 'yuyuko', '死符「ギャストリドリーム」', '死符「Ghastly Dream」', '符卡', 'fan', 'Ghastly Dream，可怖的梦。', 'Ghastly Dream'),
  bomb('P16', 'yuyuko', '死蝶「華胥の永眠」', '死蝶「华胥的永眠」', 'Last Spell', 'fan', '华胥出自《列子》：黄帝白天睡觉，梦游华胥国，那里的人无忧无虑。「华胥之梦」后来就指美梦。在美梦里长眠不醒。'),
];

// 永夜返的副题包含五个独立波次。每组只应出现一次 E/N/H/L。
const watches = ['月相','子时','丑时','寅时','天明'];
export const spellcards: SpellCard[] = buildCards(raw, ranges, notes, extras)
  .flatMap(card => card.id !== '172' ? [card] : watches.map((watch,i) => {
    const no=172+4*i;
    return {...card,id:String(no),label:'No. '+no+'–'+(no+3),zh:'「永夜返」· '+watch,
      meaning:i===0?card.meaning:[
        '', '「永夜返」指辉夜让停滞的夜晚重新流动。子时以午夜为中心，约当晚上十一点到次日凌晨一点。副题将这段时间分作四刻。',
        '「永夜返」指辉夜让停滞的夜晚重新流动。丑时约当凌晨一点到三点。日本怪谈中常说的「丑三つ時」，就是把丑时四等分后的第三段。',
        '「永夜返」指辉夜让停滞的夜晚重新流动。寅时约当凌晨三点到五点，正是夜色将尽、天光将起的时分。',
        '「永夜返」指辉夜让停滞的夜晚重新流动。「朝雾」「黎明」「启明星」都是拂晓时分的景象。「世明け」与日语中表示天明的「夜明け」读音相同，也有世间重见光明之意。'
      ][i]};
  }))
  .map(card => {
    const preview = `th08-${card.id}` as const;
    const player = card.id.startsWith('P');
    const part = player ? 0 : record(preview,raw[Number(card.id)-1].lv[0])[1];
    const guide = player ? playerPatterns[Number(card.id.slice(1))-1] : patterns[part-1];
    if (!guide) throw new Error('缺少弹幕说明 ' + preview);
    const pattern = part >= 46 && part <= 50 ? guide : card.pattern ?? guide;
    return { ...card, preview, pattern };
  });
