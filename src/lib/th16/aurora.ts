import {type Ink,clip,dot,rad,ray,spline,tau} from '../th12/field.ts';

export function aurora(no:number,d:Uint16Array){
  const rank=no-103,count=[32,64,70,80][rank],v=[2.47,2.47,2.78,3.07][rank];
  function orbit(h:number){
    if(h<30)return spline([97.6,97.6,97,94.6,87.7,79.7,69.5,60.2],(h+40)/10);
    return 97.6-63.3*Math.cos((h-119.35)*Math.PI/300);
  }
  function height(h:number){
    if(h<30)return spline([64.85,64.85,65,66.4,67.9,69.1,69.8,70],(h+40)/10);
    return 64.85-6.35*Math.sin((h-119.35)*Math.PI/300);
  }
  function emitter(t:number){return {x:orbit(t*30-32),y:height(t*30-32)}}
  function visit(t:number,ink:Ink){
    const f=t*30,boss=emitter(t);
    const ends=[[440,810,1176],[425,804,1199],[438,809,1223],[428,806,1185]][rank];
    const stage=ends.filter(h=>f>=h).length;
    const start=stage===0?0:ends[stage-1];
    const fade=stage>=3?1:clip((ends[stage]-f)/6);
    const paint:Ink=(id,x,y,u,v,a,k)=>ink(id,x,y,u,v,a*fade,k);
    // Both edges of the corridor move with the source, including the
    // warning interval, when they are still hairlines.
    const h=f%200;
    const strength=clip(h/6)*clip((147-h)/6)*(.16+.84*clip((h-23)/10)*clip((141-h)/10));
    if(strength){
      for(let side=0;side<2;side++){
        const sign=side?1:-1;
        const x=boss.x+sign*31.8;
        for(let k=0;k<2;k++)ink(144,x,boss.y,k*sign*31.48,165,strength,1+side*2+k);
      }
    }
    for(let j=0;36+j*30<f;j++){
      const at=36+j*30,age=f-at;
      if(age>116||at<start)continue;
      const x=orbit(at-36),s=j<6?(d[2*j]/1000-15)*rad:(d[0]/1000-15+j*(rank===2?1.37:rank===3?1.99:-2.51))*rad;
      const r=age*v+(j<6?d[2*j+1]/100-10:-.8);
      for(let k=0;k<count;k++){
        const q=s+k*tau/count,u=Math.cos(q),w=Math.sin(q);
        dot(paint,45,100+j*100+k,x+u*r,height(at-36)+w*r,u,w,clip(age/6));
      }
    }
    for(let layer=1;layer<=stage&&layer<=3;layer++){
      const gap=layer===1?[10,5,4,3.5][rank]:layer===2?[18,10,8,8][rank]:37;
      const ways=layer===1?[3,8,8,8][rank]:layer===2?[12,32,32,32][rank]:[5,6,7,9][rank];
      const speed=layer===1?[2.12,2.15,2.34,2.54][rank]:layer===2&&rank===3?1.98:1.49;
      for(let b=Math.max(0,Math.floor((f-start-202)/gap));start+b*gap<f;b++){
        const at=start+b*gap,x=orbit(at-32);
        const angle=layer===1?-b*gap*[.88,.25,.31,.36][rank]*rad+(b%2&&rank?tau/16:0)
          :layer===2?b*gap*(rank?.32:-.33)*rad+b*tau/(rank?32:15):.37*b;
        for(let i=0;i<ways;i++)ray(paint,45+layer,5000+stage*10000+layer*100000+b*40+i,
          x,height(at-32),angle+i*tau/ways,speed,f-at);
      }
    }
  }
  return {no,visit,emitter,sight:(t:number)=>({x:emitter(t).x,y:195})};
}
