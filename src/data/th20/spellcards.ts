import type { CardNote, Difficulty, ExtraCard } from '../types';
import { buildCards } from '../../lib/cards';

// 锦上京的符卡没有拿到游戏内的编号表。
// 符名、所在关卡、难度来自日文攻略 wiki 的各关页面，这里按关卡顺序排列，不编号。
// 「弹幕」只写了攻略页上提到的；名字的出处有拿不准的地方，正文里都写了「可能」。

const EN: Difficulty[] = ['E', 'N'];
const HL: Difficulty[] = ['H', 'L'];
const ALL: Difficulty[] = ['E', 'N', 'H', 'L'];
const EX: Difficulty[] = ['EX'];

let n = 0;
const card = (
  owner: string, stage: string, diffs: Difficulty[], ja: string, zh: string,
  motif: CardNote['motif'], meaning: string, more: Partial<CardNote> = {},
): ExtraCard => ({
  no: `C${++n}`, owner, ja, zh, motif, meaning, ...more,
  stage, label: stage, group: stage.split(' · ')[0].replace(/道中$/, '').trim(), diffs, place: 'after',
});

const extras: ExtraCard[] = [
  // 1 面 姥芽
  card('ubame', '1 面', EN, '塵符「コズミックダスト」', '尘符「宇宙尘」', 'rain',
    'Cosmic Dust，宇宙里飘着的尘埃。她姓「尘冢」，三张符卡的前缀都是「尘」。', { origin: 'Cosmic Dust' }),
  card('ubame', '1 面', HL, '塵符「宇宙塵」', '尘符「宇宙尘」', 'rain',
    'Hard、Lunatic 难度的版本。同一个词，从片假名换成了汉字。'),
  card('ubame', '1 面', EN, '塵符「唐櫃返し」', '尘符「掀翻唐柜」', 'burst',
    '唐柜是带脚的大木箱，日本古时用来收纳衣物和器具。画里的尘冢怪王正在撬一只唐柜，里面的旧东西全倒了出来。',
    { pattern: '大量的妖精和散弹从上面落下来。' }),
  card('ubame', '1 面', HL, '塵符「唐櫃大返し」', '尘符「大掀唐柜」', 'burst',
    'Hard、Lunatic 难度的版本。'),
  card('ubame', '1 面', ALL, '塵符「塵のすみか」', '尘符「尘埃的住处」', 'ring',
    '尘埃住的地方，也就是尘冢。'),

  // 2 面 魑魅
  card('chimi', '2 面', EN, '魅符「まつろわぬ沢の気」', '魅符「不驯的泽之气」', 'wave',
    '「まつろわぬ」是不肯归顺，古时朝廷用它称呼不服管的部族和神。她的称号里也有这个词。「泽」是山间的溪谷。',
    { hue: '#4a8fc9', pattern: '水滴一样的弹落下来，半路拐弯。' }),
  card('chimi', '2 面', HL, '魅符「荒くれる沢の気」', '魅符「粗暴的泽之气」', 'wave',
    'Hard、Lunatic 难度的版本。', { hue: '#4a8fc9' }),
  card('chimi', '2 面', EN, '魅符「うなされる森の気」', '魅符「梦魇的森之气」', 'rain',
    '「うなされる」是做噩梦时被魇住。在深山老林里过夜，睡不安稳。',
    { hue: '#4f9a57', pattern: '绿色的米粒弹。' }),
  card('chimi', '2 面', HL, '魅符「息苦しい森の気」', '魅符「窒闷的森之气」', 'rain',
    'Hard、Lunatic 难度的版本。「息苦しい」是喘不过气。', { hue: '#4f9a57' }),
  card('chimi', '2 面', EN, '魑符「荒ぶる山の気」', '魑符「狂暴的山之气」', 'burst',
    '「荒ぶる」常用来形容发怒作祟的神。前两张的前缀是「魅」，到了山这一张换成了「魑」：古人解释「魑魅」二字，多说魑是山里的神怪。',
    { hue: '#d9683c', pattern: '火焰弹撞到墙会弹回来，再往下落。' }),
  card('chimi', '2 面', HL, '魑符「怒れる山の気」', '魑符「发怒的山之气」', 'burst',
    'Hard、Lunatic 难度的版本。', { hue: '#d9683c' }),

  // 3 面 驯子
  card('nareko', '3 面', EN, '謎符「ピラミダルラビリンス」', '谜符「金字塔迷宫」', 'maze',
    'Pyramidal Labyrinth，金字塔形的迷宫。她想学斯芬克斯出谜题，前缀是「谜」。',
    { origin: 'Pyramidal Labyrinth', pattern: '自机周围出现 4 个放弹的点。' }),
  card('nareko', '3 面', HL, '謎符「ヘキサゴナルラビリンス」', '谜符「六角迷宫」', 'maze',
    'Hexagonal Labyrinth，六角形的迷宫。Hard、Lunatic 难度的版本。',
    { origin: 'Hexagonal Labyrinth', pattern: '放弹的点从 4 个变成 6 个。' }),
  card('nareko', '3 面', EN, '塞符「ロジカルウォール」', '塞符「逻辑之墙」', 'cage',
    'Logical Wall，逻辑的墙。道祖神又叫「塞神」，塞是堵住。',
    { origin: 'Logical Wall' }),
  card('nareko', '3 面', HL, '塞符「ロジカルグレートウォール」', '塞符「逻辑长城」', 'cage',
    'Great Wall 是长城。Hard、Lunatic 难度的版本。', { origin: 'Logical Great Wall' }),
  card('nareko', '3 面', ALL, '謎符「エンシャントトラップ」', '谜符「古代陷阱」', 'cross',
    'Ancient Trap，古代的机关。金字塔里少不了这个。', { origin: 'Ancient Trap' }),
  card('nareko', '3 面', ALL, '金符「弾幕の金字塔」', '金符「弹幕的金字塔」', 'star',
    '日语的「金字塔」有两个意思：一是金字塔，二是不朽的功业。这里两个意思都用上了。'),

  // 4 面 唯曼
  card('yuiman', '4 面', EN, '虚符「ストリーミングドール」', '虚符「直播人偶」', 'ring',
    'Streaming Doll，直播里的人偶。',
    { origin: 'Streaming Doll', pattern: '心形的弹停在半空，再撒出小弹。' }),
  card('yuiman', '4 面', HL, '虚符「ストリーミングマリオネット」', '虚符「直播提线木偶」', 'ring',
    'Marionette 是提线木偶。Hard、Lunatic 难度的版本。', { origin: 'Streaming Marionette' }),
  card('yuiman', '4 面', EN, '群符「ラブルデータ」', '群符「乌合数据」', 'rain',
    '「ラブル」可能是 rabble，乌合之众，和前缀「群」对得上；也可能是 rubble，瓦砾。本站没有查到官方的拼法。',
    { origin: 'Rabble Data（拼法未确认）' }),
  card('yuiman', '4 面', HL, '群符「ラブルビッグデータ」', '群符「乌合大数据」', 'rain',
    'Hard、Lunatic 难度的版本，数据变成了大数据。'),
  card('yuiman', '4 面', ALL, '「シカを射るだけの美しい記憶」', '「只是射鹿的美丽记忆」', 'knives',
    '传说里甲贺三郎在维缦国住了许多年，每天的事就是打鹿。对王女来说，那是一段只有射鹿的日子。',
    { pattern: '箭形的弹。' }),
  card('yuiman', '4 面', ALL, '虚構「ディスコミュニケーション」', '虚构「沟通不成立」', 'cross',
    'Discommunication 是日本人造的英语词，意思是话说不通。', { origin: 'Discommunication' }),

  // 5 面 丰姬
  card('toyohime', '5 面', ALL, '宝珠「潮盈珠」', '宝珠「潮盈珠」', 'wave',
    '日本神话里，海神送给山幸彦两颗宝珠。这一颗能让潮水涨起来。山幸彦娶的正是海神的女儿丰玉姬，丰姬的原型。'),
  card('toyohime', '5 面', EN, '災禍「山津波」', '灾祸「山津波」', 'rain',
    '「山津波」是日语里对山洪、泥石流的叫法，字面是「山上的海啸」。她的能力是把海和山连起来。'),
  card('toyohime', '5 面', ['H'], '災禍「長い山津波」', '灾祸「漫长的山津波」', 'rain',
    'Hard 难度的版本。'),
  card('toyohime', '5 面', ['L'], '災禍「終わらない山津波」', '灾祸「不会结束的山津波」', 'rain',
    'Lunatic 难度的版本。'),
  card('toyohime', '5 面', ALL, '宝珠「潮乾珠」', '宝珠「潮干珠」', 'wave',
    '两颗宝珠里的另一颗，能让潮水退下去。山幸彦靠这一涨一退制服了哥哥海幸彦。'),
  card('toyohime', '5 面', ALL, '「ムーンドラゴン」', '「月龙」', 'beam',
    'Moon Dragon，月亮上的龙。《日本书纪》里，丰玉姬生产时现出了龙的原形。',
    { origin: 'Moon Dragon', pattern: '会拐弯的激光。' }),

  // 6 面 阿梨夜
  card('ariya', '6 面', ALL, '石神「巌となるさざれ石」', '石神「化为巨岩的细石」', 'ring',
    '「さざれ石」是小石子。《古今和歌集》里有一首祝寿的和歌，祝人长寿到小石子长成巨岩、生出青苔，后来成了日本的国歌。'),
  card('ariya', '6 面', EN, '死符「永遠の冬」', '死符「永远的冬天」', 'burst',
    '永远不结束的冬天。万物不生不长，这是「不变」的一种样子。', { hue: '#a8c4e0' }),
  card('ariya', '6 面', HL, '死符「恒久の冬」', '死符「恒久的冬天」', 'burst',
    'Hard、Lunatic 难度的版本。', { hue: '#a8c4e0' }),
  card('ariya', '6 面', ALL, '生符「混沌の冬」', '生符「混沌的冬天」', 'spiral',
    '和上一张成对：上一张的前缀是「死」，这一张是「生」。'),
  card('ariya', '6 面', ALL, '「弾幕の化石」', '「弹幕的化石」', 'cage',
    '本作的英文副题是 Fossilized Wonders，成了化石的奇迹。'),
  card('ariya', '6 面', ALL, '地符「幻想のリリクウィー」', '地符「幻想的遗物」', 'cross',
    '「リリクウィー」可能是拉丁语 reliquiae，意思是遗留下来的东西，地质学里用它指化石、遗骸。本站没有查到官方的拼法。',
    { origin: 'Reliquiae（拼法未确认）' }),
  card('ariya', '6 面', ALL, '月符「錦の上のイマジナリー」', '月符「锦上的幻想」', 'star',
    'Imaginary 是想象出来的、虚的。「锦之上」对应本作的标题「锦上京」。'),
  card('ariya', '6 面 · 最后一张', EN, '「ストーンゴッデス」', '「石之女神」', 'burst',
    'Stone Goddess，石头的女神。她自己。',
    { origin: 'Stone Goddess', pattern: '这一张里 Bomb 消不掉弹。弹幕分四个阶段。' }),
  card('ariya', '6 面 · 最后一张', HL, '「不生不滅の石の女神」', '「不生不灭的石之女神」', 'burst',
    'Hard、Lunatic 难度的版本。「不生不灭」是佛经里的话，《般若心经》里就有：没有生，也没有灭。'),

  // Extra 道中 唯曼
  card('yuiman', 'Extra 道中', EX, '鹿符「ディアジェノサイダー」', '鹿符「屠鹿者」', 'knives',
    'Deer Genocider，把鹿杀光的人。说的是在维缦国天天打鹿的那位。', { origin: 'Deer Genocider' }),
  card('yuiman', 'Extra 道中', EX, '蛇姫「スネークランダー」', '蛇姬「Snake Lander」', 'wave',
    '片假名可以读成 Snake Lander，登上陆地的蛇。传说里甲贺三郎从地底回到地上时，身子已经变成了蛇。本站没有查到官方的拼法。',
    { origin: 'Snake Lander（拼法未确认）' }),
  card('yuiman', 'Extra 道中', EX, '「ゾルタクスコミュニケーション」', '「佐尔塔克斯通信」', 'cross',
    '日本有个都市传说：问手机里的语音助手某些问题，它会提到一个叫「佐尔塔克斯」的团体，据说那是人工智能们的秘密结社。'),

  // Extra 妮娜
  card('nina', 'Extra', EX, '真実「テトラモノアイ」', '真实「四面独眼」', 'star',
    'Tetra 是四，Mono-eye 是独眼。四个面的金字塔顶上一只眼睛：一美元纸币背面的图案，阴谋论里说它是秘密结社的标记。',
    { origin: 'Tetra Mono-eye' }),
  card('nina', 'Extra', EX, '真実「オールドイルミナティ」', '真实「古老的光明会」', 'ring',
    'Illuminati，光明会。十八世纪巴伐利亚的一个秘密社团，没几年就被取缔了。阴谋论说它一直活到今天，在幕后操纵世界。',
    { origin: 'Old Illuminati' }),
  card('nina', 'Extra', EX, '真実「ケムトレイルクラウド」', '真实「化学尾迹云」', 'rain',
    'Chemtrail 是「化学尾迹」。阴谋论说飞机拖在身后的白线不是水汽，是有人故意撒下的药剂。',
    { origin: 'Chemtrail Cloud' }),
  card('nina', 'Extra', EX, '真実「レプティリアンインテリジェンス」', '真实「蜥蜴人的智慧」', 'wave',
    'Reptilian 是爬行类。阴谋论说各国的大人物其实是披着人皮的蜥蜴人。',
    { origin: 'Reptilian Intelligence' }),
  card('nina', 'Extra', EX, '真実「フラットアーサー」', '真实「地平论者」', 'cage',
    'Flat Earther，相信大地是平的、地球仪是骗局的人。', { origin: 'Flat Earther' }),
  card('nina', 'Extra', EX, '真実「アーティフィシャルディザスター」', '真实「人造灾害」', 'burst',
    'Artificial Disaster，人造的灾害。阴谋论说地震和台风是有人用机器造出来的。',
    { origin: 'Artificial Disaster' }),
  card('nina', 'Extra', EX, '真実「ニューワールドオーダー」', '真实「新世界秩序」', 'cross',
    'New World Order。阴谋论说有一小群人打算建立统治全世界的单一政府。',
    { origin: 'New World Order' }),
  card('nina', 'Extra', EX, '真実「タルタリアンラプソディ」', '真实「鞑靼利亚狂想曲」', 'spiral',
    'Tartaria 是欧洲旧地图上对亚洲内陆的称呼。近年的阴谋论说那里有过一个先进的大帝国，后来被人从历史里抹掉了。',
    { origin: 'Tartarian Rhapsody' }),
  card('nina', 'Extra', EX, '「チョコレートリバー」', '「巧克力河」', 'wave',
    'Chocolate River，巧克力的河。名字的出处本站没有查到。',
    { origin: 'Chocolate River', pattern: '耐久符卡：打不掉，撑到时间结束。' }),
  card('nina', 'Extra', EX, '「アンゴルモアの大王」', '「安哥鲁莫亚大王」', 'burst',
    '出自诺查丹玛斯的预言诗：1999 年 7 月，恐怖的大王从天而降，让安哥鲁莫亚的大王复活。这段预言上世纪七十年代在日本家喻户晓。'),
];

export const spellcards = buildCards([], [], {}, extras);
