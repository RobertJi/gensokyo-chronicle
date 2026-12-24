import {glow,type Ink} from '../th17/field.ts';
import {lane,type Card} from '../th10/shots.ts';
import type {Sprites} from './art.ts';

export type Make=(no:number,end:number)=>Card;
export type Table=[number,number,Make][];
export type Book={table:Table,sprites:Sprites,edge:number};
/** Beams run from (x, y) along (u, v), all other sprites are points. */
export const beam=(id:number)=>id>=140&&id<150||id>=900;

// Hit radii of the common sprite families, in units of the 192 × 224 field
const radius=[2.3,1.4,1.7,2.1,1.5,3.7,1.4,4.3,0,2.3,1.5,1.9,1.1,2,0,0,.95,1.7,3.6];
const reach=(sprites:Sprites,id:number)=>sprites[id]?.radius??(glow(id)?0:radius[Math.floor(id/10)]);
/** Lights and drawings that cannot hit the player */
export const harmless=(sprites:Sprites,id:number)=>!beam(id)&&!reach(sprites,id);

export function field({table,sprites,edge}:Book,no:number,seconds:number,full:boolean){
  const horizon=full?seconds:27.5;
  const make=table.find(([a,b])=>no>=a&&no<=b);
  if(!make)throw Error('没有这张符卡的弹幕 '+no);
  // The last argument is the last 30 Hz frame of the demonstration
  const card=make[2](no,horizon*30);
  const emitter=(t:number)=>card.boss(t*30);
  function visit(t:number,draw:Ink){
    card.visit(t*30,(id,x,y,u,v,a,size)=>{
      if(a<=0||!beam(id)&&(x<edge-24||x>216-edge||y< -24||y>248))return;
      draw(id,x,y,u,v,Math.min(1,a),size);
    });
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    const p=emitter(t);
    stamp(p.x,p.y,8,0,0);
    // The side walls of a narrow field
    if(edge)for(const x of [edge/2-4,196-edge/2])stamp(x,-9,edge/2+9,0,242);
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35)return;
      if(beam(id)){if(size>=.33)stamp(x,y,.6+1.5*size,u,v)}
      else{const r=reach(sprites,id);if(r)stamp(x,y,r*size,0,0)}
    });
  }
  // The patterns take aim at the lane, so the route keeps close to it.
  return {no,horizon,sourceEnd:horizon,visit,emitter,obstacles,hidden:(t:number)=>!!card.hidden?.(t*30),sight:(t:number)=>card.aim?card.aim(t*30):lane(t*30)};
}

// Header, route, the footage's frame clock and one flag for cards shown in full
export function decode(book:Book,raw:Uint16Array){
  const [no,hz,count,n]=raw;
  const start=4+2*count;
  let at=0;
  const stamps=Uint32Array.from(raw.subarray(start,start+n),delta=>at+=delta);
  if(!n||!hz||raw.length!==start+n+1)throw Error('演示时码不完整');
  const seconds=at/1000,full=raw[start+n]===1;
  const path=Array.from({length:count},(_,j)=>[j/hz,raw[4+j*2]*.5625,raw[5+j*2]*.5625]);
  return {no,seconds,full,path,hz,stamps,model:field(book,no,seconds,full)};
}
