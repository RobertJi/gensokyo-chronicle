// node scripts/check-th07.mjs — 首轮时间戳、波次密度和难度差异。纸鹤另跑 check-th06.mjs --th07。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeChart } from '../src/lib/th06/chart.ts';
import { swordCue } from '../src/lib/th07/netherworld.ts';
import { musicians } from '../src/lib/th07/ensemble.ts';
import { visitDolls } from '../src/lib/th07/puppetry.ts';
import { nextFrame, sourceURL } from '../src/lib/th06/reference.ts';
import { sources } from '../src/lib/th06/guide.ts';
import { barrierPhase } from '../src/lib/th07/boundaries.ts';
import { foxLights } from '../src/lib/th07/shikigami.ts';
import { pcbCases } from './th07-cases.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const samples = Object.assign({}, ...Array.from({length:8}, (_,i) => read('scripts/th07-stage'+(i+1)+'.json')));
const paths = read('src/lib/th07/routes.json');
const keys = pcbCases().map(({ no, lv }) => no + '-' + lv[0]);
assert.equal(new Set(keys).size, 141);
assert.deepEqual(Object.keys(samples), keys);
assert.deepEqual(Object.keys(paths), keys);

// 实机亮点包含少量背景及自机。比较变化趋势，不把像素计数当作真实弹数。
function correlation(a, b) {
  const mean = x => x.reduce((s, v) => s + v, 0) / x.length;
  const x = mean(a), y = mean(b);
  const covariance = mean(a.map((v, i) => (v - x) * (b[i] - y)));
  return covariance / Math.sqrt(mean(a.map(v => (v - x) ** 2)) * mean(b.map(v => (v - y) ** 2)));
}

// 同屏录像的白芯和外环会重叠。以 192 × 224 网格累加可见面积，重叠部分只计一次。
function blossomFrame(c,t) {
  const mask = new Uint8Array(192*224);
  const whiteScales = c.id==='th07-89' && swordCue(c,t)?.slow;
  const row = [0,0,0,0];
  function spot(x,y,radius,hole=0,core=radius) {
    const left=Math.max(3,Math.ceil(x-radius)), right=Math.min(188,x+radius);
    for(let j=Math.max(20,Math.ceil(y-radius));j<=Math.min(202,y+radius);j++) {
      const yy=(j-y)**2;
      for(let i=left;i<=right;i++){
        const d=(i-x)**2+yy, index=j*192+i;
        if(d<hole**2 || d>radius**2 || mask[index]===1)continue;
        // 翼缘单独经过时低于取样阈值，和另一片翅膀叠在一起时才计入亮区。
        if(d>core**2 && !mask[index]) { mask[index]=2; continue; }
        mask[index]=1;
        row[j<80?0:j<120?1:j<160?2:3]++;
      }
    }
  }
  c.visit(t,(kind,h,r,x,y,a,v,length,scale)=>{
    x=x/2.25-.5; y=y/2.25-.5;
    // P55 的六向白色光带也在亮区取样内。
    if (c.id==='th07-113' && kind==='beam') {
      const dx=Math.cos(a), dy=Math.sin(a);
      for(let d=0;d<=length/2.25;d+=.75) spot(x+dx*d,y+dy*d,r/2.25);
    }
    if (length || whiteScales) return;
    if (c.id==='th07-113' && kind==='butterfly' && h!=='red') {
      // P55 孤立的蓝紫蝶通常只有约 7 个白芯像素。分速后快速掠过的淡翼更难检出。
      const perFrame=v/(30*1.125), wing=5.5*Math.min(1,3.5/perFrame);
      spot(x,y,Math.max(1.55,wing),0,1.55);
      return;
    }
    const ring=kind==='ring';
    const radius=ring?15:kind==='butterfly'?(h==='red'?2.35:3.25):kind==='arrow'?1.85:kind==='grain'?1.6:scale*1.68;
    spot(x,y,radius,ring?9:0);
  });
  return row;
}

// 单画幅录像。按 measure-th07-ran.py 的色域选取相应弹种，光环和弹团都按覆盖面积去重。
function foxFrame(c,t) {
  const n=Number(c.id.slice(5)), mask=new Uint8Array(192*224), row=[0,0,0,0];
  function disk(x,y,r,hole=0) {
    const left=Math.max(0,Math.ceil(x-r)),right=Math.min(191,x+r);
    for(let j=Math.max(20,Math.ceil(y-r));j<=Math.min(203,y+r);j++) {
      const yy=(y-j)**2;
      for(let i=left;i<=right;i++) {
        const d=yy+(x-i)**2;
        if(d>r*r || d<hole*hole || mask[j*192+i]) continue;
        mask[j*192+i]=1;
        row[j<80?0:j<120?1:j<160?2:3]++;
      }
    }
  }
  c.visit(t,(k,h,r,x,y,a,v,l)=>{
    x=x/2.25-.5;y=y/2.25-.5;
    if(k==='guide' || (n===119 && h==='violet') || (n===120 && ['red','rose'].includes(h))) return;
    if(k==='beam') {
      if(n===127 || n===135 || n===139)return;
      for(let j=0;j<l/2.25;j++)disk(x+Math.cos(a)*j,y+Math.sin(a)*j,r/2.25);
      return;
    }
    if (n===140 && k!=='grain') return;
    if ((n===117 || n===123 || n===131 || n===132 || n===135) && k==='ring') return;
    if(n===118 && k==='orb') return;
    if(k==='ring') disk(x,y,14,8);
    else if(k==='butterfly') disk(x,y,n===123?4.65:n===137?2.38:n>=131?2.1:3.2);
    else if(k==='dart') disk(x,y,2);
    else disk(x,y,k==='orb'?2.46:k==='grain'?1.58:2.17);
  });
  // 密集蝶弹和米弹会连成一片，按与原片相同的连通域上限计数。
  if([123,137,140].includes(n)) {
    row.fill(0);
    for(let start=0;start<mask.length;start++) {
      if(!mask[start])continue;
      const q=[start];
      mask[start]=0;
      for(let i=0;i<q.length;i++) {
        const k=q[i];
        for(let dy=-192;dy<=192;dy+=192) for(let dx=-1;dx<=1;dx++) {
          const j=k+dx+dy;
          if(mask[j] && Math.abs(j%192-k%192)<=1) {mask[j]=0;q.push(j);}
        }
      }
      if(q.length>=3 && q.length<=(n===123?85:50)) for(const k of q) row[k<80*192?0:k<120*192?1:k<160*192?2:3]++;
    }
  }
  return row;
}

