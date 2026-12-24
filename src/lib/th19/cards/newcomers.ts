import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,rad,route,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const disc=(g:Pen,r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  disc(g,r,c);
};
/** One joint of the vine. Every other joint bears a hooked thorn, on alternate sides, with a violet bud */
const joint=(stem:string,rim:string,side:number)=>(g:Pen)=>{
  if(side){
    g.fillStyle='#5a30c8b8';g.beginPath();g.ellipse(-.7,-1.7*side,1.2,.8,.4,0,tau);g.fill();
    g.fillStyle='#e8fff4';g.beginPath();g.moveTo(1.5,0);g.quadraticCurveTo(-.6,2.1*side,-3.1,3.7*side);g.quadraticCurveTo(-2.1,1.6*side,-1.2,0);g.fill();
  }
  g.fillStyle=rim;g.beginPath();g.ellipse(0,0,4.3,1.25,0,0,tau);g.fill();
  g.fillStyle=stem;g.beginPath();g.ellipse(0,0,4.2,.85,0,0,tau);g.fill();
};
/** Arrow: a broad cream head on a long olive shaft that fades towards the nock */
const arrow=(cover:boolean)=>(g:Pen)=>{
  // The feathers at the end are faint, but row on row they lay an olive cover over the heads behind
  const feather=g.createLinearGradient(-11.5,0,-3,0);
  feather.addColorStop(0,'#87853f20');feather.addColorStop(.12,'#87853fb0');feather.addColorStop(.42,'#87853f98');feather.addColorStop(1,'#87853f00');
  if(cover){g.fillStyle=feather;g.fillRect(-11.5,-2.5,9.5,5)}
  const shaft=g.createLinearGradient(-11,0,-1,0);
  shaft.addColorStop(0,'#a3a06000');shaft.addColorStop(.12,'#a3a060b0');shaft.addColorStop(1,'#c4c08a');
  g.fillStyle=shaft;g.fillRect(-11,-.55,10.6,1.1);
  const head=(k:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(2.7*k,0);g.quadraticCurveTo(1.3*k,-1.5*k,-.5*k,-2.5*k);g.quadraticCurveTo(-1.5*k,-2.2*k,-1.5*k,-.9*k);g.lineTo(-1.5*k,.9*k);g.quadraticCurveTo(-1.5*k,2.2*k,-.5*k,2.5*k);g.quadraticCurveTo(1.3*k,1.5*k,2.7*k,0);g.fill()};
  head(.92,'#8a8643b0');head(.8,'#f6f0bc');head(.56,'#fffef2');
};

