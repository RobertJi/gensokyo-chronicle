import { type Script, type XY, type Hue, clamp, ease, pi, tau, polar, towards } from '../th06/chart.ts';
import { arm, bent, lattice, layer, flash } from './shikigami.ts';

// PH 单画幅，所有速度和尺寸由 384 × 448 的场地换算。计时零点见 windows.json。
const u=9/8;
const point=(x:number,y:number) => ({x:x*u,y:y*u});
const middle=point(192,224);
const between=(p:XY,q:XY,f:number) => ({x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f});
const arc=(i:number,n:number)=>tau*i/n;

// 两枚母玉岔开九十度飞出，同时炸开。一枚铺成菱形格的鳞花，另一枚先向四面喷出米弹，
// 米弹停在半径六十左右，再整团调头射向当时的纸鹤。左右两边每轮对调，间隔越来越短。
function dream(c: Script) {
  const bursts=[.93,3.2,5.15,7.12,9.05,10.68,12.3];
  while(bursts[bursts.length-1]<c.clear) bursts.push(bursts[bursts.length-1]+1.6);
  const xs=[192,312,222,316,250,150,205,120,142,250], lean=[0,.43,-.44,.25,0,-.3,.12,.38,-.2,.05];
  const spot=(i:number)=>point(xs[i%10],i%3?92:102);
  c.motion(t=>{
    const i=bursts.findIndex(b=>t<b+1.25), j=i<0?bursts.length:i;
    return j ? between(spot(j-1),spot(j),ease((t-bursts[j-1]-.6)/.65)) : spot(0);
  });
  bursts.forEach((t,i)=>{
    const p=c.boss(t-.45), axis=pi/2+lean[i%10];
    for(const dir of [-1,1]) {
      const angle=axis+dir*pi/4, core=polar(p,angle,168*u);
      c.shoot(t-.45,p,angle,373*u,'violet','ring',10,.45);
      if(dir===(i%2?-1:1)) { lattice(c,t,core,angle); continue; }
      flash(c,t,core,'orange',150,.6);
      const aim=towards(core,c.target(t+.5));
      for(let k=0;k<58;k++) {
        const start=t+.12+.5*c.random(), a=c.random()*tau, reach=(26+44*c.random())*u;
        const from=polar(core,a,reach), b=aim+c.spread(.16), speed=(82+58*c.random())*u;
        c.effects.push((s,paint)=>{
          const w=s-start;
          if(w<0||w>7)return;
          const v=w-.5, out=1-(1-clamp(w/.5))**2;
          const q=v<0 ? polar(core,a,reach*out) : polar(from,b,speed*(v<.5 ? v*v : v-.25));
          if(q.x<-10||q.x>442||q.y<-10||q.y>514)return;
          paint('grain','cyan',2.85,q.x,q.y,a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clamp((w-.4)/.35),v<0?4*reach*(1-w/.5):speed*clamp(v*2),0,1,w);
        });
      }
    }
  });
}

// 三枚大玉成扇面掠过，停住的阵眼不随敌机横移。新阵眼接替旧阵眼发出螺旋。
function balance(c: Script) {
  c.motion(t=>point(192+49*Math.sin(1.21*t),94));
  const anchors=[[192,253],[74,194],[5,268],[150,405],[358,241],[254,143],[322,368],[48,334]];
  c.repeat(5/3,(t,j,p)=>{
    const base=towards(p,c.target(t));
    for(let i=-1;i<=1;i++) c.shoot(t,p,base+i*1.12,201*u,'violet','ring',10);
    c.fan(t,p,9,base+pi,.27,162*u,'blue','orb',5.4);
    flash(c,t,p,'violet',65);
    const [x,y]=anchors[j%anchors.length], q=point(x,y);
    layer(c,(s,draw)=>{
      if(s>=t && s<t+7.3)draw('seal',between(p,q,ease((s-t)/1.28)),'blue',34,.75*clamp(t+7.3-s));
    });
    c.repeat(.075,(s,i)=>{
      c.shoot(s,q,1.37+.189*i+j*1.04,65*u,'blue','orb',3.6);
    },t+1.61,t+6.58);
  },.48);
}

