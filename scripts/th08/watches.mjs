import { flights } from './keine.mjs';
import { midnight, dawn, radius2, radius3 } from '../../src/lib/th08/nightWatches.ts';

const pi=Math.PI,deg=pi/180;
const angle=a=>(a%(2*pi)+2*pi)%(2*pi);
const median=a=>a.sort((x,y)=>x-y)[a.length>>1];

// Use all the cores on a circle for its phase. Individual neighbours
// exchange places in the video as the two arms cross.
function phase(data){
  const n=data.no%4,[count,period,step,total]=midnight[n];
  const out=[];
  for(let wave=0;wave<3;wave++)for(let j=0;j<total;j++){
    const start=period*wave+j*step-24;
    const re=[0,0],im=[0,0];
    for(let i=Math.max(0,Math.ceil(start+16));i<Math.min(data.n,start+110);i++){
      const t=i-start,r=radius2(n,t);
      if(r>116)break;
      for(const p of data.frames[i].pixels){
        const x=p.x-96,y=p.y-112.25;
        if(Math.abs(x*x+y*y-r*r)>3*r)continue;
        const a=Math.atan2(y,x);
        for(let k=0;k<2;k++){
          const d=(a-(k?-.3:.3)*deg*t)*count;
          re[k]+=Math.cos(d);im[k]+=Math.sin(d);
        }
      }
    }
    const k=Number(Math.hypot(re[1],im[1])>Math.hypot(re[0],im[0]));
    const mark=k*32768+Math.round(angle(Math.atan2(im[k],re[k]))/deg/count*1024);
    out.push(Math.hypot(re[k],im[k])<20 && wave?out[out.length-total]:mark);
  }
  return out;
}

function twin(data){
  const [count,step,lead,base]=dawn[data.no%4],out=[];
  // At a crossing the pair has just one brightness peak. Fit the folded
  // cosine of both arms so that their order never depends on peak count.
  for(let j=0;j*step<data.n-36;j++){
    const start=j*step-lead, points=[];
    for(let i=Math.max(0,Math.ceil(start+4));i<Math.min(data.n,start+55);i++){
      const t=i-start,r=radius3(t);
      let value=0,hits=0;
      for(const p of data.frames[i].pixels){
        const x=p.x-96,y=p.y-112.25;
        if(Math.abs(x*x+y*y-r*r)>2.8*r)continue;
        value+=Math.cos(count*(Math.atan2(y,x)-deg*base));hits++;
      }
      if(hits>=count*.68)points.push([t,value/hits]);
    }
    let best=-Infinity,speed=1.15,offset=0;
    for(let k=0;k<=60;k++){
      const rate=.88+k*.009;
      let x=0,y=0;
      for(const [t,v] of points){
        const a=t*count*rate*deg;
        x+=Math.cos(a)*v;y-=Math.sin(a)*v;
      }
      const a=angle(Math.atan2(y,x));
      let e=0;
      for(const [t,v] of points)e+=(v-.84*Math.cos(a+t*count*rate*deg))**2;
      const score=-e-8*(rate-1.14)**2;
      if(score>best){best=score;speed=rate;offset=a/deg/count;}
    }
    out.push(Math.round(speed*4096),Math.round(offset*256));
  }
  return out;
}

// Rewind a constant-speed radial stream with a small angular drift.
// One supported arc is enough for a complete launch, even through glare.
function last(data){
  const shots=[];
  for(const {first,last,x,y,u,v,matched} of flights(data).sort((a,b)=>b.matched-a.matched)){
    if(matched<14)continue;
    const half=(last-first)*.5,at=first+half;
    const dx=x+u*half-96,dy=y+v*half-72,r=Math.hypot(dx,dy);
    const speed=(dx*u+dy*v)/r;
    if(r<13||speed<.39||speed>4.1)continue;
    const start=at-r/speed;
    if(start< -50)continue;
    const spin=(dx*v-dy*u)/(r*r);
    if(Math.abs(spin)>.019||start<65 && Math.abs(spin)>.0024)continue;
    const a=Math.atan2(dy,dx);
    const id=start<66?0:start<154?61:start<254?12:start<355?23:start<455?15:57;
    const omega=start<65?0:spin;
    if(shots.some(p=>{
      const d=at-p.start;
      return Math.abs(p.start-start)<16 && Math.abs(d*p.speed-r)<2.6 &&
        Math.cos(a-p.a-d*p.omega)>1-4/r**2 && Math.abs(speed-p.speed)<.25;
    }))continue;
    shots.push({start,speed,a:angle(a-omega*r/speed),omega,id});
  }
  return shots.sort((a,b)=>a.start-b.start).flatMap(p=>[Math.round((p.start+90)*16),Math.round(p.speed*4096),
    Math.round(p.a*10000),32768+Math.round(p.omega*1000000),p.id]);
}

export function calibrateWatches(data){
  if(data.part===47)return phase(data);
  if(data.part===48)return twin(data);
  if(data.part===50)return last(data);
  return [];
}
