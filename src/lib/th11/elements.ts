import {type Ink,random,clip,dot,ease,rad,ray,spline,tau} from '../th12/field.ts';

export function elementsAt(no:number,f:number,data:Uint16Array){
  if(no<=98){
    const i=Math.floor(f/185),p=i%4*18,q=(i+1)%4*18;
    const h=ease((f%185-155)/25);
    return {x:data[p]+.5+(data[q]-data[p])*h,y:data[p+1]+.5+(data[q+1]-data[p+1])*h};
  }
  if(no<=102){
    const t=Math.max(0,f/11-1),i=Math.floor(t);
    function coord(j:number){
      const at=(k:number)=>data[2*Math.min(Math.max(i+k,0),67)+j]/4;
      if(t>67)return (1-ease((t-67)/7))*at(0)+ease((t-67)/7)*96;
      return spline([at(-1),at(0),at(1),at(2)],1+t-i);
    }
    return {x:coord(0),y:coord(1)};
  }
  return {x:96,y:64};
}

// Ten frame samples of the mean spiral, followed by a straight tangent.
// At higher ranks a fast ring and slow ring leave together.
const radii=[
  [31.5,47.8,63.1,77.8,92.3,105.6,119.1,134.2,149.6,165.4,181.3,197.4,214,231,248],
  [30.2,47.6,62.9,77.7,92.2,105.7,119.5,134.7,150.2,165.8,182.1,198.6,215,232,249],
  [29.4,43.5,56.4,69.4,81.4,92.8,104.6,117.2,130.3,144.1,158,172.2,186,201,216],
  [28.3,43.8,57.2,70.7,83.2,95.2,106.6,120,133.9,148.1,162.3,176.7,191,206,221],
  [32,49.3,63.5,78.4,92.7,106.3,120,134.9,150.5,166.2,182,199,216,233,250],
  [32,50,65.5,81.4,96.4,110.7,125.7,141.3,157.7,174.5,191,208,225,242,259],
];
const turns=[0,1,5,10.3,16.2,22.6,28.1,32.4,36,38.8,41.2,43.1,44.8,46.3,47.6];
function poison(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let wave=0;wave*185<=f;wave++){
    const p=wave%4*18,ways=[12,24,24,28][no-95]+wave;
    for(let j=0;j<16;j++){
      const t=f-wave*185-10*j-7,a0=data[p+2+j]/10000;
      if(t<=-7||t>=165)continue;
      for(let h=0;h<(no>=97?2:1);h++){
        const i=no-95+2*h,r=radii[i];
        const value=(arr:number[])=>t>=130?arr[13]+(arr[14]-arr[13])*(t-130)/10:spline(arr,t/10);
        const length=t<0?r[0]+t*((r[1]-r[0])*.05-t*.49):value(r);
        const theta=t<0?0:rad*(value(turns)-(i===2||i===3?Math.min(t,50)*.012:0))*(j%2?-1:1);
        for(let k=0;k<ways;k++){
          const a=a0+tau*k/ways+theta,c=Math.cos(a),s=Math.sin(a);
          dot(ink,j%2?1:3,1+wave*1400+j*72+36*h+k,data[p]+.5+c*length,data[p+1]+.5+s*length,
            c,s,clip((t+7)/5)*clip((165-t)/10));
        }
      }
    }
  }
}

const small=[[3.5],[2.25,3.5],[2.07,3.13,4.19],[2.11,3.2,4.28]];
function undine(no:number,f:number,ink:Ink,data:Uint16Array){
  // Align the capture's effective step with the repeating 11-frame bursts.
  f*=.9969;
  const ways=[16,16,20,24][no-99];
  for(let i=0;i<75;i++){
    const t=f-11*(i+1);
    if(t<=0||t>124)continue;
    const {x,y}=elementsAt(no,f-t,data);
    for(let j=0;j<small[no-99].length;j++){
      const s=small[no-99][j];
      for(let k=0;k<ways;k++)ray(ink,0,1+i*72+24*j+k,x,y,Math.PI/2+tau*k/ways,s,t);
    }
  }
  for(let i=0;i<7;i++){
    const p=136+18*(i%6),t=f-i*125;
    if(t<0||t>215)continue;
    const count=no<101?1:14;
    for(let j=0;j<4;j++){
      const age=t-11-j*10;
      if(age<=0||age>166)continue;
      const {x,y}=elementsAt(no,f-age,data),a=data[p+j]*rad/100;
      const speeds=no<101?[2]:no===101?[1.5,2]:[1.67,2.33,3];
      for(let h=0;h<speeds.length;h++){
        for(let k=0;k<count;k++)ray(ink,68,6000+i*200+j*42+h*14+k,x,y,a+tau*k/count,speeds[h],age);
      }
    }
    for(let j=0;j<14;j++){
      const age=t-44-5*j;
      if(age<=0||age>=86)continue;
      const {x,y}=elementsAt(no,f-age,data);
      const measured=Array.from(data.slice(p+4,p+18)).map(a=>a/100);
      const mid=measured.slice().sort((a,b)=>a-b)[7];
      const phase=measured.slice(Math.max(0,j-2),j+3).map(a=>mid+Math.max(-8,Math.min(8,a-mid)))
        .sort((a,b)=>a-b)[j===0||j===13?1:2];
      for(let k=-1;k<=1;k++){
        if(no===99&&k)continue;
        const a=(phase+k*(26-1.55*j))*rad,c=Math.cos(a),s=Math.sin(a),r=3.75*age-12;
        ink(140,x+c*r,y+s*r,24*c,24*s,clip(age/4)*clip((86-age)/6),8100+i*50+3*j+k);
      }
    }
  }
}

