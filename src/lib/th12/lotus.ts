import {braids} from '../th08/braids.ts';
import {type Ink,beam,clip,dot,ease,rad,random,ray,spline,tau} from './field.ts';

const shifts=[[0,-22,2,0],[0,21,-4,30],[0,-30,0],[0,-28,-3,0]];
const rises=[[0,-16,1,0],[0,-16,0,0],[0,-6,0],[0,0,-14,0]];
const omenPeriods=[405,532,264,432];
const split=[11.3,-19.1,20.4,20.5];
const speeds=[[2],[1.32,1.66],[1.6,2.2,2.8],[1.6,2.2,2.8]];
const laserOffsets=[[5.5,-3.4,4.2,-6.7],[-1.1,-10.4,1.3,-10.6,7.6,-8,2,-6,5,-8],[1,9,-1,-11],[3.4,-6.9,2.7,-.4,1.6,-1,2,-1.6,9]];
export function mandala(n:number,f:number){
  const cy=n<=89?96:n<=93?64+32*(1-ease((f-42)/38)):80;
  return [[64,cy-40],[128,cy-40],[39,cy+27],[153,cy+27]];
}

function omen(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n-78,period=omenPeriods[d];
  braids(data,f,period,ink);
  // Bright overlapping centres cannot be separated until after the turn.
  // Wind the inner part continuously while the measured outer tracks open.
  for(let w=0;w<8;w++){
    const start=w*136-(d?4:18),age=f-start;
    if(age<0||age>441)continue;
    const p=lotusAt(n,start+43);
    for(let j=0;j<82;j++){
      const t=age-j*1.46;
      if(t<0)break;
      const k=50001+w*2000+j*20;
      const a=(d?129:122)*rad+9*rad*(j<41?-j:j-41-12);
      for(let i=0;i<[2,4,4,4][d];i++){
        const speed=(d?.69:.94)+i*(d?.24:.35)+d*.025;
        const r=t*speed+26*(1-Math.exp(-t*.078));
        const full=n===80&&start%period>115;
        const opacity=clip(t/6)*clip(((full?206:(d?57:45))-r)/22);
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,6,k+i,p.x+u*r,p.y+v*r,u*speed,v*speed,opacity);
      }
      if(d>=2){
        const s=(d===3?1.25:1.04),a2=-a+2.19,r=t*s+14*(1-Math.exp(-t*.16));
        const u=Math.cos(a2),v=Math.sin(a2);
        dot(ink,6,k+6,p.x+u*r,p.y+v*r,u*s,v*s,clip(t/4)*clip((61-r)/20));
      }
      // Fine diamonds thread the gap in the opposite direction.
      for(let i=0;i<(d===3?2:1);i++){
        const angle=-a+i*Math.PI+.38;
        const s=1.9+d*.16;
        ray(ink,17,k+i+8,p.x,p.y,angle,s,t);
      }
    }
  }
}
function perfume(n:number,f:number,ink:Ink){
  const d=n-82,step=[5,5,4.5,3.5][d],gates=mandala(n,f);
  for(let j=0;j<4;j++){
    const [x,y]=gates[j];
    for(let i=Math.max(0,Math.floor((f-split[d]-240)/step));i*step<=f-split[d]+2;i++){
      const a=Math.PI*.5+(j%2?-1:1)*tau*i*step/(j<2?150:100);
      for(let l=0;l<speeds[d].length;l++){
        const age=f-split[d]-i*step+(d>=2?1.58-l:0);
        ray(ink,39,50001+j*2000+i*4+l,x,y,a,speeds[d][l],age);
      }
    }
  }
  for(let w=0;w<24;w++){
    const age=f-[94,14,52,47][d]-w*[100,50,51.5,45][d];
    if(age< -28||age>26)continue;
    const amp=clip((age+28)/6)*(.21+.79*ease(age/5))*ease((26-age)/6);
    const row=laserOffsets[d],offset=row[w%row.length]*rad;
    for(let i=0;i<16;i++)beam(ink,146,61001+w*16+i,96,96,offset+i*tau/16,224,amp);
  }
}

