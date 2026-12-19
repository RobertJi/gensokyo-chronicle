import {braids} from '../th08/braids.ts';
import {type Ink,clip,dot,ease,rad,random,ray,spline,tau} from './field.ts';

// The clock of a new volley never replaces shots from the previous one.
// Intervals are in 30 Hz source units, including the weakly observed tails.
const repeats=[500,250,380,190,510,360,266,266,240,720,240,480];
const positions=[
  [[96,64],[67,64],[38,64],[56,47]],
  [[96,64],[126,63]],
  [[96,64],[66,65],[95,57],[122,49]],
  [[96,64],[124,62]]
];
const cadence=(n:number)=>n<17?125:95;
function centre(n:number,i:number){
  const list=positions[n-15],[x,y]=list[i%list.length];
  return {x,y};
}
export function kogasaAt(n:number,f:number){
  if(n>=23)return fanAt(n,f);
  if(n>=19)return rainAt(n,f);
  if(n<=14){
    let i=0;
    while(wave(n,i+1).t<f)i++;
    const p=wave(n,i),q=wave(n,i+1),s=ease((f-p.t-65)/30);
    return {x:p.x+s*(q.x-p.x),y:p.y+s*(q.y-p.y)};
  }
  const part=cadence(n),i=Math.floor(f/part),p=centre(n,i),q=centre(n,i+1);
  const a=ease((f%part-part+27)/22);
  return {x:p.x+(q.x-p.x)*a,y:p.y+(q.y-p.y)*a};
}

// Timestamp, centre, winding direction, phase and angular spacing.
// A shot keeps its bearing when the ball turns into a coloured grain.
const spirals=[
  [[-1.44,95.36,64,-1,-.2,7.113],[106.98,74.15,43.82,1,-33.6,7.113],
   [215.34,51.46,43.71,1,-21.66,7.113],[325.14,76.98,57.22,-1,23.68,7.113]],
  [[15.19,95.81,63.77,-1,-43.6,7.112],[123.76,67.11,57.73,1,-28.3,7.112],
   [234.17,42.45,43.48,1,-7.99,7.112],[342,68.84,55,-1,-25.6,7.112]],
  [[12.84,95.76,63.79,-1,-3,6.447],[122,67,55,1,7,6.447]],
  [[18.51,96.23,63.68,-1,-12.9,6.975],[126.42,69.96,68.23,1,-8.22,6.975],
   [236.46,40.58,66.82,1,11.13,6.975]]
];
function wave(n:number,w:number){
  const list=spirals[n-11];
  const [start,x,y,sign,base,step]=list[w%list.length];
  return {t:start+Math.floor(w/list.length)*list.length*109,x,y,sign,base,step};
}
const radial=[58,64,70.8,85.65,96.35,104.4,109.9,113.9,117.9];
function halo(n:number,f:number,ink:Ink){
  const branches=[2,3,6,8][n-11];
  const speed=n===13?1.4:1;
  for(let w=0;w<8;w++){
    const {t,x,y,sign,base,step}=wave(n,w);
    const age=f-t;
    if(age< -7||age>302)continue;
    for(let j=n===14?-2:0;j<(n===14?110:116);j++){
      const launch=j*.5;
      const h=age-launch;
      if(h<=-5)break;
      const d=(h<17?spline(radial,(h+7)/4):109.9+h-17)-launch
        +(speed-1)*(h<=15?0:h>=19?h-17:(h-15)**2/8);
      if(d>260)continue;
      const rise=clip((h+5)/6);
      const mix=clip((h-15)/6),lemon=clip((h-28)/10),red=clip((h-63)/14);
      for(let k=0;k<branches;k++){
        const a=k*tau/branches+rad*(base+sign*step*j);
        const u=Math.cos(a),v=Math.sin(a);
        const key=50001+1200*w+8*(j+2)+k;
        const px=x+u*d,py=y+v*d;
        dot(ink,6,key,px,py,u,v,rise*(1-mix));
        if(mix===0)continue;
        dot(ink,11,key+12000,px,py,u,v,mix*(1-lemon));
        dot(ink,13,key+24000,px,py,u,v,mix*lemon*(1-red));
        dot(ink,15,key+36000,px,py,u,v,mix*red);
      }
    }
  }
}

