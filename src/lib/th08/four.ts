import type { Ink } from './motion.ts';

// All distances in half-field pixels and times in 30 Hz source frames.
// Evaluate an entire flight from its launch, even after a random seek.
export const deg=Math.PI/180;
export const clip=(t:number)=>Math.max(0,Math.min(1,t));
export type Light=(x:number,y:number,r:number,power:number,color?:string)=>void;
export function dot(ink:Ink,id:number,key:number,x:number,y:number,u:number,v:number,a:number){
  if(x< -12||x>204||y< -12||y>236||a<=0)return;
  ink(id,x,y,u,v,a,key);
}
export function ray(ink:Ink,id:number,key:number,x:number,y:number,angle:number,speed:number,age:number){
  if(age<=0)return;
  const u=speed*Math.cos(angle*deg),v=speed*Math.sin(angle*deg);
  dot(ink,id,key,x+age*u,y+age*v,u,v,clip(age/3));
}
// Integral of a ramp from 0 to 1, preserving both straight portions.
export function turn(x:number,h:number){
  return x<=-h?0:x>=h?x:(x+h)**2/(4*h);
}
export function between(a:number[],b:number[],f:number){
  const t=clip(f),s=t*t*(3-2*t);
  return {x:a[0]+s*(b[0]-a[0]),y:a[1]+s*(b[1]-a[1])};
}
// Packed independent flights are sorted by launch time. Previous volleys
// continue through the repeat instead of being cut off on the boundary.
export function measured(data:Uint16Array,ink:Ink,f:number,loop:number){
  for(let wave=0;wave*loop<f;wave++){
    const local=f-wave*loop;
    for(let i=0;i<data.length;i+=6){
      const age=local-data[i]/8;
      if(age<=0)break;
      const u=(data[i+4]-32768)/4096,v=(data[i+5]-32768)/4096;
      dot(ink,data[i+1],20001+wave*3000+i/6,data[i+2]/128-128+age*u,data[i+3]/128-128+age*v,u,v,clip(age/4));
    }
  }
}
