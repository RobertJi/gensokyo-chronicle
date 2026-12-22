import {type Ink,clip,dot,ray,spline,tau} from '../th12/field.ts';
export function rear(no:number,d:Uint16Array){
  function emitter(t:number){
    const f=t*30;
    const x=spline([96,91,78,66,57,49,60,56,51,47,82,94,101,94,115,132,126,109,88,70,60,56,65,92],f/35);
    const y=spline([64,64,64,64,62,64,67,67,65,65,56,56,56,60,64,64],f/35);
    return {x,y};
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let i=0;i*14<f;i++){
      const h=f-i*14;
      if(h>206)continue;
      const u=h/20;
      const x=spline([-3,10,23,36,49,56,51,40,27,13,0,-13],u);
      const y=spline([217,217,217,217,215,205,189,179,176,175,175,175],u);
      for(let s=0;s<2;s++)dot(ink,49,1+i*2+s,s?192-x:x,y,1,0,clip(h/6)*clip((206-h)/6));
    }
    for(let i=0;i<d.length;i+=5){
      const start=d[i]/100;
      for(let j=0;j*150+start<f;j++){
        if(j&&start<150)break;
        const age=f-start-150*j;
        if(age>221)continue;
        ray(ink,d[i+4],1000+i+4000*j,d[i+1]/200-16,d[i+2]/200,d[i+3]/10000-Math.PI,1.5,age);
      }
    }
    // The Aya run continues beyond the practice clip. Fit the curved
    // radius profile with rear_rings.py, repeat on the same beat.
    for(let j=0;350.34+350*j<f;j++){
      const start=350.34+350*j,age=f-start;
      if(age>175)continue;
      const b=emitter(start/30),ramp=Math.min(age,68.58);
      const speed=.8583+.0166487*ramp;
      const r=10+.8583*age+.00832435*ramp*(2*age-ramp);
      const angle=j?Math.atan2(185-b.y,96-b.x):.4114*tau/360;
      for(let i=0;i<64;i++){
        const a=tau*i/64+angle,x=Math.cos(a),y=Math.sin(a);
        dot(ink,67,30000+j*100+i,b.x+r*x,b.y+r*y,speed*x,speed*y,clip(age/5));
      }
    }
  }
  return {no,emitter,visit,sight:()=>({x:96,y:132})};
}
