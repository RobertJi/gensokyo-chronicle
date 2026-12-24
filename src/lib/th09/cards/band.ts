import {clip,cs,sn,tau} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Step} from '../../th10/shots.ts';
import {petals} from '../engine.ts';
import type {Call,Scene,Table} from './index.ts';

const DROP=700,NOTE=710,RICE=720,DOT=736,RED=0,BLUE=1,YELLOW=5,WHITE=6,ROSE=7;
/**
 * One note. far gives the distance covered at every age, bend a later course. All notes leave at the same angle
 * and turn on themselves by 7.5 degrees a frame wherever they fly.
 */
function note(b:Barrage,t:number,x:number,y:number,angle:number,tint:number,far:(age:number)=>number,bend?:{at:number,angle:number,v:number}){
  let life=30;
  while(life<420&&Math.abs(far(life))<250)life+=10;
  b.span(t,t+(bend?400:life),(age,ink)=>{
    const q=far(bend?Math.min(age,bend.at):age),rest=bend?Math.max(0,age-bend.at)*bend.v:0;
    const px=x+q*cs(angle)+(bend?rest*cs(bend.angle):0),py=y+q*sn(angle)+(bend?rest*sn(bend.angle):0);
    if(px<8||px>184||py< -14||py>238)return;
    const w=(238-7.5*age)*rad,born=clip((age+.5)/3);
    ink(NOTE+tint,px,py,cs(w),sn(w),born,1.5-.5*born);
  });
}
/** Curved flight at speed v: [frames, degrees per frame] one after another, straight on afterwards */
function winding(v:number,bends:number[][],side:number):Step[]{
  const out:Step[]=[],d=2.5;
  let half=0;
  for(const [frames,rate] of bends)for(let k=0;k<frames/d;k++){
    const h=side*rate*rad*d/2;
    out.push({v,d,turn:half+h});half=h;
  }
  return [...out,{v,turn:half}];
}

// Lyrica, 騒符「ソウルノイズフロー」. Rows of seven drops, 11.5 degrees apart, leave the same point every
// eight frames. Each row sways 22.5 degrees back, 45 on, 22.5 back and 45 on again, 15 frames a time, and then
// flies straight. The fairy class has one stream of eight rows and three rows of white rounds between them,
// the last one cut short. The witch class has a red and a blue stream that mirror each other.
const sway=[[15,-1.5],[15,3],[15,-1.5],[15,3]];
type Flow={y:number,gap:number,v:number,streams:[id:number,side:number,first:number,rows:number,shots:number][]};
const flows:Record<string,Flow>={
  fairy1:{y:33.5,gap:11.1,v:1.69,streams:[[DROP+RED,1,35.7,8,56],[DOT,1,40.2,3,17]]},
  witch1:{y:2.8,gap:11.55,v:1.6,streams:[[DROP+BLUE,1,34,8,56],[DROP+RED,-1,38.3,8,56]]},
  witch3:{y:4,gap:11.5,v:1.68,streams:[[DROP+BLUE,-1,33.5,8,56],[DROP+RED,1,38,8,56]]},
};
function flow(calls:Call[],kinds:string[],end:number):Scene{
  const b=new Barrage(end);
  calls.forEach((c,i)=>{
    const q=flows[kinds[i]];
    for(const [id,side,first,rows,shots] of q.streams)for(let k=0;k<rows;k++)for(let j=0;j<7&&7*k+j<shots;j++){
      const t=c.f+first+8*k,a=(34.9+q.gap*j)*rad;
      b.fire(t,96-3.8*side,q.y,side>0?a:tau/2-a,id,winding(q.v,sway,side),1,7).show=t+3;
    }
  });
  return {calls,visit:b.visit.bind(b),boss:()=>({x:96,y:kinds[0]==='fairy1'?36:8})};
}

