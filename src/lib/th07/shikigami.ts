import { type Script, type Hue, type XY, clamp, ease, pi, tau, polar, towards } from '../th06/chart.ts';

// 录像有效区 384 × 448，几何演示 432 × 504。时间都按录像秒数，定位时不积累状态。
const u = 9/8;
const point = (x: number, y: number) => ({ x:x*u, y:y*u });
const middle = point(192,224);
const mix = (p: XY, q: XY, k: number) => ({ x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k });
const alpha = (t: number) => Math.sin(pi*clamp(t));

type Mark = 'flash' | 'seal' | 'cat' | 'trail' | 'fox';
type Emit = (kind: Mark, p: XY, hue: Hue, size: number, opacity: number, to?: XY) => void;
type Layer = (t: number, draw: Emit) => void;
const layers = new WeakMap<Script, Layer[]>();
export function foxLights(c: Script, t: number, draw: Emit) {
  for (const layer of layers.get(c) ?? []) layer(t,draw);
}
export function layer(c: Script, fn: Layer) {
  if (!layers.has(c)) layers.set(c,[]);
  layers.get(c)!.push(fn);
}
export function flash(c: Script, start: number, p: XY, hue: Hue, size: number, duration = .43) {
  layer(c,(t,draw) => {
    const f = (t-start)/duration;
    if (f>=0 && f<1) draw('flash',p,hue,size*(.25+.75*f),1-f);
  });
}

// 先锁定发射瞬间的目标。母玉停在半途，向四方分裂两次，第三响从菱形格点放出鳞弹。
function thoughts(c: Script) {
  c.motion(t => point(192-82*Math.sin(pi/2*(Math.floor(t/2.43)+ease((t%2.43-1.6)/.78))),96));
  c.repeat(2.43,(t,i,p) => {
    const q=c.target(t), a=towards(p,q), core=polar(p,a,171*u);
    c.shoot(t,p,a,342*u,'violet','ring',11,.5);
    flash(c,t+.5,core,'orange',132,.62);
    for (let j=0;j<4;j++) {
      const b=a+j*pi/2, seed=polar(core,b,64*u);
      c.shoot(t+.5,core,b,310*u,'green','orb',7,.207);
      for (let k=0;k<4;k++) {
        const d=b+k*pi/2, bud=polar(seed,d,32*u);
        c.shoot(t+.707,seed,d,180*u,'green','orb',6,.178);
        flash(c,t+.885,bud,'green',26);
        for (let l=0;l<10;l++) {
          const angle=towards(bud,q)+l*tau/10;
          c.shoot(t+.885,bud,angle,(78+13*(k%2))*u,l%2?'green':'gold','arrow',3.25);
        }
      }
    }
  },.24);
}

// 十二个发射阵按内、中、外三对在上下两侧展开。每组有一小段相位差。
function generals(c: Script) {
  const arms: Hue[]=['violet','blue','cyan','rose','blue','cyan'];
  c.repeat(15.4,(start,i,p) => {
    for (let j=0;j<12;j++) {
      const dir=j%2?1:-1, pair=j>>1;
      const q=point(192+dir*[60,129,176,46,116,162][pair]+c.spread(12),
        [157,185,235,92,284,292][pair]+c.spread(15));
      const birth=start+.12+.21*(5-pair);
      const begin=start+2.19+.39*pair;
      layer(c,(t,draw) => {
        if (t<birth || t>start+16) return;
        const f=ease((t-birth)/1.75);
        draw('seal',mix(p,q,f),arms[pair],33,(.48+.4*alpha((t-begin+.4)/.8))*clamp((start+16-t)/1.1));
      });
      c.repeat(.086,(t,k) => {
        const a=pi/2+dir*(1.13-2.12*Math.cos(k*.076+pair*.43));
        c.shoot(t,q,a,(80+5*(pair%3))*u,arms[pair],'arrow',3);
      },begin,start+12.6+.17*pair);
    }
    c.repeat(1.54,(t,j,b) => {
      c.ring(t,b,16,towards(b,c.target(t)),119*u,j%2?'rose':'red','butterfly',3.6);
    },start+.21,start+13.2);
  },0);
}

// 弹团先行，沿弹团走过的直线留下光源。预告与实线共享原点、法线和消失时刻。
function cluster(c: Script,t: number,p: XY,a: number,h: Hue,speed: number) {
  c.shoot(t,p,a,speed,h,'ring',10);
  for(let j=0;j<74;j++) {
    const lag=c.random()*.52;
    c.shoot(t+lag,p,a+c.spread(.31),speed*(.44+c.random()*.48),h,'orb',4.3);
  }
  flash(c,t,p,h,77);
}

