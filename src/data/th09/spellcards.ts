import type { CardNote, ExtraCard } from '../types';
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

let n = 0;
const card = (
  owner: string, group: string, level: Level, ja: string, zh: string,
  motif: CardNote['motif'], meaning: string, origin?: string,
): ExtraCard => ({
  no: `C${++n}`, owner, ja, zh, origin, motif, meaning,
  stage: levelLabel[level], label: levelLabel[level], group, place: 'after',
});

const extras: ExtraCard[] = [
  card('reimu', '博丽灵梦', 'Lv2', '霊符「陰陽印」', '灵符「阴阳印」', 'ring',
    '阴阳之印。灵梦的宝物是阴阳玉，印的就是它的纹样。'),
  card('reimu', '博丽灵梦', 'Lv3', '霊符「夢想封印」', '灵符「梦想封印」', 'burst',
    '博丽巫女的招牌封印术，从红魔乡一路用到这里。'),
  card('reimu', '博丽灵梦', 'Boss', '霊符「博麗幻影」', '灵符「博丽幻影」', 'cross',
    '博丽的幻影。Boss 攻击时，自己的分身会出现在对方的画面里，名字说的就是这个。'),

  card('marisa', '雾雨魔理沙', 'Lv2', '魔符「スターダスト」', '魔符「星尘」', 'star',
    'Stardust，星尘。下面那张「星尘幻想」的缩水版。', 'Stardust'),
  card('marisa', '雾雨魔理沙', 'Lv3', '魔符「スターダストレヴァリエ」', '魔符「星尘幻想」', 'star',
    'Stardust 是星尘，Reverie 是白日梦。她从红魔乡起就在用的 Bomb。', 'Stardust Reverie'),
  card('marisa', '雾雨魔理沙', 'Boss', '魔符「イリュージョンスター」', '魔符「幻觉之星」', 'spiral',
    'Illusion Star，幻象的星星。', 'Illusion Star'),

  card('sakuya', '十六夜咲夜', 'Lv2·Lv3', '時符「プライベートヴィジョン」', '时符「个人幻影」', 'knives',
    'Private Vision，只有自己看得见的景象：时间停止的世界，只有她一个人能看到。', 'Private Vision'),
  card('sakuya', '十六夜咲夜', 'Boss', '時符「ミステリアスジャック」', '时符「神秘的杰克」', 'knives',
    'Mysterious Jack。她的符卡里不止一次出现「杰克」，都指向那位使刀的开膛手杰克。', 'Mysterious Jack'),

  card('youmu', '魂魄妖梦', 'Lv2·Lv3', '迷符「纏縛剣」', '迷符「缠缚剑」', 'cross',
    '缠住、捆住对手的剑。她的短刀白楼剑能斩断人的迷惘，所以前缀是「迷符」。'),
  card('youmu', '魂魄妖梦', 'Boss', '迷符「半身大悟」', '迷符「半身大悟」', 'wave',
    '「半身」是她那一半幽灵，「大悟」是彻底的觉悟。只有一半悟了。'),

  card('reisen', '铃仙·优昙华院·因幡', 'Lv2·Lv3', '波符「月面波紋（ルナウェーブ）」', '波符「月面波纹（Luna Wave）」', 'ring',
    'Luna Wave，月亮的波。她操纵的是波，故乡是月面。', 'Luna Wave'),
  card('reisen', '铃仙·优昙华院·因幡', 'Boss', '散符「栄華之夢（ルナメガロポリス）」', '散符「荣华之梦（Luna Megalopolis）」', 'burst',
    'Megalopolis 是巨型都市，Luna Megalopolis 就是月之都。汉字写作「荣华之梦」：她抛下的那座繁华的都城，如今只是一场梦。', 'Luna Megalopolis'),

  card('cirno', '琪露诺', 'Lv2·Lv3', '凍符「パーフェクトフリーズ」', '冻符「完美冻结」', 'burst',
    'Perfect Freeze，完全冻结。她在红魔乡里的代表符卡。', 'Perfect Freeze'),
  card('cirno', '琪露诺', 'Boss', '凍符「コールドディヴィニティー」', '冻符「冷冻之神」', 'ring',
    'Cold Divinity，寒冷的神性。', 'Cold Divinity'),

  card('lyrica', '莉莉卡·普莉兹姆利巴', 'Lv2·Lv3', '騒符「ソウルノイズフロー」', '骚符「灵魂的噪音流」', 'wave',
    'Soul Noise Flow，灵魂的噪音之流。三姐妹的 Lv2、Lv3 符卡名字各不相同，正好对应各自的音色：莉莉卡是「流」，梅露兰是「快乐」，露娜萨是「忧郁」。', 'Soul Noise Flow'),
  card('lyrica', '莉莉卡·普莉兹姆利巴', 'Boss', '騒符「リリカ・ソロライブ」', '骚符「莉莉卡独奏现场」', 'rain',
    'Lyrica Solo Live，莉莉卡的个人演出。', 'Lyrica Solo Live'),

  card('merlin', '梅露兰·普莉兹姆利巴', 'Lv2·Lv3', '騒符「ソウルゴーハッピー」', '骚符「灵魂的快乐」', 'spiral',
    'Soul Go Happy，让灵魂快乐起来。她的号声让人亢奋。', 'Soul Go Happy'),
  card('merlin', '梅露兰·普莉兹姆利巴', 'Boss', '騒符「メルラン・ハッピーライブ」', '骚符「梅露兰快乐现场」', 'spiral',
    'Merlin Happy Live。两个姐妹的 Boss 攻击都叫「独奏现场」，只有她的叫「快乐现场」。', 'Merlin Happy Live'),

  card('lunasa', '露娜萨·普莉兹姆利巴', 'Lv2·Lv3', '騒符「ノイズメランコリー」', '骚符「噪音的忧郁」', 'wave',
    'Noise Melancholy，噪音的忧郁。她的琴声让人消沉。', 'Noise Melancholy'),
  card('lunasa', '露娜萨·普莉兹姆利巴', 'Boss', '騒符「ルナサ・ソロライブ」', '骚符「露娜萨独奏现场」', 'wave',
    'Lunasa Solo Live，露娜萨的个人演出。', 'Lunasa Solo Live'),

  card('mystia', '米斯蒂娅·萝蕾拉', 'Lv2', '鳥符「ヒューマンケージ」', '鸟符「人类牢笼」', 'cage',
    'Human Cage，关人的笼子。平时是人把鸟关进笼子，这回反过来了。', 'Human Cage'),
  card('mystia', '米斯蒂娅·萝蕾拉', 'Lv3', '鳥符「ヒューマンケージダブル」', '鸟符「双重人类牢笼」', 'cage',
    '两重的人类牢笼。', 'Human Cage Double'),
  card('mystia', '米斯蒂娅·萝蕾拉', 'Boss', '鳥符「ミステリアスソング」', '鸟符「神秘之歌」', 'ring',
    'Mysterious Song，神秘的歌。Mysterious 和她的名字 Mystia 谐音。', 'Mysterious Song'),

  card('tewi', '因幡帝', 'Lv2·Lv3', '兎符「開運大紋」', '兔符「开运大纹」', 'star',
    '「开运」是招来好运，「大纹」是大幅的纹章。她的能力就是给人带来好运。'),
  card('tewi', '因幡帝', 'Boss', '兎符「因幡の素兎」', '兔符「因幡的白兔」', 'burst',
    '《古事记》里那只骗鳄鱼搭桥过海的兔子，原文就写作「素兔」。这是她的原型。'),

  card('aya', '射命丸文', 'Lv2·Lv3', '風符「風神一扇」', '风符「风神一扇」', 'fan',
    '风神的一扇。天狗手里的团扇一挥，就是一阵狂风。'),
  card('aya', '射命丸文', 'Boss', '疾風「風神少女」', '疾风「风神少女」', 'spiral',
    '风神少女是她的外号，也是她主题曲的名字。'),

  card('medicine', '梅蒂欣·梅兰可莉', 'Lv2·Lv3', '毒符「神経の毒」', '毒符「神经之毒」', 'burst',
    '作用于神经的毒。'),
  card('medicine', '梅蒂欣·梅兰可莉', 'Boss', '毒符「憂鬱の毒」', '毒符「忧郁之毒」', 'wave',
    '让人忧郁的毒。「忧郁」就是她的姓 Melancholy。她的毒不只伤身，也能改变人的情绪。'),

  card('yuuka', '风见幽香', 'Lv2·Lv3', '花符「幻想郷の開花」', '花符「幻想乡的开花」', 'ring',
    '让整个幻想乡开花。这正是本作里发生的事，虽然这回不是她干的。'),
  card('yuuka', '风见幽香', 'Boss', '幻想「花鳥風月、嘯風弄月」', '幻想「花鸟风月，啸风弄月」', 'spiral',
    '「花鸟风月」是日语里对自然美景的总称，也指赏玩它们的风雅。「啸风弄月」是迎风长啸、对月赏玩，形容纵情于自然。两个四字词叠在一起，里面有两个风、两个月。'),

  card('komachi', '小野塚小町', 'Lv2·Lv3', '投銭「宵越しの銭」', '投钱「不留隔夜钱」', 'rain',
    '江户人的口头禅是「钱不留过夜」，挣了当天就花光。死者渡三途河要交六文钱的船钱，她就拿这些铜钱当弹幕扔。'),
  card('komachi', '小野塚小町', 'Boss', '死神「ヒガンルトゥール」', '死神「彼岸归航」', 'wave',
    'Higan 是日语的「彼岸」，Retour 是法语的「归来」。从彼岸返航。本作标题画面的曲名副题也是 Higan Retour。', 'Higan Retour'),

  card('eiki', '四季映姬·夜摩仙那度', 'Lv2·Lv3', '罪符「彷徨える大罪」', '罪符「彷徨的大罪」', 'cross',
    '四处游荡的大罪。背着罪的人找不到归处。'),
  card('eiki', '四季映姬·夜摩仙那度', 'Boss', '審判「ラストジャッジメント」', '审判「最终审判」', 'beam',
    'Last Judgement，最后的审判。这个词在西方指世界末日时对所有人的审判。阎魔的判决一锤定音，没有上诉。', 'Last Judgement'),
];

export const spellcards = buildCards([], [], {}, extras);
