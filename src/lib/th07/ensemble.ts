import { clamp, ease, inField, pi, polar, tau, towards, type Hue, type Script, type Shape, type XY } from '../th06/chart.ts';

// 位置和速度按 384 × 448 的场地标注，只在进入公共绘制、碰撞与路径坐标系时换算。
const u = 432/384, deg = Math.PI/180;
const xy = (x: number, y: number) => ({x:x*u,y:y*u});
const at = (p: XY, a: number, r: number) => polar(p,a,r*u);
const mix = (a: XY,b: XY,t: number) => ({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const sisters = ['lunasa','merlin','lyrica'] as const;
type Cast = (t: number) => XY[];
const stage = new WeakMap<Script, Cast>();
export function musicians(c: Script,t: number) {
  return stage.get(c)?.(t).map((p,i) => ({...p,owner:sisters[i]}));
}
function trio(c: Script, positions: Cast, lead: number) {
  stage.set(c,positions);
  c.motion(t => positions(t)[lead]);
}
function shot(c: Script, t: number, p: XY, a: number, speed: number, hue: Hue, kind: Shape, life=9) {
  const r = kind === 'arrow' ? 3 : kind === 'orb' ? 2.8 : 2.25;
  c.shoot(t,p,a,speed*u,hue,kind,r,life);
}
// 音符只有显形和转化，判定从实际的弹体诞生时开始。
function note(c: Script, start: number, end: number, hue: Hue, move: (age: number) => XY) {
  c.effects.push((t,paint) => {
    if (t < start || t >= end) return;
    const p=move(t-start);
    if (inField(p,18)) paint('note',hue,0,p.x,p.y,0,0,0,clamp((t-start)*14),end-t);
  });
}
export function ensemble(c: Script) {
  const no = Number(c.id.slice(5));
  if (no < 49) return opening(c);
  if (no < 53) return strings(c);
  if (no < 57) return brass(c);
  if (no < 61) return keys(c);
  if (no < 65) return concerto(c);
  return finale(c);
}

// 以同屏录像的梅露兰居中路线为例。两翼与中央的音符在不同时间转成有判定的弹。
function opening(c: Script) {
  const d=c.d, hard=d>=2;
  const center=xy(192,112);
  const cast=[xy(96,88),center,xy(288,88)];
  trio(c,()=>cast,1);
  const hues: Hue[]=['red','green','blue','gold'];
  c.repeat(2,(start,row) => {
    const hue=hues[row%4], n=54;
    const target=c.target(start+2.36);
    for (let i=0;i<n;i++) {
      const a=i*tau/n, t=start+i/30;
      const move=(s: number) => at(center,a,s*72);
      const life=2.36, p=move(life);
      note(c,t,t+life,hue,move);
      if (hard) {
        const aim=towards(p,target);
        for (let j=0;j<d+1;j++) shot(c,t+life,p,aim,(108+j*8),hue,'arrow');
      } else {
        for (let j=0;j<(d ? 3 : 1);j++) shot(c,t+life,p,a,75+15*j,hue,'orb');
      }
    }
  },0);
  // 两翼每 4.5 秒各撒三把音符，八个一把，落在自己身边的圆上再一起转成弹。
  c.repeat(4.5,(start,row) => {
    for (let k=0;k<3;k++) for (const from of [cast[0],cast[2]]) {
      const fire=start+(hard ? 2.3 : 3.1)+k*1.06, begin=fire-1.75;
      const phase=c.random()*tau, aim=c.target(fire);
      for (let i=0;i<8;i++) {
        const a=phase+i*tau/8, p=at(from,a,72+c.spread(20)), t=begin+i*.05;
        note(c,t,fire,'red',s=>mix(from,p,ease(s/.9)));
        if (!inField(p,8)) continue;
        if (hard) {
          const n=d===2 ? 7 : 9, turn=c.random()*tau;
          for (let j=0;j<n;j++) shot(c,fire,p,turn+j*tau/n,58+c.spread(16),'red','orb');
        } else {
          const dir=towards(p,aim);
          for (let j=-d;j<=d;j++) shot(c,fire,p,dir+j*.1,118-Math.abs(j)*9,'red','arrow');
        }
      }
    }
  },2.4);
}

function strings(c: Script) {
  const d=c.d;
  c.motion(()=>xy(192,80));
  let t=0;
  for (let row=0;t<c.clear;row++) {
    const fire=t+[2.02,2.12,2.2,2.02][d];
    const red=row%3===0, hue=red?'red':'blue';
    const count=[26,36,38,75][d];
    const boss=c.boss(t), target=c.target(fire);
    const initial=towards(boss,c.target(t));
    for (let i=0;i<count;i++) {
      const a=d===2 ? initial+i*tau/count : initial+c.spread(pi*(d===1 ? 1.86:1.25));
      const outer=d===2 && i%4===0;
      const dist=outer ? 135+56*c.random() : d===2 ? 53+122*c.random() : 42+c.random()*154;
      const start=t+i/count*.68;
      const p=at(boss,a,dist);
      const release=outer ? fire-.44+(dist-135)/190 : fire+(d===2 ? (dist-125)/162 : 0);
      note(c,start,release,hue,s=>mix(boss,p,ease(s/(release-start))));
      if (!inField(p,4) || Math.hypot(target.x-p.x,target.y-p.y)<28*u) continue;
      const aim=towards(p,target);
      if (d===2) {
        // 越远的音符越晚展开，先发的弧段与相邻音符的八路小弹接在一起。
        c.fan(release,p,8,a,outer ? .09:.121,(outer ? 125:108)*u,hue,'orb',2.8);
        if (outer) c.fan(release,p,8,a,.097,89*u,hue,'orb',2.8);
      } else if (d===3) {
        shot(c,fire,p,aim,60,hue,'orb');
      } else if (red) {
        for (let j=-1;j<=1;j++) shot(c,fire,p,aim+j*.43,48,hue,'arrow');
      } else {
        for (let j=0;j<=d;j++) shot(c,fire,p,aim+c.spread(pi*1.4),70+18*d,hue,'orb');
      }
    }
    t+=Math.max(1.85,[8/3,2.72,2.86,8/3][d]-.06*row);
  }
}


// 梅露兰先放出弯曲的长音，随后五条近乎平行的短光从场边扫过。
function brass(c: Script) {
  const d=c.d, hard=d>=2;
  const middle=xy(192,96);
  const stops=[middle,xy([267,278,281,280][d],[64,76,96,70][d]),xy([192,158,216,168][d],[104,71,60,83][d])];
  c.motion(t=>{
    const i=Math.floor(t/4);
    return mix(stops[i%3],stops[(i+1)%3],ease((t%4-1.28)/1.64));
  });
  c.repeat(4,(start,row)=>{
    const flip=row%2 ? -1 : 1;
    const origin=c.boss(start), arms=6;
    const path=(age: number,j: number) => {
      const t=Math.min(age,1.2), a=j*tau/arms+flip*(.4+1.7*t);
      const bend=at(origin,a,105*t);
      return at(bend,a+flip*1.06,Math.max(0,age-t)*215);
    };
    // 射线首尾都有速度，旧的曲线不跟随本体瞬移。
    c.effects.push((now,paint)=>{
      const s=now-start;
      if (s<=0 || s>3.9) return;
      for (let j=0;j<arms;j++) {
        const tail=Math.max(0,s-1.17);
        let p=path(tail,j);
        for (let k=1;k<=26;k++) {
          const q=path(tail+(s-tail)*k/26,j);
          if (inField(p,18) || inField(q,18)) {
            paint('beam','silver',1.42,p.x,p.y,towards(p,q),0,Math.hypot(q.x-p.x,q.y-p.y),1);
          }
          p=q;
        }
      }
    });
    // 五条平行的短光从场边斜着推进，上面的领先，越往里走越快。
    const head=(age: number,j: number) => {
      const lead=age<0 ? 64+90*age : 64+38*age+33*age*age;
      return xy(192+flip*(lead-192-(j+2)*Math.min(28,16*Math.max(0,age-.2))),212+j*29-9*Math.max(0,age));
    };
    const enter=start+2.5;
    for (let j=-2;j<=2;j++) {
      c.effects.push((now,paint)=>{
        const age=now-enter;
        if (age<=-.72 || age>3.4) return;
        const p=head(age,j), q=head(Math.max(-.75,age-.7),j);
        paint('beam','silver',1.52,p.x,p.y,towards(p,q),0,Math.hypot(q.x-p.x,q.y-p.y),1);
      });
    }
    if (!hard) {
      for (let i=0;i<11;i++) for (let j=-2;j<=2;j++) {
        const s=i*.26+(j+2)*.05, t=enter+s, p=head(s,j);
        const a=towards(p,c.target(t))+flip*(i*.54+j*.12)+c.spread(2.2);
        c.fan(t,p,d===0 ? 3 : 5,a,.27,70+c.spread(32),'red','arrow',3);
      }
      return;
    }
    // 高难度的五个端点逐个闪光，上下往复。第一趟放红圈，之后各放一小朵，停住后一齐转向自机。
    for (let i=0;i<5;i++) for (let k=0;k<5;k++) {
      const j=(i%2 ? 2-k : k-2), s=i*.55+k*.11, t=enter+s, p=head(s,j);
      if (!inField(p,20)) continue;
      if (i===0) { c.ring(t,p,16,pi/2,55*u,'red','arrow',3,14); continue; }
      const release=enter+(i<3 ? 2.1 : 3.15)+k*.02, hue=d===2 ? 'blue' : 'red', kind=d===2 ? 'grain' : 'arrow';
      const target=c.target(release), n=d===2 ? 6 : 7;
      for (let m=0;m<n;m++) {
        const a=pi/2+m*tau/n, spread=.42;
        const pos=(age:number)=>at(p,a,23*(1-(1-clamp(age/spread))**2));
        const q=pos(spread), aim=towards(q,target), v=(at:number)=>42+62*clamp(at/.8);
        c.effects.push((now,paint)=>{
          const age=now-t, r=kind==='arrow' ? 3 : 2.25;
          if (age<0 || now>=release+.8) return;
          if (now<release) { const o=pos(age); paint(kind,hue,r,o.x,o.y,a,110*u*(1-clamp(age/spread)),0,1); return; }
          const w=now-release, o=at(q,aim,42*w+62*w*w/1.6);
          paint(kind,hue,r,o.x,o.y,aim,v(w)*u,0,1);
        });
        shot(c,release+.8,at(q,aim,42*.8+62*.4),aim,104,hue,kind);
      }
    }
  },0);
}

// 莉莉卡。先沿卷曲的短臂展开，越过拐点后沿切线飞出，两种旋向在下半场交叉。
function keys(c: Script) {
  const d=c.d, hard=d>=2;
  const interval=c.clip!.period!/(hard?2:1);
  const center=xy(192,104);
  const positions=[center,xy(280,hard?79:92),xy(132,75),xy(209,107)];
  c.motion(t=>{
    const i=Math.floor(t/interval);
    return mix(positions[i%4],positions[(i+1)%4],ease((t%interval-2.24)/.82));
  });
  c.repeat(interval,(start,wave)=>{
    const p=c.boss(start);
    const phase=towards(p,c.target(start));
    const emit=(t: number,a: number,hue: Hue,v: number,life: number,turn: number,exit: number) => {
      // 连续求出位置和切向，拐点以后的直线由通用弹道器接手。
      const pos=(s: number)=>at(p,a+turn*Math.sin(s*pi/life),v*s);
      c.effects.push((now,paint)=>{
        const s=now-t;
        if (s<0 || s>=life) return;
        const q=pos(s);
        const direction=a+turn*Math.sin(s*pi/life)+Math.atan(s*turn*pi/life*Math.cos(s*pi/life));
        paint('arrow',hue,3,q.x,q.y,direction,v*u,0,clamp(s*10));
      });
      shot(c,t+life,pos(life),a+exit,Math.hypot(v,exit*53),hue,'arrow');
    };
    if (!hard) {
      const ways=d===0?4:8;
      for (let side=0;side<2;side++) {
        const sign=side ? -1:1;
        for (let i=0;i<42;i++) {
          const t=start+side*1.4+i/30;
          for (let j=0;j<ways;j++) {
            const a=phase+j*tau/ways+sign*i*.067;
            emit(t,a,side?'blue':'red',74,1.34,sign*.54,-sign*1.24);
          }
        }
      }
    } else {
      const hue=wave%2?'blue':'red';
      const arms=d===2 ? 18 : 24;
      // 从圆心到外缘，再绕每个小环一周。从接缝处沿切线离开，不把长列画成虚线。
      const rim=d===2 ? 104 : 120, radius=d===2 ? 20 : 25;
      const enter=1.06, loop=.93, leave=enter+loop;
      const count=d===2 ? 26:31;
      for (let i=0;i<count;i++) for (let j=0;j<arms;j++) {
        const stagger=d===2 ? (j%9)/9 : 0;
        const t=start+.54+i*(d===2 ? .046:.043)+stagger*.32;
        const a=phase+j*tau/arms;
        const turn=radius*tau*enter/(rim*loop);
        const bend=d===2 ? (4-j%9)*.34 : 0;
        const center=at(p,a,rim+radius);
        c.effects.push((now,paint)=>{
          const s=now-t;
          if (s<0 || s>=leave) return;
          const f=s/enter, w=(s-enter)*tau/loop;
          // 入环时径向速度降至零，切向速度正好接上小环的圆周运动。
          const theta=a+turn*(1-f)+bend*(1-f)**2;
          const r=rim*f*(1+f-f*f);
          const dr=rim*(1+2*f-3*f*f), tangent=-r*(turn+2*bend*(1-f));
          const q=s<enter ? at(p,theta,r) : at(center,a+pi+w,radius);
          const dir=s<enter ? theta+Math.atan2(tangent,dr) : a-pi/2+w;
          paint('arrow',hue,3,q.x,q.y,dir,s<enter ? Math.hypot(dr,tangent)*u/enter:radius*tau*u/loop,0,clamp(12*s));
        });
        shot(c,t+leave,at(p,a,rim),a-pi/2,d===2?152:182,hue,'arrow');
      }
      for (let j=0;j<24;j++) {
        const n=d===2 ? 2+j%4 : 5;
        for (let i=0;i<n;i++) {
          const t=start+(d===2?j%12*.055:.04)+i*.074;
          emit(t,phase+j*tau/24-i*.078,'gold',69-i*2.4,1.74,.78,1.93);
        }
      }
    }
  },0);
}


// 用同一组线段绘制光束、计算弹道交点和检查纸鹤路线。外侧光柱可以让长弹再次转向。
type Bar = { from: XY, to: XY, hue: Hue, outer?: boolean, inert?: boolean };
const triangleStart=188/30, outerStart=338/30;
function refraction(c: Script, bars: (t: number) => Bar[], final: boolean) {
  const frames = Array.from({length:Math.ceil(c.clear*60)+1},(_,i) => bars(i/60).filter(b=>!b.inert).map(({from,to,hue,outer})=>{
    const dx=to.x-from.x, dy=to.y-from.y, length=Math.hypot(dx,dy);
    return {from,dx:dx/length,dy:dy/length,length,hue,outer};
  }));
  c.effects.push((t,paint)=>{
    for (const {from,to,hue} of bars(t)) {
      const length=Math.hypot(to.x-from.x,to.y-from.y);
      if (length>.1) paint('beam',hue,2.6,from.x,from.y,towards(from,to),0,length,1);
    }
  });
  function impact(t: number, p: XY, a: number, v: number, outer: boolean) {
    const vx=Math.cos(a)*v*u, vy=Math.sin(a)*v*u;
    const first=outer ? Math.max(t,outerStart) : t;
    for (let i=Math.ceil(first*60);i<frames.length;i++) {
      const age=i/60-t, x=p.x+vx*age, y=p.y+vy*age;
      if (x < -8 || x>440 || y < -8 || y>512) break;
      for (const bar of frames[i]) {
        if (!!bar.outer!==outer) continue;
        const rx=x-bar.from.x, ry=y-bar.from.y;
        const s=rx*bar.dx+ry*bar.dy;
        if (s<0 || s>bar.length || Math.abs(rx*bar.dy-ry*bar.dx)>5*u) continue;
        return {point:{x,y},time:i/60,hue:bar.hue};
      }
    }
  }
  function needle(t: number,p: XY,a: number,v: number,color: Hue) {
    const next=c.d>=2 ? impact(t,p,a,v,true) : undefined;
    shot(c,t,p,a,v,color,'needle',next ? next.time-t : undefined);
    // 按第二次相交处截断旧轨迹，避免光柱停在同一颗弹上时反复折转。
    if (next) shot(c,next.time,next.point,a-pi/4,v*.96,color,'needle');
  }
  return (t: number, p: XY, a: number, v: number, color: Hue, k: number) => {
    if (t>=c.clear) return;
    const hit=impact(t,p,a,v,false);
    shot(c,t,p,a,v,color,'grain',hit ? hit.time-t : undefined);
    if (!hit) return;
    const {time,point,hue}=hit;
    const sign=hue==='green' || hue==='blue' ? -1 : 1;
    if (final) {
      // 保留米弹各层的速度差。高速列与相邻的长弹错开，外侧光柱扫到时再独立折转。
      const tint=hue==='green'?'gold':hue==='violet'?'blue':'rose';
      const reverse=k%4===0;
      needle(time,point,a+(reverse ? .49:-.74),v,reverse?tint:'rose');
      if (c.d<2 || k%3===0) needle(time,point,a-.31,v*1.2,tint);
    } else {
      shot(c,time,point,a+sign*.69,93+9*(k%4),color,'grain');
    }
  };
}

function concerto(c: Script) {
  const hard=c.d>=2;
  const lead=xy(192,96);
  // 骚葬的两人轮流横穿场地，光束以每秒 125° 匀速转动。
  const pass=(t:number, sign:number) => {
    const n=Math.floor((t-1.35)/2.7), k=(n-(sign>0?0:1))%2===0 ? n : n-1;
    return {k,age:t-1.35-2.7*k};
  };
  // 合葬的两翼先降到同一高度，换边交叉后才旋转上行。
  const wing=(t:number, sign:number) => {
    const s=t%20;
    if (hard) {
      const side=sign>0 ? -1 : 1, {k,age}=pass(t,sign);
      if (k<0) return xy(192+side*127,135+77*ease((t-(sign>0 ? .5 : 2))/(sign>0 ? .85 : 2)));
      const dir=[1,-1,-1,1][k%4];
      return xy(192-dir*127*Math.cos(pi*clamp(age/4.5)),212-50*ease((age-.9)/1.9)+50*ease((age-4.5)/.9));
    }
    const start=xy(192+sign*128,112);
    const low=xy(192+sign*126,320), swap=xy(192-sign*126,296);
    const high=xy(192-sign*60,246);
    if (s<6.75) return mix(start,low,ease((s-.7)/1.9));
    if (s<8.36) return mix(low,swap,ease((s-6.75)/1.61));
    if (s<13.5) return swap;
    if (s<15.5) return mix(swap,high,ease((s-13.5)/2));
    const q=mix(high,xy(192-sign*116,81),ease((s-15.5)/3));
    return mix(q,start,ease((s-18.5)/1.5));
  };
  const cast=(t:number) => {
    const p=xy(192-(c.d===2 ? 28:14)*Math.sin(pi*Math.max(0,t-3.9)/7)**2,96);
    return [hard ? p:lead,wing(t,1),wing(t,-1)];
  };
  trio(c,cast,0);
  const light=(t:number, sign:number) => {
    const s=t%20;
    if (hard) {
      const {k,age}=pass(t,sign);
      return k<0 ? {length:0,a:0} : {length:140*ease((age-.1)/.6)*ease((4.4-age)/.35),a:(57+125*(age-.95))*deg};
    }
    if (s<6.75) return {length:126*ease((s-2.7)/.6)*ease((6.75-s)/.4),a:sign>0 ? pi:0};
    if (s<13.5) return {length:214*ease((s-8.1)/.66)*ease((13.5-s)/.5),a:(sign>0 ? 0:pi)-sign*clamp((13.45-s)/5.25)*.93};
    return {length:146*ease((s-14.95)/.53)*ease((19-s)/.56),a:(sign>0 ? 0:pi)+sign*3.2*(1-Math.exp(-1.05*Math.max(0,s-15)))};
  };
  const bent=refraction(c,t=>{
    const bars: Bar[]=[];
    for (const sign of [1,-1]) {
      const from=wing(t,sign), {length,a}=light(t,sign);
      if (length>.1) bars.push({from,to:at(from,a,length),hue:sign>0?'blue':'violet',inert:!hard && t%20<14.9});
    }
    return bars;
  },false);
  // 合葬前两次亮起的光束不碰米弹，第三次旋转时才把它们打散。骚葬的一直会偏折。
  const send=bent;
  if (!hard) c.repeat(1.08,t=>{
    // 两翼背着光束的方向各放三排蓝弹。
    for (const sign of [1,-1]) {
      const {length,a}=light(t,sign);
      if (length<100 || t%20>13.5) continue;
      for (let j=-3;j<=3;j++) for (const v of [72,84,96]) shot(c,t,wing(t,sign),a+pi+j*.17,v,'blue','orb');
    }
  },3.65);
  if (!hard) {
    c.repeat(5/3,(t,row)=>{
      for (let j=0;j<16;j++) for (let m=-2;m<=2;m++) {
        // 三层从同一帧出发，朝向略微错开。五颗米弹组成的短列会随半径展开。
        const base=j*tau/16+m*.049+Math.sin(row*1.8+c.d)*.15;
        for (const v of [60,90,120]) {
          const turn=(v-60)/30*(row%2 ? 1 : -1)*.094;
          send(t,lead,base+turn,v,row%2?'gold':'rose',j+m);
        }
      }
    },0);
  } else {
    const colors:Hue[]=['gold','green','cyan','blue','violet','rose','orange'];
    c.repeat(.15,(t,i)=>{
      const hue=colors[Math.floor(t/5.25)%colors.length];
      const origin=c.boss(t);
      // 每 9 帧偏转 5.4°，Lunatic 在快慢两层的空隙中再补一排。
      for (let j=0;j<8;j++) {
        const a=j*tau/8+.26-i*.03*pi;
        send(t,origin,a,90,hue,i);
        send(t,origin,a+.02,60,hue,i+1);
        if (c.d===3) send(t,origin,a+.01,72,hue,i+2);
      }
    },.08);
  }
}

function finale(c: Script) {
  const center=xy(192,160), d=c.d;
  const cast=(t: number) => {
    const r=68+56*ease((t-.18)/5.9);
    // 稳定时每秒 36°，从原片约 13.61 秒起持续加速，外侧光柱也随三人转动。
    const dt=Math.max(0,t-9.71);
    const a=(-90+36*(t-6.39)+2.7*dt*dt)*deg;
    return [0,1,2].map(i=>at(center,a+i*tau/3,r));
  };
  trio(c,cast,0);
  const colors: Hue[]=['violet','rose','green'];
  const send=refraction(c,t=>{
    if (t<triangleStart) return [];
    const ps=cast(t);
    const edges: Bar[]=ps.map((from,i)=>({from,to:ps[(i+1)%3],hue:colors[i]}));
    // 同屏录像 P35 第 455 帧，Hard 和 Lunatic 的每个顶点在原边外另开一束同色短光。
    if (d>=2 && t>=outerStart) {
      for (const {from,to,hue} of edges.slice(0,3)) {
        const angle=towards(from,to)-37*deg;
        edges.push({from,to:at(from,angle,204),hue,outer:true});
      }
    }
    return edges;
  },true);
  const step=[11,7,10,9][d]/60;
  c.repeat(step,(t,i)=>{
    for (let j=0;j<3;j++) {
      const a=j*tau/3+([ -6,-50,18,2 ][d]-i*10)*deg;
      send(t,center,a,120,'rose',i);
      send(t,center,a+.044,76,'rose',i+1);
      send(t,center,a-.044,d ? 85:72,'rose',i+2);
    }
  },.04);
  if (d) c.repeat([0,28,20,36][d]/60,(t,i)=>{
    const ways=d===3 ? 20:12;
    for (let j=0;j<ways;j++) {
      const a=j*tau/ways+i*(d===3?0:.088);
      send(t,center,a,d===3 ? 100:86,'gold',i);
      if (d>=2) send(t,center,a+.07,60,'gold',i+1);
    }
  },0);
}
