import {clip,dot,rad,spline,type Ink} from '../th12/field.ts';
import {starField} from './tanabata.ts';

export function behind(no:number,data:Uint16Array){
  const count=data[0],start=data[1]/100,step=data[2]/100,v=data[3]/1000,m=data[4];
  let at=5;
  const laws=Array.from({length:m},()=>{
    const delay=(data[at++]-10000)/100;
    const heights=Array.from({length:16},()=>data[at++]/100-100);
    return {delay,heights};
  });
  const drops=Array.from({length:count},()=>({
    x:data[at++]/100,a:laws.map(()=>(data[at++]/100-180)*rad),
  }));
  const blue=no>=63;
  const stars=blue?starField(data.subarray(at),[257,281,175,293][no-63],28):null;
  const phase=(f:number)=>no===61?f-2*clip(f/20)-4.5*clip((f-35)/70)-.8*clip((f-185)/35)-3.7*clip((f-220)/85):f;
  const emitter=(t:number)=>({x:blue?142:96+14*Math.sin(.86*t)*clip(t-3),y:62+2*Math.sin(1.6*t)});
  const second=blue?(t:number)=>({x:51,y:62-2*Math.sin(1.6*t),alpha:1,owner:'satono' as const}):undefined;
  function visit(t:number,ink:Ink){
    const f=phase(t*30);
    stars?.(f,ink);
    for(let j=Math.max(0,Math.floor((f-460)/step));j*step+start<=f+8;j++){
      const h=f-start-step*j,p=drops[j%count],flip=Math.floor(j/count)%2;
      const x=flip?192-p.x:p.x;
      for(let i=0;i<m;i++){
        const {delay,heights}=laws[i],k=j*10+i*2+1;
        if(h<104){
          const y=spline(heights,h/8+1);
          dot(ink,blue?27:26,k,x,y,0,1,clip((h+8)/6)*clip((244-y)/16));
        }
        if(delay<0||h<delay-2)continue;
        const u=v*Math.cos(p.a[i])*(flip?-1:1),w=v*Math.sin(p.a[i]);
        const age=h-delay;
        dot(ink,23,k+1,x+age*u,224+age*w,u,w,clip((age+2)/4));
      }
    }
  }
  return {no,emitter,second,sight:()=>null,visit};
}
