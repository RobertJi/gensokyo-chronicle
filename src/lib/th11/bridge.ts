import {type Ink,clip,ease,spline,ray,dot,tau,rad} from '../th12/field.ts';

function swap(f:number,period:number,d:number){
  const k=Math.floor(f/period);
  return (k%2?-1:1)*(1-2*ease((f%period-period+d)/d));
}
export function bridgeAt(no:number,f:number,data:Uint16Array){
  if(no<=14)return {x:96+(no===11?48:64)*swap(f,240,17),y:no===11?64:112};
  if(no<=18){
    const p=(f-18)/45,j=Math.floor(p);
    const axis=(k:number)=>{
      const at=(l:number)=>data[(Math.max(0,l)%12)*3+k]/4;
      const s=ease(p-j);
      return at(j)*(1-s)+at(j+1)*s;
    };
    return {x:axis(0),y:axis(1)};
  }
  if(no<=22)return {x:96+48*swap(f,no===22?121:196,16),y:64};
  return {x:96,y:96};
}
function green(f:number,ink:Ink,data:Uint16Array){
  const wave=Math.floor(f/240),t=f%240;
  for(let i=0;i<data.length;i+=3){
    if(Math.floor(data[i]/240)!==wave%3)continue;
    const age=t-data[i]%240;
    dot(ink,62,1+i+wave*2000,data[i+1]/4,data[i+2]/4,0,0,clip(Math.min(t,age+5)/6)*clip((240-t)/9));
  }
}
function blossom(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let wave=0;wave<=f/540;wave++){
    const t=f-540*wave;
    for(let j=0;j<12;j++){
      const dt=t-18-45*j;
      if(dt<=0||dt>295)continue;
      const x=data[j*3]/4,y=data[j*3+1]/4,a=data[j*3+2]/10000-Math.PI;
      const ways=[1,1,2,6][no-15];
      if(dt<80)for(let k=0;k<ways;k++)ray(ink,132,100+1000*wave+j*7+k,x,y,a+tau*k/ways,4,dt);
      if(j>=4&&no!==15&&no!==18){
        const count=no===17?16:8;
        for(let k=0;k<count;k++)ray(ink,62,400+1000*wave+j*20+k,x,y,.1+tau*k/count,1,dt);
      }
    }
    for(let i=39;i<data.length;i+=3){
      const age=t-data[i];
      if(age<=0||age>=158)continue;
      const r=4.14*ease(age/8),fade=clip(age/7)*clip((158-age)/11);
      for(let j=0;j<5;j++){
        const a=tau*(j/5-.25),u=Math.cos(a),v=Math.sin(a);
        dot(ink,201,10000+wave*10000+i*2+j,data[i+1]/4+u*r,data[i+2]/4+v*r,
          a,age,fade);
      }
    }
  }
}
function sparrow(no:number,f:number,ink:Ink,data:Uint16Array){
  const period=no===22?121:196,stop=no===22?80:160;
  const count=no===19?16:32,gap=[30,20,10,5][no-19];
  const waves=no===22?6:4,perWave=Math.ceil(stop/gap);
  for(let wave=0;wave*period<=f;wave++){
    const dt=f-wave*period;
    if(dt>310)continue;
    const x=wave%2?48:144;
    const w=wave%waves;
    for(let t=0;t<stop&&t<dt;t+=40){
      const slot=waves*perWave+2*(stop*w+t)/40;
      const aim=data[slot]/10000-1,lag=data[slot+1]/1000;
      for(let k=0;k<6;k++)ray(ink,132,10000+wave*100+t+k,192-x,64,tau*k/6+aim,2,dt-lag-t);
    }
    for(let t=0;t<stop;t+=gap){
      const age=dt-t-[5.78+.16*w,7.12+.18*w,7.43+.21*w,7.46-.13*w][no-19];
      if(age<=0)break;
      const phase=(data[w*perWave+t/gap]/10000-Math.PI)/count;
      for(let k=0;k<count;k++)ray(ink,28,20000+wave*1000+t/gap*count+k,x,64,phase+tau*k/count,no===19?2.27:2.5,age);
    }
  }
}
// Recorded aim samples, one per two seconds. Seven-way fans are
// unwrapped modulo one spoke to avoid spurious turns.
const nailAngles=[
  [127,127,117,114,110,105,98,91,91,85,86,70,66,84,112],
  [130,131,118,117,108,101,84,69,57,57,67,73,92,108,125],
  [127,129,121,118,112,109,108,99,92,85,76,62,57,61,70],
  [124,124,114,106,100,90,78,59,56,64,77,88,88,92,111],
];
function nails(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let cycle=0;cycle<=f/561;cycle++){
    const dt=f-561*cycle;
    for(let i=0;i<data.length;i+=5){
      const t=dt-data[i];
      if(t<=0||t>490)continue;
      const u=data[i+3]/10000-2,v=data[i+4]/10000-2;
      dot(ink,119,30000+cycle*10000+i/5,data[i+1]/128-8+u*t,data[i+2]/128-8+v*t,
        u,v,clip(t/6)*clip((490-t)/8));
    }
  }
  const ways=no>=25?7:1;
  const times=no===24||no===26?2.5:5;
  for(let j=Math.max(0,Math.floor((f-60)/times));j*times+8<f;j++){
    const t=f-j*times-8;
    const target=spline(nailAngles[no-23],j*times/60);
    const a=target*rad+Math.sin(j*.31)*.027;
    for(let k=0;k<ways;k++)ray(ink,95,1+j*7+k,96,96,a+tau*k/ways,4,t);
  }
}
export function bridge(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=14)return green(f,ink,data);
  if(no<=18)return blossom(no,f,ink,data);
  if(no<=22)return sparrow(no,f,ink,data);
  nails(no,f,ink,data);
}
