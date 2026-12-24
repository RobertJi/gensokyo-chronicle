import type { CardNote, Difficulty, ExtraCard } from '../types';
import { buildCards } from '../../lib/cards';

// 花映塚是对战作，符卡没有编号。每个人物有两到三张：
// 蓄力到 Lv2、Lv3 时放出的符卡，和蓄满后亲自到对方画面里当 Boss 的「Boss 攻击」。

type Level = 'Lv2' | 'Lv3' | 'Lv2·Lv3' | 'Boss';
const levelLabel: Record<Level, string> = {
  Lv2: 'Lv2 蓄力攻击',
  Lv3: 'Lv3 蓄力攻击',
  'Lv2·Lv3': 'Lv2、Lv3 蓄力攻击',
  Boss: 'Boss 攻击',
};

// 风神一扇只找到 Lv2 的录像，Lv3 没有演示
const demos = (no: number, level: Level) => (no === 26 ? ['Lv2'] : level.split('·')) as Difficulty[];

let n = 0;
const card = (
  owner: string, group: string, level: Level, ja: string, zh: string,
  motif: CardNote['motif'], meaning: string, origin?: string,
): ExtraCard => ({
  no: `C${++n}`, preview: `th09-${n}`, diffs: demos(n, level), owner, ja, zh, origin, motif, meaning,
  stage: levelLabel[level], label: levelLabel[level], group, place: 'after',
});