function frame(c, t) {
  if (Number(c.id.slice(5)) >= 117) return foxFrame(c,t);
  if (Number(c.id.slice(5)) >= 89) return blossomFrame(c,t);
  const row = [0, 0, 0, 0, 0];
  const arrows = [], blue = [];
  const cells = new Map();
  const no = Number(c.id.slice(5));
  const cluster = no === 33 || no === 35;
  c.visit(t, (shape, color, r, x, y, a, speed, length) => {
    x /= 1.125;
    y /= 1.125;
    if (length || shape === 'beam' || x < 5 || x >= 379 || y < 40 || y >= 406) return;
    if (no >= 73 && no <= 76 && shape === 'ring') return;
    if (no >= 45) {
      // 四格原片每个场地缩为一半。按一个局部极大值窗口合并紧贴的亮点。
      const size = 8;
      const cell = Math.floor(y/size)*64+Math.floor(x/size);
      for (const dy of [-64,0,64]) for (const dx of [-1,0,1]) {
        const points = cells.get(cell+dy+dx);
        if (points?.some(([a,b])=>(x-a)**2+(y-b)**2<size*size)) return;
      }
      if (!cells.has(cell)) cells.set(cell,[]);
      cells.get(cell).push([x,y]);
      // 音符没有白芯，只有外缘高光可被检出。
      row[y < 160 ? 0 : y < 240 ? 1 : y < 320 ? 2 : 3] += shape === 'note' ? .5 : 1;
      return;
    }
    // 多层鳞弹在刚展开时重叠，按原片亮点的分辨尺度合并相邻中心。
    const blueStar = c.id === 'th07-15' && color === 'blue';
    if ((no > 10 && shape === 'arrow') || (cluster && shape === 'grain') || (no === 27 && shape === 'orb')) {
      const points = blueStar ? blue : arrows;
      const separation = cluster ? 6 : 8;
      if (points.some(([a,b]) => (x-a)**2 + (y-b)**2 < separation**2)) return;
      points.push([x,y]);
    }
    if (blueStar) {
      if (y >= 240) row[4]++;
      return;
    }
    row[y < 160 ? 0 : y < 240 ? 1 : y < 320 ? 2 : 3]++;
    if (color === 'cyan' && y >= 170) row[4] += r * r;
  });
  return row;
}

// 这几张按弹源、轨迹和瞄准重画，不再凑亮点总数。原片里叠在一起的弹会泛白连片，
// 亮点数和颗数对不上，只要求走势一致，弹型另由后面的断言核对。
const loose = { 10:[.76,.64], 45:[.72,.65], 61:[.68,.7], 63:[.78,.7], 105:[.6,.7], 119:[.78,.72], 130:[.74,.74] };
function verifyDensity(recorded, rendered, key) {
  const total = ([a, b, c, d]) => a + b + c + d;
  const lower = ([, b, c, d]) => b + c + d;
  const score = fn => correlation(recorded.map(fn), rendered.map(fn));
  const full = score(total), field = score(lower);
  const [least, lowest] = loose[key.split('-')[1]] ?? [.78,.76];
  assert.ok(full > least && field > lowest, key + ' 首轮或延伸前的密度变化超出范围 ' + full.toFixed(3) + ' / ' + field.toFixed(3));
  if (key.startsWith('th07-15-')) {
    assert.ok(score(row => row[4]) > .76, key + ' 下半场蓝弹时序');
  }
  if (key.startsWith('th07-3-')) {
    assert.ok(correlation(recorded.map(row => row[5]), rendered.map(row => row[4])) > .82, key + ' 青色翼弹时序');
  }
  return [full, field].map(x => x.toFixed(2)).join(' / ');
}

// P35 的两组光束必须分别核对。单看全场弹数，缺失外侧三束也可能通过。
function verifyFinale(c, recorded) {
  assert.equal(recorded.length, c.clear*30);
  let inner = false, turns = 0;
  for (const [frame,row] of recorded.entries()) {
    const t = frame/30, ps = musicians(c,t);
    // 内圈亮起后的压缩暗帧偶尔低于点亮阈值，取较低的熄灭阈值。
    inner = row[4] > (inner ? 65 : 90);
    const outer = row[5] > 110;
    assert.equal(inner, frame >= 188);
    assert.equal(outer, frame >= 338 && c.d >= 2);
    const beams = [];
    c.visit(t,(shape,hue,r,x,y,a,speed,l,scale,age) => {
      if (shape === 'beam') beams.push({x,y,a,l,hue});
      if (shape !== 'needle' || !outer || age > 1e-7) return;
      const radial = Math.hypot(x-216,y-180)/1.125;
      if (radial < 135) return;
      // 新长弹在三角形外出现时，起点必须落在这一帧的某根外侧光柱上。
      assert.ok(beams.slice(3).some(b => {
        const dx = x-b.x, dy = y-b.y;
        const along = dx*Math.cos(b.a)+dy*Math.sin(b.a);
        return along >= 0 && along <= b.l && Math.abs(dx*Math.sin(b.a)-dy*Math.cos(b.a)) <= 5*1.125;
      }));
      turns++;
    });
    assert.equal(beams.length, outer ? 6 : inner ? 3 : 0);
    for (const [i,b] of beams.entries()) {
      const from = ps[i%3], to = ps[(i+1)%3];
      assert.ok(Math.hypot(b.x-from.x,b.y-from.y) < .01);
      if (i < 3) {
        assert.ok(Math.hypot(b.x+b.l*Math.cos(b.a)-to.x,b.y+b.l*Math.sin(b.a)-to.y) < .01);
      } else {
        const edge = beams[i-3];
        assert.equal(b.hue,edge.hue);
        assert.ok(Math.abs(b.l/1.125-204) < .01);
        assert.ok(Math.abs(Math.cos(edge.a-b.a)-Math.cos(37*Math.PI/180)) < .0001);
        assert.ok(Math.sin(edge.a-b.a)>0);
      }
    }
  }
  if (c.d >= 2) assert.ok(turns > 100, '外侧光柱未引起连续的二次转向');
  const angle = t => Math.atan2(c.boss(t).y-180,c.boss(t).x-216);
  const rate = t => (angle(t+.1)-angle(t))*1800/Math.PI;
  assert.ok(rate(26) > 120 && rate(13) < 60);
}

