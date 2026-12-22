import {clan,host} from './clan.ts';
import {type Ink,clip,dot,rad,tau,ray,ease,spline} from '../th12/field.ts';

const rate=(n:number)=>n%4===0?1.195/1.2:n%4===1?.995:1;
export function mikoAt(n:number,f:number,data:Uint16Array){
  if(n>=103&&n<=106)return {x:96,y:96};
  if(n>=99&&n<=102)return {x:96,y:64};
  if(n>=95&&n<=98)return {x:96,y:64};
  if(n>=91&&n<=94||n===126)return {x:96,y:100};
  if(n>=87&&n<=90)return host(n,f);
  if(n>=83&&n<=86){
    const t=f*rate(n),i=Math.floor(t/145),a=ease((t-145*i-90)/38);
    const list=dawn[n-83],p=list[i%4],q=list[(i+1)%4];
    return {x:p[0]+(q[0]-p[0])*a,y:p[1]+(q[1]-p[1])*a};
  }
  return {x:96,y:55};
}

const offsets=[[48.25,97.8],[39.7,68,97.8],[39.7,68,97.8],[33,55.5,77.5,100.6]];
const speed=[.5,.6,.7,.8,.9,1,1.2];
function ribbons(n:number,t:number,ink:Ink,data:Uint16Array){
  const d=n-79;
  for(let g=0;g*220<t;g++){
    const h=t-220*g;
    if(h>261)continue;
    const key=g*12000+1;
    if(h<99){
      for(const sign of [-1,1]){
        const columns=offsets[d];
        for(let j=0;j<columns.length;j++){
          const k=key+j*4+(sign>0?2:0),x=columns[j]*sign;
          const radius=Math.hypot(x,191);
          const v=Math.min(h,14.4),travel=9+1.9*v+.2117*v*v+7.996*(h-v);
          const gap=radius-travel;
          const r=gap>=24?travel:gap<=-24?radius:radius-(gap+24)**2/96;
          dot(ink,230,k,96+x*r/radius,29+191*r/radius,x/radius,191/radius,clip(h/3)*clip((70-h)/7));
          if(h>59&&h<99){
            const y=221-7*(h-60),length=Math.min(44,(h-59)*7);
            ink(146,96+x,y,0,length,clip((h-59)/4)*clip((99-h)/5),k+1);
          }
        }
      }
    }
    if(h<53)continue;
    for(let j=0;j<data.length;j+=5){
      const age=h-data[j]/128;
      if(age<=-2)continue;
      const a=data[j+3]/10000,u=Math.cos(a),v=Math.sin(a);
      const i=data[j+4],r=speed[i]*age;
      dot(ink,231+i,key+50+j,data[j+1]/192-64+r*u,data[j+2]/192-64+r*v,u,v,
        clip((age+2)/5)*clip((255-h)/6));
    }
  }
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
function orrery(n:number,t:number,ink:Ink,data:Uint16Array){
  const period=n===93?156.62:155;
  for(let i=0;i*period<t+1.3;i++){
    const h=t-i*period,k=i*1200+1;
    if(n===94&&h<188){
      for(let j=0;j<32;j++){
        ray(ink,240,k+950+j,96,100,(j*11.25+(i%2?6.4:3.9))*rad,1,h+1.3);
      }
    }
    if(h>=149)continue;
    const bright=clip((h-81)/7);
    const alpha=clip((h-2)/10)*(.31+.69*bright)*clip((149-h)/6);
    if(!alpha)continue;
    const mid=n===91?116.12:n===92?115.32:n===93?116.56:n===94?115.04:115.16;
    const u=h-mid,angle=u+.00265*Math.min(0,u+12)**2;
    for(let j=0;j<data.length;j+=4){
      if(data[j]!==i%2)continue;
      const r=data[j+1]/256,w=(data[j+3]/6000-5)*rad;
      const v=Math.sign(w)*Math.min(Math.abs(w),7.97/r);
      const a=(data[j+2]/128+17*Math.floor(i/2))*rad+angle*v;
      dot(ink,241,k+j,96+r*Math.cos(a),100+r*Math.sin(a),-v*r*Math.sin(a),v*r*Math.cos(a),alpha);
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
const axes=[[291.75,182.75],[226.5,300.5],[307,228.25],[200.75,196.5]];
function edicts(n:number,t:number,ink:Ink,data:Uint16Array){
  const d=n-99;
  for(let g=0;g*255<t;g++){
    const time=t-g*255,key=g*10000;
    if(time>720)continue;
    for(let w=0;w<(n>=101?3:1);w++){
      const h=time-70*w-(n===100?10:0),off=[131,200,102,151][d];
      if(h<=0||h>=off)continue;
      const glow=clip(h/6)*(.21+.79*clip((h-28)/13))*clip((off-h)/10);
      const start=(h-[45,41,51,46][d])*7.45,light=clip((h-21)/6)*clip((89-h)/6);
      for(let i=0;i<17;i++){
        const k=key+1+w*1500+i*80;
        const a=(axes[d][g%2]+(g%2?-4:4)*w+137.5*i)*rad,x=Math.cos(a),y=Math.sin(a);
        const length=Math.min(249,(x>0?110:-110)/x,(y>0?216:-38)/y);
        ink(148,96,24,x*length,y*length,glow,k);
        if(light<=0||start>length+8||start+110<0)continue;
        for(let side=0;side<2;side++){
          let px=0,py=0;
          for(let j=0;j<=28;j++){
            const r=Math.max(0,start+3.7*j),u=6.7*Math.sin(Math.PI*j/9.34)*(side?1:-1)*clip(r/24);
            const cx=96+x*r-u*y,cy=24+y*r+u*x;
            if(j&&r>0)ink(149,px,py,cx-px,cy-py,light,k+side*32+j);
            px=cx;py=cy;
          }
        }
      }
    }
    for(let j=0;j<data.length;j+=7){
      if(data[j]!==g%2)continue;
      const age=time-data[j+1]/64;
      if(age<=0)continue;
      const theta=data[j+4]*rad/128,u=Math.cos(theta),v=Math.sin(theta);
      const s=Math.min(105,Math.max(0,age-160));
      const r=age*data[j+5]/10000+.014*s*(age-160-.5*s);
      dot(ink,246+data[j+6],key+5000+j,data[j+2]/192-32+r*u,data[j+3]/192-32+r*v,u,v,clip(age/5));
    }
  }
}
export function pulse(n:number,f:number){
  const t=f*rate(n),d=n-103;
  let a=0;
  for(const start of [[188.5,445.9],[179,438.5],[185,442],[185.2,442.8]][d]){
    const u=t-start;
    a=Math.max(a,clip((u+35)/30)*clip((4-u)/6));
  }
  return a;
}
export function souls(n:number,t:number,ink:Ink,data:Uint16Array,scale=64){
  const speed=n<=104?2.49:3.19;
  for(let j=0;j<data.length;j+=6){
    const birth=data[j]/scale-12,h=t-birth;
    if(h< -10||h>310)continue;
    const x=data[j+1]/128,stop=data[j+2]/128,dt=h-stop/speed;
    const u=Math.max(0,dt-data[j+4]/256);
    const acc=data[j+5]/1e6,b=Math.min(u,2.82/acc);
    const r=acc*b*(2*u-b),a=data[j+3]/128*rad;
    const y=stop>240?speed*h:dt< -2?speed*h:dt>2?stop:stop-speed*(dt-2)**2/8;
    dot(ink,n>103&&birth>=605?253:252,j+1,x+r*Math.cos(a),y+r*Math.sin(a),
      stop>240?0:clip((dt+1)/5),j,clip((h+10)/4));
  }
}
export function miko(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n>=103&&n<=106)return souls(n,f*rate(n),ink,data);
  if(n>=99&&n<=102)return edicts(n,f*rate(n),ink,data);
  if(n>=95&&n<=98)return flash(n,f*rate(n),ink,data);
  if(n>=91&&n<=94||n===126)return orrery(n,n===93?f:f*rate(n),ink,data);
  if(n>=87&&n<=90)return clan(n,f,ink);
  if(n>=83&&n<=86)return sunrise(n,f*rate(n),ink);
  if(n<=82)return ribbons(n,f*rate(n),ink,data);
}
