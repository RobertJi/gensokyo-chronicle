import { clamp, ease, pi, tau, polar, towards, type Brush, type Hue, type Script, type Shape, type XY } from '../th06/chart.ts';

// 同屏片源的单格是 192 × 224。这里用 384 × 448 描述几何形状，最后换成播放器坐标。
const unit = 432 / 384, deg = Math.PI / 180;
const xy = (x:number,y:number) => ({x:x*unit,y:y*unit});
const at = (p:XY,a:number,d:number) => polar(p,a,d*unit);
const mix = (p:XY,q:XY,k:number) => ({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k});
const center = xy(192,96);
type Track = (age:number,paint:Brush)=>void;
function score(c:Script) {
  const slots: Track[][] = Array.from({length:c.duration+1},()=>[]);
  const lines: Track[]=[];
  function track(t:number,life:number,fn:Track) {
    const emit:Track=(s,paint)=>{ if(s>=t && s<t+life)fn(s-t,paint); };
    for(let i=Math.floor(t);i<=t+life;i++)slots[i]?.push(emit);
  }
  c.effects.push((s,paint)=>{
    for(const fn of lines)fn(s,paint);
    const visible:Brush=(kind,h,r,x,y,...args)=>{
      const pad=kind==='ring'?36:17;
      if(x>=-pad && x<432+pad && y>=-pad && y<504+pad)paint(kind,h,r,x,y,...args);
    };
    for(const fn of slots[Math.floor(s)]??[])fn(s,visible);
  });
  function ray(t:number,p:XY,a:number,v:number,h:Hue,kind:Shape='butterfly',life=7,size=1) {
    const r=kind==='ring'?13:kind==='orb'&&size>1.5?5:kind==='butterfly'?3.8:2.6;
    const vx=v*unit*Math.cos(a),vy=v*unit*Math.sin(a);
    track(t,life,(u,paint)=>paint(kind,h,r,p.x+vx*u,p.y+vy*u,a,v*unit,0,size,u));
  }
  return {track,ray,lines};
}
type Score = ReturnType<typeof score>;

export function blossoming(c:Script) {
  c.motion(()=>center);
  const s=score(c);
  switch(Number(c.id.slice(5))) {
    case 93: homeland(c,s); break;
    case 97: mortality(c,s); break;
    case 105: hirokawa(c,s); break;
    case 109: sakura(c,s); break;
    case 113: resurrection(c,s); break;
    default: pursuit(c,s);
  }
}

// 亡我乡。光束从左侧掠过头顶，扫到右下后停顿。下一组关于场地中轴对称。
function homeland(c:Script,s:Score) {
  const d=c.d, hard=d>=2, cycle=7.5;
  c.motion(t=>{
    const u=t%cycle,side=Math.floor(t/cycle)%2?-1:1;
    return xy(192+side*(-22+44*ease((u-1.6)/2.6)),64+16*ease((u-3.8)/2.1)-16*ease((u-6.5)/1));
  });
  c.repeat(cycle,(t,wave)=>{
    const mirror=(a:number)=>wave%2?pi-a:a;
    const reach=(d===0?45:90)+wave*(d>=2?1.4:3.2);
    s.lines.push((now,paint)=>{
      const u=now-t;
      if(u<.28||u>=7.62)return;
      const p=c.boss(now);
      const lead=180+(180+reach)*(1-(1-clamp((u-.5)/6.5))**1.84);
      const spread=4+7*ease((u-1)/5);
      for(let j=0;j<5;j++) {
        const a=mirror((lead-j*spread)*deg);
        const f=clamp(Math.min((u-.28-j*.2)*4,(7.56-u-j*.083)*5));
        if(f>0)paint('beam',wave%2?'rose':'red',11.2*f,p.x,p.y,a,0,600,1);
      }
    });
    function streams(other:boolean) {
      const n=other?3:[7,7,3,5][d];
      const step=[3,2.45,2.35,2.1][d];
      for(let frame=other?18:0;frame<(d===1?179:191);frame+=step) {
        const u=frame/30,p=c.boss(t+u);
        for(let j=0;j<n;j++) {
          const offset=(j-(n-1)/2)*[11.8,12,14,14][d];
          const h=other?(j%2?'cyan':'green'):(j%3===1?'gold':'cyan');
          const base=other ? -7+u*29 : (d===1?165:173)-u*(d===1?17:21);
          const a=mirror((base+offset+5*Math.sin(4.3*u+.6*j))*deg);
          const speed=[78,94,123,139][d]+c.spread(13);
          s.ray(t+u,p,a,speed,h,'arrow',7,.98);
        }
      }
    }
    streams(false);
    if(hard)streams(true);
  },0);
}

