import {clip,cs,sn,tau} from '../../th08/rule/field.ts';
import {Barrage,dice,lane,rad,route,toward,type Point} from '../../th10/shots.ts';
import type {Call,Scene,Table} from './index.ts';

/** The first bullets leave this long after the name slides in */
const lead=30;
const both=(ch:string,level:number)=>`Class ${ch}　Level ${String(level).padStart(2,'0')}`;
type Bout={level:number,t:number,at:number,x:number,y:number};
const announce=(kind:number,list:Bout[]):Call[]=>
  list.map(b=>({f:b.t-lead,at:b.at,level:both(kind===2?'Fairy':'Witch',b.level),petals:[[b.x,b.y]]}));
const spot=(list:{t:number,x:number,y:number}[])=>(f:number):Point=>{
  const b=list.findLast(b=>f>=b.t-lead)??list[0];
  return {x:b.x,y:b.y};
};

/** Bullets of a ring that slow to a halt over `stop` frames and there turn towards one point each */
function drawn(b:Barrage,t:number,x:number,y:number,n:number,start:number,id:number,v:number,stop:number,then:{v:number,rest?:number,last?:number}){
  const r=v*stop/2,first=lane(t+stop),rest=then.rest,next=lane(t+stop+(rest??0));
  for(let j=0;j<n;j++){
    const a=start+j*tau/n,p={x:x+r*cs(a),y:y+r*sn(a)},turn=toward(p,first);
    if(rest===undefined){b.fire(t,x,y,a,id,[{v,a:-v/stop,d:stop},{v:then.v,face:turn}]);continue}
    // The second stretch slows down as well and ends in a new aim
    const s=then.v*rest/2,q={x:p.x+s*cs(turn),y:p.y+s*sn(turn)};
    b.fire(t,x,y,a,id,[{v,a:-v/stop,d:stop},{v:then.v,a:-then.v/rest,d:rest,face:turn},{v:then.last!,face:toward(q,next)}]);
  }
}

// 霊符「陰陽印」. Two rings of 34 + 2 per level leave together, half a step apart. The outer one
// keeps its speed. The inner one slows down for 60 frames, stands still for a moment and is then
// drawn towards the player, which pulls the circle into a drop. Two of the four launches carry
// a small oval in every gap of both rings.
function seal(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),bouts:Bout[]=[
    {level:1,t:48,at:64.23,x:125.7,y:63.8},{level:3,t:243,at:584.26,x:107.5,y:64.1},
    {level:4,t:438,at:595.03,x:120,y:63.7},{level:6,t:633,at:628.8,x:116.3,y:64.2}];
  for(const {level,t,x,y} of bouts){
    const n=34+2*level,v=1.15+.15*level,aim=toward({x,y},lane(t));
    b.ring(t,x,y,n,aim+tau/n/2,320,v);
    if(level===1||level===4){
      b.ring(t,x,y,n,aim,360,v);
      drawn(b,t,x,y,n,aim+tau/n/2,366,v,60,{v:1.55+.175*level});
    }
    drawn(b,t,x,y,n,aim,326,v,60,{v:1.55+.175*level});
  }
  return {visit:b.visit.bind(b),boss:spot(bouts),calls:announce(kind,bouts)};
}

// 霊符「夢想封印」. A ring of red cards flies straight on. A ring of white ones on the same rays
// slows to a halt in 30 frames, dives at the player for 46 more, slowing down again, and from
// there aims once more and leaves at an even pace.
function dream(_no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),bouts:Bout[]=[
    {level:2,t:48,at:93.65,x:126.5,y:64.2},{level:2,t:243,at:581.83,x:128.3,y:64.2},
    {level:4,t:438,at:265.59,x:135,y:64.2},{level:5,t:633,at:619.52,x:79,y:64.4}];
  for(const {level,t,x,y} of bouts){
    const n=50+2*level,v=2.76+.06*level,aim=toward({x,y},lane(t));
    drawn(b,t,x,y,n,aim,316,v,30,{v,rest:46,last:2.05});
    b.ring(t,x,y,n,aim,310,2.58+.04*level);
  }
  return {visit:b.visit.bind(b),boss:spot(bouts),calls:announce(kind,bouts)};
}

