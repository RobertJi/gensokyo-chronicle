import {type Ink,clip,dot} from '../th12/field.ts';

// One identifier, one spline and one continuous life envelope per projectile.
// Extrapolated end tangents avoid stopping just inside the edge of the field.
export function curves(ink:Ink,f:number,data:Uint16Array,base:number,offset=0){
  for(let i=offset;i<data.length;){
    const id=data[i],t=f-data[i+1]+128,life=data[i+2],step=data[i+3],n=data[i+4],p=i+5;
    i=p+n*2;
    if(t<0||t>life)continue;
    const j=Math.min(n-2,Math.floor(t/step)),s=t/step-j;
    const axis=(k:number,d=false)=>{
      const x=data[k],y=data[k+2];
      const a=j?(y-data[k-2])*.5:y-x,b=j<n-2?(data[k+4]-x)*.5:y-x;
      if(d)return (a+s*(2*(3*(y-x)-2*a-b)+s*3*(2*(x-y)+a+b)))/(step*64);
      return (x-8192+s*(a+s*(3*(y-x)-2*a-b+s*(2*(x-y)+a+b))))/64;
    };
    const k=p+j*2;
    dot(ink,id,base+p,axis(k),axis(k+1),axis(k,true),axis(k+1,true),clip(t/7)*clip((life-t)/8));
  }
}
