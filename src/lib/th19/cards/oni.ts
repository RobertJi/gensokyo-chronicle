import {clip,sn,tau} from '../../th17/field.ts';
import {Barrage,rad,type Card,type Point} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const disc=(g:Pen,r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  disc(g,r,c);
};
/** The oni's ball: plain white inside a thin dark rim */
const ball=(rim:string,edge:string)=>(g:Pen)=>{disc(g,6.2,edge);disc(g,5.9,rim);disc(g,5.05,'#fff')};

export const sprites:Sprites={
  320:{radius:4,half:7,turn:'none',draw:ball('#2f3a78','#2f3a7850')},
  321:{radius:4,half:7,turn:'none',draw:ball('#6b2f34','#6b2f3450')},
  // White core in a magenta glow, the light adds up where balls crowd
  322:{radius:4.4,half:15,turn:'none',light:true,draw:g=>bloom(g,14.5,[[0,'#fff'],[.4,'#fff'],[.47,'#ff94ff'],[.57,'#f24cffe0'],[.71,'#c43af890'],[.86,'#8c28e038'],[1,'#7018c800']])},
  323:{radius:1.2,half:4,draw:g=>{for(const [a,b,c] of [[2.3,1.9,'#8a2f6ac0'],[1.8,1.45,'#fff']] as const){g.fillStyle=c;g.beginPath();g.ellipse(0,0,a,b,0,0,tau);g.fill()}}},
  // Suika as a cloud: cool while she hunts, rosy while she backs away
  324:{radius:0,half:24,turn:'none',draw:g=>bloom(g,23,[[0,'#fbffff'],[.34,'#e6fcfff4'],[.56,'#a4e4f2d0'],[.78,'#74bcd860'],[1,'#5088b000']])},
  325:{radius:0,half:24,turn:'none',draw:g=>bloom(g,23,[[0,'#fff6f2'],[.34,'#fae2dcf4'],[.56,'#c4dce2d0'],[.78,'#84b4cc60'],[1,'#5088b000']])},
};

/** Straight from one measured spot [frame, x, y] to the next */
const along=(stops:number[][])=>(f:number):Point=>{
  let i=0;
  while(i<stops.length-2&&f>=stops[i+1][0])i++;
  const [a,x,y]=stops[i],[c,u,v]=stops[i+1],q=clip((f-a)/(c-a));
  return {x:x+(u-x)*q,y:y+(v-y)*q};
};
const golden=137.508*rad;
type Drift={mist:number[],shots:number[],first:number,every:number,v:number,id:number,cloud:number};

/** While she is a cloud a golden spiral of balls leaves her, one at a time. */
function spiral(b:Barrage,boss:(f:number)=>Point,runs:Drift[],end:number){
  for(const {mist:[a,z],shots:[s,e],first,every,v,id,cloud} of runs){
    for(let k=0,t=s;t<=e&&t<end;t=s+every*++k){const p=boss(t);b.fire(t,p.x,p.y,first*rad-k*golden,id,v,1,5)}
    // Grains follow the same spiral at a pace of their own
    for(let k=0,t=s+2;t<=e&&t<end;t=s+2+10.5*++k){const p=boss(t);b.fire(t,p.x,p.y,(first+97)*rad-k*golden,323,1.2,1,2)}
    b.span(a,z,(age,ink)=>{const p=boss(a+age);ink(cloud,p.x,p.y,0,0,.92*clip(age/9)*clip((z-a-age)/6),1+.05*sn(age*.5))});
  }
}