// Merlin, 騒符「ソウルゴーハッピー」. One long string of bullets, two frames apart, aimed as a whole at the player.
// It swings 47 degrees out, 94 across and 94 back before it takes the aimed heading again. The witch
// class strings blue drops, the fairy class white rounds and rice in turn. The rounds miss a few beats, skip lists them.
const swing=[[7.5,6.22],[15,-6.22],[15,6.22],[7.5,-6.22]];
type String={first:number,shots:number,side:number,witch:boolean,skip:number[][]};
const strings:Record<string,String>={
  fairy1:{first:33.8,shots:104,side:1,witch:false,skip:[[26,41],[46,59],[82,85]]},
  fairy2:{first:34,shots:106,side:1,witch:false,skip:[[30,39]]},
  fairy4:{first:33.4,shots:120,side:-1,witch:false,skip:[[20,29],[32,33],[40,43],[48,61]]},
  witch1:{first:34,shots:100,side:1,witch:true,skip:[]},
  witch3:{first:34.5,shots:96,side:1,witch:true,skip:[]},
  witch5:{first:34,shots:96,side:1,witch:true,skip:[]},
};
function string(calls:Call[],kinds:string[],end:number):Scene{
  const b=new Barrage(end),at={x:95.5,y:31.5};
  calls.forEach((c,i)=>{
    const q=strings[kinds[i]],aim=toward(at,lane(c.f+q.first)),path=winding(3.5,swing,q.side);
    for(let k=0;k<q.shots;k++){
      const round=!q.witch&&k%2===0;
      if(round&&q.skip.some(([s,e])=>k>=s&&k<=e))continue;
      b.fire(c.f+q.first+2*k,at.x,at.y,aim,q.witch?DROP+BLUE:round?DOT:RICE+BLUE,path,1,3);
    }
  });
  return {calls,visit:b.visit.bind(b),boss:()=>at};
}

// Lunasa, 騒符「ノイズメランコリー」. Ten bullets rise from under the lower edge, 14.4 apart and six frames one after
// another, counted from the right. They creep up for 143 frames and then keep accelerating.
// Colours alternate: white and red for the fairy class, yellow and red for the witch class.
function rising(calls:Call[],from:[x:number,first:number][],witch:boolean,end:number):Scene{
  const b=new Barrage(end);
  calls.forEach((c,i)=>{
    const [x,first]=from[i];
    for(let j=0;j<10;j++)b.fire(c.f+first+6*j-12,x-14.4*j,227,-tau/4,j%2?DROP+RED:witch?DROP+YELLOW:DOT,[{v:.25,d:155.5},{v:.25,a:.0333}],1,1);
  });
  return {calls,visit:b.visit.bind(b),boss:()=>({x:160,y:222})};
}

/** The boss scenes also draw the flower that announces some of the attacks */
function live(b:Barrage,calls:Call[],flowers:number[][],stops:number[][],glide:number):Scene{
  const card={calls:flowers.map(([f,x,y])=>({f,petals:[[x,y]]}))};
  return {calls,visit:b.visit.bind(b),boss:route(stops,glide),back:(ctx,f)=>petals(ctx,card,f)};
}

