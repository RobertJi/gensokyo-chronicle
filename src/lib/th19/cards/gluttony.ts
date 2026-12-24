import {clip,cs,sn,tau} from '../../th17/field.ts';
import {Barrage,dice,rad,route,toward,type Card} from '../../th10/shots.ts';
import type {Sprites} from '../../th18/art.ts';
import type {Table} from '../../th18/engine.ts';
type Pen=CanvasRenderingContext2D;

const oval=(g:Pen,x:number,y:number,a:number,b:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()};
const bloom=(g:Pen,r:number,stops:[number,string][])=>{
  const c=g.createRadialGradient(0,0,0,0,0,r);
  for(const [at,shade] of stops)c.addColorStop(at,shade);
  oval(g,0,0,r,r,c);
};

/** Soul: a white ball in a dark glow that trails off into a wisp of flame */
const soul=(wisp:string,deep:string,glow:string,rim:string,ring:string)=>(g:Pen)=>{
  g.fillStyle=wisp;g.beginPath();g.moveTo(2,5.2);g.quadraticCurveTo(-4,5.6,-10.6,.8);g.quadraticCurveTo(-7,.6,-8.4,-2.6);g.quadraticCurveTo(-4,-5.4,2,-5.2);g.fill();
  bloom(g,6.2,[[0,deep],[.78,glow],[1,rim]]);oval(g,0,0,4.4,4.4,ring);oval(g,0,0,3.5,3.5,'#fff');
};

export const sprites:Sprites={
  // Yuuma's grudges: a seed with a pink rim, the soul it turns into and the haze in between
  300:{radius:1.1,half:6,draw:g=>{oval(g,0,0,4.2,2.4,'#ff7ad8');oval(g,0,0,3.4,1.65,'#d844bc');oval(g,0,0,2.6,1,'#54105c')}},
  301:{radius:2.9,half:12,draw:soul('#4a1fc0b0','#3a18a8','#4420bce8','#6a34e000','#2c1080')},
  305:{radius:2.9,half:12,draw:soul('#8c101890','#90101c','#a81420e8','#d0303000','#6c0a14')},
  306:{radius:0,half:14,turn:'none',draw:g=>bloom(g,13,[[0,'#a81626'],[.55,'#a81626'],[.75,'#a8162690'],[1,'#a8162600']])},
  302:{radius:0,half:20,turn:'none',draw:g=>bloom(g,19,[[0,'#ffd8d8c0'],[.38,'#e6b4e2b0'],[.46,'#8a34c8a0'],[.75,'#7a28c470'],[1,'#7a28c400']])},
  304:{radius:1.1,half:6,draw:g=>{oval(g,0,0,4.1,2.5,'#ffb39c');oval(g,0,0,3.4,1.75,'#d85848');oval(g,0,0,2.8,1.2,'#4c0812')}},
  303:{radius:0,half:8,turn:'none',draw:g=>bloom(g,7,[[0,'#ffe0d8b0'],[.7,'#ffc8c088'],[1,'#ffb0a800']])},
};

// 宿怨「ゴージライザー」. For a second and three quarters seeds condense all over the
// middle of the field, 1.4 a frame, and rise ever faster. Then the whole crop turns
// into souls at once, and each falls its own way at one to 3.3 units a frame.
// The next crop begins 172 frames after the last.
function riser(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*31),cycle=172;
  const boss=route([[0,96,60],[205,98,60],[222,116,48],[372,118,45],[392,88,51],[545,92,48],[560,105,68],[717,105,66],[736,86,52],[900,86,52]],18);
  for(let t0=80;t0<end;t0+=cycle){
    const burst=t0+63.5,crop:number[][]=[];
    for(let i=0;i<74;i++){
      const t=t0+4+.72*(i+r()),x=r.span(25,167),y=r.span(64,130),a=Math.min(.09,2/(burst-4-t)),v=.18,d=burst-t;
      b.span(t-7,t+1,(age,ink)=>ink(303,x,y,0,0,.8*clip(age/3),1.25-.13*age));
      b.fire(t,x,y,-tau/4,300,[{v,a,d},{v:0}],1,3,d);
      crop.push([x,y-v*d-a*d*d/2]);
      b.fire(burst+.5,x,y-v*d-a*d*d/2,(90+r.span(-28,28))*rad,301,r.span(1,3.3),1,5);
    }
    b.span(burst-1,burst+6,(age,ink)=>{for(const [x,y] of crop)ink(302,x,y,0,0,clip((age+.5)/1.5)*clip((7-age)/4),1-.09*age)});
  }
  return {visit:b.visit.bind(b),boss};
}

// 「アブソーバーファントム」. This time the seeds condense in two bands along the sides,
// .85 a frame for four seconds, and rise. When they turn into souls every one of
// them makes for the player's place, up to 30° off and at half a unit to 2.5 a frame,
// so both bands close in. The next crop turns 236 frames later.
function absorber(no:number,end:number):Card{
  const b=new Barrage(end),r=dice(no*37),cycle=236;
  const boss=route([[0,96,58],[285,68,62],[480,70,64],[530,96,54],[760,96,54],[790,124,60],[1000,104,56]],28);
  // The player of the footage stays high between the bands and slips down as they close
  const player=route([[0,96,137],[212,96,137],[223,96,152],[235,97,183],[260,96,211],[290,96,195],[330,92,213],[380,96,200],[420,112,206],[445,126,205],[480,130,208],[530,140,206],[565,120,178],[590,106,149],[602,103,133],[675,96,137],[700,96,152],[730,92,196],[770,84,206],[900,96,190]],99);
  for(let t0=84;t0<end;t0+=cycle){
    const burst=t0+124,crop:number[][]=[],goal=player(burst);
    for(let i=0;i<104;i++){
      const t=t0+1.17*(i+r()),x=96+(r()<.5?-1:1)*r.span(40,73),y=r.span(112,222),a=Math.min(.07,2.4/(burst-t)),v=.15,d=burst-t,h=y-v*d-a*d*d/2;
      b.span(t-7,t+1,(age,ink)=>ink(303,x,y,0,0,.8*clip(age/3),1.25-.13*age));
      b.fire(t,x,y,-tau/4,304,[{v,a,d},{v:0}],1,3,d);
      if(h< -12)continue;
      crop.push([x,h]);
      b.fire(burst+.5,x,h,toward({x,y:h},goal)+r.span(-30,30)*rad,301,r.span(.5,2.5),1,5);
    }
    b.span(burst-1,burst+6,(age,ink)=>{for(const [x,y] of crop)ink(302,x,y,0,0,clip((age+.5)/1.5)*clip((7-age)/4),1-.09*age)});
  }
  return {visit:b.visit.bind(b),boss,aim:player};
}

// 「底辺の暴食」. Out of Yuuma's mouth, one ring of sixteen souls every ten frames, each
// set 2.5° back from the last. They start at rest and take 113 frames to reach 2.2
// units a frame, so the rings crowd at the centre and the spokes bend a little.
function binge(no:number,end:number):Card{
  const b=new Barrage(end),x=96,y=64;
  for(let k=0,t=72.7;t<end;t=72.7+10.02*++k)b.ring(t,x,y,16,(3.9-2.5*k)*rad,305,[{v:0,a:.0195,d:113},{v:2.2}],1,2);
  // The mouth itself hides what has only just left it
  return {visit(f,ink){b.visit(f,ink);if(f>76)ink(306,x,y,0,0,clip((f-76)/10),.72+.28*clip((f-105)/20))},boss:()=>({x,y})};
}
export const table:Table=[[24,24,riser],[25,25,absorber],[26,26,binge]];
