import {type Ink,clip,dot,rad,tau} from '../th12/field.ts';

// A single continuous flight, from each light on the floor through
// the slow horizontal drift to the final, constant-speed descent.
export function salvation(no:number,d:Uint16Array){
  const k=no-43,count=k+3,period=[143.4,143,121,105][k];
  const span=d.length/60*period,points=[];
  for(let m=0;m<d.length;m+=10){
    for(let side=0;side<2;side++)for(let i=0;i<count;i++){
      const a=rad*(d[m+4]/256-20+(i-.5*(count-1))*d[m+5]/256-90);
      points.push({s:d[m]/64,g:d[m+1]/3000000,x:d[m+2+side]/64-(side?0:16),
        b:d[m+6]/64,a:d[m+7]/1e6,c:d[m+8]/64,end:d[m+9]/1e6,
        u:Math.cos(a),v:Math.sin(a),id:points.length+1});
    }
  }
  const paths=points;
  function emitter(t:number){
    const s=30*t/period;
    return {x:96+17*Math.sin(s*2.8)*clip(s-.7),y:63+2*Math.sin(s*tau)};
  }
  function gravity(q:number){
    const r=Math.max(0,Math.min(q,50));
    return r*(q-r*.5);
  }
  function visit(t:number,ink:Ink){
    for(let cycle=0;cycle*span<=30*t+63;cycle++){
      const f=t*30-cycle*span;
      for(const p of paths){
        const age=f-p.s;
        if(age< -59||age>520)continue;
        const h=Math.max(0,age),q=Math.max(0,h-p.b);
        const distance=p.g*(h*h-q*q),speed=2*p.g*(h-q);
        const y=220.6+2.3*clip(-age/50)+p.v*distance+p.a*gravity(q)+p.end*gravity(q-p.c);
        const v=p.v*speed+p.a*Math.min(q,50)+p.end*Math.max(0,Math.min(q-p.c,50));
        dot(ink,22,cycle*1024+p.id,p.x+p.u*distance,y,p.u*speed,v,clip((age+59)/9)*clip((520-age)/6));
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}