// P42 四个分屏的红色中弹。按演示中实际的纸鹤位置取向，比较原片可辨的白芯。
function verifyRedFan(c, recorded, shots) {
  const d=c.d, count=[7,12,12,16][d];
  const errors=[], end=Math.round(c.clip.period*30);
  for(let f=196;f<recorded.length;f++) {
    const model=shots(f,'orb','red');
    const distances=recorded[f][5].map(([x,y])=>
      Math.min(...model.map(p=>Math.hypot(p.x-x,p.y-y))));
    errors.push(...distances);
    if(d===3 && f===296) {
      // 第二轮同时能看见第一轮留下的弧线，单看数量很容易漏掉一组。
      assert.ok(distances.filter(e=>e<=5).length>=47,'俗谛常住第二轮弹列错位');
    }
    if(f===end || f===recorded.length-1) {
      const median=errors.sort((a,b)=>a-b)[Math.floor(errors.length/2)];
      const close=errors.filter(e=>e<=5).length/errors.length;
      console.log(c.rank, f, '帧处累计',errors.length,'个红弹亮芯，最近弹心距离中位数',median.toFixed(2),'px，5 px 内占比',close.toFixed(3));
      assert.ok(errors.length>3500 && median<3.2 && close>(f===end ? .78 : .7),c.id+' 红弹阵形偏离原片');
    }
  }

  // 检查起手、六条直线及下方三列，避免漏列和左右同向弯折。
  const origin=c.boss(183/30), crane=c.point(183/30);
  const axis=Math.atan2(crane.y-origin.y,crane.x-origin.x);
  const bearing=({a})=>Math.atan2(Math.sin(a-axis),Math.cos(a-axis))*180/Math.PI;
  assert.equal(shots(182,'orb','red').length,0);
  const early=shots(195,'orb','red');
  assert.equal(early.length,6*count);
  for (const a of [-165,-135,-105,105,135,165])
    assert.equal(early.filter(p=>Math.abs(bearing(p)-a)<.01).length,count);
  const lower=shots(218,'orb','red').filter(p=>Math.abs(bearing(p))<60);
  assert.equal(lower.length,3*count);
  const middle=lower.filter(p=>Math.abs(bearing(p))<.01);
  assert.equal(middle.length,count);
  assert.ok(Math.abs(Math.max(...middle.map(p=>p.v))-[94.5,161.4,174.9,300][d])<.1);
  for(const side of [-1,1]) {
    const wing=lower.filter(p=>side*bearing(p)>1).sort((a,b)=>a.v-b.v);
    assert.equal(wing.length,count);
    wing.forEach((p,i)=>assert.ok(Math.abs(side*bearing(p)-(45-1.5*i))<.1));
  }
}

function verifySwords(c, recorded) {
  const no = Number(c.id.slice(5));
  const shots = (frame, type, color) => {
    const out = [];
    c.visit(frame/30, (kind,hue,r,x,y,a,v,length) => {
      if (kind === type && (!color || hue === color)) out.push({x:x/1.125,y:y/1.125,a,v:v/1.125,length});
    });
    return out;
  };
  // 用实际逐帧背景换色定位减速。压缩会使交界处的少数帧不易分辨。
  const flags = recorded.map((row,i) => Number(swordCue(c,i/30).slow > 0));
  const differences = flags.map((flag,i) => flag !== recorded[i][4]);
  assert.ok(differences.filter(Boolean).length <= 7, c.id + ' 减速窗口偏移');
  for (let i=0; i<flags.length; i++) {
    if (differences[i]) assert.ok(flags.slice(Math.max(0,i-4),i+5).includes(recorded[i][4]));
  }
  assert.equal(c.duration,30);
  assert.ok(sources(c)[1][0].includes(['左上','右上','左下','右下'][c.d]));

  if (no < 73) {
    assert.equal(shots(79,'guide')[0].y,[120,120,184,248][c.d]);
    assert.equal(shots(89,'arrow').length,0);
    if (c.d===3) {
      // 边线外的几颗已出场。内圈在慢镜里走约三分之一速，慢镜一结束就恢复每秒约 30 像素。
      const n=shots(120,'arrow').length;
      assert.ok(n>=460 && n<=476);
      const edge=f=>{
        const reach=shots(f,'arrow').map(o=>254-o.y).filter(y=>y>0 && y<115).sort((a,b)=>b-a);
        return reach[Math.floor(reach.length*.12)];
      };
      const slow=(edge(238)-edge(174))/(64/30), fast=(edge(262)-edge(243))/(19/30);
      assert.ok(slow>5 && slow<14, c.id+' 慢镜内扩张 '+slow);
      assert.ok(fast>22 && fast<38, c.id+' 慢镜后没有展开 '+fast);
    } else assert.equal(shots(108,'arrow').length,17*[14,18,20][c.d]);
    assert.ok((c.boss(2).x-216)*(c.boss(3).x-216)<0);
  } else if (no < 77) {
    const heights = shots(180,'guide').map(p=>p.y);
    assert.deepEqual(heights,[[184],[184],[120,184,248],[72,128,184,240,296]][c.d]);
    const cutFrame = c.d ? 202 : 201;
    const before = shots(cutFrame-1,'ring'), after = shots(cutFrame,'ring');
    assert.ok(before.length>after.length);
    assert.equal(shots(cutFrame-1,'orb').length,0);
    const cut = swordCue(c,cutFrame/30).flares;
    assert.equal(cut.filter(q=>q.h==='red').length,[6,6,10,8][c.d]);
    assert.ok(cut.every(({p})=>before.some(q=>Math.hypot(p.x/1.125-q.x,p.y/1.125-q.y)<8)));
    assert.equal(shots(cutFrame,'orb','red').length,[48,72,160,160][c.d]);
    const topSpeed = f => Math.max(...shots(f,'orb').map(q=>q.v));
    assert.ok(topSpeed(cutFrame+3)<8 && topSpeed(cutFrame+53)>100);
    assert.ok(shots(279,'orb','red').length>=[27,32,90,100][c.d]);
    assert.ok(swordCue(c,(cutFrame+210)/30).flares.length>0);
    if(c.d===3) {
      // P39 右下。左下方这三颗大玉在同一帧变为紫色碎弹。
      for(const [x,y] of [[27,261],[91,259],[147,241]])
        assert.ok(cut.some(q=>q.h==='rose' && Math.hypot(q.p.x/1.125-x,q.p.y/1.125-y)<9));
    }
  } else if (no === 77) {
    const lanes = shots(112,'guide').map(p=>p.x);
    assert.deepEqual(lanes,[320,288,256,224,192,160,128,96,64,32]);
    for (const hue of ['green','blue']) {
      const points = shots(170,'grain',hue);
      assert.ok(points.length > 60);
      assert.ok(points.every(p => Math.sin(p.a)*(hue==='green'?-1:1)>0));
    }
  } else if (no === 79) {
    assert.ok(shots(86,'orb','blue').every(p=>Math.cos(p.a)>0));
    assert.ok(shots(86,'orb','red').every(p=>Math.cos(p.a)<0));
    const frame = c.d===2?250:251;
    const p=c.point(frame/30);
    const aimed=shots(frame,'orb').filter(q=>Math.sin(q.a)>.1);
    assert.ok(aimed.length>10 && aimed.every(q=>
      Math.cos(q.a-Math.atan2(p.y/1.125-q.y,p.x/1.125-q.x)) > .997));
  } else if (no < 85) {
    assert.equal(shots(55,'guide')[0].y,432);
    assert.ok(shots(195,'grain').length>10);
    verifyRedFan(c,recorded,shots);
  } else {
    assert.equal(shots(69,'arrow').length,0);
    assert.equal(shots(74,'ring','red').length,c.d===3?3:0);
    assert.equal(shots(91,'ring','red').length,c.d===3?6:0);
    assert.ok(shots(104,'arrow').length > 300);
  }
}

