import {clip,tau} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward} from '../../th10/shots.ts';
import type {Call,Scene,Table} from './index.ts';

const BULLET=500,CAPSULE=506,GRAIN=510,BALL=520,GREAT=530;
/** A ring that comes to rest at radius r after d frames, then turns by an angle and flies on */
function bloom(b:Barrage,s:number,x:number,y:number,angles:number[],r:number,d:number,id:number|((j:number)=>number),turn:number,after:(j:number)=>number){
  angles.forEach((a,j)=>b.fire(s,x,y,a,typeof id==='number'?id:id(j),[{v:2*r/d,a:-2*r/d/d,d},{v:after(j),turn:turn*rad}]));
}

// 波符「月面波紋」. Two rings, one after the other, come to rest at the same radius and turn by
// 120 degrees, one to either side. Each is made of four arms whose bullets get slower one by
// one. For a Witch an arm covers a quarter of the ring, so four plain spirals fly off. For a
// Fairy it runs round the whole ring and the four arms interlock.
type Wave={f:number,at:number,level:number,x:number};
function wave(waves:Wave[],witch:boolean,end:number):Scene{
  const b=new Barrage(end),r=dice(witch?113:112);
  for(const {f,level,x} of waves){
    // Higher levels bring more, wider and quicker rings
    const n=(witch?13:15)+level,rest=[35,37,38.4,39.6][level-2],d=Math.sqrt(100*rest),top=2.1+.09*level;
    for(const k of [0,1]){
      const w=r()*tau,turned=f+96.5+k*(witch?8:10.3);
      const angles=Array.from({length:4*n},(_,j)=>w+(Math.floor(j/n)+(witch?.25:1)*(j%n)*4/n)*tau/4);
      bloom(b,turned-d,x,64,angles,rest,d,witch?BULLET:k?BALL:GRAIN,(k===0)===witch?-120:120,j=>top-1.5*(j%n)/n);
    }
  }
  return {visit:b.visit.bind(b),boss:f=>({x:(waves.findLast(w=>w.f<=f)??waves[0]).x,y:64}),
    calls:waves.map(w=>({f:w.f,at:w.at,level:`Class ${witch?'Witch':'Fairy'}　Level 0${w.level}`,petals:[[w.x,64]]}))};
}

// 兎符「開運大紋」. 32 pairs open into a small ring, then turn off at right angles, one of each
// pair to either side. Seen as a whole two rings slide through each other. Every other pair
// are grains, the ones between them little balls for a Fairy and white capsules for a Witch.
// Only the speed depends on the level.
function crest(calls:[number,number,number][],witch:boolean,end:number):Scene{
  const b=new Barrage(end),r=dice(witch?243:242),x=95.5,y=112;
  for(const [f,,level] of calls){
    const w=r()*tau,angles=Array.from({length:32},(_,j)=>w+j*tau/32);
    for(const side of [-1,1])bloom(b,f+32,x,y,angles,15.1,30,j=>j%2?witch?CAPSULE:BALL:GRAIN,90*side,()=>1.1+.095*level);
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y}),
    calls:calls.map(([f,at,level])=>({f,at,level:`Class ${witch?'Witch':'Fairy'}　Level 0${level}`,petals:[[x,y]]}))};
}

// 散符「栄華之夢」. Reisen takes turns between two attacks and moves in between. Eight rings
// follow each other every 7.5 frames, or she cracks a whip: two bullets per frame for two
// seconds from a hand that turns by 5.09 degrees each time.
type Turn={s:number,x:number,y:number,whip?:number};
function dream(end:number):Scene{
  const b=new Barrage(end),r=dice(124),second=225;
  const acts:[number,number,Turn[]][]=[
    [0,1,[{s:16,x:95.6,y:64,whip:257},{s:126,x:139.9,y:56.8,whip:19.5}]],
    [second,3,[{s:15.6,x:95.8,y:64.1},{s:126,x:57.2,y:42,whip:-28.3},{s:236,x:101.7,y:39.4,whip:279},{s:350,x:57,y:41,whip:43},
      {s:455,x:96.3,y:58.3},{s:567,x:57.4,y:38,whip:297}]],
  ];
  const stops=[[0,80,38]];
  for(const [zero,level,turns] of acts)for(const {s,x,y,whip} of turns){
    const t=zero+s;
    stops.push([t-(s<20?3:14),x,y]);
    if(whip===undefined)for(let k=0;k<8;k++)b.ring(t+7.5*k,x,y,32+level,r()*tau,BULLET,.96+.1*level);
    else for(let k=0;k<120;k++)b.fire(t+k/2,x,y,(whip+5.09*k)*rad,BULLET,3.03+.1*level);
  }
  stops.splice(3,0,[214,102,42]);
  const back=(ctx:CanvasRenderingContext2D,f:number)=>{
    // The full moon behind Reisen
    const a=clip((f-15)/20);
    if(a<=0)return;
    ctx.save();ctx.globalAlpha=.5*a;
    const g=ctx.createRadialGradient(96,118,0,96,118,61);
    g.addColorStop(0,'#7d5588');g.addColorStop(.96,'#6a4676');g.addColorStop(1,'#6a467600');
    ctx.fillStyle=g;ctx.fillRect(24,50,144,136);ctx.restore();
  };
  return {visit:b.visit.bind(b),boss:route(stops,24),back,calls:[
    {f:13,at:1466.43,level:'Class Dragon　Level 01'},{f:second+13,at:1495.43,level:'Class Dragon　Level 03'}]};
}

