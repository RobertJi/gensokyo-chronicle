import {clip,cs,sn,tau,type Ink} from '../field.ts';
import {Barrage,dice,lane,rad,toward,type Point,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

/** Boss path of [start, x, y, length] glides that brake to a halt. Targets may lie
 *  outside the box the boss is held in, as they do in the game. */
function drift(x:number,y:number,moves:number[][],top=17.5,low=60){
  const legs:number[][]=[];
  const place=(f:number):Point=>{
    let at=legs[0];
    for(const l of legs)if(f>=l[0])at=l;
    if(!at||f<at[0])return {x,y};
    const [s,a,b,u,v,d]=at,q=1-(1-clip((f-s)/d))**2;
    return {x:a+(u-a)*q,y:Math.max(top,Math.min(low,b+(v-b)*q))};
  };
  for(const [s,u,v,d] of moves){const p=place(s);legs.push([s,p.x,p.y,u,v,d])}
  return place;
}
/** Keep moving in the same rhythm once the measured glides are over */
function onward(seed:number,moves:number[][],pace:number[],end:number,box=[50,142,20,62]){
  const r=dice(seed),out=moves.slice();
  let [f,x]=out[out.length-1],i=0;
  while((f+=pace[i++%pace.length])<end){
    x+=(x>108?-1:x<84?1:r()<.5?-1:1)*r.span(24,46);
    x=Math.max(box[0],Math.min(box[1],x));
    out.push([f,x,r.span(box[2],box[3]),58]);
  }
  return out;
}
/** The light itself: a solid ball in a coloured glow, white but for a red, green or yellow one */
const glow=(ink:Ink,x:number,y:number,id:number,alpha:number,size=1)=>{
  if(alpha<=0)return;
  ink(id,x,y,0,0,alpha,1.2*size);
  const white=id===81||id===86;
  if(!white)for(let i=0;i<2;i++)ink(id+10,x,y,0,0,.8*alpha,.85*size);
  for(let i=0;i<3;i++)ink(96,x,y,0,0,.8*alpha,(white?.72:.5)*size);
};
/** Lights are drawn over the bullets, so they keep a layer of their own */
const layers=new WeakMap<Barrage,Barrage>();
const lights=(b:Barrage)=>layers.get(b)??(layers.set(b,new Barrage(1e9)),layers.get(b)!);
const scene=(b:Barrage,boss:(f:number)=>Point):Scene=>({visit(f,ink){b.visit(f,ink);lights(b).visit(f,ink)},boss});
/** Burst of light at the muzzle, one for every volley */
function flash(b:Barrage,t:number,p:(f:number)=>Point,id=81,size=1,hold=5){
  lights(b).span(t-3,t+hold,(age,ink)=>{const q=p(t-3+age);glow(ink,q.x,q.y,id,clip((age+1)/3)*clip((hold+3-age)/4),size)});
}

// 月符「ムーンライトレイ」. Rings of small balls without a pause, while two beams sweep in
// from the sides towards the player and leave a narrow lane between them.
function moonlight(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),h=d===2,cycle=162;
  const [n,v,gap,first]=h?[42,2.55,19.5,16.5]:[48,2.89,12.5,9.3];
  const boss=drift(96,42,onward(no*31+d,h?[[92,122,68,62]]:[[104,80,14,30]],[cycle],end,[62,130,24,60]));
  for(let t=first;t<end;t+=gap){
    const p=boss(t);
    flash(b,t,boss,81,.8,2);
    b.ring(t,p.x,p.y,n,toward(p,lane(t)),1,v,.58);
  }
  for(let t=0;t<end;t+=cycle){
    const p=boss(t);
    b.span(t,t+80.4,(age,ink)=>{
      const a=Math.max(10.2,67-Math.max(0,age-11.4)*.913)*rad,w=clip((age-1.5)/16)*clip((80.4-age)/7.5);
      for(const side of [-1,1])ink(141,p.x,p.y,300*sn(side*a),300*cs(a),1,Math.max(.12,2.5*w));
      glow(ink,p.x,p.y,81,clip(age/3)*clip((82-age)/4));
    });
  }
  return scene(b,boss);
}

