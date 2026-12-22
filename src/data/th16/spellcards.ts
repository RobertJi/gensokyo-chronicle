import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th16.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th16.json。
// 道中 Boss 与关底 Boss 的划分对过日文攻略 wiki 的各关页面（Extra 除外）。
// 6 面最后一张符卡随玩家选的副季节而变，共四种，一局只会遇到一种。

const ranges: OwnerRange[] = [
  { from: 1, to: 8, owner: 'larva', stage: '1 面' },
  { from: 9, to: 20, owner: 'nemuno', stage: '2 面' },
  { from: 21, to: 22, owner: 'lily', stage: '3 面道中' },
  { from: 23, to: 34, owner: 'aunn', stage: '3 面' },
  { from: 35, to: 46, owner: 'narumi', stage: '4 面' },
  { from: 47, to: 50, owner: 'mai', stage: '5 面' },
  { from: 51, to: 54, owner: 'satono', stage: '5 面' },
  { from: 55, to: 58, owner: 'mai', stage: '5 面' },
  { from: 59, to: 62, owner: 'satono', stage: '5 面' },
  { from: 63, to: 70, owner: 'mai', stage: '5 面' },
  { from: 71, to: 90, owner: 'okina', stage: '6 面' },
  { from: 91, to: 106, owner: 'okina', stage: '6 面', group: '6 面 · 最后一张' },
  { from: 107, to: 107, owner: 'satono', stage: 'Extra 道中' },
  { from: 108, to: 109, owner: 'mai', stage: 'Extra 道中' },
  { from: 110, to: 119, owner: 'okina', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  // 1 面 拉尔瓦
  '蝶符「ミニットスケールス」': { zh: '蝶符「细小鳞粉」', origin: 'Minute Scales', motif: 'rain',
    meaning: 'Minute 在这里读作「细微的」，Scales 是鳞片。蝴蝶翅膀上的粉是一片片极小的鳞。' },
  '蝶符「アゲハの鱗粉」': { zh: '蝶符「凤蝶的鳞粉」', motif: 'rain',
    meaning: '「アゲハ」是凤蝶。上一张在 Hard 以上的版本。' },
  '蝶符「フラッタリングサマー」': { zh: '蝶符「振翅之夏」', origin: 'Fluttering Summer', motif: 'fan',
    meaning: 'Flutter 是蝴蝶扑扇翅膀。',
    pattern: '两道方向相反的弧形弹列交叉着逼过来。' },
  '蝶符「真夏の羽ばたき」': { zh: '蝶符「盛夏的振翅」', motif: 'fan',
    meaning: '和上一张意思相同，换成了日语。Hard 以上的版本。' },

  // 2 面 合欢
  '雨符「囚われの秋雨」': { zh: '雨符「被囚的秋雨」', motif: 'rain',
    meaning: '被困在她地盘里的秋雨。',
    pattern: '弹在画面边缘反弹，然后像受了重力一样落下来。' },
  '雨符「呪われた柴榑雨」': { zh: '雨符「被诅咒的柴榑雨」', motif: 'rain',
    meaning: '「柴榑雨」是个生僻的词，说的也是秋天的雨。上一张在 Hard 以上的版本。' },
  '刃符「山姥の包丁研ぎ」': { zh: '刃符「山姥磨菜刀」', motif: 'knives',
    meaning: '山姥故事里最吓人的一幕：旅人借宿在深山的小屋，半夜醒来，听见隔壁的老婆婆在磨刀。' },
  '刃符「山姥の鬼包丁研ぎ」': { zh: '刃符「山姥磨鬼菜刀」', motif: 'knives',
    meaning: '磨的刀更大了。上一张在 Hard 以上的版本。' },
  '尽符「マウンテンマーダー」': { zh: '尽符「深山谋杀」', origin: 'Mountain Murder', motif: 'knives',
    meaning: 'Mountain Murder，山里的凶杀。',
    pattern: '刀形的弹朝固定的方向劈下来。' },
  '尽符「ブラッディマウンテンマーダー」': { zh: '尽符「血腥深山谋杀」', origin: 'Bloody Mountain Murder', motif: 'knives',
    meaning: '加上了 Bloody，血淋淋的。上一张在 Hard 以上的版本。' },

  // 3 面 莉莉白、阿吽
  '春符「サプライズスプリング」': { zh: '春符「惊喜之春」', origin: 'Surprise Spring', motif: 'burst', hue: '#e88aa8',
    meaning: 'Surprise Spring，突然来到的春天。莉莉白在道中 Boss 战用的符卡，只在 Hard 以上出现。' },
  '犬符「野良犬の散歩」': { zh: '犬符「野狗的散步」', motif: 'wave',
    meaning: '没人牵的狗自己出来溜达。',
    pattern: '弹拐着弯朝自机追过来。' },
  '狗符「山狗の散歩」': { zh: '狗符「山狗的散步」', motif: 'wave',
    meaning: '「山狗」是山里的野犬，也是狼的别名。上一张在 Hard 以上的版本。' },
  '独楽「コマ犬回し」': { zh: '独乐「转狛犬」', motif: 'spiral',
    meaning: '「独乐」是陀螺，日语读 koma，和狛犬的「狛」同音。转陀螺成了转狛犬。' },
  '独楽「カールアップアンドダイ」': { zh: '独乐「蜷缩而死」', origin: 'Curl Up and Die', motif: 'spiral',
    meaning: 'Curl up and die 是英语俗语，字面是蜷成一团死掉，用来说难堪得想钻地缝。狗睡觉时正是蜷成一团。Lunatic 难度的版本。' },
  '狗符「独り阿吽の呼吸」': { zh: '狗符「独自一人的阿吽呼吸」', motif: 'cross',
    meaning: '「阿吽的呼吸」是两个人配合得天衣无缝。她一个人就是一对狛犬，自己和自己配合。',
    pattern: '她分出一个分身，两边一起放弹。把分身打掉，它的弹也跟着消失。' },

  // 4 面 成美
  '魔符「インスタントボーディ」': { zh: '魔符「速成菩提」', origin: 'Instant Bodhi', motif: 'ring',
    meaning: 'Bodhi 是梵语的「菩提」，觉悟。Instant 是速溶咖啡的那个速成。' },
  '魔符「即席菩提」': { zh: '魔符「即席菩提」', motif: 'ring',
    meaning: '和上一张意思相同，换成了汉字。「即席」是方便面的那个「即食」。Hard 以上的版本。' },
  '魔符「バレットゴーレム」': { zh: '魔符「弹幕魔像」', origin: 'Bullet Golem', motif: 'burst',
    meaning: 'Golem 是犹太传说里用泥土捏出来、靠咒语驱动的人偶。她的本事是给没有生命的东西注入生命。',
    pattern: '一颗巨大的弹追着自机走，Bomb 也消不掉它。' },
  '魔符「ペットの巨大弾生命体」': { zh: '魔符「宠物巨大弹生命体」', motif: 'burst',
    meaning: '她把那颗大弹当宠物养。上一张在 Hard 以上的版本。' },
  '地蔵「クリミナルサルヴェイション」': { zh: '地藏「罪人救赎」', origin: 'Criminal Salvation', motif: 'rain', hue: '#e0552a',
    meaning: 'Criminal Salvation，救度罪人。地藏菩萨的誓愿是「地狱不空，誓不成佛」。',
    pattern: '火焰形的弹从画面下方喷上来，再落下去。' },
  '地蔵「業火救済」': { zh: '地藏「业火救济」', motif: 'rain', hue: '#e0552a',
    meaning: '「业火」是地狱里烧罪人的火。在火里救人。上一张在 Hard 以上的版本。' },

  // 5 面 舞、里乃
  '竹符「バンブースピアダンス」': { zh: '竹符「竹枪之舞」', origin: 'Bamboo Spear Dance', motif: 'beam', hue: '#4fa857',
    meaning: 'Bamboo Spear 是竹枪。舞手里拿的是竹枝。这一张是舞的。' },
  '竹符「バンブークレイジーダンス」': { zh: '竹符「竹之狂舞」', origin: 'Bamboo Crazy Dance', motif: 'beam', hue: '#4fa857',
    meaning: '上一张在 Hard 以上的版本。' },
  '茗荷「フォゲットユアネーム」': { zh: '茗荷「忘掉你的名字」', origin: 'Forget Your Name', motif: 'cross', hue: '#d9788f',
    meaning: '茗荷是一种带香味的野菜。日本民间说茗荷吃多了会健忘，连自己的名字都想不起来。这一张是里乃的。' },
  '笹符「タナバタスターフェスティバル」': { zh: '笹符「七夕星祭」', origin: 'Tanabata Star Festival', motif: 'star', hue: '#4fa857',
    meaning: '「笹」是细竹。日本人过七夕，把写了愿望的纸条挂在细竹枝上。这一张是舞的。' },
  '冥加「ビハインドユー」': { zh: '冥加「在你身后」', origin: 'Behind You', motif: 'rain', hue: '#d9788f',
    meaning: '「冥加」是神佛在暗中给的保佑，读作 myōga，和「茗荷」同音。Behind You，在你背后。这一张是里乃的。' },
  '舞符「ビハインドフェスティバル」': { zh: '舞符「背后的祭典」', origin: 'Behind Festival', motif: 'star', hue: '#4fa857',
    meaning: '在人背后开的祭典。这一张是舞的。' },
  '狂舞「テングオドシ」': { zh: '狂舞「天狗吓」', motif: 'burst',
    meaning: '「天狗吓」是天台宗寺院在祭祀摩多罗神的法会上做的一种仪式：众人突然发出怪声、乱跳乱舞，把来捣乱的天狗吓走。两人合用的符卡。' },
  '狂舞「狂乱天狗怖し」': { zh: '狂舞「狂乱天狗吓」', motif: 'burst',
    meaning: '上一张在 Hard 以上的版本，也是两人的最后一张符卡。' },

  // 6 面 隐岐奈
  '後符「秘神の後光」': { zh: '后符「秘神的后光」', motif: 'beam', hue: '#e8a02a',
    meaning: '「后光」是神佛背后的光。隐岐奈是背后之神，光也从背后来。',
    pattern: '小弹碰到画面边缘，反弹成激光。' },
  '後符「絶対秘神の後光」': { zh: '后符「绝对秘神的后光」', motif: 'beam', hue: '#e8a02a',
    meaning: '她的称号是「究极的绝对秘神」。Lunatic 难度的版本。' },
  '裏夏「スコーチ・バイ・ホットサマー」': { zh: '里夏「酷暑焦灼」', origin: 'Scorch by Hot Summer', motif: 'burst', hue: '#e0552a',
    meaning: '「里」是背面。四张「里季节」各取一个季节最坏的一面。夏天的背面是烤焦一切的酷暑。' },
  '裏夏「異常猛暑の焦土」': { zh: '里夏「异常酷暑的焦土」', motif: 'burst', hue: '#e0552a',
    meaning: '上一张在 Hard 以上的版本。' },
  '裏秋「ダイ・オブ・ファミン」': { zh: '里秋「死于饥荒」', origin: 'Die of Famine', motif: 'rain', hue: '#b5853a',
    meaning: '秋天是收获的季节，它的背面是颗粒无收的饥荒。' },
  '裏秋「異常枯死の餓鬼」': { zh: '里秋「异常枯死的饿鬼」', motif: 'rain', hue: '#b5853a',
    meaning: '庄稼枯死，饿死的人成了饿鬼。上一张在 Hard 以上的版本。' },
  '裏冬「ブラックスノーマン」': { zh: '里冬「黑色雪人」', origin: 'Black Snowman', motif: 'ring', hue: '#5a6a8a',
    meaning: '雪人本该是白的。',
    pattern: '黑色的弹靠近自机时会减速、变蓝。还是黑色的时候消不掉。' },
  '裏冬「異常降雪の雪だるま」': { zh: '里冬「异常降雪的雪人」', motif: 'ring', hue: '#5a6a8a',
    meaning: '上一张在 Hard 以上的版本。' },
  '裏春「エイプリルウィザード」': { zh: '里春「四月的魔术师」', origin: 'April Wizard', motif: 'fan', hue: '#e88aa8',
    meaning: 'April Wizard，四月的魔法师。和愚人节 April Fool 只差一个词。' },
  '裏春「異常落花の魔術使い」': { zh: '里春「异常落花的魔术师」', motif: 'fan', hue: '#e88aa8',
    meaning: '花落得不正常。上一张在 Hard 以上的版本。' },
  '「裏・ブリージーチェリーブロッサム」': { zh: '「里·微风樱花」', origin: 'Breezy Cherry Blossom', motif: 'fan', hue: '#e88aa8',
    meaning: '副季节选了春的时候出现。Breezy Cherry Blossom 是选人画面上配给灵梦的英文标语。四张最后的符卡用的正是四位自机的标语，前面各加一个「里」字。' },
  '「裏・パーフェクトサマーアイス」': { zh: '「里·完美夏冰」', origin: 'Perfect Summer Ice', motif: 'star', hue: '#4aa8e0',
    meaning: '副季节选了夏的时候出现。Perfect Summer Ice 是琪露诺的标语。' },
  '「裏・クレイジーフォールウィンド」': { zh: '「里·狂乱秋风」', origin: 'Crazy Fall Wind', motif: 'spiral', hue: '#b5853a',
    meaning: '副季节选了秋的时候出现。Crazy Fall Wind 是文的标语。' },
  '「裏・エクストリームウィンター」': { zh: '「里·极限之冬」', origin: 'Extreme Winter', motif: 'ring', hue: '#5a6a8a',
    meaning: '副季节选了冬的时候出现。Extreme Winter 是魔理沙的标语。' },

  // Extra
  '鼓舞「パワフルチアーズ」': { zh: '鼓舞「强力助威」', origin: 'Powerful Cheers', motif: 'burst', hue: '#d9788f',
    meaning: 'Cheers 是啦啦队的助威。她们的本职就是在别人背后给人鼓劲。' },
  '狂舞「クレイジーバックダンス」': { zh: '狂舞「疯狂伴舞」', origin: 'Crazy Back Dance', motif: 'burst', hue: '#4fa857',
    meaning: 'Back Dance 是伴舞，也是在背后跳的舞。两人的主题曲就叫 Crazy Backup Dancers。' },
  '弾舞「二つ目の台風」': { zh: '弹舞「第二个台风」', motif: 'spiral',
    meaning: '第二个台风。两人一起转起来的弹幕。' },
  '秘儀「リバースインヴォーカー」': { zh: '秘仪「逆向召唤者」', origin: 'Reverse Invoker', motif: 'ring',
    meaning: 'Invoker 是念咒召唤神灵的人。Extra 里隐岐奈的符卡都以「秘仪」开头。' },
  '秘儀「裏切りの後方射撃」': { zh: '秘仪「背叛的后方射击」', motif: 'knives',
    meaning: '「里切り」是背叛，字面是从背面砍。从背后打过来的子弹。' },
  '秘儀「弾幕の玉繭」': { zh: '秘仪「弹幕的玉茧」', motif: 'ring',
    meaning: '「玉茧」是两条蚕合结的一个茧。摩多罗神也被当作养蚕的神。' },
  '秘儀「穢那の火」': { zh: '秘仪「秽那之火」', motif: 'burst', hue: '#e0552a',
    meaning: '「秽那」读作 ena，和「胞衣」同音。胞衣是胎盘，日本古时把它当作守护婴儿的神来祭祀，有学者认为摩多罗神的来历和这种信仰有关。' },
  '秘儀「後戸の狂言」': { zh: '秘仪「后户的狂言」', motif: 'cage',
    meaning: '「后户」是佛堂的后门，摩多罗神被供在那里。传说能乐的前身就是在后户演给神看的滑稽戏。「狂言」是能乐里的喜剧。' },
  '秘儀「マターラドゥッカ」': { zh: '秘仪「摩多罗苦」', origin: 'Matara Dukkha', motif: 'spiral',
    meaning: 'Dukkha 是梵语的「苦」，佛教四谛的第一谛。' },
  '秘儀「七星の剣」': { zh: '秘仪「七星之剑」', motif: 'star',
    meaning: '摩多罗神的画像头顶画着北斗七星。七星剑是剑身上刻着北斗的剑，日本有一把相传是圣德太子的佩剑。' },
  '秘儀「無縁の芸能者」': { zh: '秘仪「无缘的艺能者」', motif: 'fan',
    meaning: '日本中世的艺人四处流浪，不属于任何一方领主，叫「无缘」之人。他们拜的神就是摩多罗神。' },
  '「背面の暗黒猿楽」': { zh: '「背面的暗黑猿乐」', motif: 'maze',
    meaning: '「猿乐」是能乐的旧称。在背后、在暗处演的猿乐。' },
  '「アナーキーバレットヘル」': { zh: '「无秩序弹幕地狱」', origin: 'Anarchy Bullet Hell', motif: 'burst',
    meaning: 'Anarchy 是无政府、没有秩序。隐岐奈的最后一张符卡。' },
};

const observation:Record<number,string>={
  1:'先看两边向下收拢的米弹。每束三颗，越飞越分散。Easy 第七拍就停，Normal 一直收至正下方。蓝色小玉从不同位置垂直落下。',
  3:'外侧米弹从斜上方扫到正下方，里侧的两列始终贴得更近。留意蓝色小玉，同一处会落下快慢两颗，Lunatic 的落点更密。',
  5:'两边的黄米弹先减速，再转弯向下交叉。Easy 两侧各六拍，Normal 各十拍。红色椭圆弹先悬在一旁，随后朝自机加速。图解保留录像的诱导方向。',
  7:'黄米弹分层转弯。Hard 每束两颗，Lunatic 三颗。看 Lunatic 开场，自机绕到上方后，后几拍米弹也翻向上方。图解沿用实机诱导，纸鹤另走一条路线。',
};

export const spellcards = buildCards(raw, ranges, notes).map(card => {
  const guide=observation[card.id];
  if(!guide)return card;
  return {...card,preview:`th16-${card.id}` as const,pattern:guide,previewNote:guide};
});
