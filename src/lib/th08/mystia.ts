import type { Ink } from './motion.ts';

// Age is in 30 Hz reference frames, positions in 192 × 224 cells.
// Keep the clock running across the end of the measured interval.
const tau=2*Math.PI,deg=tau/360;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(t:number)=>clamp(t)*(2-clamp(t));
// Quadratic takeoff with unit slope at the handoff to constant speed.
const launch=(t:number,ramp:number)=>t<ramp?Math.max(0,t)**2/(2*ramp):t-ramp*.5;
function point(ink:Ink,id:number,x:number,y:number,u:number,v:number,alpha:number,key:number){
  if(x< -14||x>206||y< -14||y>238||alpha<=0)return;
  ink(id,x,y,u,v,alpha,key);
}
function rotate(ink:Ink,id:number,key:number,cx:number,cy:number,a:number,
                x:number,y:number,u:number,v:number,alpha:number){
  const c=Math.cos(a),s=Math.sin(a);
  point(ink,id,cx+x*c-y*s,cy+x*s+y*c,u*c-v*s,v*c+u*s,alpha,key);
}

const owlHomes=[
  [96,56.7,136.5,37.7,96,56.6],[96,64,140,55.5,96.5,64],
  [96,64,139,51.7,96,42],[96,64,136,42,97,64]
];
const owlAngles=[
  [158.5,338.5,158.5,318,211.5,338,208.5,338],
  [161.5,341.5,171,330,197,340.5,205,333],
  [164,344,173,332,199,342,198,328],
  [165,345,172.5,319,181,343,196,331]
];
function owlHome(no:number,step:number){
  const h=owlHomes[no-14],k=step===0?0:step%2?2:4;
  return [step%4===3?192-h[k]:h[k],h[k+1]];
}
function owl(no:number,f:number,ink:Ink){
  const count=no===14?20:40,hard=no>=16;
  for(let k=0;k<=Math.floor((f+20)/100);k++){
    const base=k*100-(k%2?20:0);
    for(let pass=0;pass<2;pass++){
      const now=f-base-pass*(k%2?30:20);
      if(now<0||now>325)continue;
      const [cx,cy]=owlHome(no,Math.floor((k+1)/2)-(k%2&&!pass?1:0));
      const phase=owlAngles[no-14][(k%4)*2+pass];
      for(let j=0;j<count;j++){
        const age=now-j*.5;
        if(age<0)break;
        const a=deg*phase+(pass?1:-1)*tau*j/count;
        const key=1+((k*2+pass)*40+j)*8;
        // The vanes brake to a stop before turning left and right. The
        // two sets keep moving independently after the singer relocates.
        for(let inner=0;inner<=Number(hard);inner++){
          const r=inner?27.7:47.3;
          const elapsed=launch(age-1,4);
          const x=r*ease(elapsed/33);
          const t=age-69;
          if(t<0){
            const u=Math.max(.01,r*2/33*clamp((age-1)/4)*clamp(1-elapsed/33));
            rotate(ink,hard?45:47,key+inner*4,cx,cy,a,x,0,u,0,clamp((age-2)/4));
            continue;
          }
          for(let layer=inner;layer<=Number(hard);layer++){
            const speed=layer?2:1.3;
            const shift=layer?13.5:8.7;
            const drift=launch(t,2);
            const side=shift*ease(drift/16),u=shift*2/16*clamp(t/2)*clamp(1-drift/16);
            const v=speed*clamp((t-7)/14);
            const distance=speed*launch(t-7,14);
            for(let i=0;i<2;i++){
              const sign=i?1:-1;
              const id=hard?(i?40:45):(i?41:47);
              const extra=2*(layer-inner)+i;
              rotate(ink,id,key+inner*4+extra,cx,cy,a,r+side,sign*distance,u,sign*v,extra?clamp(t/3):1);
            }
          }
        }
      }
    }
  }
}

