import {type Ink,clip,dot,rad} from '../th12/field.ts';

// The talismans drift radially before the wave of acceleration reaches
// them. Integrate speed and direction together through the whole turn.
export function bodhi(no:number,d:Uint16Array){
  const k=no-35,period=[204,180,181.5,120][k];
  const points=[];
  for(let i=0;i<d.length;i+=4){
    const q=d[i]/256,a=d[i+1]/8192,w=d[i+2]/8192*rad,m=d[i+3]/256;
    const speed=2.4/m;
    points.push({q,a,w,m,speed,inv:1/w,dist:q*(k?1:.8)+6});
  }
  function visit(t:number,ink:Ink){
    const f=t*30-[3.75,4,3.8,3.6][k];
    for(let r=Math.max(0,Math.floor((f-400)/period));r*period<f;r++){
      const turn=r*2.399963;
      for(let j=0;j<points.length;j++){
        const {q,a,w,m,speed,inv,dist}=points[j];
        const h=f-r*period-q-60;
        if(h<=-60||h>232)continue;
        const angle=a+turn,dt=Math.max(0,Math.min(m,h)),theta=angle+dt*w;
        const cos=Math.cos(angle),sin=Math.sin(angle),u=Math.cos(theta),v=Math.sin(theta);
        const extra=2.5*Math.max(0,h-m),base=dist+.1*Math.min(0,h);
        const x=base*cos+(.1*(v-sin)+speed*((u-cos)*inv+dt*v))*inv+u*extra;
        const y=base*sin+(.1*(cos-u)+speed*((v-sin)*inv-dt*u))*inv+v*extra;
        dot(ink,18,1+r*4096+j,96.25+x,56.25+y,u,v,clip((h+60)/5));
      }
    }
  }
  return {no,emitter:()=>({x:96,y:56}),visit,sight:()=>null};
}
