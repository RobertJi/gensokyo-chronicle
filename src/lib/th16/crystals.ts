import {type Ink,rad,clip,random,tau,ray,dot} from '../th12/field.ts';

export function crystals(no:number,d:Uint16Array){
  const rank=no-95,gap=[5,5,4.5,4][rank],speed=[2.97,2.97,3.46,3.96][rank];
  const ends=[[221,562,906],[233,636,1165],[373,711,1042],[342,672,1086]][rank];
  // Radius grows during the opening third of the first orbit.
  function center(f:number){
    const r=Math.min(47.6,9.5+f*.316),a=(121+f)*rad;
    return {x:96.25+r*Math.cos(a),y:64.75+r*Math.sin(a)};
  }
  const petals=no===95?5:11;
  function visit(t:number,ink:Ink){
    const f=30*t;
    const phase=ends.filter(e=>e<=f).length;
    const since=phase?ends[phase-1]:0;
    const fade=phase<3?clip((ends[phase]-f)/6):1;
    const paint:Ink=(id,x,y,u,v,a,k)=>ink(id,x,y,u,v,a*fade,k);
    const key=1+phase*10000;
    for(let j=Math.max(0,Math.floor((f-since-120)/gap));j*gap<=f-since+4;j++){
      const k=4*j,measured=!phase&&k<d.length;
      const start=since+j*gap,pos=center(start);
      const h=f-(measured?d[k+2]/100-8:start);
      if(h<0)continue;
      const a=measured?d[k+3]/500*rad:random(key+j)*tau;
      const x=measured?d[k]/100:pos.x,y=measured?d[k+1]/100:pos.y;
      const ramp=[31,30.75,30.45,30.45][rank],dt=Math.min(ramp,h),r=24+speed*dt*(h-dt/2)/ramp;
      for(let i=0;i<petals;i++){
        const u=Math.cos(a+i*tau/petals),v=Math.sin(a+i*tau/petals);
        dot(paint,39,key+12*j+i,x+r*u,y+r*v,u,v,clip(h/4));
      }
    }
    if(!phase)return;
    const rows=[4,4,5,6][rank],step=[7,3.5,3,2.5][rank];
    for(let b=0;b*step<=f-since;b++){
      const at=since+b*step,p=center(at);
      const a=(b%2?1:-1)*Math.ceil(b/2)*3*rad;
      for(let i=0;i<rows;i++)ray(paint,40,key+2000+b*8+i,p.x,p.y,a+tau*i/rows,[1.98,2.96,3.16,3.4][rank],f-at);
    }
    if(phase<2)return;
    const spacing=[57,45,39,30][rank];
    for(let b=0;b*spacing<=f-since;b++){
      const at=since+b*spacing,p=center(at),h=f-at,wait=[42,42,38,32][rank];
      const u=Math.min(h,wait),r=1.9*u*(1-.5*u/wait);
      const q=Math.max(0,h-wait),v=[2,2,2.42,3.31][rank]*Math.min(q/4,1);
      for(let i=0;i<6;i++){
        const a=i*tau/6+.723*b;
        const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
        const aim=Math.atan2(198-y,96+47*Math.sin((at+wait)*.016)-x);
        const l=v*(q-.5*Math.min(4,q));
        dot(paint,34,key+4000+b*6+i,x+l*Math.cos(aim),y+l*Math.sin(aim),Math.cos(aim),Math.sin(aim),clip(h/6));
      }
    }
    if(phase<3)return;
    const interval=[80,71,63,56][rank];
    for(let b=0;b*interval<=f-since;b++){
      const at=since+b*interval,p=center(at),count=[24,32,40,48][rank];
      for(let i=0;i<count;i++)ray(paint,41,key+5000+b*64+i,p.x,p.y,.146*b+i*tau/count,3.15,f-at);
    }
  }
  return {no,visit,sight:()=>null,emitter:(t:number)=>center(t*30)};
}
