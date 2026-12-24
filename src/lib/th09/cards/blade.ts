import {clip,cs,sn,tau} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point,type Step} from '../../th10/shots.ts';
import {petals} from '../engine.ts';
import type {Call,Scene,Table} from './index.ts';

const [WALL,EDGE]=[24,168];

// 時符「プライベートヴィジョン」. Time stops 35 frames after the warning. In the dark ten or
// eleven knives are laid out one after another on a circle round the player, on the side the
// attack came from. When time runs again all of them set off at once.
// Class Fairy points every knife at the player and gives it a pellet for a companion.
// Class Witch lays four crossed knives in every place and turns the cross from place to place.
const STOP=35.5,GO=66.5,FLY=74.5,PLACE=360/28*rad;
type Vision={at:number,rank:string,level:number,n:number,cross?:[number,number],from:[number,number]};
//  cross: first turn against the player's direction, and turn from place to place in places
const fairy:Vision={at:1011.7,rank:'Class Fairy',level:3,n:10,from:[6,-69]};
const witch:Vision[]=[
  {at:996.7,rank:'Class Witch',level:1,n:10,cross:[12*rad,1.5],from:[-35,11]},
  {at:1082.6,rank:'Class Witch',level:2,n:10,cross:[18*rad,2],from:[30,-34]},
  {at:1028.93,rank:'Class Witch',level:4,n:11,cross:[24*rad,2],from:[0,-30]},
];
const pace=(level:number)=>.74+.06*level;
const title=(v:{rank:string,level:number})=>v.rank+'　Level 0'+v.level;
function vision(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),casts=kind===2?[fairy,fairy,fairy,fairy]:[...witch,witch[2]];
  const calls:Call[]=[],marks:number[][]=[];
  casts.forEach((v,i)=>{
    const s=18+210*i,p=lane(s+STOP),speed=pace(v.level);
    calls.push({f:s,at:v.at,level:title(v)});
    marks.push([p.x+v.from[0],p.y+v.from[1]]);
    const first=Math.atan2(v.from[1],v.from[0])-(v.n-1)/2*PLACE;
    for(let j=0;j<v.n;j++){
      const a=first+j*PLACE,t=s+36+2*j;
      const fly=(r:number,h:number,id:number)=>b.fire(t,p.x+r*cs(a),p.y+r*sn(a),h,id,[{v:0,d:s+FLY-t},{v:speed}]);
      if(v.cross)for(let k=0;k<4;k++)fly(32,first+Math.PI+v.cross[0]+j*v.cross[1]*PLACE+k*tau/4,400);
      else{fly(32,a+Math.PI,400);fly(41,a+Math.PI,430)}
    }
  });
  const last=(f:number)=>{let i=calls.length-1;while(i&&calls[i].f>f)i--;return i};
  return {visit:b.visit.bind(b),boss:f=>{const [x,y]=marks[last(f)];return {x,y}},hidden:()=>true,calls,
    back(ctx,f){
      const i=last(f),s=calls[i].f,c=f-s;
      if(c>=STOP&&c<GO){ctx.fillStyle='#00000085';ctx.fillRect(0,0,192,224)}
      bloom(ctx,marks[i],s,c<STOP?c:c<GO?STOP:c-GO+STOP);
    }};
}
/** The flower mark opens 15 frames after the warning and stands still while time does */
const bloom=(ctx:CanvasRenderingContext2D,mark:number[],s:number,age:number)=>petals(ctx,{calls:[{f:s,petals:[mark]}]},s+age-13);

// 迷符「纏縛剣」. Rows of 11 (Class Fairy 13) shots come down from the top edge, one every
// half frame from one side to the other. Fast and slow shots take turns, and each row begins
// with the other kind, so that the gaps of one row lie over the shots of the next.
type Sword={at:number,rank:string,level:number,n:number,rows:number,from:1|-1,odd:0|1};
const swords:Record<number,Sword[]>={
  2:[{at:1307.33,rank:'Class Fairy',level:6,n:13,rows:4,from:-1,odd:1}],
  3:[
    {at:1245.77,rank:'Class Witch',level:1,n:11,rows:3,from:1,odd:0},
    {at:1262.47,rank:'Class Witch',level:2,n:11,rows:3,from:-1,odd:0},
    {at:1304.13,rank:'Class Witch',level:5,n:11,rows:4,from:-1,odd:1},
  ],
};
function binding(no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*13+kind),list=swords[kind],calls:Call[]=[];
  for(let i=0;i<4;i++){
    const w=list[Math.min(i,list.length-1)],s=18+200*i,fast=2.08+.1*w.level,sway=kind===2?2.7:1;
    calls.push({f:s,at:w.at,level:title(w)});
    for(let k=0;k<w.rows;k++)for(let j=0;j<w.n;j++){
      const slow=(j+k+w.odd)%2,v=slow?.9*fast:fast,u=j/(w.n-1);
      const id=kind===2?(slow?430:423):slow?423:413;
      b.fire(s+33.3+k*(w.n/2+5.5)+j/2-8/v,w.from>0?WALL+144*u:EDGE-144*u,-8,(90+r.span(-sway,sway))*rad,id,v,1,0);
    }
  }
  const last=(f:number)=>calls.findLast(c=>c.f<=f)??calls[0];
  return {visit:b.visit.bind(b),boss:()=>({x:96,y:4}),hidden:()=>true,calls,
    back:(ctx,f)=>bloom(ctx,[96,4],last(f).f,f-last(f).f)};
}

