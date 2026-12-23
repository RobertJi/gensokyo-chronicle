import {clip,cs,sn} from '../field.ts';
import {Barrage,dice,ease,lane,rad,roam,route,toward,type Card,type Point,type Step} from '../../th10/shots.ts';
import type {Table} from './index.ts';

const home={x:96,y:63};
type Rank=0|1|2|3;
const rankOf=(no:number)=>(no-1)%4 as Rank;

/** Mayumi's own ring of pins: fast, nearly still at sixty units, then off */
function pins(b:Barrage,t:number,p:Point,d:Rank){
  const n=[20,40,48,60][d];
  b.ring(t,p.x,p.y,n,Math.floor(t)*.37,127,[{v:4.2,a:-.12,d:28},{v:.84,a:.02,d:60},{v:2}],1.1);
  b.span(t-16,t+8,(age,ink)=>ink(82,p.x,p.y,0,0,.9*clip(age/6)*clip((24-age)/8),1.9-.055*age));
}

/** One archer looses a row of strings, square to the aim and slightly fanned.
 * Blue rows aim at the player and open 10 degrees apart, red ones fall. */
function volley(b:Barrage,t:number,p:Point,d:Rank,blue:boolean){
  const n=d?5:3,gap=d?13.3:18,open=d?10:18,v=[2,2.5,3.2,4][d],step=[1,1,1.5,1.5][d];
  const aim=blue?toward(p,lane(t)):90*rad;
  for(let j=0;j<n;j++){
    const k=j-(n-1)/2,x=p.x-k*gap*sn(aim)*-1,y=p.y-k*gap*cs(aim),a=aim-k*open*rad;
    if(x<-6||x>198)continue;
    for(let i=0;i*step<(d?17:20);i++)b.fire(t+i*step,x,y,a,i?blue?101:100:blue?121:120,v,i?.92:1.15,i?2:4);
    b.span(t-12,t+17,(age,ink)=>{
      const s=clip(age/12);
      ink(blue?81:80,x-14*(1-s)*cs(aim),y-14*(1-s)*sn(aim),0,0,.62*clip(age/8)*clip((29-age)/8),.62);
    });
  }
}

// 埴輪「弓兵埴輪」 and 「熟練弓兵埴輪」. Two pairs of archers take turns every
// twenty frames. The inner pair opens in blue, the outer one follows in red.
// Skilled archers of the outer pair answer every red row between with a blue one.
function archers(no:number,end:number):Card{
  const b=new Barrage(end),d=rankOf(no),t0=no===47?105:88;
  const spots=[[23,88],[64,72]].map(([x,y])=>[{x,y},{x:192-x,y}]);
  spots.flat().forEach(p=>b.span(46,end,(age,ink)=>{
    const s=ease(age/16);
    ink(86,home.x+(p.x-home.x)*s,home.y+(p.y-home.y)*s,0,1,clip(age/6),.9);
  }));
  for(let k=0;t0+20*k<end;k++){
    const t=t0+20*k,beat=k%4;
    if(beat%2===0)for(const p of spots[1])volley(b,t,p,d,beat===0);
    else for(const p of spots[0])volley(b,t,p,d,d<2&&beat===3);
    if(d>1&&(beat===2||d===3&&beat===0&&k))for(const p of spots[0])volley(b,t,p,d,true);
  }
  for(let t=t0+214;t<end;t+=100)pins(b,t,home,d);
  return {visit:b.visit.bind(b),boss:()=>home};
}

/** One swordsman alternates between a long thrust at the player and a wheel of
 * knives, 39 frames apart, stepping closer each time along his own path. */
