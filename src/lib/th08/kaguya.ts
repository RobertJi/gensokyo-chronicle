import type { Ink } from './motion.ts';
import { clip,deg,dot,turn,between } from './four.ts';
import { volleys } from './eirin.ts';

export const springCentres=[
  [[96,124],[123,115],[109,102],[126,85],[143,104],[121,102]],
  [[96,124],[118,116],[104,102],[127,100],[110,86],[130,88]],
  [[96,180],[93,159],[93,148],[119,146],[92,142],[116,159]],
  [[96,180],[119,162],[109,142],[120,162],[70,152],[112,164]]
];
const flights=[
  [[96,64],[125,47],[145,42],[119,53],[148,42],[120,39]],
  [[96,64],[125,48],[148,42],[123,46],[150,36],[124,43]],
  [[96,64],[122,51],[147,41],[121,51],[138,46],[115,36]],
  [[96,64],[121,48],[150,42],[128,39],[100,38],[126,30],[100,42],[121,39],[146,37],[124,33]]
];
export function kaguyaPosition(no:number,t:number){
  const f=30*t,n=no%4;
  if(no<156){
    const path=flights[n],s=Math.max(0,f-20)/(n===3?45:73);
    return between(path[Math.floor(s)%path.length],path[(Math.floor(s)+1)%path.length],(s%1)*1.9);
  }
  if(no<164)return {x:96,y:64};
  if(no<168){
    const k=Math.max(0,Math.floor((f-30)/70)),p=springCentres[n];
    return between(k?p[k%6].map((v,i)=>i?43:v):[96,64],[p[(k+1)%6][0],40],(f-30-70*k)/30);
  }
  return between([96,64],[96,24],(f-60)/30);
}

const hues=[5,6,7,0,1,2,3];
function jewels(n:number,f:number,data:Uint16Array,ink:Ink,stone:boolean){
  const period=stone?(n===3?450:445):n===3?360:410;
  const end=1+data[0];
  volleys(data.subarray(end),f,period,ink);
  for(let w=0;w*period<f+25;w++){
    const t=f-period*w;
    for(let i=1;i<end;i+=5){
      const start=data[i],stop=data[i+1],a=data[i+2]/10000;
      const local=t-start;
      const alpha=stone?clip((local+10)/13)*clip((stop+5-t)/10):
        clip((local+9)/9)*clip((stop+8-t)/9);
      if(alpha<=0)continue;
      const u=Math.cos(a),v=Math.sin(a),h=data[i+3]/128-128;
      const distance=data[i+4]/128-128;
      const dx=distance+(stone?0:1.35*local);
      const x=96+u*dx+h*v,y=64+v*dx-h*u;
      const key=13001+w*3000+(i-1)/5*2;
      const len=stone?228:Math.min(101,55+1.5*(local+9));
      const hue=stone?0:hues[(i-1)/5%7];
      ink(140+hue,x,y,len*u,len*v,alpha,key);
      dot(ink,110+hue,key+1,x,y,0,0,alpha);
    }
    if(stone){
      // At the start the nodes travel straight out from the boss.
      for(let i=0;i<21;i++){
        const a=i*9*deg,r=(i%2?34:60)*(turn(t+9,2)-turn(t-22,2))/31;
        dot(ink,110,24001+w*30+i,96+r*Math.cos(a),64+r*Math.sin(a),0,0,clip((t+8)/5)*clip((period-t)/13));
      }
    }
  }
}

function robe(n:number,f:number,data:Uint16Array,ink:Ink){
  volleys(data,f,330,ink);
  for(let wave=0;wave*66<f+17;wave++){
    const t=f-66*wave+10;
    for(let k=0;k<2;k++){
      const side=k?1:-1;
      for(let j=0;j<28;j++){
        const a=t-j*1.86;
        if(a<=0||a>235)continue;
        const theta=a*.055;
        const r=66+turn(a-27,6)*.36;
        const u=side*Math.sin(theta),v=Math.cos(theta);
        const key=16001+wave*200+k*94+j;
        const x=96+r*u,y=64+r*v;
        dot(ink,115,key,x,y,0,0,clip(a/5)*clip((77-a)/16));
        if(!n && j%2)continue;
        // The fire advances along the arc, but the entire arc releases
        // together. Using the local age here gives the ring a pointed tip.
        const r2=70+.4*turn(t-44,5)+1.44*turn(t-85,5),phi=(j*.059+.02);
        const dx=side*Math.sin(phi),dy=Math.cos(phi);
        const start=40+j*1.12;
        if(t>start)dot(ink,65,key+30,96+r2*dx,64+r2*dy,dx,dy,clip((t-start)/7));
        const inner=r2-6;
        if(n && !(j%2) && t>84)dot(ink,5,key+60,96+inner*dx,64+inner*dy,dx,dy,clip((t-84)/6));
      }
    }
  }
  if(n<2)return;
  // Narrow slash pairs travel on a different cadence from the flames.
  const cuts=[[226,7,94,36],[226,48,69,49],[286,38,125,39],[286,52,80,52],
    [346,46,128,42],[346,104,68,72]];
  for(let i=0;i<cuts.length;i++)for(let w=0;w<3;w++){
    if(n===2 && i%2)continue;
    const [start,x,y,a]=cuts[i],age=f-start-330*w;
    const alpha=clip(age/7)*clip((29-age)/8);
    if(alpha)ink(145,x,y,221*Math.cos(a*deg),221*Math.sin(a*deg),alpha,28001+w*6+i);
  }
}