// 一对瞄准弹团。在弹团留下的轨迹上交错设置两色发射点，先画预告，再点亮光束。
function mesh(c: Script) {
  c.motion(t=>point(192+80*Math.sin((t-1)*pi/6)*ease((t-1)/1.45),62+16*Math.cos(.68*t)));
  c.repeat(5,(start,j,p)=>{
    const aim=towards(p,c.target(start));
    for(const dir of [-1,1]) {
      const h=dir>0?'red':'blue', t=start+(dir>0 ? .38 : 0);
      const a=aim+dir*(j===0 ? .22 : .73);
      c.shoot(t,p,a,201*u,h,'ring',10);
      flash(c,t,p,h,82);
      for(let k=0;k<116;k++) {
        c.shoot(t+.86*c.random(),p,a+c.spread(.45),u*(57+104*c.random()),h,'orb',4.15);
      }
      for(let k=0;k<(j?10:5);k++){
        const b=polar(p,a,(14+23*k)*u);
        const on=t+1.05+k*.127, tilt=j===0 ? aim+pi/2+c.spread(.38) : a-dir*pi/2+c.spread(.46);
        c.effects.push((s,paint)=>c.beam(s,on,on+4.18,b,tilt,650,h,3.9,paint,.92));
      }
    }
  },.55);
}

// 青色米弹折向下方。红色大玉一口气冲出去再减速，两圈几乎重叠，越往后错得越开。
function straightCurve(c: Script) {
  c.motion(t=>point(175+25*Math.sin(tau*(t-2.2)/3),50+5*Math.sin(1.7*t)));
  bent(c);
  const starts=[1.55,3.15,4.75,6.25,7.7,8.95,10.2,11.5];
  while(starts[starts.length-1]<c.clear) starts.push(starts[starts.length-1]+1.25);
  starts.forEach((t,j)=>{
    const p=c.boss(t), aim=towards(p,c.target(t));
    for(const dir of [-1,1]) for(let i=0;i<15;i++) {
      const a=aim+pi/15+i*tau/15+dir*Math.min(.12,.02+.02*j);
      c.effects.push((s,paint)=>{
        const w=s-t;
        if(w<0||w>6)return;
        const e=Math.exp(-4.5*w), q=polar(p,a,(82*w+100*(1-e))*u);
        if(q.x<-30||q.x>462||q.y<-30||q.y>534)return;
        paint('ring','red',11,q.x,q.y,a,(82+450*e)*u,0,1,w);
      });
    }
    // 第二轮起，两道紫光从身侧斜劈下来，把纸鹤夹在中间。
    if(j) for(const side of [-1,1]) {
      const a=aim+side*(j%2 ? .72 : .3);
      c.effects.push((s,paint)=>c.beam(s,t+.55,t+1.5,p,a,634,'violet',2.6,paint,.87));
    }
  });
}

// 三个弹团相隔 120°，其中一束瞄准纸鹤。六束细光与四层蝶环的中心重合。
function hidden(c: Script) {
  const jumps:[number,XY][]=[[0,point(192,104)]];
  c.repeat(3.86,(t,i)=>{
    const p=jumps[i][1],q=c.target(t), a=towards(p,q);
    flash(c,t,p,'rose',90);
    for(let j=0;j<3;j++) {
      const b=a+arc(j,3);
      c.shoot(t,p,b,299*u,'red','ring',10);
      for(let k=0;k<52;k++) c.shoot(t+c.random()*.32,p,b+c.spread(.31),(102+145*c.random())*u,'rose','orb',4.2);
    }
    for(let k=0;k<4;k++) c.ring(t+.11,p,28,a,(87+17*k)*u,'violet','butterfly',3.5);
    for(let j=0;j<6;j++) c.effects.push((s,paint)=>c.beam(s,t+.67,t+2.34,p,a+arc(j,6),608,'rose',2.7,paint,.74));
    const next=point(Math.max(36,Math.min(348,q.x/u)),Math.max(81,Math.min(354,q.y/u-95)));
    flash(c,t+2.42,p,'violet',86,.65);
    flash(c,t+2.89,next,'violet',86,.74);
    jumps.push([t+2.87,next]);
  },.6);
  c.motion(t=>jumps.findLast(([s])=>s<=t)![1]);
}

const templePeriod=16.9;
export const templeRed=(t:number)=>t%templePeriod>=7;
export function templeAngle(t:number) {
  const s=t%templePeriod;
  return s<7 ? .735-.368*s : 1.035*(s-7);
}

