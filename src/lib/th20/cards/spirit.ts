import {Barrage,dice,lane,rad,roam,route,toward,type Point,type Step} from '../../th10/shots.ts';
import {clip,cs,sn} from '../../th08/rule/field.ts';
import type {Scene,Table} from './index.ts';

type Pen=CanvasRenderingContext2D;
/** The boss gathers strength as a closing green disc and lets go in a yellow one, s is the first frame of the latter */
function burst(ctx:Pen,f:number,s:number,p:Point){
  const age=f-s,draw=(r:number,fill:string,rim:string,a:number)=>{
    ctx.save();ctx.globalAlpha=a;ctx.beginPath();ctx.arc(p.x,p.y,r,0,6.2832);ctx.fillStyle=fill;ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle=rim;ctx.stroke();ctx.restore();
  };
  if(age>-30&&age<-11)draw(90*(1-((age+30)/20)**1.3)+3,'#3f9048','#a8e09c',.34*clip((age+30)/6)*clip((-11-age)/3));
  if(age>=0&&age<16)draw(19+9.3*age,'#d0b440','#f8f09c',.8*clip((16-age)/12));
}

// 魅符「まつろわぬ沢の気」 and 「荒くれる沢の気」. Drops fall from just above the field, each at a pace of
// its own. A while after leaving they swing 0, 7.5 or 15 degrees to either side within 30 frames
// and keep that course. The boss takes a short hop every 60 frames.
//             game frames between drops, first one, drops at a time, pace, frames until the swing
const brooks:[number,number,number,number,number,number][]=[[7,-15,1,1.7,2.3,36.3],[2,-15,1,1.7,2.3,36.3],[3,-14,2,1.3,3.7,16.4],[1,-15,1,1.3,3.7,16.4]];
const hops=[[[0,96,64],[45,110,66],[105,96,60],[165,107,50],[225,114,56]],[[0,96,64],[45,109,69],[105,95,75],[165,84,80],[225,96,74]],
  [[0,96,64],[45,110,70],[105,94,75],[165,80,74],[225,94,68]],[[0,96,64],[45,82,58],[105,92,70],[165,79,60],[225,93,57]]];
function brook(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*17+3),[every,first,many,slow,fast,wait]=brooks[d];
  for(let t=first;t/2<end;t+=every)for(let i=0;i<many;i++){
    const v=r.span(slow,fast),swing=(Math.floor(r()*5)-2)*7.5*rad;
    const steps:Step[]=[{v,d:wait}];
    if(swing)for(let k=0;k<10;k++)steps.push({v,d:3,turn:swing*(k?.1:.05)});
    steps.push({v,turn:swing/20});
    b.fire(t/2+.1,r()*192,-8,90*rad,366,steps,1,0);
  }
  return {visit:b.visit.bind(b),boss:route(roam(no*7+1,hops[d],60,end+60,[76,116,50,80],16))};
}

// 魅符「うなされる森の気」 and 「息苦しい森の気」. Arms of blossoms grow from the boss: every 3 frames and 8 units
// further out each arm bears a ring of leaves, strewn up to 14 off its line. The leaves creep away
// from their blossom and speed up all the way. On Easy the player stands midway between two of
// the four arms, otherwise one arm points at them, and Hard and Lunatic have six.
//             arms, leaves of a ring, frames between waves, first wave
const groves:[number,number,number,number][]=[[4,3,180,18],[4,5,170.5,18],[6,7,160,19],[6,9,150.2,18.2]];
const glades=[[[0,96,64],[105,87,58]],[[0,96,64],[105,88,57]],[[0,96,64],[105,85,62]],[[0,96,64],[105,107,68],[255,95,64]]];
const LEAF:Step[]=[{v:.09,a:.0062}];
function grove(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),r=dice(no*29+5),[arms,leaves,round,first]=groves[d];
  const boss=route(roam(no*5+2,glades[d],round,end+round,[78,114,54,72],16));
  for(let s=first-1;s<end;s+=round){
    const p=boss(s),aim=toward(p,lane(s))+(d?0:Math.PI/4);
    for(let j=0;j<28;j++)for(let i=0;i<arms;i++){
      const a=aim+i*2*Math.PI/arms,w=r()*2*Math.PI,q=14*Math.sqrt(r()),x=p.x+8*j*cs(a)+q*cs(w),y=p.y+8*j*sn(a)+q*sn(w);
      const turn=r()*2*Math.PI,t=s+3*j;
      if(x<-14||x>206||y<-14||y>238||t>end)continue;
      for(let k=0;k<leaves;k++){
        const h=turn+k*2*Math.PI/leaves;
        b.fire(t,x+3.3*cs(h),y+3.3*sn(h),h,373,LEAF,1,4).show=t+2;
      }
      b.span(t,t+8,(age,ink)=>ink(393,x,y,1,0,(d?.95:.7)*clip((age+1)/2)*clip((8-age)/4.5),1.08-.05*age));
    }
  }
  return {visit:b.visit.bind(b),boss,back:(ctx,f)=>{
    const s=first+round*Math.max(0,Math.floor((f-first+31)/round));burst(ctx,f,s,boss(s));
  }};
}

