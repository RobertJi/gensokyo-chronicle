import {type Ink,clip,dot,ease,rad,random,spline,tau} from './field.ts';

const pulses=[
  [[1,133.8,100.9,-2.94],[106,38.8,77.5,1.36],[211,93.7,176.2,2.28],[312,131,88.8,-3.23],
   [410,56.2,78.5,-3.31],[497.5,62.9,171.1,-1.75],[582,146.1,152.2,.3],[662,151.6,109.5,3.89],[742,158,46,0],[812,54,53,0.4],[873,48,34,0.8],[940,32,186,1.2],[1002,162,186,1.6],[1083,150,68,2],[1134,50,42,2.4],[1205,96,176,2.8]],
  [[1.5,58.5,96.7,-.47],[94,30.9,186,3.51],[185.4,147.5,130.7,2.54],[273,96.1,56.4,-3.47],
   [357,39.8,83.1,-2.12],[428,34.8,177.2,4.1],[524,27.1,41.6,4.15],[583,31,185.5,2.68],[652,161,185.5,.74],[716,150,52,0],[773,68,54,0.4],[833,42,92,0.8],[893,138,180,1.2],[955,158,66,1.6],[1017,24,108,2],[1079,30,186,2.4],[1145,144,184,2.8],[1207,150,56,3.2]],
  [[4,131.4,99.9,2.33],[79,31.5,186.1,-1.05],[149,162,182,-.37],[225,159,45.6,1.96],
   [287.5,41.9,44.6,-2.6],[358,43,160,-2.67],[416,141.6,176.7,-.04],[476,151.1,59.6,2.42],
   [536.5,49.3,43.9,-2.26],[590,36.6,165.2,-3.49],[651,146,185.6,-3.21],[711,156,68,0],[771,50,50,0.4],[832,34,164,0.8],[893,148,184,1.2],[954,156,70,1.6],[1015,52,46,2],[1076,36,162,2.4],[1136,142,182,2.8],[1197,156,66,3.2]]
];
const tours=[
  [[96,64],[66,44],[112,53],[140,63],[107,48],[61,63]],
  [[96,64],[124,48],[96,41],[63,63]],
  [[96,64],[121,51],[76,47]],
  [[96,64],[97,50],[64,62]]
];
function post(n:number,j:number){
  const list=tours[n-47],p=list[j%list.length];
  return {x:p[0],y:p[1]};
}
export function murasaAt(n:number,f:number){
  if(n>=55){
    const route=pulses[n-55];
    let i=0;
    while(i+1<route.length&&route[i+1][0]<f+7)i++;
    const [t,x,y]=route[i],[,px,py]=route[Math.max(0,i-1)];
    const s=ease((f-t+7)/10);
    return {x:px+s*(x-px),y:py+s*(y-py)};
  }
  if(n>=51){
    const cycle=beats[n-51],i=Math.floor(f/cycle),a=ease((f%cycle-80)/35);
    const p=port(n,i),q=port(n,i+1);
    return {x:p.x+(q.x-p.x)*a,y:p.y+(q.y-p.y)*a};
  }
  if(n<=46)return castAt(n,f);
  const cycle=116,i=Math.floor(f/cycle),p=post(n,i),q=post(n,i+1);
  const s=ease((f%cycle-93)/23);
  return {x:p.x+s*(q.x-p.x),y:p.y+s*(q.y-p.y)};
}
const beats=[145,155,154,132];
const bearings=[[-4,12,16,-1,19],[-18,14],[11,-8],[14,2,-15,0]];
function port(n:number,i:number){
  const list=n===51?[[96,64],[124,43],[89,50],[58,44],[91,54]]:
    n===52?[[96,64],[138,48],[95,58],[63,45]]:
    n===53?[[96,64],[128,45],[72,53]]:[[96,64],[127,46],[86,52],[55,60]];
  const [x,y]=list[i%list.length];
  return {x,y};
}
function drop(ink:Ink,key:number,x:number,y:number,a:number,t:number,d:number,birth:number,col:number){
  const h=t-birth,b=Math.max(0,h-8);
  if(h<=0)return;
  const u=Math.cos(a),v=Math.sin(a),s=(random(key)-.5)*1.85;
  const coast=b<18?b*b/36:b-9;
  const dx=s+u*.46,dy=v*.43+.26*random(key+12);
  dot(ink,col,key,x+u*d+coast*dx,y+v*d+coast*dy+.0075*b*b,dx,dy+.015*b,clip(h/6));
}

