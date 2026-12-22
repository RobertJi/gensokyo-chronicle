import type { Ink } from './motion.ts';
import { clip,dot } from './four.ts';

// Each knot spans six source frames. Shared velocities at both ends of
// an interval keep the direction well-defined when seeking or stepping.
function cubic(a:number,b:number,c:number,d:number,t:number){
  const u=(c-a)*.5,v=u+(b-c)*2+(d-b)*.5,w=c-b-u-v;
  return [(b+t*(u+t*(w+t*v)))/128-128,(u+t*(2*w+t*3*v))/768];
}
function sample(data:Uint16Array,i:number,count:number,time:number){
  const j=Math.floor(time/6),s=time/6-j;
  const axis=(k:number)=>{
    const p=i+3+2*j+k,b=data[p],c=data[p+2];
    return cubic(j?data[p-2]:2*b-c,b,c,j+2<count?data[p+4]:2*c-b,s);
  };
  const [x,u]=axis(0),[y,v]=axis(1);
  return [x,y,u,v];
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
        const [x,y,u,v]=sample(data,i,count,time);
        dot(ink,id,key,x,y,u,v,clip(time/8)*clip((life-time)/8));
      }
      i+=3+count*2;
      key++;
    }
  }
}

// One continuous field. Index only the tracks alive in each second so
// seeking into the last wave costs as little as playing the first.
export function barrierField(data:Uint16Array,follow=false){
  const bins:{offset:number,key:number,angle:number}[][]=[];
  for(let i=0,key=1;i<data.length;key++){
    const start=data[i]-90,count=data[i+2],last=i+3+count*2;
    if(count<2 || last>data.length)throw Error('结界轨迹不完整');
    // Keep the facing through a hold. Derivatives of a stopped scale can
    // change sign with even a tiny shift in its measured centre.
    const dx=data[last-2]-data[i+3],dy=data[last-1]-data[i+4];
    const angle=Math.hypot(dx,dy)>640?Math.atan2(dy,dx):
      Math.atan2(240*128-data[i+4],224*128-data[i+3]);
    const track={offset:i,key,angle};
    for(let j=Math.max(0,Math.floor(start/30));j<=Math.floor((start+6*(count-1))/30);j++){
      (bins[j]??=[]).push(track);
    }
    i=last;
  }
  return (f:number,ink:Ink)=>{
    for(const {offset:i,key,angle} of bins[Math.floor(f/30)]??[]){
      const time=f+90-data[i],id=data[i+1],count=data[i+2],life=6*(count-1);
      if(time<=0||time>=life)continue;
      const [x,y,u,v]=sample(data,i,count,time);
      const a=follow?(Math.hypot(u,v)>.24?Math.atan2(v,u):angle):
        id<50?angle:angle+Math.min(f,3585)*.046;
      dot(ink,id,key,x,y,Math.cos(a),Math.sin(a),clip(time/8)*clip((life-time)/8));
    }
  };
}
