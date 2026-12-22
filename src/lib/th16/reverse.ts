import {type Ink,clip,dot,rad} from '../th12/field.ts';
export function reverse(no:number,data:Uint16Array){
  const extra=data[0]/1000+2.7;
  const shots=Array.from({length:40*9},(_,k)=>{
    const a=rad*(90+39*Math.floor(k/9)-2*(Math.floor(k/3)%3)+120*(k%3));
    const u=Math.cos(a),v=Math.sin(a),wall=96/Math.abs(u),end=112/Math.abs(v);
    const r=Math.min(wall,end);
    return {u,v,r,x:wall<end?-u:u,y:wall<end?v:-v};
  });
  function visit(t:number,ink:Ink){
    const f=t*30-2.7;
    for(let i=Math.max(0,Math.floor(f/2)-184);2*i<f;i++){
      const h=f-2*i;
      for(let k=0;k<3;k++){
        const {u,v,r,x,y}=shots[(i*3+k)%shots.length],b=h-r/3.25;
        // Round the corner without restarting the streak or changing ID.
        const q=b< -2?0:b>2?b:(b+2)**2/8;
        const progress=clip(q/30),out=3.25*(h-q),back=q+extra*progress*(2-progress);
        const color=clip(.5+b/3);
        dot(ink,50,1+i*3+k,96+u*out+x*back,112+v*out+y*back,(1+color)*u,(1+color)*v,clip(h/5));
      }
    }
  }
  return {no,visit,emitter:()=>({x:96,y:112}),sight:()=>null};
}
