import {omen,omenAt} from './omen.ts';
import {maelstrom} from './maelstrom.ts';
import {saucers} from './saucers.ts';
import {type Ink,beam,clip,dot,ease,rad,random,ray,spline,tau} from './field.ts';

const split=[11.3,-19.1,20.4,20.5];
const speeds=[[2],[1.32,1.66],[1.6,2.2,2.8],[1.6,2.2,2.8]];
const laserOffsets=[[5.5,-3.4,4.2,-6.7],[-1.1,-10.4,1.3,-10.6,7.6,-8,2,-6,5,-8],[1,9,-1,-11],[3.4,-6.9,2.7,-.4,1.6,-1,2,-1.6,9]];
export function mandala(n:number,f:number){
  const cy=n<=89?96:n<=93?64+32*(1-ease((f-42)/38)):66.7;
  return [[64,cy-40],[128,cy-40],[39,cy+27],[153,cy+27]];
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

export function lotusAt(n:number,f:number){
  if(n<=81)return omenAt(n,f);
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
  return {x:96,y:66.7};
}
export function lotus(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=81)return omen(n,f,ink);
  if(n<=85)return perfume(n,f,ink);
  if(n<=89)return maelstrom(n,f,ink,data);
  if(n<=93)return recitation(n,f,ink,data);
  if(n<=96)return scroll(n,f,ink);
  return saucers(n,f,ink);
}