const extras: ExtraCard[] = [
  card('reimu', '博丽灵梦', 'Lv2', '霊符「陰陽印」', '灵符「阴阳印」', 'ring',
    '阴阳之印。灵梦的宝物是阴阳玉，印的就是它的纹样。'),
  card('reimu', '博丽灵梦', 'Lv3', '霊符「夢想封印」', '灵符「梦想封印」', 'burst',
    '「梦想」指梦境与幻象。「梦想封印」是博丽巫女借梦幻之力封住妖魔的法术。'),
  card('reimu', '博丽灵梦', 'Boss', '霊符「博麗幻影」', '灵符「博丽幻影」', 'cross',
    '「博丽」是巫女灵梦的姓氏。「幻影」指形貌与本人相同、却没有实体的分身。'),

  card('marisa', '雾雨魔理沙', 'Lv2', '魔符「スターダスト」', '魔符「星尘」', 'star',
    'Stardust 指星尘，既可指星际间的细小尘粒，也可用来形容夜空中点点星光。', 'Stardust'),
  card('marisa', '雾雨魔理沙', 'Lv3', '魔符「スターダストレヴァリエ」', '魔符「星尘幻想」', 'star',
    'Stardust 是星尘，Reverie 是白日梦。合起来有在漫天星光下陷入遐想的意味。', 'Stardust Reverie'),
  card('marisa', '雾雨魔理沙', 'Boss', '魔符「イリュージョンスター」', '魔符「幻觉之星」', 'spiral',
    'Illusion Star，幻象的星星。', 'Illusion Star'),

  card('sakuya', '十六夜咲夜', 'Lv2·Lv3', '時符「プライベートヴィジョン」', '时符「个人幻影」', 'knives',
    'Private Vision 意为只属于自己的视野。咲夜能停止时间，在万物静止的瞬间，只有她仍能自由行动。', 'Private Vision'),
  card('sakuya', '十六夜咲夜', 'Boss', '時符「ミステリアスジャック」', '时符「神秘的杰克」', 'knives',
    'Mysterious Jack 意为神秘的杰克。这个名字让人联想到十九世纪末在伦敦犯案、至今身份不明的「开膛手杰克」。', 'Mysterious Jack'),

  card('youmu', '魂魄妖梦', 'Lv2·Lv3', '迷符「纏縛剣」', '迷符「缠缚剑」', 'cross',
    '缠住、捆住对手的剑。她的短刀白楼剑能斩断人的迷惘，所以前缀是「迷符」。'),
  card('youmu', '魂魄妖梦', 'Boss', '迷符「半身大悟」', '迷符「半身大悟」', 'wave',
    '「半身」指魂魄妖梦身旁的半灵。妖梦是半人半灵，幽灵的一半常伴在她左右。「大悟」是佛教用语，指彻底觉悟。'),

  card('reisen', '铃仙·优昙华院·因幡', 'Lv2·Lv3', '波符「月面波紋（ルナウェーブ）」', '波符「月面波纹（Luna Wave）」', 'ring',
    'Luna 指月亮，Wave 指波。铃仙来自月面，能操纵波长，「月面波纹」把她的故乡和能力连在一起。', 'Luna Wave'),
  card('reisen', '铃仙·优昙华院·因幡', 'Boss', '散符「栄華之夢（ルナメガロポリス）」', '散符「荣华之梦（Luna Megalopolis）」', 'burst',
    'Luna 指月亮，Megalopolis 指大都市，合起来指铃仙故乡的月之都。「荣华之梦」把都城昔日的繁华比作一场梦。', 'Luna Megalopolis'),

  card('cirno', '琪露诺', 'Lv2·Lv3', '凍符「パーフェクトフリーズ」', '冻符「完美冻结」', 'burst',
    'Perfect Freeze 意为完全冻结。琪露诺操纵冷气的能力足以让周围的事物结冰，连飞行中的弹丸也能冻住。', 'Perfect Freeze'),
  card('cirno', '琪露诺', 'Boss', '凍符「コールドディヴィニティー」', '冻符「冷冻之神」', 'ring',
    'Cold Divinity，寒冷的神性。', 'Cold Divinity'),

  card('lyrica', '莉莉卡·普莉兹姆利巴', 'Lv2·Lv3', '騒符「ソウルノイズフロー」', '骚符「灵魂的噪音流」', 'wave',
    'Soul Noise Flow 意为灵魂的噪音之流。莉莉卡是擅长键盘乐器的骚灵，「流」形容琴音接连不断地涌出。', 'Soul Noise Flow'),
  card('lyrica', '莉莉卡·普莉兹姆利巴', 'Boss', '騒符「リリカ・ソロライブ」', '骚符「莉莉卡独奏现场」', 'rain',
    'Lyrica Solo Live，莉莉卡的个人演出。', 'Lyrica Solo Live'),

  card('merlin', '梅露兰·普莉兹姆利巴', 'Lv2·Lv3', '騒符「ソウルゴーハッピー」', '骚符「灵魂的快乐」', 'spiral',
    'Soul Go Happy，让灵魂快乐起来。她的号声让人亢奋。', 'Soul Go Happy'),
  card('merlin', '梅露兰·普莉兹姆利巴', 'Boss', '騒符「メルラン・ハッピーライブ」', '骚符「梅露兰快乐现场」', 'spiral',
    'Merlin 是小号手梅露兰的名字，Happy Live 意为欢乐的现场演出。她的小号声能使人情绪高涨。', 'Merlin Happy Live'),

  card('lunasa', '露娜萨·普莉兹姆利巴', 'Lv2·Lv3', '騒符「ノイズメランコリー」', '骚符「噪音的忧郁」', 'wave',
    'Noise Melancholy，噪音的忧郁。她的琴声让人消沉。', 'Noise Melancholy'),
  card('lunasa', '露娜萨·普莉兹姆利巴', 'Boss', '騒符「ルナサ・ソロライブ」', '骚符「露娜萨独奏现场」', 'wave',
    'Lunasa Solo Live，露娜萨的个人演出。', 'Lunasa Solo Live'),

  card('mystia', '米斯蒂娅·萝蕾拉', 'Lv2', '鳥符「ヒューマンケージ」', '鸟符「人类牢笼」', 'cage',
    'Human Cage 意为关人的笼子。米斯蒂娅是夜雀，符名把鸟笼里囚禁的对象写成了人。', 'Human Cage'),
  card('mystia', '米斯蒂娅·萝蕾拉', 'Lv3', '鳥符「ヒューマンケージダブル」', '鸟符「双重人类牢笼」', 'cage',
    'Human Cage 指囚禁人的牢笼，Double 意为双重，合起来便是两重关人的鸟笼。', 'Human Cage Double'),
  card('mystia', '米斯蒂娅·萝蕾拉', 'Boss', '鳥符「ミステリアスソング」', '鸟符「神秘之歌」', 'ring',
    'Mysterious Song，神秘的歌。Mysterious 和她的名字 Mystia 谐音。', 'Mysterious Song'),

  card('tewi', '因幡帝', 'Lv2·Lv3', '兎符「開運大紋」', '兔符「开运大纹」', 'star',
    '「开运」是招来好运，「大纹」是大幅的纹章。她的能力就是给人带来好运。'),
  card('tewi', '因幡帝', 'Boss', '兎符「因幡の素兎」', '兔符「因幡的白兔」', 'burst',
    '「因幡の素兎」指《古事记》中的因幡白兔。它哄骗海中的「和邇」排成一列，踩着它们的背渡海，计谋败露后被剥去了皮毛。「素兔」可解作赤裸的兔子。'),

  card('aya', '射命丸文', 'Lv2·Lv3', '風符「風神一扇」', '风符「风神一扇」', 'fan',
    '风神的一扇。天狗手里的团扇一挥，就是一阵狂风。'),
  card('aya', '射命丸文', 'Boss', '疾風「風神少女」', '疾风「风神少女」', 'spiral',
    '「风神少女」指鸦天狗射命丸文。她能自在地操纵风，手中的团扇一挥便能掀起狂风。《风神少女》也是她的主题曲名。'),

  card('medicine', '梅蒂欣·梅兰可莉', 'Lv2·Lv3', '毒符「神経の毒」', '毒符「神经之毒」', 'burst',
    '作用于神经的毒。'),
  card('medicine', '梅蒂欣·梅兰可莉', 'Boss', '毒符「憂鬱の毒」', '毒符「忧郁之毒」', 'wave',
    '让人忧郁的毒。「忧郁」就是她的姓 Melancholy。她的毒不只伤身，也能改变人的情绪。'),

  card('yuuka', '风见幽香', 'Lv2·Lv3', '花符「幻想郷の開花」', '花符「幻想乡的开花」', 'ring',
    '「开花」指幻想乡各地的花不分时节一齐盛开的异象。风见幽香是能操纵花朵的妖怪。'),
  card('yuuka', '风见幽香', 'Boss', '幻想「花鳥風月、嘯風弄月」', '幻想「花鸟风月，啸风弄月」', 'spiral',
    '「花鸟风月」是日语里对四时美景的总称，也指欣赏自然的风雅情趣。「啸风弄月」意为迎风长啸、对月吟咏，形容纵情山水。'),

  card('komachi', '小野塚小町', 'Lv2·Lv3', '投銭「宵越しの銭」', '投钱「不留隔夜钱」', 'rain',
    '「宵越しの銭」指留到第二天的钱。江户有句俗语「宵越しの銭は持たない」，形容当天挣的钱当天花完。「投钱」指把铜钱掷出去。'),
  card('komachi', '小野塚小町', 'Boss', '死神「ヒガンルトゥール」', '死神「彼岸归航」', 'wave',
    'Higan 是日语「彼岸」的读音，Retour 是法语的归来、返程。小野塚小町是往返于三途河两岸的船夫，符名可解作从彼岸返航。', 'Higan Retour'),

  card('eiki', '四季映姬·夜摩仙那度', 'Lv2·Lv3', '罪符「彷徨える大罪」', '罪符「彷徨的大罪」', 'cross',
    '四处游荡的大罪。背着罪的人找不到归处。'),
  card('eiki', '四季映姬·夜摩仙那度', 'Boss', '審判「ラストジャッジメント」', '审判「最终审判」', 'beam',
    'Last Judgement 即「最后的审判」，在基督教中指世界终末时上帝对众人的审判。四季映姬是审判亡者生前善恶的阎魔。', 'Last Judgement'),
];

export const spellcards = buildCards([], [], {}, extras);
