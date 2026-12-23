import {type Ink,clip,dot,rad,ray,spline,tau} from '../th12/field.ts';

export function maple(no:number,d:Uint16Array){
  const rank=no-99,lanes=[24,32,40,54].slice(0,[1,3,4,4][rank]);
  const x=Array.from({length:d.length/2},(_,i)=>d[i*2]/100);
  const y=x.map((_,i)=>d[i*2+1]/100+16);
  const middle=no===100?96.4:97.5;
  // The pennants return on the opposite side every 160 ticks. A five
  // tick drift per crossing becomes a full excursion by the last phase.
  const period=160;
  function center(f:number){
    const cycle=f<195?0:Math.floor((f-195)/period)+1;
    const j=(f-period*cycle)/7.5;
    if(j>=24||j<8)return {x:middle,y:64};
    const u=clip((j-8)/2)*clip((24-j)/1.5);
    return {x:middle+(spline(x,j)-middle)*(cycle%2?-u:u),y:64+(spline(y,j)-64)*u};
  }
  function visit(t:number,ink:Ink){
    const f=30*t;
    const ends=[[177,666,1159],[108,888,1756],[206,711,1257],[202,705,1237]][rank];
    const stage=ends.filter(h=>f>=h).length;
    const fade=stage===3||rank===1&&!stage?1:clip((ends[stage]-f)/6);
    const paint:Ink=(id,x,y,u,v,a,k)=>ink(id,x,y,u,v,a*fade,k);
    const start=stage?ends[stage-1]:0,since=rank===1&&stage===1?0:start;
    for(let j=Math.max(0,Math.ceil((f-100)/7.5));j*7.5<=f;j++){
      const at=j*7.5,age=f-at;
      if(at<since)continue;
      const pos=center(at),cx=j<x.length?x[j]:pos.x,cy=j<x.length?y[j]:pos.y;
      for(let i=0;i<lanes.length;i++){
        const r=lanes[i];
        for(let k=0;k<2;k++){
          dot(paint,42,1+j*10+2*i+k,cx+(k?1:-1)*r,cy+21-r+3*(age<2.8?0:age>5.87?age-4.335:(age-2.8)**2/6.14),0,1,clip(age/3.25));
        }
      }
    }
    if(!stage)return;
    const gap=[26,22,18,15][rank];
    for(let b=0;start+b*gap<=f;b++){
      const at=start+b*gap,c=center(at),dir=Math.atan2(198-c.y,96+44*Math.cos(.017*at)-c.x);
      const width=[1,1,2,4][rank];
      for(let i=-width;i<=width;i++)ray(paint,43,2000+stage*2000+20*b+i,c.x,c.y,dir+i*15*rad,rank<2?2:2.5,f-at);
    }
    if(stage<2)return;
    for(let j=0;start+j*10<=f;j++){
      const at=start+j*10,c=center(at),age=f-at;
      for(let i=0;i<lanes.length;i++){
        const r=lanes[i]-12;
        for(let k=0;k<2;k++)dot(paint,44,10000+stage*1000+j*10+2*i+k,c.x+(k?1:-1)*r,c.y-r+age*3.48,0,1,clip(age/4));
      }
    }
    if(stage<3)return;
    const count=[24,50,50,60][rank];
    for(let b=0;start+b*53<=f;b++){
      const at=start+53*b,c=center(at);
      for(let i=0;i<count;i++)ray(paint,43,15000+b*64+i,c.x,c.y,tau*i/count+.14*b,2,f-at);
    }
  }
  return {no,visit,sight:()=>null,emitter:(t:number)=>center(t*30)};
}
