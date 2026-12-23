export const tau=2*Math.PI, cs=Math.cos, sn=Math.sin;
export const clip=(x:number)=>Math.max(0,Math.min(1,x));
export type Ink=(type:number,x:number,y:number,u:number,v:number,opacity:number,size:number)=>void;
export function sample(values:number[],x:number){
  const i=Math.max(0,Math.min(values.length-2,Math.floor(x)));
  return values[i]+(values[i+1]-values[i])*clip(x-i);
}
export function ring(ink:Ink,id:number,n:number,x:number,y:number,r:number,start:number,alpha:number,s=1,twist=0){
  for(let j=0;j<n;j++){
    const a=start+j*tau/n;
    ink(id,x+r*cs(a),y+r*sn(a),cs(a+twist),sn(a+twist),alpha,s);
  }
}
/** Beams and needles are drawn from (x, y) along (u, v), all others are points. */
export const beam=(id:number)=>id>=140&&id<160||id>=190;
/** Glows, trails and brushes that cannot hit the player */
export const glow=(id:number)=>id>=80&&id<90;
