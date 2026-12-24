import {Barrage,dice,lane,rad,route,toward,type Point,type Step} from '../../th10/shots.ts';
import {clip,tau} from '../../th08/rule/field.ts';
import type {Call,Scene,Table} from './index.ts';

/** Rest, then gather speed along the heading for a while */
const depart=(rest:number,a:number,over:number):Step[]=>[{v:0,d:rest},{v:0,a,d:over},{v:a*over}];
/** Shoot out and brake to a stop at distance r */
const brake=(r:number,over:number):Step=>({v:2*r/over,a:-2*r/over/over,d:over});
/** A soft light that gathers on the caster before a volley */
function charge(b:Barrage,t:number,x:number,y:number,id:number){
  b.span(t-10,t+1,(age,ink)=>{const s=clip(age/4)*clip((11-age)/3);ink(80+id,x,y,0,0,.55*s,.5+.02*age);ink(86,x,y,0,0,.8*s,.3)});
}

// 凍符「パーフェクトフリーズ」. A ring opens round the middle, freezes 27 frames later and rests as white
// grains lying in all directions. After another 29 frames each one sets out the way it points.
// Lv2 is one ring of grains with a ball in every gap, Lv3 two rings of grains of different speed.
const freezes:Record<string,{rings:number[],n:number,v:number}>={
  '2-2':{rings:[1.744],n:38,v:.52},'2-3':{rings:[1.848],n:40,v:1.29},
  '3-2':{rings:[1.73,1.355],n:54,v:.54},'3-4':{rings:[1.93,1.45],n:58,v:1.5},
};
const froze:[number,number,number][][]=[ // f, seconds of the footage, level
  [[18,1660.93,2],[222,1660.93,2],[426,1667.67,3],[630,1667.67,3]],
  [[18,1674.89,2],[222,1674.89,2],[426,1671.13,4],[630,1671.13,4]],
];
function freeze(no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),x=96,y=64,roll=dice(no*37+kind),stay=26.9;
  const calls:Call[]=froze[kind-2].map(([f,at,level])=>({f,at,level:`Class ${kind===2?'Fairy':'Witch'}　Level 0${level}`,petals:[[x,y]]}));
  for(const [f,,level] of froze[kind-2]){
    const {rings,n,v}=freezes[kind+'-'+level],t=f+35.5,m=kind===2?2*n:n,start=roll()*tau/n;
    // Both rings freeze into the same pattern
    const lie=Array.from({length:m},()=>roll()*tau);
    for(const speed of rings)for(let j=0;j<m;j++){
      const a=start+j*tau/m,r=speed*stay,ball=kind===2&&j%2===1;
      b.fire(t,x,y,a,ball?626:611,speed,1,2,stay);
      b.fire(t+stay,x+r*Math.cos(a),y+r*Math.sin(a),lie[j],ball?626:616,depart(28.6,v/32,32),1,0);
    }
  }
  return {calls,visit:b.visit.bind(b),boss:()=>({x,y})};
}

