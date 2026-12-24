import {clip,cs,sn,tau,type Ink} from '../../th17/field.ts';
import {Barrage,dice,rad,roam,route,toward,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const LEFT=22,RIGHT=170,BELOW=233;
const disc=(g:Pen,r:number,fill:string|CanvasGradient,x=0,y=0)=>{g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  disc(g,r,c);
};
/** Yin-yang orb: a pale half with a dark eye and a dark half with a light one, shaded as a ball */
const orb=(pale:string,dark:string,eye:string,spark:string)=>(g:Pen)=>{
  const r=6.25;
  disc(g,r+.65,'#120410d0');disc(g,r,dark);
  g.fillStyle=pale;g.beginPath();g.arc(0,0,r,0,tau/2);g.arc(-r/2,0,r/2,tau/2,0,true);g.arc(r/2,0,r/2,tau/2,tau);g.fill();
  disc(g,1.05,eye,r/2,0);
  const glint=g.createRadialGradient(-r/2,0,0,-r/2,0,1.7);
  glint.addColorStop(0,spark);glint.addColorStop(.45,spark);glint.addColorStop(1,spark+'00');disc(g,1.7,glint,-r/2,0);
  const shade=g.createRadialGradient(0,0,r*.62,0,0,r);
  shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#0a001450');disc(g,r,shade);
};
const pearl=(g:Pen)=>{disc(g,2.5,'#30102070');disc(g,2.1,'#ffe9f0');disc(g,1.6,'#fff')};
const mist=(tint:string)=>(g:Pen)=>bloom(g,8,[[0,'#ffffff'],[.4,tint],[.8,tint+'b0'],[1,tint+'00']]);

export const sprites:Sprites={
  200:{radius:4,half:8,draw:orb('#e6eaff','#42425f','#6d6d92','#a9a4d8')},
  201:{radius:4,half:8,draw:orb('#ffe4f2','#74145a','#8f4a78','#d0489e')},
  202:{radius:4,half:8,draw:orb('#ffece4','#8c1614','#9a4a40','#e4463c')},
  203:{radius:0,half:9,turn:'none',draw:mist('#e6d2dc')},
  204:{radius:1.6,half:3.4,turn:'none',draw:pearl},
  205:{radius:1.9,half:6,draw:g=>{
    g.fillStyle='#2a0810b0';g.fillRect(-3.75,-3.45,7.5,6.9);
    g.fillStyle='#ffd2cc';g.fillRect(-3.4,-3.1,6.8,6.2);
    g.fillStyle='#f0948c';g.fillRect(-2.25,-2,4.5,4);
    g.strokeStyle='#b03244';g.lineWidth=.85;g.beginPath();g.moveTo(-1.1,-1);g.lineTo(1.1,1.1);g.moveTo(1.2,-1);g.lineTo(-.9,1.1);g.stroke();
  }},
  206:{radius:0,half:9,turn:'none',draw:g=>bloom(g,8,[[0,'#fff4ee'],[.5,'#ffd9ce'],[.7,'#ff8f7ec0'],[.85,'#f0302850'],[1,'#e0201800']])},
  207:{radius:1.8,half:5,turn:2.2,draw:g=>{
    const star=(r:number,q:number,fill:string)=>{g.beginPath();for(let k=0;k<10;k++){const a=-tau/4+tau*k/10,z=k%2?r*q:r;g.lineTo(z*cs(a),z*sn(a))}g.closePath();g.fillStyle=fill;g.fill()};
    star(4.1,.56,'#4a4410c0');star(3.5,.55,'#f6ee9a');star(2.4,.58,'#fffbe4');
  }},
  208:{radius:0,half:14,turn:'none',light:true,draw:g=>bloom(g,13,[[0,'#fff6ee'],[.35,'#ffe0d0e0'],[.65,'#ff9a8c70'],[1,'#ff706000']])},
  209:{radius:0,half:10,turn:'none',draw:g=>bloom(g,9.5,[[0,'#ffffff'],[.5,'#ffffff'],[.75,'#e6ffe8c0'],[1,'#90ffc000']])},
  900:{radius:0,beam:'#62dca4'},
};

/** Balls under gravity which the two side walls throw back */
class Fall{
  list:{t:number,e:number,x:number,y:number,vx:number,vy:number,id:number,turn:number}[]=[];
  private readonly end:number;
  private readonly pull:number;
  constructor(end:number,pull:number){this.end=end;this.pull=pull}
  drop(t:number,x:number,y:number,a:number,v:number,id:number,turn=0){
    if(t>=this.end)return;
    const vx=v*cs(a),vy=v*sn(a),g=this.pull,life=(-vy+Math.sqrt(vy*vy+2*g*(BELOW-y)))/g;
    this.list.push({t,e:t+life,x,y,vx,vy,id,turn});
  }
  visit(f:number,ink:Ink,early:(age:number,x:number,y:number,turn:number,ink:Ink)=>void){
    for(const s of this.list){
      const d=f-s.t;
      if(d< -9||f>=s.e)continue;
      if(d<0){if(s.id!==204)early(-d,s.x,s.y,s.turn+.105*d,ink);continue}
      let x=s.x+s.vx*d;
      while(x<LEFT||x>RIGHT)x=x<LEFT?2*LEFT-x:2*RIGHT-x;
      const a=s.turn+.105*d;
      ink(s.id,x,s.y+s.vy*d+this.pull*d*d/2,cs(a),sn(a),1,1);
    }
  }
}
const PULL=.0353,PACE=1.83;
/** An orb condenses out of a wide faint disc that draws together */
const gather=(id:number)=>(n:number,x:number,y:number,turn:number,ink:Ink)=>{
  ink(203,x,y,0,0,.22*(1-n/10),.85+.1*n);
  ink(id,x,y,cs(turn),sn(turn),.34*(1-n/10),1+.2*n);
};
const sites=(seed:number,list:number[][],gap:number,end:number,box:number[],glide:number)=>route(roam(seed,list,gap,end+gap,box,18),glide);

// 霊符「乱撃陰陽玉」. Every round is three quick turns of a spiral, clockwise, back and
// clockwise again: seven orbs 55° apart with a small ball between each two. All leave at
// the same pace, sink under gravity and are thrown back by the side walls. Then the boss
// rests for two seconds and moves to another place.
function flurry(no:number,end:number):Card{
  const b=new Fall(end,PULL),r=dice(no*31);
  const rounds=[[64.8,86,71,103,86,98],[172,95,79,84,70,108],[277.8,85,87,90,81,112],[378,95,79,60,97,80],[480,106.5,78.5,80,83,113]];
  while(rounds[rounds.length-1][0]<end){
    const [t,x]=rounds[rounds.length-1];
    rounds.push([t+103,Math.max(82,Math.min(110,x+(x>96?-1:1)*r.span(8,15))),r.span(70,86),r.span(68,112),r.span(68,112),r.span(68,112)]);
  }
  for(const [t,x,y,...from] of rounds)from.forEach((a,k)=>{
    for(let i=0;i<14;i++)b.drop(t+13.6*k+.98*i,x,y,(a+(k%2?-1:1)*27.4*i)*rad,PACE,i%2?204:200,r()*tau);
  });
  const boss=route([[0,96,68],[50,86,71],...rounds.slice(1).map(q=>[q[0]-14,q[1],q[2]])],36),early=gather(200);
  return {visit:(f,ink)=>b.visit(f,ink,early),boss};
}

// 霊符「蹂躙陰陽玉」. The larger form of the same shot: a spiral of 15 orbs a turn, one every
// two frames, with a small ball in each gap, runs twice round clockwise and twice back.
// Gravity and the walls work as before.
function trample(no:number,end:number):Card{
  const b=new Fall(end,PULL),r=dice(no*37);
  const rounds=[[65,107.7,62,106,95],[270.5,116.7,55,85,88],[474.5,107,62,96,76],[690,116,54,86,60],[880,126,60,83,89]];
  for(const [t,x,y,a,c] of rounds)for(let i=0;i<120;i++)
    b.drop(t+i,x,y,(i<60?a+12*i:c-12*(i-60))*rad,PACE,i%2?204:201,r()*tau);
  const boss=route([[0,96,66],[50,107.7,62],...rounds.slice(1).map(q=>[q[0]-24,q[1],q[2]])],40),early=gather(201);
  return {visit:(f,ink)=>b.visit(f,ink,early),boss};
}

// 「在庫全ての陰陽玉」. One orb every frame, each out of its own spot within 38 units of the
// boss. The direction of launch turns 11.25° a frame, once round clockwise beginning at
// the right and once back beginning at the left. The rests between the rounds get shorter.
function stock(no:number,end:number):Card{
  const b=new Fall(end,PULL),r=dice(no*41);
  const starts=[67,199,327.5,452.5,573],spots=[[92,70],[104,73],[110,67],[101,70],[110,64],[104,68]];
  for(let gap=120;starts[starts.length-1]<end;gap=Math.max(108,gap-2))starts.push(starts[starts.length-1]+gap);
  const at=starts.map((t,k)=>[t,...(spots[k]??[96+12*sn(k*2.1),69+4*sn(k*1.3)])]);
  for(const [t,x,y] of at)for(let i=0;i<64;i++){
    const q=r()*tau,z=r.span(0,38);
    b.drop(t+i,x+z*cs(q),y+z*sn(q),(i<32?11.25*i:180-11.25*(i-32))*rad,PACE,202,r()*tau);
  }
  const boss=route([[0,96,68],[50,92,70],...at.slice(1).map(q=>[q[0]-16,q[1],q[2]])],36);
  const early=(n:number,x:number,y:number,_:number,ink:Ink)=>ink(206,x,y,0,0,.62-.055*n,.62+.12*n);
  return {visit:(f,ink)=>b.visit(f,ink,early),boss};
}

// 「鬼畜生調伏に慈悲は無し」. Every frame a fan of five amulets, 20° apart, opens from a
// random spot near the boss. The aim of the fans swings from right to left and back,
// twice a round, across the whole lower half. Each fan speeds up at a rate of its own.
function mercy(no:number,end:number):Card{
  const b=new Barrage(end,8),r=dice(no*43);
  const rounds=[[66,107,61],[262,95,62],[452,107,58],[653,115,58],[860,100,60]];
  const glows:number[][]=[];
  for(const [t,x,y] of rounds)for(let i=0;i<128;i++){
    const s=t+i,q=r()*tau,z=r.span(0,33),px=x+z*cs(q),py=y+z*sn(q),u=i%64/32,c=15+150*(u<1?u:2-u),a=r.span(.042,.079);
    glows.push([s,px,py]);
    for(let j=-2;j<=2;j++)b.fire(s,px,py,(c+20*j)*rad,205,[{v:1.5,a}],1,2);
  }
  const boss=route([[0,96,68],[50,107,61],...rounds.slice(1).map(q=>[q[0]-20,q[1],q[2]])],40);
  const visit=(f:number,ink:Ink)=>{
    b.visit(f,ink);
    for(const [t,x,y] of glows){const n=t-f;if(n>0&&n<9)ink(206,x,y,0,0,.95-.09*n,.42+.13*n)}
  };
  return {visit,boss};
}

// 星符「シュート・ザ・ビースト」 and 「～ビーストキング」. Marisa marks a line for a second, then a
// ray runs along it. Where it meets the edge of the field stars and small balls keep
// springing inwards: they dart 17 units, all but stop, and gather speed again up to 2.5.
// The plain card fires one ray at the player, the King's three, half a second apart,
// 30° to one side, 30° to the other and straight at the player.
function beast(no:number,end:number):Card{
  const king=no===6,b=new Barrage(end,8),r=dice(no*47);
  const volleys=king?[83,260,461,660,838]:Array.from({length:9},(_,k)=>59+101.5*k);
  const boss=king?route([[0,96,66],[60,96.5,68],[245,80,66],[445,96,64],[645,107,64],[825,98,66]],40):
    route([[0,96,66],[60,95.5,67],[145,105,72],[248,114,76],[350,104,70],[452,92,66],[554,84,70],[655,94,74],[757,102,68]],40);
  const player=king?route([[60,96,180],[83,96,180],[95,143,146],[110,120,186],[180,60,190],[235,24,180],[258,30,180],[273,47,200],[288,66,200],[400,60,200],[440,30,190],[461,30,195],[476,46,196],[491,54,196],[620,100,190],[660,107,180],[675,121,180],[690,119,180],[800,80,190],[838,80,190]],24):
    route([[30,95,150],[70,94,150],[135,150,150],[172,148,152],[232,72,146],[275,66,146],[335,98,165],[375,102,172],[438,124,160],[475,126,164],[545,54,160],[580,56,166],[640,88,176],[680,92,180],[738,64,170],[790,120,170]],36);
  const edge=(p:Point,u:number,v:number)=>Math.min(u>0?(RIGHT-p.x)/u:u<0?(LEFT-p.x)/u:1e9,v>0?(224-p.y)/v:v<0?-p.y/v:1e9);
  for(const t of volleys)for(let k=0;k<(king?3:1);k++){
    const s=t+15*k;
    if(s>=end)break;
    const c=boss(s),o={x:c.x,y:c.y+3},a=toward(o,player(s))+(king?[30,-30,0][k]*rad:0),u=cs(a),v=sn(a),far=edge(o,u,v);
    const x=o.x+u*far,y=o.y+v*far,open=king?30:33,spell=king?63:44,n=king?23:20;
    // Inward normal of the edge that was hit
    const face=y>223?-tau/4:y<1?tau/4:x<96?0:tau/2;
    b.span(s,s+open+spell+10,(age,ink)=>{
      if(age<open)ink(900,o.x,o.y,u*far,v*far,.95,.3);
      else if(age<open+25){const w=1.55*Math.min(1,(age-open+1)/5,(open+25-age)/5);ink(900,o.x,o.y,u*far,v*far,1,w)}
      if(age<open+25)ink(209,o.x,o.y,0,0,1,.8*clip(age/6)*(age<open?.72:1));
      if(age>open)ink(208,x,y,0,0,.9*clip((age-open)/4)*clip((open+spell+10-age)/14),.8);
    });
    for(let i=0;i<2*n;i++){
      const h=face+r.span(-86,86)*rad;
      b.fire(s+open+4+(i+r())*spell/(2*n),x,y,h,i%2?204:207,[{v:3.85,a:-.44,d:8.6},{v:.08,a:.045,d:54},{v:2.5}],1,1);
    }
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

export const table:Table=[[1,1,flurry],[2,2,trample],[3,3,stock],[4,4,mercy],[5,6,beast]];