function temple(c:Script) {
  c.motion(()=>middle);
  c.effects.push((t,paint)=>{
    const red=templeRed(t), h=red?'red':'blue';
    const a=templeAngle(t), radius=137*u;
    for(let j=0;j<4;j++) {
      const d=a+j*pi/2, end=polar(middle,d,radius);
      paint('beam',h,red?4.3:7,middle.x,middle.y,d,0,radius,1);
      if (t>=2.71) paint(t<3.5?'guide':'beam',h,red?4.3:7,end.x,end.y,d+(red?1:-1)*pi/2,0,red?325:radius,1);
    }
  });
  c.repeat(templePeriod,start=>{
    // 蓝蝶单颗单颗朝任意方向飞出，停在半路，再慢慢往回飘，越积越多。
    c.repeat(.062,t=>{
      const a=c.random()*tau, reach=(95+165*c.random())*u;
      c.effects.push((s,paint)=>{
        const w=s-t;
        if(w<0||w>6||s>start+7.3) return;
        const back=Math.max(0,w-1.3), e=Math.exp(-2*w), f=reach*(1-e)-(back<3 ? 5*back*back : 45+30*(back-3))*u;
        const q=polar(middle,a,f);
        if(f<20||q.x<-18||q.x>450||q.y<-18||q.y>522) return;
        const rate=2*reach*e-(back<3 ? 10*back : 30)*u;
        paint('butterfly','blue',3.4,q.x,q.y,a+(rate<0?pi:0),Math.abs(rate),0,clamp((start+7.3-s)*3),w);
      });
    },start+.8,start+6.5);
    // 红蝶从光球边缘五路飞出，每一路两颗、三颗交替并排，跟着光轮一起转。
    c.repeat(.163,(t,i)=>{
      const n=i%2 ? 3 : 2;
      for(let j=0;j<5;j++) for(let k=0;k<n;k++) {
        const a=templeAngle(t)+.42+arc(j,5)+(k-(n-1)/2)*.14;
        c.shoot(t,polar(middle,a,55*u),a,216*u,'red','butterfly',3.5);
      }
    },start+8,start+16.5);
    flash(c,start+7,middle,'red',145,1.2);
  },0);
}

// 两种颜色向相反方向绕行。蓝红蝶弹和青粉刀弹共享展开、悬停、回旋和脱离四个阶段。
function death(c:Script) {
  c.motion(t=>point(192-56*Math.sin(1.12*t)*ease((t-2.6)/1.44),124+22*Math.sin(t*.84)));
  c.repeat(6.46,(t,i,p)=>{
    const knife=!!(i%2);
    flash(c,t,p,knife?'cyan':'violet',95,.74);
    const petals=Array.from({length:knife?460:170},(_,j)=>({
      a:c.random()*tau, dir:j%2?1:-1, r:u*(135+c.random()*173),
      pull:Math.floor(j/2)%4 ? .69 : .12
    }));
    c.effects.push((s,paint)=>{
      const dt=s-t;
      if(dt<0 || dt>9.3) return;
      // 部分外圈只在边缘回旋，内圈收拢时仍可看到外围的蝶弹。
      const f=clamp((dt-3.6)/2.95), turn=ease(f), turnRate=6*f*(1-f)/2.95;
      const expand=1-(1-clamp(dt/1.8))**2, release=Math.max(0,dt-6.53)*1.12;
      const radial=(dt<1.8?2*(1-dt/1.8)/1.8:0)+(dt>=6.53?1.12:0);
      for(const {a,dir,r,pull} of petals) {
        const scale=expand-pull*turn+release;
        // 用极坐标导数决定刀尖朝向，悬停时保持展开方向。
        const tangent=scale*2.28*turnRate, speed=radial-pull*turnRate;
        const rate=Math.hypot(speed,tangent), heading=rate?Math.atan2(tangent,speed):0;
        const angle=a+dir*turn*2.28;
        const b=polar(p,angle,r*scale);
        if(b.x<-15 || b.x>447 || b.y<-15 || b.y>519)continue;
        const h=knife?(dir>0?'cyan':'rose'):(dir>0?'red':'blue');
        paint(knife?'dart':'butterfly',h,knife?3.6:3.45,b.x,b.y,angle+dir*heading,r*rate,0,1);
      }
    });
  },.47);
}

function familiar(c:Script) {
  const targets=[[9,210],[178,413],[240,22],[376,189],[177,418],[145,23]].map(([x,y])=>point(x,y));
  c.motion(t=>point(186+41*Math.sin(t*1.42),66));
  c.repeat(1.48,(t,j,p)=>c.ring(t,p,24,towards(p,c.target(t)),99*u,'silver','grain',2.9),.32);
  c.repeat(1.21,(t,i,p)=>{
    const to=targets[i%6], from=i?targets[(i-1)%6]:p;
    const h=i%2?'red':'blue';
    layer(c,(s,draw)=>{
      const f=(s-t)/1.21;
      if(f<0 || f>=1)return;
      draw('seal',to,h,29,.73);
      draw('fox',between(from,to,clamp(1.32*f)),h,18,1,between(from,to,clamp(1.32*f-.27)));
    });
    for(let k=0;k<2;k++) c.ring(t+.96+k*.22,to,20,.42*i,84*u,h,'butterfly',3.45);
    flash(c,t+.96,to,h,94,.58);
  },.26);
}

