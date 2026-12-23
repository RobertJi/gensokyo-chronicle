import {type Ink,beam,clip,dot,ease,rad,random,spline,tau} from './field.ts';

// Time of peak brightness, origin and bearing of the first spoke.
const flashes=[
  [73,98,69,-3.06],[147,106,77,-2.12],[217,95,80,-2.92],
  [290,107,77,-.4],[360,112,71,.51],[423,109,77,-4.23],
  [490,112,63,.03],[554,118,58,2],[610,118,59,-1.05],
  [663,112,60,-2.06],[717,106,61,1],[770,96,67,2],[823,104,73,-1]
];
export function flash(f:number){
  let j=0;
  while(j<flashes.length-1&&f>flashes[j][0]+18)j++;
  const [time,x,y,angle]=flashes[j];
  const prev=flashes[Math.max(0,j-1)];
  const a=ease((f-prev[0]-17)/19);
  const age=f-time;
  const spin=age< -15?(1-ease((age+55)/40))*1.14*(j%2?1:-1):0;
  return {j,x:prev[1]+(x-prev[1])*a,y:prev[2]+(y-prev[2])*a,
    age,offset:angle*rad+spin,count:32+j*2};
}
export function showerAt(n:number,f:number){
  if(n===103)return flash(f);
  if(n===102)return {x:96,y:64};
  return {x:96+spline([0,4,-1,6,0,3,-1,4],f/123),y:64};
}

function gust(f:number,ink:Ink,data:Uint16Array){
  for(let w=0;w<2;w++){
    for(let i=0;i<data.length;i+=6){
      const age=f-w*495-data[i];
      if(age< -10)break;
      if(age>64)continue;
      const slope=data[i+4]/1024,g=data[i+5]/65535,u=data[i+3]/512;
      const cap=(6.34-u)/(2*g),t=Math.min(cap,age);
      const dx=t*(u+g*t)+6.34*(age-t),v=u+2*g*t;
      dot(ink,0,51001+w*10000+i,data[i+1]/16+dx,data[i+2]/16+dx*slope,v,v*slope,clip((age+8)/5));
    }
  }
}

export function shower(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n===102)return gust(f,ink,data);
  if(n===103){
    const {x,y,j,count,age,offset}=flash(f);
    const start=j?flashes[j-1][0]+18:-6;
    const alpha=(.21+.79*ease((age+17)/7))*ease((18-age)/7)*ease((f-start)/7);
    for(let i=0;i<count;i++){
      beam(ink,146,50001+j*80+i,x,y,offset+tau*i/count,254,alpha);
    }
    return;
  }
  // 大粒の涙雨: twenty arms of light burst from her parasol, each row four
  // degrees behind the last. A front closes in from outside and every orb
  // it meets becomes a heavy drop that keeps the bearing and slows down.
  for(let w=0;w*123<f+4;w++){
    const t=f-w*123+3;
    if(t>330)continue;
    const {x,y}=showerAt(n,w*123);
    for(let j=0;j<39+Math.min(10,2*w);j++){
      const age=t-j*2.1;
      if(age<=0)break;
      const radius=(s:number)=>27+2.55*s;
      // The front stands at 104 when the first row arrives and closes at .62.
      const turn=Math.max(5,(104-.62*(j*2.1-30)-27)/3.17);
      const orb=clip((turn-age)/6+.5),s=age-turn+3;
      for(let i=0;i<20;i++){
        const key=51001+w*2400+j*40+i,a=(18*i-5.1*j+13*w)*rad;
        const u=Math.cos(a),v=Math.sin(a);
        if(orb>0){
          const r=radius(age);
          dot(ink,0,key,x+r*u,y+r*v,u*2.55,v*2.55,orb*clip(age/6));
        }
        if(s<=0)continue;
        const speed=1.12+.36*random(key),g=.0032;
        const r=radius(turn-3)+(2.55-speed)*7*(1-Math.exp(-s/7))+speed*s;
        dot(ink,11,key+20,x+r*u,y+r*v+g*s*s,u*speed,v*speed+2*g*s,clip(s/6));
      }
    }
  }
}
