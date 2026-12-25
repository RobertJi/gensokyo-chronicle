import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,lane,rad,roam,route,toward,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

// 龙胆一华 is the site's own character and so are her cards: nothing here is
// measured from a game. Numbers are the rules themselves, Lunatic only so far.
const oval=(g:Pen,x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  oval(g,0,0,r,r,c);
};
const line=(g:Pen,d:string,colour:string,width:number)=>{g.strokeStyle=colour;g.lineWidth=width;g.lineCap='round';g.stroke(new Path2D(d))};
const shape=(g:Pen,d:string,fill:string,edge='#241734',width=.7)=>{const p=new Path2D(d);g.lineJoin='round';g.strokeStyle=edge;g.lineWidth=width;g.stroke(p);g.fillStyle=fill;g.fill(p)};
/** Large ball: a coloured band round a pale core */
const bubble=(band:string,deep:string)=>(g:Pen)=>{
  bloom(g,9.6,[[0,'#ffffff'],[.52,'#fffdf4'],[.66,band],[.82,deep],[.92,deep+'90'],[1,deep+'00']]);
};
const aura=(tint:string)=>(g:Pen)=>bloom(g,23,[[0,tint+'70'],[.45,tint+'48'],[.8,tint+'18'],[1,tint+'00']]);

export const sprites:Sprites={
  // Things from the street of the Former Capital: shop sign, sake cask, paper lantern, a bicycle from outside
  310:{radius:5.6,half:11,turn:5.2,draw:g=>{
    shape(g,'M-8.6 -5.4H8.6V5.4H-8.6Z','#c98d4e','#3a2114',.9);shape(g,'M-7.2 -4H7.2V4H-7.2Z','#f1dcae','#7a4a22',.5);
    line(g,'M-4.6 -2.2V2.4M-5.6 -.4H-3.4M-.8 -2.4L.6 2.4M1 -2.2L-1 2.2M3.6 -2.4V2.4M2.6 -1.4H5M2.8 1.2H4.8','#2b1a12',.75);
  }},
  311:{radius:5.8,half:11,turn:-4.1,draw:g=>{
    shape(g,'M-5.4 -7Q-8.4 0 -5.4 7H5.4Q8.4 0 5.4 -7Z','#e9d3a0','#3a2114',.9);
    line(g,'M-6.3 -4.4H6.3M-6.9 0H6.9M-6.3 4.4H6.3','#9a6a34',1.1);oval(g,0,0,2.7,2.7,'#c2352f');oval(g,0,0,1.5,1.5,'#f7e7c0');
  }},
  312:{radius:5.2,half:11,turn:3.3,draw:g=>{
    bloom(g,10.5,[[0,'#ffd27870'],[.6,'#ff7a3a40'],[1,'#ff5a2a00']]);
    shape(g,'M-2.4 -7.4H2.4V-6H-2.4ZM-2.4 6H2.4V7.4H-2.4Z','#241a1a','#120c0c',.5);
    oval(g,0,0,5.3,6.1,'#7a1414');oval(g,0,0,4.9,5.7,'#e23a2c');oval(g,-.4,-.4,3.4,4.3,'#ff8a4a');oval(g,-.8,-.8,1.7,2.5,'#ffe2a0');
    line(g,'M-4.7 -2.2Q0 -3.2 4.7 -2.2M-5 .6Q0 1.6 5 .6M-4.4 3.3Q0 4.3 4.4 3.3','#8a1a14',.45);
  }},
  313:{radius:6,half:12,turn:6.4,draw:g=>{
    for(const x of [-5.6,5.6]){
      g.strokeStyle='#1c1a24';g.lineWidth=1.5;g.beginPath();g.arc(x,1.6,4.1,0,tau);g.stroke();
      g.strokeStyle='#d7dde6';g.lineWidth=.5;g.beginPath();g.arc(x,1.6,3.3,0,tau);g.stroke();
      for(let k=0;k<4;k++){const a=k*tau/8;line(g,`M${x-3.3*cs(a)} ${1.6-3.3*sn(a)}L${x+3.3*cs(a)} ${1.6+3.3*sn(a)}`,'#c3cad6',.3)}
    }
    line(g,'M-5.6 1.6L-1.6 -3.4H3.6L5.6 1.6M-1.6 -3.4L.6 1.6H-5.6M.6 1.6L3.6 -3.4M3.4 -5.4L4 -3.2M-2.6 -4.8H-.4','#d43a3a',1.05);
    line(g,'M2.2 -5.6H4.8','#1c1a24',1.1);
  }},
  // Her stance shows as a light about her: blue, pink, yellow, red
  320:{radius:0,half:24,turn:'none',light:true,draw:aura('#4a7dff')},
  321:{radius:0,half:24,turn:'none',light:true,draw:aura('#ff5fb0')},
  322:{radius:0,half:24,turn:'none',light:true,draw:aura('#ffcf3a')},
  323:{radius:0,half:24,turn:'none',light:true,draw:aura('#ff3a3a')},
  330:{radius:6.6,half:10,turn:'none',draw:bubble('#ffe04a','#b8860b')},
  331:{radius:6.6,half:10,turn:'none',draw:bubble('#ff5a5a','#8f1420')},
  // A blow she has taken and keeps for later
  332:{radius:0,half:6,turn:'none',light:true,draw:g=>bloom(g,5.6,[[0,'#ffffff'],[.3,'#ffd0c0'],[.6,'#ff4a4ab0'],[1,'#ff2a2a00']])},
};

