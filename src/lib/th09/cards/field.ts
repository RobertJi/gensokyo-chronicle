import {tau} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Step} from '../../th10/shots.ts';
import type {Call,Scene,Table} from './index.ts';

/** Four calls of a charge attack: level, second of the footage and frames from the name to the first round */
type Charge=[level:number,at:number,wait:number];
const rank=['','','Class Fairy','Class Witch'];
const when=[18,210,402,594];
const calls=(kind:number,list:Charge[],mark:number[]):Call[]=>list.map(([n,at],i)=>({f:when[i],at,level:rank[kind]+'　Level 0'+n,petals:[mark]}));
/** Rounds that fly inside a great light at first and take shape after `veil` frames */
function kindle(b:Barrage,t:number,x:number,y:number,a:number,v:number,id:number,light:number,veil:number,size:number){
  const glow=b.fire(t,x,y,a,light,v,size,0,veil);
  glow.grow=age=>1-.35*age/veil;
  b.fire(t,x,y,a,id,v,1,0).show=t+veil;
}

// 風符「風神一扇」. Two hands sweep in from the corners along the upper edge, a tenth of the
// width every five frames, and meet in the middle. Each stop throws a string of scales or of
// white balls at the player, the two kinds take turns and the hands never hold the same.
// Per level: stops, slowest speed, step from one round of the string to the next.
const fan:Record<number,[number,number,number]>={1:[5,2.81,.338],3:[6,2.87,.37]};
function gust(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end);
  const list:Charge[]=[[1,2471.4,31],[1,2471.4,31],[3,2529.68,33],[3,2529.68,33]];
  list.forEach(([n,,wait],c)=>{
    const [stops,slow,step]=fan[n];
    for(let i=0;i<stops;i++)for(const side of [0,1]){
      const t=when[c]+wait+5*i,x=side?168-14.4*i:24+14.4*i,red=(i+side)%2===0,a=toward({x,y:0},lane(t));
      for(let j=0;j<(red?8:7);j++)b.fire(t,x,0,a,red?810:826,slow+step*j);
    }
  });
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:4}),calls:calls(kind,list,[96,0])};
}

// 疾風「風神少女」. A burst of red balls at any speed, or one ring of seventeen strings,
// red, blue, red, one of them aimed. Between two attacks she darts to another place.
const hops=[[0,95,61],[45,97,61],[72,133,38],[112,133,38],[120,108,43],[130,108,43],[152,73,15],[186,69,17],[197,69,17],[204,99,31],[212,100,31],
  [232,134,34],[294,134,34],[312,98,50],[368,98,50],[394,56,34],[434,56,34],[444,84,36],[462,88,36],[480,131,39],[560,131,39],[590,95,61],[641,97,61],[668,133,38],[708,133,38],[716,108,43],[726,108,43],[748,73,15],[782,69,17],[793,69,17],[800,99,31]];
function maiden(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(2704),boss=route(hops);
  const burst=(s:number,mid:number)=>{
    for(let i=0;i<17;i++)for(let j=0;j<5;j++){
      const {x,y}=boss(s+i);
      b.fire(s+i+j/5,x,y,(mid+(r()+r()-1)*150)*rad,830,r.span(.95,5.1),r()<.4?.8:1,2);
    }
  };
  const wheel=(s:number)=>{
    const p=boss(s),a=toward(p,lane(s));
    for(let k=0;k<5;k++)b.fire(s-6+k,p.x,p.y,0,870,0,1.7+.15*k,3,8-k);
    for(let i=0;i<3;i++)for(let j=0;j<17;j++)kindle(b,s+2*i,p.x,p.y,a+j*tau/17,5.06,i%2?861:860,870,5.5,1.4);
  };
  for(const s of [104,188.4,425.7,511.4,700,784.4])wheel(s);
  burst(2,130);burst(247,138);burst(322,95);burst(598,130);
  return {visit:b.visit.bind(b),boss,calls:[{f:2,at:2490.13,level:'Class Dragon　Level 01'},{f:598,at:2490.13,level:'Class Dragon　Level 01'}]};
}

// 毒符「神経の毒」. For eleven frames pairs of rounds leave in opposite ways at random headings.
// Every shot has a fast and a slow round, the slow one at a third plus two fifths of the speed.
// Twenty shots and four more per level. The fairy throws grains only, the witch grains and scales.
function shot(b:Barrage,r:ReturnType<typeof dice>,t:number,x:number,y:number,id:number,fast:number){
  const a=r()*tau/2;
  for(const s of [0,tau/2])for(const v of [fast,.33+.4*fast])b.fire(t,x,y,a+s,id,v);
}
function nerve(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(2800+kind);
  const fairy:Charge=[1,2600.87,29],list:Charge[]=kind===2?[fairy,fairy,fairy,fairy]:[[2,2640.9,33],[3,2663.37,33],[5,2682.65,33],[5,2682.65,33]];
  list.forEach(([n,,wait],c)=>{
    const m=20+4*n;
    for(let i=0;i<m;i++)shot(b,r,when[c]+wait+11*i/m,96,96,kind===3&&i%2?810:806,r.span(1,1.75)+.03*(n-1));
  });
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:96}),calls:calls(kind,list,[96,96])};
}

