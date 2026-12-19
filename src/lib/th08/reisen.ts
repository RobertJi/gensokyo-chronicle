import type { Ink } from './motion.ts';
import { type Light,between,clip,deg,dot,turn } from './four.ts';

// Frame units on the 30 Hz reference clock. The 50-frame pause repeats
// on the video clock, not on the moving time of the bullets.
export function hypnosis(no:number,time:number){
  const f=time*30;
  const part=no<105?0:no<109?1:no<113?2:no<117?3:4;
  const first=[28,128,126,29,43][part],period=[105,100,180,105,100][part];
  const index=Math.max(0,Math.floor((f-first+8)/period));
  const local=f-first-index*period;
  const held=turn(local,2)-turn(local-50,2);
  const shift=clampShift(local);
  const eye=clip((local-2)/9)*clip((52-local)/8);
  const veil=clip((local+3)/7)*clip((53-local)/7);
  return {f,eye,veil,progress:clip(local/50),elapsed:f-50*index-held,offset:index+shift,
    first,step:period-50};
}
type Clock=ReturnType<typeof hypnosis>;
function clampShift(t:number){
  return clip((turn(t,3)-turn(t-50,3))/50);
}
// Keep the hidden projectile in the simulation. Phase opacity affects
// both views and the offline collision test through the same function.
export function exposure(no:number,id:number,veil:number){
  if(id<90||id>=100)return 1;
  return 1-veil*(no>=113&&no<=116?1:.77);
}

const rests=[
  [[3.2,-2.9,1.5,1.3],[-.1,-2.3,.7,-1.9],[-.1,2.1,-3.2,.8]],
  [[-.9,2.8,-2.3,-3,-1.1,1.8,-2.6,.3],[-2.7,2.7,1.2,2.3,2.2,2.7,1.9,.6],[2.2,-1.9,-1.8,1.9,-3.2,1.8,-2.4,.2]],
  [[-3.3,-2.4,3.3,-2.7,2.9,-1.7,1.2,0],[3.3,-2.8,2.9,1.6,.9,-1,1.4,-.1],[-1.1,1.6,-.6,-2.1,-3.7,2.8,-1,2.8]],
  [[-2.1,2.6,1.8,-1.7,2.2,-.1,-1.3,1.4],[.4,.4,1.1,2,1.6,-1.2,-1.5,2.8],[-1.5,1,-1.6,.9,-2.2,1.9,2.7,1]]
];
// The additional Hard/Lunatic lines converge on successive measured
// targets. Keep each fired line fixed when the next target changes.
const focus=[
  [[[112,93],[106,84],[106,84],[107,84],[107,84],[107,85],[106,87],[106,91]],
   [[108,91],[115,82],[116,83],[116,83],[113,82],[110,83],[108,86],[106,91]]],
  [[[114,158],[113,139],[113,118],[113,99],[113,90],[113,90],[110,90],[110,90]],
   [[130,158],[130,144],[119,128],[116,110],[110,91],[109,80],[109,82],[109,86]]]
];
const corners=[[8,8],[184,8],[8,216],[184,216]];
const pairs=[[40,8],[152,8],[40,216],[152,216],[8,40],[184,40],[8,184],[184,184]];
const allSources=pairs.concat(corners);
// These lamps stay lit through the pause. They have no hitbox.
export function reisenLights(no:number,t:number,glow:Light){
  if(no<109||no>112)return;
  const lamps=no===109?corners:no===110?pairs:allSources;
  for(const [i,[x,y]] of lamps.entries()){
    glow(x,y,10,.86+.09*Math.sin(5*t+i),i%2?'#a89aff':'#ff80a4');
    glow(x,y,6,1,'#fff2fa');
  }
}
function idle(n:number,c:Clock,ink:Ink){
  const sources=n?pairs:corners;
  const count=[56,56,48,64][n];
  const time=c.elapsed+(n===1?.5:0);
  if(n>=2)for(let wave=0;wave*130+213<time;wave++){
    const aims=focus[n-2][wave%2];
    for(let j=0;j<aims.length;j++){
      const t=time-213.2-wave*130-5*j;
      if(t<=0||t>150)continue;
      for(let i=0;i<allSources.length;i++){
        const [x,y]=allSources[i];
        const a=Math.atan2(aims[j][1]-y,aims[j][0]-x);
        const u=2.2*Math.cos(a),v=2.2*Math.sin(a);
        dot(ink,98,8001+wave*100+j*12+i,x+u*t,y+v*t,u,v,clip(t/3));
      }
    }
  }
  for(let i=0;i<sources.length;i++){
    const [x,y]=sources[i];
    for(let wave=0;wave<=5;wave++){
      const start=wave?183.55+130*(wave-1):28.55;
      const age=time-start;
      if(age<=0||age>292)continue;
      const key=1+wave*1000+i*100;
      const color=i%2?7:2;
      const speed=wave?1.2:1;
      const phase=rests[n][wave?1+(wave-1)%2:0][i];
      for(let j=0;j<count;j++){
        const a=deg*(phase+360*j/count),u=speed*Math.cos(a),v=speed*Math.sin(a);
        dot(ink,90+color,key+1+j,x+u*age,y+v*age,u,v,clip(age/4));
      }
    }
  }
}

