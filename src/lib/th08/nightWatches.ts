import type { Ink } from './motion.ts';
import { clip,deg,dot,turn } from './four.ts';

// The first four watches share a centre, but not a radial clock. Units
// are half-field pixels and 30 Hz frames, including the extended waves.
export const midnight=[
  [48,121,6,17,1],[64,121,6,17,1],[64,115,4.5,20,1.5],[64,105,4,20,2]
];
export const dawn=[[8,7.5,9.25,-.95],[12,5.5,9.5,-1.19],[14,5.5,10.5,-3.26],[15,5,10,-.46]];
export function radius2(n:number,t:number){
  const a=t-24;
  return n<=1?23.26+a*(.982-a*(.00014+.0000056*a)):
    n===2?34.54+a*(1.478-a*(.00018+.000010*a)):46+a*(1.98-a*(.00034+.000019*a));
}
export function radius3(t:number){
  // Measured radii at five-frame intervals. Use a common tangent at
  // every join, including the handoff to the last outward segment.
  const r=[4.9,10,16.45,24.1,32.75,42.2,52.25,62.8,73.9,85.45,97.4,109.65,122.2,135,148,161.2];
  if(t<0)return 10+t*1.15;
  if(t>=65)return 148+(t-65)*2.63;
  const i=1+Math.floor(t/5),f=t/5-i+1,d=r[i+1]-r[i];
  const a=(r[i+1]-r[i-1])*.5,b=(r[i+2]-r[i])*.5;
  return r[i]+f*(a+f*(3*d-2*a-b+f*(a+b-2*d)));
}

function fan(ink:Ink,id:number,key:number,count:number,r:number,a:number,speed:number,spin:number,alpha:number){
  if(r>164 || r<0 || alpha<=0)return;
  const w=spin*deg*r;
  for(let j=0;j<count;j++){
    const h=deg*(a+j*360/count),u=Math.cos(h),v=Math.sin(h);
    dot(ink,id,key+j,96+r*u,112.25+r*v,speed*u-w*v,speed*v+w*u,alpha);
  }
}

function first(n:number,f:number,ink:Ink){
  for(let i=0;i<5;i++){
    const t=f-i*198+(n===0?19.76:18.76);
    if(t<=0||t>328)continue;
    for(let j=0;j<28;j++){
      const r=t-6*j;
      const phase=(n===3?.37:2.8)-2.4*(1-clip(r/33))**1.6;
      fan(ink,10,1+i*1600+j*56,56,r,phase,1,0,clip(r/6));
    }
  }
  // The bright warning at each side of the wheel splits off smaller rounds.
  for(let i=0;i<5;i++)for(let k=0;k<2;k++){
    const left=k===0,sign=left?1:-1;
    const t=f-i*198-115;
    if(t<=0||t>250)continue;
    const x=96-sign*47;
    for(let j=0;j<4+2*n;j++){
      const age=t-j*6;
      if(age<=0)break;
      const s=turn(age-24,3);
      const a=deg*(36+(j%3-1)*5),u=sign*1.8*Math.cos(a),v=1.8*Math.sin(a);
      dot(ink,65,20001+i*40+k*18+j,x+s*u,112+s*v,u,v,clip(age/5));
    }
  }
}

function second(n:number,f:number,data:Uint16Array,ink:Ink){
  const [count,period,step,total]=midnight[n];
  for(let wave=0;wave*period<f+24;wave++){
    for(let j=0;j<total;j++){
      const t=f+24-period*wave-j*step;
      if(t<=0||t>182)continue;
      const coefficient=data[(wave%3)*total+j];
      const sign=coefficient>=32768?-1:1;
      const a=sign*.3*t+(coefficient%32768)/1024;
      const r=radius2(n,t),dr=radius2(n,t+.5)-radius2(n,t-.5);
      fan(ink,10,1+wave*1400+j*64,count,r,a,dr,sign*.3,clip(r/8));
    }
  }
}