// P6. Measured entry position and vertical speed of each crossing light.
// Its deposits stay at their own position even after the light has gone.
const crossings=[
  [[2.4,25.6,0.245],[4.8,36.5,0.193],[4.2,31.1,-0.231],[11.6,105.4,-0.113],
   [12.8,125.4,-0.074],[6.2,104,-0.165],[186,59.4,0.22],[180.7,22.8,0.053],
   [184.6,54.1,-0.076],[186.9,91.5,0.026],[189.4,28.9,-0.03],[182.1,64.5,0.205],
   [11.3,45.1,-0.23],[3,103.9,-0.135]],
  [[12.3,63.2,-0.124],[11.8,37.8,0.212],[9,88.7,-0.176],[7.4,70.9,-0.024],
   [7.8,88.6,0.221],[6.4,69.7,-0.061],[192.1,18.7,0.238],[189.2,93.2,0.022],
   [189.5,39.2,-0.204],[179.1,92.8,0.176],[187.6,94.8,-0.237],[188.2,105.2,0.027],
   [11.2,101.9,-0.231],[16.3,60.8,-0.189]],
  [[6.5,128.3,-0.926],[0.6,142.5,-1.046],[182.5,134.3,-0.98],[176.7,133.8,-0.975],
   [0.3,137.1,-0.997],[2.7,140.8,-1.037],[185.1,133.6,-0.972],[182.4,143,-1.046],
   [11,131.1,-0.949],[9.1,132.3,-0.965],[180,129.3,-0.938],[187.7,128.8,-0.933],
   [14,130.7,-0.946],[14.1,133.3,-0.967]],
  [[5,141,-1.032],[-0.3,138.2,-1.019],[189.4,142.2,-1.048],[184.3,130.2,-0.942],
   [5.4,140.3,-1.024],[8,129.4,-0.938],[183.9,129.3,-0.938],[182,142,-1.03],
   [12.6,129.7,-0.939],[12,141.7,-1.026],[178.8,140,-1.029],[192,131.4,-0.958],
   [1.2,134.3,-0.968],[8,135,-1]]
];
const mothHomes=[
  [[96,64],[88,57],[81,53],[77,48]],[[96,64],[89,59],[81,55],[78,57]],
  [[95.82,64.24],[122.7,62],[149.7,61.46],[122.7,60.51]],
  [[96.24,64.25],[69.78,58.94],[89.66,40.64],[112.55,26.55]]
];
const chainAngles=[[121.5,113.7,105.2],[120.1,110.4,100.2],[55.64,74.58,92.14],[107.58,91.26,89.3]];
const ringAngles=[
 [1.24,4.77,-2.57,-3.88,-.18,.59,-5.47,3.51,-2.05,-4.34,-4.39,5.2,-2.61],
 [4.42,-4.35,-3.88,1.48,-2.61,-.36,-.91,3.4,5.34,4.61,2.28,-4.43,2.29]
];
// First bearing of each three-way burst, modulo 120 degrees.
const splitAngles=[
 [15,0,111,101,12,26,113,12,40,114,109,68,15,0],
 [74,29,93,8,64,44,31,33,79,91,103,12,74,29]
];
type Glow=(x:number,y:number,r:number,power:number)=>void;
function procession(no:number,f:number,ink?:Ink,glow?:Glow){
  const diagonal=no>=20;
  for(let i=0;i*30<=f+30;i++){
    const age=f+30-i*30;
    if(age>410)continue;
    const lines=crossings[no-18];
    const [x,y,v]=lines[i%lines.length];
    const u=(x<96?1:-1)*4/3;
    if(glow && age<120)glow(x+u*age,y+v*age,9,clamp((120-age)/6)*clamp(age/4));
    if(!ink)continue;
    const groups=no===21?7:no===20?4:1;
    for(let g=0;g<groups;g++){
      for(let j=0;j<(diagonal?6:no===18?9:16);j++){
        const delay=diagonal ? .3+g*(no===21?17:35)+j*(no===21?2:2.5):
          no===18?[0,7.5,42,49.5,57,64.5,99,106.5,114][j]:7.5*j;
        if(delay>=120||delay>age)break;
        const a=age-delay,flight=a-(diagonal?32:69);
        const px=x+u*delay,py=y+v*delay;
        const key=1+i*160+(g*6+j)*3;
        if(flight<0){
          point(ink,diagonal?20:0,px,py,0,0,clamp(a/3),key);
          continue;
        }
        const angle=diagonal?(u>0?1:-1)*deg*(splitAngles[no-20][i%lines.length]+(g*6+j)*11.25):0;
        const speed=diagonal?1.95:1.6;
        const accel=diagonal?22:18;
        const d=speed*launch(flight,accel);
        for(let side=0;side<(diagonal?3:2);side++){
          const dir=diagonal?(u>0?0:Math.PI)+angle+side*tau/3:(side?-.5:.5)*Math.PI;
          const c=Math.cos(dir),s=Math.sin(dir),v=speed*clamp(flight/accel);
          const x=px+d*c,y=py+d*s;
          if(x< -14||x>206||y< -14||y>238)continue;
          ink(no===21?45:47,x,y,c*v,s*v,side?clamp(flight/3):1,key+side,clamp(flight/3),diagonal?20:0);
        }
      }
    }
  }
}
function moth(no:number,f:number,ink:Ink){
  procession(no,f,ink);
  const h=mothHomes[no-18];
  for(let wave=0;wave*420<=f;wave++){
    const now=f-wave*420;
    for(const [index,start] of [13,153,263,293,323].entries()){
      if(now<=start || (no>=19&&index>=3))continue;
      const n=Math.min(index,2),[x,y]=h[n];
      const a=chainAngles[no-18][n]*deg;
      for(let j=0;j<(no===18?5:20);j++){
        const age=now-start-j;
        if(age<0)break;
        const speed=1.04+j*.207;
        rotate(ink,65,5001+wave*100+index*20+j,x,y,a,speed*age,0,speed,0,clamp(age/4));
      }
    }
  }
  if(no<20)return;
  const angles=ringAngles[no-20];
  for(let j=0;j*30+33<=f;j++){
    const age=f-33-j*30;
    if(age>155)continue;
    const k=j%14;
    const [x,y]=k===2?(no===20?[110.75,62.98]:[81.54,61.3]):
      k===7?(no===20?[146.67,61.53]:[87.39,42.66]):
      k===11?(no===20?[134.72,60.91]:[102.41,32.82]):h[k<2?0:k<7?1:k<11?2:3];
    const phase=angles[j%angles.length]*deg;
    for(let i=0;i<32;i++)rotate(ink,16,6001+j*32+i,x,y,phase+tau*i/32,age*1.8,0,1.8,0,clamp(age/3));
  }
}