// 凍符「コールドディヴィニティー」. Cirno takes turns at three volleys: a ring of 66 grains that brakes on a
// circle and leaves it 80° to either side in turn, sixteen rays of three balls, one ray at the player, and a
// shower of grains that fall straight down at speeds of their own.
function divinity(no:number,_:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no*53);
  // Two stretches of the footage, frames of the demo less frames of the footage from 1643.6 s on
  const shift=[30,354],cut=462;
  const ring=(t:number,x:number,y:number)=>{
    charge(b,t,x,y,2);
    for(let j=0;j<66;j++)b.fire(t,x,y,(j+.5)*tau/66,612,[brake(30,32),{v:1.95,turn:(j%2?80:-80)*rad}],1,2);
  };
  const rays=(t:number,x:number,y:number)=>{
    charge(b,t,x,y,1);
    const aim=toward({x,y},lane(t-6));
    for(let j=0;j<16;j++)for(const v of [1.15,1.5,1.83])b.fire(t,x,y,aim+j*tau/16,626,v,1,2);
  };
  const shower=(t:number,x:number,y:number)=>{
    charge(b,t,x,y,1);
    for(let j=0;j<46;j++)b.fire(t+j*.35,x+roll.span(-26,26),y+roll.span(-9,18),tau/4,611,roll.span(1,3.6),1,3);
  };
  const plan:[(t:number,x:number,y:number)=>void,number,number,number][]=[
    [ring,-5.2,95.7,64.2],[rays,45.4,57,41],[rays,125.6,102,47],[ring,205.2,61.8,33],[shower,256.5,103,41],[shower,325,64,24],[rays,386,103,14],
  ];
  for(const [i,s] of shift.entries())for(const [volley,f,x,y] of plan)if(i?f>108:f+s<cut)volley(f+s,x,y);
  const walk=[[-30,54,-12],[-8,96,60],[10,96,59],[36,58,42],[95,58,41],[122,102,46],[172,102,46],[194,62,34],[218,62,34],[243,102,41],[288,103,41],[308,65,20],[340,64,22],[367,98,40],[380,103,43],[430,102,42]];
  return {
    calls:[{f:0,at:1642.6,level:'Boss Attack'},{f:cut,at:1643.6+(cut-shift[1])/30,level:'Boss Attack'}],
    visit:b.visit.bind(b),
    boss:route([...walk.map(([f,x,y])=>[f+shift[0],x,y]),...walk.filter(([f])=>f>110).map(([f,x,y])=>[f+shift[1],x,y])],26),
  };
}

/**
 * A songbird flies straight on at 1.5 a frame. The light behind it drops something every few frames,
 * the drops wait and set out 51 frames after the bird itself was there.
 */
const flight=1.5,wait=51.2;
function bird(b:Barrage,t:number,p:Point,heading:number,lag:number,first:number,step:number,far:number,drop:(at:Point,shown:number,leave:number,k:number)=>void){
  const u=Math.cos(heading),w=Math.sin(heading);
  b.fire(t,p.x,p.y,heading,641,flight,1,4);
  b.fire(t+lag/flight,p.x,p.y,heading,650,flight,1,6);
  for(let k=0,d=first;d<far;k++,d+=step){
    const at={x:p.x+u*d,y:p.y+w*d};
    if(at.x>20&&at.x<172&&at.y> -4&&at.y<228)drop(at,t+(d+lag)/flight-1.5,t+wait+d/flight,k);
  }
}

// 鳥符「ヒューマンケージ」 and its double. A bird crosses the field at one height and strews kunai that lie on
// the line. Every drop points 6° further than the last one, so the line unrolls into a cage from the end
// where the bird came in. In the double one a second bird comes in from the left at the same time.
// f, seconds, level, then the direction of the first drop of each bird
const cages:Record<number,[number,number,number,...number[]][]>={
  2:[[18,2180,1,35],[218,2205.35,3,122],[418,3035.47,10,276],[640,3035.47,10,60]],
  3:[[18,2184.65,1,134,-2],[222,2184.65,1,20,250],[426,2184.65,1,300,75],[630,2184.65,1,215,155]],
};
// frames between drops, gain in speed per frame, number of directions, and whether balls go with them
const strew:Record<string,[number,number,number,boolean]>={'2-1':[4.67,.034,2,false],'2-3':[4.5,.0395,2,false],'2-10':[3.04,.053,4,true],'3-1':[4.5,.0362,2,false]};
function cage(_:number,kind:number,end:number):Scene{
  const b=new Barrage(end),y=kind===2?112.5:96,calls:Call[]=[];
  for(const [f,at,level,...starts] of cages[kind]){
    calls.push({f,at,level:`Class ${kind===2?'Fairy':'Witch'}　Level ${String(level).padStart(2,'0')}`,petals:[[24,y],[168,y]]});
    const [every,a,arms,balls]=strew[kind+'-'+level],way=level>9?-1:1;
    for(const [side,start] of starts.entries()){
      // The bird reaches the edge as the flower mark closes
      const t=f+30,x=side?12.5:179.5;
      bird(b,t,{x,y},side?0:tau/2,13,10,every*flight,190,(p,shown,leave,k)=>{
        for(let j=0;j<arms;j++){
          const h=(start+6*way*k)*rad+j*tau/arms;
          b.fire(shown,p.x,p.y,h,630,depart(leave-shown,balls?.9*a:a,60),1,3);
          if(balls)b.fire(shown,p.x,p.y,h,626,depart(leave-shown,a,60),1,3);
        }
      });
    }
  }
  return {calls,visit:b.visit.bind(b),boss:()=>({x:96,y})};
}

