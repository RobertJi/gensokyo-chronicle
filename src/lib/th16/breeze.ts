import {type Ink,clip,dot,ease,rad,random,ray,tau} from '../th12/field.ts';

export function breeze(no:number,d:Uint16Array){
  const rank=no-91,period=[110,110,115,120][rank],rows=[40,40,50,60][rank];
  const x=[96.25,128,159.8,96.25,32.7,64.55],y=[64.75,48.9,64.75,80.6,64.75,48.9];
  function center(f:number){
    const j=Math.floor(f/period)%6,k=(j+1)%6,a=ease((f%period-period+28)/25);
    return {x:x[j]+a*(x[k]-x[j]),y:y[j]+a*(y[k]-y[j])};
  }
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=Math.max(0,Math.floor(f/period)-2);j*period<=f+2.5;j++){
      const h=f-j*period,spin=j%2?-1:1;
      const ends=rank<2?[3,6,9]:[4,7,11];
      const stage=ends.filter(end=>j>=end).length;
      const fade=stage===3?1:clip((period*ends[stage]-f)/6);
      if(!fade)continue;
      const key=1+j*3000,base=j<2?(d[j]/1000-30)*rad:random(key)*tau;
      const cx=x[j%6],cy=y[j%6];
      for(let k=0;k<rows;k++){
        const age=h+2.5-k*.5;
        if(age<=0)continue;
        const q=Math.max(0,h-[61.73,62,60.4,61.63][rank]-1.5*k);
        const ramp=[32.32,32.88,31.78,31.4][rank],a=Math.min(ramp,q);
        const r=k*1.936+h*.099+2.89*a*(q-a*.5)/ramp;
        if(r>270)continue;
        const angle=base+spin*(k*(tau/21-.37*rad)-.45*rad*ease(q/ramp));
        for(let i=0;i<7;i++){
          const phi=angle+i*tau/7,dx=Math.cos(phi),dy=Math.sin(phi);
          dot(ink,38,key+k*7+i,cx+r*dx,cy+r*dy,dx,dy,fade*clip(age/4));
        }
      }
      if(!stage)continue;
      const paint:Ink=(id,x,y,u,v,a,k)=>ink(id,x,y,u,v,a*fade,k);
      const count=[50,110,139,182][rank];
      for(let i=0;i<count;i++){
        const k=key+501+i,offset=period*i/count;
        const p=center(j*period+offset);
        ray(paint,36,k,p.x,p.y,random(k)*tau,[1,1,1.25,1.5][rank]+random(k+98)*[1,1,1.5,1.3][rank],h-offset);
      }
      if(stage<2)continue;
      const gap=[64,42,29,21][rank];
      for(let b=0;b*gap<period;b++){
        const age=h-b*gap,p=center(j*period+b*gap);
        const aim=Math.atan2(192-p.y,96+42*Math.sin(1.24*j+.32*b)-p.x);
        if(age<=0)continue;
        // The eight jade paths wind for about 45 ticks, then follow the tangent.
        const w=(b%2?-1:1)*spin*.011,span=Math.min(46,age);
        const speed=1.2+.49*random(key+b*3);
        for(let i=0;i<8;i++){
          const angle=aim+i*tau/8,turn=angle+w*span;
          const u=Math.cos(turn),v=Math.sin(turn);
          const x=p.x+speed*((Math.sin(turn)-Math.sin(angle))/w+(age-span)*u);
          const y=p.y+speed*((Math.cos(angle)-Math.cos(turn))/w+(age-span)*v);
          dot(paint,17,key+800+b*8+i,x,y,u,v,clip(age/6));
        }
      }
      if(stage<3)continue;
      for(let b=0;b<2;b++){
        const offset=b*period/2,p=center(j*period+offset);
        for(let i=0;i<16;i++)ray(paint,37,key+1000+16*b+i,p.x,p.y,.13*b+i*tau/16,2.95,h-offset);
        if(rank&&(!b||rank===3)){
          for(let i=0;i<64;i++)ray(paint,36,key+1200+b*64+i,p.x,p.y,(i+.5)*tau/64,2.96,h-offset-14);
        }
      }
    }
  }
  return {no,visit,sight:()=>null,emitter:(t:number)=>center(t*30)};
}
