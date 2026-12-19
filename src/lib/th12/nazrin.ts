import { type Ink,beam,clip,dot,edge,ease,rad,random,spline,tau } from './field.ts';

function rodX(no:number,f:number){
  const period=no===1?108:90;
  const t=(f+(no===1?8:3))%(2*period);
  return 144-96*ease(t/70)+96*ease((t-period)/70);
}

function rods(no:number,f:number,ink:Ink){
  const hard=no===1,period=hard?108:90;
  for(let w=0;w*period<=f;w++){
    const t=f-w*period;
    if(t>369)continue;
    const key=1+460*w;
    // Cross at the zenith. The two rays then rest on either side of the
    // bottom corridor before the next horizontal traverse.
    const phase=hard?[0,17,35,54,81,117,170,215,247.5,247.5]:
      [0,14,39,63,90,126,180,213,256,256];
    const rot=-rad*spline(phase,t/(hard?8:7.2));
    const alpha=clip(t/6)*clip(((hard?90:80)-t)/7);
    for(let j=0;j<2;j++){
      beam(ink,147,key+j,rodX(no,f),72,j?Math.PI-rot:rot,242,alpha);
    }
    // Purple drops come in short showers from above the top edge, with
    // a small horizontal drift and a range of terminal velocities.
    const count=hard?24:35;
    for(let j=0;j<count;j++){
      const k=key+3+j;
      const age=t-(hard?46:42)-random(3*k)*18;
      if(age<=0)continue;
      const x=193*random(k+35),u=.43*(random(k*2)-.5);
      const v=.92+2.6*random(4*k)**2;
      dot(ink,17,k,x+age*u,-9+v*age,u,v,clip(age/5));
    }
  }
}

const searchOrigins=[[96,72],[60,58],[132,58],[96,80]];
const cadence=[0,0,0,125,113,80,56];
function searchPoint(n:number,f:number){
  const period=cadence[n],i=Math.floor(f/period)%4;
  const [x,y]=searchOrigins[i],[u,v]=searchOrigins[(i+1)%4];
  const p=ease(1-(period-f%period)/Math.min(26,period/2));
  return {x:x+p*(u-x),y:y+p*(v-y)};
}
function detector(n:number,f:number,ink:Ink){
  const period=cadence[n],gold=n>=5;
  for(let i=0;i*period<f;i++){
    const time=f-i*period;
    if(time>410)continue;
    const [x,y]=searchOrigins[i%4];
    const first=i%4===0,count=first?6:n===3?6:n===4?10:n===5?14:16;
    for(let j=0;j<count;j++){
      const base=1+i*1200+j*48;
      const a=(first?[45,135,-22.5,202.5,-82,-98][j]:
        (i%4===1?45: i%4===2?135:34)+j*(i%4===1?-113:i%4===2?153:126)/(count-1))*rad;
      const start=first?Math.floor(j/2)*(n===6?0:22):j*(n===6?2.64:n===5?4.04:n===4?7:10);
      const age=time-start;
      if(age<=0)continue;
      const limit=edge(x,y,a),speed=first?4.65:5.2;
      const reach=Math.min(limit,age*speed);
      const t=age-limit/speed;
      const u=Math.cos(a),v=Math.sin(a);
      const alpha=clip(age/6)*clip((13-t)/8);
      const d=Math.min(reach,Math.max(0,t-1)*speed*3);
      if(d<reach)beam(ink,gold?143:141,base,x+d*u,y+d*v,a,reach-d,alpha*clip((Math.min(limit/(3*speed),8)+1-t)/5));
      const focus=17*(1-Math.exp(-age/5))+age*.68;
      dot(ink,gold?113:111,base+1,x+focus*u,y+focus*v,u,v,alpha*clip((9-t)/5));
      if(t<=0)continue;
      // Edge impacts scatter small grains. Tangential speed stays
      // constant while the vertical component gains about .018 per tick.
      const px=x+limit*u,py=y+limit*v;
      const pieces=first?[0,0,0,5,9,14,18][n]:[0,0,0,5,6,9,10][n];
      for(let k=0;k<pieces;k++){
        const h=tau*(k+.1*random(base+k))/pieces+.5*j;
        const dx=Math.cos(h),dy=Math.sin(h);
        if(px<1&&dx<0||px>191&&dx>0||py>=223&&dy>0||py<1&&dy<0)continue;
        dot(ink,gold?13:11,base+3+k,px+dx*t,py+dy*t+.009*t*t,dx,dy+.018*t,clip(t/5));
      }
    }
  }
}

