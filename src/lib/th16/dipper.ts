import {type Ink,dot,clip,tau} from '../th12/field.ts';

const sources=[[16,35],[46,25],[81,25],[111,35],[126,60],[161,60],[176,35]];
export function dipper(no:number,d:Uint16Array){
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=0;j*150<f;j++){
      const h=f-j*150;
      const slope=d[j%4]/10000-1;
      const strength=clip(h/6)*clip((106-h)/6)*(.16+.84*clip((h-28)/10)*clip((103-h)/10));
      if(strength>0){
        for(let k=0;k<7;k++){
          const [x,y]=sources[k];
          ink(145,x+.12,y+.12,slope*208,208,strength,1+j*7+k);
        }
      }
    }
    for(let j=Math.max(0,Math.floor(f/50)-6);j*50<f;j++){
      const r=f-50*j-3.4;
      if(r<=0||r>=292)continue;
      for(let k=0;k<7;k++){
        const [x,y]=sources[k],a=d[4+7*(j%12)+k]/100000-.2;
        for(let i=0;i<32;i++){
          const b=a+tau*i/32,u=Math.cos(b),v=Math.sin(b);
          dot(ink,59,2000+300*j+k*32+i,x+.12+r*u,y+.12+r*v,u,v,clip(r/7));
        }
      }
    }
  }
  return {no,visit,emitter:()=>({x:96,y:112}),sight:()=>({x:96,y:192})};
}