// P7. Lateral separation and radius of a crossing pair. Interpolate the
// measured bends in polar coordinates. A deposit samples the head ONCE.
const bends=[
  [0,82],[17,82],[34,82],[45.5,65],[53,47.1],[61.5,33.6],[72.3,23.5],
  [85,13.6],[98,11.5],[112,7],[127.2,4],[142,1.6],[157.5,-.6],[188,-4.1],[219,-6.5],[250,-8.3]
];
const hawkHomes=[
  [[96,64],[119.9,62.3],[96.6,55.9],[118,50]],
  [[96,64],[113.5,48],[134.6,36.7],[111,62]],
  [[96,64],[116.6,52.8],[93.3,47.8],[116,44]],
  [[96,64],[72.2,63.8],[49.7,55.1],[74,50]]
];
const fanAim=[[100.5,82.8],[89.7,97.7],[95.2,84.8],[83.5,93.7]];
const crossedAim=[[90,92.6,88],[90,88.9,93.7],[90,91.6,106.6],[92.7,101.5,105.1]];
function crossing(age:number){
  const f=age/7.5;
  // The first 13 knots are 7.5 frames apart, then 15 frames apart.
  const step=f<12?f:12+(f-12)/2;
  const j=Math.min(bends.length-2,Math.floor(step));
  const q=step-j;
  const [r,a]=bends[j],[next,angle]=bends[j+1];
  return [r+q*(next-r),a+q*(angle-a)];
}
function trace(no:number,k:number,branch:number,age:number){
  const n=no-22,fan=k%2===1;
  const [cx,cy]=hawkHomes[n][(Math.floor((k+1)/2))%4];
  let r,a,heading;
  if(fan){
    r=age===0?0:[6,3.4,3,3][n]+[2.17,2.11,2.05,2.05][n]*age;
    a=fanAim[n][(k>>1)%2]+(branch-2)*22.5;
    heading=a;
  }else{
    const offset=no===24&&age>0?(age<63?1.6:3):0;
    const [radius,spread]=crossing(age+offset);
    r=radius;
    const extra=no>=24?1:0;
    const side=branch%2?1:-1;
    const axis=crossedAim[n][(k>>1)%3]+side*30*(extra-Math.floor(branch/2));
    a=axis+side*spread;
    // The pair separates along the tangent of the crossing, not the
    // bearing from the caster to the stationary core.
    heading=axis+side*(age<9?90:age<22?45-(age-15)*5.9:-18);
  }
  a*=deg;
  return [cx+r*Math.cos(a),cy+r*Math.sin(a),heading*deg];
}
// A white/cyan core opens in place. Both halves then accelerate without
// depending on the visibility of the source frame or on the player mask.
function openSeed(ink:Ink,key:number,x:number,y:number,a:number,age:number,
                  id:number,speed:number,seed:number,spread:number,hold:number,ramp:number){
  if(age<0||x< -4||x>196||y< -4||y>228)return;
  const t=age-hold;
  if(t<0){
    point(ink,seed,x,y,0,0,clamp(age/2.5),key);
    return;
  }
  const d=speed*launch(t,ramp);
  const v=speed*clamp(t/ramp);
  for(let i=0;i<2;i++){
    const p=a+(spread?(i?1:-1)*spread*deg:i*Math.PI),c=Math.cos(p),s=Math.sin(p);
    if(x+c*d< -14||x+c*d>206||y+s*d< -14||y+s*d>238)continue;
    ink(id,x+c*d,y+s*d,c*v,s*v,i?clamp(t/3):1,key+i,clamp(t/3),seed);
  }
}
function hawk(no:number,f:number,ink?:Ink,glow?:Glow){
  for(let k=0;k*90-30<=f;k++){
    const fan=k%2===1;
    const t=f-(k*90-(k===0?30:fan?15:16));
    if(t<0||t>480)continue;
    const interval=(fan?[15,12.5,9,9]:[15,15,9,7.5])[no-22];
    const count=fan?5:no<24?4:6;
    for(let i=0;i<count;i++){
      if(glow && t<124){
        const [x,y]=trace(no,k,i,t);
        glow(x,y,9,clamp(t/4)*clamp((124-t)/6));
      }
      if(!ink)continue;
      for(let j=0;j*interval<120;j++){
        const at=j*interval;
        if(t<=at)break;
        if(!j&&!fan&&i%2)continue;
        const [x,y,a]=trace(no,k,i,at);
        const key=1001+((k*6+i)*18+j)*2;
        const angled=fan&&no!==22;
        // The last deposits open later relative to their own release
        // than the ones at the root. Fit the lag along each arm.
        const lag=fan?(no===22 ? .35*j:.3*j-.5):
          (k?2:0)+(no===24?3:0)+(no<24?j-2:.52*j);
        openSeed(ink,key,x,y,a,t-at,angled?45:40,1,1,angled?45:0,39+lag,no<=23?28:24);
      }
    }
  }
}

