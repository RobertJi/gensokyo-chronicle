import {perform} from './cards/index.ts';
import {beam,glow,type Ink} from './field.ts';
import {lane} from './shots.ts';

// Hit radii by sprite family, in units of the 192 × 224 field
const radius=[1.94,1.57,1.74,2.15,1.83,3.38,2.35,1.47,1.7,2.16,1.68,8.2,1.3,2.1,0,0,1.6,0,1.9];
const girth:Record<number,number>={151:1.1,152:2.7,153:1.1,154:1.1,155:1.1};
export function field(no:number,seconds:number,full:boolean){
  const horizon=full?seconds:27.5;
  const card=perform(no,horizon*30);
  const emitter=(t:number)=>card.boss(t*30);
  function visit(t:number,draw:Ink){
    card.visit(t*30,(id,x,y,u,v,a,size)=>{
      if(a<=0||!beam(id)&&(x< -15||x>207||y< -15||y>239))return;
      draw(id,x,y,u,v,Math.min(1,a),size);
    });
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    const p=emitter(t);
    stamp(p.x,p.y,8,0,0);
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35||glow(id))return;
      if(beam(id)){if(size>=.33)stamp(x,y,(girth[id]??.74+size*1.18)*Math.min(1,size),u,v)}
      else stamp(x,y,radius[Math.floor(id/10)]*size,0,0);
    });
  }
  // The patterns take aim at this lane, so the route keeps close to it.
  return {no,horizon,sourceEnd:horizon,visit,emitter,obstacles,sight:(t:number)=>card.aim?.(t*30)??lane(t*30)};
}

// Header, route, the footage's frame clock and one flag for cards shown in full
export function decode(raw:Uint16Array){
  const [no,hz,count,n]=raw;
  const start=4+2*count;
  let at=0;
  const stamps=Uint32Array.from(raw.subarray(start,start+n),delta=>at+=delta);
  if(!n||!hz||raw.length!==start+n+1)throw Error('演示时码不完整');
  const seconds=at/1000,full=raw[start+n]===1;
  const path=Array.from({length:count},(_,j)=>[j/hz,raw[4+j*2]*.5625,raw[5+j*2]*.5625]);
  return {no,seconds,full,path,hz,stamps,model:field(no,seconds,full)};
}