// 毒符「憂鬱の毒」. Every hundred frames either nine great balls that sweep fifty degrees and end
// on the player, or a spray of the pairs above for some seventy frames.
const drift=[[0,94,62.5],[50,94,62.5],[78,70,28],[112,69,26],[155,60,36],[172,60,36],[198,99,50],[218,101,50],[258,103.6,47],[284,103,47],[310,66,34],[385,63,32],
  [408,97,56],[421,98,57],[460,102,54],[486,100,54],[516,65,31],[590,62,30],[618,121.5,28],[694,121.5,28],[716,62,36],[765,64,40],[790,64,40],[818,94,58]];
function gloom(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(2904),boss=route(drift);
  for(const [s,turn,gap] of [[6,6.45,4.5],[112.2,-6.15,5.15],[218,-6.45,4.36],[421.5,-6.4,4.3],[724.5,-6.3,4.64]]){
    const last=s+8*gap,aim=toward(boss(last),lane(last));
    for(let k=0;k<4;k++)b.fire(s-7+2*k,boss(s).x,boss(s).y,0,870,0,1.1+.12*k,3,9-2*k);
    for(let j=0;j<9;j++){const t=s+j*gap,p=boss(t);kindle(b,t,p.x,p.y,aim-(8-j)*turn*rad,2.58,847,870,7.5,1.4)}
  }
  for(const s of [317,524,625])for(let i=0;i<46;i++){const t=s+1.5*i,p=boss(t);shot(b,r,t,p.x,p.y,806,r.span(1,2))}
  return {visit:b.visit.bind(b),boss,calls:[{f:2,at:2615.07,level:'Class Dragon　Level 01'}]};
}

// Flower of 花符「幻想郷の開花」: six pairs of arms open round the line to the player. The two arms of
// a pair start fifteen degrees off it and part by six more with every layer, layers follow one
// another by a frame and each is a little faster, so the arms bend into petals.
function bloom(b:Barrage,s:number,x:number,y:number,layers:number,id:number){
  const aim=toward({x,y},lane(s));
  for(let j=0;j<layers;j++)for(let k=0;k<6;k++)for(const w of [1,-1])
    b.fire(s+.93*j,x,y,aim+k*tau/6+w*(15+6*j)*rad,id,1+.143*j);
}
function garden(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),one:Charge=kind===2?[1,2746.03,35]:[3,2785.38,35],list=[one,one,one,one];
  list.forEach(([n,,wait],c)=>bloom(b,when[c]+wait,96,64,11+n,kind===2?805:815));
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:64}),calls:calls(kind,list,[96,64])};
}

// 幻想「花鳥風月、嘯風弄月」. Three attacks: a ring of seventeen double balls that comes to rest after 36
// frames, then the red ones leave at a right angle to one side and the yellow ones to the other;
// the flower of the charge attack; and a star of six streams of great balls round the player.
const walk=[[0,96,60],[24,96,60],[60,140,48],[88,140,48],[128,93,43],[166,93,43],[196,121.5,17],[236,120,18],[284,92,37],[366,92,37],[390,131,38],[442,131,38],
  [480,88,55],[570,88,55],[592,122,18],[632,122,18],[660,96,60],[686,96,60],[722,140,48],[750,140,48],[790,93,43]];
function moon(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),boss=route(walk);
  const rest:Step={v:1.08,a:-.03,d:36};
  const halo=(s:number,x:number,y:number)=>{
    const a=toward({x,y},lane(s));
    for(const [w,id] of [[-1,835],[1,830]])for(let j=0;j<17;j++)b.fire(s,x,y,a+j*tau/17,id,[rest,{v:1.08,turn:w*tau/4}]);
  };
  const star=(s:number,e:number)=>{
    const p=boss(s),a=toward(p,lane(s-8));
    for(let k=0;k<4;k++)b.fire(s-9+2*k,p.x,p.y,0,855,0,1.5+.12*k,3,12-2*k);
    for(let t=s;t<e;t+=2)for(let j=0;j<6;j++)kindle(b,t,p.x,p.y,a+(j+.5)*tau/6,7,845,855,5.5,1.35);
  };
  halo(3,96,64);halo(204.5,121.5,17);halo(398,131,38);halo(665,96,64);
  bloom(b,65,140,48,10,806);bloom(b,134.5,93,43,10,806);bloom(b,595.5,122,18,10,806);bloom(b,727,140,48,10,806);bloom(b,796.5,93,43,10,806);
  star(290.5,367);star(486.5,569);
  return {visit:b.visit.bind(b),boss,calls:[{f:4,at:2762.65,level:'Class Dragon　Level 01'},{f:666,at:2762.65,level:'Class Dragon　Level 01'}]};
}
export const field:Table=[[[26],gust],[[27],maiden],[[28],nerve],[[29],gloom],[[30],garden],[[31],moon]];