// P8. Opening wheels followed by alternating single and paired carriers.
const songHomes=[[[119,60],[98,60]],[[114,47],[96,63]],[[119,64],[100,64]],[[110,67],[97,64]]];
const songTurn=[[109,62,93.4],[106,56,84],[111,61,93.2],[110,66,95]];
function song(no:number,f:number,ink?:Ink,glow?:Glow){
  const n=no-26;
  const interval=[15,12.5,9,9][n];
  for(let k=0;k<2;k++){
    const t=f+1-k*30;
    if(t<0||t>440)continue;
    const phase=(no===27?-9:0)+k*22.5;
    for(let i=0;i<8;i++){
      const a=deg*(phase+45*i),c=Math.cos(a),s=Math.sin(a);
      if(glow && t<125)glow(96+c*t*2.13,64+s*t*2.13,9,clamp(t/4));
      if(!ink)continue;
      for(let j=0;j*interval<=96;j++){
        const age=t-j*interval;
        if(age<=0)break;
        // Opposite spokes share the central emission. Keep each outgoing
        // ray once, even where neighbouring pairs open at 45 degrees.
        if(!j && (no===26?i>=4:i%4>=2))continue;
        const r=j?j*interval*(no<28?2.15:2.04)+(no===26?4:3):0;
        const x=96+c*r,y=64+s*r;
        const lag=no===26?Math.max(0,1.5*j-2):no===27?.25*j:-.4*Math.max(0,j-1);
        openSeed(ink,1+((8*k+i)*16+j)*2,x,y,a,age,no===26?40:45,1,1,no===26?0:45,39+lag,22);
      }
    }
  }
  for(let k=0;132+k*50-20<f;k++){
    const t=f-132-50*k+(k%2?20:0);
    if(t<0||t>440)continue;
    const index=Math.floor(k/2);
    const turn=index%2===1 && k%2===0;
    const [x,y]=turn?songTurn[n]:index?songHomes[n][(index-1)%2]:[96,64];
    const aim=deg*(turn?songTurn[n][2]:index%2?[94,92.5,94,94][n]:
      k%2?[87,76,84,84][n]:[87,70,83.5,84][n]);
    const step=[12,12,11,8][n];
    for(let i=0;i<(no===27?8:1+k%2);i++){
      const a=aim+(k%2?-22.5*deg:0)+i*45*deg,c=Math.cos(a),s=Math.sin(a);
      if(glow && t<130)glow(x+c*t*2,y+s*t*2,12,clamp(t/5));
      if(!ink)continue;
      for(let j=0;j<16;j++){
        const age=t-j*step;
        if(age<=0)break;
        const r=2*step*j+[3.5,5.5,5.6,12][n];
        openSeed(ink,1001+((k*8+i)*16+j)*2,x+r*c,y+r*s,a,age,45,1.04,61,no===26?0:45,47,20);
      }
    }
  }
}

