import {beam,clip,dot,ease,rad,spline,ray,tau,type Ink} from '../th12/field.ts';

export function mindAt(no:number,f:number,data:Uint16Array){
  if(no===166)return {x:93,y:80};
  if(no===167){
    let x=data[1]/128;
    for(let i=3;i<data.length;i+=3){
      const t=data[i]/64-40;
      x+=(data[i+1]/128-x)*ease((f-t+12)/12);
    }
    return {x,y:64};
  }
  return {x:93,y:64};
}

function ancestors(f:number,ink:Ink,data:Uint16Array){
  for(let start=0;start<=f+28;start+=310){
    const t=f-start,base=1+start*100,p=start/310%2*42;
    for(let side=-1;side<=1;side+=2){
      for(let j=0;j<9;j++){
        for(let i=0;i<4;i++){
          const diagonal=i>=2,d=i%2?1:-1;
          const offset=diagonal?(d===1?300:266):d===1?49:16.6;
          const age=t-offset-5*j;
          if(Math.abs(age)>29)continue;
          const slope=-side*d*(diagonal?.0393:.0058)*(j+1);
          const mid=diagonal?(d===1?18.4+21.4*j:9.45+12.7*j):d===1?6.7+9.8*j:5+8.75*j;
          const u=(d*8*age-65)/Math.hypot(1,slope);
          beam(ink,150,base+50*(side+1)+10*i+j,93+side*(93-mid)+slope*u,112+u,Math.atan2(1,slope),130,1);
        }
      }
    }
    for(let i=0;i<10;i++){
      const age=t-95.32-i*15;
      if(age<0||age>78)continue;
      for(let j=0;j<16;j++)ray(ink,5,base+200+16*i+j,93,80,rad*data[p+i]/100+tau*j/16,3,age);
    }
    for(let i=0;i<30;i++){
      const age=t-84.6-i*5;
      if(age<0||age>88)continue;
      const a=i*tau/16-Math.PI/2,b=rad*data[p+10+i]/100;
      const r=42*(1-Math.max(0,1-age/20)**2);
      const dt=age-20.9,length=4*Math.max(dt,0)+Math.max(0,2-Math.abs(dt))**2/2;
      const u=Math.cos(b),v=Math.sin(b);
      dot(ink,65,base+400+i,93+r*Math.cos(a)+length*u,80+r*Math.sin(a)+length*v,u,v,clip(age/6));
    }
  }
}

function paranoia(f:number,ink:Ink,data:Uint16Array){
  const last=data.length-3;
  for(let i=0;i<70;i++){
    const j=Math.min(3*i,last);
    const age=f-(data[j]/64-40)-10*(i-j/3);
    if(age<0)break;
    if(age>250)continue;
    const ways=i%2?8:9;
    for(let k=0;k<ways;k++){
      const a=rad*(data[j+2]/100+(k-(ways-1)/2)*11.2);
      ray(ink,60,1+i*10+k,data[j+1]/128,64,a,1,age);
    }
  }
}

export function mind(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no===166)return ancestors(f,ink,data);
  if(no===167)return paranoia(f,ink,data);
  return hearts(no,f,ink,data);
}

const roseRadius=[3.4,24.3,44,62.4,79.4,94.4,108.2,119.8,130,138.3,145.2,150.5,154.6,157.1,158.4,159,159.5];
const roseTurn=[-3.8,0,3.9,7.9,12,15.8,19.4,22.7,25.8,28.5,31,33.3,35.4,37.1,38.5,39.4,40];
const aquaRadius=[12.6,35.6,58.2,79,97.8,114.9,129.4,141.8,152.3,160.1,165.2,168,170,172,174.5];
const aquaTurn=[-12.5,-8.5,-4.4,0,4.1,8.1,11.8,15.5,18.9,22.1,24.8,27.2,29,30.3,31];

// The first ten stationary cyan circles split in opposite directions.
// Subsequent pairs start beyond the visible field.
function hearts(no:number,f:number,ink:Ink,data:Uint16Array){
  const inward=no===169;
  if(inward){
    const dx=[0,.5,2,5.4,10.8,17.8,27,39.8,55,72,90,109,130,151,173];
    const dy=[0,5.5,11.3,18,25,32.4,40.3,46,50.4,53.5,54.5,53,49,42,34];
    for(let j=2;j<=10;j++){
      const t=(f+20-10*j)/10;
      if(t<=0||t>=j+2.8)continue;
      const x=16*j-spline(dx,t),y=spline(dy,t);
      const u=spline(dx,t+.05)-spline(dx,t),v=spline(dy,t+.05)-y;
      for(let k=0;k<24;k++){
        const s=k%2?1:-1,a=(1+2*(k>>1))*tau/24,h=Math.cos(a),l=Math.sin(a);
        dot(ink,s===1?211:212,5000+24*j+k,93+x*h-s*y*l,64+x*l+s*y*h,
          -u*h-s*v*l,-u*l+s*v*h,clip(t*2)*clip((j+2.8-t)*1.4));
      }
    }
  }
  const path=inward?aquaRadius:roseRadius,curve=inward?aquaTurn:roseTurn;
  for(let i=0;i<92;i++){
    const t=inward?(210+10*i-f)/10:(f+3-9*i)/9;
    if(t<=0||t>=path.length-1)continue;
    const r=spline(path,t),q=spline(curve,t)*rad;
    const alpha=clip(2*t)*clip(path.length-1-t);
    const next=t+(inward?-.02:.02),dr=spline(path,next)-r,da=spline(curve,next)*rad-q;
    for(let k=0;k<24;k++){
      const s=k%2?1:-1;
      const a=data[(2*i+k%2)%data.length]*rad/4+s*q+(k>>1)*tau/12;
      const u=Math.cos(a),v=Math.sin(a);
      dot(ink,(inward?211:213)+k%2,1+24*i+k,93+r*u,64+r*v,
        u*dr-v*r*s*da,v*dr+u*r*s*da,alpha);
    }
  }
}
