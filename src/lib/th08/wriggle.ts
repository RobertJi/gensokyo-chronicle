import type { Ink } from './motion.ts';

// Stage 1. Units are 192 × 224 cells and 30 Hz source frames. Evaluate
// positions at fractional times, including when seeking into the extension.
const rad=Math.PI/180;
const limit=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(t:number)=>limit(t)*(2-limit(t));
const meteors=[
  [[95.93,64.02,5.893,.602,.961],[66.05,63.25,5.886,-.439,-.971],
   [95.8,59.45,5.887,-.72,0],[124.92,52.86,5.867,.256,.975]],
  [[95.96,64.04,7.061,.718,1.52],[66.13,61.81,7.053,-.716,-1.521],
   [94.78,53.31,7.062,4.68,0],[117.77,34.07,7.06,.438,1.543]]
];
const ringPhase=[[.33,5.55,.29,-2.68,2.09,5.2],[3.014,-3.018,1.973,5.441,-3.576,2.4]];
const second=[[155.7,60],[144,26],[144,26],[156,60]];
// Aim at the recorded player's column at release, not the demo crane.
const targets=[
  [88,94,101,106,154,188,182],
  [87,88,95,98,109,139,186,184,167],
  [87,86,92,94,98,98,106,113,118,156,188,186,180,166],
  [83,84,82,85,86,88,91,90,94,93,93,98,101,108,109,106,
   110,112,112,115,115,119,118,118,123,125,125,124,130,134,135,136,150]
];
function base(no:number,wave:number){
  if(no<=2)return meteors[no-1][wave%4];
  if(!wave)return [96,64];
  const [x,y]=second[no-3];
  return [wave%2 ? x : 192-x,y];
}
function rotate(cx:number,cy:number,a:number,x:number,y:number,u:number,v:number){
  const c=Math.cos(a),s=Math.sin(a);
  return [cx+c*x-s*y,cy+s*x+c*y,c*u-s*v,c*v+s*u];
}

// P1. The head deposits stationary beads, which change colour and peel
// away in order. The large rings fire from the *next* boss position.
function meteorField(no:number,f:number,ink:Ink,coefficients?:Uint16Array){
  const hard=no===1;
  for(let wave=0;wave*100<=f;wave++){
    const now=f-wave*100;
    if(now>201)continue;
    const [cx,cy,step,phase,bend]=base(no,wave);
    const count=(hard?8:11)+(bend===0?2:0);
    for(let arm=0;arm<count;arm++){
      const a=phase*rad+arm*2*Math.PI/count;
      for(let j=1;j<=35;j++){
        const age=now-3*j;
        if(age<0)break;
        const turn=bend*rad*j,r=step*j*(turn?Math.sin(turn)/turn:1);
        const angle=a+turn;
        const [x,y]=rotate(cx,cy,angle,r,0,0,0);
        if(x< -4||x>196||y< -4||y>228)break;
        if(age>=96)continue;
        const key=(wave*13+arm)*36+j;
        const fly=Math.max(0,age-60);
        const fit=coefficients?.[key];
        const drift=fit ? (fit-41)/2000 : .016*Math.sin(j*1.17+arm*2.41+wave*3.1);
        const [px,py,u,v]=rotate(x,y,angle+turn,-.8*ease(fly/9),drift*fly*fly,
          -.8*2/9*limit(1-fly/9),2*drift*fly);
        const alpha=limit(age/3)*limit((96-age)/5);
        ink(age<60?1:0,px,py,u,v,alpha,key,age<60?undefined:limit(fly/3));
      }
    }
  }
  for(let k=0;k*50+95<=f;k++){
    const age=f-95-k*50;
    if(age<=0||age>212)continue;
    const [x,y]=base(no,1+Math.floor(k/2));
    const phase=ringPhase[no-1][k%6];
    const first=hard?(k%2?4:5):(k<2?3:4);
    const speeds=hard?[2.49,1.99,1.245]:[2.977,2.483,1.983,2.158,1.325];
    for(const [layer,speed] of speeds.entries()){
      const fan=layer>=speeds.length-2;
      const offset=fan?0:-3*layer;
      for(let j=0;j<32;j++){
        if(fan && (j<first||j>first+(hard?6:8)))continue;
        const a=(phase+offset+j*11.25-.5)*rad;
        const u=Math.cos(a)*speed,v=Math.sin(a)*speed;
        ink(60,x+u*age,y+v*age,u,v,limit(age/4),5001+(k*5+layer)*32+j);
      }
    }
  }
}

