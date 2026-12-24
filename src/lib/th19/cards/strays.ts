import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,ease,lane,rad,roam,route,toward,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const oval=(g:Pen,x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  oval(g,0,0,r,r,c);
};

const link=(w:number,c:string)=>(g:Pen)=>{g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(-1.9,0);g.lineTo(1.9,0);g.stroke()};

const shape=(g:Pen,d:string,fill:string,edge?:string,width=.6)=>{const q=new Path2D(d);if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(q)}g.fillStyle=fill;g.fill(q)};

const beast=(g:Pen,body:string,tint:string,dark:string)=>{
  const l=new Path2D(body);g.lineCap='round';
  g.lineWidth=2.8;g.strokeStyle='#0a080c80';g.stroke(l);g.fillStyle=dark;g.fill(l);
  g.lineWidth=1.45;g.strokeStyle=tint;g.stroke(l);g.lineWidth=.45;g.strokeStyle='#ffffffa0';g.stroke(l);
};
const wolf=(g:Pen)=>beast(g,'M7.6 -.2L4.4 -3.7L3.3 -2.1L-3.3 -2.1L-6.9 -3.7L-5.1 -.3L-6.4 3.5L-3.8 3.1L-2.4 1.8L1.7 1.7L2.1 4.4L4.2 3.7L4.6 1.7Z','#6fe896','#06200fb8');

