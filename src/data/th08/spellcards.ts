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
    meaning: '地面上的流星，说的是萤火虫拖着光飞过的样子。道中 Boss 战的符卡，只在 Hard 出现。',
  },
  '蛍符「地上の彗星」': {
    zh: '萤符「地上的彗星」', motif: 'rain',
    meaning: '流星升格成了彗星。Lunatic 难度的版本。',
  },
  '灯符「ファイヤフライフェノメノン」': {
    zh: '灯符「萤光现象」', origin: 'Firefly Phenomenon', motif: 'ring',
    meaning: 'Firefly Phenomenon，萤火虫现象。',
  },
  '蠢符「リトルバグ」': {
    zh: '蠢符「小虫」', origin: 'Little Bug', motif: 'burst',
    meaning: 'Little Bug，小虫子。「蠢」字上面是春，下面是两只虫，本义是虫子在春天里蠕动。这一组符卡每升一个难度，名字就大一号。',
  },
  '蠢符「リトルバグストーム」': {
    zh: '蠢符「小虫风暴」', origin: 'Little Bug Storm', motif: 'burst',
    meaning: '小虫聚成了风暴。Normal 难度的版本。',
  },
  '蠢符「ナイトバグストーム」': {
    zh: '蠢符「夜虫风暴」', origin: 'Nightbug Storm', motif: 'spiral',
    meaning: 'Nightbug 是她的姓。Hard 难度的版本。',
  },
  '蠢符「ナイトバグトルネード」': {
    zh: '蠢符「夜虫龙卷」', origin: 'Nightbug Tornado', motif: 'spiral',
    meaning: '风暴升格成了龙卷风。Lunatic 难度的版本。',
  },
  '隠蟲「永夜蟄居」': {
    zh: '隐虫「永夜蛰居」', motif: 'ring',
    meaning: '蛰居是虫子躲在土里过冬，也指人闭门不出。永远不亮的夜里，虫子藏了起来。',
  },

  // ───────── 2 面 米斯蒂娅 ─────────
  '声符「梟の夜鳴声」': {
    zh: '声符「枭的夜鸣声」', motif: 'wave',
    meaning: '猫头鹰在夜里的叫声。道中 Boss 战的符卡。',
  },
  '声符「木菟咆哮」': {
    zh: '声符「木菟咆哮」', motif: 'wave',
    meaning: '木菟是头上长着两撮耳羽的猫头鹰，也就是角鸮。上一张在 Hard 以上的替代。',
  },
  '蛾符「天蛾の蠱道」': {
    zh: '蛾符「天蛾的蛊道」', motif: 'spiral',
    meaning: '天蛾是一类飞得很快的大蛾，日语名里带个「雀」字。蛊道是用毒虫下咒的巫术。',
  },
  '毒符「毒蛾の鱗粉」': {
    zh: '毒符「毒蛾的鳞粉」', motif: 'burst',
    meaning: '毒蛾翅膀上的鳞粉。蛾符在 Hard 下的替代。',
  },
  '猛毒「毒蛾の暗闇演舞」': {
    zh: '猛毒「毒蛾的黑暗演舞」', motif: 'burst',
    meaning: '毒蛾在黑暗里起舞。蛾符在 Lunatic 下的替代。',
  },
  '鷹符「イルスタードダイブ」': {
    zh: '鹰符「祸延疾冲」', origin: 'Ill-Starred Dive', motif: 'knives',
    meaning: 'Ill-starred 是命途多舛、注定倒霉。带来厄运的俯冲。',
  },
  '夜盲「夜雀の歌」': {
    zh: '夜盲「夜雀之歌」', motif: 'ring',
    meaning: '听了夜雀的歌就会得夜盲，这是她的看家本领。',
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
    meaning: '产灵是神道里生成万物的灵力，日本神话开头出现的造化之神名字里就有这两个字。First Pyramid，最初的金字塔。道中 Boss 战的符卡。',
    pattern: '使魔排成三角形，沿着三条边放弹。',
  },
  '始符「エフェメラリティ137」': {
    zh: '始符「短命的 137」', origin: 'Ephemerality 137', motif: 'burst',
    meaning: 'Ephemerality 是短暂、无常。137 是《古事记》里初代天皇神武天皇的享年。慧音的符卡从这里开始，讲的是一部日本史。',
  },
  '野符「武烈クライシス」': {
    zh: '野符「武烈的危机」', origin: 'Crisis', motif: 'cross',
    meaning: '这一组的四张讲的是皇统的四次危机。武烈天皇是五世纪末的天皇，史书说他暴虐，死后没有子嗣，皇位差点断了传承。',
  },
  '野符「将門クライシス」': {
    zh: '野符「将门的危机」', origin: 'Crisis', motif: 'cross',
    meaning: '平将门是十世纪的关东武将，起兵占据关东后自称「新皇」，两个月后兵败身死。Normal 难度的版本。',
  },
  '野符「義満クライシス」': {
    zh: '野符「义满的危机」', origin: 'Crisis', motif: 'cross',
    meaning: '足利义满是室町幕府的第三代将军，权势压过天皇，有一种说法认为他打算让自己的儿子继承皇位。Hard 难度的版本。',
  },
  '野符「GHQクライシス」': {
    zh: '野符「GHQ 的危机」', origin: 'Crisis', motif: 'cross',
    meaning: 'GHQ 是二战后占领日本的盟军总司令部。当时天皇制是存是废，一度悬而未决。Lunatic 难度的版本。',
  },
  '国符「三種の神器　剣」': {
    zh: '国符「三种神器 剑」', motif: 'knives',
    meaning: '三种神器是日本皇位的信物：草薙剑、八尺琼勾玉、八咫镜。Easy 难度是剑。',
  },
  '国符「三種の神器　玉」': {
    zh: '国符「三种神器 玉」', motif: 'ring',
    meaning: '三种神器里的八尺琼勾玉。Normal 难度的版本。',
  },
  '国符「三種の神器　鏡」': {
    zh: '国符「三种神器 镜」', motif: 'beam',
    meaning: '三种神器里的八咫镜。Hard 难度的版本。',
  },
  '国体「三種の神器　郷」': {
    zh: '国体「三种神器 乡」', motif: 'star',
    meaning: '剑、玉、镜之后是「乡」，也就是幻想乡。「国体」是日本战前的用语，指以天皇为中心的国家体制。Lunatic 难度的版本。',
  },
  '終符「幻想天皇」': {
    zh: '终符「幻想天皇」', motif: 'beam',
    meaning: '从「始符」讲到了「终符」。幻想中的天皇。',
  },
  '虚史「幻想郷伝説」': {
    zh: '虚史「幻想乡传说」', motif: 'beam',
    meaning: '虚构的历史。终符在 Hard 以上的替代。能吃掉历史、编写历史的人，把幻想乡的传说写成了史书。',
  },
  '未来「高天原」': {
    zh: '未来「高天原」', motif: 'spiral',
    meaning: '高天原是日本神话里天上诸神居住的地方。讲完了过去，最后一张符卡的前缀是「未来」。',
  },

  // ───────── 4 面 A 灵梦 ─────────
  '夢符「二重結界」': {
    zh: '梦符「二重结界」', motif: 'cage',
    meaning: '里外两层的结界。上一作里这是灵梦当自机时的 Bomb，这回她当了 Boss，照样拿出来用。',
    pattern: '画面上套着里外两层方形结界，弹碰到其中一层，会从另一层上冒出来。',
  },
  '夢境「二重大結界」': {
    zh: '梦境「二重大结界」', motif: 'cage',
    meaning: '二重结界在 Hard 以上的版本，「梦符」升格成了「梦境」。',
  },
  '霊符「夢想封印　散」': {
    zh: '灵符「梦想封印 散」', motif: 'burst',
    meaning: '梦想封印的扩散版。',
  },
  '散霊「夢想封印　寂」': {
    zh: '散灵「梦想封印 寂」', motif: 'burst',
    meaning: '「散」在 Hard 以上的版本。后面那张「集」的高难度版叫「侘」，两个字合起来是日本美学里的「侘寂」。',
  },
  '夢符「封魔陣」': {
    zh: '梦符「封魔阵」', motif: 'cross',
    meaning: '封住妖魔的结界阵，从红魔乡起就是她的 Bomb。',
  },
  '神技「八方鬼縛陣」': {
    zh: '神技「八方鬼缚阵」', motif: 'cross',
    meaning: '从八个方向把鬼捆住的阵。封魔阵在 Hard 下的替代。',
  },
  '神技「八方龍殺陣」': {
    zh: '神技「八方龙杀阵」', motif: 'cross',
    meaning: '从缚鬼升格到了杀龙。封魔阵在 Lunatic 下的替代。',
  },
  '霊符「夢想封印　集」': {
    zh: '灵符「梦想封印 集」', motif: 'ring',
    meaning: '梦想封印的集中版。',
  },
  '回霊「夢想封印　侘」': {
    zh: '回灵「梦想封印 侘」', motif: 'ring',
    meaning: '「集」在 Hard 以上的版本。和前面的「寂」凑成「侘寂」。',
  },
  '境界「二重弾幕結界」': {
    zh: '境界「二重弹幕结界」', motif: 'maze',
    meaning: '把二重结界和八云紫的「弹幕结界」合在了一起。',
  },
  '大結界「博麗弾幕結界」': {
    zh: '大结界「博丽弹幕结界」', motif: 'maze',
    meaning: '冠上了博丽之名的弹幕结界。隔开幻想乡和外界的那道结界就叫「博丽大结界」。上一张在 Hard 以上的替代。',
  },
  '神霊「夢想封印　瞬」': {
    zh: '神灵「梦想封印 瞬」', motif: 'star',
    meaning: '梦想封印的「瞬」。灵梦的最后一张符卡，也是她当自机时 Last Spell 的名字。',
    pattern: '灵梦在画面上瞬间移动，每到一处就留下一串符札。',
  },

  // ───────── 4 面 B 魔理沙 ─────────
  '魔符「ミルキーウェイ」': {
    zh: '魔符「银河」', origin: 'Milky Way', motif: 'spiral',
    meaning: 'Milky Way，银河。魔理沙当 Boss 时的符卡是一整套天文名词。',
    pattern: '星形的弹排成旋臂，从两侧像银河一样流过画面。',
  },
  '魔空「アステロイドベルト」': {
    zh: '魔空「小行星带」', origin: 'Asteroid Belt', motif: 'spiral',
    meaning: 'Asteroid Belt，火星和木星轨道之间的小行星带。银河在 Hard 以上的替代。',
  },
  '魔符「スターダストレヴァリエ」': {
    zh: '魔符「星尘幻想」', origin: 'Stardust Reverie', motif: 'star',
    meaning: '从红魔乡起就是她的 Bomb。Stardust 是星尘，Reverie 是白日梦。',
  },
  '黒魔「イベントホライズン」': {
    zh: '黑魔「事件视界」', origin: 'Event Horizon', motif: 'ring',
    meaning: 'Event Horizon，事件视界：黑洞周围的那道边界，越过它，连光也出不来。星尘幻想在 Hard 以上的替代。',
  },
  '恋符「ノンディレクショナルレーザー」': {
    zh: '恋符「非定向光线」', origin: 'Non-Directional Laser', motif: 'beam',
    meaning: '不朝固定方向的激光。',
    pattern: '几道激光以魔理沙为中心旋转，同时放出星弹。',
  },
  '恋風「スターライトタイフーン」': {
    zh: '恋风「星光台风」', origin: 'Starlight Typhoon', motif: 'spiral',
    meaning: 'Starlight Typhoon，星光的台风。上一张在 Hard 以上的替代。',
  },
  '恋符「マスタースパーク」': {
    zh: '恋符「极限火花」', origin: 'Master Spark', motif: 'beam',
    meaning: '她的招牌光炮。这回轮到玩家来躲。',
    pattern: '一道占掉大半个画面的光炮朝自机轰过来，持续数秒。',
  },
  '恋心「ダブルスパーク」': {
    zh: '恋心「二重火花」', origin: 'Double Spark', motif: 'beam',
    meaning: 'Double Spark，两道极限火花。Hard 以上的版本。',
  },
  '光符「アースライトレイ」': {
    zh: '光符「地球光」', origin: 'Earthlight Ray', motif: 'beam',
    meaning: 'Earthlight 是地球反射的阳光：站在月面上看到的「地球的光」。红魔乡里露米娅有一张「月光」，这一张反过来了。',
    pattern: '激光从画面下方朝上射，像是从地面照向天空。',
  },
  '光撃「シュート・ザ・ムーン」': {
    zh: '光击「击月」', origin: 'Shoot the Moon', motif: 'beam',
    meaning: 'Shoot the Moon 字面是「射月亮」，在英语里是孤注一掷、志在必得的意思。在这个找月亮的夜晚，再贴切不过。地球光在 Hard 以上的替代。',
  },
  '魔砲「ファイナルスパーク」': {
    zh: '魔炮「Final Spark」', origin: 'Final Spark', motif: 'beam',
    meaning: '最终的火花。魔理沙的最后一张符卡，也是她当自机时 Last Spell 的名字。',
    pattern: '比极限火花更粗的光炮，几乎填满整个画面。',
  },
  '魔砲「ファイナルマスタースパーク」': {
    zh: '魔炮「Final Master Spark」', origin: 'Final Master Spark', motif: 'beam',
    meaning: 'Lunatic 难度的版本，名字里把 Master 加了回去。',
  },

  // ───────── 5 面 铃仙 ─────────
  '波符「赤眼催眠(マインドシェイカー)」': {
    zh: '波符「赤眼催眠（Mind Shaker）」', origin: 'Mind Shaker', motif: 'ring',
    meaning: '铃仙的符卡都是汉字名后面跟一个片假名的读法。Mind Shaker，摇撼心智。她的能力是操纵「波」，所以前缀是波符。',
    pattern: '环形弹幕扩散到一半，她的眼睛一闪，所有弹变得半透明并挪了位置，再恢复成实体。',
  },
  '幻波「赤眼催眠(マインドブローイング)」': {
    zh: '幻波「赤眼催眠（Mind Blowing）」', origin: 'Mind Blowing', motif: 'ring',
    meaning: 'Mind Blowing，令人头晕目眩。Hard 以上的版本。',
  },
  '狂符「幻視調律(ビジョナリチューニング)」': {
    zh: '狂符「幻视调律（Visionary Tuning）」', origin: 'Visionary Tuning', motif: 'wave',
    meaning: 'Visionary 是看见幻象的，Tuning 是调音、调频。把人的视觉调到幻象的频率上。',
  },
  '狂視「狂視調律(イリュージョンシーカー)」': {
    zh: '狂视「狂视调律（Illusion Seeker）」', origin: 'Illusion Seeker', motif: 'wave',
    meaning: 'Illusion Seeker，追寻幻象的人。Hard 以上的版本。',
  },
  '懶符「生神停止(アイドリングウェーブ)」': {
    zh: '懒符「生神停止（Idling Wave）」', origin: 'Idling Wave', motif: 'cage',
    meaning: 'Idling 是空转、怠速。让人的精神停下来的波。',
  },
  '懶惰「生神停止(マインドストッパー)」': {
    zh: '懒惰「生神停止（Mind Stopper）」', origin: 'Mind Stopper', motif: 'cage',
    meaning: 'Mind Stopper，让心智停转。Hard 以上的版本。',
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
    meaning: '出自《后汉书》：卖药的老翁壶公每天收摊后跳进一只壶里，壶中别有一番天地。「丸」是药丸。药师的第一张符卡。',
    pattern: '一圈使魔把自机围在中间，一边缩小包围一边朝里放弹。',
  },
  '覚神「神代の記憶」': {
    zh: '觉神「神代的记忆」', motif: 'beam',
    meaning: '神代是日本神话里人皇出现之前、由神统治的时代。永琳的年纪足够记得那时候的事。',
  },
  '神符「天人の系譜」': {
    zh: '神符「天人的族谱」', motif: 'beam',
    meaning: '天上之人的家谱。上一张在 Hard 以上的替代。',
    pattern: '激光像族谱的线一样层层分叉。',
  },
  '蘇活「生命遊戯　-ライフゲーム-」': {
    zh: '苏活「生命游戏 -Life Game-」', origin: 'Life Game', motif: 'cage',
    meaning: '数学家康威在 1970 年设计的「生命游戏」：格子里的细胞按简单的规则生灭，却能演化出无穷的花样。',
  },
  '蘇生「ライジングゲーム」': {
    zh: '苏生「Rising Game」', origin: 'Rising Game', motif: 'cage',
    meaning: 'Rising 是升起、复苏。生命游戏在 Hard 以上的替代。',
  },
  '操神「オモイカネディバイス」': {
    zh: '操神「思兼装置」', origin: 'Omoikane Device', motif: 'ring',
    meaning: '思兼是日本神话里的智慧之神，全名「八意思兼神」，永琳的姓「八意」就从这里来。天照大神躲进岩洞时，是他想出办法把她引了出来。',
  },
  '神脳「オモイカネブレイン」': {
    zh: '神脑「思兼脑」', origin: 'Omoikane Brain', motif: 'ring',
    meaning: '思兼神的头脑。上一张在 Hard 以上的替代。永琳的称号就是「月之头脑」。',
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
    meaning: '「壶中的天地」的加大版，壶里装下了整条银河。6 面 B 里永琳作为道中 Boss 用的符卡。',
  },
  '難題「龍の頸の玉　-五色の弾丸-」': {
    zh: '难题「龙颈之玉 -五色的弹丸-」', motif: 'burst',
    meaning: '《竹取物语》里辉夜姬给五位求婚者各出了一道难题，这是给大纳言大伴御行的：取来龙脖子上发五色光的宝珠。副题把「玉」换成了「弹丸」。',
    pattern: '五种颜色的弹从辉夜身边成串射出。',
  },
  '神宝「ブリリアントドラゴンバレッタ」': {
    zh: '神宝「Brilliant Dragon Bullet」', origin: 'Brilliant Dragon Bullet', motif: 'burst',
    meaning: '光辉的龙之弹。龙颈之玉在 Hard 以上的版本，前缀从「难题」变成了「神宝」。',
  },
  '難題「仏の御石の鉢　-砕けぬ意思-」': {
    zh: '难题「佛的御石之钵 -不碎的意志-」', motif: 'beam',
    meaning: '给石作皇子的难题：取来释迦牟尼用过的石钵。副题「不碎的意志」里，「意志」和「石」在日语里同音。',
    pattern: '石钵向四周放出激光。',
  },
  '神宝「ブディストダイアモンド」': {
    zh: '神宝「Buddhist Diamond」', origin: 'Buddhist Diamond', motif: 'beam',
    meaning: '佛的金刚石。佛教里「金刚」既是钻石，也比喻坚不可摧。御石之钵在 Hard 以上的版本。',
  },
  '難題「火鼠の皮衣　-焦れぬ心-」': {
    zh: '难题「火鼠的皮衣 -不焦躁的内心-」', motif: 'wave',
    meaning: '给右大臣阿倍御主人的难题：取来火鼠的皮做成的衣服，据说扔进火里也烧不着。副题的「焦」既是烧焦，也是心焦。',
    pattern: '火焰状的弹幕成片烧过来。',
  },
  '神宝「サラマンダーシールド」': {
    zh: '神宝「Salamander Shield」', origin: 'Salamander Shield', motif: 'wave',
    meaning: 'Salamander（沙罗曼达）是欧洲传说里住在火中的火蜥蜴，可算是西方的火鼠。火蜥蜴之盾。皮衣在 Hard 以上的版本。',
  },
  '難題「燕の子安貝　-永命線-」': {
    zh: '难题「燕的子安贝 -永命线-」', motif: 'beam',
    meaning: '给中纳言石上麻吕的难题：取来燕子窝里的子安贝。子安贝是一种宝贝螺，旧时被当作保佑平安生产的护身符。「永命线」是长得没有尽头的生命线。',
  },
  '神宝「ライフスプリングインフィニティ」': {
    zh: '神宝「Life Spring Infinity」', origin: 'Life Spring Infinity', motif: 'beam',
    meaning: '无穷无尽的生命之泉。子安贝在 Hard 以上的版本。',
  },
  '難題「蓬莱の弾の枝　-虹色の弾幕-」': {
    zh: '难题「蓬莱的弹枝 -虹色的弹幕-」', motif: 'rain',
    meaning: '给车持皇子的难题：取来蓬莱山上的玉枝，银根金茎，结着白玉的果实。日语里「玉」和「弹」同音，于是「玉枝」成了「弹枝」。',
    pattern: '七种颜色的弹排成一行行，像结在枝上的果实一样落下。',
  },
  '神宝「蓬莱の玉の枝　-夢色の郷-」': {
    zh: '神宝「蓬莱的玉枝 -梦色之乡-」', motif: 'rain',
    meaning: '这回写的是本来的「玉枝」。辉夜手里一直拿着的那根树枝就是它。Hard 以上的版本。',
  },
  '「永夜返し」': {
    zh: '「永夜返」', motif: 'maze',
    meaning: '把被停住的夜晚还回去。辉夜用操纵永远与须臾的能力破掉主角的术，夜晚一口气流向天明。这是她的 Last Spell，四个难度各五张，一共二十个副题，连起来是一整夜：先是月相（初月、三日月、上弦、待宵），再是子时、丑时、寅时各四刻，最后是朝雾、黎明、启明星。Lunatic 的最后一张叫「世明け」，把「夜明」的「夜」换成了同音的「世」。',
    pattern: '撑不过去也不会输，时间一到，夜就亮了。',
  },

  // ───────── Extra ─────────
  '旧史「旧秘境史　-オールドヒストリー-」': {
    zh: '旧史「旧秘境史 -Old History-」', origin: 'Old History', motif: 'cross',
    meaning: '旧的秘境史。满月之夜，变成白泽的慧音能创造历史，Extra 关里她的三张符卡是旧史、转世、新史。',
  },
  '転世「一条戻り橋」': {
    zh: '转世「一条戾桥」', motif: 'wave',
    meaning: '一条戾桥是京都堀川上的一座桥。传说有位僧人在桥上赶上了父亲的出殡队伍，一番祈祷，亡父竟然暂时活了过来，桥因此得名「戾」，也就是「返回」。阴阳师安倍晴明把式神藏在这座桥下。',
    pattern: '弹飞出去之后会掉头往回走。',
  },
  '新史「新幻想史　-ネクストヒストリー-」': {
    zh: '新史「新幻想史 -Next History-」', origin: 'Next History', motif: 'cross',
    meaning: '新的幻想史。旧史之后，她写下了新的历史。',
  },
  '時効「月のいはかさの呪い」': {
    zh: '时效「月岩笠的诅咒」', motif: 'knives',
    meaning: '月岩笠是《竹取物语》结尾的人物，奉天皇之命把不死之药带到富士山顶烧掉。按本作的设定，妹红在山上杀了他，夺走了药。「时效」是法律上的追诉时效：一千三百年了，这桩罪还没过期。',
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
    meaning: '老实人的死。',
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
    meaning: '喝下蓬莱之药的人，徒有人的形状。这也是她称号「蓬莱的人形」的来历，同时是 Extra 关的标题和 ZUN 一张音乐专辑的名字。',
  },
  '「インペリシャブルシューティング」': {
    zh: '「Imperishable Shooting」', origin: 'Imperishable Shooting', motif: 'ring',
    meaning: 'Imperishable 是不朽、不灭，取自本作的副标题 Imperishable Night。不灭的射击。',
    pattern: '妹红的最后一张符卡，只能撑到时间结束。她一次次炸成碎片，又一次次复活，每复活一次弹幕就换一种。',
  },

  // ───────── Last Word ─────────
  '「季節外れのバタフライストーム」': {
    zh: '「不合季节的蝴蝶风暴」', origin: 'Butterfly Storm', motif: 'burst',
    meaning: '莉格露的 Last Word。秋天的夜里刮起了蝴蝶的风暴，来得不是时候。',
  },
  '「ブラインドナイトバード」': {
    zh: '「盲目的夜雀」', origin: 'Blind Nightbird', motif: 'ring',
    meaning: '米斯蒂娅的 Last Word。Blind Nightbird：让人失明的夜鸟。',
  },
  '「日出づる国の天子」': {
    zh: '「日出国之天子」', motif: 'beam',
    meaning: '慧音的 Last Word。出自七世纪圣德太子写给隋炀帝的国书开头：「日出处天子致书日没处天子」。',
  },
  '「幻朧月睨(ルナティックレッドアイズ)」': {
    zh: '「幻胧月睨（Lunatic Red Eyes）」', origin: 'Lunatic Red Eyes', motif: 'ring',
    meaning: '铃仙的 Last Word。Lunatic 的词根是月亮，古人相信月光让人发狂。疯狂的红眼睛。',
  },
  '「天網蜘網捕蝶の法」': {
    zh: '「天网蛛网捕蝶之法」', motif: 'cage',
    meaning: '永琳的 Last Word。用天罗地网捕捉蝴蝶的法术。',
    pattern: '激光织成一张密网，自机像蝴蝶一样被困在网眼里。',
  },
  '「蓬莱の樹海」': {
    zh: '「蓬莱的树海」', motif: 'rain',
    meaning: '辉夜的 Last Word。树海指富士山脚下那片一望无际的原始森林。',
  },
  '「フェニックス再誕」': {
    zh: '「不死鸟重生」', origin: 'Phoenix', motif: 'fan',
    meaning: '妹红的 Last Word。不死鸟的再次诞生。',
  },
  '「エンシェントデューパー」': {
    zh: '「远古的骗术」', origin: 'Ancient Duper', motif: 'beam',
    meaning: '帝的 Last Word。Duper 是骗子。远古的骗子，说的是神话里骗鳄鱼搭桥过海的因幡白兔。本篇里她没有符卡，这是她唯一的一张。',
  },
  '「無何有浄化」': {
    zh: '「无何有净化」', motif: 'burst',
    meaning: '白泽形态的慧音的 Last Word。「无何有之乡」出自《庄子》，指什么都没有的地方。把一切净化到什么都不剩。',
  },
  '「夢想天生」': {
    zh: '「梦想天生」', motif: 'star',
    meaning: '灵梦的 Last Word，她最强的招式。名字化用了漫画《北斗神拳》的终极奥义「无想转生」。她的能力是「浮在空中」，这一招里她从一切事物中浮起来，什么也碰不到她。',
  },
  '「ブレイジングスター」': {
    zh: '「Blazing Star」', origin: 'Blazing Star', motif: 'beam',
    meaning: '魔理沙的 Last Word。Blazing Star，燃烧的星：她骑着扫帚，自己化作一颗彗星撞过来。',
  },
  '「デフレーションワールド」': {
    zh: '「Deflation World」', origin: 'Deflation World', motif: 'knives',
    meaning: '咲夜的 Last Word。Deflation 是收缩。收缩的世界：把时间压缩起来，过去和未来的飞刀同时出现在眼前。',
  },
  '「待宵反射衛星斬」': {
    zh: '「待宵反射卫星斩」', motif: 'cross',
    meaning: '妖梦的 Last Word。待宵是满月前一晚、农历十四的月亮。月亮就是地球的卫星。',
  },
  '「グランギニョル座の怪人」': {
    zh: '「Grand Guignol 座的怪人」', origin: 'Grand Guignol', motif: 'ring',
    meaning: '爱丽丝的 Last Word。Grand Guignol 是巴黎一家专演恐怖剧的剧场，名字来自法国木偶戏的主角吉尼奥尔。句式仿的是《歌剧院的怪人》，也就是《歌剧魅影》。',
  },
  '「スカーレットディスティニー」': {
    zh: '「Scarlet Destiny」', origin: 'Scarlet Destiny', motif: 'knives',
    meaning: '蕾米莉亚的 Last Word。绯红的命运，对应她操纵命运的能力。',
  },
  '「西行寺無余涅槃」': {
    zh: '「西行寺无余涅槃」', motif: 'fan',
    meaning: '幽幽子的 Last Word。佛教把涅槃分成两种：肉身还在的「有余涅槃」，和连肉身也灭尽的「无余涅槃」。',
  },
  '「深弾幕結界　-夢幻泡影-」': {
    zh: '「深弹幕结界 -梦幻泡影-」', motif: 'maze',
    meaning: '紫的 Last Word，上一作「弹幕结界」的加深版。「梦幻泡影」出自《金刚经》：一切有为法，如梦幻泡影。',
  },
};