// P9 is already masked at frame zero. Each fit is a polar lattice of
// visible green cores: sample frame, pole x/y, angle, angular spacing,
// speed, radial spacing, radius, radial offset per spoke. Outside the
// aperture the number of spokes and continuation are estimates.
const choirRows=[
 [[73,94.25,66.19,124.4,7.01,2.32,9.95,110.8,3.84],
  [105,89.45,52.1,112.92,6.76,2.48,10.19,139.96,5.08],
  [144,69.57,46.06,105.24,7.06,2.35,9.63,142.86,-3.56],
  [313,56.85,12,92.67,6.35,2.28,9.44,146.06,3.15],
  [338,59.54,84.28,96.22,10,2.28,9.6,113.4,-2.57],
  [384,76.79,74.6,99.45,8.4,2.19,9.75,108.59,3.88]],
 [[80,93.39,71.62,107.68,6.6,2.22,8.41,112.32,3.24],
  [115,85.02,27.84,95.86,5.52,2.35,8.55,169.48,1.93],
  [150,75.57,38.93,92.64,6.11,2.21,8.4,150.7,3.02],
  [302,53.91,65.67,91.51,7.35,2.23,8.39,112.98,-4.64],
  [342,66.61,72.04,105.66,7.77,2.16,8.56,108.76,-2.77],
  [371,75.27,39.28,104.38,5.91,2.16,8.17,153.97,-5.1]],
 [[78,94.16,66.63,122.63,5.59,2.68,9.56,141.9,2.28],
  [112,82.51,43.05,111.79,5.23,2.73,9.61,163.45,-3.27],
  [148,66.86,65.66,110.97,6.42,2.66,9.48,143.25,2.98],
  [274,55.53,63.69,88.97,5.61,2.74,9.89,121.74,-0.16],
  [310,69.93,76.34,96.21,6.08,2.69,9.66,110.99,-0.58],
  [351,77.6,51.97,98.25,5.39,2.73,9.61,144.16,-0.56]],
];
const firstRow=[[-2,-3,-2,-3,-1,-2],[-2,-3,-2,-2,-2,-3],[-3,-2,-2,-4,-3,-2]];
function choirStart(n:number,i:number){
  const [frame,,,,,speed,gap,r]=choirRows[n][i];
  return frame-(r+(firstRow[n][i]+(n?4:3))*gap)/speed;
}
// Larger notes settle into two columns before drifting out of the circle.
const choirNotes=[
 [[37,133],[31,140],[24,149],[29,156],[16,157],[39,160],[25,167],[35,167],[27,174],[17,176],[23,181],[9,183],[24,214],[62,123],[63,149],[63,175],[63,201]],
 [[59,146],[63,157],[62,172],[63,187],[63,202],[72,157],[72,170],[73,176],[73,192],[74,207],[86,186],[83,203]],
 [[36,171],[33,179],[32,191],[30,198],[27,210],[72,152],[72,178],[73,203]]
];
function chorus(no:number,f:number,ink:Ink){
  const n=no-30,cycle=[410,387,366][n];
  for(let k=0;k*cycle<=f;k++){
    const t=f-k*cycle;
    if(t>cycle+170)continue;
    const base=1+k*2000;
    for(const [wave,[frame,x,y,phase,step,speed,gap,r,stagger]] of choirRows[n].entries()){
      for(let i=-7;i<=7;i++){
        const a=(phase+step*i)*deg;
        const offset=stagger*Math.max(-2,Math.min(2,i));
        for(let j=0;j<(n?5:4);j++){
          const radius=r+(t-frame)*speed+offset+(j+firstRow[n][wave])*gap;
          if(radius<=0||radius>320)continue;
          rotate(ink,2,base+wave*120+(i+7)*8+j,x,y,a,radius,0,speed,0,clamp(radius/7));
        }
      }
    }
    for(const [i,[x,y]] of choirNotes[n].entries()){
      const age=t-(160-n*7+(215-y)*.32);
      if(age<=0)continue;
      const elapsed=t-(300-15*n+i*3);
      const drift=launch(elapsed,4);
      const side=x<50?-1:1;
      const d=1-ease(age/22);
      const u=side*(.49+Math.sin(i)*.28),v=.96+.27*Math.cos(i);
      const rate=-2/22*clamp(1-age/22);
      point(ink,61,x+u*drift+side*26*d,y+v*drift+34*d,
        drift?u*clamp(elapsed/4):side*26*rate,drift?v*clamp(elapsed/4):34*rate,clamp(age/6),base+1000+i);
    }
  }
}

