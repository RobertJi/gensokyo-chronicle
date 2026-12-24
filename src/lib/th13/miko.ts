import {type Ink,clip,dot,rad,tau,ease,spline} from '../th12/field.ts';

const rate=(n:number)=>n%4===0?1.195/1.2:n%4===1?.995:1;
export function mikoAt(n:number,f:number,data:Uint16Array){
  if(n===103)return {x:96,y:96};
  if(n>=95&&n<=98)return {x:96,y:64};
  if(n>=83&&n<=86){
    const t=f*rate(n),i=Math.floor(t/145),a=ease((t-145*i-90)/38);
    const list=dawn[n-83],p=list[i%4],q=list[(i+1)%4];
    return {x:p[0]+(q[0]-p[0])*a,y:p[1]+(q[1]-p[1])*a};
  }
  return {x:96,y:55};
}

// Source, azimuth and clock correction for each successive burst.
const dawn=[
  [[96,72,5.45,0],[112,67,5.75,-.6],[96,75,7.1,-.7],[114,74,6,0]],
  [[96,72,-2.1,0],[112,76,2,-1],[95,75,-2,-2],[80,67,2,0]],
  [[96,72,-2.7,0],[112,68,6.05,-1.2],[96,72,3.55,-.5],[79,73,4,0]],
  [[96,72,1.5,0],[80,68,-.7,-.7],[97,69,-5.2,-.6],[113,74,0,0]]
];
const layers=[[1.29],[1,1.30],[1,1.25,1.5],[.8,1.033,1.267,1.5]];
// Radius of the trailing lights at 10-tick intervals after separation.
const trails=[
  [90.5,103.5,116.4,128.8,139.6,148.6,156.4,163,170,178,187,197,208,220,232,245],
  [75,85,94.2,103.1,111.5,118,124,129,133,137,141,145,150,155,160,166,173,180,188,196,205,214,224,234],
  [70,80,90,100,109,119,127,132.3,139.3,144,150,156,163,170,178,186,195,204,214,224,234],
  [56,64,72,80,87,94,100,108,113,116,120,125,130,135,141,147,154,161,168,176,184,192,201,210,220,230]
];
// While the two lobes overlap, the visible highlight lies midway between
// them. Once their radii diverge the slow branch carries the full offset.
const sweep=[
  [-3.93,-3.92,-3.92,-3.92,-3.92,-3.9,-3.1,-1.55,-.2,2.8,6.3,9.9,13.9,17.5,21,24],
  [-3.25,-3.25,-3.25,-3.25,-3.25,-3.24,-2.5,-1,.95,4.25,7,10.5,14.7,18.5,22.4,26.2,29.6,33,36,38.9,41.5,44],
  [-3.49,-3.49,-3.49,-3.49,-3.49,-3.49,-3.4,-2.5,-1.4,-.2,1.8,4,6.9,10.9,13.8,16.9,20.1,23.1,26,28.6,31.3,33.5],
  [-3.49,-3.49,-3.49,-3.49,-3.49,-3.49,-3.4,-2.5,-1.22,-.1,1.8,4.3,7.2,10.8,13.8,17.45,20.65,23.3,26.3,28.7,30.95,33.1,35.1,36.7,38.3,39.9,41.5]
];
function sunrise(n:number,t:number,ink:Ink){
  const d=n-83,m=[24,28,26,28][d],speeds=layers[d];
  for(let i=0;i*145<t;i++){
    const [x,y,a,shift]=dawn[d][i%4],h=t-i*145+shift;
    if(h<=0||h>315)continue;
    const base=h+[-1.3,2.6,-1.7,-2][d],u=ease((h-72)/14);
    const rear=base+(spline(trails[d],(h-72)/10)/speeds[0]-base)*u;
    const turn=spline(sweep[d],(h-12)/10);
    const split=ease((h-76)/18);
    for(let j=0;j<speeds.length;j++){
      const sign=(i%2?-1:1)*(d<2||(d-j)%2===0?1:-1);
      for(let k=0;k<m;k++){
        for(let b=0;b<2;b++){
          const r=(b?rear:base)*speeds[j];
          if(r>232)continue;
          const q=tau*k/m+(a+turn*sign*(b?2-split:.78*split*(1-split)))*rad;
          const dx=Math.cos(q),dy=Math.sin(q);
          dot(ink,238,i*300+j*60+k*2+b+1,x+r*dx,y+r*dy,dx,dy,clip(h/5));
        }
      }
    }
  }
}
function flash(n:number,t:number,ink:Ink,data:Uint16Array){
  const d=n-95,gap=[4,2,1.5,1.25][d],h=t-[34,26.29,22.77,23.88][d];
  const count=data.length/2,origin=[-21.5,-35.8,178,299.9][d];
  for(let i=Math.max(0,Math.floor((h-56)/gap));i*gap<h+28;i++){
    const turn=Math.floor(i/count),j=2*(turn%2?count-1-i%count:i%count);
    const phase=origin-105*i+data[j]/128-180;
    const release=h-i*gap-(data[j+1]/512-20);
    for(let b=0;b<4;b++){
      const u=release-(d===0?1:.5)*b;
      if(u< -26)continue;
      const r=d===0?53.5+2.36*u+.0195*u*u+1.8*Math.exp(-(((u-25)/8)**2)):54.2+3.6*u+.058*u*u;
      if(r>207)continue;
      const a=(phase-137.5*b)*rad,x=Math.cos(a),y=Math.sin(a);
      dot(ink,242+b,1+i*4+b,96+r*x,64+r*y,x,y,Math.min(clip((u+26)/5),clip(t/4)));
    }
  }
}
export function pulse(n:number,f:number){
  const t=f*rate(n);
  let a=0;
  for(const start of [188.5,445.9]){
    const u=t-start;
    a=Math.max(a,clip((u+35)/30)*clip((4-u)/6));
  }
  return a;
}
export function souls(n:number,t:number,ink:Ink,data:Uint16Array,scale=64){
  const speed=2.49;
  for(let j=0;j<data.length;j+=6){
    const birth=data[j]/scale-12,h=t-birth;
    if(h< -10||h>310)continue;
    const x=data[j+1]/128,stop=data[j+2]/128,dt=h-stop/speed;
    const u=Math.max(0,dt-data[j+4]/256);
    const acc=data[j+5]/1e6,b=Math.min(u,2.82/acc);
    const r=acc*b*(2*u-b),a=data[j+3]/128*rad;
    const y=stop>240?speed*h:dt< -2?speed*h:dt>2?stop:stop-speed*(dt-2)**2/8;
    dot(ink,252,j+1,x+r*Math.cos(a),y+r*Math.sin(a),
      stop>240?0:clip((dt+1)/5),j,clip((h+10)/4));
  }
}
export function miko(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n===103)return souls(n,f*rate(n),ink,data);
  if(n>=95&&n<=98)return flash(n,f*rate(n),ink,data);
  if(n>=83&&n<=86)return sunrise(n,f*rate(n),ink);
}