/** Shared by both bosses: a cloud that stands wherever the next shots come from */
function cloud(b:Barrage,s:number,e:number,tone:number,at:(age:number)=>Point,size=1){
  b.span(s,e,(age,ink)=>{const p=at(age);ink(440+tone,p.x,p.y,1,0,Math.min(clip((age+1)/6),clip((e-s-age)/3)),size)});
}
const polar=(p:Point,a:number,r:number):Point=>({x:p.x+r*cs(a),y:p.y+r*sn(a)});

// 時符「ミステリアスジャック」. Sakuya mixes four attacks.
function jack(no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*29+4),dashes:{f:number,petals:number[][]}[]=[];
  // Seven-knife rings from places all round her. The walls and the ceiling throw the
  // purple knives back once, in blue.
  function burst(s:number,level:number,at:Point){
    const v=1.25+.02*level;
    for(let i=0;i<8+level;i++){
      const t=s+2.55*i,o={x:at.x+r.span(-22,22),y:at.y+r.span(-17,17)},w=r()*tau;
      cloud(b,t-7,t+7,0,()=>o,.85);
      for(let j=0;j<7;j++){
        const h=w+j*tau/7,u=v*cs(h),q=v*sn(h);
        const side=u>0?(EDGE-o.x)/u:u<0?(WALL-o.x)/u:1e9,top=q<0?-o.y/q:1e9,hit=Math.min(side,top);
        const low=o.y+q*hit>236;
        b.fire(t,o.x,o.y,h,404,v,1,0,low?1e9:hit).show=t+5.5;
        if(!low)b.fire(t+hit,o.x+u*hit,o.y+q*hit,side<top?Math.PI-h:-h,401,v,1,0);
      }
    }
  }
  // One knife at the player that scatters a pellet every frame. The pellets wait, then
  // drift off in all directions and take a second or two to reach their speed.
  function litter(s:number,at:Point){
    const h=toward(at,lane(s)),v=1.99;
    b.fire(s,at.x,at.y,h,402,v,1,0).show=s+4;
    for(let t=4;at.y+v*t*sn(h)<222;t++){
      const p=polar(at,h,v*t),top=r.span(.85,1.5);
      b.fire(s+t,p.x+r.span(-12,12),p.y+r.span(-9,9),r()*tau,430,[{v:0,a:top/60,d:60},{v:top}],1,4);
    }
  }
  // A dash from the right to the left. Thirteen clouds stay behind, each opens into two knives
  // 45 degrees apart, from Level 4 up into three knives 30 degrees apart. All turn 2 degrees a cloud.
  function dash(s:number,level:number){
    const v=1.5+.05*level,fan=level>3?[-30,0,30]:[-22.5,22.5];
    dashes.push({f:s-32,petals:[[142,58]]});
    for(let k=0;k<13;k++){
      const t=s+1.93*k,left=clip(1-k/10)**2,o={x:47+96.4*left,y:50+15*left},mid=(77+2*k)*rad;
      cloud(b,t-9,t+7,1,age=>polar(o,mid,v*Math.max(0,age-9)));
      for(const a of fan)b.fire(t,o.x,o.y,mid+a*rad,401,v,1,0).show=t+6;
    }
  }
  // Two streams that begin at right angles to the player's direction and close in on it
  function wings(s:number,level:number,at:Point){
    const aim=toward(at,lane(s)),v=2+.1*level;
    for(const side of [-1,1]){
      const h=(age:number)=>aim+side*(90-5.29*age/4.06)*rad;
      cloud(b,s-8,s+69,5,age=>polar(at,h(Math.max(0,Math.min(65,age-8))),10));
      for(let k=0;k<17;k++)b.fire(s+4.06*k,at.x,at.y,h(4.06*k),405,v,1,0).show=s+4.06*k+12/v;
    }
  }
  const calls=[{f:0,at:1045.6,level:'Class Dragon　Level 03'},{f:258,at:1103.2,level:'Class Dragon　Level 03'},{f:614,at:1117.4,level:'Class Dragon　Level 04'}];
  const [,wing,again]=calls.map(c=>c.f);
  burst(-1.5,3,{x:97,y:61});litter(82,{x:137,y:57});litter(161,{x:102,y:33});
  wings(wing-3.6,3,{x:96,y:64});wings(wing+89.5,3,{x:52,y:57});dash(wing+223.5,3);dash(wing+326.4,3);
  burst(again-1.5,4,{x:95,y:62});dash(again+133,4);
  const boss=route([[0,96,60],[46,96,60],[80,137,56],[130,138,53],[162,101,34],[208,102,34],[232,67,56],[242,62,54],
    [wing-4,96,60],[wing+48,96,60],[wing+74,54,55],[wing+148,54,55],[wing+186,140,55],[wing+214,142,58],[wing+232,47,42],[wing+252,46,38],
    [wing+296,142,55],[wing+317,142,55],[wing+335,47,42],[wing+344,47,38],[again-2,96,60],
    [again+46,96,62],[again+74,138,57],[again+123,140,57],[again+142,47,42],[again+160,47,38],[again+196,100,50]],1e3);
  return {visit:b.visit.bind(b),boss,calls,back:(ctx,f)=>petals(ctx,{calls:dashes},f)};
}