export function humanCage(t:number) {
  return point(192-81*ease((t-12)/4)+24*ease((t-21)/3),
    224-102*ease((t-12)/4)+205*ease((t-18)/5.32));
}

function border(c:Script) {
  c.motion(humanCage);
  c.effects.push((t,paint)=>{
    if(t<.31)return;
    const p=humanCage(t), r=(124-1.08*t+137*(1-ease((t-.38)/1.51)))*u;
    for(let k=0;k<6;k++) for(const side of [-1,1]){
      const a=k*pi/3+.36*t+side*(.25+.23*Math.cos(t*1.62));
      const q=polar(p,a,r);
      for(const offset of [-.057,.057]) paint('beam',side>0?'red':'gold',4.8,q.x,q.y,a+offset,0,408,1);
    }
  });
  c.repeat(.485,(t,i)=>{
    const columns=t<12?1:t<17?2:t<24?3:4;
    for(let j=0;j<4;j++){
      const a=j*pi/2+i*.17;
      const p=polar(middle,a,322);
      for(let k=0;k<columns;k++)
        c.shoot(t+k*.184,p,a+pi+.38*Math.sin(j*5+i*.67),91*u,'blue','orb',4.1);
    }
  },2.55);
}

function life(c:Script) {
  c.motion(t=>point(192-35*Math.sin(.84*t)*ease(t/2.3),148-26*Math.sin(.78*t)));
  // 和蓝的「飯綱権現降臨」一样，米弹之外的几层各只有一条臂，绕着紫转圈甩弹。
  // 30 秒图解把后三层提前，完整版按实机时间加入。
  c.repeat(.192,(t,j,p)=>{
    const k=j%16;
    if(k<13) c.ring(t,p,16,.38*Math.floor(j/16)+.012*k,124*u,'silver','grain',2.8);
  },.25);
  arm(c,8.75,.073,pi*1.15,-2.75,[112,125,138],'violet','butterfly',3.4);
  c.repeat(2.4,(t,j,p)=>{
    for(const shift of [-.11,.11]) c.ring(t,p,12,.26*j+shift,79*u,'red','ring',9);
  },c.singlePass?16.4:13.4);
  arm(c,c.singlePass?30.6:17.4,.045,-pi/2,2.2,[64,82,100,118],'blue','arrow',3,.62);
  arm(c,c.singlePass?34.7:20.4,.085,pi,-2.4,[90,114],'gold','orb',8,.12);
  arm(c,c.singlePass?43.1:23.4,.09,-pi/2,2.75,[90,114],'cyan','orb',8,.12);
  // 最后再加几圈对准纸鹤的淡蓝小蝶。
  c.repeat(.87,(t,i,p)=>c.ring(t,p,20,towards(p,c.target(t)),103*u,'blue','butterfly',3.5),c.singlePass?46.2:25.4);
}

// 每一波都由贴着场地边沿绕行的法阵布下。法阵一路留下两份楔弹：一份缩进去停在固定半径，
// 一圈比一圈小；另一份慢慢往外飘。布完以后，所有圈同时收向中心，穿过去再从另一侧散开。
// 时间照实机。30 秒图解走完前两波，完整版走完五波，最后一波收成漩涡，定格变白。
export const barrierTimes=[0,13.6,26.9,40.4,55];
export function barrierPhase(t:number) {
  return Math.max(0,barrierTimes.findLastIndex(s=>s<=t));
}
const orbit=206, spiralEnd=67.2;
type Wedge={a:number,r:number,born:number,h:Hue,meet:number};
type Wave={seals:number,first:number,turn:number,speed:number,until:number,
  // 每枚法阵布弹的时刻、停留半径（负数表示不留内圈）、收到中心的时刻。
  drops:{at:number,r:number,meet:number}[],drift:number[]};
