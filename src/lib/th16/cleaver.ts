import {type Ink,rad,spline,clip,dot} from '../th12/field.ts';

export function blades(no:number,d:Uint16Array){
  const arm=no===17?0:no===20?2:1;
  const times=Array.from(d.slice(2),v=>v/32);
  function phase(t:number){
    const u=t*30;
    if(no===19)return u>=290?240.5+.9*(u-290):spline(times,u/10);
    return u*(no===17?.996:1)-(no===17?3.93:4);
  }
  const fixed=(k:number)=>k%2?{x:d[0]/32,y:d[1]/32}:{x:96.25,y:72.25};
  function centreAt(f:number){
    const i=Math.max(0,Math.floor(f/210));
    const l=fixed(i),r=fixed(i+1),w=1-clip((203+210*i-f)/24)**2;
    return {x:l.x+(r.x-l.x)*w,y:l.y+(r.y-l.y)*w};
  }
  const emitter=(t:number)=>centreAt(phase(t));
  function visit(t:number,ink:Ink){
    const f=phase(t);
    for(let j=Math.max(0,Math.ceil(f-194));j<f;j++){
      const k=Math.floor(j/210),i=j%210;
      if(i>=180)continue;
      const h=f-j,p=fixed(k);
      const q=25*clip((h-24)/25);
      const r=3*h-.04*q*q-2*Math.max(0,h-49),speed=3-.08*q;
      const centre=rad*(180*(Math.sqrt(5)-3)*i-2.6*(k%2));
      for(let m=-arm;m<=arm;m++){
        const a=centre+rad*m*(arm===2?1.5:3);
        const c=Math.cos(a),s=Math.sin(a);
        dot(ink,7,1+j*5+m+2,p.x+r*c,p.y+r*s,speed*c,speed*s,clip(h/6));
      }
    }
    if(no<19)return;
    for(let j=Math.max(0,Math.ceil((f-150)/2));j*2<f;j++){
      const h=f-2*j,r=33+1.5*h;
      const p=centreAt(2*j);
      for(let k=0;k<(no===20?2:1);k++){
        const a=rad*(270-j*10+180*k);
        const c=Math.cos(a),s=Math.sin(a);
        dot(ink,8,10000+j*2+k,p.x+r*c,p.y+r*s,c*1.5,s*1.5,clip(h/5));
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}
