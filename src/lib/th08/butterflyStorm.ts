import type { Ink } from './motion.ts';

// No. 206. Distances below are in 384×448 field pixels. The six strands
// repeatedly cross the inner rings, so a bright spot is not a bullet ID.
const rad = Math.PI / 180;
const turn = 0.4 * rad;
// Integral of a short speed ramp, exactly linear beyond the bend.
const rampAge=(t:number,w:number)=>t<=-w?0:t>=w?t:(t+w)**2/(4*w);
const clamp = (v:number) => Math.min(1, Math.max(0,v));

// The capture has two sections with repeated frames. Integrate the local
// rate across them, retaining the change in tempo without stop/start motion.
export function stormClock(seconds:number) {
  const frame = seconds*30000/1001;
  const ramp = (at:number, width:number) => {
    const u = frame-at;
    return u<=-width ? 0 : u>=width ? u : (u+width)**2/(4*width);
  };
  // In these stretches two new positions span three video frames. A few
  // extra repeats shift the phase of that cadence by one frame.
  const span=(a:number,b:number,w:number)=>ramp(a,w)-ramp(b,w);
  return 2*frame - span(187,191,1.5)/4 - span(347,351,1.5)/4
    - 2/3*(span(226,296,1.2)+span(234.5,235.5,2)+span(281.5,282.5,2)
          +span(356,412,1.2)+span(385.5,386.5,2))
    + span(442,448,2)/3;
}

// Angles of the dots along one arm before the turn, measured from the
// six-fold symmetry of the moving arc. Spacing increases toward its middle.
const bearings = [
  42,44.2,46.5,48.8,51.2,53.7,56.2,58.8,61.6,64.4,67.2,70.1,
  73.1,76.2,79.4,82.6,86,89.3,92.7,96.2,99.8,103.5,107.3,111.1,
  115,118.9,123,127.1,130.9,134.7,138.5,142.2,145.7,149.3,152.8,156,
  159.4,162.7,165.7,168.9,171.8,174.8,177.6,180.4,183,185.7,188.3,190.9
];
const armPhase = [0,52,56.8];
const ringPhase = [-1.56,-1.98,-4.94,-5.36,-.81,-1.23,5.29,4.87,-.29,-.71];
const armColors = [33,32,39];
const speeds = [2.8,1.9,2];

export function butterflyStorm(seconds:number,ink:Ink) {
  stormAt(stormClock(seconds),ink);
}

export function stormAt(now:number,ink:Ink) {
  // Position and velocity in local radial/tangential coordinates. Rotate
  // the whole family together, with a permanent ID per spoke and launch.
  function copies(count:number,key:number,id:number,bearing:number,x:number,y:number,
                  u:number,v:number,opacity:number,bloom=1) {
    const step=2*Math.PI/count;
    for(let j=0;j<count;j++){
      const a=bearing+j*step,c=Math.cos(a),s=Math.sin(a);
      const px=96+(x*c-y*s)*.5, py=64+(x*s+y*c)*.5;
      if(px< -11 || px>203 || py< -11 || py>235)continue;
      ink(id,px,py,u*c-v*s,u*s+v*c,opacity,key+j,bloom);
    }
  }
  // Every fifth tick a new ring leaves the centre. Each ring keeps its
  // launch colour and turn direction even as the next group starts.
  for(let k=Math.max(0,Math.ceil((now-273-89)/5));k*5<=now-273;k++){
    const age=now-273-k*5, wave=Math.floor(k/13);
    const dir=wave%2 ? -1 : 1;
    const a=dir*turn*age/2;
    const r=4.5*Math.sin(Math.abs(a))/Math.sin(turn/2)+.29;
    const phase=ringPhase[wave%ringPhase.length]*rad;
    copies(24,1+k*24,dir>0 ? 35 : 30,phase+a,r,.28,
      4.5*Math.cos(a),4.5*Math.sin(a),clamp(age/6.25));
  }
  // A white dot travels radially, rounds the corner, waits at its node,
  // then opens into a coloured butterfly. Alternate arcs reverse the order
  // of the fan. The clock continues beyond the measured 15.05 s window.
  for(let wave=Math.max(0,Math.floor((now-560)/302));wave*302<=now;wave++){
    const dir=wave%2 ? -1 : 1;
    const phase=armPhase[wave%armPhase.length];
    for(let j=0;j<bearings.length;j++){
      const age=now-302*wave-j*7/3;
      if(age<0)break;
      const key=12001+wave*288+j*6;
      const r=186.28-.507*j, angle=(phase+dir*bearings[j])*rad;
      const bend=dir*21.88*rad;
      const elapsed=age-162;
      if(elapsed< -4.2){
        const end=r*Math.cos(bend), start=33-.11*j;
        const speed=(end-start)/64;
        const flight=age-(wave ? .8 : 0)-.18*(j%3-1);
        const decel=clamp((flight-47)/34);
        const x=flight<47 ? start+flight*speed : end-17*speed*(1-decel)**2;
        const u=speed*(1-decel);
        const f=clamp(rampAge(age-79,3.1)/60);
        const y=r*Math.sin(bend)*(1-(1-f)**2);
        const v=clamp((age-75.9)/6.2)*r*Math.sin(bend)*(1-f)/30;
        copies(6,key,28,angle,x,y,u,v,clamp(age/6.25));
      }else{
        const hue=j%3, a=(dir*68+(hue-1)*60)*rad;
        const u=speeds[hue]*Math.cos(a), v=speeds[hue]*Math.sin(a);
        const t=rampAge(elapsed,4.2),speed=clamp((elapsed+4.2)/8.4);
        copies(6,key,elapsed<0?28:armColors[hue],angle+bend,r+t*u,t*v,
          speed*u,speed*v,1,elapsed<0?1:clamp(elapsed/6.25));
      }
    }
  }
}