export const sprites:Sprites={
  340:{radius:1.4,half:12,draw:arrow(true)},
  356:{radius:1.4,half:12,draw:arrow(false)},
  341:{radius:0,half:28,turn:'none',draw:g=>bloom(g,27,[[0,'#ffffe4'],[.45,'#fffaae'],[.7,'#f6ee70d8'],[.86,'#d8cc4060'],[1,'#b0a82000']])},
  // Fire ball: white core deep inside a dark red body
  342:{radius:3.6,half:7,turn:'none',draw:g=>{bloom(g,6.1,[[0,'#e02a20'],[.72,'#c41a18'],[.9,'#8f1012'],[.97,'#5a080cd0'],[1,'#5a080c00']]);bloom(g,4,[[0,'#fff'],[.8,'#fff8ee'],[.92,'#ffb8a0'],[1,'#e0302000']])}},
  343:{radius:0,half:13,turn:'none',draw:g=>bloom(g,12.5,[[0,'#ffeef000'],[.5,'#ffeef060'],[.75,'#fff4f2d8'],[.9,'#fff0f0a0'],[1,'#ffe0e000']])},
  // Blood drop: white in a thin dark red rim
  344:{radius:2.4,half:5,turn:'none',draw:g=>{disc(g,4.05,'#5c0c1690');disc(g,3.8,'#8c1822');disc(g,3.15,'#fffaf4')}},
  // Cursed fire: a white ball in a dark indigo rim, and round it a ragged violet flame whose tongue trails
  345:{radius:2.5,half:11,draw:g=>{
    bloom(g,7,[[0,'#7020e8'],[.62,'#6a1ce0c0'],[1,'#6010d000']]);
    const flame=(k:number,fill:string)=>{g.fillStyle=fill;g.beginPath();g.moveTo(-9.4*k,-1.8);g.bezierCurveTo(-6.6*k,-2.6*k,-4.4*k,-5.6*k,.2*k,-5.1*k);g.bezierCurveTo(6.5*k,-4.7*k,6.5*k,4.7*k,.2*k,5.1*k);g.bezierCurveTo(-3*k,5.5*k,-4.6*k,3.9*k,-5.6*k,2.5*k);g.bezierCurveTo(-6.4*k,1.5*k,-7*k,0,-9.4*k,-1.8);g.fill()};
    flame(1,'#5212d0b0');flame(.88,'#4410d2');disc(g,4,'#24104c');disc(g,3.35,'#fff');
  }},
  // The pale disc a flame condenses from, and the mist it leaves in
  346:{radius:0,half:9,turn:'none',draw:g=>bloom(g,8,[[0,'#f2dce0e8'],[.8,'#e6c8d0d8'],[.92,'#b088d080'],[1,'#7030d000']])},
  357:{radius:0,half:14,turn:'none',draw:g=>bloom(g,13.5,[[0,'#6a1cc8b0'],[.5,'#6018c890'],[1,'#5010c000']])},
  ...Object.fromEntries([1,-1,0].flatMap((side,i)=>[
    [347+[0,5,7][i],{radius:1.6,half:6,draw:joint('#a6ffc8','#4fd890',side)}],
    [348+[0,5,7][i],{radius:1.6,half:6,draw:joint('#ffffff','#c4ecd8',side)}]])),
  // Tip and tail of a vine, long thin spikes
  349:{radius:.9,half:9,draw:g=>{g.fillStyle='#62e09a';g.beginPath();g.moveTo(8,0);g.lineTo(-5,-1.25);g.lineTo(-5,1.25);g.fill();g.fillStyle='#b8ffd4';g.beginPath();g.moveTo(5,0);g.lineTo(-5,-.6);g.lineTo(-5,.6);g.fill()}},
  350:{radius:.9,half:9,draw:g=>{g.fillStyle='#f4fffa';g.beginPath();g.moveTo(-7,0);g.lineTo(4,-1.15);g.lineTo(4,1.15);g.fill()}},
  351:{radius:6,half:16,turn:'none',draw:g=>bloom(g,15,[[0,'#fff'],[.58,'#fff'],[.72,'#f0fff8a0'],[1,'#c0ffe000']])},
};

// 猿撃「モンキーマジック」. Eight rings of 2 × 33 arrows leave Son Biten four frames apart.
// Every arrow runs three legs, braking to a halt on each: straight out, then bent off
// by 39°, then by 49° more, half of them to the left and half to the right. So the
// rings weave a lattice round her. From its rim the arrows shoot off at full pace.
function monkey(no:number,end:number):Card{
  const b=new Barrage(end,14);
  const spots=[96,83,96,109,95],boss=route([[0,96,46],[30,96,62],...spots.slice(1).map((x,i)=>[236+164.5*i,x,i%2?60:61])],17);
  spots.forEach((x0,i)=>{
    const t0=79.5+164.5*i,p=boss(t0),turn=90*rad;
    b.span(t0-10,t0+11,(age,ink)=>ink(341,p.x,p.y,0,0,.98*clip((21-age)/7),.5+.85*clip(age/17)));
    for(let k=7;k>=0;k--)for(let j=0;j<33;j++)for(const side of [1,-1]){
        const shot=b.fire(t0+4*k,p.x,p.y,turn+j*tau/33,340,[{v:2.32,a:-2.32/28.5,d:28.5},{turn:39*side*rad,v:1.07,a:-1.07/36,d:36},{turn:49*side*rad,v:1.85,a:-1.85/44,d:44},{turn:-61*side*rad,v:0}],1,2),l=shot.legs[3];
        // In flight only the slim shaft shows
        if(l){shot.e=Math.min(shot.e,l.t);b.fire(l.t,l.x,l.y,l.dir,356,[{v:2.6,a:.09,d:10},{v:3.5}],1,0)}
      }
  });
  return {visit:b.visit.bind(b),boss};
}