function swordsman(b:Barrage,t0:number,path:number[][],side:number,d:Rank,acts:number,leave=false,odd=0){
  const every=39,n=path.length,v=[2,3,4,5][d],knives=[10,20,24,30][d],w=[1.5,1.5,2,2.5][d];
  const stops:number[][]=[];
  for(let k=0;k<=acts;k++){const [x,y]=path[k%n];stops.push([t0+every*k+(k?-8:0),side>0?x:192-x,y])}
  const at=route(stops,30),stay=t0+every*acts;
  b.span(t0-48,leave?stay:1e9,(age,ink)=>{
    const p=at(t0-48+age);
    ink(87,p.x,p.y,0,1,clip(age/8)*(leave?clip((acts*every+48-age)/8):1),.9);
  });
  for(let k=0;k<acts;k++){
    const t=t0+every*k,p=at(t);
    if((k+odd)%2){
      for(let j=0;j<knives;j++){
        const s=t+16*j/knives,q=at(s);
        b.fire(s,q.x,q.y,(-150+360*j/knives)*rad,110,w,1.2,2);
      }
    }else{
      const a=toward(p,lane(t)),u=cs(a),q=sn(a),step=2.6/v,long=d?17:11;
      for(let s=0;s<long;s+=step){
        const c=at(t+s),along=(c.x-p.x)*u+(c.y-p.y)*q;
        b.fire(t+s,p.x+along*u,p.y+along*q,a,s?111:116,v,1,2);
      }
    }
    b.span(t-9,t+18,(age,ink)=>{const q=at(t-9+age);ink((k+odd)%2?80:83,q.x,q.y,0,0,.85*clip(age/6)*clip((27-age)/8),(k+odd)%2?.85:.6)});
  }
}

// 埴輪「剣士埴輪」 and 「熟練剣士埴輪」. Two pairs of swordsmen, ten frames out of
// step. Each thrusts and wheels in turn while closing in, and goes back to his
// post after five actions.
function swordsmen(no:number,end:number):Card{
  const b=new Barrage(end),d=rankOf(no);
  const near=[[66,73],[79,100],[89,98],[78,112],[58,92]],far=[[24,88],[50,95],[56,102],[68,120],[44,104]];
  for(const side of [1,-1]){
    swordsman(b,96,near,side,d,Math.ceil((end-96)/39));
    // The outer pair starts with the wheel.
    swordsman(b,106,far,side,d,Math.ceil((end-106)/39),false,1);
  }
  for(let t=150;t<end;t+=51)pins(b,t,home,d);
  return {visit:b.visit.bind(b),boss:()=>home};
}

const soar=(v:number):Step[]=>[{v,d:20},{v:0,keep:true,g:[0,.023]}];
/** A horseman sinks past x. Every 37 frames he scatters barbs to both sides
 * behind him. They rise, are turned back after
 * two thirds of a second and come down again. */
function rider(b:Barrage,t0:number,x:number,d:Rank,arms:number[],v:number){
  const y=(s:number)=>22+(s>0?.6*s+.013*s*s:0),gone=110;
  b.span(t0-20,t0+gone+6,(age,ink)=>ink(88,x,y(age-26),0,1,clip(age/8),.95));
  for(let k=0;k<4;k++)for(let i=0;i<(d?11:8);i++){
    const t=t0+37*k+1.35*i,h=y(t-t0-6);
    if(h>222)return;
    if(!i)b.span(t-6,t+14,(age,ink)=>ink(84,x,y(t-t0-12+age),0,0,.8*clip(age/6)*clip((20-age)/8),.6));
    for(const a of arms)b.fire(t,x,h-3,(-90+a)*rad,105,soar(Math.abs(a)>50?v*1.25:v),.95,2);
  }
}
const spread=(d:Rank)=>d<2?[-33,33]:[-66,-22,22,66];
const pace=[.75,.75,.72,.78];