function symphony(n:number,f:number,ink:Ink,data:Uint16Array){
  const clock=cadence(n),speed=n<=16?1.25:2.25;
  for(let i=0;i*clock<=f+47;i++){
    const {x,y}=centre(n,i);
    const age=f-clock*i;
    if(age>414)continue;
    const key=50001+i*1800;
    // A pulse is a measured collection of (release time, angle) pairs.
    // The long tail can overlap the next two pulses, even after a seek.
    for(let j=0;j<data[0];j++){
      const offset=1+3*j;
      if(data[offset]!==i%positions[n-15].length)continue;
      const lifetime=age+60-data[offset+1]/16;
      const d=speed*lifetime;
      if(d<=14||d>=295)continue;
      const a=rad*data[offset+2]/128,u=Math.cos(a),v=Math.sin(a);
      dot(ink,6,100001+i*4096+j,x+u*d,y+v*d,speed*u,speed*v,clip((d-14)/14));
    }
    const count=n<17?3:n===17?4:5;
    for(let j=0;j<count;j++){
      const t=age-j*11+8;
      if(t<=0)break;
      const h=tau*j/count+.026*t+.65*i;
      const r=27+72*ease(t/63)-59*ease((t-74)/76);
      const px=x+r*Math.cos(h),py=y+r*Math.sin(h);
      const hit=31+((i+j*3)%5)*19;
      dot(ink,201,key+801+j,px,py,Math.cos(h),Math.sin(h),clip(t/7)*clip((hit+6-t)/8));
      if(n<=15||t<=hit)continue;
      const ways=n===16?1:n===17?3:5;
      const bearing=tau*j/count+.026*hit+.65*i;
      const d=27+72*ease(hit/63)-59*ease((hit-74)/76);
      for(let k=0;k<ways;k++){
        const a=Math.PI/2+(k-(ways-1)*.5)*.38;
        ray(ink,61,key+900+10*j+k,x+d*Math.cos(bearing),y+d*Math.sin(bearing),a,1.57,t-hit);
      }
    }
  }
}

function rainAt(n:number,f:number){
  const drift=n===20?ease((f-350)/39)-ease((f-411)/78):0;
  return {x:96+38*drift,y:80-21*drift};
}
export function rainRadius(n:number,f:number){
  const phase=f/[510,360,266,266][n-19];
  return 85*(1-Math.abs(phase%1-.5)*2);
}
function rain(n:number,f:number,ink:Ink){
  const wide=n>=21;
  const interval=[5.5,3.4,3.3,2.7][n-19];
  for(let i=Math.max(0,Math.floor((f-211)/interval));i*interval<f;i++){
    const t=interval*i,age=f-t;
    const r=rainRadius(n,t),h=i*2.4;
    const p=rainAt(n,t);
    const x=p.x+r*Math.cos(h),y=p.y+r*Math.sin(h);
    const spokes=wide?6:1;
    for(let j=0;j<spokes;j++){
      const a=Math.PI*.5+j*tau/spokes+(wide?.118*Math.sin(i*5):.11*Math.sin(i*2));
      const speed=wide?1+.6*random(i):n===19?2.43:2.78;
      ray(ink,11,50001+9*i+j,x,y,a,speed,age);
    }
    if(wide&&i%7===0)dot(ink,111,62001+i,x,y,0,0,clip(age/6)*clip((27-age)/8));
  }
}

