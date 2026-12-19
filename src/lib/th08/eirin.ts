import type { Ink } from './motion.ts';
import { clip,deg,dot,turn,between } from './four.ts';

// Ring centres from the intersections of independently measured spokes.
export const memoryCentres=[
  [[96,64],[125,59],[100,43],[122,25]],[[96,64],[125,61],[151,45],[128,62]],
  [[96,64],[125,60],[155,58],[128,45]],[[96,64],[126,63],[156,57],[128,47]]
];
const apolloSites=[[122,48],[126,53],[125,58],[125,58]];
const fields=[[96,64],[125,54],[152,44],[126,33],[151,48]];
function along(points:number[][],t:number,step:number,duration:number){
  if(t<0)return {x:points[0][0],y:points[0][1]};
  const k=Math.floor(t/step);
  return between(points[k%points.length],points[(k+1)%points.length],t%step/duration);
}
export function eirinPosition(no:number,time:number){
  const n=no%4,f=time*30;
  if(no<124||no>=148)return along([[96,64],[125,56],[148,39],[122,55]],f-89,no<124?210:146,26);
  if(no<128)return along(memoryCentres[n],f-94,113,18);
  if(no<132)return along(fields,f-22,130,23);
  if(no<136)return between([96,64],[88,48],(f-168)/22);
  if(no<140)return along([[96,64],apolloSites[n]],f-110,240,25);
  if(no<144)return between([96,64],[96,40],(f-31)/25);
  return {x:96,y:48};
}

// Constant velocities retain identity at intersections. Start the next
// wave without truncating the slow tail of the preceding volley.
export function volleys(data:Uint16Array,f:number,period:number,ink:Ink){
  for(let wave=0;wave*period<=f+85;wave++){
    const local=f-wave*period;
    for(let i=0;i<data.length;i+=6){
      const age=local+90-data[i]/16;
      if(age<=0)break;
      const u=(data[i+4]-32768)/4096,v=(data[i+5]-32768)/4096;
      const x=data[i+2]/128-128+u*age,y=data[i+3]/128-128+v*age;
      dot(ink,data[i+1],1+wave*3800+i/6,x,y,u,v,clip(age/3));
    }
  }
}

function vessel(galaxy:boolean,f:number,ink:Ink){
  const period=galaxy?152:211;
  for(let i=0;i<=5;i++){
    const local=f-period*i;
    if(local<0 || local>310)continue;
    const [sx,sy]=i?[125,56]:[96,64];
    const d=local-(galaxy?92:199);
    const drift=(turn(d,3)-turn(d-86,3))/86;
    const cx=148-68*drift,cy=180-115*drift;
    for(let j=0;j<16;j++){
      const t=local-j*3.15;
      const a=(j*22.5-90)*deg;
      const x=cx+40*Math.cos(a),y=cy+40*Math.sin(a);
      const p=(t-turn(t-44,4))/44;
      if(p<=0)break;
      const fade=clip(t/5)*clip(((galaxy?183:287)-local)/13);
      const px=sx+(x-sx)*p+24*Math.sin(p*Math.PI)*Math.sin(a);
      const py=sy+(y-sy)*p-16*Math.sin(p*Math.PI)*Math.cos(a);
      dot(ink,galaxy?112:117,20001+i*16+j,px,py,0,0,fade);
    }
  }
}

