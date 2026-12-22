import {type Ink,clip,dot,ray,spline,rad} from '../th12/field.ts';

export function twins(no:number){
  const main=no===107?56:136;
  return {emitter:()=>({x:main,y:64}),second:()=>({x:192-main,y:64,alpha:1,owner:no===107?'mai':'satono'})};
}

const fall=[-10,-5,2,9,18,30,44,61,81,104,127,150,171,189,203,212,216,216];
function down(ink:Ink,frame:number){
  for(let j=0;j*15<frame;j++){
    const h=frame-15*j,i=j%8,wave=Math.floor(j/8);
    if(h>315)continue;
    for(let s=0;s<=1;s++){
      const x=96+(s?1:-1)*(4+12*i);
      const end=!s?[132,107,93,49,46,43,164,167][i]:260;
      const a=clip((end-h)/6)*clip(h/5);
      if(!a)continue;
      const t=Math.max(0,h-94);
      // The carriers wait on the lower boundary before swinging back up.
      const angle=(s?(-131-3*i+wave%2*6):(-104+i*9))*rad;
      const r=t<42?t*t/84:t-21;
      dot(ink,49,5000+2*j+s,x+r*Math.cos(angle),spline(fall,h/4)+r*Math.sin(angle),1,0,a);
    }
  }
}

function rise(ink:Ink,frame:number){
  for(let wave=0;wave*150<frame;wave++){
    const back=wave%2;
    for(let i=0;i<16;i++){
      const h=frame-wave*150-i*7.2;
      if(h<=0||h>180)continue;
      const sign=back?(i%2?-1:1):1;
      const base=back?104+4.1*i:182-7.05*i;
      const delay=i%2?4:0;
      const t=h-delay;
      const x=base+(back?Math.sin(.047*t)*17:0)+sign*spline([8,-4,-15,-22,-22,-15,-3,8,11,5,-7,-21,-27,-24,-15,-4,8,17,23,26],t/10);
      const y=spline([234,218,207,194,185,180,179,180,178,170,156,136,108,78,50,25,6,-14,-36],t/10);
      const end=back?(i%3?98:176):i===0?178:i<5?56:35+i%3*7;
      dot(ink,49,8000+wave*20+i,x,y,1,0,clip((end-h)/7)*clip(h/6));
    }
  }
}

export function cheers(no:number,d:Uint16Array){
  const period=no===107?240:300;
  function visit(t:number,ink:Ink){
    const f=t*30;
    if(no===107)down(ink,f);else rise(ink,f);
    for(let j=Math.max(0,Math.floor(f/period)-2);j*period<f;j++){
      for(let i=0;i<d.length;i+=5){
        const h=f-j*period-d[i];
        if(h<=0||h>230)continue;
        ray(ink,d[i+4],1+j*1200+i,d[i+1]/200-31,d[i+2]/200-31,d[i+3]/10000-Math.PI,1.5,h);
      }
    }
  }
  return {no,visit,...twins(no),sight:(t:number)=>({x:55+Math.sin(.95*t)*27,y:139})};
}
