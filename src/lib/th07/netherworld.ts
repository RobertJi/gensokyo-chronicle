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
function timeline(c:Script,slows:Span[],rate=.25) {
  const motion:Motion={slows,cuts:[],flares:[]};
  motions.set(c,motion);
  function seconds(frame:number) {
    let elapsed=frame;
    for (const [a,b] of slows) {
      if (frame<=a) break;
      elapsed-=(1-rate)*(Math.min(b,frame)-a);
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
    // 六面道中的闪白只改变画面，弹速不变。
    for(const {first} of strikes(c.duration)) slows.push([Math.max(4,30*(first-2.17)),30*(first-1.33)]);
  }
  const score=timeline(c,slows,no===72 ? .33 : no<89 ? .25 : 1);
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
      if(d===3) {
        // 饿鬼十王的报应：蓝光亮过约 0.4 秒才出弹。内圈 20 颗始终匀速外扩，外圈 8 颗边走边加速。
        // 每处的起始角各不相同，两圈都不停顿，慢镜一结束就恢复全速冲开。速度量自单屏 Lunatic 录像 1164–1176 秒。
        const born=s.seconds(f+13), turn=c.random()*tau;
        for(let i=0;i<20;i++) {
          const angle=turn+i*tau/20+c.spread(.03);
          s.bullet(born,p,angle,30+c.spread(1.2),'blue','arrow',14,.96);
        }
        for(let i=0;i<8;i++) {
          const angle=turn+i*tau/8+c.spread(.04);
          const v=43,push=42,top=101+c.spread(4),open=(top-v)/push;
          const reach=(age:number)=>v*age+push*age*age/2;
          s.span(born,born+open,(t,paint)=>{
            const age=t-born;
            if(age<0||age>=open)return;
            const q=at(p,angle,reach(age));
            paint('arrow','blue',2.9,q.x,q.y,angle,(v+push*age)*unit,0,.96);
          });
          s.bullet(born+open,at(p,angle,reach(open)),angle,top,'blue','arrow',9,.96);
        }
        continue;
      }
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

// P39 的大玉从 (192,32) 出发。同一条半径上有快慢两串，先顺向扫过，再反向卷回。
function crossing(c:Script,s:Score) {
  const d=c.d, origin=xy(192,32), levels=[[184],[184],[120,184,248],[72,128,184,240,296]][d];
  const flank=(i:number)=>xy(i%2?48:336,184);
  const cuts=s.motion.slows.map(([,end])=>end+29);
  c.motion(t=>{
    const f=t*30,i=Math.floor(f/210);
    const p=mix(flank(i+1),flank(i),ease((f-(170+i*210))/5));
    return i===0?mix(xy(192,68),p,ease((f-18)/59)):p;
  });
  s.motion.slows.forEach(([,end],i)=>{
    s.motion.cuts.push(end);
    for(const h of levels) s.mark(end,cuts[i],xy(0,h),0,384);
  });

  const fragments:{frame:number,q:XY,hue:Hue}[]=[];
  function shatter(frame:number,q:XY,hue:Hue) {
    s.flash(frame,q,hue);
    const start=s.seconds(frame), count=hue==='red' ? [8,12,16,20][d] : [0,0,17,16][d];
    // 大玉内先出现大小不同的亮芯。碎弹从接近静止加速，约 50 帧后达到每帧 2–4 像素。
    for(let j=0;j<count;j++) {
      const p=at(q,c.random()*tau,16*Math.sqrt(c.random()));
      const a=c.random()*tau, v=(2+1.9*c.random())*30*unit;
      const size=c.random(), scale=size<(d===0 ? .34 : .21) ? 1.87 : size<.76 ? 1.25 : .65;
      const radius=scale>1.4?5:scale>1?2.7:2;
      const vx=Math.cos(a)*v, vy=Math.sin(a)*v, ramp=50/30;
      s.span(start,start+10,(time,paint)=>{
        const t=time-start;
        if(t<0 || t>=10)return;
        const travel=t<ramp ? t*t/(2*ramp) : t-ramp/2;
        const x=p.x+vx*travel, y=p.y+vy*travel;
        if(x>=-15 && x<=447 && y>=-15 && y<=519)
          paint('orb',hue,radius,x,y,a,v*clamp(t/ramp),0,scale,t);
      });
    }
  }

  // 用横斩前一帧的中列半径和相邻大玉的径向间距反推每颗的起点时间。
  // 未被斩到的大玉继续移动，下一次横斩仍能切到它。
  function coil(frame:number,mid:number,step:number,speed:number) {
    for(let j=-7;j<=7;j++) {
      const a=(90+12*j)*deg, v=speed*30;
      const t=s.seconds(frame-1)-(mid+j*step)/v;
      if(t<0 || t>=c.clear)continue;
      let life=16;
      for(const cut of cuts) {
        const age=s.seconds(cut)-t;
        if(age<=0 || age>=life) continue;
        const q=at(origin,a,v*age), y=q.y/unit;
        if(q.x< -25 || q.x>457 || !levels.some(h=>Math.abs(h-y)<=(d<2 ? 50 : d===2 ? 55 : 40))) continue;
        life=age;
        fragments.push({frame:cut,q,hue:d<2 || Math.abs(y-184)<=40 ? 'red':'rose'});
        break;
      }
      s.bullet(t,origin,a,v,'violet','ring',life);
    }
  }
  // 高难度每次横斩都能看到第二条快弹弧。低难度的两次横斩分别落在去程和回程。
  cuts.forEach((frame,i)=>{
    if(d<2 && i%2) return;
    const pitch=[30,22.5,18.5,30][d];
    const speed=d===3?6:4;
    coil(frame,[321,387,420,625][d],-pitch,speed);
    coil(frame,[-171,23,123,183][d],pitch,speed);
    const slow=[9,6.6,5.4,5.4][d];
    coil(frame,[106,124,132,132][d],-slow,1.2);
    coil(frame,[-52,9,38,41][d],slow,1.2);
  });
  // 碎弹始终盖在下一批大玉前面。
  for(const {frame,q,hue} of fragments) shatter(frame,q,hue);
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
// P42 四个分屏的出弹中心。坐标以 384 × 448 计，纸鹤的走位单独决定每轮朝向。
const humanSword = [
  {wave:57, open:22, count:7, radius:34, speed:1.1, pitch:12.2, step:.37, drop:.34, tip:100.7, tipSpeed:3.15,
    centers:[[122,48],[201,90],[130,47],[48,83],[133,53],[48,83],[125,47],[214,63],[129,92],[64,48],[154,74],[78,48]]},
  {wave:62, open:26, count:12, radius:36, speed:1.08, pitch:13.9, step:.41, drop:.41, tip:146.8, tipSpeed:5.38,
    centers:[[136,76],[55,47],[138,81],[56,48],[147,51],[68,90],[139,47],[64,99],[138,44],[86,100],[153,73]]},
  {wave:62, open:26, count:12, radius:36.45, speed:1.065, pitch:15.2, step:.45, drop:.45, tip:158.1, tipSpeed:5.83,
    centers:[[113,47],[198,77],[120,47],[209,49],[138,104],[70,52],[136,107],[226,101],[145,54],[238,84],[141,82]]},
  {wave:66, open:30, count:16, radius:38, speed:1.05, pitch:21.55, step:.61, drop:.616, tip:231, tipSpeed:10,
    centers:[[130,61],[53,110],[140,85],[70,47],[156,76],[74,48],[162,86],[65,82],[131,48],[212,87]]},
];

function enlightenment(c:Script,s:Score) {
  const d=c.d, fan=humanSword[d], start=183;
  // 让蓄力过程与匀速段在弹列前端连续相接。
  const lead=9.5, reachAtOpen=fan.tip+(fan.open-47)*fan.tipSpeed;
  const exponent=(fan.open-lead)*fan.tipSpeed/reachAtOpen;
  const points=fan.centers.map(([x,y])=>xy(x,y));
  const locations=(i:number)=>points[i%points.length];
  c.motion(t=>{
    const f=t*30;
    if(f<52)return mix(xy(323,392),xy(52,392),ease((f-48)/4));
    if(f<153)return mix(xy(52,392),xy(54,50),ease((f-52)/101));
    if(f<start)return mix(xy(54,50),points[0],ease((f-153)/(start-153)));
    const n=(f-start)/fan.wave, i=Math.floor(n);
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
  for(let first=start;first<30*c.clear;first+=fan.wave) {
    const p=c.boss(first/30), aim=towards(p,c.target(first/30));
    // 六列直射先展开。另三列共用这次瞄准，中列笔直，两翼从根部到尖端逐颗内收。
    // 在起手后第 47 帧量半径，按相邻帧的位移反推出弹时的位置。最前一颗单独测量。
    for(let j=0;j<fan.count;j++) {
      const tip=j===fan.count-1;
      const radius=tip ? fan.tip : fan.radius+j*(fan.pitch-fan.drop*j);
      const speed=tip ? fan.tipSpeed : fan.speed+j*fan.step;
      const spread=(45-1.5*j)*deg;
      function launch(angle:number,upper:boolean) {
        const open=fan.open-(upper?lead:0);
        const end=s.seconds(first+open);
        const reach=radius+(fan.open-47)*speed;
        // 六列先从同一颗亮芯中展开。下面三列在光团散开时才露出。
        const begin=s.seconds(first+(upper?0:open-1.5));
        s.span(begin,end,(time,paint)=>{
          if(time<begin || time>=end)return;
          const age=time-begin, ratio=age/(end-begin);
          const r=upper ? reach*ratio**exponent
            : reach-(end-time)*30*speed;
          const q=at(p,angle,r);
          paint('orb','red',5,q.x,q.y,angle,speed*30*unit,0,1.87*(upper?1:ease(ratio)),age);
        });
        s.bullet(end,at(p,angle,reach),angle,speed*30,'red','orb',14,1.87);
      }
      for(let k=0;k<6;k++) launch(aim+(105+k*30)*deg,true);
      for(const a of [aim-spread,aim,aim+spread])launch(a,false);
    }
    // 蓄力光先聚在剑尖，接着分为三团，沿各列前端散去。
    const angle=(45-1.5*(fan.count-1))*deg;
    for(let f=0;f<fan.open-2;f+=2) {
      const r=fan.tip+(f-47)*fan.tipSpeed;
      if (r<=0) s.flash(first+f,p,'red');
      else for(const a of [aim-angle,aim,aim+angle]) s.flash(first+f,at(p,a,r),'red');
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

// 六道剑。两组相差四十五度的方形剑痕先后出现。竖直两边的鳞弹排成整列一起右移，
// 其余各边的向四面散开，下一次慢镜中变白。
// 六道剑「一念无量劫」。四波一循环，剑痕都切在同一个圆上，依次画出 8、8、12、14 道，再依次亮起。
// 每道剑痕有十一个出弹点，从一端逐个推到另一端。每点放一次扇形，难度越高股数越多、越快，相邻两股差 22.5 度。
// 扇形的朝向等于出弹点离这道剑痕中点的横向距离，按弧度计。竖直剑痕的横向距离是零，所以每点都朝正右散开，
// 别的剑痕上相邻两点的朝向差得很远，看上去像乱射，其实每一轮都一样。
const points=[-113.9,-97.8,-77,-53.4,-27.1,0,27.1,53.4,77,97.8,113.9];
const cuts=[{first:2.183,n:8,step:45},{first:5.423,n:8,step:-45},{first:8.597,n:12,step:54},{first:12.014,n:14,step:360*11/14}];
const loop=13.4;
const strikes=(end:number)=>Array.from({length:12},(_,w)=>({...cuts[w%4],first:cuts[w%4].first+loop*Math.floor(w/4)})).filter(w=>w.first-2.2<end);
function realms(c:Script,s:Score) {
  const ways=[2,3,3,4][c.d], speed=[60,72,89,108][c.d];
  const p=xy(192,180);
  c.motion(()=>xy(192,176));
  for(const {first,n,step} of strikes(c.duration)) {
    s.motion.cuts.push(30*(first-1.3));
    for(let k=0;k<n;k++) {
      const normal=k*step*deg, along=normal-pi/2, foot=at(p,normal,113), start=first+.05*k;
      s.mark(30*(start-1.25),30*(start-.45),at(foot,along,-123),along,246);
      points.forEach((h,j)=>{
        const q=at(foot,along,h), birth=start+.05*j;
        s.flash(30*birth-6.5,q,'red');
        for(let i=0;i<ways;i++) s.bullet(birth,q,h*Math.cos(along)+(i-(ways-1)/2)*pi/8,speed,'rose','arrow',9,.92);
      });
    }
  }
}
