import {type Ink,clip,dot,ease,rad,random,ray,spline,tau} from '../th12/field.ts';

function procession(data:Uint16Array,f:number){
  const t=(f+660)%660/15,j=Math.floor(t),k=(j+1)%44;
  const step=ease(t-j);
  const at=(p:number)=>(data[j*3+p]*(1-step)+data[k*3+p]*step)/16;
  return {x:at(0),y:at(1)};
}

export function oniAt(no:number,f:number,data:Uint16Array){
  if(no<=62){
    const t=f%700;
    for(let i=0,p=1;i<data[0];i++){
      const next=p+5+data[p+4]*5;
      const last=i+1===data[0],k=last?1:next;
      const h=ease((t-data[p]-3)/Math.max(23,Math.min(41,(last?700:data[k])-data[p]-14)));
      if(last||t<data[k]){
        return {x:data[p+1]+(data[k+1]-data[p+1])*h,y:data[p+2]+(data[k+2]-data[p+2])*h};
      }
      p=next;
    }
  }
  if(no<=66)return procession(data,f);
  const t=f%762;
  function at(j:number){
    const s=Math.min(t/6,110),i=Math.floor(s);
    if(t>660)return (data[220+j]+(data[j]-data[220+j])*ease((t-660)/102))/64-128;
    return spline([-1,0,1,2].map(k=>data[2*Math.max(0,Math.min(110,i+k))+j]/64-128),1+s-i);
  }
  return {x:at(0),y:at(1)};
}

function mountain(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let cycle=0;cycle*700<f+64;cycle++){
    for(let j=0,p=1;j<data[0];j++){
      const t=f-cycle*700-data[p++],x=data[p++],y=data[p++],aim=rad*data[p++],count=data[p++];
      if(t< -62||t>310){p+=count*5;continue}
      const base=1+5000*cycle+350*j;
      const throwOne=(id:number,i:number,dx:number,dy:number,u:number,v:number)=>{
        const key=base+i,start=-(no<=60?55:40)+random(key)*8;
        if(t<start)return;
        const angle=tau*random(key+17),far=45+random(key+19)*63;
        const span=1-ease((t-start)/(-start-6)),r=far*span;
        const h=t<=-2?0:t>=2?t:(t+2)**2/8;
        dot(ink,id,key,x+dx+r*Math.cos(angle)+u*h,y+dy+r*Math.sin(angle)+v*h,
          u,v,clip((t-start)/7)*clip((310-t)/10));
      };
      let big=0,cyan=0;
      for(let i=0;i<count;i++){
        const id=data[p++];
        if(id===137)big++;
        if(id===1)cyan++;
        throwOne(id,i,data[p++]/32-48,data[p++]/32-48,data[p++]/2000-8,data[p++]/2000-8);
      }
      // Complete the upper, masked half of the release.
      for(let i=big;i<(no<=59?7:10);i++){
        const a=tau*(i+.4*j)/14,s=1+random(base+i)*1.6;
        throwOne(137,150+i,12*Math.cos(a),12*Math.sin(a),s*Math.cos(a),s*Math.sin(a));
      }
      for(let i=count-big-cyan;i<[58,85,77,86][no-59];i++){
        const a=tau*random((base+i*19)),s=1+random((base+i*19)+3)*(no>=61?2.3:1);
        throwOne(61,240+i,11*Math.cos(a),11*Math.sin(a),s*Math.cos(a),s*Math.sin(a));
      }
      for(let i=cyan;i<(no<=59?34:no===62?58:51);i++){
        const a=aim+(random(base+i+46)-.5)*(no===62?.5:.24);
        const b=random(base+i+70)*tau,s=2+2.8*random(base+i+54);
        throwOne(1,175+i,8*Math.cos(b),8*Math.sin(b),s*Math.cos(a),s*Math.sin(a));
      }
    }
  }
}
function march(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=no===63?16:32;
  for(let cycle=0;cycle*660<=f;cycle++){
    const t=f-cycle*660,key=1+cycle*8000;
    function ring(id:number,lane:number,age:number,x:number,y:number,a:number,s:number){
      if(age<=0||age*s>246)return;
      for(let k=0;k<ways;k++)ray(ink,id,key+lane*32+k,x,y,a+tau*k/ways,s,age);
    }
    for(let i=0;i<44;i++){
      const p=i*3;
      ring(28,i,t-2-i*15,data[p]/16,data[p+1]/16,no===63?0:Math.PI/32,2);
    }
    if(no>=65){
      for(let i=0;i<66;i++){
        const born=5.7+10*i;
        const {x,y}=procession(data,born);
        ring(5,44+i,t-born,x,y,Math.PI/32,2);
      }
    }
    for(let i=0;i<21;i++){
      const p=132+3*i,born=32+30*i;
      const x=data[p]/16,y=data[p+1]/16,a=(data[p+2]/100-90)*rad;
      ring(60,110+i,t-born,x,y,a,1);
      if(no===66)ring(65,131+i,t-born-15,x,y,a,1.5);
    }
    for(let i=0;i<110;i++){
      const speed=i<55?1:2,born=2+i%55*12,age=t-born;
      if(age<0||age*speed>247)continue;
      const {x,y}=procession(data,born);
      for(let j=0;j<3;j++){
        const a=data[195+i]/10000+tau*j/3;
        for(let k=0;k<3;k++){
          const phase=a+tau*k/3+i,offset=4+random(i+j*k)*2;
          ray(ink,i<55?69:68,key+5100+i*9+3*j+k,x+offset*Math.cos(phase),y+offset*Math.sin(phase),a,speed,age);
        }
      }
    }
  }
}

function mist(f:number,ink:Ink,data:Uint16Array){
  if(f>640){
    for(let i=0;i<72;i++){
      const age=f-640-i*1.72;
      if(age<=0)continue;
      const start=oniAt(68,f-age,data),a=tau*random(i+9),v=.13;
      const u=Math.cos(a),w=Math.sin(a);
      dot(ink,10,9100+i,start.x+u*(13+v*age),start.y+w*(13+v*age),u*v,w*v,clip(age/14)*clip((172-age)/17));
    }
  }
  for(let cycle=0;cycle*762<=f;cycle++){
    const t=f-cycle*762;
    for(let i=222;i<data.length;i+=6){
      const age=t-data[i],left=data[i+1]-t;
      if(age<=0||left<=0)continue;
      const u=data[i+4]/20000-1,v=data[i+5]/20000-1;
      dot(ink,10,1+i+cycle*4000,data[i+2]/64-32+age*u,data[i+3]/64-32+age*v,u,v,clip(age/12)*clip(left/13));
    }
  }
}

export function oni(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=62)return mountain(no,f,ink,data);
  if(no<=66)return march(no,f,ink,data);
  mist(f,ink,data);
}