// 義符「一宿一飯の恩」, numbers 1 to 4. A bowl of rice thrown at the player. A bowl is
// always 88 grains, the strokes of 米 read as 八十八: thirty red ones for the lacquer,
// fastest in the middle and slowest at the rim, and 58 white ones heaped inside it.
// All of a bowl leaves from one point, so it keeps its shape and only grows on the way.
//          a bowl every   middle   rim    half as wide as
// Easy       76 frames     2.0     1.25        64°        left and right hand in turn
// Normal     46            2.5     1.55        56°        the same
// Hard       34            3.1     1.95        52°        every third bowl a second helping, 10 frames later, other hand
// Lunatic    26            3.8     2.35        50°        both hands at once; the right bowl has a grain dead on the player
const bowls=[[76,2,1.25,64],[46,2.5,1.55,56],[34,3.1,1.95,52],[26,3.8,2.35,50]];
function bowl(no:number,end:number):Card{
  const d=no-1,[every,fast,slow,wide]=bowls[d],b=new Barrage(end),r=dice(97+5*d),half=wide*rad;
  const boss=route(roam(4,[[0,96,62],[60,96,62]],152,end,[72,120,54,70],20),44);
  const rim=(q:number)=>fast-(fast-slow)*Math.abs(q)**1.6,kick=.5*fast;
  const serve=(t:number,hand:number,odd:boolean)=>{
    const p=boss(t),x=p.x+12*hand,y=p.y+5,aim=toward({x,y},lane(t));
    for(let i=0;i<30;i++){
      // An even rim leaves the line to the player open, an odd one closes it
      const q=odd?i/14.5-1:(i+.5)/15-1;
      b.fire(t,x,y,aim+q*half,10,[{v:rim(q)+kick,a:-kick/6,d:6},{v:rim(q)}],1.05,3);
    }
    for(let i=0;i<58;i++){
      // Heaped: the middle rises over the rim, the sides stay under it
      const q=r.span(-.86,.86),floor=slow-.18*fast*(1-q*q)/1.6,v=floor+(rim(q)-.14-floor)*r()**.8;
      b.fire(t+1,x,y,aim+q*half,16,[{v:v+kick,a:-kick/6,d:6},{v}],1,3);
    }
  };
  for(let k=0,t=52;t<end;t+=every,k++){
    const hand=k%2?1:-1;
    if(d===3){serve(t,-1,false);serve(t,1,true)}
    else{
      serve(t,hand,false);
      if(d===2&&k%3===2)serve(t+10,-hand,false);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 喧嘩「手近なものは皆得物」, numbers 5 to 8. She throws what is at hand at the place
// where the player stands, now and then a second thing 36 units beside it. A throw rises
// 22 units on the way. Each thing breaks its own way: the sign into two sprays of planks,
// the cask into drops that go up and rain down, the lantern into rings of sparks, the
// bicycle into two wheels of spokes.
//          a throw every   in the air   a second thing   planks      drops   sparks      spokes   pace
// Easy       56 frames        40            never         7          16      14          8        ×.85
// Normal     42               36          every 4th       9          22      16 + 16     10       ×.93
// Hard       30               34          every 3rd       9 + 9      30      18 + 18     14
// Lunatic    21               30          every 2nd       11 × 3     42      22 × 3      18       ×1.15
const brawls=[[56,40,0,7,1,16,14,1,8,.85],[42,36,4,9,1,22,16,2,10,.93],[30,34,3,9,2,30,18,2,14,1],[21,30,2,11,3,42,22,3,18,1.15]];
function brawl(d:number,end:number):Card{
  const [every,flight,nth,planks,layers,drops,sparks,rings,spokes,pace]=brawls[d];
  const b=new Barrage(end,30),r=dice(271);
  const boss=route(roam(13,[[0,96,60],[50,96,60]],120,end,[66,126,50,68],24),36);
  let bag:number[]=[];
  const shatter=(kind:number,t:number,x:number,y:number)=>{
    if(kind===0)for(const side of [-1,1])for(let j=0;j<layers;j++)for(let i=0;i<planks;i++){
      const off=i-(planks-1)/2;
      b.fire(t,x,y,(side>0?0:180)*rad+side*off*104/(planks-1)*rad,45,(1.25+.75*j+.07*Math.abs(off))*pace,1.05,2);
    }
    if(kind===1)for(let i=0;i<drops;i++){
      const a=(-90+r.span(-72,72))*rad,v=r.span(1.7,3.3)*pace;
      b.fire(t,x,y,a,i%3?62:61,[{v,g:[0,.046*pace*pace]}],1.1,2);
    }
    if(kind===2){
      const start=r()*tau;
      b.ring(t,x,y,sparks,start,0,1.55*pace,1,0);
      if(rings>1)b.ring(t,x,y,sparks,start+tau/sparks/2,5,[{v:2.2,a:-.08,d:14},{v:1.05*pace}],1,0);
      if(rings>2)b.ring(t,x,y,sparks,start+tau/sparks/4,0,2.1*pace,1,0);
    }
    if(kind===3)for(const side of [-1,1])for(let i=0;i<spokes;i++){
      const a=i*tau/spokes,cx=x+7*side;
      b.fire(t,cx+5*cs(a),y+5*sn(a),a+side*68*rad,121,[{v:1.2,d:9},{v:1.75*pace,turn:-side*30*rad}],1.25,0);
    }
  };
  const hurl=(t:number,kind:number,tx:number,ty:number,hand:number)=>{
    const p=boss(t),x0=p.x+11*hand,y0=p.y+2;
    b.span(t,t+flight,(age,ink)=>{
      const q=age/flight;
      ink(310+kind,x0+(tx-x0)*q,y0+(ty-y0)*q-88*q*(1-q),tx-x0,ty-y0,clip((age+1)/3),.8+.3*clip(age/8));
    });
    shatter(kind,t+flight,tx,ty);
  };
  for(let k=0,t=50;t+flight<end;t+=every,k++){
    if(!bag.length)bag=[0,1,2,3].sort(()=>r()-.5);
    const goal=lane(t+6),hand=k%2?1:-1;
    hurl(t,bag.pop()!,goal.x,goal.y,hand);
    if(nth&&k%nth===nth-1){
      if(!bag.length)bag=[0,1,2,3].sort(()=>r()-.5);
      const side=goal.x>96?-1:1;
      hurl(t+4,bag.pop()!,goal.x+36*side,goal.y-r.span(8,30),-hand);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// 型符「四相巡り」, numbers 9 to 12. Four stances, 195 frames each, the time a quarter of
// her life lasts. Blue: a fan of scales at the player, 14° apart, and a ring that steps
// 11° each time. Pink: she darts to a new spot and lets go files of grains 5° apart, and
// a ring. Yellow: large balls at walking pace with middle ones between them. Red: all
// three at once.
//          blue: every, fan, ring   pink: every, files × grains, ring   yellow: every, large, middle   red: a beat every   pace
// Easy        26      3    8           36      1 × 4          –             64      6      –               20              ×.8
// Normal      20      5    10          30      3 × 4          8             52      8      12              16              ×.9
// Hard        16      5    14          24      3 × 5          12            44      10     20              13
// Lunatic     11      7    20          18      5 × 5          16 + 16       26      14     30 + 30         9               ×1.18
// On Lunatic the red stance has files every third beat and large balls every fourth, with middle ones between them.
const forms=[[26,3,8,36,1,4,0,64,6,0,20,.8],[20,5,10,30,3,4,8,52,8,12,16,.9],[16,5,14,24,3,5,12,44,10,20,13,1],[11,7,20,18,5,5,16,26,14,30,9,1.18]];
function stances(d:number,end:number):Card{
  const [blue,ways,loop,hop,rows,grains,burst,slam,big,mid,beat,pace]=forms[d];
  const b=new Barrage(end),r=dice(179),long=195,first=48;
  const stops=[[0,96,62],[first+long-20,96,62]];
  for(let t=first+long,k=0;t<first+2*long-8;t+=hop,k++)stops.push([t,96+(k%2?-1:1)*r.span(24,58),r.span(48,70)]);
  stops.push([first+2*long+10,96,58],[first+3*long,96,58]);
  for(let t=first+3*long+60;t<end;t+=110)stops.push([t,96+r.span(-34,34),r.span(52,66)]);
  const boss=route(stops,Math.min(14,hop-11));
  const fan=(t:number,id:number)=>{
    const p=boss(t),aim=toward(p,lane(t));
    for(let j=0;j<ways;j++)b.fire(t,p.x,p.y,aim+(j-(ways-1)/2)*14*rad,id,[{v:3.6*pace,a:-.2*pace,d:6},{v:2.4*pace}],1.1,2);
  };
  const files=(t:number,id:number,n:number)=>{
    const p=boss(t),aim=toward(p,lane(t));
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++)b.fire(t+2*i,p.x,p.y+3,aim+(j-(rows-1)/2)*5*rad,id,4.3*pace,1,1);
  };
  const heavy=(t:number,large:number,middle:number)=>{
    const p=boss(t),start=r()*tau;
    b.ring(t,p.x,p.y,big,start,large,[{v:2.4,a:-.09,d:15},{v:1.05*pace}],1,4);
    if(middle&&mid)b.ring(t+6,p.x,p.y,mid,start+tau/mid/2,middle,[{v:2.6,a:-.08,d:14},{v:1.48*pace}],1,3);
    if(middle&&mid&&d===3)b.ring(t+12,p.x,p.y,mid,start,middle,[{v:3,a:-.06,d:12},{v:2.05*pace}],1,3);
  };
  for(let t=first,k=0;t<first+long-10;t+=blue,k++){
    fan(t,21);
    const p=boss(t);b.ring(t+blue/2,p.x,p.y,loop,k*11*rad,1,1.55*pace,1,2);
  }
  for(let t=first+long+1;t<first+2*long-16;t+=hop){
    files(t,17,grains);
    const p=boss(t);
    if(burst)b.ring(t,p.x,p.y,burst,r()*tau,17,[{v:2.6,a:-.1,d:12},{v:1.4*pace}],1,2);
    if(burst&&d===3)b.ring(t+4,p.x,p.y,burst,r()*tau,17,[{v:3.2,a:-.08,d:12},{v:2.15*pace}],1,2);
  }
  for(let t=first+2*long+14;t<first+3*long-12;t+=slam)heavy(t,330,55);
  for(let t=first+3*long+12,k=0;t<end;t+=beat,k++){
    if(k%2===0)fan(t,20);
    if(k%(d===3?3:4)===1)files(t,10,grains+1);
    if(k%(d===3?4:5)===3)heavy(t,331,d===3?50:0);
  }
  return {visit(f,ink){
    const p=boss(f),at=Math.min(3,Math.floor(Math.max(0,f-first)/long)),since=f-first-at*long;
    if(f>first-16)ink(320+at,p.x,p.y,0,0,clip((since+16)/16)*(.8+.2*sn(f*.21)),1.05+.07*sn(f*.13));
    b.visit(f,ink);
  },boss};
}

// 返技「後の先」, numbers 13 to 16. She never moves first. The crane's shots land every
// 4.5 frames for 81 frames, then it holds its fire for 54. Each blow she takes becomes a
// light at her side; when she has kept enough she gives them back as one: a barb at the
// player, more barbs beside it, and a ring. From the fourth round on she needs one blow
// less. While the crane holds its fire nothing comes back.
//          blows kept   the barb   barbs beside it   ring
// Easy       6, then 5    3.6          –             6 at 1.3
// Normal     4, then 3    4.4        10°             8 at 1.45
// Hard       3, then 2    5.2         9°             10 at 1.6
// Lunatic    2, then 1    5.9         7° and 15°     14 at 1.9
const returns:[number,number,number,number[],number,number][]=[[6,5,3.6,[],6,1.3],[4,3,4.4,[10],8,1.45],[3,2,5.2,[9],10,1.6],[2,1,5.9,[7,15],14,1.9]];
export const volley={first:42,gap:4.5,round:135,fire:81};
/** Whether the crane holds its fire at this second of the demonstration */
export const ceasefire=(seconds:number)=>{
  const f=Math.round((seconds*30-volley.first)*1e4)/1e4;
  return f<0||f%volley.round>=volley.fire;
};
function counter(d:number,end:number):Card{
  const [early,late,fast,flank,loop,drift]=returns[d];
  const b=new Barrage(end),x=96,y=62,blows:number[]=[];
  // The same clock as the player's volleys in the study: the last one lands at the end
  for(let f=end-Math.floor((end-volley.first)/volley.gap)*volley.gap;f<=end+1e-6;f+=volley.gap)if(!ceasefire(f/30))blows.push(f);
  let kept=0,turn=0;
  const lights:[number,number,number][]=[];
  blows.forEach((f,i)=>{
    const round=Math.floor((f-volley.first)/volley.round),need=round>=3?late:early;
    if(i&&f-blows[i-1]>volley.gap+1)kept=0;
    kept++;
    if(kept<need){lights.push([f,f+(need-kept)*volley.gap,kept]);return}
    kept=0;turn++;
    const aim=toward({x,y},lane(f));
    b.fire(f,x,y+2,aim,100,fast,1.55,1);
    flank.forEach((deg,k)=>{for(const s of [-1,1])b.fire(f,x,y+2,aim+s*deg*rad,100,fast*(.87-.1*k),1.15,1)});
    b.ring(f+1,x,y,loop,aim+tau/loop/2+turn*.37,0,drift,1,2);
  });
  return {visit(f,ink){
    for(const [s,e,k] of lights)if(f>=s&&f<e){
      const a=f*.19+k*2.1;
      ink(332,x+15*cs(a),y+15*sn(a),0,0,clip((f-s+1)/2),1);
    }
    b.visit(f,ink);
  },boss:()=>({x,y})};
}
/** Four numbers to a card, Easy to Lunatic */
const ranks=(from:number,make:(d:number,end:number)=>Card):Table[number]=>[from,from+3,(no,end)=>make(no-from,end)];
export const table:Table=[[1,4,bowl],ranks(5,brawl),ranks(9,stances),ranks(13,counter)];
