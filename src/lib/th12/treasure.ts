import {type Ink,beam,clip,dot,ease,rad,random,ray,spline,tau} from './field.ts';
const beats=[290,290,306,306,290,290,306,306];

export function treasureAt(n:number,f:number){
  if(n<62)return {x:96,y:56};
  if(n<66){
    const x=[96,36,96,156,96];
    const t=f/(beats[n-58]/2),j=Math.floor(t)%4;
    const a=ease((t%1-.68)/.25);
    return {x:x[j]+(x[j+1]-x[j])*a,y:80};
  }
  if(n<70){
    const t=f/135,seq=[96,124,96,67,96],j=Math.floor(t)%4;
    return {x:seq[j]+(seq[j+1]-seq[j])*ease((t%1-.72)/.25),y:80};
  }
  return {x:96,y:112};
}

// Distance between the central ray and either side of a split lobe.
// Both the offline route solver and the Canvas ribbon sample this function.
export function lobe(z:number){
  const pulse=Math.sin(z*Math.PI/63);
  return 8.6*pulse*pulse*pulse*pulse;
}

function jewel(n:number,f:number,ink:Ink){
  const interval=beats[n-58]/2,rank=(n-58)%4,higher=n>=62;
  const count=(higher?[6,8,10,12]:[6,8,12,12])[rank];
  for(let i=0;i*interval<=f;i++){
    const age=f-i*interval;
    if(age>428)continue;
    const p=treasureAt(n,i*interval),key=50001+1450*i;
    const col=i%2?5:0;
    const charge=[38,45,41,30,37,42,54,52][n-58];
    // The bright front passes down the spoke, leaving free grains behind.
    const retreat=age-charge-27;
    const tail=clip(retreat/17)*248;
    const alpha=clip(age/15)*(.15+.85*ease((age-charge+6)/13))*clip((20-retreat)/6);
    dot(ink,110+col,key,p.x,p.y,0,0,clip(age/11)*clip((charge+45-age)/17));
    for(let j=0;j<count;j++){
      const k=key+j*110+1,a=(j+(i%2?0:count===8||count===12?.5:0))*tau/count;
      const u=Math.cos(a),v=Math.sin(a);
      if(alpha>0&&tail<248){
        beam(ink,(higher?170:150)+col,k,p.x+tail*u,p.y+tail*v,a,248-tail,alpha);
      }
      const spacing=n===61?5.5:8.5;
      for(let m=0;m*spacing<237;m++){
        const d=(m+.35)*spacing,t=retreat-d/14.6;
        if(t<0)break;
        const h=k+1+m;
        const heading=higher&&m%2?Math.atan2(181-p.y-v*d,96-p.x-u*d)+.44*(random(h)-.5):random(h)*tau;
        const speed=n===61?1.89:1.35;
        const side=higher?lobe(d)*(m%2?1:-1):0;
        const vx=Math.cos(heading),vy=Math.sin(heading);
        const drift=speed*(t<19?t*t/38:t-9.5);
        dot(ink,col,h,p.x+d*u-side*v+drift*vx,p.y+d*v+side*u+drift*vy,vx,vy,clip(t/5));
      }
    }
    if(n>=64){
      const t=age-charge-33;
      if(t<0)continue;
      for(let j=0;j<32;j++){
        const a=(j+.25)*tau/32;
        ray(ink,120+col,key+1350+j,p.x,p.y,a,3.36,t);
      }
    }
  }
}
// A flash runs across the middle and leaves a row of scales. The row parts
// into two that climb and sink. It is dense near the flash and breaks into
// ever smaller tufts towards the walls.
const scales=[
  {beat:84,gap:5.2,core:9,tufts:[6,4,4,3,2]},{beat:58,gap:5,core:12,tufts:[6,4,3,2,2]},
  {beat:41,gap:4.6,core:14,tufts:[6,4,3,2,2]},{beat:29,gap:4.2,core:16,tufts:[6,4,3,2,2,2]},
];
function rows(n:number,f:number,ink:Ink){
  const {beat,gap,core,tufts}=scales[n-66];
  for(let j=Math.max(0,Math.floor((f-270)/beat));;j++){
    const h=f-10-beat*j;
    if(h<=0)break;
    const middle=96+(random(j*3+5)-.5)*64,alpha=clip(h/6);
    let z=100001+j*130;
    const tuft=(from:number,count:number,step:number,lean:number)=>{
      for(let k=0;k<count;k++){
        const x=from+k*step,wave=2.6*Math.sin(k/Math.max(1,count-1)*Math.PI)+1.3*Math.sin(k*1.9+j);
        for(const v of [-.56,.56]){
          z++;
          if(x>-6&&x<198)dot(ink,43,z,x,96+v*h+Math.sign(v)*wave*clip(h/14),lean,v,alpha);
        }
      }
    };
    tuft(middle-gap*(core-1)/2,core,gap,0);
    for(const side of [-1,1]){
      let edge=gap*(core-1)/2+11;
      tufts.forEach((count,q)=>{
        tuft(middle+side*edge,count,side*gap*.88,side*(q+1)*.028);
        edge+=gap*.88*(count-1)+10+3*q;
      });
    }
  }
}
function justice(n:number,f:number,ink:Ink){
  rows(n,f,ink);
  const r=n-66;
  for(let i=0;i*135<=f+17;i++){
    const t=f-135*i,key=50001+i*1500;
    if(t>370)continue;
    const p=treasureAt(n,i*135);
    for(let j=0;j<6;j++){
      const x=6+36*j;
      const dt=t-5*(2.5-Math.abs(j-2.5))-[0,9,8,7][r];
      const a=clip((dt+6)/9)*(.16+.84*ease((dt-21)/11))*clip((84-dt)/11);
      beam(ink,150,key+j,x,0,Math.PI/2,224,a);
      dot(ink,110,key+10+j,x,6,0,0,a);
    }
    if(n===66)continue;
    for(let j=0;j<(n===69?3:2);j++){
      const dt=t-j*59;
      if(dt<0)break;
      for(let k=0;k<9;k++){
        const a=Math.PI*.5+.21*Math.sin(i*2+j)+(k-4)*.2618;
        ray(ink,68,key+900+10*j+k,p.x,p.y,a,1.65,dt);
      }
    }
  }
}
// Fitted perpendicular displacements. Each sample spans sixteen source
// ticks. Projecting on the normal avoids a discontinuity at 180 degrees.
const shiftH=[
  [0,-15,-36,-56,-66,-54,-34,-9,22,42,48,26,-12,-61,-91,-78,-51,-11,28,51,60,34,-15,-61,-60,-35,-7,24,49,58,41,-1,-54,-80,-74,-42,-3,38,54,31,-8,-49],
  [0,-2,0,10,17,19,21,6,-20,-43,-56,-66,-60,-40,-14,21,35,24,-19,-49,-66,-79,-78,-47,-5,35,54,39,2,-31,-61,-81,-76,-51,-17,24,34,12,-35,-66,-73,-51]
];
const shifts=[
  [[0,5,15,33,55,58,42,17,-6,-33,-48,-47,-22,19,62,69,63,47,22,-1,-13,-10,10,30,18,-9,-35,-51,-61,-52,-23,14,53,77,69,47,14,-13,-42,-62,-52,-12]],
  shiftH.map((a,i)=>a.map(x=>(i?1:-1)*x*.78)),
  shiftH,
  [[0,-5,-27,-56,-73,-69,-63,-40,-8,28,41,20,-28,-79,-87,-64,-31,8,41,55,38,...shiftH[0].slice(21)],
   [0,-2,4,6,20,24,27,9,-26,-52,-72,-77,-67,-36,0,27,20,-24,-56,-73,-73,...shiftH[1].slice(21)]]
];
const scatterAngles=[
  [-7.6,11.1,9.7,-10.9,.2,-2.5,4.2,8.2,.5,-11.1,4.3,3.9,6.8,4.8,-12.4,1.2,4,1.6,-9.5,7.8,-4.2,4.9],
  [-7.9],[],[9.3,-5.8,6.6,7.1,-12.2,9,-7.7,-6.8,-10.9,-12.9,11.1,2.6,8.8]
];
const spiralTimes=[
  [126.4,156.9,186.7,218.3,250.2,281.1,313,344.8,376.8,408.8,439.7,470.4,499.3,530.4,561.7,592.5,624,655.2,686.6],
  [127.3,157,187.2,216.9,246.7,276.6,306.5,335.6,366.2,396.3,425.9,455.8,485]
];
function vajra(n:number,f:number,ink:Ink){
  const r=n-70;
  for(let j=0;j<(n===70?1:2);j++){
    const age=f-j*62;
    if(age<0)break;
    const correction=n===72?spline([0,0,1,6,15,21,22,24,29,33,34],f/80):0;
    const a=rad*([86,75,73,75][r]+(n<72?1.5:-1.5)*f+90*j+correction);
    const d=spline([0,0,...shifts[r][j]],Math.max(0,(f-148)/16));
    const u=Math.cos(a),v=Math.sin(a);
    const x=96-d*v,y=112+d*u;
    const strength=clip(age/19);
    beam(ink,152,50001+j,x-208*u,y-208*v,a,416,strength);
    dot(ink,112,50003+j,x,y,0,0,strength);
  }
  const start=[78.8,147,125,127][r];
  if(n!==72)for(let w=0;w*30+start<f;w++){
    const t=f-start-30*w;
    if(t>64)continue;
    const phi=rad*(scatterAngles[r][w]??random(w)*30);
    for(let j=0;j<12;j++)ray(ink,95,51000+20*w+j,96,112,j*tau/12+phi,2.8,t);
  }
  if(n>=72){
    const times=spiralTimes[n-72];
    for(let i=0;i<245;i++){
      const section=Math.min(times.length-1,Math.floor(i/10));
      const base=times[section],next=times[section+1]??base+30;
      const t=f-base-(next-base)*(i/10-section);
      if(t<0)break;
      if(t>64)continue;
      const phase=(n===72?516.92:522.53)+i*13.907;
      for(let j=0;j<2;j++)ray(ink,95,52000+2*i+j,96,112,phase*rad+j*Math.PI,2.8,t);
    }
  }
}
// Rows of light from one wall, then from the other. Each goes out from its
// source and leaves twenty-five drops, all aimed at the player and then
// turned a tenth of a circle further from one drop to the next.
const lights=[
  {rows:5,top:16.7,gap:50,wait:4.5,first:58,every:179},{rows:8,top:13,gap:30,wait:4.8,first:68,every:210},
  {rows:9,top:16,gap:25,wait:5,first:74,every:210},{rows:12,top:16.7,gap:17.95,wait:4.9,first:73,every:210},
];
export function laneAt(f:number){
  const t=f/30;
  return {x:96+23*Math.sin(t*.94),y:181+8*Math.sin(t*.56)};
}
export function treasureSight(n:number,f:number){
  if(n<74||n>77)return null;
  const {rows,wait,first,every}=lights[n-74],i=Math.floor((f-first+12)/every);
  return i>=0&&f-first-i*every<rows*wait-8?laneAt(first+i*every):null;
}
function wander(h:number){
  if(h<33)return .235*h;
  const a=Math.min(19,h-33);
  return 7.755+.235*a+a*a*.625/38+.86*Math.max(0,h-52);
}
function purification(n:number,f:number,ink:Ink){
  const {rows,top,gap,wait,first,every}=lights[n-74];
  for(let i=0;first+i*every-90<=f;i++){
    const flip=i%2===1,key=50001+i*1650,aim=laneAt(first+i*every);
    if(f-first-i*every>430)continue;
    for(let j=0;j<rows;j++){
      const y=top+(j+(flip?.49:0))*gap,k=key+j*120,h=f-first-i*every-wait*j;
      if(h<-78)break;
      if(y>222)continue;
      const source=flip?0:192,to=flip?1:-1,col=flip?2:3;
      const gone=clip((h+13)/10)*192;
      if(gone<192){
        const a=clip((h+76)/8)*(.16+.84*ease((h+38)/9))*clip((192-gone)/80);
        beam(ink,150+col,k,source+to*gone,y,flip?0:Math.PI,192-gone,a);
      }
      const glow=clip((h+76)/9)*clip((-6-h)/8);
      if(glow>0)dot(ink,110+col,k+1,source-to*2,y,0,0,glow);
      if(h<-13)continue;
      const turn=random(k)*tau,d=wander(Math.max(0,h));
      for(let l=0;l<25;l++){
        const x=.6+7.97*l,seen=clip((h+13-Math.abs(x-source)/19.2)/4);
        if(!seen)continue;
        const phi=Math.atan2(aim.y-y,aim.x-x)+turn+to*l*tau/10;
        const u=Math.cos(phi),v=Math.sin(phi);
        dot(ink,flip?5:0,k+2+l,x+u*d,y+v*d,u,v,seen);
      }
    }
  }
}
export function treasure(n:number,f:number,ink:Ink){
  if(n<=65)jewel(n,f,ink);
  else if(n<=69)justice(n,f,ink);
  else if(n<=73)vajra(n,f,ink);
  else purification(n,f,ink);
}