// 夜符「ナイトバード」. Eight wings a round, blue and cyan in turn. A wing is sixteen balls,
// one a frame, swept from below the player outwards, each faster than the last by a fifth.
// Every other pair opens wider. Hard and Lunatic lay two and three wings over each other.
function nightbird(no:number,d:number,end:number):Scene{
  const b=new Barrage(end),layers=[1,1,2,3][d];
  const [low,high]=[[1.05,.17],[1.25,.2],[1.17,.2],[1.57,.2]][d],floor=[0,0,.87,1.1][d];
  const [first,gap,cycle]=[[-5.6,16.1,177],[-5.6,16.1,177],[-6.2,15.95,178],[-4.9,15.7,172]][d];
  const wide=d===3?9:11.35,step=[.93,.9,.87,.92][d];
  const go=cycle-17;
  const boss=drift(96,42,onward(no*37+d,[[[go,112,24,60]],[[go,82,15,50]],[[go,39,60,58],[go+cycle,85,14,70]],[[go,68,68,50]]][d],[cycle],end,[56,136,22,58]));
  for(let t0=first;t0<end;t0+=cycle)for(let k=0;k<8;k++){
    const side=k%2?-1:1,open=(k>>1)%2,turn=open?wide:8.18,back=open?45:4*8.18;
    flash(b,t0+k*gap+2,boss,81,1,14);
    for(let j=0;j<16;j++){
      const t=t0+k*gap+j*step,p=boss(t),a=toward(p,lane(Math.max(0,t)))+side*(j*turn-back)*rad,v=low+high*j;
      for(let i=0;i<layers;i++)b.fire(t,p.x,p.y,a,k%2?2:1,v-(v-floor)*i/layers,k%2?.84:.76,2);
    }
  }
  return scene(b,boss);
}