// 六面的大玉、蝶翼有重叠，单看亮区面积不能发现漏掉的光束、星角或瞄准方向。
function verifyBlossoms(c) {
  const d=c.d, no=Number(c.id.slice(5));
  function shots(time,kind,hue) {
    const out=[];
    c.visit(time,(shape,h,r,x,y,a,v,l)=>{
      if(shape===kind && (!hue || h===hue))out.push({x:x/1.125,y:y/1.125,h,r,a,v,l});
    });
    return out;
  }
  assert.equal(c.survival,no===113);
  assert.equal(c.clip.part,[45,47,49,51,53,54,55][Math.floor((no-89)/4)]);
  if(no===89){
    assert.equal(shots(1.57,'guide').length,8);
    assert.ok(shots(3,'arrow').length>160);
    assert.ok(swordCue(c,3.6).slow && !swordCue(c,4.3).slow);
    // 四档分别为 2、3、3、4 股。右侧竖直剑痕的弹全朝右散开，闪白时也不减速。
    const ways=[2,3,3,4][d], right=shots(2.68,'arrow').filter(b=>{
      const s=b.x-305; return s>=0 && s<50 && Math.abs(Math.cos(b.a))>.8 && Math.cos(b.a)>0 && b.y>60 && b.y<300;
    });
    assert.ok(new Set(right.map(b=>b.a.toFixed(3))).size>=ways);
    assert.equal(new Set(shots(3.6,'arrow').map(b=>b.v.toFixed(1))).size,1);
    const first=shots(3.4,'arrow').find(b=>Math.hypot(b.x-192,b.y-200)<70);
    assert.ok(shots(3.9,'arrow').some(b=>Math.hypot(b.x-first.x-first.v/2.25*Math.cos(first.a),b.y-first.y-first.v/2.25*Math.sin(first.a))<1e-6));
    // 弹道固定，相隔一轮（13.4 秒）的同一波完全相同。
    const early=shots(2.6,'arrow'), again=shots(16,'arrow');
    assert.ok(early.length>40 && early.every(b=>again.some(q=>Math.hypot(b.x-q.x,b.y-q.y)<1e-6)));
  }else if(no===93){
    const a=shots(6.9,'beam','red'), b=shots(14.4,'beam','rose');
    assert.equal(a.length,5);
    assert.equal(b.length,5);
    assert.ok(Math.abs(Math.sin(a[0].a)-(d?1:Math.SQRT1_2))<.01);
    assert.ok(Math.cos(a[4].a)>.5 && Math.cos(b[4].a)<-.5);
    assert.equal(shots(2,'arrow','green').length>0,d>=2);
  }else if(no===97){
    assert.equal(shots(.08,'butterfly','cyan').length,4);
    assert.equal(shots(.08,'butterfly','violet').length,2);
    assert.ok(shots(4.8,'ring').length>0);
    assert.ok(c.sample.size>=22);
  }else if(no<=104){
    assert.equal(shots(2.42,'orb','blue').length,[12,40,32,60][d]);
    // 八条弯光各用五小段连成，合拢时都落在同一处，随后开出弹花。
    const feathers=shots(2.9,'beam');
    assert.equal(feathers.length,40);
    const tip=b=>[b.x+b.l*Math.cos(b.a)/1.125,b.y+b.l*Math.sin(b.a)/1.125];
    const tips=feathers.filter((_,i)=>i%5===0).map(tip);
    assert.ok(tips.every(([x,y])=>Math.hypot(x-tips[0][0],y-tips[0][1])<70));
    assert.equal(shots(3.4,'ring','red').length,1);
    assert.equal(shots(4,'orb','orange').length,48);
    assert.ok(shots(4,'orb','silver').length>120);
  }else if(no===105){
    assert.equal(shots(1.1,'butterfly','gold').length>0,d>=1);
    assert.equal(shots(1.1,'butterfly','green').length>0,d>=2);
    const tips=shots(2.66,'butterfly','blue');
    const radii=tips.map(p=>Math.hypot(p.x-192,p.y-96));
    assert.ok(Math.min(...radii)>90 && Math.max(...radii)>195);
    assert.ok(shots(6.5,'butterfly','violet').length>15);
    assert.ok(c.sample.size>50);
  }else if(no===109){
    assert.equal(shots(.4,'ring').length,[24,32,38,44][d]*5);
    assert.equal(shots(11,'ring').length>0,d>=2);
    assert.ok(shots(12,'grain').length>0);
  }else if(no===113){
    const blue=shots(.7,'butterfly','blue'), purple=shots(.7,'butterfly','violet');
    const step=2*Math.PI/(d?28:20);
    assert.ok(Math.abs(purple[0].a-blue[0].a-step/2)<1e-6);
    for (let i=0;i<4;i++) {
      const t=6.9*i;
      assert.equal(shots(t+.1,'butterfly','blue').length,(d?28:20)+3*i);
      assert.equal(shots(t+1.9,'beam').length,6+2*i);
      assert.ok(shots(t+3.5,'butterfly','red').length);
      assert.equal(shots(t+6,'ring','red').length>0,d>=2);
    }
  }
}

function extraItems(c) {
  const items=(t,kind,color) => {
    const result=[];
    c.visit(t,(k,h,r,x,y,a,v,l)=>{
      if(k===kind && (!color || h===color)) result.push({x,y,a,v,l,h});
    });
    return result;
  };
  const marks=(t,kind) => {
    const result=[];
    foxLights(c,t,(k,p)=>{if(k===kind) result.push(p);});
    return result;
  };
  return {items,marks};
}