export const sprites:Sprites={
  // Aunn: white pellet, the pale cloud it condenses from, and the light at the root of her lasers
  260:{radius:1.5,half:4,turn:'none',draw:g=>{oval(g,0,0,2.65,2.65,'#40202440');oval(g,0,0,2.35,2.35,'#f6f0ee');oval(g,0,0,1.9,1.9,'#fff')}},
  261:{radius:0,half:12,turn:'none',draw:g=>bloom(g,11.5,[[0,'#fffbe2'],[.45,'#fbf3c0e0'],[.75,'#f0dfa070'],[1,'#e8d09000']])},
  262:{radius:0,half:16,turn:'none',draw:g=>bloom(g,15,[[0,'#fff'],[.58,'#fff'],[.78,'#ffe4e6b0'],[1,'#ff90a000']])},
  // One link of a curved laser in three plain layers, each laid over all links of the one before
  263:{radius:1.9,half:7,draw:link(5.7,'#ff4056')},264:{radius:0,half:7,draw:link(4.5,'#ff9aa8')},265:{radius:0,half:7,draw:link(3.2,'#fff6f7')},
  // Nazrin: grains of cut stone in six tints, and the pale puff each drops out of
  ...Object.fromEntries(['#9cf5dc','#ffef94','#ffa9b0','#d9b8ff','#9db4ff','#f1ece2'].map((tint,k)=>[266+k,{radius:1.3,half:5,draw:(g:Pen)=>{
    oval(g,0,0,4,2.15,'#1a142490');oval(g,0,0,3.6,1.75,tint);oval(g,.1,0,2.7,1.2,'#ffffff80');oval(g,.2,0,2,.75,'#fff');
  }}])),
  272:{radius:0,half:9,turn:'none',draw:g=>bloom(g,8.5,[[0,'#ffffff'],[.4,'#e8e4eec0'],[.8,'#b8b0c450'],[1,'#a8a0b800']])},
  // Seiran: white dango, the red rabbits it falls into, her blue bullets, and the two lights on her
  273:{radius:4.6,half:8,turn:'none',draw:g=>{oval(g,0,0,6.1,6.1,'#ff7f9a50');oval(g,0,0,5.75,5.75,'#fff')}},
  274:{radius:1.7,half:6,draw:g=>{
    const ears='M4.1 0Q2.2 -2.7 -.7 -3.1Q-2.6 -3.4 -4 -3Q-2.9 -1.9 -2.6 -.7L-3 0L-2.6 .7Q-2.9 1.9 -4 3Q-2.6 3.4 -.7 3.1Q2.2 2.7 4.1 0Z';
    const q=new Path2D(ears);g.lineWidth=1.3;g.strokeStyle='#5a060ca0';g.stroke(q);g.lineWidth=.85;g.strokeStyle='#ff8a86';g.fillStyle='#b3131f';g.fill(q);g.stroke(q);
    oval(g,.3,0,2.5,1.35,'#ff8f8c');oval(g,.5,0,2,.95,'#fff');
  }},
  275:{radius:1.3,half:5,draw:g=>{
    for(const [k,c] of [[1,'#1d1a8cc0'],[.84,'#7f8cf4'],[.66,'#f4f6ff']] as const){g.fillStyle=c;g.beginPath();g.moveTo(-3.2*k,-1.75*k);g.lineTo(1.1*k,-1.75*k);g.quadraticCurveTo(3.4*k,-1.3*k,3.5*k,0);g.quadraticCurveTo(3.4*k,1.3*k,1.1*k,1.75*k);g.lineTo(-3.2*k,1.75*k);g.closePath();g.fill()}
  }},
  276:{radius:0,half:19,turn:'none',draw:g=>bloom(g,18.5,[[0,'#fff'],[.66,'#fff'],[.8,'#ff9cf6b0'],[1,'#e030e000']])},
  277:{radius:0,half:12,turn:'none',draw:g=>{bloom(g,11,[[0,'#7c7cf0'],[.7,'#6a62e8e0'],[1,'#5a48d800']]);g.lineCap='round';g.strokeStyle='#ffffffd8';for(const [r,w] of [[2.4,1.7],[5,1.5],[7.6,1.1]]){g.lineWidth=w;g.beginPath();g.arc(0,1.5,r,-2.9,-.25);g.stroke()}}},
  // Orin: her grey fairies from the front and on the way to the left, and what they toss up
  278:{radius:4.4,half:10,turn:'none',draw:g=>{
    const wing='M2.6 -1.6Q5 -5 8.4 -4.6Q8.2 -1.2 3.4 .6Z';
    for(const k of [1,-1]){g.save();g.scale(k,1);shape(g,wing,'#f4f0ff','#4a4468',.5);g.restore()}
    shape(g,'M-3 0Q-6.4 3 -6 5.6Q0 8.4 6 5.6Q6.4 3 3 0Z','#c4bdf0','#38325a',.6);shape(g,'M-5.6 4.2Q0 6.6 5.6 4.2L5.7 5.5Q0 8 -5.7 5.5Z','#efecff');
    oval(g,0,-2.6,3.7,3.6,'#38325a');oval(g,0,-2.6,3.35,3.25,'#a9a4cc');oval(g,-.4,-3.6,2.4,1.9,'#e8e6fa');shape(g,'M-2.6 -1.4H2.6L2 .4H-2Z','#d8d4ee');
  }},
  279:{radius:4.4,half:10,turn:'none',draw:g=>{
    shape(g,'M1.4 -.4Q3.4 -4.6 7.4 -5.4Q7.8 -1.6 3.6 1Z','#fbf9ff','#4a4468',.5);
    shape(g,'M-3.4 -.4Q-5.6 3 -5 5.8Q.4 8 5.4 5.2Q6.4 3 4.2 .6L1 -.6Z','#c4bdf0','#38325a',.6);shape(g,'M-4.8 4.4Q.4 6.6 5.6 3.6L5.2 5Q.4 7.6 -4.8 5.6Z','#efecff');
    oval(g,-1.8,-2.8,3.7,3.6,'#38325a');oval(g,-1.8,-2.8,3.35,3.25,'#a9a4cc');oval(g,-2.2,-3.9,2.3,1.8,'#e8e6fa');shape(g,'M-5 -1.6L-2.4 -1.8L-1.8 .4L-4.4 0Z','#d8d4ee');
  }},
  251:{radius:0,half:14,turn:'none',draw:g=>bloom(g,13.5,[[0,'#fff'],[.5,'#fffffff0'],[.75,'#e8dcff90'],[1,'#c8a8ff00']])},
  250:{radius:1.2,half:5,draw:g=>{shape(g,'M3.6 0L.4 -2.3L-2.4 0L.4 2.3Z','#ffb9a8','#5a0c1890',.9);shape(g,'M2.7 0L.4 -1.6L-1.7 0L.4 1.6Z','#fffaf6')}},
  // Tsukasa: light where the needles start, their round heads, and her green kunai
  252:{radius:0,half:17,turn:'none',draw:g=>bloom(g,16.5,[[0,'#fff'],[.5,'#fffff8f8'],[.72,'#f8f8d8b0'],[1,'#f0f0c000']])},
  253:{radius:2.6,half:6,turn:'none',draw:g=>bloom(g,4.4,[[0,'#fffff6'],[.5,'#fbf8cc'],[.76,'#dcd690'],[1,'#a8a24000']])},
  254:{radius:1.4,half:6,draw:g=>{
    const blade='M4.2 0L1.2 2.1L-1 1.5L-1.4 .5H-2.2V-.5H-1.4L-1 -1.5L1.2 -2.1Z';
    g.lineWidth=1.5;g.strokeStyle='#12301cb0';g.beginPath();g.arc(-3.2,0,1.2,0,tau);g.stroke();
    shape(g,blade,'#5ec97e','#12301cb0',.8);shape(g,'M3 0L.9 1.2L-.7 .8V-.8L.9 -1.2Z','#dcffe2');
    g.lineWidth=.75;g.strokeStyle='#c8f4d4';g.beginPath();g.arc(-3.2,0,1.2,0,tau);g.stroke();
  }},
  926:{radius:0,beam:'#f0ecc0'},
  // Mamizou's beasts, drawn in one line: wolf to the right and to the left, otter, eagle; and the wolves' pellet
  255:{radius:2.4,half:10,turn:'none',draw:wolf},
  256:{radius:2.4,half:10,turn:'none',draw:g=>{g.scale(-1,1);wolf(g)}},
  257:{radius:2.1,half:9,draw:g=>beast(g,'M7.2 .9L4.2 -2.9L2.9 -1.6L-3.1 -1.8L-6.8 -3.6L-4.9 -.2L-6.6 3L-3.2 2.1L1 1.6L1.6 3.8L3.8 2.8L4.7 1.6Z','#fb9583','#3a0a0cb0')},
  258:{radius:2.3,half:9,turn:'none',draw:g=>beast(g,'M0 4L-2.8 2.1L-5.9 .3L-7.2 -2.9L-4.2 -1.9L-1.8 -1L-1.1 -2.7L0 -1.9L1.1 -2.7L1.8 -1L4.2 -1.9L7.2 -2.9L5.9 .3L2.8 2.1Z','#7f79fb','#0c0838b8')},
  259:{radius:1.4,half:5,draw:g=>{shape(g,'M3.8 0L1.8 -1.7H-3.4V1.7H1.8Z','#e6f6ea','#10201870',.9);shape(g,'M3 0L1.5 -1H-2.7V1H1.5Z','#fff')}},
};

