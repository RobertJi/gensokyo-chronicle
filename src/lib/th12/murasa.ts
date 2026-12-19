import {braids} from '../th08/braids.ts';
import {type Ink,clip,dot,ease,rad,random,tau} from './field.ts';

const pulses=[
  [[1,133.8,100.9,-2.94],[106,38.8,77.5,1.36],[211,93.7,176.2,2.28],[312,131,88.8,-3.23],
   [410,56.2,78.5,-3.31],[497.5,62.9,171.1,-1.75],[582,146.1,152.2,.3],[662,151.6,109.5,3.89],[742,158,45,0],[816,54,53,1.7]],
  [[1.5,58.5,96.7,-.47],[94,30.9,186,3.51],[185.4,147.5,130.7,2.54],[273,96.1,56.4,-3.47],
   [357,39.8,83.1,-2.12],[428,34.8,177.2,4.1],[524,27.1,41.6,4.15],[583,31,185.5,2.68],[652,161,185.5,.74],[713,163,62,0],[774,45,51,-1]],
  [[4,131.4,99.9,2.33],[79,31.5,186.1,-1.05],[149,162,182,-.37],[225,159,45.6,1.96],
   [287.5,41.9,44.6,-2.6],[358,43,160,-2.67],[416,141.6,176.7,-.04],[476,151.1,59.6,2.42],
   [536.5,49.3,43.9,-2.26],[590,36.6,165.2,-3.49],[651,146,185.6,-3.21],[710,158,57,0],[767,49,53,-1],[823,46,188,3]]
];
const periods=[600,480,720,480,696,464,348,348,660,264,264,528];
const tours=[
  [[96,64],[58,69],[94,38],[131,51],[96,64]],
  [[96,64],[137,57],[97,60],[54,35]],
  [[96,64],[57,54],[97,41],[137,62],[97,46],[52,67]],
  [[96,64],[138,46],[99,39],[57,48]],
  [[96,64],[66,44],[112,53],[140,63],[107,48],[61,63]],
  [[96,64],[124,48],[96,41],[63,63]],
  [[96,64],[121,51],[76,47]],
  [[96,64],[97,50],[64,62]]
];
function post(n:number,j:number){
  const list=tours[n-43],p=list[j%list.length];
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
  const cycle=n<=46?120:116,i=Math.floor(f/cycle),p=post(n,i),q=post(n,i+1);
  const s=ease((f%cycle-(n<=46?31:93))/(n<=46?27:23));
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

function anchor(n:number,f:number,ink:Ink){
  const aim=[[0,-61,21,-49,31], [8,-14,23,25],[18,-55,12,29,-48,17],[15,-1,25,-21]][n-43];
  for(let j=0;j*120<=f;j++){
    const t=f-j*120,key=50001+3000*j;
    if(t>326)continue;
    const p=post(n,j),q=post(n,j+1);
    const a=Math.PI/2+rad*aim[j%aim.length],u=Math.cos(a),v=Math.sin(a);
    const d=Math.min((u<0?14-p.x:178-p.x)/u,(211-p.y)/v);
    const impact={x:p.x+u*d,y:p.y+v*d};
    const out=ease((t-9)/37),back=ease((t-57)/38);
    const x=p.x+(impact.x-p.x)*out+(q.x-impact.x)*back;
    const y=p.y+(impact.y-p.y)*out+(q.y-impact.y)*back;
    const th=a+(Math.atan2(impact.y-q.y,impact.x-q.x)-a)*ease((t-43)/19);
    dot(ink,204,key,x,y,Math.cos(th),Math.sin(th),clip(t/7)*clip((102-t)/10));
    for(let h=0;h<2;h++){
      const c=h?q:p,ax=impact.x-c.x,ay=impact.y-c.y;
      const len=Math.hypot(ax,ay),count=Math.floor(len/(n===43?15:9));
      const lanes=h?(n===43?0:2):(n===43?2:n===44?4:6);
      for(let k= -11;k<count;k++)for(let m=0;m<lanes;m++){
        const off=(k+.4)/count;
        const age=t-(h?60+22*(1-off):Math.max(0,13+30*off));
        if(age<0)continue;
        const a0=Math.atan2(ay,ax),sign=(m%2?1:-1)*(h?1:-1);
        const direction=a0+sign*1.41;
        const hold=Math.max(0,age-9);
        const base=hold<12?hold*hold/24:hold-6;
        const accelerate=Math.max(0,age-(n===43?34:39));
        const drift=n===43?.62*age+.042*accelerate**2:
          [.71,.96,1.19][Math.floor(m/2)]*base+.013*accelerate**2;
        const sx=Math.cos(direction),sy=Math.sin(direction);
        dot(ink,m>=2?0:1,key+1+h*280+6*(k+11)+m,c.x+ax*off+sx*drift,c.y+ay*off+sy*drift,sx,sy,clip(age/6));
      }
    }
    const splash=n<45?19:52;
    for(let k=0;k<splash;k++){
      const z=key+600+k;
      const age=t-43-17*random(z);
      if(age<0)continue;
      const va=random(3*z)*tau,speed=.6+random(z+4)*1.2;
      const s=19*ease(age/22)+Math.max(0,age-60)**2*.005;
      dot(ink,k%2&&n>44?0:1,z,impact.x+Math.cos(va)*speed*s,impact.y+Math.sin(va)*speed*s+.017*Math.max(0,age-55)**2,
        Math.cos(va)*speed,Math.sin(va)*speed+.034*Math.max(0,age-55),clip(age/6));
    }
  }
}

function vortex(n:number,f:number,ink:Ink){
  for(let j=0;j*116<=f;j++){
    const t=f-j*116,p=post(n,j);
    if(t>338)continue;
    const count=[9,10,11,12][n-47]+Math.min(4,j);
    for(let i=0;i<count;i++){
      const a=(i+.36)*tau/count+j*.52;
      for(let k=0;k<(n<49?6:7);k++){
        const key=50001+j*1000+16*i+k;
        const h=t-5-.97*k-random(key)*8;
        if(h<0)continue;
        const radius=37+k*19+random(key+43)*6;
        const phi=a+.065*Math.sin(.7*k+.4*i)+.11*(random(key)-.5);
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
export function murasa(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n>=55)return ghost(n,f,ink);
  braids(data,f,periods[n-43],ink);
  if(n<=46)anchor(n,f,ink);
  else if(n<51)vortex(n,f,ink);
  else harbour(n,f,ink);
}