// 埴輪「騎馬兵埴輪」 and 「熟練騎馬兵埴輪」. Horsemen start one after another from
// left to right, wave upon wave, and leave V-shaped sheaves of barbs behind.
function horsemen(no:number,end:number):Card{
  const b=new Barrage(end),d=rankOf(no),r=dice(no*83);
  const [n,gap,t0]=[[4,24,102],[6,18,55],[6,12.5,122],[6,12.5,104]][d],wide=d?34:56;
  let shift=0;
  for(let i=0;t0+i*gap<end;i++){
    if(i&&i%n===0)shift=r.span(0,wide*.62);
    rider(b,t0+i*gap,11+wide*(i%n)+shift,d,spread(d),pace[d]);
  }
  for(let t=[162,112,195,165][d];t<end;t+=51)pins(b,t,home,d);
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 埴輪「がらんどうの無尽兵団」 and 「不敗の無尽兵団」. All three arms at once. The
// archers never stop, the swordsmen come next, and one file of horsemen
// follows them. After 343 frames the foot returns.
function legion(no:number,end:number):Card{
  const b=new Barrage(end),d=rankOf(no),late=no===59?26:0;
  for(const side of [1,-1]){
    const p={x:96-side*64,y:16};
    b.span(46,end,(age,ink)=>ink(86,p.x,p.y+30*(1-ease(age/16)),0,1,clip(age/6),.9));
    for(let k=0;100+late+40*k<end;k++)volley(b,100+late+40*k,p,d,k%2===0);
  }
  const path=[[15,46],[47,64],[52,72],[67,86],[66,92],[78,108],[80,116]];
  for(let w=0,t=105+late;t<end;t+=343,w++){
    for(const side of [1,-1])swordsman(b,t,path,side,d,Math.min(6,Math.ceil((end-t)/39)),true);
    const n=d?6:4,wide=d?34:56,gap=[24,18,14,13][d];
    for(let i=0;i<n;i++)if(t+93+i*gap<end)rider(b,t+93+i*gap,w%2?181-i*wide:11+i*wide,d,spread(d),pace[d]);
  }
  return {visit:b.visit.bind(b),boss:()=>home};
}

// 埴輪「偶像人馬造形術」 and 「アイドルクリーチャー」. A whole rank of horsemen rides
// down together. Twice they leave their barbs, and three times each throws a
// half ring of pins upwards that brakes and hangs over the field.
function idols(no:number,end:number):Card{
  const b=new Barrage(end),d=rankOf(no),r=dice(no*89);
  const boss=route(roam(no,[[0,96,60],[195,122,56],[330,100,60]],135,end,[70,122,52,64],24));
  const arms=d===3?[-62,-22,22,62]:[-24,24],m=[5,9,10,12][d];
  // s counts from the frame they set off, nine before the first barb
  const y=(s:number)=>64+(s>0?.45*s+.027*s*s:0);
  for(let w=0,t0=no===75?114:105;t0<end;t0+=135,w++){
    const slots:number[]=[];
    if(!d)for(let i=0;i<4;i++)slots.push(8+58*i+(w?r.span(-6,6):0));
    else{
      const skip=w?Math.floor(r()*4):1,shift=w?r.span(-6,6):0;
      for(let i=0;i<12;i++)if(i!==skip+1&&i!==skip+8-(w%2)*2)slots.push(8+16*i+shift);
    }
    for(const x of slots){
      b.span(t0-40,t0+72,(age,ink)=>ink(88,x,y(age-31),0,1,clip(age/9),.95));
      for(let k=0;k<2;k++)for(let i=0;i<11;i++){
        const t=t0+3+34*k+1.4*i,h=y(t-t0+9);
        for(const a of arms)b.fire(t,x,h-2,(-90+a)*rad,106,soar(Math.abs(a)>50?.95:.72),.95,2);
      }
      for(let k=0;k<3;k++){
        const t=t0+1+28*k,h=y(t-t0+9);
        for(let j=0;j<m;j++)b.fire(t,x,h-4,(-180+180*j/(m-1))*rad,122,[{v:2.2,a:-.072,d:24},{v:.47}],.95,2);
        b.span(t-10,t+8,(age,ink)=>ink(81,x,y(t-t0-1+age)-3,0,0,.75*clip(age/7)*clip((18-age)/8),.62));
      }
      b.span(t0-8,t0+20,(age,ink)=>ink(84,x,y(age+1)+6,0,0,.7*clip(age/8)*clip((28-age)/8),.75));
      b.span(t0+30,t0+54,(age,ink)=>ink(84,x,y(age+39)+6,0,0,.7*clip(age/8)*clip((24-age)/8),.75));
    }
  }
  return {visit:b.visit.bind(b),boss};
}
export const haniwa:Table=[[45,48,archers],[49,52,swordsmen],[53,56,horsemen],[57,60,legion],[73,76,idols]];