// 生者必灭之理。五臂风车连续旋转，外围的大玉从弧线上逐颗瞄准。
function mortality(c:Script,s:Score) {
  const d=c.d;
  for(let f=0;f<30*c.clear;f+=3.3) {
    const t=f/30;
    for(let j=0;j<5;j++) {
      const a=j*tau/5-t*.96+1.13;
      const h=j%2?'blue':'violet';
      for(const side of [0,1]) {
        const v=side?74:91;
        s.ray(t,center,a+side*.06,v,h,'butterfly',6);
      }
    }
  }
  c.repeat(134/30,t=>{
    const count=[22,30,38,44][d];
    for(let i=0;i<count;i++) {
      const u=i/count, time=t+u*3.83;
      const a=pi*1.21-u*1.37*pi;
      const p=at(center,a,164);
      s.ray(time,p,towards(p,c.target(time)),[163,171,182,194][d],'violet','ring',4);
    }
  },3.18);
}

// 华灵。起手的粒弹沿十八条辐条分开，蓝色中弹每轮有不同的层数和初速。
function pursuit(c:Script,s:Score) {
  const d=c.d;
  for(let i=0;i<18;i++) for(let j=0;j<13;j++) {
    const t=.34+j*.109;
    const a=i*tau/18+pi/18;
    for(const side of [-1,1]) {
      const dir=a+side*Math.max(0,j-4)*.0095;
      s.track(t,12,(u,paint)=>{
        const r=37*u+19*(1-Math.exp(-u*1.7));
        const p=at(center,dir,r);
        paint('orb','silver',2.2,p.x,p.y,dir,39*unit,0,1.32,u);
      });
    }
  }
  function blueTime(i:number) {
    const first=[72,102,132,171,199,227,270,295,321,368];
    return (i<first.length?first[i]:368+Math.max(0,Math.min(6,i-9))*24+Math.max(0,i-15)*21)/30;
  }
  for(let t=2.37,i=0;t<c.clear;i++,t=blueTime(i)) {
    const n=d?20:12;
    for(let layer=0;layer<d+1;layer++) {
      const q=layer/(d||1),v=86+34*q;
      for(let j=0;j<n;j++)s.ray(t,center,j*tau/n+pi/2+(i%2+q)*pi/n,v,'blue','orb',6,1.9);
    }
  }
  // 发光的蝶先停留，再朝上一拍的纸鹤位置飞。八片翼的亮线在移动时收拢。
  let p=c.target(6.1);
  for(let t=6.1,i=0;t<c.clear;t+=1.67,i++) {
    const from=p, to=c.target(t+1.28);
    const a=towards(from,to);
    s.lines.push((now,paint)=>{
      const u=now-t;
      if(u<0 || u>=1.67)return;
      const moving=ease((u-1.18)/.49);
      const pos=mix(from,to,moving*.83);
      const r=clamp((u-.42)*2.1);
      for(let j=0;j<8;j++){
        const b=a+pi+(j-3.5)*(.25+.535*(1-Math.sin(pi*moving)));
        const q=at(pos,b,14);
        const len=(30+68*Math.sin(pi*moving))*r;
        if(len>0)paint('beam','silver',3.1*r,q.x,q.y,b,0,len*unit,1);
      }
    });
    p=mix(from,to,.83);
    for(let j=0;j<8;j++)for(let m=0;m<=d;m++){
      const b=j*pi/4+i*.48;
      const q=at(from,b,14+m*10);
      s.ray(t+.05+m*.05,q,b,58,'rose','butterfly',.61,.91);
    }
  }
}

