import {type Ink,rad,clip,dot,spline} from '../th12/field.ts';

// Each colour has its own offset from the centre and angular increment.
const fans=[
  [180,-10,11,1,39,9],
  [0,25,9,1.5,28.4,10],
  [-90,-20,10.4,2,0,11],
  [-90,30,7,2.5,10,12],
];
export function spring(no:number,d:Uint16Array){
  const x:number[]=[],y:number[]=[];
  for(let i=0;i<d.length;i+=2){x.push(d[i]/32);y.push(d[i+1]/32)}
  const interval=no===21?4.523:6,delay=no===21?2.65:3.64;
  const points=x.length;
  for(let i=points-2;i>=0;i--){x.push(x[i]);y.push(y[i])}
  function emitter(t:number){
    const j=Math.max(0,(30*t-delay)/interval)%(x.length-1);
    return {x:spline(x,j),y:spline(y,j)};
  }
  function visit(t:number,ink:Ink){
    const f=30*t-delay;
    for(let i=Math.max(0,Math.floor((f-285)/interval));i*interval<f;i++){
      const h=f-i*interval,j=i%(x.length-1);
      for(let k=0;k<(no===21?3:4);k++){
        const [first,step,angle,v,r,id]=fans[k],count=k===3?12:8;
        const dist=r+h*v;
        if(dist>290)continue;
        for(let m=0;m<count;m++){
          const a=rad*(first+i*step+angle*(m-(count-1)/2));
          const u=Math.cos(a),w=Math.sin(a);
          dot(ink,id,1+i*64+12*k+m,x[j]+dist*u,y[j]+dist*w,v*u,v*w,clip(h/5));
        }
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}
