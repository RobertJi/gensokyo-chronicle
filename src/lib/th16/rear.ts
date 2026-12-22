import {type Ink,clip,dot,ray,spline,tau} from '../th12/field.ts';
export function rear(no:number,d:Uint16Array){
  function emitter(t:number){
    const f=t*30;
    return {x:spline([96,94,77,66,61,57,55,50,46,45,45,51,69,93,115,132,126,109,88,70,60,56,65,92],f/35),y:64};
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
    // The practice clip ends early. The later star attack is timed
    // separately according to the route description.
    for(let j=0;345+180*j<f;j++){
      const b=emitter((345+180*j)/30);
      for(let i=0;i<64;i++)ray(ink,28,30000+j*100+i,b.x,b.y,tau*i/64+Math.atan2(185-b.y,96-b.x),1.6,f-345-180*j);
    }
  }
  return {no,emitter,visit,sight:()=>({x:96,y:132})};
}