// 闇符「ディマーケイション」. Blue, green and red rings of rice brake at a fixed radius, then
// every ring parts into two that run off along its edge in opposite ways. After the third
// ring four arcs of blue balls sweep out left and right, halt, and make for the player.
type Cross={path:number[][],radii:number[],ways:number[],phase:number[][],arc:number,speed:number,layers:number,thick:number,tips:number[][]};
const crosses:Cross[]=[
  {path:[[0,96,42],[2.88,96,42],[3.55,128.5,49],[4.55,157.5,55],[5.4,124,44.5],[8.49,124,44.5],[9.12,131.5,22.5],[10.13,134.5,22.5],[11.1,105.5,25.5]],
    radii:[43.7,43.7,43.7],ways:[14,14,14,14,14,14,14],arc:11,speed:3,layers:2,thick:2,
    tips:[[75,65.5],[171,76],[101.5,64],[188.5,83],[87.5,46],[172.5,38.5],[91.5,39],[173,43]],
    phase:[[8.6,-6.5],[-8.2,6],[4.1,-10.8],[9.2,-6.2],[-10.7,3.5],[1.6,12],[.9,11.6]]},
  {path:[[0,96,42],[2.88,96,42],[3.54,112.5,66],[4.58,127.5,69.5],[5.4,134,38],[8.48,134,38],[9.15,109,65.5],[10.1,97.5,70],[11.1,111,41.5]],
    radii:[50.4,51.4,51.4],ways:[20,20,20,21,21,21,21,21,21],arc:15,speed:3,layers:3,thick:3.5,
    tips:[[57,81],[162.5,87.5],[68,78.5],[169,92],[69,73.5],[160.5,73.5],[54,95],[147.5,69]],
    phase:[[-5.8,.9],[-2.9,8.7],[-5.1,2],[1.3,7.6],[5.3,-.5],[-.3,5.7],[-7.6,-4.5],[8,7],[0,5]]},
  {path:[[0,96,42],[2.88,96,42],[3.54,73,64],[4.5,56,67],[5.4,62,37.5],[8.48,62,37.5],[9.3,98,52],[10.2,120,63.5],[11.1,86.5,51]],
    radii:[49.6,50.4,51.4],ways:[32,24,32,32,24,32,33,25],arc:17,speed:3.9,layers:3,thick:4,
    tips:[[34.5,82.5],[119.5,69],[18,98.5],[104.5,75],[30,56],[140,82.5],[56,63],[158.5,89.5]],
    phase:[[1.5,3.6],[1.5,-4.7],[-.8,1.3],[4.8,-4.4],[-6.8,1.8],[.5,2.5],[1,1.5],[-.8,-2.4]]},
  {path:[[0,96,42],[2.88,96,42],[3.55,66.5,28.5],[4.5,47,21.5],[5.4,63.5,41.5],[8.48,63.5,41.5],[9.3,103,41],[10.25,119,43.5]],
    radii:[53.9,53.8],ways:[34,34,34,34,34,34],arc:19,speed:4,layers:3,thick:4,
    tips:[[26.5,57],[116.5,27.5],[4,51.5],[99.5,23.5],[29.5,54.5],[154,61.5],[57.5,48],[171,66]],
    phase:[[1,-5],[5.3,1.3],[.9,-5],[4,-2.2],[3.2,-.8],[.6,5]]},
];
function demarcation(_no:number,d:number,end:number):Scene{
  const b=new Barrage(end),c=crosses[d],beat=[29.97,30,30.08,30][d];
  // The last stop was only seen briefly. Afterwards the two measured rounds take turns.
  const hold=c.path[c.path.length-1],loop=[[2.88,hold[1],hold[2]],...c.path.filter(([t])=>t>2.88)];
  const boss=(f:number):Point=>{
    const s=Math.max(0,f/30),path=s<11.2?c.path:loop,t=s<11.2?s:s%11.2;
    let i=path.findIndex(([at])=>at>t);
    if(i<0)i=path.length-1;
    if(!i)return {x:path[0][1],y:path[0][2]};
    const [a,x,y]=path[i-1],[e,u,v]=path[i],q=clip((t-a)/(e-a));
    return {x:x+(u-x)*q,y:y+(v-y)*q};
  };
  const brake=(r:number,time:number):Step=>({v:2*r/time,a:-2*r/time**2,d:time});
  for(let wave=0,t0=0;t0<end;t0=++wave*5.6*beat){
    const p=boss(t0);
    [11,13,10].forEach((id,row)=>{
      const t=t0+row*beat,seen=wave*3+row,key=seen<c.ways.length?seen:(wave%2)*3+row,n=c.ways[key];
      const outer=c.radii[wave]??c.radii[wave%2],time=(d===3?.774:.767)*beat;
      flash(b,t-7,boss,[81,83,80][row],1,9);
      for(const r of d===3?[outer,36.9]:[outer])for(const side of [-1,1])for(let j=0;j<n;j++)
        b.fire(t,p.x,p.y,tau*j/n+rad*c.phase[key][side<0?0:1],id,[brake(r,time),{v:1.5,turn:side*tau/4}],1.05);
    });
    for(let i=0;i<4;i++){
      const stop=t0+(3.4+i*.4)*beat,side=i%2?-1:1,[u,v]=c.tips[(wave%2)*4+i],from=boss(stop);
      const edge=Math.atan2(v-from.y,u-from.x),r=Math.hypot(u-from.x,v-from.y);
      flash(b,stop-c.arc/2-1,boss,81,.95,c.arc/2+3);
      for(let j=0;j<c.arc;j++){
        const t=stop-j*beat/60,time=(46+j*.6)*beat/60,o=boss(t),a=edge-side*j*6*rad;
        // Slower balls behind the first stop a little short and close up on the way down
        for(let i=c.layers-1;i>=0;i--){
          const q=r-c.thick*i/Math.max(1,c.layers-1),x=o.x+q*cs(a),y=o.y+q*sn(a);
          b.fire(t,o.x,o.y,a,1,[brake(q,time),{v:c.speed,face:toward({x,y},lane(t+time))}],.95);
        }
      }
    }
  }
  return scene(b,boss);
}