// The opening circle and four subsequent rings share an interruption,
// but resume from different centres. Angles are fitted per volley.
export const radialSpeed=[1,1.36,1.09,1.10,.90];
export const radialOut=[1,1.40,1.11,1.20,.93];
export const radialStart=[3,-18,-17,-9,-7];
export const splitDistance=[10.65,28.4,32,35.4];
export const ringCount=[24,32,48,64,32,44,48,56];
export const moonCount=[80,128,130,144];
function rings(rank:number,c:Clock,data:Uint16Array,ink:Ink){
  const moon=rank>=4,n=rank%4;
  const late=[-.3,0,0,.55,1,1.45,1,.65][rank];
  for(let wave=0;wave*105-19<c.f;wave++){
    const local=c.f-wave*105-late;
    if(local>455)continue;
    const pause=turn(local-28,2)-turn(local-78,2);
    const separation=clampShift(local-28);
    const next=turn(local-133,2)-turn(local-183,2);
    const last=turn(local-238,2)-turn(local-288,2);
    const tail=turn(local-343,2)-turn(local-393,2);
    const resume=turn(local-78,2);
    for(let k=0;k<5;k++){
      if(wave===0 && k)continue;
      const age=local-radialStart[k];
      if(age<=0)continue;
      const count=k?ringCount[rank]:moon?moonCount[n]:48;
      const q=moon?[.30,.28,.27,.30,.30][k]:0;
      const moving=age-(1-q)*(pause+next+last+tail);
      const r=radialSpeed[k]*moving+(radialOut[k]-radialSpeed[k])*resume;
      if(r>250)continue;
      for(let side=0;side<2;side++){
        if(moon&&!k&&side)break;
        const displacement=moon?0:splitDistance[n]*separation;
        const x=96+(side?1:-1)*displacement,y=64+displacement;
        // Only the opening volley has a single ring.
        const slot=((wave?1+(wave-1)%3:0)*5+k)*3;
        const before=data[slot]/256,after=data[slot+1+side]/256;
        const pitch=360/count;
        const delta=((after-before+pitch*1.5)%pitch)-pitch/2;
        const angle=before+delta*separation;
        const extra=side && (moon||!k||k>2||n>1);
        const opacity=clip(age/4)*(extra?clip((local-25)/10):1);
        if(!opacity)continue;
        const id=k<3?95:90;
        for(let j=0;j<count;j++){
          const a=deg*(angle+j*pitch),u=Math.cos(a),v=Math.sin(a);
          dot(ink,id,1+wave*1600+310*k+side*150+j,x+u*r,y+v*r,
            u*radialOut[k],v*radialOut[k],opacity);
        }
      }
    }
  }
  if(moon&&n)moonBeads(n,c,ink);
}

