import {type Ink,clip,dot,rad,spline,tau,ray} from '../th12/field.ts';
export function theatre(no:number,d:Uint16Array){
  const unpack=(i:number)=>Array.from(d.subarray(i,i+55),x=>x/200-150);
  const xs=unpack(0),ys=unpack(55);
  const angles=Array.from({length:500},(_,j)=>{
    const a=-j*137.507764*rad;
    return {u:Math.cos(a),v:Math.sin(a)};
  });
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let k=0;k*560<f;k++){
      const sign=k%2?-1:1,h=f-k*560;
      for(let i=Math.max(0,Math.floor(h)-275);i<500&&i+5<h;i++){
        const age=h-5-i;
        if(age>270)continue;
        const q=age/5,{u,v}=angles[i];
        const x=spline(xs,q),y=spline(ys,q);
        const dx=spline(xs,q+.02)-spline(xs,q-.02),dy=spline(ys,q+.02)-spline(ys,q-.02);
        const taper=(.2-.15*clip((age-214)/40))/Math.max(.001,Math.hypot(dx,dy));
        dot(ink,57,1+1000*k+i,96.1+sign*(u*x-v*y),100.1+v*x+u*y,
          sign*(u*dx-v*dy)*taper,(v*dx+u*dy)*taper,clip(age/6)*clip((270-age)/11));
      }
      for(let i=0;i<100;i++){
        const age=h-114.8-5*i;
        if(age<=0||age>65)continue;
        for(let l=0;l<5;l++)ray(ink,30,5000+1000*k+5*i+l,96.1,112.1,sign*d[110+i]*rad/100+l*tau/5,2.5,age);
      }
    }
  }
  function sight(t:number){
    const q=30*t-78,theta=rad*(-90+(q<=560?q:1120-q));
    return {x:96+68*Math.cos(theta),y:112+68*Math.sin(theta)};
  }
  return {no,visit,sight,emitter:()=>({x:96,y:112})};
}
