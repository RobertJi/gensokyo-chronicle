import {braids} from '../th08/braids.ts';
import {type Ink,clip,dot,ease,rad,random,ray,tau} from './field.ts';

// The clock of a new volley never replaces shots from the previous one.
// Intervals are in 30 Hz source units, including the weakly observed tails.
const repeats=[420,420,210,315,500,250,380,190,510,360,266,266,240,720,240,480];
const positions=[
  [[96,64],[74,44],[91,34],[77,58]],
  [[96,64],[67,57],[44,43],[69,54]],
  [[96,64],[67,55]],
  [[96,64],[70,69],[40,66]],
  [[96,64],[67,64],[38,64],[56,47]],
  [[96,64],[126,63]],
  [[96,64],[66,65],[95,57],[122,49]],
  [[96,64],[124,62]]
];
const cadence=(n:number)=>n<15?105:n<17?125:95;
function centre(n:number,i:number){
  const list=positions[n-11],[x,y]=list[i%list.length];
  return {x,y};
}
export function kogasaAt(n:number,f:number){
  if(n>=23)return {x:96,y:38};
  if(n>=19)return rainAt(n,f);
  const part=cadence(n),i=Math.floor(f/part),p=centre(n,i),q=centre(n,i+1);
  const a=ease((f%part-part+27)/22);
  return {x:p.x+(q.x-p.x)*a,y:p.y+(q.y-p.y)*a};
}

function halo(n:number,f:number,ink:Ink){
  const branches=[2,3,6,8][n-11];
  const speed=n===13?1.4:1;
  const pitch=[3.68,3.68,3.66,3.59][n-11];
  const spin=[10.27,10.45,9.27,10.46][n-11];
  const offset=[81,-19,-26,-22][n-11];
  const gap=n===14?10:0;
  for(let w=0;105*w+gap<=f;w++){
    const age=f-w*105-gap;
    if(age>274)continue;
    const {x,y}=centre(n,w);
    const sign=w%2?-1:1;
    for(let j=0;j<135;j++){
      const launch=j*.5;
      const t=age-launch;
      if(t<0)break;
      const start=71-launch,dr=spin/pitch;
      const change=11+launch*.121;
      const dt=t-change;
      const coast=dt<=-2?0:dt>=2?dt:(dt+2)**2/8;
      const d=start+t*dr+(speed-dr)*coast;
      for(let k=0;k<branches;k++){
        const a=k*tau/branches+rad*sign*(offset+pitch*start-spin*(launch+gap));
        const u=Math.cos(a),v=Math.sin(a);
        const key=50001+1200*w+8*j+k;
        const px=x+u*d,py=y+v*d;
        const rise=clip(t/6);
        // The round marker changes to a grain at the outer rim.
        // Layer both shapes during the transition to avoid a one-frame cut.
        const mix=clip((dt+3)/7);
        dot(ink,6,key,px,py,u,v,rise*(1-mix));
        if(j%2===1||dt< -3)continue;
        const lemon=clip((dt-28)/13),red=clip((dt-60)/15);
        dot(ink,11,key+12000,px,py,u,v,rise*mix*(1-lemon));
        dot(ink,13,key+24000,px,py,u,v,rise*mix*lemon*(1-red));
        dot(ink,15,key+36000,px,py,u,v,rise*mix*red);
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
      if(data[offset]!==i%positions[n-11].length)continue;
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

function train(n:number,f:number,ink:Ink){
  const hard=n>=25;
  const period=n===26?121:161,delay=n===26?34:69;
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
        const px=x+(lane?16:-16);
        const count=n===23?5:n===24?11:9;
        for(let k=0;k<count;k++){
          const q=key+40+100*j+lane*45+k;
          const release=k*(n===23?5.4:4.4),elapsed=age-release;
          if(elapsed<=0)break;
          const speed=(up?-1:1)*(n===23?1.61+random(q)*.77:1.52+random(q)*1.73);
          const g=n===23?0:.008;
          const y0=up?224-4*release:4*release;
          if(up&&g>0&&speed*speed>4*g*(y0+28)&&speed+2*g*elapsed>0)continue;
          const dx=(random(q+813)-.5)*(n===23?1.5:.95);
          dot(ink,51,q,px+dx*elapsed,y0+elapsed*(speed+g*elapsed),
            dx,speed+2*g*elapsed,clip(elapsed/6));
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
  const ways=n===23?12:n===26?20:16;
  for(let i=0;i<20;i++){
    const age=f-([61,45,60,16][n-23]+45*i);
    if(age<=0)break;
    if(age>269)continue;
    for(let j=0;j<ways;j++)for(let k=0;k<10;k++){
      const a=Math.PI/2+.22*Math.sin(i*2)+j*tau/ways;
      ray(ink,45,150001+i*300+12*j+k,96,38,a,1+.119*(9-k),age);
    }
  }
}

export function kogasa(n:number,f:number,ink:Ink,data:Uint16Array){
  const split=n>=15&&n<=18?1+3*data[0]:0;
  braids(data.subarray(split),f,repeats[n-11],ink);
  if(n<=14)return halo(n,f,ink);
  if(n<=18)return symphony(n,f,ink,data);
  if(n<=22)return rain(n,f,ink);
  return train(n,f,ink);
}