// 橙的两张道中符卡。大玉竖直下落，小弹分成慢飘和追人两种，鳞弹朝前进方向两侧撒开。
function verifyChen(c) {
  const no=Number(c.id.slice(5)), {items}=extraItems(c);
  assert.equal(c.rank,'Extra');
  assert.equal(c.clip.video,'BV1Pt411z78R');
  if(no===117) {
    assert.deepEqual(items(1.5,'ring').map(b=>[b.h,Math.sign(b.x-c.boss(1.5).x)]).sort(),[['blue',1],['red',-1]]);
    const [p]=items(2,'ring','blue').filter(b=>b.v>200), [q]=items(2.4,'ring','blue').filter(b=>b.v>200);
    assert.ok(Math.abs(p.x-q.x)<1e-6 && Math.abs(q.y-p.y-108)<9);
    // 第一颗青球的小弹在 3.5 秒掉头，掉头后都对着那一刻的纸鹤。
    const chase=items(3.9,'orb','blue').filter(b=>b.v>100), prey=c.point(3.5);
    assert.equal(chase.length,20);
    for(const b of chase) assert.ok(Math.abs(Math.sin(b.a-Math.atan2(prey.y-b.y,prey.x-b.x)))<1e-6);
    assert.ok(items(3.9,'orb','blue').filter(b=>b.v<60).length>40);
  } else {
    assert.ok(items(5,'arrow','blue').length>200);
    assert.equal(items(5,'orb').length,0);
    assert.equal(items(11,'orb','rose').length,12);
    const a=c.boss(3), b=c.boss(19);
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-6);
  }
}

function verifyFox(c) {
  const no=Number(c.id.slice(5));
  assert.equal(c.rank,no>=129?'Phantasm':'Extra');
  assert.equal(c.survival,no===127);
  assert.equal(c.clip.video,no>=129?'BV1S14y1j7uQ':'BV1FA4m1w7DT');
  assert.ok(sources(c)[1][0].includes(no>=129?'PH':'EX'));
  const {items,marks}=extraItems(c);
  if(no===119) {
    assert.equal(items(.55,'ring').length,1);
    assert.equal(items(.9,'orb').length,4);
    assert.equal(items(1.15,'orb').length,16);
    assert.equal(items(1.35,'arrow').length,128);
    // 鳞弹先慢后快，出手的间隔逐轮缩短。
    assert.ok(Math.max(...items(1.35,'arrow').map(b=>b.v))<Math.min(...items(2.4,'arrow').map(b=>b.v)));
    const thrown=[...c.sample].sort((a,b)=>a-b);
    assert.ok(thrown[1]-thrown[0]>2 && thrown[7]-thrown[6]<1.3);
  } else if(no===120) {
    assert.equal(marks(4,'seal').length,12);
    assert.ok(items(2,'arrow','red').every(b=>Math.abs(b.a-Math.PI/2)<1e-6));
    assert.equal(items(4,'orb').length,0);
    assert.ok(items(8,'orb','blue').length>30);
    for(const h of ['cyan','blue','violet']) assert.ok(items(6,'arrow',h).length);
  } else if(no===121) {
    const [lead]=items(.88,'ring'), guides=items(1.02,'guide');
    assert.ok(guides.length && !items(1.02,'beam').length);
    for(const b of items(2.7,'beam','blue')) {
      assert.ok(Math.abs(Math.cos(b.a-lead.a))<.18);
      assert.ok(Math.abs((b.x-lead.x)*Math.sin(lead.a)-(b.y-lead.y)*Math.cos(lead.a))<.01);
    }
    assert.equal(items(2.7,'beam','blue').length,12);
    assert.ok(items(5.5,'beam','red').length);
  } else if(no===122) {
    assert.equal(items(2.6,'ring','red').length,20);
    // 红玉张开后停住，再一起加速。
    assert.ok(items(3.3,'ring','red').every(b=>b.v<3) && items(4.4,'ring','red').some(b=>b.v>80));
    assert.ok(items(3,'grain','cyan').length>220);
  } else if(no===123) {
    const butterflies=items(.98,'butterfly','cyan');
    assert.equal(butterflies.length,128);
    assert.equal(new Set(butterflies.map(b=>b.v)).size,4);
    assert.notDeepEqual(c.boss(1),c.boss(3));
  } else if(no===124) {
    assert.equal(items(2,'beam','blue').length,4);
    for(const [t,h] of [[5,'blue'],[9,'red']]) {
      const beams=items(t,'beam',h);
      assert.equal(beams.length,8);
      for(let j=0;j<8;j+=2) {
        const p=beams[j],q=beams[j+1];
        assert.ok(Math.abs(Math.cos(p.a-q.a))<1e-6);
        assert.ok(Math.hypot(p.x+p.l*Math.cos(p.a)-q.x,p.y+p.l*Math.sin(p.a)-q.y)<1e-5);
      }
    }
    assert.ok(items(5,'beam')[0].a<items(4,'beam')[0].a);
    assert.ok(items(9,'beam')[0].a>items(8,'beam')[0].a);
  } else if(no===125) {
    assert.deepEqual(items(2.8,'grain'),items(3.9,'grain'));
    assert.ok(items(5.4,'grain','blue').every(b=>b.v>0));
    assert.ok(items(9.8,'grain','red').length);
  } else if(no===126) {
    assert.equal(items(.8,'grain').length,24);
    assert.ok(marks(1.6,'cat')[0].x<marks(.8,'cat')[0].x);
    assert.ok(items(3,'butterfly','red').length && items(8.1,'butterfly','blue').length);
  } else if(no===127) {
    assert.equal(items(4,'beam').length,24);
    assert.ok(c.boss(17).x>c.boss(4).x && c.boss(22).x<c.boss(4).x);
    assert.ok(items(16,'orb').length);
  } else if(no===128) {
    assert.ok(!items(9.4,'butterfly').length && items(11,'butterfly').length);
    for (const [s,k,h] of [[14,'ring','red'],[18,'arrow','blue'],[22,'orb','gold'],[25,'orb','cyan']])
      assert.ok(items(s,k,h).length);
  } else if(no===129) {
    assert.equal(items(.83,'ring','gold')[0].a,0);
    assert.equal(items(.83,'ring','green')[0].a,Math.PI);
    for (const h of ['green','gold']) assert.ok(items(2,'ring',h).some(b=>Math.sin(b.a)>.4));
  } else {
    assert.ok(c.boss(0).y>400 && c.boss(2).y<130);
    for (const h of ['blue','red']) assert.ok(items(4,'arrow',h).length>25);
    assert.ok(!items(11,'orb').length && items(13,'orb','rose').length);
  }
}

