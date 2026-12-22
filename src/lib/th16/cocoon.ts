import {type Ink,clip,dot,ray,rad,spline,random} from '../th12/field.ts';
export function cocoon(no:number,d:Uint16Array){
  const unpack=(i:number)=>Array.from(d.subarray(i,i+43),x=>x/200-150);
  const xs=unpack(0),ys=unpack(43);
  xs.push(111,119,127,135,143,151,159,167,175,183,191,199);
  ys.push(72,66,59,52,44,35,26,16,6,-4,-14,-24);
  const beads=new Map<number,{x:number,y:number,a:number}>();
  for(let j=86;j<d.length;j+=4)beads.set(d[j],{x:d[j+1]/250,y:d[j+2]/250,a:d[j+3]/10000-Math.PI});
  const arc=[0,24,50,76,98,118,139,159,180,202,225,250,277,309,345,384,428,475,520,565];
  function visit(t:number,ink:Ink){
    const f=t*30,a=((f-10)*2-90)*rad,u=Math.cos(a),v=Math.sin(a);
    for(let i=Math.max(0,Math.floor(f)-180);i<f;i++){
      const age=f-i,l=spline(arc,age/10)/10;
      const x=spline(xs,l),y=spline(ys,l);
      const r=u*x-v*y,h=112.1+v*x+u*y;
      for(let s=0;s<2;s++)dot(ink,54,1+i*2+s,96.1+(s?1:-1)*r,h,1,0,clip(age/4)*clip((180-age)/6));
    }
    for(let i=0;157+15*i<f;i++){
      const h=f-157-i*15;
      if(h>242)continue;
      const q=-i*2.39983-Math.PI/2;
      const b=beads.get(i)??{x:96+80*Math.cos(q),y:112+80*Math.sin(q),a:q+Math.PI+.35*(random(i)-.5)};
      ray(ink,55,3000+i,b.x,b.y,b.a,1,h);
    }
  }
  return {no,visit,emitter:()=>({x:96,y:112}),sight:()=>({x:96,y:132})};
}