/** Where the player of the footage was, [frame, x, y] */
const walk=(list:number[][])=>(f:number):Point=>{
  let i=0;
  while(i<list.length-2&&f>=list[i+1][0])i++;
  const [a,x,y]=list[i],[b,u,v]=list[i+1],q=clip((f-a)/(b-a));
  return {x:x+(u-x)*q,y:y+(v-y)*q};
};

/** A top's lash: n curved lasers leave one after the other, side is the way round, and each turns against it first */
function lash(b:Barrage,s:number,c:Point,first:number,side:number,n:number){
  // For 15 frames the head turns 3.55° a frame to one side, for 15 more to the other
  const path:Point[]=[{x:0,y:0}];
  for(let k=0;k<240;k++){
    const t=(k+.5)/2,h=-side*3.55*rad*(t<15?t:t<30.3?30-t:-.3),p=path[k];
    path.push({x:p.x+1.5*cs(h),y:p.y+1.5*sn(h)});
  }
  const spot=(age:number)=>{const k=Math.max(0,Math.min(239.99,2*age)),i=Math.floor(k),p=path[i],q=path[i+1];return {x:p.x+(q.x-p.x)*(k-i),y:p.y+(q.y-p.y)*(k-i)}};
  const last=s+(n-1)/2,arms=Array.from({length:n},(_,j)=>{const a=first+side*j*tau/n;return [s+j/2,cs(a),sn(a)]});
  b.span(s,last+92,(age,ink)=>{
    const f=s+age,links:number[][]=[];
    for(const [t,u,v] of arms){
      const head=f-t,tail=Math.max(0,head-30);
      for(let q=head-.3;q>tail;){
        const p=spot(q),o=spot(q-.5),x=c.x+p.x*u-p.y*v,y=c.y+p.x*v+p.y*u,near=Math.min(head-q,q-head+30);
        if(x>16&&x<176&&y> -6&&y<230)links.push([x,y,(p.x-o.x)*u-(p.y-o.y)*v,(p.x-o.x)*v+(p.y-o.y)*u,Math.pow(clip((near+.2)/6),.6)]);
        q-=near<3?.5:near<6?.8:1.1;
      }
    }
    for(const id of [263,264,265])for(const [x,y,u,v,z] of links)ink(id,x,y,u,v,1,z);
    ink(262,c.x,c.y,0,0,clip((last-s+30-age)/6),.35+.6*clip(age/8));
  });
}
/** Threes of pellets, each thrown the golden angle further; every four throws the slant of the row flips */
function litter(b:Barrage,s:number,boss:(f:number)=>Point,first:number,every:number,end:number){
  for(let k=0,t=s;t<end;t=s+every*++k){
    const p=boss(t-6),a=first-k*137.5*rad,slant=k%8<4?1:-1;
    b.span(t-6,t+2,(age,ink)=>ink(261,p.x+2*cs(a),p.y+2*sn(a),0,0,.75*clip((age+1)/3),1.02-.07*age));
    for(let i=-1;i<2;i++)b.fire(t,p.x+4*cs(a),p.y+4*sn(a),a+2*i*rad,260,1.95+.05*i*slant,1,4);
  }
}