function verifyBoundary(c) {
  const no=Number(c.id.slice(5)), {items,marks}=extraItems(c);
  assert.equal(c.rank,'Phantasm');
  assert.equal(c.survival,no===139 || no===141);
  assert.equal(c.clip.video,no===137?'BV1Fs411N7dG':'BV1S14y1j7uQ');
  if(no===131) {
    assert.equal(items(.6,'ring','violet').length,2);
    assert.equal(items(1.1,'orb','green').length,4);
    const green=items(1.6,'arrow','green'), cyan=items(1.6,'grain','cyan');
    assert.ok(green.length && cyan.length && green.every(p=>p.x<216) && cyan.every(p=>p.x>216));
    // 米弹先四散，调头以后都朝着同一个方向。
    const turned=items(2.7,'grain','cyan');
    assert.ok(turned.every(b=>Math.cos(b.a-turned[0].a)>.95));
  } else if(no===132) {
    assert.equal(items(.97,'ring','violet').length,3);
    assert.ok(items(6.1,'orb','blue').length>50 && marks(6.1,'seal').length>marks(2,'seal').length);
  } else if(no===133) {
    assert.ok(items(1,'guide').length && !items(1,'beam').length);
    for(const h of ['red','blue']) {
      assert.equal(items(3.9,'beam',h).length,5);
      assert.equal(items(9,'beam',h).length,10);
    }
    const red=items(9,'beam','red'), blue=items(9,'beam','blue');
    assert.ok(red.some(p=>blue.some(q=>Math.abs(Math.sin(p.a-q.a))>.9)));
  } else if(no===134) {
    const burst=items(1.7,'ring','red'), coast=items(3,'ring','red');
    assert.equal(burst.length,30);
    assert.ok(burst[0].v>coast[0].v*2);
    assert.equal(items(4,'beam','violet').length,2);
    assert.ok(items(2.6,'grain','cyan').length>150);
  } else if(no===135) {
    assert.equal(items(.97,'ring','red').length,3);
    const butterflies=items(.97,'butterfly','violet');
    assert.equal(butterflies.length,112);
    assert.equal(new Set(butterflies.map(b=>b.v)).size,4);
    assert.equal(items(1.55,'beam','rose').length,6);
    assert.notDeepEqual(c.boss(1),c.boss(4));
  } else if(no===136) {
    assert.equal(items(2,'beam','blue').length,4);
    assert.equal(items(5,'beam','blue').length,8);
    assert.equal(items(8,'beam','red').length,8);
    // 蓝蝶飞到半路停住，再往回飘。红蝶五路，两颗、三颗交替。
    const drift=items(6,'butterfly','blue').map(b=>Math.cos(b.a-Math.atan2(b.y-252,b.x-216)));
    assert.ok(drift.some(v=>v>.99) && drift.some(v=>v<-.99));
    assert.equal(items(8.01,'butterfly','red').length,10);
    assert.equal(items(8.17,'butterfly','red').length,25);
  } else if(no===137) {
    assert.deepEqual(items(2.6,'butterfly'),items(3.7,'butterfly'));
    for(const h of ['blue','red']) assert.ok(items(4.9,'butterfly',h).length>30);
    for(const h of ['cyan','rose']) assert.ok(items(8,'dart',h).length>30);
    // 内圈回旋时，外圈仍有两色蝶弹留在较远处。
    const p=c.boss(.47);
    const distances=items(6.7,'butterfly').map(b=>Math.hypot(b.x-p.x,b.y-p.y));
    assert.ok(Math.min(...distances)<65 && Math.max(...distances)>210);
    assert.ok(items(9,'dart').length>60 && items(9,'dart').every(d=>d.v===0));
    assert.ok(items(11,'dart').length>60 && items(11,'dart').every(d=>d.v>0));
  } else if(no===138) {
    assert.ok(marks(1,'fox')[0].x<marks(.44,'fox')[0].x);
    assert.equal(items(.85,'grain','silver').length,24);
    for(const h of ['blue','red']) assert.ok(items(3.1,'butterfly',h).length);
  } else if(no===139) {
    assert.equal(items(4,'beam').length,24);
    assert.ok(c.boss(17).x<c.boss(4).x && c.boss(17).y<c.boss(4).y && c.boss(24).y>c.boss(4).y);
    assert.ok(items(16,'orb','blue').length);
  } else if(no===140) {
    for(const [t,k,h] of [[.25,'grain','silver'],[8.75,'butterfly','violet'],[13.4,'ring','red'],
      [17.4,'arrow','blue'],[20.4,'orb','gold'],[23.4,'orb','cyan'],[25.4,'butterfly','blue']]) {
      assert.equal(items(t-.1,k,h).length,0);
      assert.ok(items(t+1.5,k,h).length);
    }
  } else {
    assert.deepEqual([0,13.5,13.6,26.8,26.9].map(barrierPhase),[0,0,1,1,2]);
    const radius=b=>Math.hypot(b.x-216,b.y-252);
    for(const t of [9,10.2,11.6,16,20,23]) for(const h of ['rose','blue']) assert.ok(items(t,'arrow',h).length>30);
    // 布好的圈停住不动，随后一起收进圈心，再从另一侧散开。
    const still=items(8.9,'arrow').filter(b=>b.v===0), inner=Math.min(...still.map(radius));
    assert.equal(still.length,144);
    assert.ok(inner<56 && Math.max(...still.map(radius))>205);
    assert.ok(Math.max(...items(10.8,'arrow').map(radius).slice(0,144))<60);
    assert.ok(Math.min(...items(12.8,'arrow').map(radius))>200);
  }
}

