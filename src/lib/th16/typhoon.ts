import type {Ink} from '../th12/field.ts';
import {sealRing} from './fans.ts';

export function typhoon(no:number,data:Uint16Array){
  const rings=[false,true].map((green,i)=>{
    const d=data.subarray(i*12);
    const flight={rise:d[2]/500,d0:d[3]/500,bend:d[4]/500-5,leg:d[5]/500,d1:d[6]/500,
      speed:d[7]/5000,tilt:d[10]/500-45,end:d[11]/1000-45};
    const origin={x:green?120.15:72.15,y:80.15};
    return {flight,green,origin,start:d[0]/1000,dt:d[1]/1000,angle:d[8]/500-30,step:d[9]/500-5};
  });
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=Math.max(0,Math.floor(f/125)-2);125*j<f;j++){
      const sign=j%2?-1:1;
      for(const {green,origin,angle,step,flight,start,dt} of rings){
        for(let i=0;i<8;i++){
          sealRing(ink,1+j*1000+(green?500:0)+i*30,origin,f-125*j-start-dt*i,24,
            sign*(angle+step*i),sign,green,flight);
        }
      }
    }
  }
  return {no,visit,emitter:()=>rings[1].origin,second:()=>({...rings[0].origin,owner:'satono',alpha:1}),sight:()=>null};
}