// Observation clock, point of release and bearing relative to vertical.
// The next throw follows the return, so the periods differ with the aim.
const casts=[
  [[0,95.4,64,1.25],[117,49.3,91.2,-62],[235,95.1,45.4,15.7],[365,129.2,39.3,-45.6],
   [465,92,83,-25],[581,57,91,27],[706,100,57,-38],[827,142,43,22]],
  [[3,96.8,64.4,9.4],[125,139.3,73.7,-13.3],[246,101,62,23.8],[378,138.2,52.6,-13.6],
   [496,112.8,77,69],[614,72,50,13],[745,116,69,-12],[867,71,51,25]],
  [[9,97.8,64.4,17.6],[135,43.8,57.7,-46.65],[267,98,64.7,38.8],[389,44,59.4,-40.1],
   [532,80.3,43.4,14.5],[665,122.9,52.6,-5.2],[796,86,54,24],[920,43,62,-45]],
  [[14,98.6,64.9,22.46],[141.5,137.5,40.8,.38],[269.5,95.6,46.3,42],[392,137.6,66.8,-1.54],
   [519,95,50,-33],[649,141,48,21],[780,97,52,33],[910,60,50,-41]]
];
function castAt(n:number,f:number){
  const list=casts[n-43];
  let j=0;
  while(j+2<list.length&&list[j+1][0]<=f)j++;
  const [start,x,y]=list[j],[,tx,ty]=list[j+1];
  const age=f-start,s=ease((age-31)/29);
  return {x:x+s*(tx-x),y:y+s*(ty-y),age};
}
// The anchor takes its line from the player as it forms and keeps it through
// the wind-up. The player is caught on that line and breaks away late.
export const lock=-12;
export function mark(n:number,j:number){
  const [start,x,y,bearing]=casts[n-43][j],a=Math.PI/2+rad*bearing;
  const u=Math.cos(a),v=Math.sin(a);
  const d=Math.min((u<0?20-x:172-x)/u,(182-y)/v);
  return {at:Math.max(0,start+lock),x:x+u*d,y:y+v*d};
}
export function murasaSight(n:number,f:number){
  if(n>=55){
    // She turns up where the player has just been.
    for(const [at,x,y] of pulses[n-55].slice(1))if(f>=at-46&&f<=at-38)return {x:clip((x-14)/164)*164+14,y};
    return null;
  }
  if(n<43||n>46)return null;
  for(let j=0;j<casts[n-43].length;j++){
    const m=mark(n,j);
    if(f>=m.at-7&&f<=m.at+20)return m;
  }
  return null;
}
export function wake(n:number,f:number){
  const t=castAt(n,f).age;
  return 158*ease((t-5)/19)*ease((49-t)/15);
}