// P2. A radial brake, a sideways slide and a straight flight back
// through the fan. Preserve orientation through both turning points.
function fireflyField(no:number,f:number,ink:Ink){
  const count=no<5?2:4;
  for(let wave=0;wave*270+30<=f;wave++){
    const now=f-30-270*wave;
    const [cx,cy]=base(no,wave);
    for(let j=0;j<40;j++){
      const age=now-4.5*j;
      if(age<0)break;
      if(age>355)continue;
      const sweep=5.625*(1.03**j-1)/.03;
      const phase=sweep*(wave%2+1);
      // The shorter straight fans point upwards before sweeping through
      // the field. They share a launch clock, not the braking arms' speed.
      const wide=no>=5;
      for(let lane=0;lane<(no===3?1:no===6?3:2);lane++){
        const speed=lane===2?2:wide && !lane?2.2:no===6?1.25:1.2;
        const rays=wide?(lane?4:3):2;
        const turn=lane ? -(2-wave%2)*sweep : phase;
        for(let i=0;i<rays;i++){
          const a=rad*(270+turn+(i-(rays-1)/2)*45);
          const u=speed*Math.cos(a),v=speed*Math.sin(a);
          const dt=age+.55;
          ink(12,cx+dt*u,cy+dt*v,u,v,limit(age/3),5001+((wave*40+j)*3+lane)*4+i);
        }
      }
      for(let inner=0;inner<=Number(no===6);inner++){
        const r=inner?45:79;
        const x=r*ease(age/45)-Math.max(0,age-90)*1.4,y=-32*ease(age/45-1);
        const u=r*2/45*limit(1-age/45)-1.4*limit((age-88)/2);
        const v=-64/45*limit(2-age/45)*limit((age-43)/2);
        for(let i=0;i<count;i++){
          const a=rad*(90+phase+inner*15+i*360/count);
          const [px,py,dx,dy]=rotate(cx,cy,a,x,y,u,v);
          ink(12,px,py,dx,dy,limit(age/3),1+((wave*40+j)*2+inner)*4+i);
        }
      }
    }
  }
  // Each of the four orbiters fires a five-speed column at a single
  // target. The cadence, independent of the rice spiral, changes by rank.
  const interval=[50,40,25,10][no-3];
  for(let k=0;66+k*interval<=f;k++){
    const birth=66+k*interval,age=f-birth;
    if(age>215)continue;
    const {x,y}=orbiterCentre(no,birth);
    const aim=targets[no-3][k]??(x>96?128:64)+31*Math.sin(birth*.052);
    for(let i=0;i<4;i++){
      const a=(3*k*interval+90*i)*rad;
      const px=x+32*Math.cos(a),py=y+32*Math.sin(a);
      const dir=Math.atan2(216-py,aim-px);
      for(let j=0;j<5;j++){
        const speed=1.3+.3*j,u=speed*Math.cos(dir),v=speed*Math.sin(dir);
        ink(0,px+u*(age-.4),py+v*(age-.4),u,v,limit(age/3),3001+(k*4+i)*5+j);
      }
    }
  }
}
function orbiterCentre(no:number,f:number){
  const wave=Math.floor(f/270),s=limit((f%270-216)/19);
  const [x,y]=base(no,wave),[u,v]=base(no,wave+1);
  return {x:x+(u-x)*s,y:y+(v-y)*s};
}

