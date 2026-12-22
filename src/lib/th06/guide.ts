import { nightLabel, nightSource, record } from '../th08/catalog.ts';
import { names, type Rank, type Script } from './chart.ts';
import { stopped, rhythm, freezeStart } from './scarlet.ts';
import { barrierPhase } from '../th07/boundaries.ts';
import { swordCue } from '../th07/netherworld.ts';
import { coldPhase } from '../th07/snowfield.ts';
import { sourceURL } from './reference.ts';
import { phaseAt } from './measuredExtra.ts';

// 图鉴只链接当前难度的原片，缺档时保留攻略。
export function sources(c: Script) {
  const n = c.no;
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
  const stage = n < 4 ? 1 : n < 15 ? 3 : n < 33 ? 4 : n < 41 ? 5 : n < 52 ? 6 : 'EX';
  if (c.clip) {
    const label = c.rank === 'Extra' ? 'EX' : c.rank[0];
    return [['攻略 ↗', wiki + stage], ['实机 ' + label + ' ↗', sourceURL(c.clip)]];
  }
  return [['攻略 ↗', wiki + stage]];
}

const short: Record<string, Rank> = { E: 'Easy', N: 'Normal', H: 'Hard', L: 'Lunatic', EX: 'Extra', PH: 'Phantom', LW: 'LastWord', OD: 'OverDrive' };
export function registration(button: HTMLButtonElement, owner: string) {
  const preview = button.dataset.preview!;
  const id = preview.replace(/^th06-/, '');
  const ranks: Rank[] = button.dataset.ranks ? button.dataset.ranks.split(',').map(v => v === 'PH' && id.startsWith('th07-') ? 'Phantasm' : short[v]) : ['Bomb'];
  const initial = ranks.includes('Normal') ? 'Normal' : ranks[0];
  const note = button.dataset.previewNote ?? button.closest('article')!.querySelector('.cbody .soft')!.textContent!.replace(/^\s*弹幕\s*/, '');
  const hash = (rank: Rank) => '#' + preview.toLowerCase() + (rank === initial ? '' : '-' + rank.toLowerCase());
  return { button, owner, id, ranks, initial, note, hash };
}
export type Entry = ReturnType<typeof registration>;

