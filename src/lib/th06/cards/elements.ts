import {clip,cs,sn,tau} from '../field.ts';
import {Barrage,dice,lane,rad,roam,toward,type Step} from '../../th10/shots.ts';
import type {Scene,Table} from './index.ts';

/** The light every volley of these cards is born in */
const flash=(b:Barrage,t:number,x:number,y:number,id:number,size:number)=>
  b.span(t-1,t+5,(age,ink)=>ink(id,x,y,0,0,.95*clip((6-age)/2.5),size));

// Fire: Agni Shine, Agni Shine High Level and Agni Radiance. A burst is a run of
// volleys 3.9 frames apart while Patchouli glides to her next place. Each volley
// holds one ring for every layer. The fireballs keep their speed
// and bend through half a circle in about two seconds, then fly straight.
// Agni Shine has three layers turned at random, the middle one bends the other way.
// The higher cards fire both layers to either side; the slow ring sits 7.2 degrees
// off the fast one. Radiance adds great balls thrown anywhere.
type Blaze={first:number,every:number,gap:number,volleys:number,ways:number,bend:number,layers:number[],balls?:[number,number,number],stops:number[][]};
const blazes:Record<string,Blaze>={
  '15-0':{first:3.1,every:81.7,gap:3.75,volleys:5,ways:7,bend:60.4,layers:[.68,-1.5,2.29],
    stops:[[96,38],[96,38],[124,48],[125,33],[147,36],[131,46],[99,27]]},
  '15-1':{first:5.8,every:85,gap:4,volleys:5,ways:11,bend:64,layers:[1.22,-1.985,2.71],
    stops:[[96,40],[96,40],[106,73],[82,52],[52,43],[68,67],[42,58]]},
  '20-1':{first:5.6,every:84.9,gap:4.15,volleys:5,ways:8,bend:63.6,layers:[1.57,1.95],
    stops:[[102,42],[122,65],[91,49],[66,65],[52,47],[60,68]]},
  '20-2':{first:8,every:85,gap:4,volleys:5,ways:9,bend:64,layers:[1.85,2.45],
    stops:[[96,40],[96,40],[70,57],[64,34],[88,52],[116,46],[86,36]]},
  '20-3':{first:17.2,every:82,gap:3.85,volleys:5,ways:10,bend:61.5,layers:[2.3,3.12],
    stops:[[96,40],[96,40],[68,58],[60,32],[82,51],[111,47],[84,34]]},
  '23-2':{first:9,every:91.2,gap:3.97,volleys:7,ways:7,bend:62.5,layers:[1.4,2.03],balls:[2,1.45,3.5],
    stops:[[96,40],[96,40],[70,57],[68,33],[98,37],[126,50]]},
  '23-3':{first:15.4,every:93.7,gap:3.85,volleys:8,ways:7,bend:61.2,layers:[1.93,2.57],balls:[3.5,1.4,4.5],
    stops:[[96,40],[96,40],[113,64],[111,38],[98,62],[77,39]]},
};
/** v along a, bent evenly by half a circle within d frames */
function bend(v:number,a:number,d:number,side:number):Step[]{
  const n=8,h=d/n,steps:Step[]=[];
  for(let j=0;j<n;j++){
    const p=a+side*Math.PI*j/n,q=a+side*Math.PI*(j+1)/n;
    steps.push({v,face:p,d:h,g:[v*(cs(q)-cs(p))/h,v*(sn(q)-sn(p))/h]});
  }
  return [...steps,{v,face:a+side*Math.PI}];
}
function fire(no:number,d:number,end:number):Scene{
  const c=blazes[no+'-'+d],b=new Barrage(end,60),r=dice(no*97+d),q=dice(no*131+d);
  // She sets off four frames before every burst and slows down over 36 frames
  const stops=roam(no*7+d,c.stops.map((p,i)=>[i,...p]),1,end/c.every+3,[46,146,32,70],34);
  const boss=(f:number)=>{
    const g=f-c.first+4,i=Math.max(0,Math.floor(g/c.every)),u=clip((g-i*c.every)/36),s=u*(2-u),[,x,y]=stops[i],[,p,q]=stops[i+1];
    return {x:x+(p-x)*s,y:y+(q-y)*s};
  };
  for(let t0=c.first;t0<end;t0+=c.every)for(let k=0;k<c.volleys;k++){
    const t=t0+k*c.gap,p=boss(t);
    const ring=(from:number,layer:number)=>{
      const v=Math.abs(layer);
      for(let j=0;j<c.ways;j++){const a=from+j*tau/c.ways;b.fire(t,p.x,p.y,a,60,bend(v,a,c.bend,Math.sign(layer)))}
    };
    if(no===15)for(const v of c.layers)ring(r()*tau,v);
    else for(const side of [-1,1]){const from=r()*tau;c.layers.forEach((v,i)=>ring(from-i*7.2*rad,side*v))}
    if(c.balls){
      const [n,lo,hi]=c.balls;
      for(let j=Math.floor(k*n);j<Math.floor((k+1)*n);j++)b.fire(t,p.x,p.y,q()*tau,70,q.span(lo,hi),1,4);
    }
  }
  return {visit:b.visit.bind(b),boss};
}