// P3 / P4. Angular samples taken along a single arm, before release.
const bugAngles=[
  0,2.8,5.6,8.5,11.6,14.6,17.8,21.1,24.4,28,31.7,35.3,
  39.1,43,47,51,55,59.1,63.5,67.9,72.4,77.1,81.7,86.5,
  91.2,96.3,101.4,106.5,111.4,116.1,120.8,125.3,129.8,134.2,138.6,142.7,
  146.8,150.8,154.9,158.8,162.5,166.2,169.7,173.1,176.4,179.8,183,186.1
];
const nestAngles=[
  0,2.2,4.5,6.8,9.2,11.7,14.2,16.8,19.6,22.4,25.2,28.1,
  31.1,34.2,37.4,40.6,44,47.3,50.7,54.2,57.8,61.5,65.3,69.1,
  73,76.9,81,85.1,88.9,92.7,96.5,100.2,103.7,107.3,110.8,114,
  117.4,120.7,123.7,126.9,129.8,132.8,135.6,138.4,141,143.7,146.3,148.9
];
// Centre of each new fan, fitted independently of the boss marker.
const launch=[
  [[128.45,43.1]],[[133.61,54.1]],[[131.31,48.51]],[[134.25,57.05]],
  [[132.1,49.95],[94.3,40.1]],[[129.23,44.4],[94.3,27]],[[130.5,45.77],[93.15,34.4]]
];
// Sources that coast out of the fan while the boss moves. The light and
// the cyan spray are evaluated from the same launch point.
export const sparks=[
  [[29,73],[51,96],[96,117],[145,110],[180,78],[186,42]],
  [[31,74],[63,108],[108,123],[152,112],[191,82],[194,45]],
  [[31,78],[59,103],[108,120],[154,108],[185,77],[191,36]],
  [[36,83],[71,114],[119,124],[160,109],[191,74],[193,41]]
];
type Glow=(x:number,y:number,r:number,power:number)=>void;
function spray(no:number,wave:number,now:number,ink:Ink,coefficients:Uint16Array){
  const [x,y]=centre(no,wave);
  const dir=wave%2?-1:1;
  for(let k=0;k<coefficients.length;k+=5){
    const age=now-coefficients[k];
    if(age<0)continue;
    const sx=x+(coefficients[k+1]/256-96)*dir,sy=y+coefficients[k+2]/256-64;
    const u=dir*(coefficients[k+3]-32768)/4096,v=(coefficients[k+4]-32768)/4096;
    ink(1,sx+u*age,sy+v*age,u,v,limit(age/3),20001+wave*coefficients.length+k);
  }
}
export function wriggleLights(no:number,t:number,glow:Glow){
  const f=t*30;
  if(no<=2){
    const wave=Math.floor(f/100),j=f%100/3;
    const [x,y,step,phase,bend]=base(no,wave);
    const n=(no===1?8:11)+(bend===0?2:0);
    const turn=bend*rad*j,r=step*j*(turn?Math.sin(turn)/turn:1);
    for(let i=0;i<n;i++){
      const a=phase*rad+turn+2*Math.PI*i/n;
      glow(x+r*Math.cos(a),y+r*Math.sin(a),9,limit(j/3)*limit(100-f%100));
    }
  }else if(no<=6){
    const {x,y}=orbiterCentre(no,f);
    const r=32*ease((f-28)/32);
    for(let i=0;i<4;i++){
      const a=(f*3+90*i)*rad;
      glow(x+r*Math.cos(a),y+r*Math.sin(a),13,r/32);
    }
  }else if(no<=10 && f%316>=184){
    const wave=Math.floor(f/316),now=f%316,dir=wave%2?-1:1;
    const [x,y]=centre(no,wave),r=ease((now-184)/82);
    for(const [g,[sx,sy]] of sparks[no-7].entries()){
      glow(x+(sx-96)*dir*r,y+(sy-64)*r,14,limit(r*3)*limit((278+4*g-now)/12));
    }
  }
}
function centre(no:number,wave:number){
  if(!wave)return [96,64];
  const positions=launch[no-7];
  const [x,y]=positions[(wave-1)%positions.length];
  return wave>positions.length && wave%2===0 ? [192-x,y] : [x,y];
}
export function wrigglePosition(no:number,t:number){
  const nest=no>=11, cycle=no<=2?100:no<=6?270:nest?151:316;
  const f=t*30, wave=Math.floor(f/cycle);
  const get=no<=6?base:centre;
  const [x,y]=get(no,wave),[u,v]=get(no,wave+1);
  const a=ease((f%cycle-(no<=2?45:no<=6?202:nest?106:185))/32);
  return {x:x+(u-x)*a,y:y+(v-y)*a};
}

