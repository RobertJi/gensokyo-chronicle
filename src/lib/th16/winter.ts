import {type Ink,clip,dot,ease} from '../th12/field.ts';

export function winter(no:number,d:Uint16Array){
  const period=[272,262,256,227][no-83];
  const snow=[];
  for(let i=0;i<d.length;i+=6){
    snow.push({s:d[i]/80-32,b:d[i+1]/80-32,u:d[i+2]/6000-4,v:d[i+3]/6000-4,
      w:d[i+4]/6000-4,q:d[i+5]/6000-4});
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=0;j*period<f+16;j++){
      const a=f-j*period;
      for(let i=0;i<snow.length;i++){
        const p=snow[i],h=a-p.s;
        if(h<=0)continue;
        // Use one centre through the light change. Integrating a
        // continuous velocity blend prevents a snap on redirected balls.
        const r=a-p.b,post=r<-4?0:r>4?r:(r+4)**2/16;
        const x=p.u*(h-post)+p.w*post,y=p.v*(h-post)+p.q*post;
        const light=ease((r+4)/8);
        const dx=p.u+light*(p.w-p.u),dy=p.v+light*(p.q-p.v),m=(1+light)/Math.max(.001,Math.hypot(dx,dy));
        dot(ink,33,1+j*1000+i,96.25+(j%2?-x:x),64.25+y,(j%2?-dx:dx)*m,dy*m,clip(h/7));
      }
    }
  }
  return {no,visit,sight:()=>null,emitter:()=>({x:96.25,y:64.25})};
}