// One circular stroke per blade. The point sent to the renderer is the
// midpoint and (u,v) is its outward normal multiplied by the radius.
export const bladeHalf=.237;
function galaxy(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n-86,period=[652,142,180,452][d];
  for(let w=0;w*period<f+48;w++){
    for(let i=0;i<data.length;i+=2){
      const age=f-w*period-data[i];
      if(age< -36)break;
      if(age>110)continue;
      const side=data[i+1]>=500?-1:1,h=data[i+1]%500;
      const r=126,a=age*4/r,u=-side*r*Math.sin(a),v=side*r*Math.cos(a);
      const x=(side===1?r:191-r)+u,y=(side===1?h-r:223-h+r)+v;
      const alpha=clip((age+36)/8)*clip((110-age)/9);
      if(alpha>0)ink(163,x,y,u,v,alpha,50001+1000*w+i);
    }
  }
  for(let w=0,s=51;w<44&&f>s;w++,s+=Math.max(21,65-8*d-w*1.7)){
    const a=1.57+.55*Math.sin(w*1.44+d);
    for(let j=0;j<2+Math.floor(d/2);j++)for(let i=-1;i<=1;i++){
      ray(ink,70,64002+40*w+j*3+i,96,96,a+i*.111,2.93+.13*d,f-s-j*2.46);
    }
  }
}

function recitation(n:number,f:number,ink:Ink,data:Uint16Array){
  const d=n-90,source=mandala(n,f),late=[827,682,611,552][d];
  const early=ease((f-49)/10)*ease((108-f)/12);
  const t=f-late;
  const turn=Array.from(data,v=>v/128-33);
  for(let j=0;j<4;j++){
    const [x,y]=source[j];
    const sign=j%2?1:-1;
    const warn=.21*ease(f/9)*ease((105-f)/13);
    const a=t<0?0:-sign*.35*Math.sin(t*.035)*(j<2?1:.52)*ease(t/47);
    const alpha=Math.max(early,warn,.19*ease((t+27)/9),ease(t/13));
    beam(ink,155,50001+j,x,y,Math.PI*.5+a,246,alpha);
    // 9.75 units of spacing at 6.5 units per tick. Use separate
    // emitters for the two meanders on each side.
    const base=[144,135,135,130][d];
    for(let i=Math.max(0,Math.floor((f-base-53)/1.5));;i++){
      const start=base+i*1.5;
      if(start>f)break;
      let p=(start-144)/3;
      if(p>=turn.length-1)p-=45;
      const dir=spline(turn,Math.max(0,p))*(j<2?-1:1);
      for(let l=-1;l<=1;l++){
        const angle=(90-sign*(dir+59.5*l))*rad;
        ray(ink,60,51002+j*2000+i*3+l,x,y,angle,6.5,f-start);
      }
    }
  }
  const gap=[120,60,53,30][d];
  for(let i=0;i<32;i++){
    const age=f-[331,197,110,106][d]-i*gap;
    if(age<0||age>143)continue;
    const a=Math.PI*.5+.13*Math.sin(i*1.34+.3);
    for(let j=d>=2?-1:0;j<=(d>=2?1:0);j++){
      ray(ink,135,61002+4*i+j,96,64,a+j*.758,1.84+.19*d,age);
    }
  }
  for(let i=0;i<24;i++){
    const age=f-[173,148,145,132][d]-[86,73,64,57][d]*i;
    if(age<0||age>219)continue;
    for(let j=0;j<17+d*2;j++){
      const k=64100+i*40+j;
      const a=1.57+(random(k)-.5)*3.8;
      ray(ink,68,k,96,64,a,.9+random(k+481)*.91,age-random(k+7)*27);
    }
  }
}

