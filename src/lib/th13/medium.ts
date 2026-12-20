import {type Ink,clip,dot,tau,rad,ease,spline} from '../th12/field.ts';

// First two coordinates are Yoshika's position. Orb bearing and phase
// of the cyan arcs are independent. Distances on the observation grid.
const circles=[
  [[96,60,-4.5,-32.5],[96,70,22.1,-54.8],[96,80,-11.6,-58.6],[96,90,3.1,-25.6],[96,100,-19.9,-39.6]],
  [[95.7,60,-1.3,-.7],[95.7,80,-9.6,-4],[95.7,100,-18.6,18.3],[95.7,120,8,-12.7]],
  [[96,60,1.6,.4],[85.7,86.2,21.4,.7],[96,111,13,9],[72,126,2,23]],
  [[96,60,-8.8,-13.3],[105.4,89,-16.6,5.15],[77,115,14,18],[100,137,4,13]]
];
// Position where the five measured knife paths converge, and central bearing.
const cast=[
  [[97.6,48.3,87.3],[146.7,79.5,104.2],[105.4,48.3,98.9],[51.7,48,76.1],[86.3,63.9,83.7],[81.7,74.6,98.1],[43.6,79.9,59.5],[90.3,48.4,94.2]],
  [[97.3,48,86.6],[144,59.9,106],[153.7,62.3,97.2],[136,73,98],[120.8,81.7,93.3],[121.9,79.6,88],[159.6,60.7,110],
   [166.2,53.7,111.2],[161.6,55.1,101],[125.9,66.9,96],[110.9,71.1,74.6],[109.5,72,85],[132,75,90],[157.6,79.7,107.5]],
  [[96,48.1,92],[51.4,68.3,76.5],[42.1,72.7,90.7],[60.2,81.9,83.4],[75.2,80.1,75.5],[77.3,80.9,85.5]],
  [[98.1,50.4,87.8],[134.3,80,118.3],[142.1,80.5,119.8],[111.7,71.3,102.5],[87,62.2,90.8],[114,67,99]]
];
function cycle(i:number,n:number){return n-1-Math.abs(n-1-i%(2*n-2))}
function source(d:number,i:number){
  const a=circles[d];
  return a[cycle(i,a.length)];
}
const clock=[1,1.19/1.2,.995,1];
export function mediumAt(n:number,f:number){
  const d=n-52,t=clock[d]*f,i=Math.floor(t/100);
  const [x,y]=source(d,i),[a,b]=source(d,i+1);
  const k=ease((t%100-24)/70);
  return {x:x+k*(a-x),y:y+k*(b-y)};
}
function knives(d:number,f:number,ink?:Ink){
  const sp=[2,3,3,3.5][d],points=cast[d],first=d===0?60:30;
  let t=[14.45,13.9,14.65,14.7][d],i=0;
  for(;;i++){
    const h=f-t,[x,y,b]=points[cycle(i,points.length)];
    const delta=Math.max(16,first-i);
    if(ink&&h>0&&sp*h<246){
      for(let j=0;j<5;j++){
        const a=(b+20*(j-2))*rad,u=Math.cos(a),v=Math.sin(a);
        dot(ink,200,30000+10*i+j,x+u*h*sp,y+v*h*sp,u,v,clip(h/5));
      }
    }
    if(h<=delta){
      const [x1,y1]=points[cycle(i+1,points.length)],k=ease((h-1)/(delta-2));
      return {x:x+k*(x1-x),y:y+k*(y1-y)};
    }
    t+=delta;
  }
}
export function casterAt(n:number,f:number){return knives(n-52,clock[n-52]*f)}

// Front, join and tail follow the same speed profile. Each arc travels
// along a fixed polar curve. Its far end never swivels around the caster.
const distances=[0,6,11,18,25,33,42,54,66,79,93,107,121,137,153,170,188,206,224];
const right=[-41,-34,-25,-17,-10.5,-5,-.4,4,8.1,12.1,15.9,19.4,22.7,26,29.1,32.1,35.2,38.2,41.2,44.2,47.2,50.2,53.2];
const left=[32,21,13,7,2,-2.5,-6.8,-11,-15.1,-18.8,-22.4,-25.9,-29.2,-32.5,-35.7,-38.8,-41.8,-44.8,-47.8,-50.8,-53.8,-56.8,-59.8];
export function crescent(ink:Ink,x:number,y:number,m:number,off:number,age:number,key:number,extra=0,dx=0,dy=0){
  for(let side=0;side<2;side++){
    const h=age-10.6*side;
    if(h<=0||h>=105)continue;
    const r1=spline(distances,Math.min(18,h/5)),r0=spline(distances,Math.max(0,h-11)/5);
    const points=[];
    for(let j=0;j<=10;j++){
      const r=r0+(r1-r0)*j/10;
      points.push({r,a:(off+(side?extra-.021*(r-72):.0125*(r-72))+spline(side?left:right,r/10))*rad});
    }
    const alpha=clip(h/4)*clip((105-h)/5);
    for(let i=0;i<m;i++){
      let px=0,py=0;
      for(let j=0;j<=10;j++){
        const {a,r}=points[j],theta=a+tau*i/m;
        const xx=x+side*dx+r*Math.cos(theta),yy=y+side*dy+r*Math.sin(theta);
        if(j)ink(141,px,py,xx-px,yy-py,alpha,key+side*512+i*16+j);
        px=xx;py=yy;
      }
    }
  }
}
export function channel(n:number,f:number,ink:Ink){
  const d=n-52,t=f*clock[d];
  for(let g=Math.max(0,Math.floor(t/100)-1);g*100<t;g++){
    const h=t-100*g,[x,y,angle,phase]=source(d,g);
    const q=h+(d===1?1.9:0);
    if(q<75){
      const r=6.8+.784*q+.0282*q*q;
      for(let j=0;j<8;j++){
        const a=(angle+j*45)*rad;
        dot(ink,139,40000+g*10+j,x+r*Math.cos(a),y+r*Math.sin(a),0,0,clip(h/5));
      }
    }
    const drift=d===0?1:d===1?2:d===2?(g%2?4:-2.7):(g%2?5.9:-4.5);
    crescent(ink,x+.36,y+.4,[4,8,8,10][d],phase,q-.65,1024+g*1200,n===55?18:0,
      d>=2&&!(g%2)?-1:0,drift);
  }
  knives(d,t,ink);
}
