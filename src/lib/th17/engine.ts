import {perform} from './cards/index.ts';
import {beam,glow,type Ink} from './field.ts';
import {lane} from '../th10/shots.ts';

// Hit radii by sprite family, in units of the 192 × 224 field
const radius=[2.3,1.4,1.7,2.1,1.5,3.7,1.4,4.3,0,2.3,1.5,1.9,1.1,2,0,0,.95,1.7,3.6];
export function field(no:number,seconds:number,full:boolean){
  const horizon=full?seconds:27.5;
  const card=perform(no,horizon*30);
  const emitter=(t:number)=>card.boss(t*30);
  function visit(t:number,draw:Ink){
    card.visit(t*30,(id,x,y,u,v,a,size)=>{
      if(a<=0||!beam(id)&&(x< -24||x>216||y< -24||y>248))return;
      draw(id,x,y,u,v,Math.min(1,a),size);
    });
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    const p=emitter(t);
    stamp(p.x,p.y,8,0,0);
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35||glow(id))return;
      if(beam(id)){if(size>=.33)stamp(x,y,.6+1.5*size,u,v)}
      else stamp(x,y,radius[Math.floor(id/10)]*size,0,0);
    });
  }
  // The patterns take aim at this lane, so the route keeps close to it.
  // Cards that aim at nobody return null and leave the route free.
  return {no,horizon,sourceEnd:horizon,visit,emitter,obstacles,sight:(t:number)=>card.aim?card.aim(t*30):lane(t*30)};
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