// 氷符「アイシクルフォール」. Eleven volleys a round, three icicles to each side. They brake to a
// halt a second later and drop at a right angle to their flight, 1.6 units a frame on the
// right and 1.4 on the left. Each volley leans further down until the curtain closes.
// Normal adds five yellow balls behind the third, sixth, ninth and tenth volley.
const lean=[-9.7,-4.4,.6,7.8,13.6,17,23.5,30.8,34.6,41.2,47.3];
function icicles(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,60),r=dice(no*41+d),boss=()=>({x:96,y:42}),time=33;
  const [first,gap,cycle]=d?[12.3,13.4,149]:[13.2,13.4,146.5],reach=d?[52.2,90,128]:[48,84.5,121];
  for(let round=0,t0=first;t0<end;t0=first+ ++round*cycle)for(let k=0;k<11;k++){
    const t=t0+k*gap,a=(round?-10+5.7*k+r.span(-1.5,1.5):lean[k])*rad;
    flash(b,t,boss,86,1,10);
    for(const side of [-1,1])for(const far of reach){
      const out=side>0?a:tau/2-a,fall=out+side*tau/4;
      b.fire(t,96,42,out,16,[{v:2*far/time,a:-2*far/time**2,d:time},{v:side>0?1.6:1.4,face:fall}],.95);
    }
    if(d&&[2,5,8,9].includes(k)){
      const aim=toward({x:96,y:42},lane(t));
      for(let j=-2;j<=2;j++)b.fire(t,96,42,aim+j*15*rad,5,2.5,.95);
    }
  }
  return scene(b,boss);
}

// 雹符「ヘイルストーム」. Eight volleys a round from one spot, three hailstones to every arm. All
// stop after a second. Then a whole volley drives off in one common direction, which turns
// by an eighth of a half circle from volley to volley, back again in the next round.
// Every round adds an arm and a little speed.
function hail(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,90),h=d===2,r=dice(no*43+d),time=33;
  const [first,gap,cycle,arms,v]=h?[11.7,10,140.5,8,1.39]:[9.9,9.65,134.7,13,1.45];
  const stops=h?[[92,107,17.8],[232,118.8,45.3],[373,100.5,21.6]]:[[88,125.4,38.3],[223,103.1,18.3],[358,108,47.9]];
  const boss=drift(95.8,41.9,onward(no*47+d,stops.map(s=>[...s,48]),[cycle],end,[62,130,20,50]));
  for(let round=0,t0=first;t0<end;t0=first+ ++round*cycle)for(let k=0;k<8;k++){
    const t=t0+k*gap,p=boss(t),n=arms+round,from=r()*tau;
    const away=(round%2?157.5-22.5*k:22.5+22.5*k)*rad;
    flash(b,t,boss,81,1,6);
    for(let j=0;j<n;j++)for(const far of [55.5,78.5,102])
      b.fire(t,p.x,p.y,from+j*tau/n,16,[{v:2*far/time,a:-2*far/time**2,d:time},{v:v+.145*round,face:away}],.95);
  }
  return scene(b,boss);
}