function stone(no:number,f:number,ink:Ink,data:Uint16Array){
  const period=[150,95,60,45][no-103],step=[60,25,20,15][no-103];
  for(let i=0;i*period<=f;i++){
    const p=1+(i%data[0])*4;
    const t=f-data[p]/64-Math.floor(i/data[0])*period*data[0];
    if(t<=0||t>=244)continue;
    for(let j=0;j<10;j++){
      const a=data[p+1]*rad/100+j*tau/10;
      for(let k=0;k<6;k++)ray(ink,5,1+60*i+6*j+k,96,72,a,(data[p+2]+k*data[p+3])/10000,t);
    }
  }
  for(let i=0;i*step<=f;i++){
    const t=f-i*step-26;
    if(t<=0||t>128)continue;
    for(let j=0;j<11;j++)ray(ink,0,2000+i*11+j,160,56,80.5*rad+j*tau/11,2,t);
  }
  // The silver knives start as a circular fan. They slow before bending
  // together, with a shared second velocity and no discontinuous turn.
  for(let i=0;i<10;i++){
    const t=f-(no===103?41:16)-i*85;
    if(t<0||t>215)continue;
    const count=no===103?12:no===104?16:20;
    const h=Math.min(30,t),r=4*h-h*h/15;
    const aim=rad*(66+9*Math.sin(i*1.31)),s=no===103?1.7:2.4;
    const q=Math.max(0,t-36),turn=Math.min(13,q),d=s*turn*(2*q-turn)/26;
    for(let j=0;j<count;j++){
      const a=tau*j/count,c=Math.cos(a),b=Math.sin(a);
      const heading=a+Math.atan2(Math.sin(aim-a),Math.cos(aim-a))*ease((t-29)/12);
      dot(ink,108,3000+i*20+j,32+r*c+d*Math.cos(aim),56+r*b+d*Math.sin(aim),
        Math.cos(heading),Math.sin(heading),clip(t/4)*clip((215-t)/8));
    }
  }
  metal(no,f,ink);
  wood(no,f,ink);
}
export function stoneAim(f:number){
  return {x:97+17*Math.sin(f*.013),y:184+5*Math.sin(f*.021)};
}
// 土：每轮连打五次，每次两颗大弹，分在自机左右四十度。
// 它们减速停下，再慢慢朝那时的自机落过去。
function metal(no:number,f:number,ink:Ink){
  const period=[250,200,175,160][no-103],first=no===103?66:26;
  for(let wave=0;first+wave*period<f;wave++)for(let j=0;j<5;j++){
    const born=first+wave*period+20*j,t=f-born;
    if(t<=0||t>400)continue;
    const p=stoneAim(born),aim=Math.atan2(p.y-38,p.x-65),key=5000+wave%8*20+j*2;
    for(let k=0;k<2;k++){
      const a=aim+(k?-1:1)*(.73+.12*(random(wave*9+j)-.5)),h=Math.min(t,70),r=3.2*h*(1-h/140);
      const x=65+r*Math.cos(a),y=38+r*Math.sin(a),s=Math.max(0,t-70),v=3.2*Math.max(0,1-t/70);
      if(!s){dot(ink,63,key+k,x,y,v*Math.cos(a),v*Math.sin(a),clip(t/6));continue}
      const q=stoneAim(born+70),b=Math.atan2(q.y-y,q.x-x),d=.0035*s*s;
      dot(ink,63,key+k,x+d*Math.cos(b),y+d*Math.sin(b),.007*s*Math.cos(b),.007*s*Math.sin(b),clip((400-t)/10));
    }
  }
}
// 木：八个方向各放出一小排并行的绿叶，每排偏向同一侧，合起来像风车。
function wood(no:number,f:number,ink:Ink){
  const period=[134,96,80,80][no-103],row=no-101;
  for(let wave=0;6+wave*period<f;wave++){
    const t=f-6-wave*period;
    if(t>210)continue;
    for(let k=0;k<8;k++)for(let j=0;j<row;j++){
      const q=k*17+j*3+wave*5,speed=1.35*(.8+.42*random(q));
      const a=(43+45*k+11*Math.sin(wave*2.3)+16*(random(q+1)-.5))*rad,u=Math.cos(a),v=Math.sin(a);
      const side=(-6+32*(j+.6*random(q+2))/Math.max(1,row-1))*ease(t/16),far=speed*t+14*ease(t/12);
      dot(ink,12,6000+wave%8*50+k*5+j,128+far*u+side*v,40+far*v-side*u,speed*u,speed*v,clip(t/6));
    }
  }
}
export function elements(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=98)return poison(no,f,ink,data);
  if(no<=102)return undine(no,f,ink,data);
  return stone(no,f,ink,data);
}