// 埋骨于弘川。五个发射中心各自先抱成环，沿圆周展开，随后折成星角。
function hirokawa(c:Script,s:Score) {
  const d=c.d, cycle=205/30;
  c.motion(t=>{
    const u=t%cycle, side=Math.floor(t/cycle)%2?-1:1;
    return xy(192+side*73*(ease((u-1.45)/1)-ease((u-4.45)/1.46)),96);
  });
  c.repeat(cycle,(t,wave)=>{
    const origin=xy(192,96);
    const star=(p:XY,n:number,h:Hue,radius:number,phase:number)=>{
      for(let i=0;i<n;i++) {
        const a=phase+i*tau/n;
        for(const side of [-1,1])for(let j=0;j<8;j++) {
          const offset=j/8;
          const b=a+side*(n===16?.52:.72);
          const trigger=2.39;
          // 同一星角的两条边共用一个顶点。最外端先与相邻角相接，继续飞行后才会交叉。
          const q=at(p,a,radius);
          s.track(t,trigger,(u,paint)=>{
            const phase=u/trigger;
            const spread=Math.sin(phase*pi);
            const ang=a+side*offset*.22*spread;
            const r=(radius+spread*27*(offset-.5))*phase;
            const k=at(p,ang,r);
            paint('butterfly',h,3.8,k.x,k.y,ang,unit*radius/trigger,0,1,u);
          });
          const v=53+offset*(n===16?330:373);
          s.track(t+trigger,2.7,(u,paint)=>{
            const elapsed=Math.max(0,u-.27), extra=clamp(elapsed*10);
            const r=v*u+135*extra*(elapsed-.05*extra);
            const k=at(q,b,r);
            paint('butterfly',h,3.8,k.x,k.y,b,unit*(v+135*extra),0,1,u);
          });
        }
      }
    };
    star(origin,16,'blue',124,0);
    if(d>=1)for(const side of [-1,1])star(xy(192+112*side,112),8,'gold',99,pi/8);
    if(d>=2)for(const side of [-1,1])star(xy(192+54*side,129),d===2?7:9,'green',96,0);
    // 弧形弹列沿两侧交替出现，瞄准点在每次出弹时读取。
    for(let j=0;j<5;j++) {
      const source=t+(d?2.26:2.05)+j*(d?.97:1.1), p=c.boss(source);
      const sign=wave%2?-1:1;
      const n=18+d;
      for(let i=0;i<n;i++) {
        const a=pi/2+sign*((i/(n-1)-.5)*pi+pi*((d?.89:.8)+j*.51));
        const trigger=source+(d?3.14:3.1)+i/n*.32;
        const q=at(p,a,154);
        s.ray(source,p,a,154/(trigger-source),'violet','butterfly',trigger-source);
        for(let m=0;m<3;m++){
          const f=trigger+m*.098;
          s.ray(f,q,towards(q,c.target(f)),d?235+d*15:200,'violet','butterfly',2.9);
        }
      }
    }
  },0);
}

// 完全墨染的樱花。开花时大玉先重叠成白环，再分成不同速度的同心圆。
function sakura(c:Script,s:Score) {
  const d=c.d, cycle=10.6;
  const positions=[xy(192,96),xy(247,64),xy(156,36),xy(88,74),xy(192,34),xy(264,40),xy(185,88)];
  c.motion(t=>{
    const u=Math.max(0,(t-2.47)/2.65), i=Math.floor(u);
    return mix(positions[i%7],positions[(i+1)%7],ease((u-i)/.55));
  });
  c.repeat(cycle,(t,wave)=>{
    if(wave && d<2)return;
    const p=c.boss(t), n=wave ? [0,0,16,20][d] : [24,32,38,44][d];
    for(let i=0;i<n;i++) {
      const a=(i+(d>=2&&!wave?.5:0))*tau/n+pi/2;
      for(let j=0;j<5;j++){
        const v=86+j*24;
        s.track(t,5.8,(u,paint)=>{
          const r=wave?70*Math.min(2.28,u)+Math.max(0,u-2.28)*v:
            u<2.1?13+39*u+23*u*u+j*1.85*u*u:196.33+j*8.16+(u-2.1)*v;
          const q=at(p,a,r);
          paint('ring','violet',13,q.x,q.y,a,(wave?(u<2.28?70:v):u<2.1?39+(46+3.7*j)*u:v)*unit,0,1,u);
        });
      }
    }
  },0);
  c.repeat(1.325,(t,wave)=>{
    const p=c.boss(t), focus=towards(p,c.target(t));
    for(const sign of [-1,1])for(let i=0;i<10;i++){
      const f=t+i*.065;
      const dir=focus+sign*(1.4-i*.147);
      const h=wave%2?'blue':'violet';
      const v=163+i*3;
      const tip=at(p,dir,122);
      const wait=122/v;
      s.ray(f,p,dir,v,h,'butterfly',wait);
      const n=(d<2?1:2)+Math.floor(Math.min(wave,12)/5);
      for(let m=0;m<n;m++){
        const a=focus+sign*((i-5)*.161+m*.074+.08*Math.sin(i*2+wave));
        const speed=171+25*m;
        s.track(f+wait,7,(u,paint)=>{
          const tail=[28,34,39,46][d];
          const length=u*tail+(speed-tail)*(1-Math.exp(-1.4*u))/1.4;
          const q=at(tip,a,length);
          paint('butterfly',h,3.8,q.x,q.y,a,(tail+(speed-tail)*Math.exp(-1.4*u))*unit,0,1,u);
        });
      }
    }
  },2.68);
  for(let t=7.75;t<c.clear;t+=.17/(1+.075*t)) {
    const p=c.boss(t);
    for(let j=0;j<3;j++)s.ray(t,p,pi/2+c.spread(pi*1.16),70+c.random()*77,'rose','grain',6,.87);
  }
}