function distinctions(c) {
  const shots = (t, keep) => {
    const out = [];
    c.visit(t, (kind, hue, r, x, y, a, speed) => {
      if (keep(kind, hue, speed)) out.push([x, y]);
    });
    return out;
  };
  const puppets = t => {
    const points = [];
    visitDolls(c, t, p => points.push(p));
    return points;
  };
  const no = Number(c.id.slice(5));
  if (no >= 45 && no < 69) {
    const count = (t, shape, color) => shots(t, (k,h) => k === shape && (!color || h === color)).length;
    const cast = musicians(c,0);
    if (no < 49 || no >= 61) {
      assert.deepEqual(cast.map(p => p.owner), ['lunasa','merlin','lyrica']);
      assert.equal(new Set(cast.map(p => p.x)).size, 3);
    } else assert.equal(cast, undefined);

    if (no < 49) {
      assert.equal(count(1,'note'), 31);
      assert.equal(count(2.35,'arrow') + count(2.35,'orb'), 0);
      assert.equal(count(2.37,c.d < 2 ? 'orb' : 'arrow'), [1,3,3,4][c.d]);
      // 两翼的音符先散开，再变成弹：下两档是瞄准的鳞弹，上两档是成环的小玉。
      assert.ok(count(5.8,c.d < 2 ? 'arrow' : 'orb','red') >= [16,48,190,250][c.d]);
    } else if (no < 53) {
      assert.ok(count(1,'note','red') >= 10);
      assert.ok(count(3,c.d < 2 ? 'arrow' : 'orb','red') > 20);
      assert.ok(count(4.1,'note','blue') > 10);
      if (no === 51) assert.ok(count(2.6,'orb') > 110);
    } else if (no < 57) {
      assert.equal(count(.6,'beam'), 6*26);
      assert.equal(count(3.96,'beam'), 5);
      assert.ok(count(4,'arrow','red') > 0);
      assert.equal(count(4,'grain','blue') > 0, no === 55);
    } else if (no < 61) {
      if (no === 57) {
        assert.equal(count(.01,'arrow','red'), c.d ? 8 : 4);
        assert.ok(count(1.42,'arrow','blue'));
      } else {
        assert.equal(count(.52,'arrow','red'), 0);
        assert.equal(count(.92,'arrow','gold'), c.d === 2 ? 84 : 120);
        assert.ok(count(2.4,'arrow','red') > 400);
        assert.ok(count(4.1,'arrow','blue'));
      }
    } else if (no === 61) {
      assert.equal(count(.6,'grain'), 16*5*3);
      assert.equal(count(4,'beam'), 2);
      assert.ok(count(4,'orb','blue') > 0);
      assert.ok(musicians(c,4)[1].x > musicians(c,4)[2].x);
      assert.ok(musicians(c,9)[1].x < musicians(c,9)[2].x);
    } else if (no === 63) {
      assert.equal(count(.1,'grain'), 8*c.d);
      // 两人轮流横穿，2.7 秒一换，交接的一段两根光束同时亮着。
      assert.equal(count(1.9,'beam'), 1);
      assert.ok([4.3,4.6,5,5.4].some(t => count(t,'beam') === 2));
      assert.equal(count(4,'needle'), 0);
      if (c.d === 3) assert.ok(Math.abs(c.boss(0).x-c.boss(4).x) < .1);
    } else {
      assert.equal(count(.06,'grain','gold'), [0,12,24,40][c.d]);
      assert.equal(count(5.24,'beam') + count(5.24,'needle'), 0);
      assert.ok(count(8,'needle') > 15);
      assert.equal(count(338/30-1/60,'beam'),3);
      assert.equal(count(338/30,'beam'),c.d >= 2 ? 6 : 3);
    }
  }
  if (c.id === 'th07-27') {
    const guides = shots(1.13, k => k === 'guide');
    assert.ok(guides.length > 0);
    assert.deepEqual(guides, shots(1.86, k => k === 'beam'));
    assert.equal(shots(1.13, k => k === 'beam').length, 0);
    assert.ok(shots(1.94, (_, hue) => hue === 'blue').length > (c.d === 3 ? 175 : 25));
  }
  if (c.id === 'th07-29' || c.id === 'th07-32') {
    assert.equal(puppets(0).length, [4,6,10,8][c.d]);
    assert.deepEqual(puppets(0).map(({x,y}) => [x,y]), shots(0, (_, hue) => hue === 'blue'));
    const arrows = col => (k, hue) => k === 'arrow' && hue === col;
    assert.ok(shots(1.21, arrows('silver')).length);
    assert.ok(shots(2.74, arrows(c.d === 3 ? 'green' : 'red')).length > 60);
    assert.equal(shots(1.21, arrows('green')).length, 0);
  }
  if (c.id === 'th07-33' || c.id === 'th07-35') {
    assert.equal(shots(.05, k => k === 'grain').length, [12,35,30,30][c.d]);
    if (c.d >= 2) {
      assert.ok(puppets(2).some(p => p.x > 330 && p.y >= 395));
      assert.ok(puppets(5.8).some(p => p.x < 102 && p.y >= 395));
    }
  }
  if (['th07-37','th07-39','th07-40'].includes(c.id)) {
    assert.equal(puppets(1).length, [4,7,6,14][c.d]);
    for (const t of [2.98,3.1,6.05,7.82,10.1]) {
      const boss = c.boss(t);
      const formation = puppets(t);
      assert.equal(formation.length, [4,7,6,14][c.d]);
      for (const p of formation) assert.ok(Math.abs(Math.hypot(p.x-boss.x,p.y-boss.y) - 54) < .1);
    }
    for (const [t, color] of [[1,'green'],[4,'blue'],[7,'gold'],[9,'cyan']])
      assert.ok(shots(t, (k,h) => h === color && k === (c.d === 2 ? 'arrow' : 'grain')).length > 0);
    assert.ok(shots(8.3, (_,h) => h === 'gold').length);
  }
  if (c.id === 'th07-40') {
    const orbit = t => {
      const p = puppets(t)[0], b = c.boss(t);
      return Math.hypot(p.x-b.x,p.y-b.y)/1.125;
    };
    assert.equal(Math.round(c.clip.period*60),670);
    assert.equal(Math.round(orbit(67/60)),96);
    assert.equal(Math.round(orbit(130/60)),48);
    assert.equal(c.boss(4).y-c.boss(3).y,18);
    assert.equal(Math.round(orbit(674/60)),48);
    assert.equal(Math.round(orbit(764/60)),96);
    const next = new Set();
    c.visit(674/60, (_,hue,r,x,y,angle) => { if (hue === 'green') next.add(angle); });
    assert.equal(next.size,2);
    // 在每次齐射的那一帧核对弹源、颗数、弹速与夹角。检查换色前的空隙。
    for (const [color, start, step, ways] of [
      ['green',4,9,2], ['blue',184,9,3], ['gold',394,7,2], ['cyan',534,7,3],
    ]) {
      assert.equal(shots((start-1)/60, (_,h) => h === color).length,0);
      for (let i=0;i<20;i++) {
        const t = (start+i*step)/60;
        const at = puppets(t);
        const directions = [];
        c.visit(t,(shape,hue,r,x,y,angle,speed,length,scale,age) => {
          if (age !== 0) return;
          assert.equal(hue,color);
          assert.equal(shape,'grain');
          assert.equal(speed/1.125, ways === 2 ? 66+3*i : 126-3*i);
          const j = Math.floor(directions.length/ways);
          assert.deepEqual({x,y},at[j]);
          if (directions.length % ways) assert.ok(Math.abs(angle-directions.at(-1)-2*Math.PI/ways)<1e-6);
          directions.push(angle);
        });
        assert.equal(directions.length,14*ways);
        const turn = directions[ways]-directions[0];
        assert.ok(Math.abs(turn-(start < 394 ? 2*Math.PI/14 : 0))<1e-6);
      }
    }
  }
  if (c.id === 'th07-41' || c.id === 'th07-44') {
    const balls = t => shots(t, k => k === 'ring');
    const r = t => Math.hypot(balls(t)[0][0]-216, balls(t)[0][1]-126);
    assert.equal(balls(2.41).length, [6,9,12,12][c.d]);
    assert.ok(r(3.34) > r(2.41) && r(3.34) > r(4.18));
    assert.equal(c.sample.size > 0,c.d === 3);
    const origin = c.boss(5.12);
    assert.equal(origin.x < 216, c.d === 3);
    const layers = new Set();
    c.visit(5.12, (shape,hue,r,x,y,angle,speed) => {
      if (shape === 'arrow' && hue === 'blue' && Math.hypot(x-origin.x,y-origin.y) < 50) layers.add(speed);
    });
    assert.equal(layers.size,4);
    assert.ok(shots(3.1, (k,h) => k === 'arrow' && h === 'blue').length);
  }
  if (c.id === 'th07-1') {
    const n = shots(.13, (k, hue, speed) => hue === 'blue' && speed > 100).length;
    assert.equal(n, c.d === 2 ? 4 : 8);
  }
  if (c.id === 'th07-3') {
    assert.equal(shots(.88, (k, hue) => hue === 'cyan').length, [9, 11, 21, 31][c.d]);
  }
  if (c.id === 'th07-7') {
    const grains = (k, hue) => k === 'grain' && hue === 'silver';
    assert.equal(shots(2, grains).length, c.d ? 25 : 15);
    if (c.d) {
      const pair = t => shots(t, (kind, hue, speed) => grains(kind, hue) && Math.abs(speed) < 55);
      const [p, q] = pair(2.72);
      assert.ok(Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - 36 * 1.125) < .01);
      const [a, b] = pair(3.47).slice(-2);
      assert.ok(a && b);
      assert.deepEqual(a, b);
    }
  }
  if (c.id === 'th07-9') assert.ok(shots(2.2, k => k === 'beam').length >= 6);
  if (c.id === 'th07-10') {
    assert.equal(shots(.2, k => k === 'arrow').length, 5);
    assert.ok(shots(3.5, k => k === 'beam').length > 0);
  }
  if (c.id === 'th07-11' || c.id === 'th07-13') {
    const first = shots(.4, k => k === 'arrow');
    const count = [16,20,20,22][c.d];
    assert.equal(first.length, count);
    if (c.d < 2) {
      // 第三只红色气泡还在减速，只有第一只已分为两层。
      assert.equal(shots(1.36, (_,hue,v) => hue === 'red' && v > 40).length, count * 2);
    } else {
      const layers = new Set();
      c.visit(1.36, (_,hue,r,x,y,a,v) => { if (hue === 'blue') layers.add(v); });
      assert.equal(layers.size, c.d === 2 ? 4 : 5);
    }
  }
  if (['th07-15','th07-17','th07-18'].includes(c.id)) {
    const period = c.clip.period;
    assert.equal(c.boss(.24).x, 135 * 1.125);
    assert.ok(Math.abs(c.boss(period + .24).x - 249 * 1.125) < .01);
    assert.ok(shots(.5, k => k === 'beam').length);
    if (c.d < 2) {
      for (const color of ['red','blue']) assert.ok(shots(1, (_, hue) => hue === color).length);
    } else {
      assert.ok(shots(3.9, k => k === 'orb').length);
      assert.ok(shots(period + .52, (_, hue) => hue === 'rose').length);
    }
  }
  if (c.id === 'th07-19') {
    const centers = [0, 1/3, 2/3, 1, 4/3].map(t => c.boss(t));
    const gaps = centers.slice(1).map(({x},i) => centers[i].x - x);
    assert.ok(gaps.every((gap,i) => !i || gap > gaps[i-1]));
    const spacing = t => Math.abs(c.boss(t).x - c.boss(t+1/6).x) / 1.125;
    assert.ok(Math.abs(spacing(3.73) - 76) < 1 && Math.abs(spacing(4.92) - 38) < 1);
    const t = c.d ? 7.87 : 7.8;
    const red = shots(t - .0001, (k,hue) => hue === 'red');
    const white = shots(t, (k,hue) => hue === 'silver');
    assert.ok(red.length && white.length);
    assert.ok(white.every(([x,y]) => red.some(([a,b]) => Math.hypot(x-a, y-b) < .01)));
    assert.ok(shots(10, (k,hue,v) => hue === 'silver' && v > 70).length);
  }
  if (c.id === 'th07-21' || c.id === 'th07-22') {
    assert.equal(c.boss(3.6).x, (c.d === 2 ? 76 : 304) * 1.125);
    assert.ok(shots(4, (_,hue) => hue === 'gold').length);
    assert.ok(shots(7.55, (_,hue) => hue === 'orange').length);
  }
  if (c.id === 'th07-23') {
    assert.equal(shots(.25, k => k === 'arrow').length, c.d ? 44 : 24);
    assert.notDeepEqual(c.boss(2), c.boss(0));
  }
  if (c.id === 'th07-25') assert.deepEqual(c.boss(0), c.boss(21));
  if (c.id === 'th07-26') {
    assert.equal(shots(.45, (_,hue) => hue === 'cyan').length, 72);
    for (const color of ['blue','green']) assert.ok(shots(1, (_,hue,v) => hue === color && v > 170).length);
  }
}