function memory(n:number,f:number,ink:Ink){
  const path=memoryCentres[n];
  for(let i=0;113*i<f+3;i++){
    const [x,y]=path[i%4];
    for(let k=0;k<5;k++){
      const r=f+1.6-i*113-24.5*k;
      if(r<=0||r>238)continue;
      const phase=[-4,2,3,4][n]+k*(n===3?3.1:-5.5);
      for(let j=0;j<=8;j++){
        const a=(phase-22.5*j)*deg,u=Math.cos(a),v=Math.sin(a);
        dot(ink,135,18001+i*60+k*10+j,x+u*r,y+v*r,u,v,clip(r/7));
      }
    }
  }
  // Three-way forks grow from the descending row and split again.
  // Keep the endpoints fixed while a new segment lights up.
  for(let wave=0;wave*113<f+2;wave++){
    const t=f-wave*113;
    if(t>106)continue;
    const origin=path[wave%4];
    const forks=[[origin[0],origin[1]+36,90]];
    const reach=n<2?45:40;
    for(let k=0;k<5;k++){
      const width=1<<k;
      const age=t-8-k*8;
      if(age<=0)break;
      const alpha=clip(age/7)*clip((102-t)/14);
      if(!alpha)break;
      for(let j=0;j<width;j++){
        const index=width+j-1,[x,y,angle]=forks[index];
        const key=20001+wave*150+4*index;
        dot(ink,n>1?115:110,key,x,y,0,0,alpha);
        const split=n>1?52:47;
        for(let m=0;m<2;m++){
          const a=angle+(m?split:-split),dx=reach*Math.cos(a*deg),dy=reach*Math.sin(a*deg);
          ink(n>1?145:140,x,y,dx,dy,alpha,key+1+m);
          forks.push([x+dx,y+dy,a]);
        }
      }
    }
  }
}
function life(n:number,f:number,data:Uint16Array,ink:Ink){
  for(let i=0;i<2;i++)for(let j=0;j<data.length;j+=4){
    const t=f-i*520-data[j];
    if(t<0)break;
    const alpha=clip(t/6)*clip((data[j+1]+8-t)/6);
    dot(ink,0,1+i*5000+j/4,data[j+2]/128-128,data[j+3]/128-128,0,0,alpha);
  }
  for(let wave=0;wave*130+119<f;wave++){
    const start=f-119-130*wave;
    const [x,y]=fields[1+wave%4];
    const branches=[3,5,6,6][n],speed=n>=2?1.98:1.49;
    for(let k=0;k<19;k++){
      const t=start-k*6;
      if(t<=0)break;
      const r=speed*t;
      if(r>257)continue;
      for(let j=0;j<branches;j++){
        const a=(j*360/branches+[10,18,38,26][n]+k*12.65+wave*25)*deg;
        const dx=Math.cos(a),dy=Math.sin(a);
        const key=16001+wave*700+5*(k*branches+j);
        if(k<8)dot(ink,n===0?132:135,key,x+dx*r,y+dy*r,dx*speed,dy*speed,clip(t/6));
        // Stagger the smaller beads behind each spiral arm.
        for(let b=1;b<=(n<2?2:4);b++){
          const age=t-b*1.3;
          if(age<=0)break;
          const dir=a+b*.046,u=speed*Math.cos(dir),v=speed*Math.sin(dir);
          dot(ink,n===0?62:65,key+b,x+u*age,y+v*age,u,v,clip(age/5));
        }
      }
    }
  }
}

function device(n:number,f:number,ink:Ink){
  const count=n===0?23:66,step=n===0?1:.5,speed=n===3?1.1:1;
  const phase=[99.94,40.75,134.77,-22.69][n];
  const start=[172.8,172.07,172,174][n];
  for(let i=Math.max(0,Math.ceil((f-start-258)/step));start+i*step<f;i++){
    const t=f-start-step*i;
    const a=(phase+360*i/count)*deg;
    for(let side=0;side<=(n===3?1:0);side++){
      const v=side?1.4:speed,dx=v*Math.cos(a),dy=v*Math.sin(a);
      dot(ink,50,i*2+side+1,88+dx*t,48.25+dy*t,dx,dy,clip(t/4));
    }
  }
  for(let w=0;w*390+27<f;w++){
    const t=f-w*390;
    const node=(s:number)=>[96+26*clip((s-160)/100),154-8*clip((s-75)/81)+91*clip((s-189)/166)];
    const [x,y]=node(t);
    const a=clip((t-43)/10)*clip((339-t)/13);
    if(a && n>=2)for(let j=0;j<5;j++){
      const h=(.85*t-1+22.5*j)*deg;
      ink(140,x,y,250*Math.cos(h),250*Math.sin(h),a,22001+10*w+j);
    }
    for(let k=0;k<14;k++){
      const age=t-31-15*k,r=age*.97;
      if(r<=0 || r>284)continue;
      const [x,y]=node(t-age);
      const count=[25,28,32,36][n];
      for(let j=0;j<count;j++){
        const h=(360*j/count+k*1.8)*deg,dx=Math.cos(h),dy=Math.sin(h);
        dot(ink,n===0?100:105,10001+1000*w+40*k+j,x+dx*r,y+dy*r,dx,dy,clip(age/7));
      }
    }
  }
}