// 兎符「因幡の素兎」. Tewi opens a ring of 48 great balls every 61 frames. It comes to rest,
// then neighbours turn by 135 degrees to opposite sides, so that the ring first closes a
// little and flies apart. In between come fans of thirteen, six degrees
// apart, aimed 45 degrees to the left and to the right of the player in turn: two of
// grains, two of little balls and two of grains again.
function hare(end:number):Scene{
  const b=new Barrage(end),r=dice(254);
  //  start, seconds of the footage, level, frame she leaves, attacks: frame, place, fans
  const acts:[number,number,number,number,[number,number,number,number?][]][]=[
    [0,2340.6,2,371,[[7.2,95.5,64],[68.3,136.5,46],[129,104,16],[191.5,104,16,6],[285,104,16]]],
    [372,2368.8,3,138,[[11.3,95.5,64],[74,130.5,35,5]]],
    [562,2374.8,4,1e9,[[5.3,95.5,64],[66,138,50],[127,99,28],[187.5,62,40]]],
  ];
  const calls:Call[]=[],legs=acts.map(([zero,second,level,,turns],n)=>{
    const slide=[13,14.5,9][n],stops=[[zero,88,52]];
    calls.push({f:zero+slide,at:second+slide/30,level:`Class Dragon　Level 0${level}`});
    for(const [s,x,y,fans] of turns){
      const t=zero+s;
      stops.push([t-2,x,y]);
      if(!fans){
        const w=r()*tau;
        for(const side of [0,1])bloom(b,t,x,y,Array.from({length:24},(_,j)=>w+(j+side/2)*tau/24),21.8,60,GREAT,side?135:-135,()=>1.6+.09*level);
      }else for(let k=0;k<fans;k++){
        const at=t+10*k,mid=toward({x,y},lane(at))+(k%2?-45:45)*rad;
        for(let j=-6;j<=6;j++)b.fire(at,x,y,mid+6*j*rad,k%4<2?GRAIN:BALL,1.9+.1*level);
      }
    }
    return route(stops,24);
  });
  const act=(f:number)=>Math.max(0,acts.findLastIndex(a=>f>=a[0]));
  return {visit:b.visit.bind(b),calls,boss:f=>legs[act(f)](f),hidden:f=>{const a=acts[act(f)];return f>=a[0]+a[3]}};
}

export const lunar:Table=[
  [[11],(_no,kind,end)=>kind===2
    ?wave([{f:18,at:1481.77,level:2,x:106.2},{f:218,at:1484.27,level:3,x:93.8},{f:418,at:1529.23,level:3,x:97.2},{f:618,at:1484.27,level:3,x:93.8}],false,end)
    :wave([{f:18,at:1474.63,level:2,x:94},{f:218,at:1474.63,level:2,x:94},{f:418,at:1536.83,level:5,x:55.9},{f:618,at:1546.97,level:5,x:98.2}],true,end)],
  [[12],(_no,_kind,end)=>dream(end)],
  [[24],(_no,kind,end)=>kind===2
    ?crest([18,218,418,618].map(f=>[f,2312.5,1]),false,end)
    :crest([[18,2323.77,1],[218,2323.77,1],[418,2409.28,4],[618,2409.28,4]],true,end)],
  [[25],(_no,_kind,end)=>hare(end)],
];
