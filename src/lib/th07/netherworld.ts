import { clamp, ease, pi, tau, polar, towards, type Brush, type Hue, type Script, type Shape, type XY } from '../th06/chart.ts';

// 以同屏原片的 30 fps 计时，场地按 384 × 448 定位。慢镜只改变动作时间，播放器始终走实时时间轴。
const unit=432/384, deg=Math.PI/180;
const xy=(x:number,y:number)=>({x:x*unit,y:y*unit});
const at=(p:XY,a:number,d:number)=>polar(p,a,d*unit);
const mix=(p:XY,q:XY,r:number)=>({x:p.x+(q.x-p.x)*r,y:p.y+(q.y-p.y)*r});
type Span = [number,number];
type Motion = { slows:Span[], cuts:number[], flares:{p:XY,frame:number,h:Hue}[] };
const motions=new WeakMap<Script,Motion>();
export function swordCue(c:Script,t:number) {
  const data=motions.get(c);
  if (!data) return;
  const f=t*30;
  const range=data.slows.find(([a,b])=>f>=a && f<b);
  const slow=range ? clamp(Math.min(f-range[0]+1,range[1]-f)/3) : 0;
  const cut=data.cuts.find(a=>f>=a-5 && f<a+8);
  return {slow, swing:cut===undefined ? 0:Math.sin(pi*ease((f-cut+5)/13)),
    flares:data.flares.filter(o=>f>=o.frame && f<o.frame+10)};
}
type Emit = (time:number,paint:Brush)=>void;
function timeline(c:Script,slows:Span[]) {
  const motion:Motion={slows,cuts:[],flares:[]};
  motions.set(c,motion);
  function seconds(frame:number) {
    let elapsed=frame;
    for (const [a,b] of slows) {
      if (frame<=a) break;
      elapsed-=.75*(Math.min(b,frame)-a);
    }
    return elapsed/30;
  }
  // 每一段曲线按动作时间分桶，拖动进度条和切换模式都直接由时间求位置。
  const slots: Emit[][]=Array.from({length:Math.ceil(c.duration)+1},()=>[]);
  function span(begin:number,end:number,emit:Emit) {
    for(let i=Math.floor(begin);i<=end;i++) slots[i]?.push(emit);
  }
  function bullet(start:number,p:XY,a:number,v:number,h:Hue,kind:Shape,life=9,size=1) {
    if (life<=0 || start>=c.clear) return;
    const vx=Math.cos(a)*v*unit,vy=Math.sin(a)*v*unit;
    const r=kind==='ring'?13:kind==='orb'&&size>1.4?5:kind==='arrow'?2.9:2.35;
    const pad=kind==='ring'?36:15;
    const end=start+Math.min(life,vx===0?life:((vx<0?-pad:432+pad)-p.x)/vx,
      vy===0?life:((vy<0?-pad:504+pad)-p.y)/vy);
    span(start,end,(s,paint)=>{
      if(s<start || s>=end) return;
      const age=s-start, x=p.x+age*vx, y=p.y+age*vy;
      if (x>=-pad && x<=432+pad && y>=-pad && y<=504+pad)
        paint(kind,h,r,x,y,a,v*unit,0,size,age);
    });
  }
  c.effects.push((t,paint)=>{
    const s=seconds(t*30);
    for(const emit of slots[Math.floor(s)]??[]) emit(s,paint);
  });
  function mark(first:number,last:number,p:XY,angle:number,length:number) {
    c.effects.push((t,paint)=>{
      const f=t*30;
      if(f>=first && f<last) paint('guide','silver',0,p.x,p.y,angle,0,length*unit,
        clamp(Math.min(f-first+1,last-f)/3));
    });
  }
  function flash(frame:number,p:XY,h:Hue) { motion.flares.push({p,frame,h}); }
  return {seconds,span,bullet,mark,flash,motion};
}
type Score=ReturnType<typeof timeline>;

export function swordplay(c:Script) {
  const no=Number(c.id.slice(5)),hard=c.d>=2;
  const slows: Span[]=[];
  function repeat(first:number,period:number,length:number) {
    for(let i=0;first+i*period<c.duration*30;i++){
      const a=Math.round(first+i*period);
      slows.push([a,a+length]);
    }
  }
  if(no<73) repeat(0,hard?166.5:211.1,74);
  else if(no<77) repeat(c.d?99:98,210,74);
  else if(no<81) hard ? repeat(c.d===2?201:202,225,49) : repeat(0,195,74);
  else if(no<85) slows.push([0,49]);
  else if(no<89) repeat(0,138.2,70);
  else {
    slows.push([0,25],[97,122],[193,219]);
    repeat(295,101,25);
  }
  const score=timeline(c,slows);
  if(no<73) fasting(c,score);
  else if(no<77) crossing(c,score);
  else if(no===77) punishment(c,score);
  else if(no===79) attachment(c,score);
  else if(no<85) enlightenment(c,score);
  else if(no<89) heavens(c,score);
  else realms(c,score);
}

