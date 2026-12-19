import type { Ink } from './motion.ts';
import { clip,dot } from './four.ts';

// Each knot spans six source frames. Shared velocities at both ends of
// an interval keep the direction well-defined when seeking or stepping.
function cubic(a:number,b:number,c:number,d:number,t:number){
  const u=(c-a)*.5,v=u+(b-c)*2+(d-b)*.5,w=c-b-u-v;
  return [(b+t*(u+t*(w+t*v)))/128-128,(u+t*(2*w+t*3*v))/768];
}
export function braids(data:Uint16Array,f:number,period:number,ink:Ink,base=1){
  for(let rep=0;rep*period<=f+90;rep++){
    const phase=f-rep*period;
    let i=0,key=base+rep*3600;
    while(i<data.length){
      const time=phase+90-data[i],id=data[i+1],count=data[i+2];
      if(time<=0)break;
      const life=6*(count-1);
      if(time<life){
        const j=Math.floor(time/6),s=time/6-j;
        const sample=(k:number)=>{
          const p=i+3+2*j+k,b=data[p],c=data[p+2];
          return cubic(j?data[p-2]:2*b-c,b,c,j+2<count?data[p+4]:2*c-b,s);
        };
        const [x,u]=sample(0),[y,v]=sample(1);
        dot(ink,id,key,x,y,u,v,clip(time/8)*clip((life-time)/8));
      }
      i+=3+count*2;
      key++;
    }
  }
}
