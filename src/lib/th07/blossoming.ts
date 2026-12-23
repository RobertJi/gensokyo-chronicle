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
      if(u<.28||u>=7.9)return;
      const p=c.boss(now);
      const lead=180+(180+reach)*(1-(1-clamp((u-.5)/6.5))**1.84);
      const spread=4+7*ease((u-1)/5);
      for(let j=0;j<5;j++) {
        const a=mirror((lead-j*spread)*deg);
        const f=clamp(Math.min((u-.28-j*.2)*4,(7.1-u+j*.2)*5));
        if(f>0)paint('beam',wave%2?'rose':'red',11.2*f,p.x,p.y,a,0,600,1);
      }
    });
    function streams(other:boolean) {
      const n=other?3:[7,9,3,5][d];
      const step=[3,2.45,2.35,2.1][d];
      for(let frame=other?18:0;frame<(d===1?179:191);frame+=step) {
        const u=frame/30,p=c.boss(t+u);
        for(let j=0;j<n;j++) {
          const offset=(j-(n-1)/2)*[11.8,12,14,14][d];
          // 左右两束的配色每个来回互换。
          const h:Hue=j%2 ? 'cyan' : other===(wave%2===0) ? 'green' : 'gold';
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

// 生者必灭之理。四条青臂顺时针旋转着直飞出去。横向两条紫臂先快后慢，在半径 170 处连成圆环，停一停再散开。
// 大玉绕一圈后逐颗瞄准自机。
function mortality(c:Script,s:Score) {
  const d=c.d;
  for(let f=0;f<30*c.clear;f+=3.25) {
    const t=f/30, base=.12+t*1.52;
    for(let j=0;j<4;j++) {
      const a=base+j*pi/2;
      s.track(t,6,(u,paint)=>{
        const e=Math.exp(-2*u), p=at(center,a,82*u+26*(1-e));
        paint('butterfly','cyan',3.8,p.x,p.y,a,(82+52*e)*unit,0,1,u);
      });
      if(j%2)continue;
      s.track(t,6,(u,paint)=>{
        const e=Math.exp(-1.75*u), v=u-2.2;
        const p=at(center,a,174*(1-e)+(v>0?62*(v-.3*(1-Math.exp(-v/.3))):0));
        paint('butterfly','violet',3.8,p.x,p.y,a,(v>0?62*(1-Math.exp(-v/.3)):304*e)*unit,0,1,u);
      });
    }
  }
  c.repeat(134/30,t=>{
    const count=[22,30,38,44][d], out=1.75, top=[128,145,158,172][d];
    const wide=(w:number)=>8+206*(1-Math.exp(-1.25*w));
    for(let i=0;i<count;i++) {
      if(d===0&&i%5>1)continue;
      const u=i/count, time=t+u*3.83, a=(155+268*u)*deg;
      s.track(time,out,(w,paint)=>{
        const p=at(center,a,wide(w));
        paint('ring','violet',13,p.x,p.y,a,258*Math.exp(-1.25*w)*unit,0,1,w);
      });
      const p=at(center,a,wide(out)), aim=towards(p,c.target(time+out));
      s.track(time+out,6,(w,paint)=>{
        const k=clamp(w/.4), q=at(p,aim,w<.4 ? top*w*w/.8 : top*(w-.2));
        paint('ring','violet',13,q.x,q.y,aim,top*k*unit,0,1,w);
      });
    }
  },2.12);
}

// 华灵「蝶妄想」。粒弹沿十六条辐条张成锥形，蓝色中弹分快慢几层。
// 八条弯光从上一处炸开，拐弯后一起刺向当时的纸鹤，合拢处亮起光球，再开出一朵小弹花。
function pursuit(c:Script,s:Score) {
  const d=c.d, middle=xy(192,111);
  c.motion(()=>middle);
  for(let i=0;i<16;i++) for(let j=0;j<8;j++) {
    const t=.34+j*.187, a=i*tau/16;
    for(const side of j?[-1,0,1]:[0]) s.track(t,12,(u,paint)=>{
      // 三列保持固定的横向间距，锥形只跟着往外走，不会越张越开。
      const p=at(at(middle,a,37*u+19*(1-Math.exp(-u*1.7))),a+pi/2,side*j*2.7*(1-Math.exp(-u*1.4)));
      paint('orb','silver',2.2,p.x,p.y,a,39*unit,0,1.32,u);
    });
  }
  function blueTime(i:number) {
    const first=[67,97,127,166,194,222,264,291,316,363];
    return (i<first.length?first[i]:363+Math.max(0,Math.min(6,i-9))*24+Math.max(0,i-15)*21)/30;
  }
  const n=[12,20,16,20][d], layers=[[1],[1,1.29],[1,1.53],[1,1.25,1.53]][d];
  for(let t=blueTime(0),i=0;t<c.clear;i++,t=blueTime(i)) layers.forEach((k,layer)=>{
    for(let j=0;j<n;j++) {
      const a=pi/2+(j+i%2*.5+layer/layers.length)*tau/n;
      s.track(t,7,(u,paint)=>{
        const p=at(middle,a,k*(76*u+4.5*u*u));
        paint('orb','blue',5,p.x,p.y,a,k*(76+9*u)*unit,0,1.9,u);
      });
    }
  });
  let from=middle;
  for(let t=1.62,i=0;t<c.clear;t+=[1.62,4.92,8.12,11.45][i+1]-[1.62,4.92,8.12,11.45][i]||3.3,i++) {
    const start=from, to=c.target(t+.2), meet=1.4;
    from=to;
    s.lines.push((now,paint)=>{
      const u=now-t;
      if(u<0 || u>=meet+.12)return;
      for(let j=0;j<8;j++) {
        const out=at(start,j*pi/4+pi/8,150);
        const spot=(w:number)=>{
          const k=clamp(w/meet), m=k*k*(1.6-.6*k), e=1-m;
          return {x:e*e*start.x+2*e*m*out.x+m*m*to.x, y:e*e*start.y+2*e*m*out.y+m*m*to.y};
        };
        let p=spot(u);
        for(let q=1;q<=5;q++) {
          const b=spot(u-q*.055), len=Math.hypot(p.x-b.x,p.y-b.y);
          if(len>1)paint('beam','silver',[3.4,3.2,2.8,2.2,1.4][q-1],b.x,b.y,towards(b,p),0,len,1);
          p=b;
        }
      }
    });
    s.track(t+meet+.1,.62,(u,paint)=>{
      const k=Math.min(1,u*7);
      paint('ring','red',44*k,to.x,to.y,0,0,0,1,u);
    });
    for(let ring=0;ring<6;ring++) {
      const petals=ring<3, m=petals?8:16;
      for(let j=0;j<m;j++) {
        const a=petals ? j*pi/4 : (Math.floor(j/2)+.5)*pi/4+(j%2?1:-1)*[.12,.2,.17][ring-3];
        const reach=[16,30,44,48,61,72][ring];
        s.track(t+meet+.72,.98,(u,paint)=>{
          const p=at(to,a,reach*(.45+.55*Math.sin(pi*clamp(u/.98))));
          paint('orb',petals?'cyan':'orange',2.6,p.x,p.y,a,60*unit,0,1.1,u);
        });
      }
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
    // 每朵蝶随圆环展开，到点后朝固定的偏角拆成一串八只。串上各只速度不同，之后都走直线。
    const split=2.32;
    const star=(p:XY,n:number,h:Hue,grow:number,phase:number,spin:number,sides:number[])=>{
      const r=(u:number)=>24*(1-Math.exp(-3*u))+grow*u;
      for(let i=0;i<n;i++) {
        const turn=(u:number)=>phase+i*tau/n+spin*(split-u);
        s.track(t,split,(u,paint)=>{
          // 八只蝶叠成一朵，越往外越松散，到点才拆开。
          const a=turn(u), open=clamp(u/split);
          for(const [x,y] of sides.length>1 ? [[0,0],[-5,-8],[-5,8]] : [[0,0],[-7,-5],[-7,5]]) {
            const k=at(at(p,a,r(u)+x*open),a+pi/2,y*open);
            paint('butterfly',h,3.8,k.x,k.y,a,unit*grow,0,1,u);
          }
        });
        const a=turn(split), q=at(p,a,r(split));
        for(const side of sides)for(let j=0;j<8;j++)s.ray(t+split,q,a+side*.66,34+35*j,h,'butterfly',9);
      }
    };
    star(xy(192,109),14,'blue',36,pi/2,0,[-1,1]);
    if(d>=1)for(const side of [-1,1])star(xy(192+112*side,128),10,'gold',35,side<0?-.21:pi+.21,side<0?.42:-.42,[-side]);
    if(d>=2)for(const side of [-1,1])star(xy(192+58*side,151),d===2?6:8,'green',35,side<0?-.21:pi+.21,side<0?.3:-.3,[-side]);
    // 紫蝶的半环交替出现，一路外飞，飞到半途起不断朝自机抛出新的蝶。
    for(let j=0;j<5;j++) {
      const source=t+(d?2.26:2.05)+j*(d?.97:1.1), p=c.boss(source);
      const sign=wave%2?-1:1;
      const n=18+d, hue='violet';
      for(let i=0;i<n;i++) {
        const a=pi/2+sign*((i/(n-1)-.5)*pi+pi*((d?.89:.8)+j*.51));
        s.ray(source,p,a,49,hue,'butterfly',4.6);
        for(let m=0;m<[4,6,6,7][d];m++){
          const f=source+2.6+i/n*.45+m*.16;
          if(f>=c.clear)break;
          const q=at(p,a,49*(f-source));
          s.ray(f,q,towards(q,c.target(f)),d?150+d*8:140,hue,'butterfly',2.9);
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
  // 蝶弹排成一个朝向自机的人字，越靠外越快，一齐减速停住。
  // 停住后每只先拆成几只慢慢散开，再各自拉成一串。
  c.repeat(3.45,(t,wave)=>{
    const p=c.boss(t), focus=towards(p,c.target(t));
    const h=wave%2?'blue':'violet', brake=1.4, second=3.95;
    const first=[2,2,3,3][d], chain=[2,3,4,5][d]+(wave>4?1:0);
    for(const sign of [-1,1])for(let i=1;i<=7;i++){
      const a=focus+sign*.82;
      s.track(t,brake,(u,paint)=>{
        const q=at(p,a,61*i*(1-(1-u/brake)**2));
        paint('butterfly',h,3.8,q.x,q.y,a,2*61*i*(1-u/brake)/brake*unit,0,1,u);
      });
      const node=at(p,a,61*i), base=c.random()*tau;
      if(node.x<-20||node.x>452||node.y>520)continue;
      for(let m=0;m<first;m++){
        const b=base+m*tau/first+c.spread(.7);
        const drift=(u:number)=>({x:node.x+46*unit*Math.cos(b)*(1-Math.exp(-u*1.1)),y:node.y+unit*(46*Math.sin(b)*(1-Math.exp(-u*1.1))+7*u)});
        const life=second-brake+c.spread(.3);
        s.track(t+brake,life,(u,paint)=>{
          const q=drift(u);
          paint('butterfly',h,3.8,q.x,q.y,b,46*1.1*Math.exp(-u*1.1)*unit,0,1,u);
        });
        const q=drift(life), dir=pi/2+c.spread(pi*1.25);
        for(let k=0;k<chain;k++){
          const v=26+k*17, rush=70+k*46;
          s.track(t+brake+life,8,(u,paint)=>{
            const o=at(q,dir,v*u+(rush-v)*(1-Math.exp(-2.6*u))/2.6);
            paint('butterfly',h,3.8,o.x,o.y,dir,(v+(rush-v)*Math.exp(-2.6*u))*unit,0,1,u);
          });
        }
      }
    }
  },2.64);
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
      const a=pi/2+(i+.5)*tau/lasers, p=at(center,a,67);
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
            const turn=spin*(c.d===3 ? (layer%2?-1:1) : 1-.45*layer), dir=a+turn*(1-Math.exp(-u*1.2));
            const v=41+w*6;
            const length=12+v*u+18*u*u;
            const q=at(center,dir,length);
            const angle=dir+Math.atan2(length*turn*1.2*Math.exp(-u*1.2),v+36*u);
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
    // 红色大玉三圈叠在一起推出去，到半径 150 附近两圈突然加速，剩下一圈慢慢跟上。
    if(d>=2)for(let j=0;j<3;j++)for(let i=0;i<24;i++) {
      const a=(i+(j?0:.5))*tau/24;
      s.track(t+5.7,5,(u,paint)=>{
        const w=Math.max(0,u-1.7);
        const r=(u<1.7 ? 34+20*u+26*u*u : 143+80*w)+j*4+[0,55,107][j]*w*w;
        const p=at(center,a,r), v=(u<1.7 ? 20+52*u : 80)+2*[0,55,107][j]*w;
        paint('ring','red',13,p.x,p.y,a,v*unit,0,1,u);
      });
    }
  },0);
}
