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
    // Start, last bright frame, y-intercept in degrees and signed
    // angular velocity from a polar scan about the foot of the laser.
    const sweeps=[
      [322,539,-6.04,.5604],[595,814,187.65,-.6082],[869,1090,-9,.6544],
      [1145,1362,189.94,-.7752],[1419,1619,-11.26,.801],[1676,1858,190.51,-.8956],
      [1916,2083,-11.82,1.0076],[2140,2293,194.03,-1.1098],
      [2350,2487,-16.15,1.2712],[2544,2650,201.83,-1.6471]
    ];
    for(const [j,[start,end,angle,speed]]of sweeps.entries()){
      const a=Math.min(180,Math.max(0,angle+(f-start)*speed));
      const alpha=clip((f-start+15)/20)*clip((end+6-f)/14);
      if(alpha>0)ink(146,96.1,224,256*Math.cos(a*rad),-256*Math.sin(a*rad),alpha,800+j);
    }
  }
  return {no,visit,emitter:()=>({x:96,y:196}),sight:()=>({x:96,y:166})};
}
