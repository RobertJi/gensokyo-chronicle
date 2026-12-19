// Distances use a 192 × 224 observation grid. The clock advances by
// 30 units per second and is never rounded to a recorded frame.
export type Ink=(id:number,x:number,y:number,u:number,v:number,alpha:number,key:number)=>void;
export const tau=Math.PI*2,rad=Math.PI/180;
export const clip=(t:number)=>Math.max(0,Math.min(1,t));
export function ease(t:number){t=clip(t);return t*t*(3-2*t)}
export function random(k:number){
  const q=Math.sin(k*12.9898+4.1414)*43758.5453;
  return q-Math.floor(q);
}
export function dot(ink:Ink,id:number,key:number,x:number,y:number,u:number,v:number,alpha:number){
  if(alpha<=0||x< -28||x>220||y< -28||y>252)return;
  ink(id,x,y,u,v,alpha,key);
}
export function ray(ink:Ink,id:number,key:number,x:number,y:number,a:number,speed:number,age:number){
  const u=speed*Math.cos(a),v=speed*Math.sin(a);
  dot(ink,id,key,x+u*age,y+v*age,u,v,clip(age/6));
}
export function spline(points:number[],phase:number){
  const i=Math.floor(phase),u=phase-i;
  const at=(j:number)=>points[Math.max(0,Math.min(points.length-1,j))];
  const x=at(i),y=at(i+1),a=(y-at(i-1))*.5,b=(at(i+2)-x)*.5;
  return x+u*(a+u*(3*(y-x)-2*a-b+u*(2*(x-y)+a+b)));
}
export function beam(ink:Ink,id:number,key:number,x:number,y:number,a:number,r:number,alpha:number){
  if(alpha>0)ink(id,x,y,r*Math.cos(a),r*Math.sin(a),alpha,key);
}
export function edge(x:number,y:number,a:number){
  const u=Math.cos(a),v=Math.sin(a);
  return Math.min((u<0?-x:192-x)/u,(v<0?-y:224-y)/v);
}
