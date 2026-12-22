import { type Script, type XY, type Hue, clamp, ease, pi, tau, polar, towards } from '../th06/chart.ts';
import { layer, flash } from './shikigami.ts';

// PH 单画幅，所有速度和尺寸由 384 × 448 的场地换算。计时零点见 windows.json。
const u=9/8;
const point=(x:number,y:number) => ({x:x*u,y:y*u});
const middle=point(192,224);
const between=(p:XY,q:XY,f:number) => ({x:p.x+(q.x-p.x)*f,y:p.y+(q.y-p.y)*f});
const arc=(i:number,n:number)=>tau*i/n;

// 左右两枚母玉同时炸开，一边由八个节点放出鳞弹，另一边向发射时的自机位置撒米弹。
function dream(c: Script) {
  c.motion(t=>point(192+100*Math.sin(pi/2*(Math.floor(t/2.2)+ease((t%2.2-1.07)/.79))),96));
  c.repeat(2.2,(t,i,p)=>{
    const q=c.target(t);
    for(const dir of [-1,1]) {
      const angle=pi/2+dir*.76+i*.18;
      const core=polar(p,angle,160*u);
      c.shoot(t,p,angle,320*u,'violet','ring',10,.5);
      flash(c,t+.5,core,'orange',152,.7);
      for(let j=0;j<8;j++) {
        const a=arc(j,8)+i*.22, node=polar(core,a,61*u);
        const green=dir===(i%2?-1:1);
        c.shoot(t+.5,core,a,183*u,green?'green':'cyan','orb',5,1/3);
        if (green) {
          c.ring(t+5/6,node,10,a,88*u,'green','arrow',3.1);
        } else {
          for(let k=0;k<5;k++) c.shoot(t+5/6+.053*k,node,towards(node,q),159*u,'cyan','grain',2.85);
        }
      }
    }
  },.37);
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

function straightCurve(c: Script) {
  c.motion(t=>point(175+78*Math.sin(1.42*t)+18*Math.sin(t*3.4),52+10*Math.cos(1.74*t)));
  c.repeat(.077,(t,j,p)=>{
    for(const dir of [-1,1]) c.ring(t,p,8,pi/2+dir*(.42+.32*Math.sin(1.8*t)),182*u,'cyan','arrow',3);
  },.21);
  c.repeat(1.78,(t,j,p)=>{
    const aim=towards(p,c.target(t));
    for(const side of [-1,1]) {
      const source=polar(p,aim+side*pi/2,43*u);
      c.fan(t,source,6,aim-side*.27,.326,134*u,'red','ring',9);
      const a=aim+side*.83;
      c.effects.push((s,paint)=>c.beam(s,t+.6,t+2.78,p,a,634,'violet',2.25,paint,.87));
    }
  },1.49);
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
    // 离开画面后仍计算位置，回程穿过边沿时再绘制。
    c.repeat(.52,(t,i)=>{
      const a=1.4-i*.28;
      c.effects.push((s,paint)=>{
        const dt=s-t;
        if(dt<0 || dt>5.5) return;
        const f=dt/5.5, r=336*u*4*f*(1-f);
        for(let j=0;j<14;j++){
          const b=a+arc(j,14), q=polar(middle,b,r);
          if(q.x<-18 || q.x>450 || q.y<-18 || q.y>522)continue;
          paint('butterfly','blue',3.4,q.x,q.y,b+(f>.5?pi:0),Math.abs(275*(1-2*f)),0,1);
        }
      });
    },start+.63,start+5.34);
    c.repeat(.131,(t,i)=>{
      c.ring(t,middle,4,templeAngle(t)-.43,145*u,'red','butterfly',3.5);
    },start+7.09,start+16.5);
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
        paint(knife?'dart':'butterfly',h,knife?2.85:3.45,b.x,b.y,angle+dir*heading,r*rate,0,1);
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
  // 前三轮保持原速，之后将后半段新出现的弹种依次排入演示。
  c.repeat(.192,(t,j,p)=>{
    const k=j%16;
    if(k<13) c.ring(t,p,16,.38*Math.floor(j/16)+.012*k,124*u,'silver','grain',2.8);
    if(t>8.28 && k<9) c.ring(t,p,21,-.05*k,95*u,'violet','butterfly',3.5);
  },.25);
  c.repeat(2.45,(t,j,p)=>{
    for(const shift of [-.068,.068]) c.ring(t,p,12,.26*j+shift,102*u,'red','ring',9);
  },11.82);
  c.repeat(.15,(t,i,p)=>c.ring(t,p,6,.17*i,142*u,'blue','arrow',3),c.singlePass?22.35:15.6);
  c.repeat(.21,(t,i,p)=>c.ring(t,p,8,-.21*i,106*u,'gold','orb',5),c.singlePass?32.4:18.62);
  c.repeat(.22,(t,i,p)=>c.ring(t,p,8,.27*i,117*u,'cyan','orb',5),c.singlePass?41.6:21.2);
  c.repeat(.87,(t,i,p)=>c.ring(t,p,20,towards(p,c.singlePass?{x:216,y:445}:c.target(t)),103*u,'blue','butterfly',3.5),c.singlePass?48.73:23.95);
}

// 前 13.65 秒沿用第一波的实机时间。其余四波各选一次展开、收拢和穿心。
export const barrierTimes=[0,13.65,17.05,20.45,23.85,27.5];
export function barrierPhase(t:number) {
  const index=Math.max(0,barrierTimes.findLastIndex(s=>s<=t));
  return Math.min(4,index);
}

function barrier(c:Script) {
  c.motion(()=>middle);
  const waves=Array.from({length:5},(_,wave)=>{
    const marks:{a:number,r:number,h:Hue}[]=[];
    const groups=[4,4,10,14,3][wave];
    const bands=[5,4,5,6,2][wave];

    for(let j=0;j<bands;j++) for(let k=0;k<groups;k++){
      const dir=(j+k)%2?1:-1, count=[10+2*j,20,7,6,92][wave];
      for(let i=0;i<count;i++){
        const f=i/(count-1)-.5;
        const start=arc(k,groups)+.49*j;
        let a=start+f*[1.07,1.05,.34,.237,4.8][wave];
        let r=42+j*[46,62,48,38,114][wave];
        if(wave===1)r+=dir*28*f;
        if(wave===2)r+=17*Math.abs(f);
        if(wave===3)r+=dir*52*f;
        if(wave===4) {
          a=arc(k,groups)+j*1.03+f*5.9;
          r=141+f*158;
        }
        marks.push({a,r,h:(wave===4?j:dir<0)?'rose':'blue'});
      }
    }
    return marks;
  });
  c.effects.push((t,paint)=>{
    const wave=barrierPhase(t), elapsed=t-barrierTimes[wave];
    const tempo=barrierTimes[1]/(barrierTimes[wave+1]-barrierTimes[wave]);
    const s=elapsed*tempo;
    const leave=clamp((s-10.35)/3.1);
    // 延伸段缩短摆阵，给穿心和向外散开留出时间。
    const travel=wave===0?leave*leave*720:wave===4?0:clamp((s-7.6)/6.05)*548;
    const twist=.024*Math.min(10.55,s)+leave*.41;
    const f=wave===4?clamp((s-10.58)/2.72):0;
    const contraction=1-ease(f), pull=6*f*(1-f)/2.72;
    const travelRate=wave===0?(leave<1?leave*1440/3.1:0):wave!==4&&s>7.6?548/6.05:0;
    const twistRate=(s<10.55 ? .024:0)+(leave>0&&leave<1 ? .41/3.1:0);
    for(const {a,r,h} of waves[wave]) {
      const shift=Math.max(0,230-(wave ? 39 : 23)*s-r*.26);
      const radius=(r+shift)*contraction-travel;
      if(Math.abs(radius)>322)continue;
      const angle=a+(wave===4 ? .17*s : (h==='rose'?1:-1)*twist);
      const p=polar(middle,angle,radius*u);
      if(p.x< -10 || p.x>442 || p.y< -10 || p.y>514)continue;
      const inward=(shift>0?(wave?39:23)*contraction:0)+(r+shift)*pull+travelRate;
      const tangent=radius*(wave===4 ? .17 : (h==='rose'?1:-1)*twistRate);
      const speed=Math.hypot(inward,tangent)*u*tempo;
      const heading=angle+(speed?Math.atan2(tangent,-inward):pi);
      paint('arrow',wave===4&&s>10.4?'silver':h,2.7,p.x,p.y,heading,speed,0,.95);
    }
  });
}

const spells=[dream,balance,mesh,straightCurve,hidden,temple,death,familiar,border,life,barrier];
export function boundaries(c:Script) {
  spells[Number(c.id.slice(5))-131](c);
}