export const dashes=[
  [13,52,83,106,125,142,157,170],
  [8,28,40,49,56,62,67,72],
  [3,10,14,18,22,25,28,31]
];
export const legs=[
  [[176,64],[16,32],[176,48],[16,64],[176,80],[16,96],[176,112],[16,128],[176,144]],
  [[176,144],[160,24],[140,176],[120,24],[100,176],[80,24],[60,176],[40,24],[16,176]],
  [[16,176],[176,160],[16,144],[176,128],[16,112],[176,96],[16,80],[176,64],[16,48]],
  [[16,48],[32,192],[52,26],[72,192],[92,26],[112,192],[132,26],[152,192],[176,64]]
];
export const dashGap=[308,171,99];
export const releases=[
  [121,158,187,212,232,244,255,262],
  [114,129,141,146,151,156,162,167],
  [104,110,115,118,121,124,127,130]
];
function scroll(n:number,f:number,ink:Ink){
  const d=n-94,gap=dashGap[d];
  for(let w=0;w*gap<=f+4;w++){
    const path=legs[w%4];
    const phase=f-w*gap;
    for(let j=0;j<8;j++){
      const t=phase-dashes[d][j];
      if(t< -3||t>356)continue;
      const [x,y]=path[j],[tx,ty]=path[j+1],steps=[38,44,46][d];
      for(let i=0;i<steps;i++){
        const z=i/steps,age=t+2.5-3.2*z;
        if(age<=0)continue;
        const q=w%2?y+(ty-y)*z:x+(tx-x)*z;
        const a=([164,175,190][d]-j*2.55-4.06*q+90*(w%4))*rad;
        const speed=d===2?1.397:1.342;
        const u=speed*Math.cos(a),v=speed*Math.sin(a);
        const free=Math.max(0,phase-releases[d][j]+2.5);
        const travel=free<5?free*free/10:free-2.5;
        dot(ink,0,50001+w*1000+j*64+i,x+(tx-x)*z+travel*u,y+(ty-y)*z+travel*v,
          u,v,clip(age/3.5)*clip((356-t)/12));
      }
    }
  }
}

export function bowls(n:number){
  const d=n-97;
  return [
    [8,151,305,440,575,692,803],
    [10,157,303,438,575,691,803],
    [-8,150,303,452,579,710,820],
    [1,145,300,443,571,681,787]
  ][d];
}
function fantasia(n:number,f:number,ink:Ink,data:Uint16Array){
  braids(data,f,[691,691,819,786][n-97],ink);
  const d=n-97,sources=mandala(n,f);
  let w=0;
  for(const start of bowls(n)){
    const age=f-start;
    if(age<0)break;
    const qty=[25,27,32,36][d]+Math.floor(w/4)*2;
    const speed=[1.21,1.22,1.36,1.43][d]+.035*w;
    for(let j=0;j<4;j++){
      const [x,y]=sources[j],hand=(j%2?1:-1)*(j<2?-1:1);
      const offset=(w%4===1||w%4===2?Math.atan2(211-y,91-x):0);
      const r=age*speed;
      const extent=w>=5?205:68;
      const turn=hand*Math.log1p(age/7)*1.018;
      for(let i=0;i<qty;i++){
        const a=offset+i*tau/qty+turn;
        const u=Math.cos(a),v=Math.sin(a),spin=hand*1.018*r/(age+7);
        dot(ink,57,50001+w*1000+j*100+i,x+r*u,y+r*v,u*speed-v*spin,v*speed+u*spin,clip(age/6)*clip((extent-r)/26));
      }
    }
    w++;
  }
}
export function lotusAt(n:number,f:number){
  if(n<=81){
    const d=n-78,x=shifts[d],phase=f%omenPeriods[d];
    const i=Math.floor(phase/136),k=ease((phase%136-108)/28);
    const dx=(x[i]||0)*(1-k)+(x[i+1]||0)*k;
    const y=rises[d],dy=(y[i]||0)*(1-k)+(y[i+1]||0)*k;
    const reset=ease((omenPeriods[d]-phase)/18);
    return {x:96+dx*reset,y:64+dy*reset};
  }
  if(n<=89)return {x:96,y:96};
  if(n<=93)return {x:96,y:mandala(n,f)[0][1]+40};
  if(n<=96){
    const d=n-94,phase=f%dashGap[d],w=Math.floor(f/dashGap[d]);
    const path=legs[w%4];
    let x=path[0][0],y=path[0][1];
    for(let i=0;i<8;i++){
      const a=ease((phase-dashes[d][i]+2.5)/3.2);
      x+=(path[i+1][0]-path[i][0])*a;y+=(path[i+1][1]-path[i][1])*a;
    }
    return {x,y};
  }
  return {x:96,y:80};
}
export function lotus(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=81)return omen(n,f,ink,data);
  if(n<=85)return perfume(n,f,ink);
  if(n<=89)return galaxy(n,f,ink,data);
  if(n<=93)return recitation(n,f,ink,data);
  if(n<=96)return scroll(n,f,ink);
  return fantasia(n,f,ink,data);
}
