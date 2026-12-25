import { nightLabel, nightSource, record } from '../th08/catalog.ts';
import { names, type Rank, type Script } from './chart.ts';
import { sourceURL } from './reference.ts';
import { stage as stonePage } from '../th20/catalog.ts';

// 图鉴只链接当前难度的原片，缺档时保留攻略。
export function sources(c: Script) {
  const n = c.no;
  // 本站原创的符卡没有攻略和实机可链
  if (c.id.startsWith('orig-')) return [];
  if (c.id.startsWith('th09-') && c.clip) {
    // 每人两到三张，依次排列。攻略按人物分页。
    const last=[3,6,8,10,12,14,16,18,20,23,25,27,29,31,33,35].findIndex(k=>Number(c.id.slice(5))<=k);
    const page=['Reimu','Marisa','Sakuya','Youmu','Reisen','Cirno','Lyrica','Marlin','Lunasa','Mystia','Tewi','Aya','Medicine','Yuka','Komachi','Eiki'][last];
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E8%8A%B1/'+page],['实机 '+c.rank+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th10-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<=10?1:id<=26?2:id<=42?3:id<=57?4:id<=77?5:id<=97?6:'EX';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E9%A2%A8/'+stage],
      ['实机 '+(stage==='EX'?'EX':c.rank[0])+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th20-') && c.clip) {
    const label=c.rank==='Extra'?'EX':c.rank[0]+' · '+['左上','右上','左下','右下'][names.indexOf(c.rank)];
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E9%8C%A6/'+stonePage(c.id)],['实机 '+label+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th17-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<=8?1:id<=20?2:id<=32?3:id<=44?4:id<=60?5:id<=88?6:'EX';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E9%AC%BC/'+stage],
      ['实机 '+(stage==='EX'?'EX':c.rank[0])+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th18-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<=8?1:id<=20?2:id<=32?3:id<=44?4:id<=60?5:id<=84?6:'EX';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E8%99%B9/'+stage],
      ['实机 '+(stage==='EX'?'EX':c.rank[0])+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th19-') && c.clip) {
    const id=Number(c.id.slice(5));
    const kind=[9,11].includes(id)?'同人物 L':[5,28,29,35,36].includes(id)?'复刻 L':'实机 L';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E7%8D%A3'],[kind+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th16-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<9?1:id<21?2:id<35?3:id<47?4:id<71?5:id<107?6:'EX';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E5%A4%A9/'+stage],
      ['实机 '+(stage==='EX'?'EX':c.rank[0])+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th14-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<11?1:id<27?2:id<41?3:id<53?'4A':id<65?'4B':id<85?5:id<109?6:'EX';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E8%BC%9D/'+stage],
      ['实机 '+(stage==='EX'?'EX':c.rank[0])+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th13-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<15?1:id<31?2:id<45?3:id<60?4:id<79?5:id<107?6:id<120?'EX':'OD';
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E7%A5%9E/'+stage],
      ['实机 '+(typeof stage==='number'?c.rank[0]:stage)+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th15-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<11?1:id<23?2:id<43?3:id<59?4:id<79?5:id<107?6:'EX';
    const pos=id===1?(c.rank==='Hard'?'上':'下'):['左上','右上','左下','右下'][names.indexOf(c.rank)];
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E7%B4%BA/'+stage],
      ['实机 '+(c.rank==='Extra'?'EX':c.rank[0]+' · '+pos)+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th11-') && c.clip) {
    const id=Number(c.id.slice(5));
    const stage=id<11?1:id<27?2:id<43?3:id<119?4:id<139?5:id<163?6:'EX';
    const pos=id===1?(c.rank==='Hard'?'上':'下'):['左上','右上','左下','右下'][names.indexOf(c.rank)];
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E5%9C%B0/'+stage],
      ['实机 '+(c.rank==='Extra'?'EX':c.rank[0]+' · '+pos)+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th12-') && c.clip) {
    const stage=shipStage(Number(c.id.slice(5)));
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E6%98%9F/'+stage],
      ['实机 '+(c.rank==='Extra'?'EX':c.rank[0])+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th08-') && c.clip) {
    const {stage,position}=c.bomb ? {stage:'Player',position:''} : nightSource(record(c.id,c.rank)[0],c.rank);
    const label=c.bomb?'发动':c.rank==='LastWord'?'LW':c.rank==='Extra'?'EX':c.rank[0]+' · '+position;
    return [['攻略 ↗','https://wikiwiki.jp/thk/%E6%B0%B8/'+stage],['实机 '+label+' ↗',sourceURL(c.clip)]];
  }
  if (c.id.startsWith('th07-')) {
    const no = Number(c.id.slice(5));
    const extra = c.rank === 'Phantasm' ? 'PH' : c.rank === 'Extra' ? 'EX' : '';
    const stage = extra || (no >= 89 ? 6 : no >= 69 ? 5 : no >= 45 ? 4 : no >= 27 ? 3 : no >= 11 ? 2 : 1);
    const links = [['攻略 ↗', 'https://wikiwiki.jp/thk/%E5%A6%96/' + stage]];
    const quadrant = !extra && no >= 45 ? ' · ' + ['左上','右上','左下','右下'][c.d] : '';
    if (c.clip) links.push(['实机 ' + (extra || c.rank[0]) + quadrant + ' ↗', sourceURL(c.clip)]);
    return links;
  }
  const wiki = 'https://wikiwiki.jp/thk/%E7%B4%85/';
  if (c.bomb) return [['自机说明 ↗', wiki + 'Player']];
  if (c.rank === 'Phantom') {
    const seconds = [597, 649, 708][Number(c.id.slice(2)) - 1];
    return [['攻略 ↗', 'https://game-logbook.com/touhou_eosd-clear/'],
      ['新典实机 ↗', 'https://www.youtube.com/watch?v=gTPq9P-yKW8&t=' + seconds + 's']];
  }
  const stage = n < 4 ? 1 : n < 8 ? 2 : n < 15 ? 3 : n < 33 ? 4 : n < 41 ? 5 : n < 52 ? 6 : 'EX';
  if (c.clip) {
    const label = c.rank === 'Extra' ? 'EX' : c.rank[0];
    return [['攻略 ↗', wiki + stage], ['实机 ' + label + ' ↗', sourceURL(c.clip)]];
  }
  return [['攻略 ↗', wiki + stage]];
}

const short: Record<string, Rank> = { E: 'Easy', N: 'Normal', H: 'Hard', L: 'Lunatic', EX: 'Extra', PH: 'Phantom', LW: 'LastWord', OD: 'OverDrive', Lv2: 'Lv2', Lv3: 'Lv3', Boss: 'Boss' };
export function registration(button: HTMLButtonElement, owner: string) {
  const preview = button.dataset.preview!;
  const id = preview.replace(/^th06-/, '');
  const ranks: Rank[] = button.dataset.ranks ? button.dataset.ranks.split(',').map(v => v === 'PH' && id.startsWith('th07-') ? 'Phantasm' : short[v]) : ['Bomb'];
  // 封面和打开时都用这张符卡的最高难度。
  const initial = ranks.reduce((a, b) => names.indexOf(b) > names.indexOf(a) ? b : a);
  // 链接写法不变：不带后缀的旧链接仍指 Normal，没有 Normal 的指最低一档。
  const base = ranks.includes('Normal') ? 'Normal' : ranks[0];
  const hash = (rank: Rank) => '#' + preview.toLowerCase() + (rank === base ? '' : '-' + rank.toLowerCase());
  return { button, owner, id, ranks, initial, hash };
}
export type Entry = ReturnType<typeof registration>;

// 各难度的差别，数目与 cards/ 里的规则一致
const badges: Record<number, string[]> = {
  1: ['','','四十二路','四十八路'],
  2: ['按规律推算','单层','双层','三层'],
  3: ['起手14路','起手20路','起手32路','双层34路'],
  4: ['仅蓝弹','加五路黄弹'],
  5: ['','','起手八向','起手十三向'],
  6: ['每波七颗','每波十四颗','快速散开','每波廿二颗'],
  7: ['','每簇十颗','每簇十四颗','每簇十九颗'],
  8: ['黄弹四路','黄弹六路'],
  9: ['','','斜射五路','斜射六路'],
  10: ['每批12颗','每批20颗','每批36颗','每批40颗'],
  11: ['','','每点两颗','每点三颗'],
  13: ['','','每批七颗','每批十颗'],
  14: ['','每批六颗','每批八颗','每批九颗'],
  15: ['火弹七路','十一路'],
  16: ['五圈水弹','六圈水弹'],
  17: ['每批八叶','十二叶'],
  18: ['每批八颗','每批十颗'],
  20: ['','火弹八路','按规律推算','火弹十路'],
  24: ['','','廿四路水弹','三十路水弹'],
  26: ['','','按规律推算',''],
  27: ['','','三层八路','三层十路'],
  28: ['火焰八路','十二路','十六路','二十路'],
  30: ['青圈18路','青圈24路','青圈30路','青圈32路'],
  31: ['','十五路','二十路','二十八路'],
  32: ['一颗大玉','小弹加密','大玉加速','三颗大玉'],
  33: ['苦无十六路','廿四路'],
  35: ['米弹较疏','米弹加密'],
  36: ['直接时停','先发米弹'],
  37: ['飞刀三路','飞刀四路'],
  38: ['','','大玉22颗','大玉40颗'],
  39: ['','','火焰单圈','火焰双圈'],
  40: ['','','飞刀十路','十五路'],
  47: ['','','大玉十路','十二路'],
  48: ['','','米弹廿四路','六十六路'],
  49: ['','','大玉六路','大玉八路'],
  51: ['','','起手十路','起手十四路'],
};
function shipStage(n:number){
  return n>=101?'EX':n>=78?6:n>=58?5:n>=43?4:n>=27?3:n>=11?2:1;
}
export function badge(id: string, rank: Rank) {
  if(id.startsWith('th09-')||id.startsWith('th10-')||id.startsWith('th16-')||id.startsWith('th17-')||id.startsWith('th18-')||id.startsWith('th19-')||id.startsWith('th20-'))return '';
  if(id.startsWith('orig-'))return ({
    1:['一手一碗 · 慢','一手一碗','每三碗添一碗','双手齐泼'],
    5:['一次一件','偶尔两件','三次一回两件','两次一回两件'],
    9:['三路扇弹','五路扇弹','五路 · 换位快','七路 · 五列快弹'],
    13:['挨六发还一记','挨四发还一记','挨三发还一记','挨两发还一记'],
    17:['每轮 18 颗','每轮 24 颗','每轮 36 颗','两色 108 颗'],
    21:['剩 68 × 78','剩 56 × 68','剩 44 × 58','四面墙齐放'],
    25:['钟隔 11 秒','钟隔 9 秒','钟隔 8 秒','钟隔 7 秒 · 快'],
    29:['龙身 36 节','龙身 48 节','龙身 60 节','两侧落鳞'],
    33:['龙身 28 节','龙身 34 节','龙身 40 节','48 节 · 两侧落鳞'],
  } as Record<string,string[]>)[id.slice(5)]?.[names.indexOf(rank)]??'';
  if(id.startsWith('th14-')){
    if(id==='th14-1')return rank==='Hard'?'双列冰弹':'三列冰弹';
    return '';
  }
  if(id.startsWith('th13-')){
    const n=Number(id.slice(5)),level=names.indexOf(rank);
    if(n===1)return ['十二向蓝环','追加红弹','蓝环二十四向','蓝环三十二向'][level];
    return '';
  }
  if(id.startsWith('th15-')){
    const n=Number(id.slice(5)),level=names.indexOf(rank);
    if(n===1)return rank==='Hard'?'弯曲放射':'追加慢弹';
    if(n===3||n===6)return ['半圆展开','追加交叉列','移动交叉列','十六向交叉'][level];
    if(n===7)return ['稀疏弹簇','十六向短列','双重弹簇','两组旋臂'][level];
    return '';
  }
  if(id.startsWith('th11-')){
    const n=Number(id.slice(5)),level=names.indexOf(rank);
    if(n===1)return rank==='Hard'?'单束长弹':'三束长弹';
    if(n===15||n===17)return ['单向花枝','单向与圆弹','双向花枝','六向花枝'][level];
    if(n===19||n===21)return ['十六向粒弹','三十二向粒弹','密集弹环','加快换边'][level];
    if(n===27)return ['六条旋臂','八条旋臂','十条旋臂','十二条旋臂'][level];
    if(n===39)return ['八路结晶','十六路结晶','散布结晶','红色外圈'][level];
    if(n===3||n===5)return ['六向蛛丝','八向蛛丝','十二向蛛丝','十六向蛛丝'][level];
    return '';
  }
  if(id.startsWith('th12-')){
    const n=Number(id.slice(5));
    if(n===11)return ["两路旋臂","三路旋臂"][names.indexOf(rank)];
    if(n===13)return ["","","六路旋臂","八路旋臂"][names.indexOf(rank)];
    if(n===15)return ["旋转纸伞","单路回击"][names.indexOf(rank)];
    if(n===17)return ["","","三路回击","五路回击"][names.indexOf(rank)];
    if(n===19)return ["疏雨","密雨"][names.indexOf(rank)];
    if(n===21)return ["","","六向散射","密集散射"][names.indexOf(rank)];
    if(n===23)return ["稀疏札弹","密集札弹"][names.indexOf(rank)];
    if(n===25)return ["","","水平札弹","密集交错"][names.indexOf(rank)];
    if(n===27)return ["双拳起手","加密小玉"][names.indexOf(rank)];
    if(n===31)return ["二连拳","三连拳"][names.indexOf(rank)];
    if(n===35)return ["六向光点","十向光点"][names.indexOf(rank)];
    if(n===37)return ["交替横扫","","单层弹环","双层弹环"][names.indexOf(rank)];
    if(n===39)return ["侧拳留隙","双拳靠拢"][names.indexOf(rank)];
    if(n===43)return ["单层弧线","多层弧线"][names.indexOf(rank)];
    if(n===47)return ["分簇下落","密集水滴"][names.indexOf(rank)];
    if(n===49)return ["多层水滴","加密水滴"][names.indexOf(rank)];
    if(n===51)return ["八枚船锚","十枚船锚"][names.indexOf(rank)];
    if(n===56)return ["","","追尾弹环","快速换位"][names.indexOf(rank)];
    if(n===58)return ["六束光","八束光","十二束光","加速光弹"][names.indexOf(rank)];
    if(n===62)return ["六束弧光","八束弧光"][names.indexOf(rank)];
    if(n===64)return ["","","十束弧光","十二束弧光"][names.indexOf(rank)];
    if(n===66)return ["两排楔弹","追加中玉"][names.indexOf(rank)];
    if(n===68)return ["","","竖向光柱","密集黄楔弹"][names.indexOf(rank)];
    if(n===70)return ["单轴旋转","双轴旋转"][names.indexOf(rank)];
    if(n===72)return ["","","两侧椭圆弹","追加散射"][names.indexOf(rank)];
    if(n===74)return ["五行光束","八行光束","九行光束"][names.indexOf(rank)];
    if(n===78)return ["双层光弧","多速旋臂"][names.indexOf(rank)];
    if(n===82)return ["单层蓝蝶","双层蓝蝶"][names.indexOf(rank)];
    if(n===84)return ["","","三层旋臂","加快连发"][names.indexOf(rank)];
    if(n===86)return ["两侧弧光","加密星弹"][names.indexOf(rank)];
    if(n===88)return ["","","交叠弧光","密集星弹"][names.indexOf(rank)];
    if(n===90)return ["单列大玉","缩短间隔","三向大玉","连发三向"][names.indexOf(rank)];
    if(n===94)return ["","逐次折返","快速折返"][names.indexOf(rank)];
    if(n===97)return ["疏环","密环"][names.indexOf(rank)];
    if(n===99)return ["","","加速扩散","密集扩散"][names.indexOf(rank)];
    if(n===1)return rank==='Hard'?'宽夹角':'窄夹角';
    if(n===3||n===5)return ['青色疏列','青色扇扫','金色扇扫','交叉密射'][names.indexOf(rank)];
    if(n===7)return rank==='Easy'?'散列':'连续弧线';
    return '';
  }
  if(id.startsWith('th08-'))return nightLabel(id,rank);
  if (id === 'th07-89') return ['每点两股', '每点三股', '三股加速', '每点四股'][names.indexOf(rank)];
  if (id === 'th07-93') return ['彷徨的魂', '宿罪', '无路之路', '自尽'][names.indexOf(rank)];
  if (id === 'th07-97') return ['眩惑', '死蝶', '毒蛾', '魔境'][names.indexOf(rank)];
  if (id === 'th07-105') return ['伪灵', '亡灵', '幻灵', '神灵'][names.indexOf(rank)];
  if (id === 'th07-109') return ['封印', '亡我', '春眠', '开花'][names.indexOf(rank)];
  if (id === 'th07-113') return ['一分咲', '三分咲', '五分咲', '八分咲'][names.indexOf(rank)];
  if (id === 'th07-69') return rank === 'Easy' ? '十四瓣' : '十八瓣';
  if (id === 'th07-73') return rank === 'Easy' ? '疏散碎弹' : '密集碎弹';
  if (id === 'th07-77') return rank === 'Easy' ? '短列交叉' : '长列交叉';
  if (id === 'th07-79') return rank === 'Hard' ? '两侧平射' : '增加弹量';
  if (id === 'th07-81') return rank === 'Easy' ? '每列七颗' : '每列十二颗';
  if (id === 'th07-85') return rank === 'Easy' ? '疏排鳞弹' : '密排鳞弹';
  if (id === 'th07-45') return rank === 'Easy' ? '单层小弹' : '三层小弹';
  if (id === 'th07-47') return rank === 'Hard' ? '三层鳞弹' : '四层鳞弹';
  if (id === 'th07-49') return rank === 'Easy' ? '蓝弹单发' : '蓝弹双发';
  if (id === 'th07-53') return rank === 'Easy' ? '每簇三发' : '每簇六发';
  if (id === 'th07-57') return rank === 'Easy' ? '四臂交错' : '八臂交错';
  if (id === 'th07-59') return rank === 'Hard' ? '黄弹长短不一' : '黄弹五连';
  if (id === 'th07-61') return rank === 'Easy' ? '三层错位' : '起始角变化';
  if (id === 'th07-63') return rank === 'Hard' ? '双层螺旋' : '三层螺旋';
  if (id === 'th07-65') return rank === 'Easy' ? '三股旋臂' : '加金色弹环';
  if (id === 'th07-27') return rank === 'Hard' ? '蓝弹单列' : '蓝弹四向';
  if (id === 'th07-29') return ['四个人偶','六个人偶','十个人偶'][names.indexOf(rank)];
  if (id === 'th07-33') return rank === 'Easy' ? '四向米弹' : '七向米弹';
  if (id === 'th07-35') return rank === 'Hard' ? '六向米弹' : '六向快弹';
  if (id === 'th07-37') return rank === 'Easy' ? '四个人偶' : '七个人偶';
  if (id === 'th07-41') return ['六颗大玉','九颗大玉','十二颗大玉'][names.indexOf(rank)];
  if (id === 'th07-11') return rank === 'Easy' ? '红圈十六路' : '红圈更密';
  if (id === 'th07-13') return rank === 'Hard' ? '四层交错' : '五层交错';
  if (id === 'th07-15') return rank === 'Easy' ? '约 3.6 秒换向' : '约 3.9 秒换向';
  if (id === 'th07-19') return rank === 'Easy' ? '约 7.8 秒转白' : '约 7.9 秒转白';
  if (id === 'th07-23') return rank === 'Easy' ? '疏排双瓣' : '密排双瓣';
  if (id === 'th07-1') return rank === 'Hard' ? '每圈四路' : '每圈八路';
  if (id === 'th07-3') return ['四对翼弹', '五对翼弹', '双层展开', '三层展开'][names.indexOf(rank)];
  if (id === 'th07-7') return rank === 'Easy' ? '三路米弹' : '多两路折返';
  return badges[Number(id)]?.[names.indexOf(rank)] ?? '';
}
