import {type Ink,clip,ray,beam,dot,ease,random,tau,rad} from './field.ts';

const step=(n:number)=>n===34?130:120;
export function ichirinAt(n:number,f:number){
  if(n<=30)return {x:96,y:58};
  if(n<=34){
    const cycle=step(n),phase=f%cycle;
    const flip=Math.floor(f/cycle)%2?-1:1;
    return {x:96+flip*53*(1-2*ease((phase-cycle+39)/32)),y:53};
  }
  if(n<=38)return {x:96+17*Math.sin(f*.026),y:62+8*Math.cos(f*.041)};
  return {x:96,y:96};
}

// The fist is the leading edge of a cloud. A finite acceleration interval
// joins the wind-up to the very fast straight portion of a punch.
function drive(t:number,speed=10.6){
  return speed*(t<=0?0:t<12?t*t/24:t-6);
}
function fist(ink:Ink,key:number,x:number,y:number,a:number,alpha:number,side=1){
  if(alpha>0&&x> -85&&x<277&&y> -85&&y<309)
    ink(side===1?202:203,x,y,Math.cos(a),Math.sin(a),alpha,key);
}
function burst(ink:Ink,key:number,x:number,y:number,age:number,ways:number,turn:number,speed=1){
  if(age<0||age>350)return;
  for(let j=0;j<ways;j++)ray(ink,6,key+j,x,y,turn+j*tau/ways,speed,age);
}
// Every fist after the opening pair picks its mark as it comes out of the
// cloud. On the lower ranks it stops above the player and drops straight. On
// the higher ones it comes from the side and strikes along the line it took.
export function bait(f:number){return {x:96+58*Math.sin(f*.0197+.35),y:181+4*Math.sin(f*.031)}}
type Punch={at:number;x:number;a:number};
function punches(n:number,until:number){
  const list:Punch[]=[],down=Math.PI/2;
  const start=[4,4,7,6][n-27];
  for(const x of [39,153])list.push({at:start,x,a:down});
  const strike=(at:number,x:number)=>{
    const p=bait(at);
    list.push({at,x,a:Math.atan2(p.y-48,p.x-x)});
  };
  if(n<29)for(let at=[84,86][n-27];at<until;at+=60)list.push({at,x:bait(at).x,a:down});
  else if(n===29){
    strike(43,64);strike(43,128);
    for(let i=0;117+62*i<until;i++){strike(117+62*i,43);strike(117+62*i,i%2?132:103)}
  }else{
    strike(35,55);strike(35,140);
    for(let i=0;62+66*i<until;i++){
      const x=(i+1)%4<2?137:58;
      strike(62+66*i,x);strike(77+66*i,x);
    }
  }
  return list;
}
export function ichirinSight(n:number,f:number){
  if(n<27||n>30)return null;
  return punches(n,f+5).some(p=>p.at>20&&f>=p.at-5&&f<=p.at+2)?bait(f):null;
}
function dive(n:number,f:number,ink:Ink){
  const count=[36,38,30,30][n-27],loose=(t:number)=>-48*(1-ease(t/16))+drive(t-33,5.2);
  punches(n,f).forEach((p,w)=>{
    const t=f-p.at;
    if(t<0||t>400)return;
    const u=Math.cos(p.a),v=Math.sin(p.a),key=50001+w*80,d=loose(t);
    // The wind-up comes straight down before the arm turns into its line.
    const x=p.x+u*Math.max(0,d),y=48+(d<0?d:v*d);
    fist(ink,key,x,y,p.a,clip(t/6),p.x>96?1:-1);
    // Grains shake loose while the arm gathers speed.
    for(let l=0;l<count;l++){
      const k=key+1+l,birth=37+15*l/count,h=t-birth;
      if(h<0)continue;
      const q=loose(birth),phi=(l*.382+.3*random(k))*tau,speed=.68+.4*random(k+7);
      const du=Math.cos(phi),dv=Math.sin(phi);
      dot(ink,6,k,p.x+u*q+du*(8+speed*h),48+v*q+dv*(8+speed*h),du,dv,clip(h/6));
    }
  });
}
function punchingBag(n:number,f:number,ink:Ink){
  const cycle=step(n),count=[2,3,5,7][n-31];
  for(let w=0;w*cycle<=f;w++){
    const t=f-cycle*w,sgn=w%2?-1:1;
    const key=50001+1200*w;
    if(t>416)continue;
    const side=96-96*sgn;
    for(let l=0;l<count;l++){
      const time=t-16-l*(n===34?8:10);
      if(time<0)break;
      const y=116+51*random(114*w+32*l+2);
      const d=drive(time-19);
      fist(ink,key+l,side+sgn*(d-12),y,sgn>0?0:Math.PI,clip(time/8)*clip((58-time)/10),sgn);
      const width=n<33?20:26;
      for(let j=0;j<width;j++){
        const k=key+30+l*28+j;
        const age=time-35-random(k+187)*9;
        if(age<0)continue;
        const x=15+162*random(2*k);
        const u=(random(k+31)-.5)*.38,v=.96+random(2*k+71)**1.8*2.04;
        dot(ink,6,k,x+u*age,-4+v*age,u,v,clip(age/7));
      }
    }
  }
}
function smash(n:number,f:number,ink:Ink){
  const hard=n>=37,interval=hard?95:160;
  for(let w=0;w*interval<=f;w++){
    const t=f-interval*w;
    if(t>512)continue;
    for(let j=0;j<4;j++){
      const y=hard?39+51*j:8+64*j;
      const clock=hard?(w%2?23+j*4:5+j*18):j*40;
      const age=t-clock;
      if(age<0)continue;
      const key=50001+w*1000+j*200;
      if(hard){
        const side=(Math.floor(w/2)+j)%2?1:-1;
        const x=96-93*side;
        const d=drive(age-(w%2?33-4*j:20),10.6);
        fist(ink,key,x+side*(d-14),y,side>0?0:Math.PI,clip(age/9),side);
        const hit=(w%2?33-4*j:20)+14;
        burst(ink,key+1,x+side*60,y,age-hit,18,j*.37);
        if(n===38)burst(ink,key+20,x+side*131,y,age-hit-7,20,j*.37+.15);
      }else{
        for(const sign of [-1,1]){
          const r=120-84*ease((age+10)/22);
          fist(ink,key+(sign===1?1:0),96-sign*r,y,sign>0?0:Math.PI,clip(age/6)*clip((26-age)/9),sign);
          burst(ink,key+(sign===1?30:10),96-sign*44,y,age-13,n===35?9:14,.3*j+sign*.5);
        }
      }
    }
  }
}
export function unzan(n:number,f:number){
  if(n<31||n>34&&n<39)return [];
  if(n<=34){
    const cycle=step(n),t=f%cycle;
    const side=Math.floor(f/cycle)%2?1:-1;
    return [{x:96+side*82,y:52,a:clip(t/12)*clip((cycle-16-t)/21)}];
  }
  return [-1,1].map(s=>({x:96+s*51,y:85,a:clip(f/23)}));
}
// Rotation of each 16-way fan, in degrees modulo 22.5. Measured below
// the two faces so the white clouds don't register as laser segments.
const angles=[
  [[15.9,18.7,19.9,3.9],[1.8,19.6,20,20.4],[6.4,5,9.7,5.6],
   [6.4,15.9,19.4,16.4],[7.9,17.9,10.1,18.9],[21.9,7.1,11.6,15.9]],
  [[2.8,18.2,20.9,20.5],[8.8,6.5,16.8,20.8]],
  [[3.8,19.7,11.9,7.4],[7.3,7.9,17.3,12.4],[13.1,6.1,14.5,12.4],[12.1,12.1,7.3,16.9]],
  [[14.8,13,13,18.4],[17.8,5.8,18,7.3],[8.5,6.3,5.8,2.8],[10.5,14.5,19.2,9.8],[6.6,21.6,15.1,2.1],[3.6,13.9,14.6,11.1]]
];
function glare(n:number,f:number,ink:Ink){
  const cycle=[288,284,226,220][n-39];
  const start=[62,51,56,49][n-39];
  const delay=[56,56,56,55][n-39];
  const fans=angles[n-39];
  for(let i=0;cycle*i<=f;i++){
    const time=f-cycle*i,key=50001+i*1400;
    if(time>cycle+310)continue;
    for(let j=0;j<(n<=40?3:4);j++)for(let eye=0;eye<4;eye++){
      const age=time-start-j*delay;
      if(age<0||age>185)continue;
      const k=key+j*320+eye*72;
      const x=[17,69,122,174][eye],y=eye===0||eye===3?71:83;
      const ordinal=i*(n<=40?3:4)+j;
      const phase=ordinal<fans.length?fans[ordinal][eye]*rad:random(ordinal*7+eye)*tau/16;
      const head=2.5*age,tail=Math.max(0,head-69);

      for(let l=0;l<16;l++){
        const a=l*tau/16+phase;
        beam(ink,146,k+1+l,x+tail*Math.cos(a),y+tail*Math.sin(a),a,head-tail,clip(age/6)*clip((185-age)/10));
      }
      dot(ink,116,k,x,y,0,0,clip(age/6)*clip((27-age)/10));
    }
    const t=time-(n===39?210:n===40?182:n===41?146:125);
    if(t<=0)continue;
    for(const s of [-1,1]){
      const k=key+(s<0?1281:1336);
      const r=145-(n===39?70:103)*ease(t/31);
      const y=176+26*Math.cos(i*1.75);
      fist(ink,k,96-s*r,y,s>0?0:Math.PI,clip(t/8)*clip((52-t)/16),s);
      if(n<41)continue;
      for(let l=0;l<23;l++){
        const age=t-29-9*random(k+l);
        if(age>0)ray(ink,5,k+1+l,96-56*s,y,random(l+2*k)*tau,1.97,age);
      }
    }
  }
}
export function ichirin(n:number,f:number,ink:Ink){
  if(n<=30)dive(n,f,ink);
  else if(n<=34)punchingBag(n,f,ink);
  else if(n<=38)smash(n,f,ink);
  else glare(n,f,ink);
}
