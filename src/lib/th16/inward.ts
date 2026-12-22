import {type Ink,clip,dot,rad} from '../th12/field.ts';
export function inward(no:number,d:Uint16Array){
  const shots=[];
  for(let i=0;i<d.length;i+=5){
    const s=d[i+3]/30000,a=d[i+4]/10000-Math.PI;
    shots.push({time:d[i]/150-8,x:d[i+1]/200-60,y:d[i+2]/200-60,u:s*Math.cos(a),v:s*Math.sin(a),key:1+i});
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=0;j*343-6<f;j++){
      const a=j*343*3.15*rad,c=Math.cos(a),s=Math.sin(a);
      for(const p of shots){
        const h=f-p.time-343*j;
        if(h<0||h>368)continue;
        const x=p.x-96.1+p.u*h,y=p.y-100.1+p.v*h;
        dot(ink,58,p.key+3000*j,96.1+c*x-s*y,100.1+s*x+c*y,c*p.u-s*p.v,s*p.u+c*p.v,clip(h/6)*clip((368-h)/8));
      }
    }
  }
  return {no,visit,emitter:()=>({x:96,y:112}),sight:()=>null};
}
