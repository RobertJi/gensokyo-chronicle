import {type Ink,ease} from '../th12/field.ts';
import {sealRing,curves,stems} from './fans.ts';

export function concert(no:number,data:Uint16Array){
  const k=no-67;
  const gap=[90,100,79.4,60][k],period=2*gap+100;
  const first=[4.6,3.8,5.4,4.3][k];
  const beams=[[1.39,17.08],[8.94,7.94],[3.71,1.89],[9.39,2.59]][k];
  const turns=[[1.68,5.21],[7.68,3.94],[9.12,2.04],[1.65,-1.19]][k];
  const dancers=[0,1].map(side=>{
    const d=data.subarray(14*side);
    const flight={rise:d[2]/500,d0:d[3]/500,bend:d[4]/500-5,leg:d[5]/500,d1:d[6]/500,
      speed:d[7]/5000,tilt:d[10]/500-45,end:d[11]/500-45};
    const count=side?[13,19,29,29][k]:[9,12,19,19][k];
    const start=d[0]/250,dt=d[1]/1000,angle=d[8]/500-30,step=d[9]/500-5;
    function place(f:number){
      const cycle=Math.floor(f/period),t=f-cycle*period;
      const m=ease((t-gap+37)/30)*(1-ease((t-period+39)/32));
      const x0=side?128.25:64.25;
      return {x:x0+m*(d[12]/100-x0)*(cycle%2?-1:1),y:64.25+m*(d[13]/100-64.25)};
    }
    return {place,flight,count,start,dt,angle,step};
  });
  function visit(t:number,ink:Ink){
    const f=30*t;
    for(let r=Math.max(0,Math.floor(f/period)-2);r*period<=f;r++){
      const age=f-r*period;
      for(let j=0;j<2;j++){
        const n=r*2+j,h=age-first-gap*j,phase=13.7*r;
        stems(ink,1000000+n*100,dancers[1].place(first+j*gap+r*period),h-[1.7,-2.1,2.5,1.7][k],[18,24,36,36][k],beams[j]+phase,16,[78,80,88,88][k],94);
        const curve=k===0?[.109,.000105]:j?[.085,.00019]:[.09,.000135];
        curves(ink,2000000+n*100000,dancers[0].place(first+j*gap+r*period),h+(k===0?3.5:k===1?1:-1),k===0?18:37,turns[j]+phase,j?-1:1,k===0?2.5:2.97,curve);
      }
      dancers.forEach(({place,flight,count,start,dt,angle,step},side)=>{
        for(let i=0;i<10+side;i++){
          const s=start+dt*i,a=angle+step*i+19*r;
          sealRing(ink,1+r*10000+side*5000+i*100,place(s+period*r),age-s,count,a,1,side===0,flight);
        }
      });
    }
  }
  return {no,visit,sight:()=>null,emitter:(t:number)=>dancers[1].place(t*30),
    second:(t:number)=>({...dancers[0].place(t*30),alpha:1,owner:'satono' as const})};
}
