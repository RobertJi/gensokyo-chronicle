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

// 母玉炸开后的菱形格：先朝四方分裂两次，十六处同时开出八瓣鳞弹。紫的「夢と現の呪」也用这一套。
export function lattice(c: Script,t: number,core: XY,a: number) {
  flash(c,t,core,'orange',150,.6);
  for (let j=0;j<4;j++) {
    const b=a+j*pi/2, seed=polar(core,b,73*u);
    c.shoot(t,core,b,304*u,'green','orb',7,.24);
    for (let k=0;k<4;k++) {
      const d=b+k*pi/2, bud=polar(seed,d,36.5*u);
      c.shoot(t+.24,seed,d,152*u,'green','orb',6,.24);
      flash(c,t+.42,bud,'green',26);
      for (let l=0;l<8;l++) {
        const angle=a+l*tau/8, start=t+.48, hue=(l+k)%2 ? 'green' : 'gold';
        c.effects.push((now,paint)=>{
          const w=now-start;
          if(w<0||w>6)return;
          const far=(w<1.1 ? 28*w+36*w*w : 74.4+107*(w-1.1))*u, p=polar(bud,angle,far+4);
          if(p.x<-12||p.x>444||p.y<-12||p.y>516)return;
          paint('arrow',hue,3.25,p.x,p.y,angle,(w<1.1 ? 28+72*w : 107)*u,0,1,w);
        });
      }
    }
  }
}

// 先锁定发射瞬间的目标。母玉停在半途，向四方分裂两次，十六处菱形格点同时开出鳞弹，先慢后快。
// 出手一次比一次密，后面几轮的弹花叠在一起。
function thoughts(c: Script) {
  const bursts=[.8,3.3,5.45,7.3,8.85,10.15,11.35];
  while(bursts[bursts.length-1]<c.clear) bursts.push(bursts[bursts.length-1]+1.2);
  const xs=[192,92,200,84,188,256,184,250,136];
  const spot=(i: number) => point(xs[i<xs.length ? i : 1+(i-1)%8],88);
  c.motion(t => {
    const i=bursts.findIndex(b=>t<b+.3), j=i<0 ? bursts.length : i;
    return j ? mix(spot(j-1),spot(j),ease((t-bursts[j-1]-.3)/.6)) : spot(0);
  });
  bursts.forEach(t => {
    const from=c.boss(t-.46), q=c.target(t-.46), a=towards(from,q), core=polar(from,a,171*u);
    c.shoot(t-.46,from,a,372*u,'violet','ring',11,.46);
    lattice(c,t,core,a);
  });
}