// Transverse travel of a row, measured in the rotating frame of the
// anchor. Knots are four ticks apart after the initial linear motion.
const spread=[
  [14,17,20.5,23,27,31.5,38,46,55.5,65.5,79,92.5,108,125,143,163],
  [9.2,11,13,15,17,19.4,22.8,25.3,27.7,31.5,35.7,40.2,45.7,50,55.5,61],
  [13.6,16,19.5,22.2,24.5,29,33.8,37.1,39.5,46.7,53.5,58.7,65,71,76.5,82.5],
  [13.6,16,19.5,22.2,24.5,29,34,42,52.5,63,75,89,104,122,142,163],
  [19.7,22,27.5,33,37,43,50.5,60,69.5,81.5,94,108,124,142,162,184],
  [16,19,22,26,30,35.5,43,50.5,60.5,71.5,84,99,115,133,153,175],
  [23,27.5,33,39.5,44.5,51,58.5,67.5,79.5,92,106,122,140,160,182,206],
  [27.5,34.5,42,50,56.5,65,74.5,85,98,112,128,146,166,188,212,238]
].map(row=>{
  const first=row[0],end=row.at(-1)!;
  return [0,.2*first,.4*first,.6*first,.8*first,...row,2*end-row.at(-2)!];
});
const fronts=[[0],[1,2,3],[1,2,3,4],[1,2,5,6,7]];
const along=[-6,-6,-6,-6,-6,-6,-5.7,-5.3,-4.5,-3.7,-2.5,-.9,1.65,6.5,11.9,18.9,27.86,38.93];
const leadKnots=[...along,52.38,66.38];
function anchor(n:number,f:number,ink:Ink){
  const list=casts[n-43],rows=fronts[n-43];
  for(let j=0;j+1<list.length;j++){
    const [start,px,py,bearing]=list[j],[,qx,qy]=list[j+1];
    const t=f-start,key=50001+1000*j;
    if(t< -12||t>=246)continue;
    const a=Math.PI/2+rad*bearing,u=Math.cos(a),v=Math.sin(a);
    const d=Math.min((u<0?15-px:177-px)/u,(205-py)/v);
    const ix=px+u*d,iy=py+v*d;
    const hit=24+(d-52)/7;
    // The anchor accelerates with the row being laid down. Round off
    // the last few units of travel before it rests at the field edge.
    const lead=t<24?spline(leadKnots,(t+12)/2):52.38+(t-24)*7;
    const left=d-lead-17;
    const out=clip(1-.5*(left+Math.hypot(left,20))/d);
    const back=ease((t-hit-20)/42);
    const x=px+(ix-px)*out+(qx-ix)*back;
    const y=py+(iy-py)*out+(qy-iy)*back;
    const th=a+(Math.atan2(iy-qy,ix-qx)-a)*ease((t-hit-12)/16);
    dot(ink,204,key,x,y,Math.cos(th),Math.sin(th),clip((t+9)/8)*clip((hit+67-t)/10));
    for(let i=0;i<30;i++){
      const birth=2*i-12,age=t-birth;
      const r=birth>=24?52.38+(birth-24)*7:along[i];
      if(r>d-6||age<=0||age>=182)continue;
      const bend=(birth-16)*.048;
      for(const sign of [-1,1]){
        const angle=a+sign*(Math.PI*.5-bend);
        const dx=Math.cos(angle),dy=Math.sin(angle);
        for(const [l,row] of rows.entries()){
          const knots=spread[row];
          const s=age<80?spline(knots,age/4):knots[20]+(age-80)*(knots[20]-knots[19])/4;
          const k=key+1+i*10+(sign<0?5:0)+l;
          dot(ink,0,k,px+r*u+s*dx,py+r*v+s*dy,dx,dy,clip(age/6)*clip((182-age)/10));
        }
      }
    }
    const splash=n<45?19:52;
    for(let i=0;i<splash;i++){
      const z=key+600+i,age=t-hit-6*random(z);
      if(age<0)continue;
      const direction=random(3*z)*tau,speed=.55+random(z+4)*1.3;
      const sx=Math.cos(direction)*speed,sy=Math.sin(direction)*speed;
      const s=20*ease(age/23)+Math.max(0,age-116)**2*.004;
      dot(ink,i%2&&n>44?0:1,z,ix+sx*s,iy+sy*s+.012*Math.max(0,age-112)**2,
        sx,sy+.024*Math.max(0,age-112),clip(age/6)*clip((184-age)/16)*clip((244-t)/16));
    }
  }
}