const bomb = (
  no: string, owner: string, ja: string, zh: string, stage: string, motif: CardNote['motif'], meaning: string, origin?: string,
): ExtraCard => ({ no, owner, ja, zh, origin, stage, group: '自机', place: 'before', motif, meaning });

const extras: ExtraCard[] = [
  bomb('P1', 'reimu', '霊符「夢想妙珠」', '灵符「梦想妙珠」', '符卡', 'burst', '博丽巫女的招牌封印术，光玉自动追着敌人飞。'),
  bomb('P2', 'reimu', '神霊「夢想封印　瞬」', '神灵「梦想封印 瞬」', 'Last Spell', 'star', '灵梦的 Last Spell。光玉同时聚向敌机所在的位置。'),
  bomb('P3', 'yukari', '境符「四重結界」', '境符「四重结界」', '符卡', 'cage', '比灵梦的二重结界再多两层。'),
  bomb('P4', 'yukari', '境界「永夜四重結界」', '境界「永夜四重结界」', 'Last Spell', 'cage', '冠上了「永夜」的四重结界。'),
  bomb('P5', 'marisa', '恋符「マスタースパーク」', '恋符「极限火花」', '符卡', 'beam', '魔理沙的招牌光炮。', 'Master Spark'),
  bomb('P6', 'marisa', '魔砲「ファイナルスパーク」', '魔炮「Final Spark」', 'Last Spell', 'beam', '比极限火花更粗、更久的光炮。', 'Final Spark'),
  bomb('P7', 'alice', '魔符「アーティフルサクリファイス」', '魔符「Artful Sacrifice」', '符卡', 'burst', 'Artful Sacrifice，巧妙的牺牲：把人偶扔出去引爆。', 'Artful Sacrifice'),
  bomb('P8', 'alice', '魔操「リターンイナニメトネス」', '魔操「Return Inanimateness」', 'Last Spell', 'burst', 'Return Inanimateness，回归无生命：让人偶变回一件死物，也就是炸掉它。', 'Return Inanimateness'),
  bomb('P9', 'sakuya', '幻符「殺人ドール」', '幻符「杀人人偶」', '符卡', 'knives', '从红魔乡一路用到现在的飞刀阵。'),
  bomb('P10', 'sakuya', '幻葬「夜霧の幻影殺人鬼」', '幻葬「夜雾的幻影杀人鬼」', 'Last Spell', 'knives', '夜雾里的幻影杀人鬼，让人想到雾都伦敦的开膛手杰克。'),
  bomb('P11', 'remilia', '紅符「不夜城レッド」', '红符「不夜城 Red」', '符卡', 'cross', '不夜城是通宵灯火通明的城。红色的不夜城：蕾米莉亚身上爆出十字形的红光。', 'Red'),
  bomb('P12', 'remilia', '紅魔「スカーレットデビル」', '红魔「Scarlet Devil」', 'Last Spell', 'cross', '绯红恶魔，她的外号，也是红魔乡的副标题。', 'Scarlet Devil'),
  bomb('P13', 'youmu', '人符「現世斬」', '人符「现世斩」', '符卡', 'knives', '斩断现世的一刀。妖梦向前突进，一刀斩过画面。'),
  bomb('P14', 'youmu', '人鬼「未来永劫斬」', '人鬼「未来永劫斩」', 'Last Spell', 'knives', '未来永劫是「直到永远」。从现世斩到了永劫。'),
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
        '', '子时四刻。光圈接连推开，辉夜把停住的时间还给夜空。',
        '丑时的四个时刻。日语里「丑三つ時」指深夜的丑时三刻。',
        '寅时四刻。天亮之前，米弹环中出现了红色大玉。',
        '最后四个副题从朝雾写到天明。最高难度用「世明け」与「夜明け」谐音。'
      ][i]};
  }))
  .map(card => {
    const preview = `th08-${card.id}` as const;
    const player = card.id.startsWith('P');
    const part = player ? 0 : record(preview,raw[Number(card.id)-1].lv[0])[1];
    const guide = player ? playerPatterns[Number(card.id.slice(1))-1] : patterns[part-1];
    if (!guide) throw new Error('缺少弹幕观察说明 ' + preview);
    const pattern = part >= 46 && part <= 50 ? guide : card.pattern ?? guide;
    return { ...card, preview, pattern, previewNote: pattern === guide ? undefined : guide };
  });