// 道中：一闪先留下横痕。蓝色小环沿着刀痕依次张开，低难度收束后再散开。
function fasting(c:Script,s:Score) {
  const d=c.d, hard=d>=2, y=[120,120,184,248][d];
  const flank=(i:number)=>xy((i%2===0)!==hard?52:332,y);
  c.motion(t=>{
    const f=t*30;
    const i=Math.max(0,s.motion.slows.findLastIndex(([a])=>f>=a));
    const age=f-s.motion.slows[i][0];
    return mix(flank(i),flank(i+1),ease((age-73)/3));
  });
  s.motion.slows.forEach(([first,end],wave)=>{
    const left=flank(wave).x<216;
    const a0=left?0:pi/12;
    s.motion.cuts.push(end);
    s.mark(end,end+25,xy(0,y),0,384);
    for(let j=0;j<17;j++) {
      const p=xy(left?j*24:384-j*24,y+6);
      const f=end+16+j, start=s.seconds(f);
      const n=[14,18,20,24][d];
      const release=[2.22,2.22,1.9,1.7][d];
      const radius=[47,37,66,66][d];
      s.flash(f,p,'blue');
      for(let i=0;i<n;i++) {
        const angle=i*tau/n+(j%2)*pi/n;
        const v=[114,141,156,115][d]+c.spread(hard?102:62);
        const phase=(age:number)=>angle+age*.68+(hard?.04:.13)*j;
        const point=(age:number)=>at(p,phase(age),radius*(hard?age/release:Math.sin(pi*age/release)));
        s.span(start,start+release,(t,paint)=>{
          const age=t-start;
          if(age<0||age>=release)return;
          const q=point(age);
          paint('arrow','blue',2.9,q.x,q.y,phase(age),v*unit,0,.93);
        });
        const exit=phase(release)+a0+c.spread(.45);
        s.bullet(start+release,point(release),exit,v,'blue','arrow',7,.96);
      }
    }
  });
}

// 楼观剑横斩。大玉沿螺旋离开画面上沿，只有被刀痕切到的那几颗改为散弹。
function crossing(c:Script,s:Score) {
  const d=c.d, origin=xy(192,0), levels=[[184],[184],[120,184,248],[72,128,184,240,296]][d];
  const flank=(i:number)=>xy(i%2?48:336,184);
  c.motion(t=>{
    const f=t*30,i=Math.floor(f/210);
    const p=mix(flank(i+1),flank(i),ease((f-(170+i*210))/5));
    return i===0?mix(xy(192,68),p,ease((f-18)/59)):p;
  });
  for(const [,end] of s.motion.slows) {
    s.motion.cuts.push(end);
    for(const h of levels) s.mark(end,end+28,xy(0,h),0,384);
  }
  const speed=[120,132,153,180][d];
  const emit=(t:number,a:number,v:number)=>{
    let life=9;
    for(const [,end] of s.motion.slows) {
      const frame=end+26, age=s.seconds(frame)-t;
      if(age<0 || age>=life) continue;
      const q=at(origin,a,v*age);
      if(q.x< -25 || q.x>457) continue;
      const h=levels.reduce((p,y)=>Math.abs(y-q.y/unit)<Math.abs(p-q.y/unit)?y:p);
      if(Math.abs(h-q.y/unit)>40) continue;
      life=age;
      const hue=h===184?'red':'rose';
      s.flash(frame,q,hue);
      const n=[13,16,18,17][d];
      // 先闪光，再从原弹心放出碎弹。七个录像采样间隔中不会凭空产生新的判定。
      const phase=c.random()*tau;
      for(let i=0;i<n;i++) {
        const angle=phase+tau*i/n+c.spread(.35);
        const w=[34,34,38,30][d]+c.random()*44;
        s.bullet(s.seconds(frame+7),q,angle,w,hue,'orb',9,1.18);
      }
    }
    s.bullet(t,origin,a,v,'violet','ring',life);
  };
  s.motion.slows.forEach(([,end],wave)=>{
    const impact=s.seconds(end+26);
    for(let j=0;j<17;j++) {
      const a=(10+j*10)*deg;
      const angle=wave%2 ? pi-a:a;
      // 外圈先后飞出，内圈紧靠在上沿，横斩时保留没有接触光边的大玉。
      emit(Math.max(0,impact-4.76)+j*.237,angle,speed);
      const radius=([151,154,158,167][d]+(8-j)*2.9+(d<2?wave%2*32:0));
      emit(impact-2.68+j*.016,angle,radius/(2.68-j*.016));
    }
  });
}

