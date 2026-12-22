import {type Ink,clip,dot} from '../th12/field.ts';
export function flares(no:number,d:Uint16Array){
  const jets=[];
  for(let i=0;i<d.length;i+=4){
    const a=d[i+1]/10000,b=d[i+3]/10000-Math.PI;
    jets.push({start:d[i]/150,turn:d[i+2]/500,x:1.5*Math.cos(a),y:.27+1.5*Math.sin(a),
      u:Math.cos(b),v:Math.sin(b),key:i+1});
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=0;j*360<f;j++)for(const jet of jets){
      const h=f-j*360-jet.start;
      if(h<=0||h>=290)continue;
      const l=h-jet.turn;
      const q=l< -3?0:l>3?l:(l+3)**2/12;
      const p=h-q,s=.015*(q*q-Math.max(q-60,0)**2);
      const x=96.1+jet.x*p+jet.u*s,y=177+(jet.y-.02*p)*p+jet.v*s;
      const g=clip((l+3)/6),speed=.03*Math.min(60,q);
      dot(ink,56,jet.key+1000*j,x,y,jet.x*(1-g)+g*speed*jet.u,
        (jet.y-.04*p)*(1-g)+g*speed*jet.v,clip(h/6)*clip((290-h)/8));
    }
  }
  return {no,visit,emitter:()=>({x:96,y:176}),sight:()=>({x:96,y:76})};
}