function lasers(c: Script) {
  const step=3.8;
  c.motion(t => point(192-111*ease((t-1.2)/1.35)*Math.cos(pi*Math.floor(Math.max(0,t-1.2)/step))
    *(t<5 ? 1 : 2*ease(((t-1.2)%step)/1.35)-1),61));
  c.repeat(step,(t,j,p) => {
    const hue=j%2?'red':'blue';
    const a=towards(p,c.target(t));
    cluster(c,t,p,a,hue,235*u);
    for (let k=0;k<12;k++) {
      const source=polar(p,a,(15+24*k)*u);
      const angle=a+(k%2===0?1:-1)*pi/2+c.spread(.35);
      const on=t+.88+k*.101;
      c.effects.push((s,paint) => c.beam(s,on,on+4.62,source,angle,534*u,hue,3.9,paint,.79));
    }
  },.51);
}

function charming(c: Script) {
  c.motion(t => point(169-52*Math.sin(2*t)+23*Math.sin(4.17*t),53+12*Math.sin(1.6*t)));
  // 各圈共用移动中的发射点。两组鳞弹的旋向相反，向下留下交叉的菱形空隙。
  c.repeat(0.078,(t,j,p) => {
    for(const dir of [-1,1])
      c.ring(t,p,10,pi/2+dir*(.18+0.32*t),176*u,'cyan','arrow',3);
  },.36);
  for (let t=1.43,j=0;t<c.clear;t+=Math.max(1.83,3.03-.112*j++)) {
    const p=c.boss(t);
    for(const dir of [-1,1])
      c.ring(t,polar(p,.1*j+dir*pi/2,30*u),12,.1*j+dir*.19,65*u,'red','ring',9);
  }
}

// 四重蝶环和弹团同时离开发射点。下次现身的位置取自上一轮纸鹤的引导。
function illusion(c: Script) {
  const jumps: [number,XY][]=[[0,point(192,103)]];
  for(let t=.57,i=0;t<c.clear;t+=Math.max(2.43,3.4-.07*i++)) {
    const p=jumps[jumps.length-1][1], q=c.target(t), a=towards(p,q);
    cluster(c,t,p,a,'blue',390*u);
    for(let j=0;j<4;j++) c.ring(t+.08,p,32,a,(75+17*j)*u,'cyan','butterfly',3.6);
    const next=point(Math.max(48,Math.min(336,q.x/u)),Math.max(74,Math.min(336,q.y/u-144)));
    flash(c,t+1.77,p,'violet',108,.7);
    flash(c,t+2.33,next,'violet',85,.66);
    jumps.push([t+2.18,next]);
  }
  c.motion(t => jumps.findLast(([s])=>s<=t)![1]);
}

const wheelCycle=16.72;
export function wheel(t: number) {
  const s=t%wheelCycle;
  return s<7.1 ? .828-.373*s : 1.05*(s-7.1);
}
function buddhist(c: Script) {
  c.motion(() => middle);
  c.effects.push((t,paint) => {
    const s=t%wheelCycle, red=s>=7.1;
    const hue=red?'red':'blue', sign=red?1:-1;
    const age=s-(red?7.1:0), elbow=135*u;
    for(let j=0;j<4;j++) {
      const a=wheel(t)+j*pi/2, q=polar(middle,a,elbow);
      const beam=(p: XY,d: number,length: number,start: number) => {
        if(age<start-.64 || !length) return;
        const k=clamp((age-start)*6);
        paint(k?'beam':'guide',hue,k?(red?6.5:8)*k:1,p.x,p.y,d,0,length,1);
      };
      beam(middle,a,elbow,0);
      beam(q,a+sign*pi/2,red?345:elbow,!red && t<wheelCycle ? 3.54 : 0);
    }
  });
  c.repeat(wheelCycle,start => {
    c.repeat(.38,(t,k,p) => c.ring(t,p,6,1.28-.19*k,112*u,'blue','orb',4.3),start+.55,start+6.76);
    c.repeat(.75,(t,k,p) => {
      const a=towards(p,c.target(t));
      for(let j=0;j<3;j++) c.ring(t+.083*j,p,4,a,134*u,'red','orb',6);
    },start+7.36,start+16.3);
    flash(c,start+6.83,middle,'rose',124,.87);
  },0);
}

