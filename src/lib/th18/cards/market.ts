import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,ease,rad,roam,route,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../art.ts';
import type {Table} from '../engine.ts';

type Pen=CanvasRenderingContext2D;
const disc=(g:Pen,r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
/** Small ball: a white core that shades into a deep rim */
const pearl=(tint:string,rim:string)=>({radius:2.1,half:5,draw:(g:Pen)=>{
  const c=g.createRadialGradient(0,0,0,0,0,3.7);
  for(const [at,shade] of [[0,'#fff'],[.5,'#fff'],[.66,tint],[.8,rim],[.9,rim+'b0'],[1,rim+'00']] as const)c.addColorStop(at,shade);
  disc(g,3.7,c);
}});

/** The seven colours these bullets come in, from violet to red */
const bow=['#e23cff','#7a6cff','#3fd8f4','#46e07c','#f4e23c','#ffa53c','#ff4a4a'];
/** Drop: a small white kite with a sharp tail and a faint coloured hem */
const drop=(tint:string)=>({radius:1.3,half:5,draw:(g:Pen)=>{
  const shape=(k:number,fill:string)=>{
    g.fillStyle=fill;g.beginPath();g.moveTo(-3.7*k,0);g.quadraticCurveTo(-1.3*k,-.8*k,.3*k,-2.2*k);
    g.quadraticCurveTo(1.7*k,-1.7*k,2.7*k,0);g.quadraticCurveTo(1.7*k,1.7*k,.3*k,2.2*k);g.quadraticCurveTo(-1.3*k,.8*k,-3.7*k,0);g.fill();
  };
  shape(1.08,tint+'80');shape(.98,'#fff');shape(.98,tint+'38');shape(.68,'#fff');
}});

/** Seed: a slim white grain in one of the seven colours */
const seed=(tint:string)=>({radius:1.25,half:5,draw:(g:Pen)=>{
  const grain=(w:number,h:number,fill:string)=>{
    g.fillStyle=fill;g.beginPath();g.moveTo(-w,0);g.bezierCurveTo(-w*.6,-h*1.25,w*.6,-h*1.25,w,0);g.bezierCurveTo(w*.6,h*1.25,-w*.6,h*1.25,-w,0);g.fill();
  };
  grain(3.7,1.95,'#14082680');grain(3.45,1.7,tint);grain(3.1,1.42,'#ffffffb0');grain(2.6,1.05,'#fff');
}});
/** Diamond: a white lozenge, the brick of the walls */
const brick=(g:Pen)=>{
  for(const [k,fill] of [[1.15,'#1e7f96a0'],[1,'#d8fbff'],[.72,'#fff']] as const){
    g.fillStyle=fill;g.beginPath();g.moveTo(2.9*k,0);g.lineTo(0,2*k);g.lineTo(-2.9*k,0);g.lineTo(0,-2*k);g.fill();
  }
};
/** Yin-yang orb, a coin that is seen aslant once it flies (squash below 1) */
const taiji=(squash:number)=>(g:Pen)=>{
  g.save();g.scale(1,squash);
  const c=g.createRadialGradient(0,0,0,0,0,11);
  for(const [at,shade] of [[0,'#fff'],[.72,'#f6ecff'],[.9,'#d9b8f4'],[1,'#a566d800']] as const)c.addColorStop(at,shade);
  disc(g,11,c);
  g.fillStyle='#6a2fb0';g.beginPath();g.arc(0,0,8.6,-.2,2.5);g.arc(-3.4,2.6,4.3,2.5,-.65);g.quadraticCurveTo(3.4,-2.6,8.4,-1.7);g.fill();
  g.fillStyle='#8f55d0';g.beginPath();g.arc(-3.9,-3.6,1.5,0,tau);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(4.4,3.4,1.4,0,tau);g.fill();
  g.restore();
};
/** Shard: a broad white blade, its feathers sea green */
const shard=(g:Pen)=>{
  const blade=(k:number,fill:string|CanvasGradient)=>{
    g.fillStyle=fill;g.beginPath();g.moveTo(6.6*k,0);g.quadraticCurveTo(1*k,-2.7*k,-4.6*k,-2.5*k);
    g.quadraticCurveTo(-6.2*k,0,-4.6*k,2.5*k);g.quadraticCurveTo(1*k,2.7*k,6.6*k,0);g.fill();
  };
  const c=g.createLinearGradient(-6,0,6.6,0);
  for(const [at,shade] of [[0,'#17b6a4'],[.26,'#4ed8c8'],[.4,'#effffb'],[1,'#fff']] as const)c.addColorStop(at,shade);
  blade(1.08,'#0f3c50b0');blade(1,c);
};

export const sprites:Sprites={
  320:pearl('#ffe2da','#c8202a'),
  321:pearl('#f0e0ff','#6a35a8'),
  ...Object.fromEntries(bow.map((tint,i)=>[322+i,drop(tint)])),
  ...Object.fromEntries(bow.map((tint,i)=>[329+i,seed(tint)])),
  336:{radius:1.5,half:5,draw:brick},
  337:{radius:7,half:12,draw:taiji(1)},
  338:{radius:5,half:12,draw:taiji(.55)},
  339:{radius:1.9,half:8,draw:shard},
};

/** The player's round through a closed list of [x, y], one stop every gap frames */
const lap=(stops:number[][],gap:number,from:number,lead:number[][]=[])=>(f:number):Point=>{
  const s=Math.max(0,(f-from)/gap),i=Math.floor(s),q=s-i,n=stops.length;
  const at=(k:number)=>lead[k]??stops[k%n],[a,b]=at(i),[c,d]=at(i+1);
  return {x:a+(c-a)*q,y:b+(d-b)*q};
};
// These rings follow the player, so their shapes only come out right when the
// player keeps moving round them as in the footage.
const rounds=[
  lap([[53,160],[84,160],[109,155],[154,137],[154,147],[150,163],[105,181],[38,157],[34,157]],20,60),
  lap([[40,162],[67,169],[88,157],[143,130],[144,135],[145,150],[131,192],[69,186],[38,152]],20,60),
  lap([[15,134],[24,162],[60,214],[110,180],[140,140],[144,140],[152,160],[148,186],[143,204],[114,208],[72,182],[32,136],[25,131],[24,160],[32,206],[92,202],[134,149],[139,151],[146,172],[147,190],[140,211],[96,210],[55,180],[17,121],[15,126]],20.4,60,[[54,141],[54,155],[66,190],[105,170]]),
  lap([[40,140],[40,170],[50,195],[104,202],[138,143],[151,148],[151,168],[151,186],[137,205],[93,207],[60,170],[42,130]],20,60,[[96,156],[122,154],[146,148],[157,144],[155,150],[150,166],[134,177],[94,170],[76,155],[56,132],[44,125]]),
];

// 「バレットマーケット」, 「密度の高いバレットマーケット」, 「弾幕自由市場」. Every wave opens
// two rings of radius 64 that close by .2 a frame, one round her and one round
// the player. After 36 frames they trade places: the player's ring gathers speed
// towards her and passes through, and her own ring hunts the player, on Easy
// for 100 frames, on Normal for 250, on Hard and Lunatic without end.
function market(no:number,end:number):Card{
  const d=no-69,r=dice(no*31),spans=new Barrage(end),aim=rounds[d];
  const every=[90,90,85,80][d],own=[11,16,24,32][d],yours=[11,16,24,26][d],hunt=[100,250,1e9,1e9][d];
  const boss=(f:number):Point=>({x:96+(d<3||f<60?0:f<180?24-24*cs((f-60)*tau/240):48*cs((f-180)*tau/240)),y:64});
  const goal=Array.from({length:Math.ceil(end)+2},(_,f)=>aim(f));
  const steps=36;
  function ring(t0:number,c:Point,n:number,id:number,home:Point|null){
    const from=r()*tau;
    for(let j=0;j<n;j++){
      const u=cs(from+j*tau/n),w=sn(from+j*tau/n),path=[c.x+64*u,c.y+64*w];
      let [x,y]=path,vx=-.2*u,vy=-.2*w,gx=0,gy=0,been=false;
      const last=Math.min(home?600:1e9,end-t0+1);
      for(let s=0;s<last;s++){
        if(home){
          if(s===steps){const q=Math.hypot(home.x-x,home.y-y);gx=.015*(home.x-x)/q;gy=.015*(home.y-y)/q}
          if(s>=steps&&s<steps+120){vx+=gx;vy+=gy}
        }else if(s>=steps&&s<steps+hunt){
          const p=goal[t0+s],X=p.x-x,Y=p.y-y,q=Math.hypot(X,Y)+1e-6;
          vx+=.0161*(1.494*X/q-vx);vy+=.0161*(1.494*Y/q-vy);
        }else if(s>=steps&&s<steps+hunt+30){
          // Released: straight on, up to two units a frame within a second
          const v=Math.hypot(vx,vy)+1e-6,k=1+(2-v)/v/(steps+hunt+30-s);vx*=k;vy*=k;
        }
        x+=vx;y+=vy;path.push(x,y);
        const inside=x> -6&&x<198&&y> -6&&y<230;
        if(inside)been=true;else if(been&&s>steps+(home?60:hunt))break;
      }
      const m=path.length/2-1;
      spans.span(t0,t0+m,(age,ink)=>{
        const i=Math.min(m-1,Math.floor(age)),q=age-i,born=clip((age+1)/7);
        ink(id,path[2*i]+(path[2*i+2]-path[2*i])*q,path[2*i+1]+(path[2*i+3]-path[2*i+1])*q,1,0,born*born,2-born);
      });
    }
  }
  for(let t=60;t<end;t+=every){
    ring(t,boss(t),own,320,null);
    ring(t,goal[t],yours,321,boss(t+steps));
  }
  return {visit:spans.visit.bind(spans),boss,aim};
}

// 「虹人環」, a timeout. She leaves the field and circles it, one turn in 360 frames
// and then one turn back. All the while she sends volleys of seven drops, one a
// frame, from every bearing within 120° of her own towards the middle, where
// they cross and fly out again. The only calm lies opposite her. The pause
// between volleys shrinks by half a frame at a time.
function halo(no:number,end:number):Card{
  const b=new Barrage(end,6),d=no-73,r=dice(no*37),x=96,y=112,far=150;
  const pass=[1.292,1.435,1.435,1.684][d],a=[.0025,.0067,.0067,.015][d],top=[1.5,2,2,3][d];
  const slow=Math.sqrt(pass*pass-150*a),lag=(pass-slow)/a,first=[133.7,131.7,131.7,128.6][d]-lag;
  const pause=[20,15,7.5,5][d],least=[15,5,3.5,2.5][d],every=[90,45,150,240][d];
  const bearing=(f:number)=>{const s=Math.max(0,f-first-5.3)%720;return 270+Math.min(s,720-s)};
  for(let s=0;first+s<end;s+=Math.max(least,pause-(s?.5+.5*Math.floor((s-pause+2)/every):0)))for(let j=0;j<7;j++){
    const t=first+s+j,h=(bearing(t)+120-40*j)*rad;
    b.fire(t,x+far*cs(h),y+far*sn(h),h+Math.PI+r.span(-1,1)*rad,322+j,[{v:slow,a,d:(top-slow)/a},{v:top}],1,0);
  }
  const boss=(f:number):Point=>{
    const out=ease((f-24)/34),h=bearing(f)*rad;
    return {x:x+far*cs(h),y:f<first?64+(y-far-64)*out:y+far*sn(h)};
  };
  const aim=(f:number):Point=>{const h=(bearing(f-lag-12)+180)*rad;return {x:x+58*cs(h),y:y+58*sn(h)}};
  return {visit:b.visit.bind(b),boss,aim};
}

// 「バレットドミニオン」, 「暴虐の…」 and 「無動の…」. Seven unseen hands run round her
// on an ellipse of 50 by 25 that itself turns slowly the other way. Each volley
// they drop seven grains, every time 6° further round, which hang for a moment,
// set off at one unit a frame and gather speed. Rosettes, stars and closing
// rings follow from that alone. A round lasts 280 frames on Easy and 300 on Hard
// and Lunatic, a new one starts every 330. On Normal it lasts 600, so that from
// the second on two rounds overlap.
function dominion(no:number,end:number):Card{
  const b=new Barrage(end,6),d=no-77,gap=[4,2,1,1][d],last=[280,600,300,300][d],top=d===3?2.5:1.8;
  const from=[11.2,-.9,-13,-13][d],phase=[-38,-64.3,-90.4,-90.4][d],lean=77.5;
  const seats=[[[0,96,64],[50,96,72],[388,81.7,66.7]],[[0,96,64],[50,96,72],[388,108.8,78.3]],[[0,96,64],[50,96,72],[388,81,72]],[[0,96,64],[50,96,72],[388,82.5,80]]][d];
  const boss=route(roam(no,seats,330,end,[70,122,58,80],24),30);
  for(let t0=60;t0<end;t0+=330){
    const hand=(k:number,j:number)=>{
      const c=boss(t0+k*gap);
      const u=(phase+15*k)*rad,w=(lean-2*k+j*360/7)*rad,p=50*cs(u),q=25*sn(u);
      return {x:c.x+p*cs(w)-q*sn(w),y:c.y+p*sn(w)+q*cs(w)};
    };
    for(let k=0;k*gap<last&&t0+k*gap<end;k++)for(let j=0;j<7;j++){
      const p=hand(k,j);
      b.fire(t0+k*gap,p.x,p.y,(from+6*k+j*360/7)*rad,329+(j+6)%7,[{v:0,d:4.4},{v:1,d:10.6},{v:1,a:(top-1)/30,d:30},{v:top}],1,5);
    }
    for(let j=0;j<7;j++)b.span(t0-4,t0+last,(age,ink)=>{const p=hand(Math.max(0,age-4)/gap,j);ink(85,p.x,p.y,0,0,.22*clip(age/6)*clip((last+4-age)/6),.46)});
  }
  return {visit:b.visit.bind(b),boss};
}

// 「弾幕のアジール」. A yin-yang orb opens over her in five rings of different speed,
// hangs for 60 frames and flies at the player. First she keeps still, then she
// wanders and leaves the orbs behind. In the third stage walls of diamonds close
// from both sides every 150 frames. Whatever comes within 45 units of the player
// turns into a shard (green from the sides, white from above and below), waits
// and strikes. In the fourth a wall comes from above too, from Hard on also from
// below. In the game a stage ends when she has lost enough life, and all bullets
// go with it. The times here are the footage's.
type Stage={first:number,turn:number,walls:number,every:number,seats:number[][],dodge:number[][],last:number[],path:number[]};
const stages:Stage[]=[
  {first:65,turn:335,walls:605,every:135,seats:[[365,72,87],[500,96,72],[630,82,85],[735,70,66],[800,96,68],[952,99,60],[1020,95,60],[1050,80,56],[1108,110,73],[1140,118,76],[1200,121,78],[1240,95,63]],dodge:[[104,158],[104,167],[83,144],[53,165],[62,192],[100,190],[115,165],[90,137],[82,133],[82,133],[82,133],[82,133],[83,130],[83,140],[84,154],[85,159],[84,172],[82,190],[81,187],[74,186],[71,187],[75,195],[92,212],[92,212],[95,214],[90,200]],
    last:[959,1109,1259],path:[960,115,178,89,163,90,122,58,127,70,162,102,184,116,151,88,118,78,114,82,115,83,113,82,113,83,112,85,114,88,117,96,138,96,167,127,192,129,198,121,197,118,193,118,179,122,178,129,182,114,178,100,184,89,184,61,179,54,174,62,176,60,176,57,177,43,168,36,181,37,190,42,205,46,197]},
  {first:65.5,turn:389.5,walls:672,every:110,seats:[[420,72,87],[530,108,56],[700,111,87],[800,75,58],[1012,78,72],[1108,71,74],[1160,110,60],[1200,113,58],[1262,84,87],[1360,90,78],[1390,117,67]],dodge:[[84,175],[88,192],[121,200],[137,200],[98,200],[88,168],[98,131],[90,123],[95,123],[108,124],[108,124],[108,124],[107,126],[100,138],[88,156],[78,175],[75,194],[80,202],[85,205],[90,200],[95,190],[100,180],[100,165],[98,150],[96,140],[96,130]],
    last:[1014,1166,1321],path:[1020,100,195,73,195,47,177,48,148,69,130,76,119,94,105,107,109,107,123,108,131,107,129,98,130,98,131,98,131,98,142,100,177,136,177,131,177,131,177,131,176,131,171,131,148,131,151,131,145,131,142,131,145,131,138,131,134,116,141,115,126,115,122,131,113,152,132,152,149,143,167,120,167,114,177,118,178,118,189,115,201,115,188]},
  {first:66,turn:341.5,walls:612,every:100,seats:[[372,72,57],[472,117,88],[640,118,55],[745,68,76],[850,88,70],[955,125,82],[1050,120,79],[1100,62,82],[1180,98,73],[1226,112,57],[1300,86,73],[1380,75,88]],dodge:[[78,188],[73,167],[60,133],[58,108],[97,108],[128,131],[107,158],[101,181],[111,156],[114,112],[111,104],[110,104],[104,106],[90,115],[92,135],[83,164],[85,185],[75,195],[74,205],[67,205],[58,201],[56,197],[73,197],[94,193],[105,180],[100,165]],
    last:[957,1120,1302],path:[960,75,192,80,149,123,148,134,163,126,159,95,141,92,133,102,123,112,123,120,133,113,132,98,138,73,138,68,152,73,174,65,198,68,198,77,200,84,200,91,199,100,198,113,198,118,192,117,188,121,180,120,177,112,178,105,180,101,178,98,179,92,179,89,179,93,193,100,203,108,208,106,208,113,200,111,202,116,196,122,197,121,196,118,195,106,195,97,196,93,195]},
  {first:66,turn:345.5,walls:600,every:90,seats:[[376,72,57],[466,121,79],[620,103,80],[735,60,87],[825,121,72],[972,125,70],[1070,111,77],[1148,94,80],[1208,123,60],[1298,88,84]],dodge:[[63,171],[73,150],[111,121],[125,119],[126,150],[121,188],[83,192],[83,158],[110,124],[110,129],[109,130],[109,130],[88,135],[85,146],[83,168],[87,183],[83,204],[79,208],[73,212],[67,212],[67,184],[61,184],[87,197],[103,214],[108,191],[114,182]],
    last:[974,1134,1305],path:[978,90,196,110,190,142,179,141,148,130,123,129,119,101,117,95,145,88,143,117,145,130,132,113,130,88,130,82,140,88,155,89,187,79,203,84,201,89,203,100,202,119,202,129,196,122,183,122,174,133,174,125,158,118,159,114,160,114,160,104,157,100,165,98,169,95,183,95,196,96,203]},
];
function asylum(no:number,end:number):Card{
  const b=new Barrage(end),d=no-81,r=dice(no*41),g=stages[d];
  const slow=[1,1,1.2,1.5][d],many=[12,32,42,52][d],few=[10,16,24,32][d],pace=[.8,.8,1.2,1.4][d],step=d===3?.4:.3,rows=[10,16,20,24][d];
  const tint=[0,5,3,1,7],gap=150/17;
  const boss=route(roam(no,[[0,96,64],[50,96,72],[g.turn+3,96,72],...g.seats],150,end,[66,126,56,88],30),30);
  const opening=(k:number)=>g.first+k*g.every,wall=(k:number)=>g.walls+k*150;
  // The player slips in under her as a volley opens and falls back before it
  const aim=(f:number):Point=>{
    if(f>=g.path[0]-10){
      const n=(g.path.length-1)/2,s=Math.max(0,(f-g.path[0])/10),q=s<n-1?s:n-1+Math.abs((s-n+1)%30-15)-15,i=Math.max(0,Math.min(n-2,Math.floor(q))),k=q-i,at=(j:number)=>g.path[j+1];
      return {x:at(2*i)+(at(2*i+2)-at(2*i))*k,y:at(2*i+1)+(at(2*i+3)-at(2*i+1))*k};
    }
    if(f>=g.walls-20){
      const s=Math.max(0,f-g.walls)/gap,q=s<25?s:8+(s-8)%17,i=Math.floor(q),[x,y]=g.dodge[i],[u,v]=g.dodge[i+1]??g.dodge[8];
      return {x:x+(u-x)*(q-i),y:y+(v-y)*(q-i)};
    }
    const base=f<g.turn-20?g.first:g.turn,c=((f-base)/g.every%1+1)%1,home=boss(f);
    return {x:home.x+(c<.5?-1:1)*8*sn(c*tau),y:124+80*ease(c/.4)*ease((1-c)/.3)};
  };
  const burst=(t:number,n:number,v:number,dv:number,close:number)=>{
    const p=boss(t),q=aim(t+60),far=Math.hypot(q.x-p.x,q.y-p.y),u=(q.x-p.x)/far,w=(q.y-p.y)/far;
    for(let j=0;j<5;j++){
      const from=r()*tau;
      for(let i=0;i<n;i++)b.fire(t,p.x,p.y,from+i*tau/n,tint[j],v+dv*j,.92,2,close-t);
    }
    const a=d?.029:.025,top=d?1.75:1.7;
    b.span(t-14,Math.min(close,t+240),(age,ink)=>{
      const s=age-14-60,run=s<0?0:s<top/a?a*s*s/2:top*(s-top/a/2);
      const x=p.x+u*run,y=p.y+w*run,a1=clip(age/14);
      if(age<18)ink(85,p.x,p.y,0,0,.6*a1*clip((18-age)/4),.5+.9*a1);
      if(run<8)ink(337,x,y,cs(age*.09),sn(age*.09),a1*clip(1-run/16),1);
      if(run>0)ink(338,x,y,u,w,clip(run/8),1);
    });
  };
  for(let k=0;opening(k)<g.turn-20;k++)burst(opening(k),many,slow,.5,g.turn-3);
  for(let t=g.turn;t<g.walls-20;t+=g.every)burst(t,many,slow,.5,g.walls-3);
  const hold=d?50:55;
  // Bricks along one edge, moving inwards. axis 0: from left or right, 1: from above or below
  const row=(t0:number,axis:number,side:number,n:number,close:number)=>{
    const long=axis?192:224,deep=axis?224:192;
    for(let i=0;i<n;i++){
      const c=long*(i+1)/n-(axis?long/n/2:1.5),at=(s:number)=>side>0?s:deep-s,spot=(s:number)=>axis?{x:c,y:at(s)}:{x:at(s),y:c};
      let met=0;
      for(let s=1;s<deep+4&&!met&&t0+s<close;s++){const q=aim(t0+s),p=spot(s);if(Math.hypot(p.x-q.x,p.y-q.y)<45)met=s}
      const o=spot(0);
      b.fire(t0,o.x,o.y,axis?side*tau/4:side>0?0:Math.PI,336,1,1,0,Math.min(met||1e9,close-t0));
      if(!met)continue;
      const {x,y}=spot(met),t=t0+met,look=(f:number)=>{const q=aim(f);return Math.atan2(q.y-y,q.x-x)};
      b.fire(t,x,y,look(t),axis?116:339,[{v:0,d:hold},{v:0,a:.025,d:80,face:look(t+hold)},{v:2}],1.12,6,close-t);
      b.span(t-3,Math.min(close,t+9),(age,ink)=>ink(85,x,y,0,0,.4*clip(age/4)*clip((12-age)/6),.5));
    }
  };
  const final=(k:number)=>g.last[k]??g.last[2]+150*(k-2);
  for(let k=0;wall(k)<Math.min(end,g.last[0]-20);k++){
    burst(wall(k)+100,few,pace,step,g.last[0]-3);
    for(const side of [1,-1])row(wall(k),0,side,rows,g.last[0]-3);
  }
  for(let k=0;final(k)<end;k++){
    burst(final(k)+102,d?48:20,pace,step,1e9);
    for(const side of [1,-1])row(final(k),0,side,rows,1e9);
    row(final(k),1,1,d?60:30,1e9);
    if(d>1)row(final(k),1,-1,60,1e9);
  }
  return {visit:b.visit.bind(b),boss,aim};
}

export const table:Table=[[69,72,market],[73,76,halo],[77,80,dominion],[81,84,asylum]];
