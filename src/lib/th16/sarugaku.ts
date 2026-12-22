import {type Ink,clip,dot,rad,spline} from '../th12/field.ts';

// A tangent into the circle, an arc past the top edge, then an
// oblique exit after the second pass through the bottom of the field.
const x0=[-1.4,14.25,30.36,46.5,62.74,78.2,89.5,96.1,97.4,93,84,70.15,52.45,
  32.4,9.8,-13.3,-35.7,-56.1,-72.9,-86.4,-94.6,-98.6,-97.3,-91.1,-80.6,-66.2,
  -47.8,-26.8,-4.1,19,41.8,64.7,80.9,96.6,112.31,128.06,143.8,159.5,175.3,191,206.8,222.5,238.3,254,269.8,285.5];
const y0=[244.3,227.8,211.5,195.45,178.82,162.2,142.3,120.2,97.2,74.5,53.4,
  35.14,21,11,5.9,6.2,11.7,22.4,37.7,56.3,77.4,100.2,123.2,145.1,164.9,181.7,
  193.9,200.4,201.5,197.8,189.1,176.6,160.2,143.4,126.6,109.9,93.1,76.4,59.6,42.9,26.1,9.4,-7.4,-24.1,-40.9,-57.6];
export function sarugaku(no:number,d:Uint16Array){
  function visit(t:number,ink:Ink){
    const f=t*30;
    for(let j=Math.max(0,Math.floor((f-450)/14));14*j<f+7;j++){
      const h=f-5-14*j;
      if(h>=429)continue;
      const i=1+h/10;
      const x=spline(x0,i)-17.5-2*(j%48),y=spline(y0,i);
      const dx=spline(x0,i+.01)-spline(x0,i-.01),dy=spline(y0,i+.01)-spline(y0,i-.01);
      for(let side=0;side<2;side++){
        const sign=side?1:-1;
        dot(ink,62,1+j*2+side,96.1+x*sign,y,dx*sign,dy,clip((h+7)/6));
      }
    }
    for(let j=0;j<2;j++){
      const h=f-(j?625:350);
      const a=Math.min(180,Math.max(0,d[j*2]/300+h*(d[j*2+1]/30000-1)));
      const alpha=clip((h+45)/23)*clip(((j?193:195)-h)/14);
      if(alpha>0)ink(146,96.1,224,256*Math.cos(a*rad),-256*Math.sin(a*rad),alpha,800+j);
    }
  }
  return {no,visit,emitter:()=>({x:96,y:196}),sight:()=>({x:96,y:166})};
}