function contact(c: Script) {
  const period=7.1;
  c.motion(t => {
    const s=t%period, dir=Math.floor(t/period)%2?-1:1;
    return point(192+dir*95*(ease((s-2.32)/1.6)-ease((s-4.41)/1.69)),134);
  });
  c.repeat(period,(t,i,p) => {
    const dir=i%2?-1:1,h=i%2?'red':'blue';
    const aimed=towards(p,c.target(t));
    for(let j=0;j<3;j++) c.ring(t,p,16,aimed+j*tau/48,(112+24*j)*u,h,'butterfly',3.6);
    flash(c,t,p,'rose',90,.91);
    const cloud=Array.from({length:251},()=>({a:c.random()*tau,r:(140+c.random()*200)*u}));
    c.effects.push((s,paint) => {
      const age=s-t;
      if(age<0 || age>9.3) return;
      const inward=ease((age-4.1)/1.95);
      const angle=dir*2.15*inward;
      const f=(1-(1-clamp(age/1.9))**2)*(1-.5*inward)+Math.max(0,age-6.05)*.6;
      const turn=clamp((age-4.1)/1.95), derivative=6*turn*(1-turn)/1.95;
      const radial=age<1.9 ? 2*(1-age/1.9)/1.9 : age>=6.05 ? .6 : -.5*derivative;
      const tangent=f*dir*2.15*derivative, speed=Math.hypot(radial,tangent);
      const heading=angle+(speed ? Math.atan2(tangent,radial) : 0);
      for(const {a,r} of cloud) {
        const b=polar(p,a+angle,r*f);
        if(b.x < -8 || b.x>440 || b.y< -8 || b.y>512) continue;
        paint('grain',h,2.8,b.x,b.y,a+heading,r*speed,0,.89);
      }
    });
  },.42);
}

function chen(c: Script) {
  const corners=[point(1,232),point(382,355),point(0,359),point(384,230)];
  const step=2.31;
  c.motion(()=>point(192,81));
  c.repeat(1.4,(t,k,p) => {
    c.ring(t,p,24,towards(p,c.target(t)),70*u,'silver','grain',2.8);
    if(t>5.9) c.ring(t+.52,p,24,towards(p,c.target(t+.52)),112*u,'silver','grain',2.8);
  },.5);
  c.repeat(step,(t,i,p) => {
    const from=i?corners[(i-1)%4]:p, to=corners[i%4];
    const h=i%4<2?'red':'blue';
    const arrival=t+2;
    layer(c,(s,draw) => {
      if(s<t || s>=t+step) return;
      const f=clamp((s-t-.64)/1.4);
      draw('seal',to,h,33,.72);
      draw('cat',mix(from,to,f),h,17,1,mix(from,to,Math.max(0,f-.38)));
    });
    for(let j=0;j<2;j++) c.ring(arrival+.33*j,to,28,.07*i,80*u,h,'butterfly',3.65);
    flash(c,arrival,to,h,91,.71);
  },.32);
}

// 耐久节选。坐标取实机向右下起步的分支，先在中央合拢，再带着纸鹤横移。
export function cage(t: number) {
  return point(192+96*ease((t-12.27)/4.6)-185*ease((t-17.5)/5.3)+83*ease((t-23.3)/4.4),
    224+114*ease((t-12.27)/4.6)-184*ease((t-23.5)/4.2));
}
function contract(c: Script) {
  c.motion(cage);
  c.effects.push((t,paint) => {
    const center=cage(t), radius=u*(123-1.42*t+141*(1-ease((t-.39)/1.42)));
    if(t<.42) return;
    for(let i=0;i<6;i++) for(const dir of [-1,1]) {
      const a=i*pi/3+.4-.28*t+dir*(.25+.21*Math.sin(1.96*t));
      const p=polar(center,a,radius);
      for(const shift of [-.055,.055]) paint('beam',dir>0?'red':'gold',5,p.x,p.y,a+shift,0,392,1);
    }
  });
  // 边缘流入的蓝弹与光束各自独立，弧间的缺口会换位。
  c.repeat(.55,(t,i) => {
    for(let j=0;j<4;j++) {
      const a=pi/2*j+.46*Math.sin(.31*i+j);
      const p=polar(middle,a,340);
      c.shoot(t,p,a+pi+.29*Math.sin(i*.72+j*2.27),72*u,'blue','orb',4.3);
    }
  },1.86);
}