// Each umbrella run is accompanied by two separate fans. Successive
// fans may aim at different gaps. Times are measured in observation ticks.
const fans=[
  [[61.5,95.9,40.5,-2.56,.955],[106.5,96.8,40.9,-8.8,.939],
   [222,84,40.6,-3.15,.95],[267,84,40.6,5.6,.95]],
  [[46.1,96.2,40.2,10.44,.97],[90.7,97,39.6,3.82,.942],
   [208.9,95.6,16.2,6.65,.919],[255.5,96.4,16.5,14.48,.961],
   [370.4,94.3,22.6,9.22,.964],[416.2,95.3,22.7,1.13,.97],
   [532.5,94.4,27.4,4.47,.944],[579,95.2,27.9,-6.32,.967],
   [694,126.6,24.2,.79,.966],[738.4,125.9,24.7,-7.59,.912]],
  [[58.6,96.2,40.2,-.38,.893],[107.2,95.3,40.6,-2.38,.918]],
  [[15.7,96.7,40.2,-9.37,.972],[60.1,97.5,40.7,-1.76,.969],
   [140.1,128.9,61.5,1.07,.969],[184.9,128,61.1,-2.16,.979],
   [264.6,127.1,43.3,2.93,.969],[308.5,126.1,43.5,7.08,.904],
   [388.9,120.6,48.1,10.79,.875],[434,121,48,2,.95]]
];
function fan(n:number,i:number){
  const list=fans[n-23],[t,x,y,a,speed]=list[i%list.length];
  const repeat=Math.floor(i/list.length);
  return {t:t+repeat*(n===26?124:162)*list.length/2,x,y,a,speed};
}
function fanAt(n:number,f:number){
  let i=0;
  while(fan(n,i+1).t<f)i++;
  const p=fan(n,i),q=fan(n,i+1);
  const u=ease((f-p.t-15)/(q.t-p.t-23));
  return {x:p.x+u*(q.x-p.x),y:p.y+u*(q.y-p.y)};
}
function train(n:number,f:number,ink:Ink){
  const hard=n>=25;
  const period=n===26?124:162,delay=n===26?34:69;
  const start=[-12,-27,-12,-22][n-23];
  // Down the two edges in succession, then back up together.
  // In the next pass the opposite side goes first.
  for(let w=0;w*period+start<f;w++)for(let part=0;part<4;part++){
    const up=part>=2;
    const time=f-w*period-start-(up?delay+51:part*delay);
    if(time<=0||time>661)continue;
    const key=50001+(4*w+part)*1600,left=w%2===part%2;
    const x=left?32:160,sign=left?1:-1;
    for(let j=0;j<6;j++){
      const age=time-j*7.7;
      if(age<=0)break;
      const py=up?224-age*4:age*4;
      dot(ink,201,key+j,x,py,sign,0,clip(age/6));
      for(let lane=0;lane<2;lane++){
        const px=x+(lane?12:-12);
        const count=n===23?5:12;
        for(let k=0;k<count;k++){
          const q=key+40+100*j+lane*45+k;
          // Both trains leave their trail behind the canopies. On the
          // return pass the acceleration also points towards the top.
          const release=k*(n===23?8.6:n===26?3.8:3.43);
          const elapsed=age-(n===23?12.9:n===26?4.3:6.7)-release;
          if(elapsed<=0)break;
          const speed=(n===23?2.2:n===26?2.41:2.67)+(2*random(q)-1)*(n===23?.14:n===26?.28:.4);
          const g=n===23?.0066:n===26?.0108:.0091;
          const dist=4*release-(n===24?11.6:14)+elapsed*(speed+g*elapsed);
          const dx=(random(q+813)-.5)*1.14;
          dot(ink,51,q,px+dx*elapsed,up?224-dist:dist,
            dx,(up?-1:1)*(speed+2*g*elapsed),clip(elapsed/5));
        }
      }
      if(!hard||up)continue;
      for(let k=0;k<13;k++){
        const dt=age-3-4.25*k;
        if(dt<=0)break;
        if(j>0)continue;
        for(let m=0;m<6;m++){
          const t=dt-m*6;
          if(t<=0)break;
          dot(ink,50,key+651+j*60+k*6+m,x+t*sign,7+17*k,sign,0,clip(t/6));
        }
      }
    }
  }
  for(let i=0;i<16;i++){
    const {t,x,y,a,speed}=fan(n,i),age=f-t;
    if(age<=0)break;
    if(age>312)continue;
    for(let j=0;j<16;j++)for(let k=0;k<8;k++){
      ray(ink,45,150001+i*150+8*j+k,x,y,rad*a+j*tau/16,speed*(1+.3*k),age);
    }
  }
}

export function kogasa(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=14)return halo(n,f,ink);
  const split=n<=18?1+3*data[0]:0;
  braids(data.subarray(split),f,repeats[n-15],ink);
  if(n<=18)return symphony(n,f,ink,data);
  if(n<=22)return rain(n,f,ink);
  return train(n,f,ink);
}