// 騒符「リリカ・ソロライブ」. Lyrica opens with a ring of 56 notes. After a flower she fires rings of 16 drops
// every four frames. All drops run a full circle back to her, so that they fill a ball of constant size, then
// bend the other way, speed up and leave along its edge.
function lyrica(end:number):Scene{
  const b=new Barrage(end),r=dice(16);
  const ring=(t:number,x:number,y:number)=>{for(let j=0,w=r()*tau;j<56;j++)note(b,t,x,y,w+j*tau/56,RED,age=>2.28*age)};
  const ball=(t:number,x:number,y:number,phase:number)=>{
    const path:Step[]=[],w=7.42*rad,d=3;
    let half=0;
    // 48 frames of circle, 24 frames of counter bend with rising speed
    for(let k=0;k<24;k++){
      const h=(k<16?w:-5.16*rad)*d/2,rise=(age:number)=>1.83+.965*Math.max(0,Math.min(1,(age-52.5)/19.5));
      path.push({v:rise(k*d+d/2),d,turn:half+h});half=h;
    }
    path.push({v:2.795,turn:half});
    for(let k=0;k<14;k++)for(let j=0;j<16;j++)b.fire(t+4*k,x,y,phase*rad+j*tau/16,DROP+RED,path);
  };
  ring(5,97,65);ball(82.3,54.7,45.4,18.1);ball(228.3,98.2,37.5,6.4);
  ring(356.3,65.5,64);ring(414.3,107,39);ring(474.6,70,14);
  ball(554,54.7,45.4,18.1);ball(700,98.2,37.5,6.4);
  const level='Class Dragon　Level 03';
  return live(b,[{f:5,at:1770.37,level},{f:349,at:1782.78,level},{f:536,at:1772.34,level}],
    [[55,54.7,45.4],[201,98.2,37.5],[527,54.7,45.4],[673,98.2,37.5]],
    [[0,97,65],[62,54.7,45.4],[214,98.2,37.5],[344,65.5,64],[414,107,39],[474,70,14],[532,54.7,45.4],[686,98.2,37.5],[816,65.5,64]],30);
}

// 騒符「メルラン・ハッピーライブ」. Two spiral arms start side by side and turn away from each other, one of notes and
// one of small rounds. Three volleys of three files each follow the player from a moving Merlin, every file
// with eight speeds. After a flower she sends one dense file of notes that keeps accelerating.
function merlin(end:number):Scene{
  const b=new Barrage(end);
  /** level sets speed and length, whites are the first and last round that really appear */
  const spiral=(t:number,x:number,y:number,level:number,start:number,whites=[0,999])=>{
    const v=1+.1*level,notes=50+10*level,rounds=[77,84,93][level-3],step=[5.93,5.8,5.6][level-3];
    for(let k=0;k<notes;k++)note(b,t+k/2,x,y,(start-3-7.4*k)*rad,WHITE,age=>v*age);
    for(let k=0;k<rounds;k++)if(k>=whites[0]&&k<=whites[1])b.fire(t+.52*k,x,y,(start+3+step*k)*rad,DOT,v);
  };
  const files=(t:number,x:number,y:number,spread:number)=>{
    const aim=toward({x,y},lane(t));
    for(const side of [-1,0,1])for(let k=0;k<8;k++)note(b,t,x,y,aim+side*spread*rad,WHITE,age=>(1.4+.36*k)*age);
  };
  const line=(t:number,x:number,y:number)=>{
    const aim=toward({x,y},lane(t));
    for(let k=0;k<37;k++)note(b,t+k/2,x,y,aim,WHITE,age=>1.5*age+.0333*age*age);
  };
  spiral(4,95.4,63.7,3,174);line(124,61,34);
  files(206.7,96,62,44);files(221.8,72,48,37.5);files(237,94.5,23,31.5);spiral(295,129,55,4,185);
  spiral(398,97.3,62.4,5,211,[45,999]);spiral(504.5,142,57,5,193,[999,999]);spiral(632,100,30,5,181);spiral(750.5,65,54,5,190);
  return live(b,[{f:5,at:1888.77,level:'Class Dragon　Level 03'},{f:208,at:1898.3,level:'Class Dragon　Level 04'},{f:399,at:1906.93,level:'Class Dragon　Level 05'}],
    [[98,61,36]],
    [[0,95.4,63.7],[94,61,34],[199,96,62],[221,72,48],[237,94.5,23],[291,129,55],[396,97.3,62.4],[504,142,57],[628,100,30],[742,65,54]],26);
}

