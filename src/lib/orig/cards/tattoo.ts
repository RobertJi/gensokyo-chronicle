import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,ease,lane,rad,route,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const oval=(g:Pen,x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()};
const line=(g:Pen,d:string,colour:string,width:number)=>{g.strokeStyle=colour;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const shape=(g:Pen,d:string,fill:string,edge:string,width=.7)=>{const p=new Path2D(d);g.lineJoin='round';g.strokeStyle=edge;g.lineWidth=width;g.stroke(p);g.fillStyle=fill;g.fill(p)};
// The tattoo keeps the colours of the needle: indigo flesh, pale outline, a little red
const flesh='#27356e',deep='#141b3f',pale='#cfe0ff';
const head=(eyes:boolean)=>(g:Pen)=>{
  // Seen from above, snout to the right: horns and mane behind, whiskers ahead
  line(g,'M-3 -4Q-9 -8 -12.4 -6.4M-3 4Q-9 8 -12.4 6.4',pale,.9);
  shape(g,'M-2 -4.6Q-7 -6.4 -11.4 -11L-6.6 -5ZM-2 4.6Q-7 6.4 -11.4 11L-6.6 5Z','#e9dfc4',deep,.6);
  shape(g,'M-9 -3L-12.6 -1.6L-10 0L-12.6 1.6L-9 3Z','#b0382f',deep,.5);
  shape(g,'M9.4 0Q8.4 -3.4 4 -4.4Q1 -7.4 -4 -6.4Q-9 -5 -9.4 0Q-9 5 -4 6.4Q1 7.4 4 4.4Q8.4 3.4 9.4 0Z',flesh,pale,.9);
  line(g,'M8.6 -1.4Q12 -5 12.4 -9.4M8.6 1.4Q12 5 12.4 9.4',pale,.55);
  oval(g,7.6,-1.3,.6,.45,deep);oval(g,7.6,1.3,.6,.45,deep);
  line(g,'M-6 -2.2Q-3 -3 0 -2.2M-6 2.2Q-3 3 0 2.2M-7.4 0H-2','#5f74c8',.5);
  if(eyes){
    for(const y of [-3.3,3.3]){oval(g,2.6,y,2.5,2.1,'#ffd84a55');oval(g,2.6,y,1.75,1.4,'#fff2b0');oval(g,2.9,y,.95,.95,'#ffbe1a');oval(g,3.1,y,.42,.75,'#3a1a08')}
  }else line(g,'M1.2 -3.9Q2.8 -2.7 4.2 -3.6M1.2 3.9Q2.8 2.7 4.2 3.6',pale,.5);
};

export const sprites:Sprites={
  360:{radius:5,half:14,draw:head(false)},
  362:{radius:5,half:14,draw:head(true)},
  // One length of the body: a scale's arc on indigo
  361:{radius:3.5,half:6,draw:g=>{
    oval(g,0,0,4.5,4.5,deep);oval(g,0,0,4.1,4.1,pale);oval(g,0,0,3.5,3.5,flesh);
    line(g,'M1.8 -2.6Q-.6 0 1.8 2.6','#8fa4ec',.7);line(g,'M-.6 -2.9Q-2.8 0 -.6 2.9','#5f74c8',.6);oval(g,2.2,0,.6,.6,'#c8443a');
  }},
  // The Dragon Gate at the top of the field
  363:{radius:0,half:30,turn:'none',draw:g=>{
    const light=g.createRadialGradient(0,2,0,0,2,28);
    light.addColorStop(0,'#ffe9a8a0');light.addColorStop(.5,'#ffc45a40');light.addColorStop(1,'#ffb03000');oval(g,0,2,28,22,light);
    shape(g,'M-17 -6H-13.4V16H-17ZM13.4 -6H17V16H13.4Z','#c8372c','#4a120e',.7);
    shape(g,'M-20 -1.6H20V1.4H-20Z','#b02f26','#4a120e',.6);
    shape(g,'M-25 -12Q0 -8 25 -12L23.4 -7Q0 -4 -23.4 -7Z','#2a1a1a','#120a0a',.7);
    shape(g,'M-23 -7.6Q0 -4.6 23 -7.6L22 -5Q0 -2.4 -22 -5Z','#d94a36','#4a120e',.5);
    shape(g,'M-2.4 -5H2.4V-1.4H-2.4Z','#f2d27a','#4a120e',.5);
  }},
  364:{radius:0,half:10,turn:'none',light:true,draw:g=>{
    const c=g.createRadialGradient(0,0,0,0,0,9.6);
    c.addColorStop(0,'#ffffff');c.addColorStop(.3,'#fff2b0');c.addColorStop(.6,'#ffc83aa0');c.addColorStop(1,'#ffb03000');oval(g,0,0,9.6,9.6,c);
  }},
};

/** Where the head has been, frame by frame, with the length of the way */
type Trail={from:number,x:number[],y:number[],way:number[]};
function trail(from:number,to:number,step:(f:number,last:Point|null)=>Point):Trail{
  const x:number[]=[],y:number[]=[],way:number[]=[];
  let last:Point|null=null;
  for(let f=from;f<=to;f++){
    const p=step(f,last);
    way.push(last?way[way.length-1]+Math.hypot(p.x-last.x,p.y-last.y):0);
    x.push(p.x);y.push(p.y);last=p;
  }
  return {from,x,y,way};
}
/** The point a given length along the way, and the heading there */
function along(tr:Trail,want:number,hint:number){
  let i=Math.max(0,Math.min(tr.way.length-2,hint));
  while(i>0&&tr.way[i]>want)i--;
  while(i<tr.way.length-2&&tr.way[i+1]<want)i++;
  const span=tr.way[i+1]-tr.way[i],q=span>1e-9?clip((want-tr.way[i])/span):0;
  let j=i;
  while(j>0&&tr.way[j+1]-tr.way[j]<1e-6)j--;
  return {x:tr.x[i]+(tr.x[i+1]-tr.x[i])*q,y:tr.y[i]+(tr.y[i+1]-tr.y[i])*q,u:tr.x[j+1]-tr.x[j],v:tr.y[j+1]-tr.y[j],i};
}
type Body={n:number,gap:number,head:number};
const reached=(tr:Trail,f:number)=>{
  const age=Math.max(0,Math.min(tr.way.length-1,f-tr.from)),i=Math.min(tr.way.length-2,Math.floor(age));
  return {way:tr.way[i]+(tr.way[i+1]-tr.way[i])*(age-i),i};
};
/** Every length of the body, tail first so that the head lies on top */
function coil(tr:Trail,f:number,o:Body,ink:(j:number,x:number,y:number,u:number,v:number,size:number)=>void){
  const top=reached(tr,f);
  let hint=top.i;
  const parts:[number,number,number,number,number,number][]=[];
  for(let j=0;j<o.n;j++){
    const want=top.way-j*o.gap;
    if(want<0)break;
    const p=along(tr,want,hint);hint=p.i;
    parts.push([j,p.x,p.y,p.u,p.v,j?1-.5*clip((j-o.n*.55)/(o.n*.45)):1]);
  }
  for(let k=parts.length-1;k>=0;k--)ink(...parts[k]);
}

// 刺青「眼無しの龍」, numbers 29 to 32. The dragon leaves her back and swims the field,
// head and body in lengths 4.6 apart, along a figure of two swings across for three up
// and down. It has no eyes, so it never turns for the player. As it goes its lengths
// let scales go sideways, and the scales stay.
//          lengths   the figure closes after   scales: every, from each, at            they stay
// Easy       36          661 frames               14 frames   sixth   .4 to .68          10 s
// Normal     48          571                      10          sixth   .45 to .73         10 s
// Hard       60          503                      7           sixth   .5 to .78          10 s
// Lunatic    60          419                      6           fifth   .75 to 1.15, to both sides   7 s
const coils=[[37,.0095,14,6,.4,.14,300,0],[49,.011,10,6,.45,.14,300,0],[61,.0125,7,6,.5,.14,300,0],[61,.015,6,5,.75,.2,210,1]];
function eyeless(d:number,end:number):Card{
  const [n,turn,every,each,slow,more,stay,both]=coils[d];
  const b=new Barrage(end),from=44,o:Body={n,gap:4.6,head:360},seat={x:96,y:58};
  const figure=(f:number)=>{const u=turn*(f-from);return {x:96+78*sn(2*u+2.2),y:114+84*sn(3*u-1.15)}};
  const tr=trail(from,end+2,f=>{
    const q=ease((f-from)/64),p=figure(f);
    return {x:seat.x+(p.x-seat.x)*q,y:seat.y+(p.y-seat.y)*q};
  });
  for(let f=from+20,tick=0;f<end;f+=every,tick++){
    coil(tr,f,o,(j,x,y,u,v)=>{
      if(!j||j%each!==tick%each)return;
      for(const side of both?[-1,1]:[(j+tick)%2?1:-1])
        b.fire(f,x,y,Math.atan2(v,u)+side*tau/4,(j+tick)%3?21:22,slow+more*((j*7+tick)%3),1.05,5,stay);
    });
  }
  return {visit(f,ink){
    b.visit(f,ink);
    if(f>=from)coil(tr,f,o,(j,x,y,u,v,size)=>ink(j?361:o.head,x,y,u,v,clip((f-from)/6),size));
  },boss:()=>seat};
}

// 極「点睛・龍に成らず」, numbers 33 to 36. She dots the eyes and the dragon sees. For
// 460 frames it hunts: it turns for the player, and from 20 units away it lunges
// straight on, its body behind it shedding gold and red scales. The player gives way
// sideways to every lunge. Then the dragon goes down to the middle of the bottom edge
// and from there straight up for the gate, faster and faster, 4.6 a frame at the last.
// The moment its head is through she pulls it back: every length bursts into drops,
// and rain falls until the end.
//          hunts at, turning   lunges at, for    rests   lengths   a scale every   drops a length   rain a frame, falling at
// Easy       1.7    2.4°         2.5   26 frames   60      28         16 frames        6              1.6    1.6 to 2.6
// Normal     2.0    2.8°         2.9   28          52      34         11               9              2.8    1.9 to 3.2
// Hard       2.3    3.2°         3.3   30          44      40         8                12             4.5    2.2 to 3.8
// Lunatic    2.7    3.8°         4.0   30          30      48         6, to both sides 16             7.5    2.6 to 4.4
const hunts=[[1.7,2.4,2.5,26,60,29,16,6,1.6,1.6,2.6,1.5],[2,2.8,2.9,28,52,35,11,9,2.8,1.9,3.2,1.7],[2.3,3.2,3.3,30,44,41,8,12,4.5,2.2,3.8,1.9],[2.7,3.8,4,30,30,49,6,16,7.5,2.6,4.4,2.3]];
const climb=500;
function awakened(d:number,end:number):Card{
  const [pace,nimble,dash,long,pause,n,every,drops,rain,light,hard,flee]=hunts[d];
  const b=new Barrage(end,26),r=dice(156),from=40,o:Body={n,gap:4.6,head:362},seat={x:96,y:70},gate={x:96,y:30};
  // Hunter and hunted are worked out together, frame by frame: the route of the
  // crane is laid along the way the hunted takes.
  const tr:Trail={from,x:[],y:[],way:[]},px:number[]=[],py:number[]=[];
  let prey={x:96,y:190},vx=0,vy=0,at={x:seat.x,y:seat.y+4},heading=tau/4,lunge=0,rest=0,top=0,rise=0,aside=0;
  for(let f=0;f<=end+2;f++){
    const dx=prey.x-at.x,dy=prey.y-at.y,far=Math.hypot(dx,dy)||1,hx=cs(heading),hy=sn(heading);
    if(f>=from){
      const hunted=f<climb&&!top,side=hx*dy-hy*dx>=0?1:-1,fear=hunted?clip((95-far)/50):0;
      // While the dragon gathers itself in the middle, the hunted keeps to one side
      if(f===climb)aside=prey.x<96?-1:1;
      const home=hunted?{x:96,y:178}:top?lane(f):{x:96+54*aside,y:180};
      const wx=fear*flee*(-hy*side*.85+dx/far*.3)+(home.x-prey.x)*(hunted?.011:.05);
      const wy=fear*flee*(hx*side*.85+dy/far*.3)+(home.y-prey.y)*(hunted?.016:.05);
      vx+=.16*(wx-vx);vy+=.16*(wy-vy);
      prey={x:Math.max(14,Math.min(178,prey.x+vx)),y:Math.max(118,Math.min(212,prey.y+vy))};
      if(!top||f<top){
        // To the gate: down to the middle of the bottom first, then straight up
        const up=f>=climb,low={x:gate.x,y:198};
        if(up&&!rise&&Math.hypot(at.x-low.x,at.y-low.y)<16)rise=f;
        const goal=rise?{x:gate.x,y:gate.y-12}:up?low:prey;
        if(lunge>0&&!up&&at.x>2&&at.x<190&&at.y>24&&at.y<222)lunge--;
        else{
          const want=Math.atan2(goal.y-at.y,goal.x-at.x),off=((want-heading)%tau+tau*1.5)%tau-tau/2,limit=(rise?9:up?5:nimble)*rad;
          heading+=Math.max(-limit,Math.min(limit,off));
          lunge=0;
          if(rest>0)rest--;
          else if(!up&&far<20&&f>from+40){lunge=long;rest=pause}
        }
        const v=rise?Math.min(4.6,2.6+.07*(f-rise)):up?2.6:lunge>0?dash:1.2+(pace-1.2)*clip((f-from)/40);
        at={x:at.x+v*cs(heading),y:at.y+v*sn(heading)};
        if(up&&at.y<gate.y+4)top=f;
      }
      tr.way.push(tr.x.length?tr.way[tr.way.length-1]+Math.hypot(at.x-tr.x[tr.x.length-1],at.y-tr.y[tr.y.length-1]):0);
      tr.x.push(at.x);tr.y.push(at.y);
    }
    px.push(prey.x);py.push(prey.y);
  }
  if(!top)top=end;
  const hunted=(f:number):Point=>{const i=Math.max(0,Math.min(px.length-2,Math.floor(f))),q=clip(f-i);return {x:px[i]+(px[i+1]-px[i])*q,y:py[i]+(py[i+1]-py[i])*q}};
  const burst=top+12;
  for(let f=from+30,tick=0;f<Math.min(climb+40,top);f+=every,tick++){
    coil(tr,f,o,(j,x,y,u,v)=>{
      if(!j||j%5!==tick%5)return;
      for(const side of d===3?[-1,1]:[(j+tick)%2?1:-1])
        b.fire(f,x,y,Math.atan2(v,u)+side*tau/4,(j+tick)%3?25:20,.42+.13*((j*3+tick)%3),1.05,5,250);
    });
  }
  if(burst<end){
    coil(tr,burst,o,(j,x,y)=>{
      for(let i=0;i<drops;i++){
        const a=(90+r.span(-86,86))*rad,v=r.span(.5,2.5);
        b.fire(burst,x,y,a,[11,16,62][(i+j)%3],[{v,g:[0,.032]}],1.05,2);
      }
    });
    for(let f=burst+18;f<end;f+=1){
      const fall=Math.floor(rain)+(r()<rain%1?1:0);
      for(let i=0;i<fall;i++){
        const v=r.span(light,hard);
        b.fire(f+r(),r.span(-24,214),-8,(90+r.span(4,11))*rad,[11,16,62][Math.floor(r()*3)],v,1.05,0);
      }
    }
  }
  const boss=route([[0,seat.x,seat.y],[top,seat.x,seat.y],[burst,seat.x,seat.y+12],[burst+50,seat.x,seat.y+12],[burst+90,seat.x,seat.y]],12);
  return {visit(f,ink){
    if(f>climb-70&&f<burst+24)ink(363,gate.x,gate.y,0,0,clip((f-climb+70)/40)*clip((burst+24-f)/20),1);
    b.visit(f,ink);
    if(f>=from&&f<burst)coil(tr,f,o,(j,x,y,u,v,size)=>ink(j?361:o.head,x,y,u,v,clip((f-from)/6),size));
    // The dot of the brush, and the pull
    if(f>=from-6&&f<from+14)ink(364,seat.x,seat.y+4,0,0,clip((f-from+6)/5)*clip((from+14-f)/9),1.6);
    if(f>=top&&f<burst+10){const p=boss(f);ink(364,p.x,p.y-6,0,0,clip((burst+10-f)/10),1.2+.1*(f-top))}
  },boss,aim:hunted};
}
/** Four numbers to a card, Easy to Lunatic */
const ranks=(from:number,make:(d:number,end:number)=>Card):Table[number]=>[from,from+3,(no,end)=>make(no-from,end)];
export const table:Table=[ranks(29,eyeless),ranks(33,awakened)];