function third(n:number,f:number,data:Uint16Array,ink:Ink){
  const [count,step,lead,base]=dawn[n];
  for(let j=Math.max(0,Math.floor((f-65)/step));j*step<f+lead+8;j++){
    const t=f+lead-j*step;
    const r=radius3(t),dr=radius3(t+.5)-radius3(t-.5);
    const index=(j%(data.length/2))*2;
    const speed=data[index]/4096,phase=data[index+1]/256;
    for(const side of [-1,1]){
      const angle=base+side*(phase+speed*t);
      fan(ink,side>0?15:10,1+j*32+(side>0?16:0),count,r,angle,dr,side*speed,clip((t+8)/5));
    }
  }
}
function fourth(n:number,f:number,ink:Ink){
  const count=[48,56,60,64][n];
  for(let wave=0;wave*42<f+17;wave++){
    const t=f-wave*42-[9.06,6.56,10.06,9.06][n];
    if(t>60)continue;
    const sign=wave%2?-1:1;
    const phase=(wave%2?[-3.02,-.84,-2.99,.72]:[.65,.68,-2.34,.67])[n];
    for(let k=0;k<12;k++){
      const a=t-k;
      if(a< -23||a>46)continue;
      const along=-38-3.15*(a+10)+6.95*turn(a+10,4.1);
      const side=4*sign*clip((turn(a+22,1)-turn(a+12,1))/10);
      const speed=-3.15+6.95*clip((a+14.1)/8.2);
      for(let j=0;j<count;j++){
        const h=deg*(phase+j*360/count),u=Math.cos(h),v=Math.sin(h);
        dot(ink,10,1+wave*780+64*k+j,96+along*u+side*v,112.25+along*v-side*u,
          u*speed,v*speed,clip((a+23)/4));
      }
    }
  }
  for(let wave=0;wave*30+99<f;wave++){
    const age=f-wave*30-99;
    if(age>173)continue;
    for(let j=0;j<=4;j++){
      const a=j*Math.PI/4;
      const t=age-j*5;
      if(t<=0)continue;
      const x=96-53*Math.cos(a),y=112+45*Math.sin(a);
      const h=Math.atan2(224-y,172+16*Math.sin(wave*.72)-x);
      const s=turn(t-9,4),speed=1.95+.18*n;
      const u=speed*Math.cos(h),v=speed*Math.sin(h);
      dot(ink,135,20001+wave*8+j,x+u*s,y+v*s,u,v,clip(t/6));
    }
  }
}

// A local straight flight through the coloured haze fixes the angle and
// radial speed of a longer rotating stream, including its hidden launch.
function last(n:number,f:number,data:Uint16Array,ink:Ink){
  for(let i=0;i<data.length;i+=5){
    const age=f-(data[i]/16-90);
    if(age<=0)break;
    const r=age*data[i+1]/4096;
    if(r>191)continue;
    const w=(data[i+3]-32768)/1000000;
    const a=data[i+2]/10000+w*age;
    const u=Math.cos(a),v=Math.sin(a),dr=data[i+1]/4096;
    dot(ink,data[i+4],1+i/5,96+u*r,72+v*r,u*dr-v*r*w,v*dr+u*r*w,clip(age/5));
  }
  // At 21.4 seconds the colour sequence resolves into a mixed release.
  // Keep the purple seals in flight when the five new layers enter.
  const kinds=[65,23,57,12,15,0],pulses=[9,6,9,7,6,6];
  for(let i=0;i<kinds.length;i++){
    const step=pulses[i],ways=(i===0?5:6)+n;
    for(let j=0;j*step<f-562-1.8*i;j++){
      const h=f-562-1.8*i-j*step;
      const speed=[1.78,1.12,1.48,1.82,2.32,2.02][i]+.12*Math.sin(j*2.71+i);
      const r=h*speed;
      if(r>192)continue;
      const omega=(i%2?1:-1)*.006;
      for(let k=0;k<ways;k++){
        const a=(k/ways+i*.071+j*.098)*Math.PI*2+h*omega+.03*Math.sin(j+k*.45);
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,kinds[i],12001+i*500+j*10+k,96+r*u,72+r*v,
          speed*u-r*omega*v,speed*v+r*omega*u,clip(h/7));
      }
    }
  }
}

export function watchField(no:number,t:number,data:Uint16Array,ink:Ink){
  const f=t*30,n=no%4;
  if(no<=175)first(n,f,ink);
  else if(no<=179)second(n,f,data,ink);
  else if(no<=183)third(n,f,data,ink);
  else if(no<=187)fourth(n,f,ink);
  else last(n,f,data,ink);
}