// 騒符「ルナサ・ソロライブ」. Lunasa sets three rings of eight notes, one below the other. Then she sprinkles small
// crosses of four, rice and rounds in turn, one every frame around herself. After a flower two arms
// swing out on both sides of the player, two rows each, four notes long at level 3 and five at level 5.
// They stop after 30 frames and cross on the way down.
function lunasa(end:number):Scene{
  const b=new Barrage(end),r=dice(20);
  const rings=(t:number,points:number[][])=>points.forEach(([x,y,phase],k)=>{for(let j=0;j<8;j++)note(b,t+4*k,x,y,(phase+45*j)*rad,YELLOW,age=>.75*age)});
  const sprinkle=(t:number,frames:number,x:number,y:number)=>{
    for(let k=0;k<frames;k++)b.ring(t+k,x+r.span(-32,32),y+r.span(-32,32),4,r()*tau,k%2?DOT:RICE+ROSE,.6);
  };
  const wings=(t:number,x:number,y:number,shots:number)=>{
    const aim=toward({x,y},lane(t));
    for(const side of [-1,1])for(const row of [-5.5,5.5])for(let k=0;k<shots;k++)
      note(b,t,x,y,aim+(side*59+row)*rad,YELLOW,age=>(2+4*k/(shots-1))*(age-age*age/60),{at:30,angle:aim+(row-side*24)*rad,v:.95});
  };
  rings(7,[[101.7,79,36],[90.5,96,26],[92,113,12]]);sprinkle(76,62,140,45);
  rings(185,[[104,80,6],[88.5,98.4,26],[116.5,114.6,43]]);sprinkle(260,56,138,42);
  rings(364,[[94.5,72,20],[84.5,87,30],[71.5,104,14]]);wings(454.5,125,28,4);
  sprinkle(494,71,97,62);wings(629,46,45,5);sprinkle(697,65,96,46);
  return live(b,[{f:9,at:1991.97,level:'Class Dragon　Level 02'},{f:493,at:2108.77,level:'Class Dragon　Level 05'}],
    [[433,125,28],[607,46,45],[806,130,24]],
    [[0,97,62],[74,140,45],[180,98,62],[258,138,42],[358,90,55],[441,125,28],[490,97,62],[605,46,45],[692,96,46],[798,130,24]],32);
}

const fairy=(n:number)=>'Class Fairy　Level 0'+n,witch=(n:number)=>'Class Witch　Level 0'+n;
export const band:Table=[
  [[15],(_,kind,end)=>kind===2
    ?flow([18,246,474,702].map(f=>({f,at:1727.47,level:fairy(1),petals:[[96,36]]})),Array(4).fill('fairy1'),end)
    :flow([{f:18,at:1735.3,level:witch(1),petals:[[96,8]]},{f:246,at:1763.67,level:witch(3),petals:[[96,8]]},{f:474,at:1735.3,level:witch(1),petals:[[96,8]]},{f:702,at:1763.67,level:witch(3),petals:[[96,8]]}],['witch1','witch3','witch1','witch3'],end)],
  [[17],(_,kind,end)=>kind===2
    ?string([[18,1836.63,1],[270,1853.27,2],[522,1878.93,4]].map(([f,at,n])=>({f,at,level:fairy(n),petals:[[96,32]]})),['fairy1','fairy2','fairy4'],end)
    :string([[18,1847.1,1],[270,1863.57,3],[522,1914.17,5]].map(([f,at,n])=>({f,at,level:witch(n),petals:[[96,32]]})),['witch1','witch3','witch5'],end)],
  [[19],(_,kind,end)=>kind===2
    ?rising([[18,2032.1],[258,2041.83],[498,2032.1]].map(([f,at],i)=>({f,at,level:fairy(2),petals:[[[165.5,163.5,165.5][i],222]]})),[[165.5,43.5],[163.5,43.5],[165.5,43.5]],false,end)
    :rising([[18,2046.7],[258,2067.8],[498,2046.7]].map(([f,at],i)=>({f,at,level:witch(3),petals:[[[157.5,163.3,157.5][i],222]]})),[[157.5,41.2],[163.3,41.2],[157.5,41.2]],true,end)],
  [[16],(_,__,end)=>lyrica(end)],
  [[18],(_,__,end)=>merlin(end)],
  [[20],(_,__,end)=>lunasa(end)],
];
