import {type Ink,clip,dot,ease,rad,random,ray,tau} from '../th12/field.ts';

export function breeze(no:number,d:Uint16Array){
  const rank=no-91,period=[110,110,115,120][rank],rows=[40,40,50,60][rank];
  const x=[96.25,128,159.8,96.25,32.7,64.55],y=[64.75,48.9,64.75,80.6,64.75,48.9];
  function center(f:number){
    const j=Math.floor(f/period)%6,k=(j+1)%6,a=ease((f%period-period+28)/25);
    return {x:x[j]+a*(x[k]-x[j]),y:y[j]+a*(y[k]-y[j])};
  }
  // 每打空一管血清一次场，马上换下一种弹。清场的时刻由录像里消弹的闪光量出，和花瓣的节拍无关。
  const clears=[[306,660,1005],[291,634,1003],[386,742,1178],[408,782,1251]][rank];
  function visit(t:number,ink:Ink){
    const f=t*30;
    const left=(at:number)=>{
      const end=clears.find(c=>c>at);
      return end===undefined?1:clip((end+3-f)/6);
    };
    for(let j=Math.max(0,Math.floor(f/period)-2);j*period<=f+2.5;j++){
      const h=f-j*period,spin=j%2?-1:1,fade=left(j*period);
      if(!fade)continue;
      const key=1+j*1000,base=j<2?(d[j]/1000-30)*rad:random(1+j*3000)*tau;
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
    }
    function volley(start:number,gap:number,life:number,fire:(at:number,i:number,age:number,a:number)=>void){
      for(let i=Math.max(0,Math.floor((f-start-life)/gap));start+i*gap<f;i++){
        const at=start+i*gap,a=left(at);
        if(a)fire(at,i,f-at,a);
      }
    }
    const soft=(a:number):Ink=>(id,x,y,u,v,b,k)=>ink(id,x,y,u,v,a*b,k);
    volley(clears[0]+4,period/[50,110,139,182][rank],245,(at,i,age,a)=>{
      const k=100000+i,p=center(at);
      ray(soft(a),36,k,p.x,p.y,random(k)*tau,[1,1,1.25,1.5][rank]+random(k+98)*[1,1,1.5,1.3][rank],age);
    });
    volley(clears[1]+4,[64,42,26,16][rank],230,(at,b,age,fade)=>{
      const p=center(at);
      const aim=Math.atan2(192-p.y,96+42*Math.sin(1.24*at/period+.32*b)-p.x);
      // The eight jade paths wind for about 45 ticks, then follow the tangent.
      const w=(b%2?-1:1)*.011,span=Math.min(46,age);
      const speed=1.2+.49*random(b*3+7);
      for(let i=0;i<8;i++){
        const angle=aim+i*tau/8,turn=angle+w*span;
        const u=Math.cos(turn),v=Math.sin(turn);
        const x=p.x+speed*((Math.sin(turn)-Math.sin(angle))/w+(age-span)*u);
        const y=p.y+speed*((Math.cos(angle)-Math.cos(turn))/w+(age-span)*v);
        dot(ink,17,200000+b*8+i,x,y,u,v,fade*clip(age/6));
      }
    });
    volley(clears[2]+14,period/2,100,(at,b,age,a)=>{
      const p=center(at);
      for(let i=0;i<16;i++)ray(soft(a),37,300000+16*b+i,p.x,p.y,.13*b+i*tau/16,2.95,age);
    });
    if(rank)volley(clears[2]+14,rank===3?36:period,100,(at,b,age,a)=>{
      const p=center(at);
      for(let i=0;i<64;i++)ray(soft(a),36,400000+b*64+i,p.x,p.y,(i+.5)*tau/64,2.96,age);
    });
  }
  return {no,visit,sight:()=>null,emitter:(t:number)=>center(t*30)};
}
