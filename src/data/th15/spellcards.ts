import type { CardNote, OwnerRange } from '../types';
import raw from '../cards/th15.json';
import { buildCards } from '../../lib/cards';

// 编号、原名、关卡、难度来自 src/data/cards/th15.json。
// 道中 Boss 与关底 Boss 的划分对过日文攻略 wiki 的各关页面（Extra 除外）。
// Extra 的关底是赫卡提亚，中途纯狐加入；两人的符卡都登记在赫卡提亚名下，说明里注了是谁的。

const ranges: OwnerRange[] = [
  { from: 1, to: 2, owner: 'seiran', stage: '1 面道中' },
  { from: 3, to: 10, owner: 'seiran', stage: '1 面' },
  { from: 11, to: 22, owner: 'ringo', stage: '2 面' },
  { from: 23, to: 26, owner: 'doremy', stage: '3 面道中' },
  { from: 27, to: 42, owner: 'doremy', stage: '3 面' },
  { from: 43, to: 58, owner: 'sagume', stage: '4 面' },
  { from: 59, to: 78, owner: 'clownpiece', stage: '5 面' },
  { from: 79, to: 106, owner: 'junko', stage: '6 面' },
  { from: 107, to: 109, owner: 'doremy', stage: 'Extra 道中' },
  { from: 110, to: 119, owner: 'hecatia', stage: 'Extra' },
];