// 迷符「半身大悟」. Youmu mixes three attacks.
function halves(no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),r=dice(no*31+2);
  // A wedge aimed at the player: one knife, then two, and so on, 11.25 degrees apart
  function wedge(s:number,level:number,at:Point){
    const aim=toward(at,lane(s)),v=2+.1*level,rows=level>3?6:5;
    cloud(b,s-3,s+5.07*rows+4,5,()=>polar(at,aim,12));
    for(let k=0;k<rows;k++)for(let j=0;j<=k;j++)b.fire(s+5.07*k,at.x,at.y,aim+(j-k/2)*tau/32,405,v,1,0).show=s+5.07*k+19/v;
  }
  // Thirteen strokes in one straight line at the player
  function thrust(s:number,at:Point){
    const aim=toward(at,lane(s)),v=3.2;
    cloud(b,s-4,s+53,1,()=>polar(at,aim,14));
    for(let k=0;k<13;k++)b.fire(s+4.06*k,at.x,at.y,aim,411,v,1,0).show=s+4.06*k+20/v;
  }
  // Two streams run round a circle each, right and left. Every shot leaves its circle at a
  // moment of its own, after a quarter to a half turn, and flies on straight.
  function rings(s:number,level:number,at:Point){
    const v=1.77+.1*level;
    for(const side of [-1,1]){
      const x=at.x+side*2*level;
      cloud(b,s-7,s+4*(9+level)+4,1,()=>({x,y:at.y}));
      for(let k=0;k<10+level;k++){
        const turns=Math.round(r.span(90,180)/5.8),steps:Step[]=[];
        for(let i=0;i<turns;i++)steps.push({v,d:2,turn:side*(i?5.8:2.9)*rad});
        steps.push({v,turn:side*2.9*rad});
        b.fire(s+4*k,x,at.y,side>0?0:Math.PI,412,steps,1,0).show=s+4*k+3;
      }
    }
  }
  const calls=[{f:0,at:1296.4,level:'Class Dragon　Level 03'},{f:214,at:1316.4,level:'Class Dragon　Level 04'},{f:446,at:1339,level:'Class Dragon　Level 06'}];
  const [,two,three]=calls.map(c=>c.f);
  wedge(-5.1,3,{x:96,y:58});thrust(47.3,{x:54,y:46});wedge(160.6,3,{x:98,y:47});
  wedge(two-4.9,4,{x:96,y:58});wedge(two+56,4,{x:62,y:32});rings(two+122,4,{x:103,y:43.5});
  wedge(three-3.4,6,{x:96,y:58});wedge(three+64,6,{x:56,y:45});rings(three+118.5,6,{x:93,y:32});wedge(three+242,6,{x:131,y:45});rings(three+314,6,{x:88,y:43});
  const boss=route([[0,96,58],[22,96,58],[46,54,46],[116,54,46],[142,97,44],[186,98,44],
    [two-6,96,58],[two+18,96,58],[two+46,62,36],[two+84,62,32],[two+112,103,43],[two+184,103,43],
    [three-6,96,58],[three+20,96,58],[three+46,55,56],[three+60,56,45],[three+88,56,45],[three+110,93,32],[three+196,94,34],[three+228,131,44],[three+276,131,44],[three+302,88,42]],1e3);
  return {visit:b.visit.bind(b),boss,calls};
}

export const blade:Table=[[[7],vision],[[8],jack],[[9],binding],[[10],halves]];