// 凍符「パーフェクトフリーズ」. Thirty volleys of coloured balls go off at random. Then all of them
// freeze white in the air while Cirno glides aside and fires six fans of eight blue rays.
// The frozen balls thaw white and gather speed in new directions of their own.
function freeze(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,8),r=dice(no*53+d);
  const n=[7,14,14,22][d],ways=[6,8,8,8][d],speeds=[[3.45,4.35,5.15],[3.33,4.17,5],[3.45,4.3,5.15],[3.5,4.35,5.2]][d];
  const [first,cycle]=[[1.5,285],[7.3,315],[7,300.5],[-5.9,303.4]][d];
  // Frames from the first volley to the freeze, the fans, the thaw and the second glide
  const [stop,fan,thaw,aside]=[[99,140.5,206,129],[98.5,137.3,219,131.7],[94.5,136.5,209.5,125],[98,133.9,211.5,129]][d];
  const seen=[
    [[0,157,30,58],[129+1.5,133,74,60],[286.5,126,10,58],[415.5,86,20,60]],
    [[7,114,-5,58],[139,52,37,62],[320,86,65,60],[454,61,14,60]],
    [[7,98,-16,58],[132,43,40,60],[311,95,14,60],[434,130,48,60]],
    [[0,146,-5,58],[123,86,38,60],[300,120,76,58],[426,74,28,60]],
  ][d];
  const boss=drift(96,42,onward(no*59+d,seen,[cycle-aside,aside],end));
  for(let t0=first;t0<end;t0+=cycle){
    const ice=t0+stop,melt=t0+thaw;
    for(let k=0;k<30;k++){
      const t=t0+k*2.49,id=[1,0,3,5,8][k%5];
      if(t>=ice)break;
      flash(b,t+2,boss,[81,85,83,85,85][k%5],1.1,3);
      for(let j=0;j<n;j++){
        const p=boss(t),a=r()*tau,v=r.span(1.5,5),x=p.x+v*(ice-t)*cs(a),y=p.y+v*(ice-t)*sn(a),out=r()*tau;
        b.fire(t,p.x,p.y,a,id,v,id===1?.8:.92,2,ice-t);
        if(x> -4&&x<196&&y> -4&&y<228)b.fire(ice,x,y,out,6,[{v:0,d:melt-ice},{v:0,a:.0207}],1,0);
      }
    }
    // The spell circle that carries the cold across the field, and later the warmth
    for(const at of [ice,melt])b.span(at,at+22,(age,ink)=>{
      const q=boss(at);
      for(const id of [91,94,96])ink(id,q.x,q.y,0,0,.9*clip((22-age)/16),1.1+.65*age);
    });
    for(let k=0;k<6;k++){
      const t=t0+fan+k*5,p=boss(t),aim=toward(p,lane(t));
      flash(b,t,boss,81,1,5);
      for(let j=0;j<ways;j++)for(const v of speeds)b.fire(t,p.x,p.y,aim+(j-(ways-1)/2)*22.5*rad,1,v,.8);
    }
  }
  return scene(b,boss);
}

// 雪符「ダイアモンドブリザード」. A burst every sixth of a second from somewhere near Cirno, who never
// stops for long. Directions and speeds are random. The needles jump out
// fast and settle to their own pace.
function blizzard(no:number,d:number,end:number):Scene{
  const b=new Barrage(end,8),r=dice(no*61+d),[n,first,gap]=[[0,0,9],[10,9,5],[14,20,5],[19,10.4,4.82]][d];
  const seen=[[],
    [[8,132,32,30],[62,115,62,30],[118,100,38,40],[196,106,56,30],[228,124,70,28],[258,92,54,28]],
    [[14,72,20,34],[94,72,54,34],[150,96,40,34],[172,62,22,30],[198,106,44,28],[236,124,38,30]],
    [[4,80,26,24],[48,92,36,30],[84,85,57,32],[126,98,44,32],[164,90,40,30],[206,104,56,30],[238,95,56,30]]][d];
  const boss=drift(96,42,onward(no*67+d,seen,[34,40,46],end,[58,136,24,66]).map(m=>[m[0],m[1],m[2],Math.min(m[3],32)]),17,70);
  for(let t=first;t<end;t+=gap){
    const p=boss(t),x=p.x+r.span(-32,32),y=Math.max(8,p.y+r.span(-30,30));
    lights(b).span(t,t+9,(age,ink)=>glow(ink,x,y,81,clip((age+1)/2)*clip((9.5-age)/3)));
    // Five units a frame faster at first, gone within eight frames
    for(let j=0;j<n;j++){const v=r.span(.6,2.6);b.fire(t,x,y,r()*tau,16,[{v:v+5,a:-.625,d:8},{v}],.88)}
  }
  return scene(b,boss);
}

export const night:Table=[
  [[1],moonlight],[[2],nightbird],[[3],demarcation],[[4],icicles],[[5],hail],[[6],freeze],[[7],blizzard],
];