const notes: Record<string, CardNote> = {
  // 1 面 清兰
  '凶弾「スピードストライク」': { zh: '凶弹「高速打击」', origin: 'Speed Strike', motif: 'knives',
    meaning: 'Speed Strike，快速的一击。道中 Boss 战的符卡，只在 Hard 以上出现。' },
  '弾符「イーグルシューティング」': { zh: '弹符「鹰式射击」', origin: 'Eagle Shooting', motif: 'knives',
    meaning: 'Eagle 是她所在部队的名字，也是阿波罗 11 号登月舱的名字。',
    pattern: '一团团子弹形的弹朝自机打来，两侧有交叉的弹。' },
  '弾符「鷹は撃ち抜いた」': { zh: '弹符「鹰已击穿」', motif: 'knives',
    meaning: '阿波罗 11 号降落月面时，宇航员向地球报告的那句名言是「鹰已着陆」。这里改成了「鹰已击穿」。Lunatic 难度的版本。' },
  '銃符「ルナティックガン」': { zh: '铳符「月狂之枪」', origin: 'Lunatic Gun', motif: 'beam',
    meaning: 'Lunatic 是疯狂，词根是拉丁语的月亮：古人相信月光让人发疯。Lunatic Gun，月亮的枪，也是疯狂的枪。' },

  // 2 面 铃瑚
  '兎符「ストロベリーダンゴ」': { zh: '兔符「草莓团子」', origin: 'Strawberry Dango', motif: 'ring', hue: '#e86a8f',
    meaning: '草莓味的团子。团子是糯米粉搓的小圆子，三四个串成一串。' },
  '兎符「ベリーベリーダンゴ」': { zh: '兔符「莓莓团子」', origin: 'Berry Berry Dango', motif: 'ring', hue: '#e86a8f',
    meaning: 'Berry Berry 是莓果，日语里读起来又和 Very Very 一样。上一张在 Hard 以上的版本。' },
  '兎符「ダンゴインフリューエンス」': { zh: '兔符「团子影响力」', origin: 'Dango Influence', motif: 'burst',
    meaning: 'Influence 是影响力。她吃了团子就变强，这是团子的威力。',
    pattern: '先放几轮小弹，再用大弹把它们挤到画面边缘炸开。' },
  '月見「セプテンバーフルムーン」': { zh: '月见「九月的满月」', origin: 'September Full Moon', motif: 'ring', hue: '#e8c85a',
    meaning: '「月见」是赏月。农历八月十五的中秋月大多落在公历九月，日本人这一晚供上团子赏月，那团子就叫月见团子。' },
  '月見酒「ルナティックセプテンバー」': { zh: '月见酒「月狂的九月」', origin: 'Lunatic September', motif: 'ring', hue: '#e8c85a',
    meaning: '「月见酒」是对着月亮喝的酒。Lunatic 难度的版本。' },

  // 3 面 哆来咪
  '夢符「緋色の悪夢」': { zh: '梦符「绯色的噩梦」', motif: 'burst', hue: '#d9453a',
    meaning: '绯色是鲜红。哆来咪的符卡按颜色排：红、蓝、黄，最后是标题里的绀。道中 Boss 战的符卡。' },
  '夢符「緋色の圧迫悪夢」': { zh: '梦符「绯色的压迫噩梦」', motif: 'burst', hue: '#d9453a',
    meaning: '压得人喘不过气的噩梦。上一张在 Hard 以上的版本。' },
  '夢符「藍色の愁夢」': { zh: '梦符「蓝色的愁梦」', motif: 'cage', hue: '#3a5fd9',
    meaning: '带着愁绪的梦。' },
  '夢符「藍色の愁三重夢」': { zh: '梦符「蓝色的三重愁梦」', motif: 'cage', hue: '#3a5fd9',
    meaning: '愁梦叠了三重。Hard 难度的版本。' },
  '夢符「愁永遠の夢」': { zh: '梦符「永愁之梦」', motif: 'cage', hue: '#3a5fd9',
    meaning: '永远醒不过来的愁梦。Lunatic 难度的版本。' },
  '夢符「刈安色の迷夢」': { zh: '梦符「刈安色的迷梦」', motif: 'spiral', hue: '#d9c24a',
    meaning: '刈安是一种禾草，日本自古用它染黄色，染出来的略带青的黄就叫刈安色。迷梦是让人走不出去的梦。',
    pattern: '弹排成旋涡转动，要钻进中间的空洞里躲。' },
  '夢符「刈安色の錯綜迷夢」': { zh: '梦符「刈安色的错综迷梦」', motif: 'spiral', hue: '#d9c24a',
    meaning: '迷梦变得更加错综。上一张在 Hard 以上的版本。' },
  '夢符「ドリームキャッチャー」': { zh: '梦符「捕梦网」', origin: 'Dream Catcher', motif: 'beam',
    meaning: '捕梦网是北美原住民的护身符：一个圆环里编着网，挂在床头，相传能把噩梦拦在网上。',
    pattern: '激光碰到画面边缘会反射。' },
  '夢符「蒼色のドリームキャッチャー」': { zh: '梦符「苍色的捕梦网」', motif: 'beam',
    meaning: '加了一层青色。Hard 难度的版本。' },
  '夢符「夢我夢中」': { zh: '梦符「梦我梦中」', motif: 'beam',
    meaning: '日语成语「无我梦中」是忘我、入迷的意思。她把「无」换成了同音的「梦」。Lunatic 难度的版本。' },
  '月符「紺色の狂夢」': { zh: '月符「绀色的狂梦」', motif: 'spiral', hue: '#2a3fa8',
    meaning: '绀是带紫的深蓝，本作标题「绀珠传」里的那个字。哆来咪的最后一张符卡。' },

  // 4 面 探女
  '玉符「烏合の呪」': { zh: '玉符「乌合之咒」', motif: 'ring',
    meaning: '「乌合」出自成语「乌合之众」，像乌鸦一样聚在一起、没有章法的一群。',
    pattern: '阴阳玉落下来，放出符札，符札再转向自机。' },
  '玉符「烏合の逆呪」': { zh: '玉符「乌合的逆咒」', motif: 'ring',
    meaning: '咒反了过来。逆转是她的能力。Hard 难度的版本。' },
  '玉符「烏合の二重呪」': { zh: '玉符「乌合的二重咒」', motif: 'ring',
    meaning: '咒叠了两重。Lunatic 难度的版本。' },
  '玉符「穢身探知型機雷」': { zh: '玉符「秽身探知型水雷」', motif: 'burst',
    meaning: '专门探测「带着秽的身体」的水雷。秽是月之民对生死的称呼，地上的活物人人都有。',
    pattern: '阴阳玉笔直冲向自机，消失时留下一团弹。' },
  '玉符「穢身探知型機雷 改」': { zh: '玉符「秽身探知型水雷 改」', motif: 'burst',
    meaning: '改良型。上一张在 Hard 以上的版本。' },
  '玉符「神々の弾冠」': { zh: '玉符「众神的弹冠」', motif: 'star', hue: '#e8c85a',
    meaning: '用弹排成的冠。汉语里本来有「弹冠」这个词，是弹去帽子上的灰、准备出来做官。' },
  '玉符「神々の光り輝く弾冠」': { zh: '玉符「众神的光辉弹冠」', motif: 'star', hue: '#e8c85a',
    meaning: '放着光的弹冠。上一张在 Hard 以上的版本。' },
  '「片翼の白鷺」': { zh: '「单翼的白鹭」', motif: 'beam',
    meaning: '只有一只翅膀的白鹭，说的是她自己。探女的最后一张符卡。',
    pattern: '她在画面的左右和上方来回移动，一路放出激光。' },

  // 5 面 克劳恩皮丝
  '獄符「ヘルエクリプス」': { zh: '狱符「地狱之蚀」', origin: 'Hell Eclipse', motif: 'ring',
    meaning: 'Eclipse 是日食、月食。',
    pattern: '一个月亮绕着场地转，把放弹的源头遮在后面。' },
  '獄符「地獄の蝕」': { zh: '狱符「地狱的蚀」', motif: 'ring',
    meaning: '和上一张意思相同，换成了日语。Hard 以上的版本。' },
  '獄符「フラッシュアンドストライプ」': { zh: '狱符「闪光与条纹」', origin: 'Flash and Stripe', motif: 'beam',
    meaning: '美国国旗叫 Stars and Stripes，星与条。这里把星换成了闪光。',
    pattern: '一排排固定的激光是条纹，中间夹着星形的弹。' },
  '獄符「スターアンドストライプ」': { zh: '狱符「星与条纹」', origin: 'Star and Stripe', motif: 'beam',
    meaning: '星条旗本身。上一张在 Hard 以上的版本。' },
  '獄炎「グレイズインフェルノ」': { zh: '狱炎「擦弹炼狱」', origin: 'Graze Inferno', motif: 'burst',
    meaning: 'Graze 是擦弹，Inferno 是地狱的烈火。',
    pattern: '这种弹被擦到就会减速。' },
  '獄炎「かすりの獄意」': { zh: '狱炎「擦弹的狱意」', motif: 'burst',
    meaning: '「かすり」就是擦弹的日语说法。Lunatic 难度的版本。' },
  '地獄「ストライプドアビス」': { zh: '地狱「条纹深渊」', origin: 'Striped Abyss', motif: 'beam',
    meaning: 'Striped Abyss，布满条纹的深渊。' },
  '「フェイクアポロ」': { zh: '「伪阿波罗」', origin: 'Fake Apollo', motif: 'ring',
    meaning: '假的阿波罗。指那个流传很广的阴谋论：登月是在摄影棚里拍的。',
    pattern: '三个月亮转着穿过画面，经过的地方弹会被抹掉。' },
  '「アポロ捏造説」': { zh: '「阿波罗捏造说」', motif: 'ring',
    meaning: '「捏造说」就是造假论。在这个故事里，月亮上确实另有一座城，人类看见的才是假象。上一张在 Hard 以上的版本，也是她的最后一张符卡。' },

  // 6 面 纯狐
  '「掌の純光」': { zh: '「掌上的纯光」', motif: 'beam', meaning: '手心里托着的纯粹的光。' },
  '「殺意の百合」': { zh: '「杀意的百合」', motif: 'fan',
    meaning: '带着杀意的百合花。',
    pattern: '弹撞到画面边缘，从撞上的地方开出百合花形的激光。' },
  '「原始の神霊界」': { zh: '「原始的神灵界」', motif: 'burst', meaning: '太古的神灵的世界。纯狐自己就是神灵。' },
  '「現代の神霊界」': { zh: '「现代的神灵界」', motif: 'burst', meaning: '从原始换成了现代。上一张在 Hard 以上的版本。' },
  '「震え凍える星」': { zh: '「颤抖冻结的星」', motif: 'star', meaning: '冷得发抖的星星。' },
  '「純粋なる狂気」': { zh: '「纯粹的疯狂」', motif: 'spiral',
    meaning: '提纯到只剩疯狂。她的主题曲叫 Pure Furies，纯粹的复仇女神。' },
  '「溢れ出る瑕穢」': { zh: '「满溢的瑕秽」', motif: 'ring',
    meaning: '「瑕秽」是瑕疵和污秽。月之民最怕的东西满得溢了出来。',
    pattern: '这一张打不掉，只能撑到时间结束。' },
  '「地上穢の純化」': { zh: '「地上秽的纯化」', motif: 'ring', meaning: '把地上的秽提纯。Lunatic 难度的版本。' },
  '純符「ピュアリーバレットヘル」': { zh: '纯符「纯粹的弹幕地狱」', origin: 'Purely Bullet Hell', motif: 'burst',
    meaning: 'Bullet Hell 是英语里对弹幕游戏的称呼。没有花样，只有弹。',
    pattern: '随着她的体力减少，弹的种类一层层加上去。' },
  '純符「純粋な弾幕地獄」': { zh: '纯符「纯粹的弹幕地狱」', motif: 'burst',
    meaning: '和上一张意思相同，换成了日语。Hard 以上的版本，也是纯狐的最后一张符卡。' },

  // Extra 哆来咪、赫卡提亚、纯狐
  '胡蝶「バタフライサプランテーション」': { zh: '胡蝶「蝴蝶取代」', origin: 'Butterfly Supplantation', motif: 'fan',
    meaning: '庄周梦见自己变成蝴蝶，醒来不知是自己梦见了蝴蝶，还是蝴蝶梦见了自己。Supplantation 是取而代之。' },
  '超特急「ドリームエクスプレス」': { zh: '超特急「梦境特快」', origin: 'Dream Express', motif: 'beam',
    meaning: 'Dream Express，梦的特快列车。「超特急」是新干线刚开通时的叫法。' },
  '這夢「クリーピングバレット」': { zh: '爬梦「匍匐之弹」', origin: 'Creeping Bullet', motif: 'wave',
    meaning: 'Creeping 是贴着地面慢慢爬。「這夢」的「這」就是爬的意思。' },
  '異界「逢魔ガ刻」': { zh: '异界「逢魔之刻」', motif: 'burst', hue: '#d9453a',
    meaning: '「逢魔时」是黄昏。日本人相信天色将暗未暗的时候最容易撞见妖魔。红发的异界之身用的符卡。' },
  '地球「邪穢在身」': { zh: '地球「邪秽在身」', motif: 'rain', hue: '#3f6fd9',
    meaning: '身上带着邪秽。蓝发的地球之身用的符卡。' },
  '月「アポロ反射鏡」': { zh: '月「阿波罗反射镜」', motif: 'beam', hue: '#e8c85a',
    meaning: '阿波罗宇航员在月面留下了几块反射镜，从地球打一束激光过去，量它返回的时间，就能算出地月距离。金发的月之身用的符卡。' },
  '「袋の鼠を追い詰める為の単純な弾幕」': { zh: '「为把袋中之鼠逼入绝境的单纯弹幕」', motif: 'cage',
    meaning: '「袋中之鼠」是日语俗语，无路可逃的人。这一张是纯狐的。' },
  '異界「地獄のノンイデアル弾幕」': { zh: '异界「地狱的非理想弹幕」', origin: 'Non-Ideal', motif: 'burst', hue: '#d9453a',
    meaning: 'Non-Ideal，非理想的、不按理论来的。异界之身的第二张。' },
  '地球「地獄に降る雨」': { zh: '地球「落在地狱的雨」', motif: 'rain', hue: '#3f6fd9',
    meaning: '地狱里下的雨。地球之身的第二张。' },
  '月「ルナティックインパクト」': { zh: '月「月狂冲击」', origin: 'Lunatic Impact', motif: 'burst', hue: '#e8c85a',
    meaning: 'Impact 是撞击。月之身的第二张。' },
  '「人を殺める為の純粋な弾幕」': { zh: '「为杀人而生的纯粹弹幕」', motif: 'knives',
    meaning: '只为取人性命的弹幕。这一张也是纯狐的。' },
  '「トリニタリアンラプソディ」': { zh: '「三位一体狂想曲」', origin: 'Trinitarian Rhapsody', motif: 'star',
    meaning: 'Trinitarian 是三位一体的。三个身体一起上。' },
  '「最初で最後の無名の弾幕」': { zh: '「最初也是最后的无名弹幕」', motif: 'ring',
    meaning: '没有名字的弹幕，只此一次。赫卡提亚和纯狐两人合用的最后一张。' },
};

const observation:Record<number,string>={
  1:'粉色杏仁弹先挤成几道亮线，随着前后排的距离拉大，弹列会向一侧弯过去。Lunatic 内圈多了一层慢弹，下一轮起手时还没走完。',
  3:'白色中弹减速，在半圆上分成沿切线飞出的红鳞弹。先看清两股红弹的交点，再把蓝色弹簇引到侧面。Normal 和 Hard 还会接上密集的交叉弹列。',
  6:'白弹沿弧线铺开，分成两路贴着圆周飞走。清兰移动时，新一排交叉线会偏向另一侧。看准蓝色锥形弹簇的尖端，给横移留出空隙。',
  7:'一簇簇枪弹先后穿过同一片区域。弹簇尖端指向出弹时的目标，后排越张越宽。高难度还要留意后面压下来的慢弹列，Lunatic 会绕成螺旋。',
};

export const spellcards = buildCards(raw, ranges, notes).map(card => {
  const guide=observation[card.id];
  if(!guide)return card;
  return {...card,preview:`th15-${card.id}` as const,pattern:card.pattern??guide,previewNote:guide};
});
