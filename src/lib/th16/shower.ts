import {type Ink,rad,clip,dot,spline} from '../th12/field.ts';

// Smooth corners within 1.7 ticks of the bounce. The ballistic section
// gains one vertical speed unit over 60 ticks, then coasts.
export function shower(no:number,d:Uint16Array){
  const interval=[29.76,22.55,14.5,9.87][no-9];
  const fall=no===11?.949:no===10?.99:1;
  const count=d.length/4,ways=no===9?12:16;
  const xs:number[]=[],ys:number[]=[],shots:number[]=[];
  for(let i=0;i<100;i++){
    const j=i%((count-1)*2);
    const p=4*Math.min(j,2*count-2-j);
    xs.push(d[p]/32);ys.push(d[p+1]/32);
    shots.push(i<count?d[p+2]/64:shots[i-1]+interval);
  }
  function emitter(t:number){
    const f=Math.max(0,(30*t-shots[0])/interval);
    return {x:spline(xs,f),y:spline(ys,f)};
  }
  function visit(t:number,ink:Ink){
    const f=30*t;
    for(let i=Math.max(0,Math.floor((f-400)/interval));i<shots.length&&f>shots[i];i++){
      const x=xs[i],y=ys[i],age=f-shots[i];
      const v=i<count?d[4*i+3]/4096:[1.5,1.99,2.5,2.6][no-9];
      for(let j=0;j<ways;j++){
        const a=rad*(i*(5-i)/4+(no===9?15*Math.floor(i/2):0)+360*j/ways);
        const c=Math.cos(a),s=Math.sin(a);
        const dx=(c>0?192-x:-x)/c,dy=s<0?-y/s:Infinity;
        const hit=Math.min(dx,dy)/v;
        const l=age-hit;
        const q=l< -1.7?0:l>1.7?l:(l+1.7)**2/6.8;
        const speed=clip((l+1.7)/3.4);
        const vx=(dx<dy?-fall:fall)*c,vy=(dx<dy?fall:-fall)*s;
        const h=fall*q;
        const px=x+c*v*(age-q)+vx*q;
        const py=y+s*v*(age-q)+vy*q+(h<60?h*h/120:h-30);
        dot(ink,5,1+16*i+j,px,py,c*v*(1-speed)+vx*speed,
          s*v*(1-speed)+(vy+fall*clip(h/60))*speed,clip(age/6));
      }
    }
  }
  return {no,emitter,visit,sight:()=>null};
}
