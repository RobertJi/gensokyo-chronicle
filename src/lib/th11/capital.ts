import {type Ink,clip,ease,dot,tau,rad,random} from '../th12/field.ts';

function source(data:Uint16Array,j:number){
  let i=0;
  for(let k=0;k<j%4;k++)i+=data[i+2]*4+3;
  return {x:data[i],y:data[i+1],count:data[i+2],offset:i+3};
}
export function capitalAt(no:number,f:number,data:Uint16Array){
  if(no<=30){
    const i=Math.floor(f/168),s=ease((f%168-98)/62);
    const a=source(data,i),b=source(data,i+1);
    return {x:a.x+(b.x-a.x)*s-8,y:a.y+(b.y-a.y)*s+16};
  }
  if(no<=34){
    const t=Math.max(0,f-100),j=Math.floor(t/105);
    const m=(j%2?-1:1)*(1-2*ease((t%105-3)/31));
    return {x:96+32*(j===0?-.5+.5*m:m),y:112-48*ease((t-3)/31)};
  }
  return {x:96,y:no<=38?96:112};
}
function force(f:number,ink:Ink,data:Uint16Array){
  for(let j=0;j*168<=f;j++){
    const t=f-j*168;
    if(t>383)continue;
    const {count,offset}=source(data,j);
    for(let i=0;i<count;i++){
      const k=offset+i*4;
      const age=t-data[k+2]/32,phase=clip((age+9)/12);
      const fade=clip(Math.min(t,age+56)/7)*clip((383-t)/8);
      if(!fade)continue;
      const r=.005*Math.max(age,0)**2,a=data[k+3]/10000-Math.PI;
      dot(ink,202,j*1000+i+1,data[k]/16+r*Math.cos(a),data[k+1]/16+r*Math.sin(a),a,phase,fade);
    }
  }
}
function shackles(no:number,f:number,ink:Ink,data:Uint16Array){
  // These are unbroken rings. The reference holds fire throughout.
  const ring=(key:number,x:number,y:number,t:number)=>{
    if(t<=0||y>269||x< -45||x>237)return;
    ink(160,x,y,38.3*ease(t/13),0,clip(t/7),key);
  };
  for(let j=0;j<6;j++){
    const a=tau*j/6+Math.PI/2;
    ring(1+j,96+.7*f*Math.cos(a),112+.7*f*Math.sin(a),f);
  }
  ring(7,96,112+.7*(f-100),f-100);
  for(let j=0;j<7;j++)ring(10+j,j%2?128:64,64+.7*(f-210-105*j),f-210-105*j);
  const count=[4,16,32,40][no-31];
  for(let cycle=0;cycle<=f/525;cycle++){
    for(let i=0;i<data.length;i+=2){
      const t=f-525*cycle-data[i]/64;
      if(t<=0||t>341)continue;
      const x=Math.floor(i/(2*count))%2?128:64;
      const z=clip(t/35.5),r=128*z*(2-z),speed=(256/35.5)*(1-z);
      const h=Math.max(0,t-35.5),fall=h>5?h-2.5:h*h*.1;
      const phase=(data[i+1]/10000-Math.PI)/24;
      for(let j=0;j<24;j++){
        const a=tau*j/24+phase,u=Math.cos(a),v=Math.sin(a);
        // The falling grains leave a corridor directly below Yuugi.
        if(v>.866||v<-.58&&t>35.5)continue;
        dot(ink,28,100+cycle*6000+12*i+j,x+r*u,64+r*v+fall,u*speed,v*speed+clip(h/5),clip(t/4)*clip((341-t)/10));
      }
    }
  }
}
function storm(f:number,ink:Ink,data:Uint16Array){
  for(let cycle=0;cycle<=f/600;cycle++){
    for(let i=0;i<data.length;i+=4){
      const t=f-cycle*600-data[i]/64;
      if(t>108||t<=0)continue;
      const a=data[i+1]/10000,s=data[i+3]/100,u=Math.cos(a)*s,v=Math.sin(a)*s;
      dot(ink,137,1+cycle*1000+i/4,(u>0?-16:208)+u*t,data[i+2]/64+t*v,u,v,clip(t/4));
    }
  }
}

function steps(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let wave=0;wave*240<=f;wave++){
    const t=f-wave*240,key=1+wave*3000,even=wave%2===1;
    if(t>488)continue;
    const shard=(j:number,a:number,r:number)=>{
      const outer=r>32;
      const born=outer?60:21,age=t-born;
      const drift=t-(outer?246:180)-random(key+j)*7;
      const speed=outer?1.07:1.2;
      const d=drift<=0?0:speed*(drift<12?drift*drift/24:drift-6);
      const phi=a+(random(key+j+1)-.5)*(no<41?.32:.48);
      const id=even?(outer?107:105):(outer?101:100);
      dot(ink,id,key+j,96+r*Math.cos(a)+d*Math.cos(phi),112+r*Math.sin(a)+d*Math.sin(phi),
        Math.cos(phi),Math.sin(phi),clip(age/9)*clip((488-t)/10));
    };
    if(no<=40){
      const count=no===39?8:16;
      for(let k=0;k<count;k++){
        for(let j=0;j<23;j++){
          const r=j<9?6+j*2.65:34+(j-9)*3;
          const phase=j<9?(even?5-.76*r:7+.56*r):(even?-14+.4*r:3-.22*r);
          shard(32*k+j,tau*k/count+phase*rad,r);
        }
      }
    }else{
      const i=even?1+data[0]*2:0;
      for(let j=0;j<data[i];j++){
        const x=data[i+1+j*2]/16-96,y=data[i+2+j*2]/16-112;
        shard(j,Math.atan2(y,x),Math.hypot(x,y));
      }
    }
    const offset=2+2*data[0]+2*data[1+2*data[0]];
    const age=t-118,q=Math.max(0,t-(even?211:179)),d=.014*q*q;
    if(age<=0)continue;
    if(!even){
      for(let j=offset;j<data.length;j+=2){
        const x=data[j]/16-96,y=data[j+1]/16-112,a=Math.atan2(y,x)+(random(j)-.5)*.3;
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,no===42?65:8,key+1100+j/2,96+x+d*u,112+y+d*v,u*.028*q,v*.028*q,clip(age/9));
      }
    }else{
      const high=no===42;
      for(let j=0;j<140;j++){
        const a=tau*j/70+.017*(j%3),r=99+random(j)*17+(j>=70?23:0)+d;
        if(!high&&Math.sin(a)>.94)continue;
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,high?135:130,key+1100+j,96+r*u,112+r*v,u*.028*q,v*.028*q,clip(age/9));
      }
    }
  }
}
export function capital(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=30)return force(f,ink,data);
  if(no<=34)return shackles(no,f,ink,data);
  if(no<=38)return storm(f,ink,data);
  steps(no,f,ink,data);
}