// 魔符「スターダスト」, 魔符「スターダストレヴァリエ」. Rows of eight stars of different speeds
// slant in from the wall at 45°, one row every 3.85 frames, each lower than the last by an equal
// share of the wall. The lesser card uses one wall and colours the rows in turn, the greater one
// takes blue rows from the right and green ones from the left by turns.
function dust(no:number,kind:number,end:number):Scene{
  const b=new Barrage(end),great=no===5,every=3.85,early=3.5;
  const bouts:(Bout&{side:number,rows:number})[]=great?[
    {level:1,t:48,at:86.68,x:0,y:0,side:0,rows:3},{level:3,t:237,at:112.27,x:0,y:0,side:0,rows:4},
    {level:4,t:426,at:132.58,x:0,y:0,side:0,rows:4},{level:4,t:615,at:222.87,x:0,y:0,side:0,rows:4}]:[
    {level:1,t:48,at:776.27,x:24,y:0,side:1,rows:6},{level:2,t:237,at:203.12,x:24,y:0,side:1,rows:6},
    {level:4,t:426,at:791.12,x:168,y:0,side:-1,rows:6},{level:6,t:615,at:242.35,x:24,y:0,side:1,rows:8}];
  const row=(t:number,y:number,side:number,id:number,low:number,step:number)=>{
    // Slow stars first, the fast ones lie on top
    for(let j=0;j<8;j++)b.fire(t,side>0?24:168,y,side>0?tau/8:tau*3/8,id,low+j*step,1,2);
  };
  for(const {level,t,side,rows} of bouts){
    const first=t-early,gap=224/rows;
    if(!great){for(let k=0;k<rows;k++)row(first+every*k,gap*k,side,k%2?306:301,.69,.193);continue}
    const low=.69+.008*level,step=.182+.0085*level;
    for(let k=0;k<rows;k++){row(first+every*2*k,gap*k,-1,301,low,step);row(first+every*(2*k+1),gap*k,1,303,low,step)}
  }
  return {visit:b.visit.bind(b),boss:f=>great?{x:96,y:-30}:spot(bouts)(f),
    calls:announce(kind,bouts).map((c,k)=>({...c,petals:great?[[24,0],[168,0]]:[[bouts[k].x,0]]}))};
}

/** A yin-yang orb of Reimu's own: it opens, hovers, flies along the top to a wall and leaves it 60° downwards */
function orb(b:Barrage,t:number,x:number,y:number,side:number,end:number){
  const hover=15,a=.125,wall=side>0?162:30,run=Math.max(4,Math.sqrt(2*Math.abs(wall-x)/a)),out=3.1;
  b.span(t,Math.min(end,t+hover+run+80),(age,ink)=>{
    const s=age-hover,late=s-run;
    let px=x,py=y;
    if(late>0){px=wall-side*out*cs(60*rad)*late;py=y+4+out*sn(60*rad)*late}
    else if(s>0){px=x+side*a*s*s/2;py=y+4*s/run}
    if(py>240)return;
    const turn=side*(.1*age+.6),open=clip((age+1)/6);
    ink(340,px,py,cs(turn),sn(turn),open,.35+.65*open);
  });
}