// Radius and unwrapped phase at 12-frame intervals. The pendulums pivot
// around (96,96), below the searchlight origin. Easy and Normal have
// three lobes. The larger Hard sweep approaches both side walls.
const easyRadius=[13,22,38,46,47,43,34,23,17,17,19,16,14,16,17,23,39,58,70,72,66,60,56,43,33,32,31,25,21,17];
const easyAngle=[41,-12,18,59,108,150,172,162,126,78,37,18,17,42,112,151,171,162,126,78,35,13,21,62,105,149,171,165,133,87];
const highRadius=[6,13,25,41,54,64,72,71,77,62,26,15,19,22,29,33,52,62,72,74,71,72,41,18,19,22,26,36,48,58,68,77,76,68,66,26,16,18,26,31,43,53,62,75,68,77,70,36,17,15];
const highAngle=[-30,-25,-18,-9,5,20,44,63,88,103,88,69,65,89,120,151,187,227,270,315,361,411,408,380,354,327,291,252,234,240,235,220,196,172,160,149,135,104,70,37,11,-26,-68,-110,-159,-203,-184,-180,-144,-126];
// Use knots on both sides of the join, including the equivalent petal
// of the next revolution. A modulo on the angle would change object IDs.
function loop(values:number[],p:number,angle=0){
  const n=values.length,k=Math.floor(p/n),t=p-k*n;
  return k*angle+spline([values[n-1]-angle,...values,values[0]+angle,values[1]+angle],1+t);
}
function orbit(no:number,f:number){
  if(no===9){
    const p=f%300;
    return {a:rad*(-18+1.8*f),r:12+84*ease((p-6)/80)-84*ease((p-97)/58)
      +69*ease((p-157)/66)-69*ease((p-220)/79)};
  }
  const easy=no<9;
  const p=f/12;
  return easy ? {a:rad*loop(easyAngle,p),r:loop(easyRadius,p)} :
    {a:rad*loop(highAngle,p,-72),r:loop(highRadius,p)};
}
function pendulum(no:number,f:number,ink:Ink){
  const lobes=no<9?3:5;
  const {a,r}=orbit(no,f);
  for(let j=0;j<lobes;j++){
    const h=a+j*tau/lobes;
    const px=96+r*Math.cos(h),py=96+r*Math.sin(h);
    dot(ink,200,1+j,px,py,Math.cos(h),Math.sin(h),clip(f/10));
  }
  const step=no===7?4:no===10?2:no===9?2.5:2;
  for(let i=Math.max(0,Math.floor((f-202)/step));i*step<=f;i++){
    const t=i*step,age=f-t;
    if(no===7&&i%6!==2||no===8&&i%5!==2||no===10&&i%2)continue;
    const {a,r}=orbit(no,t);
    for(let j=0;j<lobes;j++){
      const h=a+j*tau/lobes;
      const u=Math.cos(h),v=Math.sin(h);
      const d=r+age+10;
      dot(ink,10,101+i*6+j,96+d*u,96+d*v,u,v,clip(age/6));
      if(no===10&&i%6===4){
        const b=h+1.58*Math.cos(t*.028);
        const vx=Math.cos(b),vy=Math.sin(b);
        dot(ink,10,4201+i*6+j,96+r*u+age*vx,96+r*v+age*vy,vx,vy,clip(age/6));
      }
    }
  }
  let i=0;
  for(let t=106;t<f;t+=Math.max(35,(no<9?108:78)-3*i++)){
    const age=f-t;
    const b=Math.PI/2+.32*Math.sin(i*1.48);
    const u=Math.cos(b)*1.21,v=Math.sin(b)*1.21;
    dot(ink,135,8201+i,96+age*u,96+age*v,u,v,clip(age/9));
  }
}
// Each measurement is a launch, never a screenshot or a list of
// per-frame sprites. Continue through overlaps and out of the field.
function fitted(no:number,f:number,ink:Ink,data:Uint16Array){
  const period=[0,324,180,500,452,320,224,360,360,990,600][no];
  const id=no<3?17:no<5?11:no<7?13:10;
  const gravity=no>=3&&no<=6?.009:0;
  for(let k=0;k*period<=f;k++){
    for(let j=0;j<data.length;j+=5){
      const age=f-period*k-data[j]/16;
      if(age<=0||data[j]/16>=period)break;
      if(age>380)continue;
      const u=data[j+3]/4096-6,v=data[j+4]/4096-6;
      const x=data[j+1]/128-32+u*age,y=data[j+2]/128-32+age*(v+gravity*age);
      dot(ink,id,25001+k*1600+j/5,x,y,u,v+2*gravity*age,clip(age/6));
    }
  }
}
export function nazrin(no:number,f:number,ink:Ink,data:Uint16Array){
  fitted(no,f,ink,data);
  if(no<=2)rods(no,f,ink);
  else if(no<=6)detector(no,f,ink);
  else pendulum(no,f,ink);
}
export function nazrinAt(no:number,f:number){
  return no<=2?{x:rodX(no,f),y:72}:no<=6?searchPoint(no,f):{x:96,y:96};
}