// Fit the radial deceleration and the subsequent tangential turn separately.
// Each step along an arm has a slightly smaller radius and launch speed.
const profiles=[
  [5.93,.031,1.388,.0057,27.52,30.88,57.85,35.34,18.53,90.37],
  [7.04,.021,1.997,.006,28.02,30.62,58.64,31.73,18.59,54.08],
  [4.55,.017,1.247,.0027,27.76,30.83,58.26,36.50,18.63,68.86],
  [14.96,.0245,2.202,.0064,24.45,16.26,40.16,32.25,21.68,89.90],
  [10.51,.033,1.305,.0025,25.02,15.25,38.38,39.16,21.99,104.78]
];
export function bugField(no:number,t:number,ink:Ink,coefficients?:Uint16Array){
  if(no<=2)return meteorField(no,t*30,ink,coefficients);
  if(no<=6)return fireflyField(no,t*30,ink);
  const nest=no>=11,cycle=nest?151:316, f=t*30;
  const lunatic=no===10||no===13, pair=no===9||no===12||lunatic;
  const angles=nest?nestAngles:bugAngles;
  for(let wave=0;wave*cycle<=f;wave++){
    const now=f-wave*cycle;
    if(!nest && now>=259 && coefficients)spray(no,wave,now,ink,coefficients);
    if(now>600)continue;
    const [cx,cy]=centre(no,wave),dir=wave%2?-1:1;
    const count=(nest?6:no===7?2:5)+Math.min(wave,2);
    for(let inner=0;inner<=(lunatic?1:0);inner++){
      const [r0,dr,v0,dv,brake,span,turn,duration,bend,phase]=profiles[no===7?0:(nest?3:1)+inner];
      const gain=Math.min(wave,2)*(inner ? .1 : .2);
      for(let j=0;j<angles.length;j++){
        const age=now-j*(nest?7/6:2);
        if(age<0)break;
        const flight=age-(nest?81:139.5);
        const speed=v0+gain-j*dv;
        const start=r0*(1+gain/v0)-j*dr;
        const stop=start+speed*(brake+span/2);
        const tangent=stop*Math.tan(bend*rad)*dir;
        const a=limit((age-brake)/span),b=limit((age-turn)/duration);
        const x=start+speed*(Math.min(age,brake)+span*a*(1-a/2));
        const y=tangent*b*(2-b);
        const u=speed*(1-a),v=age<=turn?0:tangent*2*(1-b)/duration;
        const offset=(dir<0 && !nest && no!==7 ? 24 : 0)+(inner && dir<0 ? 30 : 0);
        const angle=rad*(offset+dir*(phase+angles[j]));
        const lane=j%3;
        const fan=rad*((bend+(nest?68:72))*dir+(lane-1)*(nest?60:90));
        const ca=Math.cos(fan),sa=Math.sin(fan);
        for(let arm=0;arm<count;arm++){
          const p=angle+arm*Math.PI*2/count,c=Math.cos(p),s=Math.sin(p);
          const key=10001+(((wave*2+inner)*48+j)*8+arm)*2;
          const px=cx+c*x-s*y,py=cy+s*x+c*y;
          if(flight<0){
            ink(28,px,py,c*u-s*v,c*v+s*u,limit((age-2)/4),key);
            continue;
          }
          // The seed itself becomes a rice bullet. Hard adds a second
          // velocity, Lunatic also releases the separate inner arc.
          for(let extra=inner;extra<=Number(pair);extra++){
            const speed=nest?(extra?(lane===2?2.6:2.4):1.8+.1*lane):(extra?2:1.1+.1*lane);
            const vx=(ca*c-sa*s)*speed,vy=(ca*s+sa*c)*speed;
            const xx=px+vx*flight,yy=py+vy*flight;
            if(xx< -10||yy< -10||xx>202||yy>234)continue;
            const hue=lane===(dir>0?0:2)?13:12;
            ink(hue,xx,yy,vx,vy,1,key+extra-inner,limit(flight/2.5));
          }
        }
      }
    }
  }
}