// Reimu as a boss. She glides to a new place every fifty frames or so and has five attacks: a thin
// even ring of pearls, three rings of red cards of different speeds, a narrow fan of cards and
// pearls at the player, orbs that hover and bounce off a wall, and at higher levels two rings of
// white cards that halt after 45 frames and are drawn to the player.
function reimu(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(903);
  // [first frame here, frame of the footage at that moment, second the footage frames count from]
  const parts:[number,number,number,number][]=[[0,-14,571.6,1],[311,312,571.6,1],[400,-14,623.8,3],[554,165,623.8,3],[605,52,3034.4,11],[738,-14,571.6,1]];
  const calls=parts.map(([f,from,key,level])=>({f,at:key+from/30,level:both('Dragon',level)}));
  const boss=route([[0,94,60],[14,95,64],[41,138,54],[94,97,39],[142,60,63],[200,95,36],[256,137,50],[303,119,34],[400,95,62],[444,143,54],
    [474,141,48],[498,108,35],[532,83,36],[550,60,40],[588,86,46],[605,118,60],[627,142,60],[658,113,55],[676,96,46],[738,95,60],[752,95,64],[779,138,54]],20);
  const pearls=(t:number)=>{const p=boss(t);b.ring(t,p.x,p.y,62,.01,336,1.43)};
  const cards=(t:number)=>{const p=boss(t);for(const v of [1.158,1.818,2.485])b.ring(t,p.x,p.y,44,.017,310,v)};
  const halo=(t:number,level:number)=>{
    const p=boss(t),n=40+2*level,aim=toward(p,lane(t));
    drawn(b,t,p.x,p.y,n,aim+tau/n/2,316,2.573,45,{v:2});
    drawn(b,t,p.x,p.y,n,aim,316,1.947,45,{v:2});
  };
  const fan=(t:number,wide:boolean)=>{
    const p=boss(t),aim=toward(p,lane(t));
    for(let j=0;j<8;j++){
      const v=.985+.092*j;
      b.fire(t,p.x,p.y,aim,310,v);
      if(wide)for(const s of [-1,1])b.fire(t,p.x,p.y,aim+s*12.5*rad,336,v);
    }
    if(wide)for(let j=0;j<5;j++)b.fire(t,p.x,p.y,aim,336,1.7+.14*j);
  };
  pearls(5.4);pearls(55.8);cards(156.7);pearls(205.7);fan(258.5,true);cards(317);
  halo(405,3);fan(554.5,false);halo(630,11);
  pearls(743.4);pearls(793.8);
  for(const [t,x,y,side] of [[147,55,45,-1],[299,130,20,1],[419,95,50,-1],[442,92,46,1],[457,99,45,1],[478,42,45,-1]])orb(b,t,x,y,side,end);
  // At level 11 an orb opens every fourteen frames
  for(let k=0;k<7;k++)orb(b,612+14*k,roll.span(62,132),roll.span(24,48),k%2?-1:1,end);
  return {visit:b.visit.bind(b),boss,calls};
}

// 魔符「イリュージョンスター」. Marisa's own three attacks. A stream of blue stars, one every 60th of a
// second, each slower than the one before, at where the player stood when it began. Yellow stars
// thrown all round for thirty frames. And nine pairs of arms, seven stars long, that turn 2° with
// each star; the odd arms lag by half a beat and the colour runs round them, two green, two blue.
function illusion(_no:number,_kind:number,end:number):Scene{
  const b=new Barrage(end),roll=dice(906),second=612;
  const calls=[{f:0,at:830,level:both('Dragon',4)},{f:second,at:272.2-8/30,level:both('Dragon',5)}];
  // Stops of the first part are 12 frames later than in the footage
  const stops=[[0,95,60],[14,87,54],[26,76,47],[36,73,43],[78,118,37],[112,113,36],[130,88,60],[176,87,54],[206,93,54],[230,123,43],[246,118,40],[264,108,39],
    [300,75,46],[330,79,49],[370,96,46],[394,107,41],[452,107,38],[520,128,42],[555,111.5,39.6],[600,111.5,39.6],
    [second,103,52],[second+17,117,43],[second+34,121,40],[second+68,74,45],[second+108,79,42],[second+126,110,49],[second+150,115,49]];
  const boss=route(stops,24);
  const stream=(t:number)=>{
    const p=boss(t),target=lane(t),n=31;
    b.span(t-4,t+15,(age,ink)=>{const q=boss(t-4+age);ink(350,q.x-1,q.y+4,1,0,clip((age+1)/4)*clip((19-age)/3),.8)});
    for(let j=n-1;j>=0;j--){
      const s=t+j/2,q=boss(s);
      b.fire(s,q.x-1,q.y+4,toward(p,target)+roll.span(-1,1)*2.2*rad,301,3.78-1.38*j/(n-1),1,1);
    }
  };
  const scatter=(t:number,fast:number)=>{
    for(let j=0;j<62;j++){const s=t+j/2,p=boss(s);b.fire(s,p.x,p.y,roll()*tau,305,fast*roll.span(.33,1),1.22,2)}
  };
  const arms=(t:number)=>{
    const p=boss(t);
    for(let k=6;k>=0;k--)for(let j=0;j<9;j++)for(const s of [-6,6]){
      const late=j%2,a=349+40*j+2*k+late+s;
      b.fire(t+4.5*k+2.4*late,p.x,p.y,a*rad,(k+Math.ceil(j/2)&3)<2?303:301,1.395,1,2);
    }
  };
  stream(5.6);scatter(82,1.86);stream(241);arms(397.2);arms(557.2);
  stream(second+2);scatter(second+79,2.07);
  return {visit:b.visit.bind(b),boss,calls};
}

export const shrine:Table=[[[1],seal],[[2],dream],[[3],reimu],[[4,5],dust],[[6],illusion]];