// 独楽「コマ犬大回転」. Seventeen lasers, half a frame apart, wind out of Aunn like the lash
// of a top, then after 38 frames as many the other way round, and this again every 147
// frames. Once the first pair is out she also strews threes of pellets, two frames apart,
// in a golden angle spiral that no longer stops.
function whirl(no:number,end:number):Card{
  const b=new Barrage(end),first=60.8,round=147.3,stops=[[0,95.5,63.5],[193,92.7,63.8]];
  const boss=route(roam(no,stops,round,end,[82,110,58,70],12),14);
  for(let s=first;s<end;s+=round)for(const [t,start,side] of [[s,-42,1],[s+38.4,-78,-1]]){
    const p=boss(t);
    lash(b,t,{x:p.x,y:p.y-7.8},start*rad,side,17);
  }
  litter(b,142.2,boss,272.3*rad,2.02,end);
  return {visit:b.visit.bind(b),boss};
}

// 独楽「コマ犬回し」. No footage of this one exists, so it is inferred from the stronger card
// above: a single lash of fourteen lasers each round, by turns to one side and the other,
// and the pellets come three frames apart.
function spin(no:number,end:number):Card{
  const b=new Barrage(end),first=60.8,round=110;
  const boss=route(roam(no,[[0,95.5,63.5],[193,92.7,63.8]],round,end,[82,110,58,70],12),14);
  for(let s=first,k=0;s<end;s+=round,k++){
    const p=boss(s);
    lash(b,s,{x:p.x,y:p.y-7.8},(k%2?-78:-42)*rad,k%2?-1:1,14);
  }
  litter(b,112,boss,272.3*rad,3,end);
  return {visit:b.visit.bind(b),boss};
}

// 宝石「ジュエルレイン」. For 176 of every 300 frames grains of many colours drop out of
// the top edge, two in three frames, anywhere across the field. Each has its own pace of
// 1.2 to 2, up to ten degrees off the plumb line, and gathers a little speed on the way.
function rain(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*41);
  const boss=route(roam(no,[[0,96,60],[350,105,60]],300,end,[80,112,54,68],16),16);
  for(let t=64;t<end;t+=1.5){
    if((t-64)%300>=176)continue;
    const x=r.span(23,169),y=r.span(2,20),at=t+r();
    b.span(at-6,at+2,(age,ink)=>ink(272,x,y,0,0,.5*clip((age+1)/3),1.02-.09*age));
    b.fire(at,x,y,(90+r.span(-10,10))*rad,266+Math.floor(6*r()),[{v:r.span(1.2,2.02),g:[0,.0083]}],1.08,4);
  }
  return {visit:b.visit.bind(b),boss};
}