// 魑符「荒ぶる山の気」 and 「怒れる山の気」. Rings of fire burst from the boss at random angles, gather speed for
// 39 frames and strike the walls. Any of the four throws them back once at a third of their pace, and
// for the next 30 frames they are drawn down. The boss moves 60 frames after a volley, the next
// one follows 120 after it.
//             ways, rings, frames between rings
const peaks:[number,number,number][]=[[2,12,6],[6,16,5],[8,24,4],[8,32,2.5]];
const ledges=[[[0,96,72],[195,85,74]],[[0,96,72],[200,88,78]],[[0,96,72],[215,106,68]],[[0,96,72],[200,104,76]]];
const [SLOW,FAST,SPURT]=[.1,3.05,39];
function peak(no:number,d:number,end:number):Scene{
  const b=new Barrage(end+10),haze=new Barrage(end+10),r=dice(no*31+7),[ways,rings,gap]=peaks[d],round=rings*gap+120,first=30.25;
  const boss=route(roam(no*3+4,ledges[d],round,end+round,[78,114,62,82],18));
  const a=(FAST-SLOW)/SPURT,run=(SLOW+FAST)/2*SPURT;
  /** Frames until a bullet has covered the way q, and its pace by then */
  const reach=(q:number)=>q>run?[SPURT+(q-run)/FAST,FAST]:(v=>[(v-SLOW)/a,v])(Math.sqrt(SLOW*SLOW+2*a*q));
  for(let s=first;s<end;s+=round){
    const p=boss(s);
    for(let j=0;j<rings;j++){
      const t=s+j*gap,turn=r()*2*Math.PI;
      if(t>end)break;
      for(let i=0;i<ways;i++){
        const h=turn+i*2*Math.PI/ways,u=cs(h),w=sn(h),x=p.x+14.4*u,y=p.y+14.4*w;
        const side=(u>0?192-x:-x)/u,rise=(w>0?224-y:-y)/w,[d1,v]=reach(Math.min(side,rise));
        const steps:Step[]=d1>SPURT?[{v:SLOW,a,d:SPURT},{v:FAST,d:d1-SPURT}]:[{v:SLOW,a,d:d1}];
        steps.push({v:v/3,face:side<rise?Math.atan2(w,-u):Math.atan2(-w,u),g:[0,.04],d:30},{v:0,keep:true});
        // It takes shape as it leaves the red haze it was born in
        const shot=b.fire(t,x,y,h,380,steps,1,0);
        shot.show=t+5;shot.grow=age=>.4+.6*clip((age-5)/9);
      }
      haze.span(t-1,t+12,(age,ink)=>{
        for(let i=0;i<ways;i++){const h=turn+i*2*Math.PI/ways;ink(390,p.x+14.4*cs(h),p.y+14.4*sn(h),1,0,.55*clip((age+1)/3)*clip((13-age)/6),.95)}
      });
    }
  }
  return {visit:(f,ink)=>{b.visit(f,ink);haze.visit(f,ink)},boss,back:(ctx,f)=>{
    const s=first+1.5+round*Math.max(0,Math.floor((f-first+30)/round));burst(ctx,f,s,boss(s));
  }};
}
export const spirit:Table=[[[13,14,15,16],brook],[[17,18,19,20],grove],[[21,22,23,24],peak]];