// 反魂蝶。耐久符没有自机射击。每组先蓝紫、再红，固定光束从六向逐轮增加。
function resurrection(c:Script,s:Score) {
  const d=c.d;
  c.repeat(207/30,(t,w)=>{
    if(c.singlePass&&w>=10)return;
    const lasers=6+2*w;
    for(let i=0;i<lasers;i++){
      const a=tau*i/lasers, p=at(center,a,67);
      s.lines.push((now,paint)=>{
        const u=now-t;
        if(u<0||u>5.34)return;
        const k=clamp(Math.min((u-1.18)*2.3,(5.34-u)*1.4));
        paint(k?'beam':'guide',i%2?'cyan':'rose',k*5.9,p.x,p.y,a,0,495,1);
      });
    }
    function redBloom(start:number,n:number,layers:number,spin:number,phase:number) {
      for(let layer=0;layer<layers;layer++) {
        const birth=t+start+layer*.127;
        for(let i=0;i<n;i++){
          const a=tau*i/n+phase;
          s.track(birth,4.65,(u,paint)=>{
            const dir=a+spin*(1-Math.exp(-u*1.2));
            const v=41+w*6;
            const length=12+v*u+18*u*u;
            const q=at(center,dir,length);
            const angle=dir+Math.atan2(length*spin*1.2*Math.exp(-u*1.2),v+36*u);
            paint('butterfly','red',3.8,q.x,q.y,angle,(v+36*u)*unit,0,1,u);
          });
        }
      }
    }
    // P55 蓝紫两色相隔五帧，方位相差半列。每色三层，在半径约 150 处
    // 分成沿同一方向运动的三种速度。分开前只画一次白芯。
    const n=(d===0?20:28)+3*w, phase=(d===0?6:2.35)*deg;
    for(let layer=0;layer<6;layer++) {
      const start=t+layer*5/30, hue=layer%2?'violet':'blue';
      for(let i=0;i<n;i++) {
        const a=tau*i/n+phase+(layer%2)*pi/n;
        s.track(start,6,(u,paint)=>{
          const f=u*30, dt=f-64;
          function emit(radius:number,v:number) {
            const p=at(center,a,radius);
            if(p.x>=-20 && p.x<=452 && p.y>=-20 && p.y<=524)
              paint('butterfly',hue,3.8,p.x,p.y,a,v*30*unit,0,1,u);
          }
          if(dt<0) emit(3+1.1*f+.0187*f*f,1.1+.0374*f);
          else {
            const tail=Math.exp(-dt/28);
            emit(150+2.5*dt+21*(1-tail),2.5+.75*tail);
            for(const k of [.092,.194]) emit(150+3.2*dt+k*dt*dt,3.2+2*k*dt);
          }
        });
      }
    }
    for(let j=0;j<4;j++){
      const count=(d===3?28:d===2?36:32)+[0,0,6,8][j];
      redBloom(2.84+j*.55,count,d===3?4:2,(j%2?1:-1)*.24,(j+.5)*pi/count);
    }
    if(d>=2)for(let j=0;j<3;j++)for(let i=0;i<24;i++) {
      const a=(i+.5)*tau/24;
      s.ray(t+5.58+j*.1,center,a,75+j*9,'red','ring',5);
    }
  },0);
}