// 鳥符「ミステリアスソング」. Mystia mostly opens with a spiral: sixteen spokes of three green balls, one every
// half frame from 90° beside the player round to the far side. They brake, and fly on at once, the early
// spokes faster than the late ones. A bird follows at the player and leaves balls and kunai in turn, each
// pointing 6° further. At times seven birds go out at once, 30° apart, and their drops all fly back.
function song(no:number,_:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(no*71);
  const drops=(a:number,heading:(k:number)=>number)=>(p:Point,shown:number,leave:number,k:number)=>{
    b.fire(shown,p.x,p.y,heading(k),k%2?630:626,depart(leave-shown,a,60),1,3);
  };
  const solo=(t:number,x:number,y:number,a:number)=>{
    const start=roll()*tau;
    bird(b,t,{x,y},toward({x,y},lane(t)),17,6.2,7.5,240,drops(a,k=>start+6*k*rad));
  };
  const spiral=(t:number,x:number,y:number,a:number,way:number)=>{
    const aim=toward({x,y},lane(t-6));
    charge(b,t,x,y,3);
    for(let i=0;i<16;i++)for(const r of [21.4,34.6,47.9])
      b.fire(t+i/2,x,y,aim+way*(18*i-90)*rad,603,[brake(r,32),{v:0,a:.15-.0047*i,d:28},{v:28*(.15-.0047*i)}],1,2);
    solo(t+11,x,y,a);
  };
  const flock=(t:number,x:number,y:number,a:number)=>{
    const aim=toward({x,y},lane(t-10));
    charge(b,t,x,y,1);
    for(let i=0;i<7;i++){const h=aim+(30*i-90)*rad;bird(b,t,{x,y},h,17,6.2,7.5,240,drops(a,()=>h+tau/2))}
  };
  // Two stretches of the footage: from 2216.2 s on, 30 frames later in the demo, and from 3019 s on, 524 later
  const one=30,two=524,cut=490,soft=.036,hard=.043;
  spiral(one-9.5,94.5,64,soft,-1);spiral(one+62.5,138.5,50,soft,1);flock(one+138,95.5,32.5,soft);
  spiral(one+201.5,45,37.5,soft,1);flock(one+277,91,60.5,soft);spiral(one+339,124.5,32.7,soft,1);spiral(one+413,93,15.5,soft,1);
  solo(two-9.5,95.5,60,hard);spiral(two+41,138,50,hard,-1);spiral(two+114.5,95,63.5,hard,-1);
  flock(two+190,56,43,hard);spiral(two+253,97.5,26,hard,-1);
  const stops=[[-30,56,-12],[-12,96,60],[28,96,60],[50,138,48],[100,138,48],[118,99,34],[167,96,31],[187,54,39],[240,52,42],[266,92,57],[302,91,58],[324,121,39],[344,123,32],[380,123,33],[402,93,15],[440,95,17]].map(([f,x,y])=>[f+one,x,y])
    .concat([[-12,95,59],[8,96,57],[30,137,48],[78,137,48],[102,98,59],[150,96,62],[171,57,44],[234,56,44],[252,97,22],[300,97,20]].map(([f,x,y])=>[f+two,x,y]));
  return {
    calls:[{f:0,at:2215.2,level:'Boss Attack'},{f:cut,at:3019+(cut-two)/30,level:'Boss Attack'}],
    visit:b.visit.bind(b),boss:route(stops,24),
  };
}
export const ice:Table=[[[13],freeze],[[14],divinity],[[21,22],cage],[[23],song]];