// 弾符「ラビットシューティング」. Every 86 frames white dango leave Seiran in seven rows
// three frames apart, each made of two fans laid over one another and turned a little
// apart, with one dango in the first row and seven in the last. They stop on an arc 87
// units away and there turn into red rabbits, those of one fan running off to the right,
// those of the other to the left, at 2.56. The first time the dango stand 30° apart, every
// time after that two less. Every 99 frames she also fires a wedge of blue bullets at the
// player, twelve rows of one to twelve.
const drill=[ // place, middle of the fan that runs right, of the one that runs left
  [96.4,63.9,90,84.7],[82.4,67,99.5,92.4],[67.6,68.2,96.3,83.9],[57.7,64,97,85],[55.2,62,93.2,89.1],[64,70.5,99.5,88.5],[49.5,73.6,86.9,94.1],[66,64,93,86],[84,66,97,88],[101,64,92,89]];
function shooting(no:number,end:number):Card{
  const b=new Barrage(end),round=85.9;
  const boss=route(drill.map(([x,y],k)=>[k?22+round*k:0,x,y]),17);
  const player=walk([[4,105,209],[20,118,209],[36,97,182],[52,97,178],[68,97,195],[84,97,212],[100,96,212],[116,86,212],[132,96,211],[148,89,206],[164,82,211],[180,81,211],[194,59,211],[210,81,211],[226,73,210],[242,78,211],[258,83,210],[274,63,210],[290,39,204],[306,41,204],[322,61,204],[338,63,204],[354,63,204],[370,58,205],[386,32,191],[402,51,191],[418,65,198],[434,66,200],[450,72,200],[466,74,201],[482,82,203],[498,76,183],[514,53,183],[530,54,195],[546,54,201],[562,53,188],[578,75,188],[594,61,188],[610,59,191],[640,70,186],[700,96,192],[760,118,188],[830,100,186]]);
  drill.forEach(([,,right,left],k)=>{
    const s=35.8+round*k,c=boss(s),gap=30-2*k;
    if(s>=end)return;
    b.span(s-14,s+17,(age,ink)=>ink(276,c.x,c.y,0,0,clip((age+1)/4)*clip((31-age)/5),.62+.26*sn(age*.75)+.12*clip(age/12)));
    for(let i=0;i<7;i++)for(let j=0;j<=i;j++)for(const side of [-1,1]){
      const t=s+3.03*i,a=((side<0?right:left)+(j-i/2)*gap)*rad,x=c.x+87*cs(a),y=c.y+87*sn(a);
      b.fire(t,c.x,c.y,a,273,[{v:7.6,a:-.513,d:10},{v:2.47,a:-.083,d:29.8},{v:0}],1,2,43);
      if(x<8||x>184||y<-8||y>232)continue;
      b.span(t+43,t+49,(age,ink)=>ink(273,x,y,0,0,.8*clip((6-age)/6),1));
      b.fire(t+40.4,x,y,a+side*tau/4,274,2.56,1.1,7);
    }
  });
  for(let s=135;s<end;s+=99.2){
    const a=toward(boss(s),player(s));
    b.span(s-9,s+22,(age,ink)=>{const p=boss(s-9+age);ink(277,p.x,p.y,0,0,clip((age+1)/5)*clip((31-age)/6),.9)});
    for(let i=0;i<12;i++)for(let j=0;j<=i;j++){
      const p=boss(s);
      b.fire(s+2.05*i,p.x,p.y,a+(j-i/2)*1.82*rad,275,[{v:8.05,a:-.625,d:8},{v:3.05}],1,3);
    }
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 死霊「フェアリーオブザデッド」. Orin raises eighteen dead fairies in a ring 47.5 units round
// her. From then on every one walks towards the player at .383 units a frame, so the ring
// drags itself after him and closes slowly. Every 30 frames all of them toss up a crystal
// each that turns over and falls at 1.53. (In the game a fairy can be shot and rises again.)
function dead(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*43),c={x:96,y:64.5};
  const boss=route([[0,96,63],[218,39,48],[372,80,58],[470,78,62],[545,58,61],[590,30,56],[700,24,58],[745,62,60],[840,96,62]],24);
  const player=walk([[0,48,193],[24,27,168],[129,27,168],[154,27,172],[179,27,187],[204,34,189],[229,48,205],[254,46,208],[279,58,204],[304,65,212],[329,97,213],[354,111,207],[379,157,200],[404,167,200],[429,164,171],[446,161,127],[466,140,101],[484,104,100],[504,80,126],[529,32,126],[554,31,152],[579,38,163],[604,26,157],[629,30,117],[654,33,104],[704,28,95],[750,26,74],[779,27,76],[804,50,100],[829,78,145],[860,90,180]]);
  const ring=Array.from({length:18},(_,j)=>({x:c.x+47.5*cs(j*tau/18),y:c.y+47.5*sn(j*tau/18)})),track:Point[][]=[];
  for(let f=111;f<=end+1;f++){
    track.push(ring.map(p=>({...p})));
    const q=player(f);
    for(const p of ring){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d>1){p.x+=.383*(q.x-p.x)/d;p.y+=.383*(q.y-p.y)/d}}
  }
  const at=(f:number)=>track[Math.max(0,Math.min(track.length-1,Math.floor(f)-111))];
  b.span(46,end+1,(age,ink)=>{
    const f=age+46,now=at(f),left=player(f).x;
    // First a flash, then sparks, then another flash and there they stand
    if(f<81)for(const p of now)ink(251,p.x,p.y,0,0,1,f<49?1:f<70?.4:.4+.05*(f-70));
    const glow=f<84?clip((84-f)/6):f<106?0:.55*clip(1-Math.abs((f-114.5+15)%30-13)/8);
    if(f>=76){
      if(glow)for(const p of now)ink(251,p.x,p.y,0,0,glow,.9);
      for(const p of now)ink(f>118&&p.x>left?279:278,p.x,p.y,0,0,clip((f-76)/2),.96);
    }
  });
  for(let t=114.5;t<end;t+=30)for(const p of at(t)){
    const w=r.span(-.32,.32);
    b.fire(t,p.x,p.y-1,Math.atan2(-2.1,w),250,[{v:Math.hypot(2.1,w),g:[0,.16],d:8},{keep:true,v:0,g:[0,.0585],d:40},{keep:true,v:0}],1.05,4);
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 管狐「シリンダーフォックス」. Every 210 frames ten needles 62 units long and twenty kunai
// spread from Tsukasa, one needle almost at the player. A needle that has gone through a
// wall starts from the same middle again, its heading mirrored as if that wall had thrown
// it back, three times over. So the even star falls apart into needles from one point.
function cylinder(no:number,end:number):Card{
  const b=new Barrage(end),round=210,long=62;
  const boss=route([[0,96,64],[115,96,64],[170,106,61],[226,109,57],[262,96,57],[285,94,56],[338,94,56],[366,82,58],[424,85,57],[470,96,62],[560,96,62],[620,106,58],[690,99,64],[830,90,60]],24);
  const player=walk([[0,86,180],[35,86,184],[50,98,181],[65,98,160],[80,98,170],[95,98,165],[125,90,172],[155,85,123],[170,109,130],[185,110,164],[211,110,164],[226,97,140],[241,109,163],[256,108,162],[271,106,183],[286,105,174],[316,99,197],[331,98,201],[346,98,193],[376,97,204],[391,95,207],[421,94,180],[466,95,212],[540,120,190],[620,80,186],[700,70,194],[830,110,188]]);
  // The head starts at 1.6 units a frame and runs at 3.4 from the twentieth on
  const far=(t:number)=>t<20?t*(1.6+.045*t):50+3.4*(t-20),when=(d:number)=>d<50?(Math.sqrt(2.56+.18*d)-1.6)/.09:20+(d-50)/3.4;
  for(let k=0,s=73.5;s<end;s=73.5+round*++k){
    const c=k?boss(s):{x:96,y:64},aim=toward(c,player(s))-1.8*rad,starts:number[]=[];
    b.span(s-12,s+34,(age,ink)=>ink(252,c.x,c.y,0,0,clip((age+1)/7)*clip((46-age)/9),1-.3*clip((age-14)/8)));
    b.ring(s+6.5,c.x,c.y,20,aim+1.8*rad,254,1.7);
    for(let j=0;j<10;j++){
      let a=aim+j*tau/10,t=s;
      for(let n=0;n<4&&t<end;n++){
        const u=cs(a),v=sn(a),sx=(u>0?170-c.x:22-c.x)/u,sy=(v>0?252-c.y:-c.y)/v,life=when(Math.min(sx,sy)+58),gone=when(Math.min(sx,(v>0?224-c.y:-c.y)/v)+long+4);
        b.span(t,t+gone,(age,ink)=>{
          const head=far(age),tail=Math.max(0,head-long),steps=Math.max(1,Math.ceil((head-tail)/5.2)),d=(head-tail)/steps;
          for(let i=0;i<steps;i++){
            const q=tail+i*d;
            ink(926,c.x+u*q,c.y+v*q,u*d*1.04,v*d*1.04,1,.27+.86*clip((q+d/2-head+long)/long)**.75);
          }
          ink(253,c.x+u*head,c.y+v*head,0,0,1,.95);
        });
        t+=life;a=sx<sy?Math.PI-a:-a;
        if(n<3)starts.push(t);
      }
    }
    // A light swells in the middle before every new start
    starts.sort((m,n)=>m-n).forEach((t,i)=>{if(!i||t-starts[i-1]>5)b.span(t-10,t+22,(age,ink)=>ink(252,c.x,c.y,0,0,.95*clip((age+1)/6)*clip((32-age)/9),.68))});
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 狸符「強欲な動物霊に紛れよ！」. Mamizou sends out three kinds of beasts at once. Every 90
// frames two green wolves part from her, walk to the walls and back again and sink a little,
// each dropping a pellet about every 40 frames. Every 72 frames eleven red otters leave her
// one by one while the direction swings by 14.4°, now this way, now that way. Blue eagles
// come in from the top edge, one in 13 frames, and stoop ever faster.
function spirits(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*53);
  const boss=route(roam(no,[[0,96,63],[160,108,69],[222,109,70],[250,98,75],[300,96,72],[320,100,70],[345,104,68],[368,115,67],[386,98,67],[404,115,67],[422,101,69],[480,98,71]],72,end,[80,114,62,74],16),24);
  for(let k=0,T=75.3;T<end;T=75.3+90*++k)for(const side of [1,-1]){
    const c=boss(T),spot=(f:number)=>{
      // Straight on, folded at the walls
      const q=((side>0?c.x-24:168-c.x)+f-T)%288,at=q<144?q:288-q;
      return {x:side>0?24+at:168-at,y:c.y+.2*(f-T),way:(q<144)===(side>0)?1:-1};
    };
    for(let t=T,leg=side>0?168-c.x:c.x-24;t<end&&spot(t).y<232;t+=leg,leg=144){
      const p=spot(t+.01),w=p.way;
      b.fire(t,p.x,p.y,w>0?0:Math.PI,w>0?255:256,[{v:1,g:[0,0]}],1,t===T?6:0,leg).legs[0].vy=.2;
    }
    for(let t=T+(side>0?47:61)+(k?r.span(-9,9):0);t<end;t+=r.span(36,46)){
      const p=spot(t),x=p.x-5*p.way;
      if(p.y>214)break;
      b.span(t-2,t+7,(age,ink)=>{const q=spot(t-2+age);ink(251,q.x-4*q.way,q.y,0,0,.85*clip((9-age)/6),.42)});
      b.fire(t,x,p.y+1,tau/4,259,1.87,1,4);
    }
  }
  const sweeps=[[135,-1],[18,1],[188,-1]];
  for(let k=0,T=60;T<end;T=60+72*++k){
    const way=k%2?1:-1,[from]=sweeps[k]??[90-72*way+r.span(-45,45)];
    for(let i=0;i<11;i++){const t=T+5.5*i,c=boss(t);b.fire(t,c.x,c.y,(from+14.4*way*i)*rad,257,[{v:.6,a:.018,d:80},{v:2.04}],1,14)}
  }
  const lanes=[75,116,122,44,72,111,99,41,67,126,149,37],tilt=[0,0,-4,-3,-2,8,8,1,1,9,-8,9];
  for(let k=0,t=99.5;t<end;t=99.5+13.1*++k){
    // Neighbours in time keep apart: three lanes in turn
    const x=lanes[k]??30+44*((k*2)%3)+r.span(0,44);
    b.fire(t,x,5,(90-(tilt[k]??r.span(-9,9)))*rad,258,[{v:.6,a:.088,d:50},{v:5}],1,8);
  }
  return {visit:b.visit.bind(b),boss};
}

export const table:Table=[[17,17,spirits],[16,16,cylinder],[15,15,dead],[14,14,shooting],[13,13,rain],[11,11,spin],[12,12,whirl]];
