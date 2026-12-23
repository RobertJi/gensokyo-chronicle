import {perform} from './cards/index.ts';
import {beam,glow,type Ink} from './field.ts';
import {names,type Rank} from './chart.ts';
import {lane} from '../th10/shots.ts';

// Hit radii by sprite family, in units of the 192 × 224 field
const radius=[2,1.3,1.3,1.5,1.2,4,3.4,9.5,0,0,1.8,1.8];
export function field(no:number,rank:Rank,seconds:number,full:boolean){
  const horizon=full?seconds:27.5;
  const card=perform(no,rank,horizon*30);
  const emitter=(t:number)=>card.boss(t*30);
  function visit(t:number,draw:Ink){
    card.visit(t*30,(id,x,y,u,v,a,size)=>{
      if(a<=0||!beam(id)&&(x< -24||x>216||y< -24||y>248))return;
      draw(id,x,y,u,v,Math.min(1,a),size);
    });
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    if(!card.hidden?.(t*30))for(const p of [emitter(t),...card.cast?.(t*30)??[]])stamp(p.x,p.y,8,0,0);
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35||glow(id))return;
      // Beams thinner than a third are only the warning line
      if(beam(id)){if(size>=.33)stamp(x,y,.6+1.5*size,u,v)}
      else stamp(x,y,radius[Math.floor(id/10)]*size,0,0);
    });
  }
  // The patterns take aim at this lane, so the route keeps close to it.
  return {no,rank,card,horizon,sourceEnd:horizon,visit,emitter,obstacles,sight:(t:number)=>card.aim?card.aim(t*30):lane(t*30)};
}

// Header, route, the footage's frame clock and one flag for cards shown in full
export function decode(raw:Uint16Array){
  const [no,level,hz,count,n]=raw,start=5+2*count;
  let at=0;
  const stamps=Uint32Array.from(raw.subarray(start,start+n),delta=>at+=delta);
  if(!hz||raw.length!==start+n+1)throw Error('演示时码不完整');
  const seconds=at/1000,full=raw[start+n]===1,rank=names[level];
  const path=Array.from({length:count},(_,j)=>[j/hz,raw[5+j*2]*.5625,raw[6+j*2]*.5625]);
  return {no,rank,seconds,full,path,hz,stamps,model:field(no,rank,seconds,full)};
}