// 十二神将之宴。十二个法阵一左一右从蓝身边飞出，一路撒下鳞弹。鳞弹不追人，只是笔直往下落。
// 到位以后，最外四个甩出青色弧臂，红光四个向上下左右开火，蓝光四个朝斜向开火。
function generals(c: Script) {
  type Kind='cyan'|'violet'|'blue';
  const posts: [number,number,number,Kind][]=[
    [.09,27,384,'cyan'],[.3,378,335,'cyan'],[.8,-4,256,'cyan'],[1.1,388,200,'cyan'],
    [1.95,46,225,'blue'],[2.35,337,225,'blue'],[2.2,131,159,'violet'],[2.5,252,159,'violet'],
    [2.75,58,350,'violet'],[3.1,366,350,'violet'],[3.45,152,95,'blue'],[3.75,268,95,'blue'],
  ];
  const cycle=15.7, home=point(192,107);
  c.motion(t => {
    const s=t%cycle, stops: [number,number][]=[[0,192],[5.2,226],[6.9,262],[8.9,300],[9.8,246],[11.6,318],[12.7,262],[14.5,190]];
    let x=192;
    for(let i=1;i<stops.length;i++) x+=(stops[i][1]-stops[i-1][1])*ease((s-stops[i][0]+.7)/.7);
    return point(x,107);
  });
  c.repeat(cycle,start => {
    posts.forEach(([delay,x,y,kind],n) => {
      const t0=start+delay, rest=point(x,y), left=x<192;
      const at=(s: number) => mix(home,rest,1-Math.exp(-1.9*Math.max(0,s-t0)));
      const trail: Hue=n<4 ? 'red' : kind==='violet' ? 'violet' : 'blue';
      const glow: Hue=kind==='violet' ? 'rose' : kind;
      const open=t0+(n===6||n===7 ? 1.4 : 2.3), close=start+13;
      layer(c,(t,draw) => {
        if(t<t0 || t>close+.7) return;
        draw('seal',at(t),t<open?'silver':glow,31,(t<open?.55:.88)*clamp((t-t0)*4)*clamp((close+.7-t)/.7));
      });
      c.repeat(.115,s => c.shoot(s,at(s),pi/2,62*u,trail,'arrow',3,8),t0+.02,t0+2.1);
      if(kind==='cyan') c.repeat(.062,(s,k) => {
        const a=pi/2+(left?-1:1)*2*(s-open);
        c.shoot(s,polar(rest,a,8),a,72*u,'cyan','arrow',3,7);
      },open,close);
      else c.repeat(kind==='violet' ? .15 : .3,s => {
        for(let j=0;j<4;j++) c.shoot(s,rest,j*pi/2+(kind==='blue'?pi/4:0),(kind==='violet'?112:82)*u,trail,'arrow',3,6);
      },open,close);
    });
    // 蓝蓄力后朝纸鹤推出两排错开的蓝色小玉。
    for(const v of [7.15,9,10.55,12.35]) {
      const t=start+v, p=c.boss(t), aim=towards(p,c.target(t));
      flash(c,t-.55,p,'violet',92,.6);
      for(let row=0;row<3;row++) for(let j=0;j<17;j++) {
        const a=aim+(j-8+row%2*.5)*.155;
        c.shoot(t+row*.14,p,a,112*u,'blue','orb',4.2,6);
      }
    }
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

// 两侧各九条辐线。米粒先加速飞出，停一下，再各自折向下方：低处的几乎垂直落下，
// 高处的折得更斜，左右两边在下方交叉成菱形。紫的「直と曲の夢郷」用同一套米弹。
export function bent(c: Script) {
  for(let t=-.4;t<c.clear;t+=.17) for(const side of [0,1]) for(let j=0;j<9;j++) {
    const lift=(38-11*j)*pi/180, a=side ? pi-lift : lift;
    const down=(100*pi/180-.6*lift), b=side ? pi-down : down;
    const p=c.boss(Math.max(0,t)), stop=polar(p,a,(70*1.15+80*1.15**2)*u);
    c.effects.push((now,paint) => {
      const w=now-t;
      if(w<0||w>6.5) return;
      const v=w-1.32, turning=w>=1.15;
      const q=turning ? polar(stop,b,v<0 ? 0 : 125*u*(v<.3 ? v*v/.6 : v-.15)) : polar(p,a,(70*w+80*w*w)*u);
      if(q.x<-10||q.x>442||q.y<-10||q.y>514) return;
      const swing=clamp((w-1.02)/.26), face=a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*swing;
      paint('grain','cyan',3,q.x,q.y,face,(turning ? 125*clamp(v/.3) : 70+160*w)*u,0,1.1,w);
    });
  }
}

function charming(c: Script) {
  // 蓝在屏幕上半左右飘。每秒一个落点，五秒以后按十秒一轮。
  const xs=[180,146,141,205,172,130,86,120,168,180,130,86,116,163,109];
  c.motion(t => {
    const at=(i: number) => xs[i<15 ? i : 5+(i-5)%10];
    const i=Math.floor(t), a=at(i), b=at(i+1);
    return point(a+(b-a)*ease(t-i),53+9*Math.sin(1.3*t));
  });
  bent(c);
  // 红色大玉先张成一小圈停住，一秒半后才加速散开。每轮两圈，方位差一点，散开后成对。
  for (let t=2.05,j=0;t<c.clear;t+=1.45,j++) {
    const p=c.boss(t);
    for(const dir of [-1,1]) for(let i=0;i<10;i++) {
      const a=i*tau/10+.37*j+dir*(.08+.055*(j*3%4));
      c.effects.push((now,paint) => {
        const w=now-t;
        if(w<0||w>7) return;
        const v=w-1.4, f=(45*(1-Math.exp(-4*w))+(v<0 ? 0 : v<.6 ? 75*v*v : 90*(v-.3)))*u;
        const q=polar(p,a,f);
        if(q.x<-30||q.x>462||q.y<-30||q.y>534) return;
        paint('ring','red',11,q.x,q.y,a,(v<0 ? 180*Math.exp(-4*w) : 90*clamp(v/.6))*u,0,1,w);
      });
    }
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
    // 蓝轮期间，小玉从中心朝任意方向乱撒。
    c.repeat(.056,(t,k,p) => c.shoot(t,p,c.random()*tau,100*u,'blue','orb',4.3),start+.5,start+6.4);
    // 红轮期间，五列红玉从光球边缘飞出，旋转速度和光轮一致。
    c.repeat(.163,(t,k,p) => {
      for(let j=0;j<5;j++) {
        const a=wheel(t)+.37+j*tau/5;
        c.shoot(t,polar(p,a,50*u),a,216*u,'red','orb',6);
      }
    },start+8,start+16.3);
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
    if(t>12) for(const [x,y,a] of [[128,-6,pi/2],[256,454,-pi/2],[-6,320,0],[390,128,pi]] as const)
      c.shoot(t+.2,point(x,y),a,72*u,'blue','orb',4.3);
  },1.86);
}

// 单臂旋转的弹流。每一下朝同一方向并排放出几颗，速度各差一点，飞远以后拉成一小列。
export function arm(c: Script,start: number,period: number,phase: number,turn: number,speeds: number[],h: Hue,
  shape: 'butterfly'|'orb'|'arrow',r: number,wide=0) {
  c.repeat(period,(t,i,p) => {
    for(const v of speeds) c.shoot(t,p,phase+turn*(t-start)+c.spread(wide),v*u,h,shape,r,7);
  },start);
}

function descent(c: Script) {
  c.motion(t => point(192-88*Math.sin(t*.76)*ease(t/3),116+26*Math.sin(t*.81)));
  // 米粒十六列，停一停再换方位。
  c.repeat(.178,(t,j,p) => {
    const k=j%17;
    if(k<15) c.ring(t,p,16,.008*k+.24*Math.floor(j/17),86*u,'silver','grain',2.8);
  },.5);
  // 后加入的几层都只有一条臂。30 秒图解把红玉以后的几层提前，完整版按实机时间加入。
  arm(c,9.5,.073,pi/3,-2.75,[112,125,138],'violet','butterfly',3.4);
  c.repeat(2.4,(t,i,p) => {
    for(let j=0;j<12;j++) for(const d of [-.11,.11])
      c.shoot(t,p,.32*i+j*tau/12+d,79*u,'red','ring',9);
  },c.singlePass?19.6:13.4);
  arm(c,c.singlePass?36.3:17.4,.045,pi/2,2.2,[64,82,100,118],'blue','arrow',3,.62);
  arm(c,c.singlePass?42.3:20.4,.085,0,-2.4,[86,102,118],'gold','orb',8,.12);
  arm(c,c.singlePass?49.5:23.4,.085,pi,2.6,[86,102,118],'cyan','orb',8,.12);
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
      c.shoot(t,p,a+3.77+.2*k,98+12*k,'blue','arrow',2.95,4.5);
    }
    for(let k=0;k<6;k++) c.shoot(t,p,a+2.42+.19*k,88+9*k,'red','arrow',2.95,5);
    if(t>11.91 && j%3===0) c.ring(t,p,5,.36*j,97*u,'rose','orb',4.1);
  },.66);
}

const patterns=[thoughts,generals,lasers,charming,illusion,buddhist,contact,chen,contract,descent,guardians,possession];
export function shikigami(c: Script) {
  patterns[Number(c.id.slice(5))-119](c);
}