function apollo(n:number,f:number,data:Uint16Array,ink:Ink){
  for(let wave=0;wave*240+20<f;wave++){
    const t=f-wave*240;
    const [x,y]=wave%2?apolloSites[n]:[96,64.2];
    for(let i=0;i<data.length;i+=5){
      const plane=data[i]/64,d=data[i+1]/128-128,speed=data[i+3]/100,id=data[i+4];
      const launch=(id===15?83:102)-(n===2?1:0);
      const start=22+i%14,age=t-start;
      if(age<=0||t>413)continue;
      const p=clip(age/29),r=p*p*(3-2*p);
      const along=speed*(launch-plane+turn(t-launch,2.5));
      const angle=data[i+2]/32000+(id===15?-1:1)*.46*(1-r);
      const light=clip((t-launch+12)/10);
      for(let j=0;j<16;j++){
        const a=angle+j*Math.PI/8,u=Math.cos(a),v=Math.sin(a);
        const px=x+(along*u+d*v)*r,py=y+(along*v-d*u)*r;
        if(px< -12||py< -12||px>204||py>236)continue;
        ink(id,px,py,u*speed,v*speed,clip(age/6),1+wave*3000+i/5*16+j,light,id+90);
      }
    }
  }
}

const orbits=[[150,96,40,0,2.5],[296,96,31,2.04,2.1],[376,96,30,-2.03,2.07],
  [456,96,31,0,2.5],[522,96,31,2.06,2.1],[562,96,31,1.27,3.9]];
function burial(data:Uint16Array,f:number,ink:Ink){
  for(let k=1;k<=data[0];k+=3){
    const x=data[k]/128-128,y=data[k+1]/128-128;
    const flight=Math.max(23,Math.hypot(x-96,y-46)/3.3);
    const a=f-data[k+2]+flight;
    const fade=clip(a/6)*clip((150-f)/8);
    if(!fade)continue;
    const p=clip(a/flight),r=p*(2-p);
    dot(ink,118,16001+k,96+(x-96)*r,46+(y-46)*r,(x-96)*(1-p)*2/flight,(y-46)*(1-p)*2/flight,fade);
  }
  for(let wave=0;wave<2;wave++)for(const [j,[start,x,y,u,v]] of orbits.entries()){
    const t=f-start-wave*466;
    if(t<=0 || t>170)continue;
    dot(ink,137,18001+wave*8+j,x+u*t,y+v*t,u,v,clip(t/5));
  }
}

function medicine(n:number,f:number,ink:Ink){
  // The lattice alternates between two banks of stationary rays.
  // A vertical pulse bridges the two banks during the handover.
  for(let w=0;w*360<f+15;w++){
    const age=f-w*360;
    const fade=clip((age+15)/12)*clip((337-age)/14);
    if(!fade)continue;
    const bank=Math.sin((age+1)*Math.PI/21);
    const key=16001+120*w;
    for(let b=0;b<2;b++){
      const a=Math.min(fade,clip(.45+(b?bank:-bank)*1.31));
      if(!a)continue;
      for(let side=0;side<2;side++)for(let j=0;j<5;j++){
        const s=side?1:-1;
        const x=j*48,y=112+s*(b*55+27*(j%2));
        const k=key+40*b+side*20+3*j;
        if(j<4)ink(140,x,y,48,s*(j%2?-27:27),a,k);
        dot(ink,110,k+1,x,y,0,0,a);
      }
    }
    const pulse=Math.min(fade,clip(1.18-1.28*Math.abs(bank)));
    if(pulse)ink(140,96,57,0,110,pulse,key+80);
  }
  // The second movement opens a clear sector and carries it round the wheel.
  for(let i=0;i*24+330<f;i++){
    const age=f-330-i*24,r=1.41*age;
    if(r>164)continue;
    const count=14+n*3;
    for(let j=0;j<count*2;j++){
      const a=(180+360*j/(2*count)+i*9)*deg;
      const u=Math.cos(a),v=Math.sin(a);
      dot(ink,15,20001+i*48+j,96+r*u,112.25+r*v,u,v,clip(age/5));
    }
  }
}

export function eirinField(no:number,t:number,data:Uint16Array,ink:Ink){
  const n=no%4,f=t*30;
  if(no<124||no>=148){
    volleys(data,f,no<124?422:304,ink);
    vessel(no>=148,f,ink);
  }else if(no<128){
    volleys(data,f,452,ink);
    memory(n,f,ink);
  }else if(no<132)life(n,f,data,ink);
  else if(no<136)device(n,f,ink);
  else if(no<140)apollo(n,f,data,ink);
  else if(no<144){
    volleys(data.subarray(1+data[0]),f,466,ink);
    burial(data,f,ink);
  }else{
    volleys(data,f,644,ink);
    medicine(n,f,ink);
  }
}