function descent(c: Script) {
  c.motion(t => point(192-88*Math.sin(t*.76)*ease(t/3),116+26*Math.sin(t*.81)));
  // 发射方位一边转动一边出弹，每一颗离开时已确定飞行方向。
  c.repeat(.178,(t,j,p) => {
    const k=j%17;
    if(k<15) c.ring(t,p,16,.008*k+.24*Math.floor(j/17),86*u,'silver','grain',2.8);
    if(t>9.6 && k<8) c.ring(t,p,20,-.044*k,92*u,'violet','butterfly',3.4);
  },.5);
  // 30 秒图解将后段依次叠加的四类弹提前，首轮观测窗口不变速。
  c.repeat(2.35,(t,i,p) => {
    for(let j=0;j<12;j++) for(const d of [-.069,.069])
      c.shoot(t,p,.32*i+j*tau/12+d,93*u,'red','ring',9);
  },12.35);
  c.repeat(.15,(t,i,p) => c.ring(t,p,6,.16*i,129*u,'blue','arrow',3),c.singlePass?23.48:16.6);
  c.repeat(.23,(t,i,p) => c.ring(t,p,7,-.21*i,104*u,'gold','orb',5),c.singlePass?36.2:20.22);
  c.repeat(.2,(t,i,p) => c.ring(t,p,8,.24*i,112*u,'cyan','orb',5),c.singlePass?45.1:23.59);
}

function guardians(c: Script) {
  c.motion(t => point(192+43*Math.sin(t*.98),101));
  c.repeat(6.2,(start,i) => {
    for(const dir of [1,-1]) for(let j=0;j<4;j++) {
      const t=start+j*.83+(dir<0 ? .39 : 0);
      const p=c.boss(t), h=dir<0?'green':'gold', angle=dir<0?pi:0;
      const side=point(dir>0?332:51,101), turn=t+1.04;
      const a=towards(side,c.target(turn));
      c.shoot(t,p,angle,Math.abs(side.x-p.x)/1.04,h,'ring',9,1.04);
      c.shoot(turn,side,a,181*u,h,'ring',9,2.7);
      const at=(s: number) => s<turn?mix(p,side,clamp((s-t)/1.04)):polar(side,a,(s-turn)*181*u);
      layer(c,(s,draw) => {
        if(s>t && s<turn+2.4) draw('trail',at(s),h,32,.81,at(Math.max(t,s-.36)));
      });
      c.repeat(.062,(s,k) => {
        const b=at(s);
        c.shoot(s,b,c.random()*tau,57+c.random()*62,h,'orb',3.8);
        if(s<turn) {
          const q=mix(b,side,.34);
          q.y+=9*Math.sin(1.61*k+j);
          c.shoot(s,b,towards(b,q),Math.hypot(q.x-b.x,q.y-b.y)/(turn-s),h,'orb',3.8,turn-s);
          c.shoot(turn,q,a+.052*Math.sin(2.39*k),145*u,h,'orb',3.8);
        }
      },t,turn+1.4);
    }
  },.27);
}

// 每 0.5 秒一处转折，插值保留第一圈下沿、中心小回环和第二次穿顶的先后次序。
function possession(c: Script) {
  const loop=[[192,390],[274,380],[330,262],[322,124],[236,72],[134,114],[108,214],
    [144,266],[196,239],[178,172],[248,216],[268,282],[244,368],[108,354],
    [30,262],[64,132],[142,79],[256,100],[346,174],[306,316]].map(([x,y])=>point(x,y));
  c.motion(t => {
    const s=Math.max(0,t)*2, j=Math.floor(s), f=s-j;
    const p=(i: number)=>loop[(j+i+loop.length)%loop.length];
    const a=p(-1),b=p(0),d=p(1),e=p(2);
    const smooth=(a: number,b: number,d: number,e: number) =>
      b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)));
    return {x:smooth(a.x,b.x,d.x,e.x), y:smooth(a.y,b.y,d.y,e.y)};
  });
  c.repeat(.081,(t,j,p) => {
    const a=towards(p,c.boss(t+.05));
    for(let k=0;k<4;k++) {
      c.shoot(t,p,a+2.55+.205*k,145+18*k,'red','arrow',2.95,1.85);
      c.shoot(t,p,a+3.77+.2*k,98+12*k,'blue','arrow',2.95,1.85);
    }
    if(t>11.91 && j%3===0) c.ring(t,p,5,.36*j,97*u,'rose','orb',4.1);
  },.66);
}

const patterns=[thoughts,generals,lasers,charming,illusion,buddhist,contact,chen,contract,descent,guardians,possession];
export function shikigami(c: Script) {
  patterns[Number(c.id.slice(5))-119](c);
}