// Wood: Sylphae Horn, Sylphae Horn High Level and Green Storm. Every volley throws
// leaves in all directions at any speed. They start with a push that is spent in
// eight frames, then the wind takes hold for good. All the while more leaves start
// at the edge of the field: along the top and the windward side for the Horns, at
// both sides for the Storm, where each side has its own wind towards the middle.
// On the higher levels these feel the wind for a second or two only.
type Gale={first:number,every:number,n:number,fast:number,wind:[number,number],edge:number};
const gales:Record<string,Gale>={
  '17-0':{first:6.7,every:14.9,n:8,fast:2,wind:[-.017,.0175],edge:2},
  '17-1':{first:21,every:15,n:12,fast:2.4,wind:[-.017,.0172],edge:1.8},
  '21-1':{first:6.5,every:15.1,n:13,fast:2.4,wind:[.017,.017],edge:1.25},
  '21-2':{first:6,every:14.8,n:24,fast:2.4,wind:[.017,.017],edge:1.35},
  '21-3':{first:1.5,every:14.5,n:22,fast:2.6,wind:[.0185,.0185],edge:1.2},
  '25-2':{first:5.5,every:20,n:30,fast:2.4,wind:[0,.0155],edge:1.6},
  '25-3':{first:2.6,every:12.05,n:22,fast:2.5,wind:[0,.0175],edge:1.6},
};
function leaf(b:Barrage,t:number,x:number,y:number,a:number,v:number,id:number,wind:[number,number],breath=0){
  const steps:Step[]=[{v:v+5,a:-.625,d:8}],u=v*cs(a),w=v*sn(a);
  // From here on only the wind works, along the axes of the field
  if(breath){
    const p=u+wind[0]*breath,q=w+wind[1]*breath;
    steps.push({v,face:a,g:wind,d:breath},{v:Math.hypot(p,q),face:Math.atan2(q,p)});
  }else steps.push({v,face:a,g:wind});
  b.fire(t,x,y,a,id,steps,1,2).show=t+3;
}
function wood(no:number,d:number,end:number):Scene{
  const c=gales[no+'-'+d],b=new Barrage(end,70),r=dice(no*101+d),e=dice(no*151+d),x=96,y=40;
  for(let t=c.first;t<end;t+=c.every){
    for(let j=0;j<c.n;j++)leaf(b,t,x,y,r()*tau,r.span(.55,c.fast),no===21?15:13,c.wind);
    flash(b,t,x,y,no===21?85:83,.62);
  }
  for(let t=c.first-8,k=0;t<end;t+=c.edge,k++){
    const storm=no===25,even=k%2===0,top=even&&!storm,left=storm?even:no===21,wind:[number,number]=storm?[left?.012:-.012,.012]:c.wind;
    const px=top?e.span(left?-6:62,left?130:198):left?-6:198,py=top?17:e.span(2,205),v=no===17?e.span(.1,1.1):e.span(.35,1.85);
    leaf(b,t+e.span(0,c.edge),px,py,Math.atan2(wind[1],wind[0])+e.span(-15,15)*rad,v,13,wind,storm?60:no===21?30:0);
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}

// Earth: Lazy Trilithon, its High Level and Trilithon Shake. Volleys of pebbles go
// down in a half circle, each at its own speed, and brake evenly until they rest.
// Then every pebble rolls on at one common speed, up to a right angle off its old
// course. High Level brakes and turns them twice. Shake sends rings of seven great balls at
// the player as well.
type Slide={first:number,every:number,n:number,from:[number,number],brake:number,on:number,twice?:boolean,balls?:[number,number,number]};
const slides:Record<string,Slide>={
  '18-0':{first:6.2,every:6.05,n:8,from:[1.2,2.35],brake:91,on:1.41},
  '18-1':{first:50.9,every:6.02,n:10,from:[1.4,2.4],brake:92.3,on:1.4},
  '22-1':{first:2.7,every:4.495,n:12,from:[2.75,3.72],brake:26.1,on:2.21,twice:true},
  '22-2':{first:6.3,every:4.48,n:14,from:[3,4.3],brake:26.2,on:2.22,twice:true},
  '22-3':{first:4.3,every:4.32,n:15,from:[3.4,4.5],brake:25.1,on:2.31,twice:true},
  '26-2':{first:6,every:7.5,n:16,from:[1.8,2.95],brake:47,on:1.8,balls:[10,22.5,3.75]},
  '26-3':{first:3.4,every:7.18,n:18,from:[1.95,3.2],brake:45.4,on:1.88,balls:[7.4,21.6,4.02]},
};
function earth(no:number,d:number,end:number):Scene{
  const c=slides[no+'-'+d],b=new Barrage(end,20),r=dice(no*113+d),x=96,y=40;
  const swing=()=>r.span(-90,90)*rad;
  for(let t=c.first;t<end;t+=c.every){
    for(let j=0;j<c.n;j++){
      const v=r.span(...c.from),a=r.span(0,180)*rad,steps:Step[]=[{v,a:-v/c.brake,d:c.brake}];
      if(c.twice)steps.push({v:c.on,turn:swing(),a:-c.on/c.brake,d:c.brake});
      steps.push({v:c.on,turn:swing()});
      b.fire(t,x,y,a,5,steps,1,2).show=t+4;
    }
    flash(b,t,x,y,85,.62);
  }
  if(c.balls){
    const [t0,every,v]=c.balls;
    for(let t=t0;t<end;t+=every){const p=lane(t);b.ring(t,x,y,7,toward({x,y},p),75,v)}
  }
  return {visit:b.visit.bind(b),boss:()=>({x,y})};
}
export const elements:Table=[[[15,20,23],fire],[[17,21,25],wood],[[18,22,26],earth]];
