import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th14.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th14.json。
// 道中 Boss 与关底 Boss 的划分对过日文攻略 wiki 的各关页面。
// 4 面按有没有用妖器分两条路线：用了，关底是弁弁；没用，关底是八桥。
// 自机的 Bomb 符卡还没有收录。

const ranges: OwnerRange[] = [
  { from: 1, to: 2, owner: 'cirno', stage: '1 面道中' },
  { from: 3, to: 10, owner: 'wakasagihime', stage: '1 面' },
  { from: 11, to: 14, owner: 'sekibanki', stage: '2 面道中' },
  { from: 15, to: 26, owner: 'sekibanki', stage: '2 面' },
  { from: 27, to: 28, owner: 'kagerou', stage: '3 面道中' },
  { from: 29, to: 40, owner: 'kagerou', stage: '3 面' },
  { from: 41, to: 52, owner: 'benben', stage: '4 面', group: '4 面 · 使用妖器' },
  { from: 53, to: 64, owner: 'yatsuhashi', stage: '4 面', group: '4 面 · 不用妖器' },
  { from: 65, to: 68, owner: 'seija', stage: '5 面道中' },
  { from: 69, to: 84, owner: 'seija', stage: '5 面' },
  { from: 85, to: 108, owner: 'shinmyoumaru', stage: '6 面' },
  { from: 109, to: 109, owner: 'benben', stage: 'Extra 道中' },
  { from: 110, to: 110, owner: 'yatsuhashi', stage: 'Extra 道中' },
  { from: 111, to: 120, owner: 'raiko', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  // ───────── 1 面 琪露诺、若鹭姬 ─────────
  '氷符「アルティメットブリザード」': {
    zh: '冰符「终极暴风雪」', origin: 'Ultimate Blizzard', motif: 'rain', hue: '#6fc3e8',
    meaning: 'Ultimate Blizzard，终极的暴风雪。琪露诺在道中 Boss 战用的符卡，只在 Hard 以上出现。',
  },
  '水符「テイルフィンスラップ」': {
    zh: '水符「尾鳍拍击」', origin: 'Tail Fin Slap', motif: 'wave',
    meaning: 'Tail Fin Slap，用尾鳍拍水。',
  },
  '鱗符「スケールウェイブ」': {
    zh: '鳞符「鳞波」', origin: 'Scale Wave', motif: 'wave',
    meaning: 'Scale 是鱼鳞。鳞片一样的弹排成波浪。',
  },
  '鱗符「逆鱗の荒波」': {
    zh: '鳞符「逆鳞的怒涛」', motif: 'wave',
    meaning: '「逆鳞」出自《韩非子》：龙的喉下有一片倒着长的鳞，谁碰了它，龙就要杀人。后来指惹不得的痛处。Hard 难度的版本。',
  },
  '鱗符「逆鱗の大荒波」': {
    zh: '鳞符「逆鳞的大怒涛」', motif: 'wave',
    meaning: '浪更大了。Lunatic 难度的版本。',
  },

  // ───────── 2 面 赤蛮奇 ─────────
  '飛符「フライングヘッド」': {
    zh: '飞符「飞头」', origin: 'Flying Head', motif: 'ring',
    meaning: 'Flying Head，飞出去的头。道中 Boss 战的符卡。',
    pattern: '她的头离开身体，飞到一边朝四周放弹。把头打掉，她会再补一个。',
  },
  '首符「クローズアイショット」': {
    zh: '首符「闭眼射击」', origin: 'Close-Eye Shot', motif: 'beam',
    meaning: 'Close-Eye Shot，闭着眼睛打。头不在脖子上，看不看都一样。',
    pattern: '头朝自机飞过来，飞过的路上留下一串弹，身体在原地放激光。',
  },
  '首符「ろくろ首飛来」': {
    zh: '首符「辘轳首飞来」', motif: 'beam',
    meaning: '辘轳首的头飞过来了。上一张在 Hard 以上的版本。',
  },
  '飛頭「マルチプリケイティブヘッド」': {
    zh: '飞头「倍增之头」', origin: 'Multiplicative Head', motif: 'cage',
    meaning: 'Multiplicative 是成倍增加。',
    pattern: '头分裂成好几个，每个头各放两道平行的激光。',
  },
  '飛頭「セブンズヘッド」': {
    zh: '飞头「七个头」', origin: "Seven's Head", motif: 'cage',
    meaning: '头变成七个。Hard 难度的版本。',
  },
  '飛頭「ナインズヘッド」': {
    zh: '飞头「九个头」', origin: "Nine's Head", motif: 'cage',
    meaning: '头变成九个。Lunatic 难度的版本。',
  },
  '飛頭「デュラハンナイト」': {
    zh: '飞头「无头骑士之夜」', origin: 'Dullahan Night', motif: 'knives',
    meaning: 'Dullahan 是爱尔兰传说里的无头骑士，把自己的头夹在腋下，骑着马在夜里跑。Night 是夜，和骑士 Knight 同音。',
  },

  // ───────── 3 面 影狼 ─────────
  '牙符「月下の犬歯」': {
    zh: '牙符「月下的犬齿」', motif: 'knives',
    meaning: '月光下露出来的尖牙。道中 Boss 战的符卡，只在 Hard 以上出现。',
  },
  '変身「トライアングルファング」': {
    zh: '变身「三角齿」', origin: 'Triangle Fang', motif: 'star',
    meaning: 'Fang 是野兽的尖牙。三角形的牙。',
  },
  '変身「スターファング」': {
    zh: '变身「星形齿」', origin: 'Star Fang', motif: 'star',
    meaning: '从三角变成了星形。上一张在 Hard 以上的版本。',
  },
  '咆哮「ストレンジロア」': {
    zh: '咆哮「奇异的吼声」', origin: 'Strange Roar', motif: 'spiral',
    meaning: 'Strange Roar，古怪的吼叫。',
  },
  '咆哮「満月の遠吠え」': {
    zh: '咆哮「满月下的远吠」', motif: 'spiral',
    meaning: '「远吠」是狼朝着远处拖长了声音的嚎叫。上一张在 Hard 以上的版本。',
  },
  '狼符「スターリングパウンス」': {
    zh: '狼符「星环猛扑」', origin: 'Star Ring Pounce', motif: 'burst',
    meaning: 'Pounce 是猛兽扑向猎物的那一跳。',
  },
  '天狼「ハイスピードパウンス」': {
    zh: '天狼「高速猛扑」', origin: 'High Speed Pounce', motif: 'burst',
    meaning: '天狼是天狼星，夜空里最亮的恒星。上一张在 Hard 以上的版本。',
  },

  // ───────── 4 面 弁弁（使用妖器） ─────────
  '平曲「祇園精舎の鐘の音」': {
    zh: '平曲「祇园精舍的钟声」', motif: 'ring', hue: '#9a6fb5',
    meaning: '「平曲」是弹着琵琶说唱《平家物语》的曲艺，从前由盲人法师一代代口传。《平家物语》开篇第一句就是「祇园精舍的钟声，有诸行无常的回响」。',
  },
  '怨霊「耳無し芳一」': {
    zh: '怨灵「无耳芳一」', motif: 'cage', hue: '#9a6fb5',
    meaning: '日本怪谈。盲人琵琶师芳一弹得太好，被平家的亡灵夜夜叫去演奏。和尚在他全身写满经文护身，唯独漏了耳朵。亡灵来了看不见人，只看见一对耳朵，就把耳朵撕走了。',
  },
  '怨霊「平家の大怨霊」': {
    zh: '怨灵「平家的大怨灵」', motif: 'cage', hue: '#9a6fb5',
    meaning: '平家一门在坛之浦海战中覆灭，男女老幼投海而死。后世相信他们的怨灵留在那片海上。上一张在 Hard 以上的版本。',
  },
  '楽符「邪悪な五線譜」': {
    zh: '乐符「邪恶的五线谱」', motif: 'beam', hue: '#9a6fb5',
    meaning: '五线谱就是写音符的那五条线。',
    pattern: '弯曲的激光，加上音符和休止符形状的弹。',
  },
  '楽符「凶悪な五線譜」': {
    zh: '乐符「凶恶的五线谱」', motif: 'beam', hue: '#9a6fb5',
    meaning: '从邪恶升级到了凶恶。Hard 难度的版本。',
  },
  '楽符「ダブルスコア」': {
    zh: '乐符「双重乐谱」', origin: 'Double Score', motif: 'beam', hue: '#9a6fb5',
    meaning: 'Score 是乐谱，也是比分。Double Score 在日语里指比分翻倍的大胜。Lunatic 难度的版本。',
  },

  // ───────── 4 面 八桥（不用妖器） ─────────
  '琴符「諸行無常の琴の音」': {
    zh: '琴符「诸行无常的琴声」', motif: 'ring', hue: '#c9814a',
    meaning: '「诸行无常」是佛教的话：世上的一切都在变，没有什么留得住。它也在《平家物语》的第一句里，和姐姐那张「祇园精舍的钟声」是一对。',
  },
  '響符「平安の残響」': {
    zh: '响符「平安的残响」', motif: 'wave', hue: '#c9814a',
    meaning: '平安时代留下来的余音。筝在平安时代是贵族的乐器。',
  },
  '響符「エコーチェンバー」': {
    zh: '响符「回音室」', origin: 'Echo Chamber', motif: 'wave', hue: '#c9814a',
    meaning: 'Echo Chamber 是录音用的回音室，声音在里面来回反射。上一张在 Hard 以上的版本。',
  },
  '箏曲「下克上送箏曲」': {
    zh: '筝曲「下克上送筝曲」', motif: 'knives', hue: '#c9814a',
    meaning: '「下克上」是日本战国时代的词：下位的人推翻上位的人。「送筝曲」和「葬送曲」同音，是给旧秩序送葬的曲子。',
  },
  '筝曲「下克上レクイエム」': {
    zh: '筝曲「下克上安魂曲」', origin: 'Requiem', motif: 'knives', hue: '#c9814a',
    meaning: 'Requiem 是安魂曲，天主教为死者做弥撒时唱的。上一张在 Hard 以上的版本。',
  },

  // ───────── 5 面 正邪 ─────────
  '欺符「逆針撃」': {
    zh: '欺符「逆针击」', motif: 'rain',
    meaning: '倒着打回来的针。针是小人族的武器，她拿来反着用。道中 Boss 战的符卡。',
    pattern: '弹从画面下方往上打。',
  },
  '逆符「鏡の国の弾幕」': {
    zh: '逆符「镜之国的弹幕」', motif: 'cross',
    meaning: '《爱丽丝镜中奇遇》在日本译作《镜之国的爱丽丝》。镜子里的世界左右是反的。',
    pattern: '画面左右翻转，往左推，自机往右走。',
  },
  '逆符「イビルインザミラー」': {
    zh: '逆符「镜中邪恶」', origin: 'Evil in the Mirror', motif: 'cross',
    meaning: 'Evil in the Mirror，镜子里的恶。Evil 倒过来拼是 Live。上一张在 Hard 以上的版本。',
  },
  '逆符「天地有用」': {
    zh: '逆符「天地有用」', motif: 'cross',
    meaning: '日本的货箱上常印着「天地无用」四个字，意思是不可倒置。她把「无」改成了「有」：请倒过来。',
    pattern: '画面上下颠倒。',
  },
  '逆符「天下転覆」': {
    zh: '逆符「天下颠覆」', motif: 'cross',
    meaning: '把天下翻过来，这正是她想干的事。上一张在 Hard 以上的版本。',
  },
  '逆弓「天壌夢弓」': {
    zh: '逆弓「天壤梦弓」', motif: 'knives',
    meaning: '和成语「天壤无穷」同音。「天壤无穷」出自日本神话里天照大神的神敕，意思是和天地一样长久。天邪鬼的来历也在那段神话里：一个叫天探女的女神唆使人用天上的弓射死了神的使者。',
    pattern: '箭形的弹从画面下方加速飞上来。这一张不翻转画面。',
  },
  '逆弓「天壌夢弓の詔勅」': {
    zh: '逆弓「天壤梦弓的诏敕」', motif: 'knives',
    meaning: '「诏敕」是天皇的命令。「天壤无穷的神敕」被她改成了自己的诏书。上一张在 Hard 以上的版本。',
  },
  '逆転「リバースヒエラルキー」': {
    zh: '逆转「颠倒阶级」', origin: 'Reverse Hierarchy', motif: 'spiral',
    meaning: 'Hierarchy 是等级、上下尊卑。Reverse Hierarchy，把等级倒过来。',
    pattern: '画面每隔一会儿旋转一百八十度，自机、弹幕和操作一起倒过来。',
  },
  '逆転「チェンジエアブレイブ」': {
    zh: '逆转「Change Air Brave」', origin: 'Change Air Brave', motif: 'spiral',
    meaning: '字面可以读成「改变气氛的勇者」。上一张在 Hard 以上的版本，也是正邪的最后一张符卡。',
  },

  // ───────── 6 面 针妙丸 ─────────
  '小弾「小人の道」': {
    zh: '小弹「小人之道」', motif: 'ring',
    meaning: '小人走的路。符名前面的「小弹」是游戏里最小的那种弹。',
  },
  '小弾「小人の茨道」': {
    zh: '小弹「小人的荆棘路」', motif: 'ring',
    meaning: '「茨道」是长满荆棘的路，比喻艰难的处境。上一张在 Hard 以上的版本。',
  },
  '小槌「大きくなあれ」': {
    zh: '小槌「变大吧」', motif: 'burst',
    meaning: '童话里挥动万宝槌时念的话。公主对着一寸法师念「变大吧，变大吧」，他就长高了。',
    pattern: '弹越靠近自机越大。',
  },
  '小槌「もっと大きくなあれ」': {
    zh: '小槌「再变大些吧」', motif: 'burst',
    meaning: '再大一点。上一张在 Hard 以上的版本。',
  },
  '妖剣「輝針剣」': {
    zh: '妖剑「辉针剑」', motif: 'knives',
    meaning: '一寸法师的剑是一根缝衣针。辉针剑就是那根针，辉针城的名字也从它来。',
  },
  '小槌「お前が大きくなあれ」': {
    zh: '小槌「你给我变大吧」', motif: 'burst',
    meaning: '这回槌子对着的是玩家：你变大吧。',
    pattern: '自机被变大，中弹的判定也跟着大了好多。这一张打不掉，只能撑到时间结束。',
  },
  '「進撃の小人」': {
    zh: '「进击的小人」', motif: 'cage',
    meaning: '小人进攻。本作发售的 2013 年，漫画《进击的巨人》的动画正在热播，这个名字看得出是把「巨人」换成了「小人」。',
  },
  '「ウォールオブイッスン」': {
    zh: '「一寸之墙」', origin: 'Wall of Issun', motif: 'cage',
    meaning: 'Wall of Issun，一寸高的墙。《进击的巨人》里人类躲在三道高墙后面，每道墙都叫 Wall 某某。上一张在 Hard 以上的版本。',
  },
  '「ホップオマイサムセブン」': {
    zh: '「七个小拇指」', origin: "Hop-o'-My-Thumb Seven", motif: 'star',
    meaning: "Hop-o'-My-Thumb 是法国童话《小拇指》的英文名。小拇指是樵夫家七个儿子里最小的一个，只有拇指那么大，靠机灵救了六个哥哥。",
    pattern: '七种颜色的刀形弹。她的体力越少，加进来一起放弹的就越多。',
  },
  '「七人の一寸法師」': {
    zh: '「七个一寸法师」', motif: 'star',
    meaning: '把《小拇指》里的七兄弟换成了日本的一寸法师。上一张在 Hard 以上的版本，也是针妙丸的最后一张符卡。',
  },

  // ───────── Extra 九十九姐妹、雷鼓 ─────────
  '弦楽「嵐のアンサンブル」': {
    zh: '弦乐「风暴的合奏」', origin: 'Ensemble', motif: 'wave',
    meaning: 'Ensemble 是合奏。琵琶和筝都是弦乐器。Extra 道中 Boss 战里姐妹俩一起上，这两张是合用的。',
  },
  '弦楽「浄瑠璃世界」': {
    zh: '弦乐「净琉璃世界」', motif: 'wave',
    meaning: '净琉璃世界是佛教里药师如来的净土，在东方。日本的说唱艺术「净琉璃」因一位叫净琉璃姬的女主角得名，最早就是用琵琶伴奏的。和上一张一样，是姐妹俩合用的符卡。',
  },
  '一鼓「暴れ宮太鼓」': {
    zh: '一鼓「狂暴的宫太鼓」', motif: 'burst',
    meaning: '宫太鼓是神社祭典上用的大鼓，鼓身是一整段木头挖空做的。从这张开始，雷鼓的符卡按一鼓、二鼓往下数。',
  },
  '二鼓「怨霊アヤノツヅミ」': {
    zh: '二鼓「怨灵绫鼓」', motif: 'ring',
    meaning: '《绫鼓》是一出能剧。扫院子的老人爱上了宫里的贵人，对方传话说：敲响池边那面鼓，我就见你。鼓面蒙的是绫绸，怎么敲都不响。老人投水而死，化成怨灵回来。',
  },
  '三鼓「午前零時のスリーストライク」': {
    zh: '三鼓「午夜零时的三振」', origin: 'Three Strike', motif: 'beam',
    meaning: 'Strike 是击打，也是雷击。Three Strike 在棒球里是三振出局。',
  },
  '死鼓「ランドパーカス」': {
    zh: '死鼓「大地打击乐」', origin: 'Land Percuss', motif: 'burst',
    meaning: '轮到第四张，她没写「四鼓」，写的是同音的「死鼓」。Percuss 是敲击，拿大地当鼓敲。',
  },
  '五鼓「デンデン太鼓」': {
    zh: '五鼓「拨浪鼓」', motif: 'ring',
    meaning: '「デンデン太鼓」是哄小孩的拨浪鼓：带柄的小鼓，两边各拴一颗珠子，一转就咚咚响。',
  },
  '六鼓「オルタネイトスティッキング」': {
    zh: '六鼓「交替击打」', origin: 'Alternate Sticking', motif: 'cross',
    meaning: 'Alternate Sticking 是打鼓的基本功：左右手轮流下槌。',
  },
  '七鼓「高速和太鼓ロケット」': {
    zh: '七鼓「高速和太鼓火箭」', origin: 'Rocket', motif: 'knives',
    meaning: '和太鼓像火箭一样飞出去。',
  },
  '八鼓「雷神の怒り」': {
    zh: '八鼓「雷神之怒」', motif: 'beam', hue: '#e3c84a',
    meaning: '日本的雷神背着一圈连在一起的小鼓，他一敲鼓，天上就打雷。',
  },
  '「ブルーレディショー」': {
    zh: '「蓝色淑女秀」', origin: 'Blue Lady Show', motif: 'star', hue: '#4a8fe0',
    meaning: 'Blue Lady Show，蓝色淑女的演出。',
  },
  '「プリスティンビート」': {
    zh: '「原初的节拍」', origin: 'Pristine Beat', motif: 'ring',
    meaning: 'Pristine 是原初的、没被沾染过的。这也是她主题曲的副标题。雷鼓的最后一张符卡。',
  },
};

const observation:Record<string,string>={
  1:'白针分三层从八个方向旋出，下一轮反向。先看每束前端和末端怎样拉开，再看水色冰弹减速、拐弯，穿过上一轮的空隙。',
  3:'先看蓝鳞在身边绕出细密的螺线，再看外沿怎样散开。上一圈的慢弹还在下落，下一圈已从另一侧反向卷出。',
  7:'绿鳞沿弧线一片片排好，稍停，再从队首开始加速散开。Normal 会从另一边补入一列水色鳞弹，两列相遇时会卷出小圈。',
  9:'先看绿、青两列交叉，随后蓝鳞循着相反的弧线补入。鳞片刚出现时几乎停在原地，等前段散开，脚下就要同时避开几层。',
  10:'四列鳞片依次从两侧卷入，最后一列是粉色。顺着同一种颜色看，弧线会从头到尾依次松开，留下向外扩散的波纹。',
  11:'飞头移到身侧，每到一处便留下鳞弹环。鳞弹在圈上停一会儿才向外散，向下射出的光带会在半途弯向一侧。Lunatic 每组有五圈，其他难度为三圈。',
  15:'本体向四周放射细光线，飞头在下方追向自机，身后的白光沿原路停留。先追踪放射线末端的红点，再看两轮光线之间的空隙怎样错开。',
  17:'先看飞头经过时留下的白色弯道，再看从本体放射的红光。Hard 每圈二十路，Lunatic 增到二十四路，光束也拉得更长。',
  19:'先看每对红光中间的细缝。Easy 有三个飞头，Normal 两侧再各添一个。蓝玉先往上飘，转过弧顶后才落进光束之间。',
  21:'七个飞头排成半弧，每双眼睛瞄准同一点。等红光穿过，再看蓝玉往哪边落，顺着空隙挪动。',
  22:'上方多出的两个飞头让中间几束光靠得很近。蓝玉先从光束背面升起，再朝不同方向落下。',
  23:'本体沿十六个方向依次铺开光带，飞头走三角形路线，从侧面补射。低难度要留心光带在远处交叉，高难度则要提前看飞头下一次停在哪边。',
  27:'蓝色扇光先给出方向，红色长弹随后密集冲出。细针从这股弹流周围向外散，飞得慢，下一轮扇光亮起时仍会留在场上。',
  29:'影狼沿三角形冲刺，身后留下白玉。Easy 只有一条主线，Normal 两侧各多一列。留意先停住的白玉怎样转成小红弹，向四周散开。',
  31:'影狼在左右两边来回折返，五次冲刺勾出星形。新铺的白玉还连成几条线，旧线已经散成红弹。先看白玉停留的位置，再找下一次折返的空当。',
  33:'白玉向外撑开，接近停下时拐弯，化成小红弹穿过外圈。下一轮反向转动，同一侧的缝隙会换一个倾斜方向。',
  35:'先看白玉外沿怎样卷向一边。红弹散开后，快弹先穿过下沿，慢弹还挂在原来的圆弧上。下一声咆哮时，转动方向会反过来。',
  37:'影狼折返时留下两圈白玉，白玉接着炸成小红弹。再看下方左右两角，紫色光弹先后向上展开，和中央的散射相遇。',
  39:'影狼先后在右上、左边留下白玉，爆开后从屏幕下沿横穿。两角的紫色弧线相交时，注意中央新发的紫弹和先前红弹之间的缝隙。',
  41:'黄音符先围成一圈，每个音符再沿不同角度放出一串。越靠外的音符飞得越快，内圈还没散开，蓝音符已从另一处反向卷入。',
  45:'蓝怨灵先在螺旋上停住。沿红音符消失的位置看，附近的几只会一起变红，向外冲出后转蓝，慢慢退回原位。',
  47:'红音符分成三束，消失时点亮下方大片怨灵。它们从两侧交错冲过，下一轮音符到达时，上一批还在往回飘。',
  49:'金色五线谱向右伸出，弯回时从右下压过场地。红音符和蓝休止符先向外散开，再转成两种速度的直落。',
  51:'红色五线谱在场地底部划出一排斜弧。顺着线间的空隙移动时，留意从上方垂直穿过谱线的音符。',
  52:'红蓝两组五线谱从左右两侧同时折回，下半场出现交叉的菱形空隙。红音符先落下，蓝休止符留在后面。',
};

export const spellcards = buildCards(raw, ranges, notes).map(card => {
  const guide=observation[card.id];
  if(!guide)return card;
  return {...card,preview:`th14-${card.id}` as const,pattern:guide,previewNote:guide};
});