// Each laser is an outgoing half-line. The two signed offsets are
// essential: a symmetric spoke through the centre fills the eye instead.
function spring(n:number,f:number,data:Uint16Array,ink:Ink){
  const sites=springCentres[n];
  for(let w=0;w*70<f+8;w++){
    const age=f-70*w;
    const [x,y]=sites[w%6];
    const alpha=.21*clip((age-45)/7)*clip((117-age)/7)+.79*clip((age-68)/6)*clip((112-age)/6);
    const key=1+1800*w;
    if(alpha>0)for(let side=0;side<2;side++){
      const off=side?-12:12;
      for(let j=0;j<26;j++){
        const a=data[2*(w%6)+side]/100000+j*2*Math.PI/26;
        const u=Math.cos(a),v=Math.sin(a);
        const sx=x-u*26+v*off,sy=y-v*26-u*off;
        ink(side?147:141,sx,sy,u*274,v*274,alpha,key+side*26+j);
      }
    }
    if(age< -6||age>360)continue;
    // A pair of red necklaces descends onto the next eye. The inner
    // beads stay together while the white ring expands and leaves it.
    const [bx,by]=w?[sites[w%6][0],42]:[96,64];
    const height=y-by;
    const a=clip((age+6)/36),q=a*a*(3-2*a);
    dot(ink,110,key+53,bx+(x-bx)*q,by+height*q,0,0,clip((age+6)/6)*clip((129-age)/9));
    for(let k=0;k<2;k++)for(let j=0;j<52;j++){
      const theta=(j/52*2*Math.PI+age*.009)*(k?1:-1);
      const dx=Math.cos(theta),dy=Math.sin(theta);
      const r=(k?1.96:2.13)*turn(age-9,2);
      if(r>0 && r<250)dot(ink,5,key+61+k*52+j,bx+r*dx,by+r*dy,dx*2.2,dy*2.2,clip((age-9)/5));
      const radius=(k?31:16)*(turn(age-34,2)-turn(age-49,2))/15+turn(age-99,4)*(n<2?1.24:1);
      const emerge=clip((age-(k?34:74))/7);
      if(radius>0)dot(ink,k?8:5,key+171+k*52+j,x+radius*dx,y+radius*dy,dx,dy,emerge);
    }
  }
}

const nodes=[[68,101],[76.5,96],[86,93],[96,92],[106,93],[115.5,96],[124,101]];
const branchPhases=[
  [-4.16,-.69,2.68,5.82,8.74,11.32,13.38],[-4.1,-.64,2.78,-5.33,-2.41,.13,2.26],
  [3.29,-.75,2.63,-1.69,1.19,-3.67,-1.64],[3.74,-.34,2.98,-1.35,1.6,-3.33,-1.29]
];
function branch(n:number,f:number,data:Uint16Array,ink:Ink){
  volleys(data,f,531,ink);
  for(let w=0;w<=1;w++){
    const t=f-531*w,count=[8,32,48,48][n],r=(t-(n<2?51.3:50.7))*1.2;
    if(t<0)continue;
    for(let i=0;i<7;i++){
      const [x,y]=nodes[i],hue=hues[i],key=18001+w*800+i*100;
      const p=(turn(t-i*3,2)-turn(t-i*3-42,2))/42;
      dot(ink,110+hue,key,96+(x-96)*p+36*Math.sin(p*Math.PI)*Math.cos(i*1.4),
        64+(y-64)*p+27*Math.sin(p*Math.PI)*Math.sin(i*1.4),0,0,clip((t-i*3)/6)*clip((316-t)/16));
      if(r<=0||r>203)continue;
      for(let j=0;j<count;j++){
        const a=(branchPhases[n][i]+j*360/count)*deg,u=Math.cos(a),v=Math.sin(a);
        dot(ink,10+hue,key+1+j,x+u*r,y+v*r,1.2*u,1.2*v,clip(r/5));
      }
    }
  }
}

export function kaguyaField(no:number,t:number,data:Uint16Array,ink:Ink){
  const f=30*t,n=no%4;
  if(no<160)jewels(n,f,data,ink,no>=156);
  else if(no<164)robe(n,f,data,ink);
  else if(no<168)spring(n,f,data,ink);
  else branch(n,f,data,ink);
}
