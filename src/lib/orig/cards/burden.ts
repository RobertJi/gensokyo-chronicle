import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,ease,lane,rad,roam,route,toward,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const oval=(g:Pen,x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()};
const line=(g:Pen,d:string,colour:string,width:number)=>{g.strokeStyle=colour;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const shape=(g:Pen,d:string,fill:string,edge='#241734',width=.7)=>{const p=new Path2D(d);g.lineJoin='round';g.strokeStyle=edge;g.lineWidth=width;g.stroke(p);g.fillStyle=fill;g.fill(p)};
/** Small animal spirit: round head, two ears, a smock */
const child=(fur:string,inner:string,smock:string,ears:'tall'|'round'|'point')=>(g:Pen)=>{
  for(const s of [-1,1]){
    g.save();g.scale(s,1);
    if(ears==='tall')shape(g,'M1.6 -6Q1.2 -13.4 3.6 -14Q5.8 -13 4.8 -5.6Z',fur,'#241734',.6);
    else if(ears==='round'){oval(g,4.6,-6.2,2.5,2.5,'#241734');oval(g,4.6,-6.2,2,2,fur);oval(g,4.6,-6.2,1,1,inner)}
    else shape(g,'M1.8 -6L5.4 -11.6L6.6 -4.4Z',fur,'#241734',.6);
    g.restore();
  }
  shape(g,'M-4.4 2Q-6.6 8 -5.6 9.6H5.6Q6.6 8 4.4 2Z',smock,'#241734',.6);
  oval(g,0,-2.2,6.5,5.9,'#241734');oval(g,0,-2.2,6,5.4,fur);oval(g,0,-.6,3.4,2.5,inner);
  oval(g,-2.5,-2.7,.8,1.1,'#241734');oval(g,2.5,-2.7,.8,1.1,'#241734');oval(g,0,-.9,.7,.5,'#7a3a3a');
  oval(g,-3.9,-.6,1.1,.6,'#ee998c');oval(g,3.9,-.6,1.1,.6,'#ee998c');
};

export const sprites:Sprites={
  // A year scratched into the wall, and the fifth across the four
  340:{radius:0,half:4,turn:'none',draw:g=>line(g,'M0 -3L.3 3','#e9e2d2',.8)},
  341:{radius:0,half:5,turn:'none',draw:g=>line(g,'M-4.4 2.4L4.4 -2.4','#e9e2d2',.8)},
  // She sits outside the cell with her back to it
  342:{radius:0,half:16,turn:'none',draw:g=>{
    shape(g,'M-11 12Q-12 7 -7.6 5.4H7.6Q12 7 11 12Q0 14.6 -11 12Z','#3a3640','#241734',.9);
    shape(g,'M-7.4 -3.4Q-9.6 3 -8.6 8Q0 10.4 8.6 8Q9.6 3 7.4 -3.4Z','#b9b6bd','#241734',.9);
    line(g,'M0 -2.4V8.6','#8f8c95',.5);
    oval(g,0,-9,8.3,7.5,'#241734');oval(g,0,-9,7.7,6.9,'#35303c');
    shape(g,'M-7.4 -8Q-9 2 -6.6 9L-3 6.6L0 9.4L3 6.6L6.6 9Q9 2 7.4 -8Z','#35303c','#241734',.8);
    line(g,'M-3 -3Q-3.6 3 -2.6 6M3 -3Q3.6 3 2.6 6','#1d1a24',.5);
    for(const s of [-1,1]){g.save();g.scale(s,1);shape(g,'M4.2 -14L5.6 -19.4L7.6 -13.2Z','#e8dcc0','#241734',.6);g.restore()}
  }},
  // Children of the house, a paper plane, an acorn, and the ring of the evening bell
  350:{radius:0,half:15,turn:'none',draw:child('#f2a04a','#fff3e0','#7fb6d9','point')},
  351:{radius:0,half:15,turn:'none',draw:child('#f7f1ea','#ffffff','#e58aa0','tall')},
  352:{radius:0,half:15,turn:'none',draw:child('#9a7557','#e9d5b8','#8fc98a','round')},
  353:{radius:0,half:15,turn:'none',draw:child('#8f96a3','#eef0f4','#f1d06a','point')},
  354:{radius:0,half:15,turn:'none',draw:child('#6a4a3a','#e6cfb4','#b79be0','round')},
  355:{radius:1.8,half:7,draw:g=>{
    shape(g,'M6 0L-5 -4.6L-2.6 0L-5 4.6Z','#ffffff','#5a6a8a',.6);shape(g,'M6 0L-2.6 0L-4.4 1.6Z','#cfd8ea','#5a6a8a',.4);
  }},
  356:{radius:1.9,half:6,turn:7,draw:g=>{
    oval(g,.4,0,3.5,2.6,'#3a2114');oval(g,.4,0,3.1,2.2,'#b9772e');oval(g,1,-.5,1.5,.9,'#e0a85a');
    shape(g,'M-3.4 -2.4Q-1.4 0 -3.4 2.4Q-5 0 -3.4 -2.4Z','#6a4526','#3a2114',.5);line(g,'M-4.6 0H-5.6','#3a2114',.6);
  }},
  357:{radius:0,half:16,turn:'none',light:true,draw:g=>{g.strokeStyle='#ffe9b0';g.lineWidth=.7;g.beginPath();g.arc(0,0,15,0,tau);g.stroke();g.strokeStyle='#ffe9b055';g.lineWidth=2.2;g.beginPath();g.arc(0,0,14,0,tau);g.stroke()}},
};

// 罪符「身代わりの科」, numbers 17 to 20. Small balls of one colour come in from the
// left, the right and the bottom, a third from each, and are all at her side at the
// same moment. Six frames after that she lets the same number go again as scales, each
// colour the way its owner would have: red in files at the player, blue in two rings
// turning against each other, green in a spiral 23° a step, purple scattered below,
// yellow in two sweeps that cross.
//          a colour every   balls   on the way   pace
// Easy       110 frames      18       72         ×.75
// Normal     92              24       68         ×.88
// Hard       78              36       64
// Lunatic    62          two colours of 54       56         ×1.18, 108 a time
const debts=[[110,18,72,.75,1],[92,24,68,.88,1],[78,36,64,1,1],[62,54,56,1.18,2]];
function scapegoat(d:number,end:number):Card{
  const [cycle,n,way,pace,owners]=debts[d],b=new Barrage(end),r=dice(1062),hues=[0,1,3,4,5];
  const boss=route(roam(10,[[0,96,60],[40,96,60]],156,end,[70,122,52,68],22),40);
  for(let turn=0,t0=44;t0+way+6<end;t0+=cycle,turn++)for(let own=0;own<owners;own++){
    // The second colour of a time is the one two places on
    const c=turn+2*own,hue=hues[c%5],at=boss(t0+way);
    for(let i=0;i<n;i++){
      const side=i%3,s=t0+r.span(0,26);
      const x=side===0?-5:side===1?197:r.span(12,180),y=side===2?229:r.span(74,222);
      const span=t0+way-s,dist=Math.hypot(at.x-x,at.y-y),a=Math.atan2(at.y-y,at.x-x);
      // Slow at first, at full pace when it reaches her
      const v0=.45*dist/span,acc=2*(dist-v0*span)/(span*span);
      b.fire(s,x,y,a,hue,[{v:v0,a:acc}],1,4,span);
    }
    const t=t0+way+6,p=boss(t),id=20+hue,aim=toward(p,lane(t)),m=n/2,rows=n/6;
    if(c%5===0)for(let i=0;i<rows;i++)for(let j=0;j<6;j++)b.fire(t+18*i/rows,p.x,p.y,aim+(j-2.5)*12*rad,id,(3.3-1.56*i/rows)*pace,1.1,2);
    if(c%5===1)for(const s of [-1,1])for(let i=0;i<m;i++)
      b.fire(t,p.x,p.y,i*tau/m+(s>0?0:tau/m/2),id,[{v:2.6,a:-.1,d:10},{v:1.6*pace,d:26},{v:1.6*pace,turn:s*34*rad}],1.1,2);
    if(c%5===2)for(let i=0;i<n;i++)b.fire(t+36*i/n,p.x,p.y,aim+i*23*rad,id,1.95*pace,1.1,2);
    if(c%5===3)for(let i=0;i<n;i++)b.fire(t+r.span(0,8),p.x,p.y,(90+r.span(-88,88))*rad,id,r.span(1.15,2.7)*pace,1.1,2);
    if(c%5===4)for(const s of [-1,1])for(let i=0;i<m;i++)b.fire(t+28.8*i/m,p.x+10*s,p.y,(90-s*(72-143*i/(m-1)))*rad,id,2.25*pace,1.1,2);
  }
  return {visit:b.visit.bind(b),boss};
}

// 牢獄「十年無言」, numbers 21 to 24. Four beams make a cell about the player. Every 76
// frames a year is over and the walls come in. Twice a year the walls themselves let go
// grains that cross the cell at walking pace, first from left and right, then from top
// and bottom, set closer every year. She sits outside with her back turned and does
// nothing at all.
//          walls come in, side and top   left after ten years   grains apart      their pace       
// Easy          4.4 and 2.4                  68 × 78              24 to 15.9      .5 to .68
// Normal        5.0 and 2.9                  56 × 68              19 to 11.8      .56 to .83
// Hard          5.6 and 3.4                  44 × 58              15 to 8.5       .62 to .94
// Lunatic       5.6 and 3.4                  44 × 58              12.5 to 7.1     .72 to 1.13, and all four walls each time
const terms=[[4.4,2.4,24,.9,.5,.02,0],[5,2.9,19,.8,.56,.03,0],[5.6,3.4,15,.72,.62,.035,0],[5.6,3.4,12.5,.6,.72,.045,1]];
const year=76,opening=45;
const cellOf=(d:number)=>(f:number)=>{
  const k=Math.max(0,Math.min(10,Math.floor((f-opening)/year))),s=k+(k<10&&f>opening?ease((f-opening-k*year-year+18)/18):0);
  const q=Math.min(10,s);
  return {x:96,y:155+2.2*q,w:78-terms[d][0]*q,h:63-terms[d][1]*q,k};
};
function prison(d:number,end:number):Card{
  const [,,wide,closer,slow,faster,all]=terms[d],cell=cellOf(d);
  const b=new Barrage(end),seat={x:96,y:50};
  // A grain ends at the wall opposite, wherever that wall has got to by then
  const reach=(t:number,x:number,y:number,dx:number,dy:number)=>{
    for(let span=6;span<600;span++){
      const c=cell(t+span),px=x+dx*span,py=y+dy*span;
      if(Math.abs(px-c.x)>c.w-1.5||Math.abs(py-c.y)>c.h-1.5)return span;
    }
    return 600;
  };
  for(let k=0;k<10;k++)for(let half=0;half<2;half++){
    const t=opening+k*year+8+half*36;
    if(t>=end-20)break;
    const c=cell(t),gap=wide-closer*k,v=slow+faster*k;
    if(!half||all)for(const s of [-1,1]){
      const n=Math.floor(2*c.h/gap),off=(2*c.h-(n-1)*gap)/2+(s>0?gap/4:-gap/4)+(half?gap/2:0);
      for(let i=0;i<n;i++){
        const y=c.y-c.h+off+i*gap;
        if(Math.abs(y-c.y)<c.h-3)b.fire(t,c.x-s*(c.w-2),y,s>0?0:tau/2,16,v,1.05,5,reach(t,c.x-s*(c.w-2),y,s*v,0));
      }
    }
    if(half||all)for(const s of [-1,1]){
      const n=Math.floor(2*c.w/gap),off=(2*c.w-(n-1)*gap)/2+(s>0?gap/4:-gap/4)+(half?0:gap/2);
      for(let i=0;i<n;i++){
        const x=c.x-c.w+off+i*gap;
        if(Math.abs(x-c.x)<c.w-3)b.fire(t,x,c.y-s*(c.h-2),s>0?tau/4:-tau/4,14,v,1.05,5,reach(t,x,c.y-s*(c.h-2),0,s*v));
      }
    }
  }
  return {visit(f,ink){
    const c=cell(f),a=clip((f-12)/20),grow=ease((f-12)/26);
    // Bars drawn from the middle of each side outward while the cell closes
    for(const [x,y,u,v] of [[c.x-c.w,c.y-c.h,2*c.w,0],[c.x-c.w,c.y+c.h,2*c.w,0],[c.x-c.w,c.y-c.h,0,2*c.h],[c.x+c.w,c.y-c.h,0,2*c.h]]){
      ink(146,x+u*(1-grow)/2,y+v*(1-grow)/2,u*grow,v*grow,a,grow>.98?.55:.25);
    }
    for(let i=0;i<Math.min(10,Math.floor((f-opening)/year));i++){
      const x=20+5*(i%5)+34*Math.floor(i/5),since=f-opening-(i+1)*year;
      if(i%5===4)ink(341,x-12.5,26,0,0,clip(since/8),1.5);else ink(340,x,26,0,0,clip(since/8),1.4);
    }
    ink(342,seat.x,seat.y,0,0,clip((f+4)/10),1.5);
    b.visit(f,ink);
  },boss:()=>seat,hidden:()=>true,aim:f=>{const c=cell(f);return {x:c.x,y:c.y+c.h*.2}}};
}

// 家符「夕顔荘の門限」, numbers 25 to 28. Five children stand behind her. Each throws
// paper planes, wide of the player, that glide and sway as they go; and acorns that go
// up and come down where they will. When the evening bell rings every plane in the air
// turns for home. She herself throws nothing.
//          a plane every   wide by   gliding at    an acorn every   the bell every   home at
// Easy       40 frames      36°      .8 to 1.3        26              330             1.5
// Normal     26             32°      .9 to 1.45       16              270             1.7
// Hard       18             30°      1.0 to 1.6       11              240             1.9
// Lunatic    10             22°      1.55 to 2.5      6               210             2.8
const evenings=[[40,36,.8,26,330,1.5],[26,32,.9,16,270,1.7],[18,30,1,11,240,1.9],[10,22,1.55,6,210,2.8]];
function curfew(d:number,end:number):Card{
  const [plane,wide,pace,acorn,bell,homeward]=evenings[d];
  const b=new Barrage(end,90),r=dice(624);
  const boss=route(roam(9,[[0,96,70],[80,96,70]],130,end,[78,114,66,74],16),50);
  const kids:Point[]=[{x:30,y:50},{x:62,y:36},{x:96,y:28},{x:130,y:36},{x:162,y:50}];
  kids.forEach((kid,j)=>{
    for(let t=46+plane/5*j;t<end;t+=plane){
      const tx=lane(t),a=toward(kid,tx)+r.span(-wide,wide)*rad,v=r.span(1,1.6)*pace,sway=r.span(5,10),beat=r.span(46,70),phase=r()*tau;
      const at=(age:number)=>{const side=sway*sn(age*tau/beat+phase)*clip(age/20);return {x:kid.x+v*age*cs(a)-side*sn(a),y:kid.y-3+v*age*sn(a)+side*cs(a)}};
      const home=bell*Math.ceil((t+1)/bell),out=home-t,turn=at(out),back=Math.hypot(turn.x-kid.x,turn.y-kid.y)/homeward;
      const gone=(p:Point)=>p.x< -10||p.x>202||p.y>234;
      b.span(t,Math.min(end,home+10+back),(age,ink)=>{
        if(age<out){
          const p=at(age),q=at(age+.5);
          if(!gone(p))ink(355,p.x,p.y,q.x-p.x,q.y-p.y,clip((age+1)/4),1.15);
        }else if(!gone(turn)){
          // The bell: slow to a stop in ten frames, then straight home
          const s=age-out,q=ease((s-10)/Math.max(1,back));
          const x=turn.x+(kid.x-turn.x)*q,y=turn.y+(kid.y-turn.y)*q;
          if(s<10){const w=1-s/10;ink(355,x,y,cs(a)*w+(kid.x-turn.x)/back*(1-w),sn(a)*w+(kid.y-turn.y)/back*(1-w),1,1.15)}
          else ink(355,x,y,kid.x-turn.x,kid.y-turn.y,clip((back+10-s)/5),1.15);
        }
      });
    }
    for(let t=52+acorn/5*j;t<end;t+=acorn){
      const a=(-90+r.span(-82,82))*rad;
      b.fire(t+r.span(0,6),kid.x,kid.y-4,a,356,[{v:r.span(.8,1.7),g:[0,.02]}],1.05,2);
    }
  });
  return {visit(f,ink){
    kids.forEach((kid,j)=>ink(350+j,kid.x,kid.y+1.4*sn(f*.16+j*1.7),0,0,clip((f-8-4*j)/12),1.05));
    const s=f%bell,p=boss(f);
    if(f>=bell&&s<24)ink(357,p.x,p.y,0,0,1-s/24,.3+s*.34);
    b.visit(f,ink);
  },boss};
}
/** Four numbers to a card, Easy to Lunatic */
const ranks=(from:number,make:(d:number,end:number)=>Card):Table[number]=>[from,from+3,(no,end)=>make(no-from,end)];
export const table:Table=[ranks(17,scapegoat),ranks(21,prison),ranks(25,curfew)];