// 三頭「ケルベロスファイア」. Three mouths open side by side, 29 units apart, the outer two
// turned 19° away. Every 4.5 frames each spits one ball straight ahead and one to either
// side, and those spread 4.6° further with every shot. All brake to a halt 66 units out,
// draw the outline of three petals there, and then race on the way they were going.
function cerberus(no:number,end:number):Card{
  const b=new Barrage(end,12),r=dice(no*31),waves=[78,259,440,621,802],spots=[[96,61],[106,57],[92,60],[101,58],[88,61]];
  const boss=route([[0,96,44],[40,96,58],...spots.slice(1).map(([x,y],i)=>[waves[i]+160,x,y-2])],22);
  waves.forEach((t0,w)=>{
    const [x0,y0]=spots[w],lean=w?r.span(-3,3):0;
    for(let m=-1;m<=1;m++){
      const x=x0+29*m,axis=90-19*m+lean,wait=m?1:14;
      for(let k=13;k>=0;k--)for(const side of k?[0,1,-1]:[0]){
        const stop=side?64:61;
        b.fire(t0+4.5*k,x,y0,(axis+side*4.6*k)*rad,342,[{v:132/stop,a:-132/stop/stop,d:stop},{v:0,d:wait},{v:0,a:.6,d:4.6},{v:2.77}],1,2);
      }
      b.span(t0-9,t0+4.5*14,(age,ink)=>{
        const f=age-9;
        if(f<0)ink(343,x,y0,0,0,.75*clip(age/3),1.1-.03*age);
        else{const q=f%4.5;ink(343,x,y0,0,0,.85*(1-q/6),1-.13*q)}
      });
    }
  });
  return {visit:b.visit.bind(b),boss};
}

// 呪血「カースドデビル」. Twelve rings of 16 drops fly out 3.5 frames apart, each ring
// turned at random against the one before. All brake evenly and stop 79 units from
// her. There violet mist gathers, and out of it every drop drifts on as a flame at 1.55, not
// straight but up to 55° off, so the round front dissolves into a drifting crowd.
function devil(no:number,end:number):Card{
  const b=new Barrage(end,10),r=dice(no*41),first=[15.7,1.9,.8,3.2,9.5,21.7,8.1,0,10,1.8,1.7,15.1];
  const spots=[[96,65],[107,56],[94,60],[82,54],[96,53],[107,61],[118,54],[107,53]],every=101.8;
  const start=(w:number)=>81.2+every*w;
  const boss=route([[0,96,46],[34,96,64],...spots.slice(1).map(([x,y],i)=>[start(i+1)-24,x,y])],20);
  spots.forEach(([x,y],w)=>{
    for(let k=0;k<12;k++){
      const t=start(w)+3.5*k,off=w?r()*22.5:first[k],v=3.5;
      if(t>=end)break;
      for(let j=0;j<16;j++){
        const a=(off+22.5*j)*rad,x1=x+78.75*cs(a),y1=y+78.75*sn(a),late=t+42.5,h=a+r.span(-55,55)*rad;
        b.fire(t,x,y,a,344,[{v,a:-v/45,d:45}],1,2,42.5);
        if(x1<10||x1>182||y1< -10)continue;
        b.span(late-7,late+13,(age,ink)=>{
          const d=1.55*Math.max(0,age-7),px=x1+d*cs(h),py=y1+d*sn(h);
          ink(357,px,py,0,0,.75*clip(age/6)*clip((20-age)/9),1);
          if(age>5)ink(346,px,py,0,0,.95*clip((age-5)/2)*clip((18-age)/5),1-.045*(age-5));
        });
        b.fire(late,x1,y1,h,345,1.55,1,8);
      }
    }
  });
  return {visit:b.visit.bind(b),boss};
}

