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
const shape=(g:Pen,d:string,fill:string,edge?:string,width=.6)=>{const q=new Path2D(d);if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke(q)}g.fillStyle=fill;g.fill(q)};
/** Chen from the front: green cap, brown hair, red dress, two tails */
const cat=(g:Pen)=>{
  const ink='#3a1410';
  shape(g,'M4 4Q9 6 10 0Q11 -5 8 -8L9.4 -8.6Q13 -4 11.6 1.6Q9.6 8 4 6.4Z','#2c1712',ink,.3);
  shape(g,'M-3.4 9L-4.8 14.6L-3 14.8L-1 9ZM3.4 9L4.8 14.6L3 14.8L1 9Z','#ffd2bd',ink,.4);
  shape(g,'M-5.6 13.4H-2.4V15.6H-5.8ZM5.6 13.4H2.4V15.6H5.8Z','#d01a1e');
  shape(g,'M-3 -2.4L-8.4 2.6L-7.2 4.2L-2.4 1.4ZM3 -2.4L8.4 2.6L7.2 4.2L2.4 1.4Z','#ffd8c6',ink,.5);
  shape(g,'M-2.8 -3.4H2.8L4 2Q7.4 6 8 9.6Q0 13 -8 9.6Q-7.4 6 -4 2Z','#d8161c',ink,.6);
  shape(g,'M-7.8 8.2Q0 11.4 7.8 8.2L8.2 10.2Q0 13.6 -8.2 10.2Z','#fff2ea');
  shape(g,'M-2.6 -3.4H2.6L0 .2Z','#fff6ee');shape(g,'M-1.6 -2.4L1.6 -.8V-2.4L-1.6 -.8Z','#ffd83a');
  oval(g,0,-8,5.2,4.6,ink);oval(g,0,-8,4.8,4.2,'#6d3a22');oval(g,0,-6.7,3.5,2.9,'#ffe2d0');
  shape(g,'M-3.8 -8.6Q-2 -9.8 0 -7.6Q2 -9.8 3.8 -8.6L3.6 -10H-3.6Z','#6d3a22');
  oval(g,-1.5,-6.6,.55,.85,ink);oval(g,1.5,-6.6,.55,.85,ink);
  shape(g,'M-5.4 -9.6L-6.4 -14L-2.6 -11.6ZM5.4 -9.6L6.4 -14L2.6 -11.6Z','#5a2a18',ink,.4);
  shape(g,'M-4 -10.6Q-3.4 -14.6 0 -14.6Q3.4 -14.6 4 -10.6Q0 -12 -4 -10.6Z','#3fae5a','#123c1e',.5);
};

