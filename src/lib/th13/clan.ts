import {clip,ease,rad,ray,type Ink} from '../th12/field.ts';

// Positions at each of the three releases, fitted from the intersections
// of the arrow paths. An off-stage release leaves no arrows in the field.
const releases=[
  [[49.4,139.6,11.2],[127.5,158.8,41.5],[66.3,170.8,6.4],[96.2,209.6,20.6],[97,189,36.2],[155.3,212,7.5]],
  [[67.7,109.4,37.2],[220,100,0],[98.2,91.3,24.7],[160.5,103.5,15.1],[111.3,138.4,27.9],[103.9,126.1,35.1]],
  [[64,106.2,7.9],[220,100,0],[95.1,101,3.9],[157.9,94.9,41],[127,99.1,40],[215,80,0]],
  [[59.6,100.2,2],[116.5,96.3,17],[84.9,86.7,24.5],[74.6,79.4,16.1],[112,82.6,28.9],[118.4,81,33.4]]
];
const next=[
  [[68,110,11],[100,109.4,44]],
  [[67.8,107.7,34.9],[220,100,0]],
  [[64,106.8,25.9],[220,100,0]],
  [[60.8,106.6,15.2],[115.1,104.3,6.3]]
];
const hosts=[
  [[96,41],[96,41],[73,41],[90,40],[57,43],[88,42]],
  [[96,41],[96,41],[121,56],[110,61],[62,53],[84,44]],
  [[96,41],[111,43],[136,36],[120,32],[111,42],[96,42]],
  [[96,41],[108,49],[102,51],[112,53],[105,55],[134,56]]
];
function clock(n:number,f:number){
  const d=n-87,t=f*[.997,1.184/1.2,.995,1][d],cycle=[309,309,250,224][d];
  return {d,t,i:Math.floor(t/cycle),h:t%cycle,lead:[60,60,50,55][d],gap:[75.4,75.2,55.6,45.7][d],cycle};
}
function point(d:number,i:number,j:number,b:number){
  if(j<0)return [b?160:32,108,0];
  const [x,y,a]=i%2&&j===0?next[d][b]:releases[d][j*2+b];
  return [x,y,a];
}
export function guest(n:number,f:number,b:number){
  const {d,i,h,lead,gap,cycle}=clock(n,f);
  const j=Math.min(2,Math.floor((h-lead+gap)/gap));
  const q=point(d,i,j,b),p=point(d,i,j-1,b);
  const u=ease((h-lead-gap*j+31)/24);
  const flash=Math.max(0,1-Math.abs(h-lead-Math.round((h-lead)/gap)*gap)/12);
  return {flash,x:p[0]+(q[0]-p[0])*u,y:p[1]+(q[1]-p[1])*u,alpha:Math.min(clip(h/9),clip((lead+2*gap+28-h)/14),clip((cycle-h)/10))};
}
export function host(n:number,f:number){
  const {d,h,cycle}=clock(n,f),list=hosts[d],u=h*list.length/cycle,j=Math.floor(u);
  const p=list[j],q=list[(j+1)%list.length],a=ease(u-j);
  return {x:p[0]+(q[0]-p[0])*a,y:p[1]+(q[1]-p[1])*a};
}
export function clan(n:number,f:number,ink:Ink){
  const {d,t,i,lead,gap,cycle}=clock(n,f);
  for(let g=Math.max(0,i-2);g<=i;g++){
    const count=Math.min(9,[2,4,4,6][d]+g);
    for(let j=0;j<3;j++)for(let b=0;b<2;b++){
      const age=t-g*cycle-j*gap-lead;
      if(age<=0||age>325)continue;
      const [x,y,a]=point(d,g,j,b);
      if(x>192)continue;
      for(let l=0;l<8;l++)for(let k=0;k<count;k++){
        ray(ink,239,1+g*600+(2*j+b)*100+l*10+k,x,y,(a+l*45+k*5)*rad,1,age);
      }
    }
  }
}
