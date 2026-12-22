import {clip,dot,ease,rad,tau,type Ink} from '../th12/field.ts';

const turns=[90,115,147,205,270,333,445,475,627,705,788,830];

export function rosesAt(no:number,f:number,data:Uint16Array){
  if(no===175)return {x:92.43,y:63.71};
  let i=0;
  while(i<turns.length-2&&f>turns[i+1])i++;
  const u=clip((f-turns[i])/(turns[i+1]-turns[i]));
  const at=(k:number)=>(data[2*i+k]*(1-u)+data[2*i+k+2]*u)/128;
  return {x:at(0),y:at(1)};
}

export function philosophy(f:number,ink:Ink,data:Uint16Array,light?:{x:number,y:number}){
  if(f<115){
    const r=2*f-11.7;
    for(let i=0;i<32;i++){
      const a=i*tau/32;
      dot(ink,137,i+1,92.4+r*Math.cos(a),63.7+r*Math.sin(a),0,0,clip((f-5.85)/5));
    }
  }
  // Each point falls in a straight line. Only its size and colour
  // depend on the moving light, so the stem never jumps between rows.
  const p=light??rosesAt(174,f<460?Math.min(445,f):Math.max(475,f),data);
  function point(id:number,key:number,x:number,y:number,alpha:number){
    const amount=ease((55-Math.hypot(p.x-x,p.y-y))/13)*ease((f-71)/10);
    dot(ink,id,key,x,y,amount,key*2.4,alpha);
  }
  if(f<461){
    const alpha=clip((460-f)/9);
    for(let i=3;i<70;i++){
      if(i%5===2)continue;
      const y=f-1.52-6.5*i;
      if(y< -20||y>244)continue;
      for(let k=0;k<6;k++)point(216,50+i*6+k,(536.95-4*i)%32+32*k,y,alpha);
    }
  }
  if(f<460)return;
  if(f>=1196){
    const t=f-1196;
    // Two interleaved families of rectangles. The colour transition travels
    // through the points with the moving light, independent of the drift.
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const x=(i*48+24+t*.5)%240-24,y=(j*48+24+t*.5)%240-12;
      for(let k=0;k<4;k++){
        const key=4000+i*64+j*8+2*k;
        point(218,key,x+12*k,y,clip(t/10));
        if(k)point(218,key+1,x,y+12*k,clip(t/10));
      }
    }
    return;
  }
  for(let i=0;i<114;i++){
    if(i%6>=4)continue;
    for(let k=0;k<7;k++){
      if(k<6)point(217,1200+i*7+k,(272.55-4*i)%32+32*k,701.49+6.5*i-f,clip((1196-f)/8));
      point(217,2100+i*7+k,666.1+6.5*i-f,(25.93+4*i)%32+32*k,clip((1196-f)/8));
    }
  }
}

function underground(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<106;i++){
    const fast=i>=11,age=f-(i>=60?1630+15*(i-60):i>=31?1070+19.3*(i-31):fast?520.05+27.5*(i-11):-36.45+50*i);
    const r=age*(fast?1.5:1);
    if(r<0||r>245)continue;
    const count=i>=60?36:fast?48:64,blue=i%2===(fast?1:0);
    const alpha=clip(age/5)*clip(((i<11?520:i<31?1070:i<60?1630:2300)-f)/7);
    if(!alpha)continue;
    const angle=(blue?6*f+(fast?74:174):-6*f-(fast?77:177))*rad;
    const reach=31+Math.max(0,1-r/74)*10;
    const phase=data[i%data.length]/10000;
    for(let k=0;k<count;k++){
      const a=(tau*k+phase)/count;
      const diff=Math.acos(Math.min(1,Math.max(-1,Math.cos(a-angle))));
      const bloom=ease((reach*rad-diff)/(16*rad));
      dot(ink,blue?216:218,1+i*64+k,92.43+r*Math.cos(a),63.71+r*Math.sin(a),bloom,k*2.4+i*1.7,alpha);
    }
  }
}

export function roses(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no===174)return philosophy(f,ink,data);
  return underground(f,ink,data);
}