const badges: Record<number, string[]> = {
  1: ['','','四十二路','四十八路'],
  2: ['条件触发','单层','双层','三层'],
  3: ['起手14路','起手20路','起手32路','双层34路'],
  8: ['黄弹四路','黄弹六路'],
  9: ['','','斜射五路','斜射六路'],
  10: ['每批12颗','每批20颗','每批36颗','每批40颗'],
  11: ['','','较密','较快'],
  12: ['每批三颗','每批四颗'],
  13: ['','','每批五颗','每批六颗'],
  14: ['','每批四颗','每批五颗','每批六颗'],
  15: ['四条旋臂','五条旋臂'],
  16: ['双光束','加速水泡'],
  17: ['两列绿叶','三列绿叶'],
  18: ['小弹九路','十一路'],
  20: ['','八条旋臂','九条旋臂','十条旋臂'],
  21: ['','四列绿叶','五列绿叶','六列绿叶'],
  22: ['','小弹十四路','十六路','十八路'],
  23: ['','','九条旋臂','十条旋臂'],
  24: ['','','四道光束','六道光束'],
  25: ['','','七列绿叶','八列绿叶'],
  26: ['','','小弹十六路','十八路'],
  27: ['','','三层八路','三层十路'],
  28: ['火焰八路','十二路','十六路','二十路'],
  29: ['四条旋臂','五条旋臂','六条旋臂','七条旋臂'],
  30: ['四路水泡','六路水泡','八路大玉','十路大玉'],
  31: ['','十五路','二十路','二十八路'],
  32: ['一路大玉','两路大玉','大玉加速','三路大玉'],
  33: ['红弹十一路','十四路'],
  34: ['','','红弹十七路','二十路'],
  35: ['刀弹较疏','刀弹加密'],
  36: ['直接时停','先发米弹'],
  37: ['蓝弹三路','蓝弹四路'],
  38: ['','','大弹较疏','大弹加密'],
  39: ['','','火焰单环','火焰双环'],
  40: ['','','蓝弹九路','十五路'],
  41: ['','每批三颗','每批四颗','每批五颗'],
  47: ['','','中弹十六路','十八路'],
  48: ['','','针弹十二路','三十二路'],
  49: ['','','大玉二十路','二十二路'],
  50: ['','','弹团较疏','扫射加快'],
  51: ['','','次轮廿四路','次轮廿七路'],
};
function shipStage(n:number){
  return n>=101?'EX':n>=78?6:n>=58?5:n>=43?4:n>=27?3:n>=11?2:1;
}
export function badge(id: string, rank: Rank) {
  if(id.startsWith('th16-'))return '';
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
  if (id === 'th07-89') return ['疏列鳞弹', '增密鳞弹', '交错鳞弹', '密集鳞弹'][names.indexOf(rank)];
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

export function explain(c: Script, t: number, replay: boolean, note: string) {
  const n = c.no;
  if (c.id.startsWith('th08-') || c.id.startsWith('th11-') || c.id.startsWith('th12-') || c.id.startsWith('th16-') || c.id.startsWith('th14-') || c.id.startsWith('th13-') || c.id.startsWith('th15-')) {
    if (c.bomb) return note;
    if (t >= c.clear) return c.survival?'耐久节选结束。完整流程请看同档实机。':'符卡收取。纸鹤路线和收取时刻由本站模拟。';
    if (!replay) return '短尾线标出弹体运动的方向。'+note;
    return note;
  }
  if (c.bomb) {
    if (t < 1.55) return '三个光环标出目标位置。发动自机符卡时，周围的弹幕会消散。';
    return note.split('。')[0] + '。';
  }
  if (t >= c.clear && c.clip && !c.survival) return '符卡收取。纸鹤路线和收取时刻由本站模拟。';
  if (c.id === 'th07-141') {
    if (t >= c.clear) return '五波结界演示结束。实机耐久时间更长。';
    const wave=barrierPhase(t);
    if (wave===0) return note;
    return '第' + '一二三四五'[wave] + '波 · 压缩演示。' + [
      '', '长弧从四周靠近，两色弹列之间留着狭窄的通道。', '长弧拆成一段段短列，交错穿过中心。',
      '蓝粉两色的短列交替逼近，留意弹列两端的空隙。', '螺旋顺时针转动。楔弹转白时，几条旋臂一起收向中心。',
    ][wave];
  }
  if (c.id === 'th07-139' && t >= c.clear) return '耐久节选结束。实机的光圈还会换位，后段会加入蝶弹。';
  if (c.id === 'th07-140' && t > 10.5) return '后半段压缩演示。红色大玉和蓝色鳞弹之后，黄、青两色中弹和蓝蝶依次加入。';
  if (c.id === 'th07-137' && t%12.92 > 6.92) return '这一轮换成刀弹。看青色和粉色两组停在什么位置，再看刀尖朝哪边转动。';
  if (c.id === 'th07-127') {
    if (t >= c.clear) return '耐久节选结束。实机后半段光圈还会收紧。';
    if (t > 12.25) return '这一段从右下开始，光圈接着往左横移。先看圈内的蓝弹，再跟着光圈换位。';
  }
  if (c.id === 'th07-124') {
    const s=t % c.clip!.period!;
    if (s >= 7.1) return '换成红光后，四条折臂顺时针加速旋转。盯住从中心追出来的三颗一组的红弹。';
    if (s >= 3.54 || t > c.clip!.period!) return '每束蓝光的末端又伸出一段，和原来的一段成直角。留意两段连接处的白色亮点。';
  }
  if (c.id === 'th07-128' && t > 10) return '后段把实机逐次加密的过程压缩进 30 秒。留意红色大玉之间新出现的蓝色楔弹和黄、青两色中弹。';
  if (c.id === 'th07-113') {
    if (t >= c.clear) return '耐久演示结束。这里截取前段，实机仍会继续加密。';
    const wave = Math.floor(t / 6.9);
    const phase = t - wave * 6.9;
    if (phase < 2.84) return '第 ' + (wave + 1) + ' 轮。蓝紫蝶环分成 ' + ((c.d ? 28 : 20) + 3 * wave) + ' 路，光束沿固定方向亮起。';
    if (c.d >= 2 && phase > 5.58) return '红色大玉从剪影前飞出，下一轮蓝紫蝶环紧随其后。';
    return '红蝶在飞行中略微转弯。盯住纸鹤斜上方，留意两列之间的空隙。';
  }
  if (c.id === 'th07-93' && t % 7.5 > 4)
    return '看五束光停下的位置。' + (c.d === 0 ? '第一轮最下方的光束停在右下约四十五度。' : '第一轮最下方的光束扫到近乎正下方。');
  if (c.id === 'th07-109' && t > 10.6 && c.d >= 2)
    return '高难度的大玉会再次出现。这一轮有一列沿幽幽子正下方飞来。';
  if (c.id.startsWith('th07-') && Number(c.id.slice(5)) >= 119) return note;
  const cue = swordCue(c,t);
  if (cue?.slow) {
    if (c.id === 'th07-79') return '红蓝小弹正在向中线聚拢。等减速结束，再看它们瞄准纸鹤的位置。';
    if (t > 3) return '樱花浮现，弹幕减速。趁这一段看清弹列之间的缝隙，樱花退去时弹速会恢复。';
    return '樱花浮现时，妖梦进入减速段。' + note.split('。')[0] + '。';
  }
  if (cue?.swing) return '留意妖梦挥剑后留下的白色剑痕。' + note.split('。')[0] + '。';
  if (c.id === 'th07-27' && t % c.clip!.period! < 1.55)
    return '先看人偶下方的细红线。' + (c.d === 2 ? '蓝色小弹沿一个方向飞出。' : '同一个弹源会同时向四个方向放出蓝色小弹。');
  if ((c.id === 'th07-29' || c.id === 'th07-32') && t % c.clip!.period! < 2)
    return c.d === 3 ? '注意白色鳞弹分成红色之后的位置。下一次分裂会从这里长出一层绿弹。'
      : '选中一颗蓝色鳞弹，看它怎样分成七颗白弹。每颗白弹又各自带出七颗红弹。';
  if (c.id === 'th07-35' && t % c.clip!.period! > 4)
    return '换到红色这一波，注意左边靠下的人偶。它的米弹会从纸鹤侧面进入。';
  if (c.id === 'th07-41' && t % c.clip!.period! > 3.4)
    return '第一圈大玉开始回转。蓝色鳞弹穿过黄、橙两层，第二圈大玉也从中央升起。';
  if (c.id === 'th07-1') return '看冰雾移动的方向。' + (c.d === 2 ? '四路米弹沿十字散开。' : '八路米弹同时散开，斜向也有弹列。') +
    '快弹先穿过去，慢弹还留在原地附近。';
  if (c.id === 'th07-3' && coldPhase(c, t) < 3.8)
    return '大玉朝发射时的自机位置前进。后面的青弹先排成一列，' + ['再分成四对向两侧展开。', '再分成五对向两侧展开。', '再分两层向两侧展开。', '再分三层向两侧展开。'][c.d];
  if (c.id === 'th07-7' && t % (c.clip!.period! / 2) < 2) return '先跟住一道弧光。光点向内折回时，五条弧线会一起变成花瓣的边缘。';
  if (c.id === 'th07-7' && c.d === 1) return '注意星角两侧的米弹。它们先分开，减速后原路折返，从彼此之间穿过。';
  if (c.id === 'th07-9' && t % c.clip!.period! > 8) return '两道旋向相反的光弧在中间相遇。留意交叉后继续向下的细光束。';
  if (c.id === 'th07-10' && t % c.clip!.period! > 2.6 && t % c.clip!.period! < 4.9) return '蕾蒂向左移，第一轮箭头弹仍以原来的中心向外飞。看下方各列间距怎样变化。';
  if (c.id === 'th07-13' && t < 2.55)
    return '先看第一圈蓝弹。' + (c.d === 2 ? '每一路分成四层，' : '每一路分成五层，') + '转弯后会遇到反向展开的绿弹。';
  if (c.id === 'th07-15' && Math.floor(t / c.clip!.period!) % 2)
    return '这次先到右下角。看两侧的弹列怎样从直线展开变成交叉穿行。';
  if ((c.id === 'th07-17' || c.id === 'th07-18') && t % c.clip!.period! > 3.22)
    return '蓝色小圆弹从橙身边转出来。下一次画星时，它们还在不断向外散开。';
  if (c.id === 'th07-19' && t % c.clip!.period! > 7.9)
    return '跟住一颗白弹。它从原来红弹的位置开始下落，越接近底部，速度越快。';
  if ((c.id === 'th07-21' || c.id === 'th07-22') && Math.floor(t / c.clip!.period!) % 2)
    return '这一趟改从中央斜向右下。等红蓝两串弹环交错后，橙会带着黄弹横穿回来。';
  if (t >= c.clear) return c.survival ? '倒计时结束，耐久符卡收取。' : '符卡收取。拖动进度条，可以回到任意一波弹幕。';
  if (c.clip && t >= c.clip.seconds && t < c.clip.seconds + 2 && n === 9 && c.rank === 'Hard')
    return '原片在这里使用了 Bomb。演示继续按原来的节奏出弹。';
  const phase = phaseAt(n,t);
  if (n === 10) {
    if (c.d >= 2 && t > 3) return '两组浅色米弹沿反方向展开。青弹还有一层速度较慢，等快弹穿过后再找空隙。';
    return '七色米弹同时发出，各色的路数有多有少。盯住彩虹一端的红弹，发射方向转满一圈后会反过来。';
  }
  if (stopped(c, t)) return '时间停止。先前的弹幕悬在原处，留意新出现的刀弹朝向。';
  const beat = rhythm(c);
  if (beat && t % beat[0] >= freezeStart + beat[1]) return '时间恢复，原有弹列和新布下的刀弹一起飞出。';
  if (n === 63) return t < 14.6 ? '耐久前段。弹环在纸鹤经过的位置出现，沿场地外围移动，把它们引开。' :
    '耐久后段。四周的弹环向内收拢，穿过交叉点后又会向外散开。';
  if (n === 3 && t % 5.6 >= 3.3) return '换位时散出四道蓝色圆弧。圆弹先减速，再朝纸鹤所在的位置飞去。';
  if (n === 3) return '蓝、绿、红三色米弹依次减速展开，再沿切线交叉飞出。' +
    (c.rank === 'Lunatic' ? '这一档有内外两层。' : '同色的两列米弹向相反方向折转。');
  if (n === 59) return t < 1.4 ? '青色米弹每束四颗，随着发射点移向中央，逐渐绕成螺旋。' :
    '三层蓝色圆弹逐渐拉开，缺口逆时针移动。穿过缺口时，留意慢一拍抵达的青色米弹。';
  if (n === 52) return t < 5.9 ? '水蓝米弹从十二路开始，每五排增加一路。深蓝弹从上方落下。'
    : '水蓝弹列已经合拢。下一组错开半个间隔，正好穿过上一组的空隙。';
  if (n === 53) return '每轮旋涡从不同角度展开。跟住任意一个发射点，看成对的红弹怎样逐渐加速。';
  if (n === 55) return phase < 6.66 ? '紫弹成对穿过场地中心，蓝弹瞄准纸鹤发射时的位置。'
    : '反方向的紫弹也加入了。留意场地中心两侧交替出现的缺口。';
  if (n === 56) return phase < 3.83 ? '第一道光束转动扫过。红色米弹沿光束排开，随后沿切线飞出。'
    : '第二道光束保持竖直，从左向右平移。留下的每列米弹都会向右加速。';
  if (n === 57) return '四处弹环错开发射，最左侧的间隔较长。留意浅色米弹交叠处的空隙。';
  if (n === 60) return '看准一颗彩弹。它在半空短暂停留，再沿竖直方向加速下落。';
  if (n === 61) return phase < 6.9 ? '大玉越过画面边缘，短暂消失后才折返。留意它从哪一边重新出现。'
    : '这一组大玉从左向右依次发射，在上边界外折返，落回原来的竖列。';
  if (n === 62 && phase < 4.62) return '两个光束中心横向交错，上方逆时针转，下方顺时针转。慢速红弹朝纸鹤展开。';
  if (n === 62) return '光束已经消退，前面发出的红弹还在向外扩散。';
  if (n === 64) return phase < 3.63 ? '每圈有八十八路。米弹碰到上方和左右边界后会折返。'
    : '每组四圈波纹逐圈加快，发射位置也随之改变。';
  if (n === 2 && c.rank === 'Easy' && t < 5) return 'Easy 的特殊分支。第一段通常攻击超时后，露米娅才会使出「夜鸟」。';
  if (n === 16 || n === 24) {
    const cycle = c.clip?.period ?? 4.1;
    const local = (t - .32) % cycle;
    if (local >= .64 && local < cycle * .68)
      return '光束从青色魔法阵射出。留意同心圆之后成批落下的水泡。';
  }
  if (n === 19 && t > 1.4 && (t - 0.4) % 1.23 > 1)
    return '大弹停住，八颗小弹即将从同一处散开。用下一帧可以看到分裂的瞬间。';
  if (n === 33 || n === 34) {
    const half = (c.clip?.period ?? 8) / 2;
    const local = t % half;
    if (local >= .23 + (c.d === 0 ? 1.65 : 1.86) && local < half * 3.54 / 4)
      return '咲夜换到了另一边，红弹仍然从先前的位置飞来。留意横穿红弹的三波刀弹。';
  }
  if (n === 54 && t > 5) return '蓝色魔法石瞄准自机，绿色魔法石射出的弹会折向左下。试着只跟踪一种颜色。';
  if (n === 58) return phase < 3.85 ? '绿弹沿着横竖两向逐行织网。留意方格之间的通道。'
    : '每轮六发黄弹中，第四和第六发会瞄准自机。格子被撞开时，绿弹也开始移动。';
  if (!replay && Math.floor(t / 5) % 2 === 1) return '浅色尾迹指示弹路。尾迹越长，弹速越快。暂停后点「下一帧」可跟踪同一颗弹。';
  if (replay && t > 4 && Math.floor(t / 4) % 2 === 1) {
    const dt = Math.min(c.clear, Math.floor(t) + 1);
    const p = c.point(Math.floor(t)), q = c.point(dt);
    const x = q.x - p.x, y = q.y - p.y;
    const dir = (x > 12 ? '右' : x < -12 ? '左' : '') + (y < -12 ? '上' : y > 12 ? '下' : '');
    if (dir) return '纸鹤向' + dir + '移动。观察中心的红点怎样穿过弹列，切到弹幕观察可隐藏纸鹤。';
  }
  return note;
}