function moonBeads(n:number,c:Clock,ink:Ink){
  const phases=[[-4.7,-1.6,5.4],[2.2,3.6,3.4],[-11.1,-9.6,-8.3]];
  for(let wave=0;wave*105+98.5<c.f;wave++){
    const t=c.f-wave*105;
    if(t>540)continue;
    for(let j=0;j<16;j++){
      const a=deg*(phases[n-1][wave%3]+j*22.5);
      const x=Math.cos(a),y=Math.sin(a);
      const key=20001+wave*200+j*10;
      const head=2*(t-98);
      dot(ink,118,key,96+head*x,64+head*y,2*x,2*y,clip((head-1)/7));
      for(let i=0;i<8;i++){
        const r=19+20*i,age=head-r;
        if(age<=0)break;
        // The moving heads leave a string of stationary blue beads.
        // They are still visible at the next eye, then peel away in order.
        const speed=1+.18*i,u=speed*x,v=speed*y;
        const release=t-267-9.7*i;
        const moved=turn(release,5),velocity=clip((release+5)/10);
        dot(ink,0,key+i+1,96+r*x+u*moved,64+r*y+v*moved,u*velocity,v*velocity,clip(age/7));
      }
    }
  }
}

function pauses(t:number,c:Clock){
  return Math.max(0,Math.floor((t-c.first)/c.step)+1);
}
// An orb lays down opposing vertical shots. When the eye opens the
// existing columns move back, while the orb stays on its own clock.
function tuning(c:Clock,data:Uint16Array,ink:Ink){
  for(let wave=0;wave<2;wave++)for(let i=0;i<data.length;i+=6){
    const start=wave*275+data[i]/16-16,y=data[i+1]+.5;
    const right=data[i+2],step=data[i+3],dir=right?-1:1;
    const x=right?192:0,speed=step===4?1.30:1;
    const key=1+wave*8000+i/6*120;
    const age=c.elapsed-start;
    if(age< -14||age>340)continue;
    if(step===4)dot(ink,right?110:115,key,x+dir*age,y,dir,0,1);
    for(let j=0;j<50;j++){
      const pos=data[i+4]/32+j*step;
      if(pos>192)break;
      const launch=start+pos+data[i+5]/32-4,t=c.elapsed-launch;
      if(t<=0)break;
      const shift=30*Math.max(0,c.offset-pauses(launch,c));
      const px=x+dir*(pos-shift);
      for(let side=0;side<2;side++){
        const v=(side?1:-1)*speed;
        dot(ink,right?90:95,key+1+2*j+side,px,y+v*t,0,v,clip(t/3));
      }
    }
  }
}
function remote(n:number,c:Clock,data:Uint16Array,ink:Ink){
  for(let wave=0;wave<=3;wave++)for(let i=0;i<data.length;i+=3){
    const launch=data[i]/16-40+wave*150;
    if(wave && data[i]<40*16)continue;
    const age=c.elapsed-launch;
    if(age<=0)break;
    if(age>260)continue;
    const y=data[i+1]/16-4,dir=data[i+2]?-1:1;
    for(let j=0;j<2;j++){
      const v=dir*(j?.8:[1.6,1.9,2.3][n]);
      const x=(dir>0?0:192)+v*age;
      const shift=30*Math.max(0,c.offset-pauses(launch,c));
      dot(ink,dir>0?90:95,1+wave*2000+i*2/3+j,x,y+(j?-dir:dir)*shift,v,0,clip(age/3));
    }
  }
}

const positions=[
  [[122,54],[97,45],[70,32]],[[117,48],[92,30],[64,44]],
  [[125,66],[100,57],[123,68]],[[69,51],[96,42],[124,54]],
  [[68,48],[96,52]],[[123,54],[93,45]],[[125,57],[94,51]],[[125,57],[95,45]],
  [[123,51],[145,36],[124,51]],[[121,54],[95,51],[123,41]],[[126,63],[100,69],[126,60]]
];
export function reisenPosition(no:number,time:number){
  const f=30*time;
  if(no<105||no>=113&&no<=116)return {x:96,y:64};
  const path=positions[no<113?no-105:no-109];
  const start=no<109?177:no<=112?175:93;
  const t=f-start,period=no>=109&&no<=112?180:100;
  if(t<=0)return {x:96,y:64};
  const i=Math.floor(t/period);
  return between(i?path[(i-1)%path.length]:[96,64],path[i%path.length],(t%period)/26);
}
export function reisenField(no:number,t:number,data:Uint16Array,ink:Ink){
  const c=hypnosis(no,t);
  if(no<=104)rings(no-101,c,data,ink);
  else if(no<=108)tuning(c,data,ink);
  else if(no<=112)idle(no-109,c,ink);
  else if(no<=116)rings(no-109,c,data,ink);
  else remote(no-117,c,data,ink);
}