function vortex(n:number,f:number,ink:Ink){
  for(let j=0;j*116<=f;j++){
    const t=f-j*116,p=post(n,j);
    if(t>338)continue;
    const count=[30,31,33,34][n-47]+Math.min(4,j);
    for(let i=0;i<count;i++){
      const a=(i+.36)*tau/count+j*.52;
      for(let k=0;k<(n<49?6:7);k++){
        const key=50001+j*1000+16*i+k;
        const h=t-5-.97*k-random(key)*8;
        if(h<0)continue;
        const radius=30+k*19+random(key+43)*17;
        const phi=a+.065*Math.sin(.7*k+.4*i)+.21*(random(key)-.5);
        const release=Math.max(0,h-38-22*random(3*key));
        const speed=1.65+1.04*random(key+29);
        const d=release<43?release**2/86:release-21.5;
        const tilt=[0,-.24,.22,.09][j%4];
        const r=radius+13*ease(h/51);
        dot(ink,11,key,p.x+r*Math.cos(phi)+d*tilt,p.y+r*Math.sin(phi)+d*speed,tilt,1,clip(h/8));
      }
    }
  }
}

function harbour(n:number,f:number,ink:Ink){
  const ways=[8,10,10,12][n-51];
  const cycle=beats[n-51],angles=bearings[n-51];
  for(let j=0;j*cycle<=f;j++){
    const t=f-j*cycle,key=50001+j*1800;
    if(t>364)continue;
    const p=port(n,j),q=port(n,j+1);
    for(let k=0;k<ways;k++){
      const a=k*tau/ways+rad*angles[j%angles.length],u=Math.cos(a),v=Math.sin(a);
      const len=Math.min((u<0?22-p.x:170-p.x)/u,(v<0?22-p.y:202-p.y)/v);
      const exit=ease((t-16-(n===52?10:0))/38);
      const back=ease((t-cycle+34)/44);
      const r=25+(len-25)*exit;
      const base=key+k*144;
      const x=p.x+u*r+(q.x-p.x-u*(r-18))*back;
      const y=p.y+v*r+(q.y-p.y-v*(r-18))*back;
      dot(ink,204,base,x,y,u,v,clip(t/10)*clip((cycle-t)/6));
      for(let z=0;z<(n<53?1:2);z++){
        const count=Math.floor(len/(n===51?7:6));
        for(let l=0;l<count;l++){
          const off=(l+.6)/count;
          const g=base+1+z*32+l;
          const phi=a+(z?-.038:.038);
          drop(ink,g,p.x,p.y,phi,t,off*len,19+off*26,z?1:0);
        }
      }
      if(n<53)continue;
      for(let m=0;m<14;m++){
        const q=base+84+m;
        const age=t-45-random(q)*8;
        if(age<=0)continue;
        const b=tau*random(q*7),dx=1.22*Math.cos(b),dy=1.22*Math.sin(b);
        dot(ink,m%2?0:1,q,p.x+u*len+age*dx,p.y+v*len+age*dy+.012*age**2,dx,dy+.024*age,clip(age/6));
      }
    }
  }
}
function ghost(n:number,f:number,ink:Ink){
  const route=pulses[n-55];
  for(let j=0;j<route.length;j++){
    const [time,x,y,phase]=route[j];
    const age=f-time;
    if(age<0||age>340)continue;
    const q=age*age,r=14.1+.00545*q;
    const radii=[r,13+.004*q,.00665*q-28,.004*q-19];
    if(n>=56)radii.push(r+8,radii[2]-8);
    if(n>=57)radii.push(r-8,radii[2]+8,radii[2]-16);
    for(let k=0;k<radii.length;k++){
      const d=radii[k];
      if(d<=4||d>306)continue;
      const alpha=clip((age-[0,29,56,68,1,68,18,54,76][k])/7)*clip((d-4)/9);
      if(!alpha)continue;
      for(let l=0;l<40;l++){
        const a=l*tau/40+rad*phase,u=Math.cos(a),v=Math.sin(a);
        dot(ink,17,50001+500*j+40*k+l,x+d*u,y+d*v,u,v,alpha);
      }
    }
  }
}
export function murasa(n:number,f:number,ink:Ink){
  if(n>=55)return ghost(n,f,ink);
  if(n<=46)return anchor(n,f,ink);
  if(n<51)vortex(n,f,ink);
  else harbour(n,f,ink);
}