export const sprites:Sprites={
  // Ran's square talisman, Chen's claw mark and her white pellet
  240:{radius:2.2,half:6,draw:g=>{
    g.fillStyle='#17104a90';g.fillRect(-3.7,-3.7,7.4,7.4);g.fillStyle='#dcdcff';g.fillRect(-3.3,-3.3,6.6,6.6);
    g.fillStyle='#8f8af2';g.fillRect(-2.6,-2.6,5.2,5.2);g.fillStyle='#e6e4ff';g.fillRect(-1.9,-2.2,3.8,4.4);
    g.strokeStyle='#2a1fc0';g.lineWidth=.95;g.beginPath();
    for(const [x,y,u,v] of [[-1.6,-1.7,1.6,1.7],[-1.6,1.7,1.6,-1.7],[0,-2,0,2]]){g.moveTo(x,y);g.lineTo(u,v)}g.stroke();
  }},
  241:{radius:1.9,half:6,draw:g=>{
    // Blunt nose ahead, three claws trailing
    g.scale(-1,1);
    const paw='M4 0Q2.6 -1.5 .8 -1.2Q2.6 -2.2 3.3 -3.5Q.4 -3.9 -1.8 -2.5Q-3.9 -1.1 -3.9 0Q-3.9 1.1 -1.8 2.5Q.4 3.9 3.3 3.5Q2.6 2.2 .8 1.2Q2.6 1.5 4 0Z';
    shape(g,paw,'#dfe266','#3c3c0cb0',1);
    shape(g,'M3.2 0Q0 -1 -3.1 0Q0 1 3.2 0ZM2.2 -2.9Q-.4 -2.8 -2.4 -1.4Q.2 -1.6 2.2 -2.9ZM2.2 2.9Q-.4 2.8 -2.4 1.4Q.2 1.6 2.2 2.9Z','#fbfab4');
  }},
  242:{radius:1.5,half:4,turn:'none',draw:g=>{oval(g,0,0,2.7,2.7,'#20203c90');oval(g,0,0,2.2,2.2,'#e4e4f2');oval(g,0,0,1.8,1.8,'#fff')}},
  243:{radius:0,half:17,turn:'none',draw:cat},
  244:{radius:5,half:17,turn:-15,draw:cat},
  // What the summons is made of: leaf, white light, red shock, yellow spark, and the light before a ring
  245:{radius:0,half:18,draw:g=>{shape(g,'M17 0Q6 -8.4 -8 -5Q-15 -2.4 -17 0Q-13 3.4 -7 5.4Q7 8 17 0Z','#eef2f4c8');g.strokeStyle='#b9c6cc90';g.lineWidth=.5;g.beginPath();g.moveTo(-16,0);g.quadraticCurveTo(0,-1.4,16,0);g.stroke()}},
  246:{radius:0,half:16,turn:'none',light:true,draw:g=>bloom(g,15.5,[[0,'#fff'],[.45,'#ffffffd8'],[1,'#ffffff00']])},
  247:{radius:0,half:32,turn:'none',draw:g=>bloom(g,31,[[0,'#ff7a6840'],[.6,'#ee3a44a0'],[.97,'#e02838c0'],[1,'#e0283800']])},
  248:{radius:0,half:12,turn:'none',draw:g=>bloom(g,11.5,[[0,'#fffdf0'],[.5,'#fff8c0f0'],[.75,'#fbee4cc8'],[1,'#f4e02000']])},
  249:{radius:0,half:11,turn:'none',draw:g=>bloom(g,10.5,[[0,'#fff'],[.42,'#fff'],[.6,'#a79bf6'],[.86,'#6a55dce0'],[1,'#5a48d000']])},
};

// Where the player of the footage was, [frame, x, y]
const steps=[[1,119,201],[16,108,178],[31,101,155],[46,90,187],[61,78,160],[76,28,156],[91,28,155],[106,33,170],[121,40,171],[136,71,198],[151,82,191],[166,147,202],[181,153,192],[196,158,186],[211,158,183],[226,165,200],[230,159,200],[241,157,202],[248,151,197],[256,146,200],[271,151,209],[286,95,214],[301,67,214],[316,33,199],[331,31,193],[346,27,185],[376,27,182],[391,38,192],[406,51,200],[421,69,200],[436,79,205],[451,137,210],[466,153,199],[481,158,176],[496,163,176],[511,163,179],[526,153,187],[541,156,189],[556,126,212],[571,125,200],[586,68,213],[601,30,213],[616,34,198],[631,33,191],[646,34,193],[661,37,185],[676,44,205],[691,43,205],[706,78,205],[721,106,213],[736,99,214],[751,131,179],[766,143,135],[781,153,141],[796,151,161],[811,153,183],[826,153,195]];
const walk=(list:number[][])=>(f:number):Point=>{
  let i=0;
  while(i<list.length-2&&f>=list[i+1][0])i++;
  const [a,x,y]=list[i],[b,u,v]=list[i+1],q=clip((f-a)/(b-a));
  return {x:x+(u-x)*q,y:y+(v-y)*q};
};