export function mystiaField(no:number,t:number,ink:Ink){
  const f=t*30;
  if(no<=17)owl(no,f,ink);
  else if(no<=21)moth(no,f,ink);
  else if(no<=25)hawk(no,f,ink);
  else if(no<=29)song(no,f,ink);
  else chorus(no,f,ink);
}
export function mystiaLights(no:number,t:number,glow:Glow){
  if(no<18)return;
  if(no<=21)procession(no,t*30,undefined,glow);
  else if(no<=25)hawk(no,t*30,undefined,glow);
  else if(no<=29)song(no,t*30,undefined,glow);
}

function move(a:number[],b:number[],age:number){
  const f=clamp(age),s=f*f*(3-2*f);
  return {x:a[0]+s*(b[0]-a[0]),y:a[1]+s*(b[1]-a[1])};
}
export function mystiaPosition(no:number,t:number){
  const f=t*30;
  if(no<=17){
    const k=Math.floor(f/200);
    return move(owlHome(no,k),owlHome(no,k+1),(f%200-88)/28);
  }
  if(no<=21){
    const h=mothHomes[no-18],now=f%420;
    const phase=now<216?0:now<348?1:now<385?2:3;
    return move(h[phase],h[(phase+1)%4],(now-[78,216,348,385][phase])/32);
  }
  if(no<=25){
    const k=Math.floor(f/180),h=hawkHomes[no-22];
    return move(h[k%4],h[(k+1)%4],(f%180-45)/27);
  }
  if(no<=29){
    const h=songHomes[no-26],k=Math.floor((f-215)/100);
    if(k<0)return {x:96,y:64};
    return move(!k?[96,64]:h[1-k%2],h[k%2],((f-215)%100)/30);
  }
  const rows=choirRows[no-30],cycle=[410,387,366][no-30],now=f%cycle;
  const k=rows.findLastIndex((_,i)=>choirStart(no-30,i)<=now);
  if(k<0)return {x:rows[0][1],y:rows[0][2]};
  const start=choirStart(no-30,k),next=rows[(k+1)%rows.length];
  const end=k+1<rows.length?choirStart(no-30,k+1):cycle;
  return move([rows[k][1],rows[k][2]],[next[1],next[2]],(now-start-11)/Math.min(28,end-start-11));
}
