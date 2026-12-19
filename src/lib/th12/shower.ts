import {type Ink,beam,clip,dot,ease,rad,spline,tau} from './field.ts';
import {braids} from '../th08/braids.ts';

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
  return {x:96+spline([0,4,-1,6,0,3,-1,4],f/125),y:64};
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
  braids(data,f,390,ink);
  for(let w=0;w<7;w++){
    const t=f-w*130;
    if(t< -2||t>100)continue;
    const {x,y}=showerAt(n,w*130);
    // The blue front breaks up from the outside inward.
    for(let j=0;j<23;j++){
      const age=t-5-j*2.86;
      if(age<0||age>52)continue;
      const r=2+age*3.26;
      const fade=clip((152-t*1.38-r)/18)*clip(age/5);
      const offset=(r*.586+t*.175-39+5*w)*rad;
      for(let i=0;i<20;i++){
        const a=offset+i*tau/20;
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,0,51001+w*500+j*20+i,x+r*u,y+r*v,u*3.26,v*3.26,fade);
      }
    }
  }
}
