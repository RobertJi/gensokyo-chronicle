import {type Ink,rad,clip,ease,spline,tau,dot} from '../th12/field.ts';

export function breath(no:number,d:Uint16Array){
  const k=no-31,period=435,delay=[35.9,35.5,35.8,36][k];
  const bx=k===2?1:-1;
  const px:number[]=[],py:number[]=[];
  for(let j=1;j<=d[0];j+=2){px.push(d[j]);py.push(d[j+1])}
  function stage(t:number){
    const f=t*30,r=Math.floor(f/period),s=f-period*r;
    const sign=r%2?-bx:bx;
    const vanish=!r?[310,98,310,154][k]:310;
    return {r,s,sign,vanish};
  }
  function emitter(t:number){
    const {s,sign}=stage(t);
    const width=ease(s/22)*ease((period-s)/75);
    return {x:96+48*width*sign,y:72};
  }
  function second(t:number){
    const {s,vanish}=stage(t);
    const alpha=clip(s/6)*clip((delay+vanish+4-s)/7);
    return {x:192-emitter(t).x,y:72,alpha};
  }
  function sight(t:number){
    const {s,r}=stage(t);
    const u=(s-delay-65)/20;
    const x=spline(px,u),east=r%2?192-x:x;
    return {x:96+(east-96)*ease((period-s)/68)*ease(s/26),y:spline(py,u)};
  }
  const count=[0,5,3.5,2.5][k];
  const big=[0,.9,2.38,2.9][k];
  function visit(t:number,ink:Ink){
    for(let r=Math.max(0,Math.floor(t*30/period)-1);r*period<t*30;r++){
      const now=t*30-period*r-delay;
      if(now<0)continue;
      const {sign,vanish}=stage((r*period+2)/30);
      for(const side of [-1,1]){
        const x=96.25+48*side,y=80.25,clone=side!==sign;
        const stop=clone?vanish:310;
        const cancel=stop<310?clip((stop+5-now)/6):1;
        const base=10000*r+2000*(side+1)+1;
        if(cancel>0){
          for(let i=Math.max(0,Math.floor((now-191)*2));i<600&&i*.5<Math.min(stop,now);i++){
            const h=now-i*.5;
            const a=rad*(90+side*(14*Math.floor(i/5)+2*(i%5)));
            const u=Math.cos(a),v=Math.sin(a);
            dot(ink,16,base+i,x+1.1*h*u,y+1.1*h*v,u,v,cancel*clip(h/6));
          }
          if(k){
            for(let i=0;i*count<Math.min(300,now-10);i++){
              const born=10+i*count+(k===2?.72+.03*i:k===1?-.1:0),age=now-born;
              const a=rad*(90-side*20*i),u=Math.cos(a),v=Math.sin(a);
              const h=Math.min(55,age),dist=1.5*h-.03*Math.max(0,h-30)**2;
              const p=sight((r*period+delay+born+55)/30);
              const recorded=d[1+d[0]+60*(side+1)+i];
              const aim=!r&&recorded?(recorded-1)/8192:Math.atan2(p.y-y-63.75*v,p.x-x-63.75*u);
              const m=Math.max(0,age-(k===1?55.1:54.5));
              const travel=big*(m<3?m*m/6:m-1.5);
              dot(ink,17,base+800+i,x+dist*u+travel*Math.cos(aim),y+dist*v+travel*Math.sin(aim),u,v,cancel*clip(age/5));
            }
          }
        }
        if(clone&&stop===310&&now>stop){
          const n=k<2?32:64,h=now-stop;
          for(let i=0;i<n;i++){
            const a=tau*i/n,u=Math.cos(a),v=Math.sin(a);
            dot(ink,14,base+1200+i,x+2.5*h*u,y+2.5*h*v,u,v,clip(h/5));
          }
        }
      }
    }
  }
  return {no,emitter,visit,sight,second};
}
