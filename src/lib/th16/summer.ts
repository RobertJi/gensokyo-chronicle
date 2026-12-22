import {type Ink,dot,clip,rad} from '../th12/field.ts';

export function summer(no:number,d:Uint16Array){
  const period=[200,193,199,193][no-75];
  const fires=[];
  for(let i=0;i<d.length;i+=5){
    const s=d[i]/100,x=d[i+1]/100,y=d[i+2]/100,r=d[i+4];
    for(const b of no>=77?[-15,15]:[0]){
      const theta=(d[i+3]/100-180+b)*rad;
      fires.push({s,x,y,r,u:Math.cos(theta),v:Math.sin(theta)});
    }
  }
  function emitter(t:number){
    const phase=30*t/period,part=phase%1;
    const offset=clip((part-.33)*2)*(1-clip((part-.85)*6.7))*(Math.floor(phase)%2?-1:1);
    return {x:96+[0,-31,-5,24][no-75]*offset,y:64+[0,5,-3,-9][no-75]*offset};
  }
  return {no,sight:()=>null,emitter,
    visit(t:number,ink:Ink){
      for(let wave=0;wave*period<t*30+30;wave++){
        const age=t*30-wave*period;
        for(let i=0;i<fires.length;i++){
          const {s,x,y,u,v,r}=fires[i];
          const h=age-s;
          if(h<=-r||h>360)continue;
          const dist=h>=r?h:(h+r)*(h+r)/(4*r);
          const sign=wave%2?-1:1;
          dot(ink,31,wave*1000+1+i,96+sign*(x-96+dist*u),y+dist*v,sign*u,v,clip((h+r)/8));
        }
      }
    }};
}