// 竖向的十条剑痕从右到左亮起。蓝、绿两列先相向飞，再从尖端张成三股。
function punishment(c:Script,s:Score) {
  c.motion(t=>{
    const age=(30*t)%195;
    return mix(xy(324,212),xy(55,212),ease((age-72)/29)-ease((age-189)/6));
  });
  for(const [,end] of s.motion.slows) {
    s.motion.cuts.push(end);
    for(let i=0;i<10;i++) {
      const x=320-32*i;
      s.mark(end+3*i,end+82+4*i,xy(x,0),pi/2,448);
      for(const side of [1,-1]) {
        const f=end+56+i*5+(side===1?0:3), t=s.seconds(f);
        const p=xy(x,side===1?0:448), hue=side===1?'blue':'green';
        s.flash(f,p,hue);
        const n=c.d ? 7:5;
        for(let j=0;j<n;j++) {
          const turn=t+.57+j*.074;
          const q=xy(x,224-side*(144+j*1.6));
          const angle=side*pi/2;
          s.bullet(t,p,angle,Math.abs(q.y-p.y)/unit/(turn-t),hue,'grain',turn-t);
          for(let arm=-1;arm<=1;arm++) {
            const a=angle+arm*(c.d?.84:.69)+c.spread(.14);
            s.bullet(turn,q,a,203+4*j+c.spread(16),hue,'grain');
          }
        }
      }
    }
  }
}

// 修罗剑：场边平移的红蓝小弹被中央的剑痕卷起，再对准减速结束时的纸鹤。
function attachment(c:Script,s:Score) {
  const count=c.d===2?98:115;
  c.motion(t=>mix(xy(192,70),xy(192,354),ease(((t*30+24)%225-217)/3)-ease(((t*30+24)%225-220)/5)));
  for(const [first,end] of s.motion.slows) {
    s.mark(first-51,end,xy(192,0),pi/2,448);
    s.motion.cuts.push(first);
    const release=s.seconds(end), aim=c.target(end/30);
    for(const side of [1,-1]) for(let i=0;i<count;i++) {
      const y=24+401*c.random(), t=s.seconds(first-171+i/count*170);
      const p=xy(side>0?-6:390,y), a=side>0 ? 0:pi, v=40+c.random()*50;
      const hue=side>0?'blue':'red';
      const hit=t+198/v;
      if(hit>release || y>378) {
        s.bullet(t,p,a,v,hue,'orb');
        continue;
      }
      const q=xy(192,y);
      s.bullet(t,p,a,v,hue,'orb',hit-t);
      const to=xy(192+c.spread(35),y*(.34+.54*c.random()));
      s.span(hit,release,(u,paint)=>{
        if(u<hit||u>=release)return;
        const pos=mix(q,to,ease((u-hit)/(release-hit)));
        paint('orb',hue,2.35,pos.x,pos.y,-pi/2,76,0,1);
      });
      s.bullet(release,to,towards(to,aim)+c.spread(.13),119+c.random()*77,hue,'orb');
    }
  }
}

// 最下方横斩留下冰白色米弹，向上升起。每次齐射只在起手时读取一次自机位置。
function enlightenment(c:Script,s:Score) {
  const d=c.d;
  const points=[xy(54,50),xy(122,52),xy(d%2 ? 47:208,66),xy(123,48),xy(64,65),xy(165,46)];
  const wave=[57,62,62,65][d];
  const locations=(i:number)=>points[1+i%(points.length-1)];
  c.motion(t=>{
    const f=t*30;
    if(f<52)return mix(xy(323,392),xy(52,392),ease((f-48)/4));
    if(f<153)return mix(xy(52,392),points[0],ease((f-52)/101));
    if(f<190)return mix(points[0],points[1],ease((f-153)/34));
    const n=(f-190)/wave, i=Math.floor(n);
    return mix(locations(i),locations(i+1),ease((n%1-.46)/.51));
  });
  s.mark(49,30*c.clear,xy(0,432),0,384);
  s.motion.cuts.push(49);
  for(let f=76;f<c.clear*30;f+=Math.max(1.18,(d===0?4.8:3.2)-.0021*(f-76))) {
    const p=xy(5+374*c.random(),432);
    s.bullet(s.seconds(f),p,-pi/2+c.spread(.09),52+c.random()*18,'silver','grain',10,.92);
    if(d>0 && c.random()<d*.21)
      s.bullet(s.seconds(f),xy(c.random()*384,432),-pi/2,54+c.random()*12,'silver','grain',10,.92);
  }
  for(let first=190;first<30*c.clear;first+=wave) {
    const p=c.boss(first/30), aim=towards(p,c.target(first/30));
    for(let j=0;j<9;j++)s.flash(first+2*j,p,'red');
    const gap=[36,27,27,22][d]*deg;
    for(const a of [aim-gap,aim,aim+gap,aim-pi/2,aim+pi/2]) {
      const n=[9,12,13,15][d];
      for(let j=0;j<n;j++) {
        const f=first+16+j*[2.75,1.93,1.85,1.54][d];
        const dir=a+(j/n-.5)*[.08,.13,.19,.32][d];
        const q=at(p,dir,15);
        const v=[90,162,174,300][d]*(1-.29*j/n);
        s.bullet(s.seconds(f),q,dir,v,'red','orb',7,1.87);
      }
    }
  }
}

