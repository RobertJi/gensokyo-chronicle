import {clip,dot,rad,random,ray,spline,tau,type Ink} from '../th12/field.ts';

const arms=[48,96,96,192];
const moves=[
  [96,96,108,107,113,105,96,106,78,110,125],
  [96,96,103,98,80,79,91,101,85,75,81],
  [96,96,116,123,148,119,109,138,121,111,104],
  [96,96,122,126,110,95,89,98,124,110,85],
  [96,96,106,104,103,113,110,117,118,114,133],
  [96,96,114,114,116,125,125,125,126,122,144],
  [96,96,113,113,114,126,126,128,150,149,127],
  [96,96,112,112,112,113,121,124,124,122,112]
];
const heights=[
  [64,59,45,68,45,67,40,74,58,74,56],
  [64,61,47,72,54,45,50,73,54,65,72],
  [64,62,79,60,63,76,40,54,52,59,68],
  [64,63,69,43,48,67,54,79,55,80,39],
  [64,60,78,78,78,58,58,62,76,76,80],
  [64,61,54,54,55,61,61,64,80,80,73],
  [64,59,60,60,60,62,62,70,70,70,68],
  [64,60,58,55,50,50,46,44,44,46,46]
];
export function riverAt(no:number,f:number,data:Uint16Array){
  if(no<=110){
    const count=arms[no-107],span=no===110?50:100,n=600/span;
    const q=f/span+.2,j=Math.floor(q),u=clip((q-j)*2.6),t=u*u*(3-2*u);
    function at(i:number,axis:number){
      const p=4*Math.floor(count*((i+n)%n+.72)/n);
      return i<0?(axis===1?96:64):data[p+axis]/64-90;
    }
    const coord=(a:number)=>at(j-1,a)*(1-t)+at(j,a)*t;
    return {x:coord(1),y:coord(2)};
  }
  const phase=f/(no>=115?78:70)+.35;
  const pos=(v:number[])=>spline([...v,...v.slice(1,7)],phase);
  return {x:pos(moves[no-111]),y:pos(heights[no-111])};
}
function ramp(t:number,r:number){
  return t<=-r?0:t>=r?t:(t+r)*(t+r)/(4*r);
}
function reach(no:number,f:number,ink:Ink,data:Uint16Array,key:number){
  const count=arms[no-107],speed=[3.1,3.1,3.65,5.3][no-107],duration=[56,72,77,52][no-107];
  // Easy 的发射点会转满一圈，后半圈和下一轮重叠；其余难度只转半圈。
  for(let j=0;j<(no===107?count*2:count);j++){
    const late=j>=count,p=4*(j%count),born=data[p]/4+(late?81:0),t=f+3-born;
    if(t<=0||t>=duration+330/speed)continue;
    const at=late?riverAt(no,born,data):{x:data[p+1]/64-90,y:data[p+2]/64-90};
    const a=data[p+3]/10000-(late?0:Math.PI),c=Math.cos(a),s=Math.sin(a);
    const tail=speed*ramp(t-duration,3),len=speed*t-tail;
    const alpha=clip(t/4)*clip((duration+330/speed-t)/5);
    for(const d of [-32,32]){
      const x=at.x+d*c-tail*s,y=at.y+d*s+tail*c,n=2*j+(d>0?1:0);
      dot(ink,119,key+1300+n,x+tail*s,y-tail*c,0,0,alpha*clip((duration-t)/6));
      ink(142,x,y,-len*s,len*c,alpha,key+2000+n);
    }
  }
  const ways=no===107?16:32;
  let p=count*4,k=key+500;
  while(p<data.length){
    const x=data[p++]/64-90,y=data[p++]/64-90;
    for(let i=0;i<(no===110?3:2);i++){
      const a=data[p++]*rad/100,s=data[p++]/100,t=f-data[p++]/4;
      for(let j=0;j<ways;j++)ray(ink,10,k++,x,y,a+j*tau/ways,s,t);
    }
  }
}
function surge(no:number,f:number,ink:Ink,data:Uint16Array,key:number){
  for(let p=0;p<data.length;p+=4){
    const t=f-data[p]/16;
    if(t< -130||t>245)continue;
    const x=data[p+1]/64-90,u=data[p+2]/4096-4,v=data[p+3]/4096;
    if(no<=112){
      dot(ink,0,key+p,x+u*t,64+v*t,u,v,1);
    }else{
      // A suspended band. Match both position and slope to the
      // separately measured flight below the release line.
      const d=ramp(t,6),hold=33+random(p)*26;
      const h=.025*Math.pow(Math.max(0,-t-hold),2);
      const wobble=clip(-t/12)*(random(p+1)-.5)*5;
      dot(ink,0,key+p,x+u*d-h*u*.28,64+v*d-h+wobble,u,v,1);
    }
  }
}
function depths(no:number,f:number,ink:Ink,data:Uint16Array,key:number){
  const gap=no===118?32:48;
  for(let i=0;i<264;i++){
    const t=f+40-data[2*i]/4;
    if(t< -12||t>190)continue;
    const side=i>=132,sgn=Math.floor(i/66)%2?-1:1;
    const a=rad*(2.94*t+23),y=data[2*i+1]+sgn*15.2*Math.cos(a);
    const d=1.165*t+1.6*Math.cos(2*a-1.55);
    for(let j=-1;j<=8;j++){
      const h=y+j*gap;
      if(key===1&&data[2*i+1]+j*gap>83+(i%66)*47)continue;
      dot(ink,0,key+i*12+j+1,side?192-d:d,h,side?-1:1,-sgn*.78*Math.sin(a),1);
    }
  }
  for(let p=528;p<data.length;p+=4){
    const t=f-data[p]/16;
    ray(ink,61,key+4000+p,data[p+1]/64,64,data[p+2]*rad/100,data[p+3]/1000,t);
  }
}
export function river(no:number,f:number,ink:Ink,data:Uint16Array){
  const span=no<=110?600:no<=112?650:no===113?604:no===114?588:662;
  for(let i=0;i<2;i++){
    const t=f-i*span,key=1+i*10000;
    if(no<=110)reach(no,t,ink,data,key);
    else if(no<=114)surge(no,t,ink,data,key);
    else depths(no,t,ink,data,key);
  }
}