// 執行者「脱獄ストーカー」. Fourteen thorny vines 44 frames long shoot out evenly at 4.2.
// For 121 frames each is drawn towards the player with a
// pull that never turns it sharply, so they leave the field, come round and all meet
// where the player stood. From there they run straight on and scatter again.
function stalker(no:number,end:number):Card{
  const b=new Barrage(end,60);
  // Where the player of the footage went, the frames of a cut-in left out
  const player=route([[0,96,190],[79,96,206],[92,97,200],[101,97,184],[111,97,173],[121,97,160],[136,97,149],[151,96,128],[161,97,117],[171,96,107],[186,98,107],[206,97,96],[221,97,86],[236,97,109],[246,97,141],[251,95,190],[291,96,178],[303,81,196],[321,81,204],[351,82,204],[370,88,202],[395,91,196],[405,86,145],[425,86,113],[507,87,112],[540,86,148],[600,96,163],[640,97,120],[700,100,112],[760,104,186],[830,104,176]],99);
  const spots=[[96,64],[82,70],[87,72],[100,66]],starts=[79,291,491,697];
  const boss=route([[0,96,42],[50,96,60],[270,82,66],[470,87,67],[678,100,62]],24);
  spots.forEach(([x0,y0],w)=>{
    const t0=starts[w];
    for(let j=0;j<14;j++){
      const a=j*tau/14,path:number[][]=[];
      let x=x0,y=y0,vx=4.198*cs(a),vy=4.198*sn(a);
      for(let s=0;s<250;s++){
        path.push([x,y]);
        if(s<121){
          const p=player(Math.max(0,t0+s-10)),dx=p.x-x,dy=p.y-6-y,far=Math.hypot(dx,dy)+.001,pull=2.946*Math.min(1,far/8)/far;
          vx+=.021*(pull*dx-vx);vy+=.021*(pull*dy-vy);
        }
        x+=vx;y+=vy;
      }
      const at=(s:number)=>{const k=Math.max(0,Math.min(248,Math.floor(s))),q=Math.max(0,Math.min(1,s-k)),[x1,y1]=path[k],[x2,y2]=path[k+1];return [x1+(x2-x1)*q,y1+(y2-y1)*q,x2-x1,y2-y1]};
      b.span(t0,t0+290,(age,ink)=>{
        const put=(id:number,lag:number,alpha:number,size:number)=>{
          if(age-lag<0||age-lag>248)return;
          const [px,py,u,v]=at(age-lag),q=Math.hypot(u,v)||1;
          if(px>10&&px<182&&py> -12&&py<236)ink(id,px,py,u/q,v/q,alpha,size);
        };
        put(350,42,1,1);
        for(let k=31;k>=0;k--){
          const lag=2.4+1.22*k,part=k%2?7:k%4?5:0;
          const white=clip((lag-13)/11),thin=Math.min(1,.7+lag/22,.65+(42-lag)/14);
          if(white>0)put(348+part,lag,1,thin);
          if(white<1)put(347+part,lag,1-white,thin);
        }
        put(349,1.6,1,1);
      });
    }
    b.span(t0-5,t0+47,(age,ink)=>ink(351,x0,y0,0,0,clip(age/4),1.05*clip((age+3)/8)*clip((52-age)/8)));
  });
  return {visit:b.visit.bind(b),boss,aim:player};
}

export const table:Table=[[30,30,monkey],[31,31,cerberus],[32,32,devil],[33,33,stalker]];