// 天上剑：彩色鳞弹先组成直臂，离开各自的臂尖后散射。Lunatic 另有先后两列红色大玉。
function heavens(c:Script,s:Score) {
  const d=c.d;
  const centers=[xy(192,70),xy(121,76),xy(271,62),xy(176,102)];
  c.motion(t=>{
    const i=Math.max(0,s.motion.slows.findLastIndex(([a])=>t*30>=a));
    const f=t*30-s.motion.slows[i][0];
    return mix(centers[i%4],centers[(i+1)%4],ease((f-114)/23));
  });
  const colors:Hue[]=['red','orange','gold','green','cyan','blue','violet','cyan','blue','rose'];
  s.motion.slows.forEach(([,end],wave)=>{
    const p=c.boss(end/30);
    for(let i=0;i<10;i++) {
      const a=pi/2+i*tau/10+wave*.24;
      const h=colors[i];
      const n=[43,55,68,76][d];
      for(let j=0;j<n;j++) {
        const f=end+j*36/n;
        const angle=a+c.spread(.18);
        const speed=146+c.spread(55);
        const t=s.seconds(f), scatter=s.seconds(Math.max(f+1,end+30+17*c.random()));
        const q=at(p,angle,(scatter-t)*speed);
        s.bullet(t,p,angle,speed,h,'arrow',scatter-t);
        s.bullet(scatter,q,angle+c.spread(2.9),123+43*c.random(),h,'arrow',6);
        if(j%11===0)s.flash(f,at(p,a,23+55*j/n),h);
      }
    }
    if(d===3) for(const delay of [0,11]) {
      const f=end+delay, aim=towards(p,c.target(f/30));
      for(let j=-1;j<=1;j++) s.bullet(s.seconds(f),p,aim+j*.56,176,'red','ring');
    }
  });
}

// 六道剑。两组相差四十五度的方形剑痕先后出现，鳞弹从边缘聚拢，下一次慢镜中变白。
function realms(c:Script,s:Score) {
  const d=c.d;
  function height(w:number){return Math.max(96,168-12*w)}
  c.motion(t=>{
    const u=t*30/98;
    return xy(192,height(Math.floor(u))-12*ease((u%1-.74)/.24)*(u<6?1:0));
  });
  s.motion.slows.forEach(([first],w)=>{
    const p=xy(192,height(w));
    s.motion.cuts.push(first+38);
    for(let k=0;k<8;k++) {
      const a=k*pi/4+(w%2)*pi/8, start=at(p,a,158);
      const end=at(p,a+pi/2,158);
      const length=158*Math.SQRT2;
      const dir=towards(start,end);
      s.mark(first+33+k,first+58+k,start,dir,length);
      const n=[31,38,44,53][d];
      for(let j=0;j<n;j++) {
        const m=j/(n-1);
        const q=mix(start,end,m);
        const f=first+63+14*m+k*.91;
        if(j%5===0)s.flash(f-6,q,'rose');
        const angle=towards(q,p)+c.spread(2.56);
        const speed=98+176*c.random()+d*12;
        const birth=s.seconds(f), hold=.43;
        s.span(birth,birth+hold,(t,paint)=>{
          const age=t-birth;
          if(age<0||age>=hold)return;
          const k=age/hold;
          const x=at(q,angle,age*speed*(.22+.26*k*k));
          paint('arrow','rose',2.9,x.x,x.y,angle,speed*unit*(.22+.78*k*k),0,.92);
        });
        s.bullet(birth+hold,at(q,angle,hold*speed*.48),angle,speed,'rose','arrow',6,.92);
      }
    }
  });
}