// 鬼符「濛々酒鬼」. She turns to mist and drifts after the player. All the way a golden
// spiral of balls comes off her, each 137.5° on from the last, so slow that those going
// her way stay under the cloud and the rest trail out behind. Then she stands for a
// second and a half. The third cloud backs away instead and gives off twice as many
// balls at almost twice the pace.
function drunk(no:number,end:number):Card{
  const b=new Barrage(end,8);
  const at=(stops:number[][])=>stops.map(([f,x,y])=>[f-112,x,y]);
  const player=along(at([[112,96,196],[186,90,163],[226,82,174],[261,87,180],[281,93,201],[300,121,195],[312,139,183],[330,136,153],[342,148,161],[360,150,175],[378,153,196],[402,129,200],[420,97,202],[432,78,192],[456,69,190],[480,65,157],[492,65,157],[504,59,178],[528,74,201],[558,85,195],[576,96,195],[594,73,195],[612,92,195],[630,102,180],[648,90,167],[666,90,173],[684,115,173],[702,149,162],[720,146,154],[744,151,171],[762,147,177],[780,123,198],[798,107,198],[816,73,200],[834,53,184],[846,56,171],[864,43,168],[890,46,186],[940,72,204]]));
  const boss=along(at([[112,96,40],[150,96,62],[172,96,62],[258,88,139],[268,88,147],[312,88,147],[322,96,151],[342,108,154],[360,112,156],[372,120,162],[384,124,169],[396,127,177],[410,127,185],[448,127,183],[460,126,182],[468,117,170],[476,117,157],[484,112,146],[492,106,136],[500,101,127],[516,94,106],[532,86,89],[548,76,65],[556,72,61],[594,71,61],[606,71,71],[624,74,91],[648,80,113],[672,85,134],[692,94,152],[736,95,153],[750,109,151],[768,118,157],[780,123,160],[792,123,167],[804,120,173],[830,117,178],[846,105,190],[864,92,194],[888,92,192],[906,98,172],[940,112,126],[980,112,80]]));
  const calm={every:3.52,v:.695,id:320,cloud:324},wild={every:1.75,v:1.19,id:321,cloud:325};
  spiral(b,boss,[
    {mist:[56,157],shots:[64,150],first:142,...calm},{mist:[200,300],shots:[210,293],first:94,...calm},
    {mist:[345,444],shots:[350,438],first:271,...wild},{mist:[484,584],shots:[488,577],first:299,...calm},
    {mist:[628,726],shots:[636,720],first:308,...calm},{mist:[772,872],shots:[778,866],first:60,...wild}],end);
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 鬼符「疎音濛々酒鬼」. The same hunt with glowing balls, twice as long at a stretch and
// closer together. The third cloud backs away but keeps to the slow pace.
function faint(no:number,end:number):Card{
  const b=new Barrage(end,16);
  const at=(stops:number[][])=>stops.map(([f,x,y])=>[f-216,96+(x-96)*148/192,y]);
  const player=along(at([[216,96,180],[300,92,130],[317,33,84],[333,25,60],[349,23,54],[361,23,102],[377,30,124],[393,58,137],[409,88,122],[425,108,105],[441,134,88],[453,141,90],[492,137,143],[516,134,178],[552,115,205],[576,71,188],[594,69,138],[606,77,89],[624,58,62],[654,68,54],[678,132,54],[690,173,77],[708,159,107],[720,139,153],[732,126,171],[750,121,182],[792,123,191],[880,120,186],[925,114,190],[945,100,155],[966,78,128],[987,44,133],[1008,31,152],[1029,94,154],[1050,128,138],[1071,140,149],[1092,164,186],[1113,144,212]]));
  const boss=along(at([[216,96,55],[246,94,63],[305,94,63],[317,89,73],[325,83,72],[341,73,71],[349,61,69],[357,51,67],[365,49,69],[373,46,79],[381,41,82],[389,38,92],[397,40,100],[405,46,107],[421,54,107],[429,66,112],[437,74,110],[453,84,107],[492,121,110],[510,132,132],[550,132,132],[558,129,138],[570,126,147],[582,115,155],[594,104,160],[606,99,151],[618,91,146],[630,88,134],[642,82,120],[654,77,106],[666,80,92],[678,79,90],[690,88,86],[702,104,80],[714,112,83],[726,121,91],[738,118,102],[754,121,118],[798,122,118],[810,122,112],[828,121,102],[846,118,92],[864,118,83],[882,117,76],[900,117,71],[934,116,64],[966,106,85],[987,98,95],[1008,82,108],[1029,70,122],[1050,78,132],[1071,114,142],[1092,126,149]]));
  const calm={every:2.44,v:.667,id:322,cloud:324};
  spiral(b,boss,[
    {mist:[92,297],shots:[101,292],first:24,...calm},{mist:[334,540],shots:[338,536],first:150,...calm},
    {mist:[580,688],shots:[584,682],first:80,...calm},{mist:[718,930],shots:[722,926],first:200,...calm}],end);
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 「美しき地獄弾幕夜行」. For 250 frames two balls a frame leave her in a golden spiral.
// Every one brakes evenly for 30 frames and then creeps on at .4, and each sets out a
// little slower than the one before. So they never catch up with one another and settle
// into one even lattice, which closes in on her and moves down the field as a whole.
function parade(no:number,end:number):Card{
  const b=new Barrage(end,8);
  const starts=[[114,96],[454,110],[793,96]];
  const boss=along([[0,96,40],[50,96,63],[385,96,63],[432,110,64],[728,110,64],[770,96,65],[900,96,65]]);
  starts.forEach(([s],i)=>{
    for(let k=0;k<472;k++){
      const t=s+.53*k,p=boss(t),v=7.95-.0068*k;
      if(t>=end)break;
      b.fire(t,p.x,p.y,(1+120*i)*rad-k*golden,320,[{v,a:(.4-v)/30,d:30},{v:.4}],1,1);
    }
    b.span(s-8,s+252,(age,ink)=>{const p=boss(s+age);ink(324,p.x,p.y,0,0,.6*clip(age/8)*clip((260-age)/8),.8)});
  });
  return {visit:b.visit.bind(b),boss,aim:f=>({x:96+10*sn(f*.011),y:212})};
}

export const table:Table=[[27,27,drunk],[28,28,faint],[29,29,parade]];