let count = 0, maxError = 0;
for (const key of keys) {
  const cut = key.lastIndexOf('-');
  const c = makeChart(key.slice(0, cut), key.slice(cut + 1), paths[key]);
  const clip = c.clip;
  assert.ok(clip?.period > 0 && clip.seconds > clip.period);
  assert.equal(sources(c)[1][1], sourceURL(clip));
  const no = Number(c.id.slice(5));
  const stage = no >= 129 ? 'PH' : no >= 117 ? 'EX' : no >= 89 ? 6 : no >= 69 ? 5 : no >= 45 ? 4 : no >= 27 ? 3 : no >= 11 ? 2 : 1;
  assert.ok(sources(c)[0][1].endsWith('%E5%A6%96/' + stage));
  assert.equal(samples[key].length, clip.frames[0]);
  let t = 0;
  const recorded = [], rendered = [];
  for (const [ms, ...data] of samples[key]) {
    const error = Math.abs(1000 * (clip.start + t) - ms);
    assert.ok(error <= 1, key + ' 逐帧时间戳偏差超过 1 ms');
    maxError = Math.max(maxError, error);
    recorded.push(data);
    rendered.push(frame(c, t));
    t = nextFrame(clip, t);
    count++;
  }
  assert.equal(t, clip.seconds);
  const end = Math.round(clip.period * 30) + 1;
  const first = verifyDensity(recorded.slice(0, end), rendered.slice(0, end), key);
  const all = verifyDensity(recorded, rendered, key);
  if ([65,67,68].includes(Number(c.id.slice(5)))) verifyFinale(c, recorded);
  if (Number(c.id.slice(5)) >= 69 && Number(c.id.slice(5)) < 89) verifySwords(c, recorded);
  if (no>=131) verifyBoundary(c);
  else if (no>=119) verifyFox(c);
  else if (no>=117) verifyChen(c);
  else if (Number(c.id.slice(5)) >= 89) verifyBlossoms(c);
  distinctions(c);
  console.log(key, recorded.length, '帧，首轮全场 / 中下场', first, '全部取样', all);
}
console.log(count, '帧，最大步进偏差', maxError.toFixed(3), 'ms');