function arcs(zero:number,step:number,sweep:number,count:number,radii:number[],outer:number,meet:number):Pick<Wave,'drops'|'drift'|'until'> {
  const drops=[], drift:number[]=[];
  for(let j=0;j<outer;j++) for(let i=0;i<count;i++) {
    const at=zero+j*step+i*sweep/(count-1);
    drift.push(at);
    if(j<radii.length) drops.push({at,r:radii[j],meet:meet+.055*j});
  }
  return {drops,drift,until:zero+outer*step+.4};
}
function clusters(zero:number,groups:number,step:number,count:number,gap:number,radius:(s:number)=>number,meet:number,end:number,beat:number) {
  const drops=[], drift:number[]=[];
  for(let j=0;j<groups;j++) for(let i=0;i<count;i++) drops.push({at:zero+j*step+i*gap,r:radius(j*step),meet:meet+.02*(j%9)});
  for(let t=zero;t<end;t+=beat) drift.push(t);
  return {drops,drift,until:end+.3};
}
const barrierWaves:Wave[]=[
  {seals:2,first:-150,turn:89,speed:145,...arcs(.35,.95,58/89,9,[185,168,150,132,108,88,66,48],10,10.88)},
  {seals:2,first:228,turn:-56,speed:190,...arcs(13.95,1.55,58/56,17,[176,158,136,117,100,85],6,24.35)},
  {seals:2,first:207,turn:88,speed:215,...clusters(27.25,25,.32,3,.036,s=>166-13*s,37.5,36.2,.075)},
  {seals:4,first:140,turn:-114,speed:170,...clusters(41.1,24,.3,4,.03,s=>178-15.2*s,52.6,49.8,.08)},
  {seals:2,first:122,turn:-105,speed:150,...clusters(56.4,186,.045,1,0,s=>s<4.8 ? 190-22*s : 190-22*(s-4.8),0,65.4,.07)},
];

function barrier(c:Script) {
  c.motion(()=>middle);
  barrierWaves.forEach((w,wave)=>{
    const zero=w.drops[0].at, spiral=wave===4;
    if(zero>c.clear) return;
    const seat=(k:number,t:number)=>(w.first+k*360/w.seals+w.turn*(t-zero))*pi/180;
    const hue=(k:number):Hue=>k%2?'rose':'blue';
    const marks:Wedge[]=[], loose:{a:number,born:number,h:Hue}[]=[];
    for(let k=0;k<w.seals;k++) {
      for(const {at,r,meet} of w.drops) marks.push({a:seat(k,at),r,born:at,h:hue(k),meet});
      for(const at of w.drift) loose.push({a:seat(k,at)+.06,born:at,h:hue(k)});
    }
    layer(c,(t,draw)=>{
      if(t<zero-.35 || t>w.until) return;
      for(let k=0;k<w.seals;k++)
        draw('seal',polar(middle,seat(k,t),orbit*u),hue(k),31,.72*clamp((t-zero+.35)*3)*clamp((w.until-t)*2));
    });
    const last=spiral ? spiralEnd+4 : Math.max(...w.drops.map(d=>d.meet))+3;
    c.effects.push((now,paint)=>{
      if(now<zero || now>last) return;
      // 末波收到一半定格，全场变白。
      const frozen=spiral && now>spiralEnd, t=frozen ? spiralEnd : now;
      const put=(h:Hue,a:number,r:number,speed:number,heading:number)=>{
        const p=polar(middle,a,r*u);
        if(p.x<-10||p.x>442||p.y<-10||p.y>514) return;
        paint('arrow',frozen?'silver':h,2.7,p.x,p.y,heading,frozen?0:Math.abs(speed)*u,0,.95);
      };
      for(const {a,r,born,h,meet} of marks) {
        if(t<born) continue;
        const f=clamp((t-born)/.4), hold=orbit+(r-orbit)*ease(f);
        if(spiral) {
          // 小圈先走，大圈后走，收成两条漩涡臂。
          const go=Math.max(0,t-65.8-.0115*(r-80));
          if(r-50*go*go>2) put(h,a,go ? r-50*go*go : hold,100*go,a+pi);
          continue;
        }
        // 先用 0.8 秒加速，再匀速穿过中心。小圈离得近，出发得晚。
        const ramp=.8, gain=w.speed/ramp, need=r<gain*ramp*ramp/2 ? Math.sqrt(2*r/gain) : ramp/2+r/w.speed;
        const go=t-meet+need;
        if(go<=0) put(h,a,hold,0,a+pi);
        else {
          const v=Math.min(w.speed,gain*go), far=go<ramp ? gain*go*go/2 : w.speed*(go-ramp/2);
          put(h,a,r-far,v,a+pi);
        }
      }
      for(const {a,born,h} of loose) {
        const age=t-born;
        if(age>0 && age<4) put(h,a,orbit+58*age,58,a);
      }
    });
  });
}

const spells=[dream,balance,mesh,straightCurve,hidden,temple,death,familiar,border,life,barrier];
export function boundaries(c:Script) {
  spells[Number(c.id.slice(5))-131](c);
}
