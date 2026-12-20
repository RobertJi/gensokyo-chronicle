import {clip,dot,ease,rad,random,ray,spline,tau,type Ink} from '../th12/field.ts';

const cycles=[371,371,361,296];
function catAt(no:number,f:number,data:Uint16Array){
  const stride=no===119?5:7,period=cycles[no-119],p=f%(2*period);
  const dt=[30,30,20,15][no-119];
  let x=96,y=48;
  for(let i=0;i<data.length;i+=stride){
    const t=data[i],a=ease((p-t+dt+2)/(dt-1));
    x+=(data[i+1]/4-x)*a;y+=(data[i+2]/4-y)*a;
    if(i+stride===data.length/2||i+stride===data.length){
      const u=ease((p-t-6)/99);
      x+=(96-x)*u;y+=(48-y)*u;
    }
    if(t>p)break;
  }
  return {x,y};
}
export function hellAt(no:number,f:number,data:Uint16Array){
  if(no<=122)return catAt(no,f,data);
  return {x:96,y:80};
}
function walk(no:number,f:number,ink:Ink,data:Uint16Array){
  const stride=no===119?5:7,count=no===119?16:24,period=cycles[no-119];
  const top=no===119?2:3,g=no===119?.032:.049;
  let key=1;
  for(let rep=0;rep<2;rep++){
    for(let i=0;i<data.length;i+=stride){
      const t=f-data[i]-rep*period*2;
      const age=Math.max(0,t-105.28+(no===122&&i>=data.length/2?1:0));
      const dist=.5*g*(age**2-Math.max(0,age-top/g)**2);
      for(let j=0;j<stride-3;j++,key+=count){
        const alpha=clip((t-4*j+3)/5),r=32+8*j+dist;
        if(!alpha||r>304)continue;
        for(let k=0;k<count;k++){
          const a=data[i+3+j]/10000-1+tau*k/count,c=Math.cos(a),s=Math.sin(a);
          dot(ink,18,key+k,data[i+1]/4+r*c,data[i+2]/4+r*s,c,s,alpha);
        }
      }
    }
  }
}
function procession(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=Math.max(1,no-123),interval=(no===123?3.01:1.505);
  const period=(data[120]-121)/(3*ways)*interval;
  // Each blue stream has its own speed and angular jitter.
  for(let repeat=0;repeat<2;repeat++){
    for(let i=121;i<data[120];i+=3){
      const age=f-data[i]/16-repeat*period;
      if(age>0&&age<240)ray(ink,0,1+i+repeat*5000,106,67.8,rad*(data[i+1]/100+repeat*(period/interval)*7.5),data[i+2]/4096,age);
    }
  }
  for(let p=data[120];p<data.length;p+=5){
    const u=data[p+3]/4096-2,v=data[p+4]/4096-2;
    for(let repeat=0;repeat<2;repeat++){
      if(repeat&&data[p]<300)continue;
      const t=f-data[p]-repeat*381;
      dot(ink,28,30000+p+repeat*10000,data[p+1]/64-80+u*t,data[p+2]/64-80+v*t,u,v,clip(t/8));
    }
  }
  const cloud=(axis:number)=>spline(Array.from({length:60},(_,j)=>data[2*j+axis]/16),(f-36)/12);
  const x=cloud(0),y=cloud(1),count=8+4*(no-123);
  for(let i=0;i<count;i++){
    const a=tau*i/count+.14*Math.sin(f*.084+i),q=ease((f-10-i%4*4)/98);
    const r=84-75*q+q*(random(i)-.5)*22;
    const nx=96+(x-96)*q+r*Math.cos(a),ny=80+(y-80)*q+r*Math.sin(a);
    dot(ink,203,12000+i,nx,ny,Math.cos(a),Math.sin(a),clip((f+5-i%4)/9));
  }
}
function souls(no:number,f:number,ink:Ink,data:Uint16Array){
  const stride=[201,201,150,110][no-127],speed=no<=128?1:2;
  const g=no<=128?.017:no===129?.034:.048;
  for(let i=0;i<9;i++){
    const p=(i*5)%data.length;
    const t=f-data[p]-Math.floor(i*5/data.length)*stride*data.length/5;
    if(t< -10||t>490)continue;
    const x=data[p+1],y=data[p+2],phase=rad*(data[p+3]/100-1),delay=data[p+4]/2;
    const end=150;
    const key=1+i*600;
    for(let j=0;j<38;j++){
      const age=t-.95*j;
      if(age< -3)break;
      const u=Math.max(0,age-delay);
      const r=96-20*Math.max(0,1-j/33)**2.36-.5*g*(u*u-Math.max(0,u-speed/g)**2);
      const a=phase+rad*(1.5*j+20.5*(1-Math.max(0,1-j/24)**3));
      const alpha=clip((age+3)/6)*(no===127?clip((r-8)/9):1);
      if(!alpha||r< -300)continue;
      for(let k=0;k<8;k++){
        const c=Math.cos(a+tau*k/8),s=Math.sin(a+tau*k/8);
        dot(ink,no<=128?10:15,key+8*j+k,x+r*c,y+r*s,-c,-s,alpha);
      }
    }
    const angle=phase+rad*(.99*t+33*(1-Math.exp(-(t+7)*.074)));
    const radius=76+20*ease(t/29)-88*Math.pow(Math.max(0,(t-51)/91),1.62);
    for(let k=0;k<8;k++){
      const c=Math.cos(angle+tau*k/8),s=Math.sin(angle+tau*k/8);
      dot(ink,204,key+405+k,x+radius*c,y+radius*s,c,s,clip((t+7)/6)*clip((end-t)/7));
    }
    dot(ink,205,key+500,x,y,t-end,0,clip((t-end)/5)*clip((end+51-t)/7));
  }
}
export function hell(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=122)return walk(no,f,ink,data);
  if(no<=126)return procession(no,f,ink,data);
  souls(no,f,ink,data);
}