/** Ran's talismans, five rings every 140 frames, each with a gap over her head */
function rings(b:Barrage,r:()=>number,boss:(f:number)=>Point,first:number,end:number,n:number,step:number,count=5,gap=25){
  for(let s=first;s<end;s+=140)for(let k=0;k<count;k++){
    const t=s+gap*k,p=boss(t),turn=90+12*(r()-.5);
    if(t>=end)return;
    b.span(t-5,t+1,(age,ink)=>ink(249,p.x,p.y,0,0,.95,1-.12*age));
    // New bullets start seven units a frame fast and slow down to two within eight frames
    for(let j=0;j<n;j++)b.fire(t,p.x,p.y,(turn+(j-(n-1)/2)*step)*rad,240,[{v:7,a:-.625,d:8},{v:2}],1,5);
  }
}
/** A shikigami is called at c, spreads claws over the player's place and at last jumps at it */
function hunter(b:Barrage,r:()=>number,s:number,c:Point,player:(f:number)=>Point,n=10){
  const leaves=Array.from({length:22},()=>[r()*tau,20+44*r(),r()*tau,.5+.75*r(),4*r()]);
  b.span(s-2,s+25,(age,ink)=>{
    const q=ease(age/25);
    for(const [a,z,h,k,w] of leaves)ink(245,c.x+z*(1-q)*cs(a+q),c.y+z*(1-q)*sn(a+q),cs(h+w*q),sn(h+w*q),.9*clip(age/6)*clip((26-age)/4),k*(1-.5*q));
    ink(246,c.x,c.y,0,0,clip((age-4)/8)*clip((27-age)/5),1.7-1.1*q);
  });
  b.span(s+26,s+54,(age,ink)=>{
    ink(247,c.x,c.y,0,0,.9*clip((16-age)/9),.4+.31*age);
    if(age<5)ink(248,c.x,c.y,0,0,clip((5-age)/3),1.05);
    for(const [a,z,h,k,w] of leaves)ink(245,c.x+(8+3*age)*z/40*cs(a),c.y+(8+3*age)*z/40*sn(a),cs(h+w+age*.05),sn(h+w+age*.05),.6*clip(age/3)*clip((27-age)/14),k);
  });
  const jump=s+103,aim=toward(c,player(s+85));
  b.span(s+27,jump,(age,ink)=>ink(243,c.x,c.y-2,0,0,clip(age/3),1));
  b.fire(jump,c.x,c.y,aim,244,3,1,0);
  // Claws start from rest and reach 2.2 after 58 frames, the pellets follow eight frames behind
  // The game lets nobody shoot from beyond the side walls
  if(c.x>22&&c.x<170)for(let k=0;k<3;k++){
    const t=s+32+26.6*k,a=toward(c,player(t));
    b.span(t+21,t+26,(age,ink)=>ink(248,c.x,c.y,0,0,.9*clip((5-age)/3),.85));
    for(let j=0;j<n;j++){
      const h=a+(j-(n-1)/2)*12*rad;
      b.fire(t,c.x,c.y,h,241,[{v:0,a:.038,d:58},{v:2.2}],1,12);
      if(k<2)b.fire(t+8,c.x,c.y,h,242,[{v:0,a:.038,d:58},{v:2.2}],1,12);
    }
  }
}

// 式神「マルチスティルハンター」. Ran sends out five talisman rings and moves on, round
// after round of 140 frames. In each round two Chens are called 65 units apart round the
// place where the player was. Three times they spread ten claws, 12° apart, at him, twice
// with ten pellets behind them, and then both dive at the place where they saw him last.
function pack(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*31),first=64.3,round=140,player=walk(steps);
  const boss=route([[0,107,65.5],[60,108,65.8],...[[121.5,59.5],[109.2,68],[121.8,75.5],[106.5,76],[92,71]].map(([x,y],k)=>[first+round*k+128,x,y])],26);
  rings(b,r,boss,first,end,56,360/66);
  [[81.5,82],[158,104],[26,111.7],[156,112.5],[31.5,131.5],[132,79.5]].forEach(([x,y],k)=>{
    for(const side of [-32.5,32.5])hunter(b,r,first+round*k,{x:x+side,y},player);
  });
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 式神「スティルハンター　チェン」. No footage of this one exists, so it is inferred from
// the stronger card above: the same rounds of 140 frames with a single Chen, called right
// above the player, fans of eight claws and only four rings of 44 talismans.
function alone(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*31),first=64.3;
  const boss=route(roam(no,[[0,107,65.5],[60,108,65.8],[192,96,60]],140,end,[74,118,56,76],22),26);
  rings(b,r,boss,first,end,44,6.8,4,31);
  for(let s=first;s<end;s+=140){const p=lane(s-6);hunter(b,r,s,{x:p.x,y:p.y-78},lane,8)}
  return {visit:b.visit.bind(b),boss};
}

export const table:Table=[[9,9,alone],[10,10,pack]];
