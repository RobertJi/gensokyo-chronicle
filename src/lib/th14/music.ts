import {type Ink,clip,dot,ray,ease,rad,tau,spline} from '../th12/field.ts';

export function musicAt(no:number,f:number,d:Uint16Array){
  if(no>=45&&no<=48)return {x:96,y:72};
  if(no>=49&&no<=52){
    const w=Math.floor(f/d[2]),a=barCenter(no,w,d),b=barCenter(no,w+1,d);
    const t=ease((f%d[2]-57)/(d[2]-57));
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  }
  const w=Math.max(0,Math.floor((f-d[0]/100)/d[1]));
  const t=ease((f-d[0]/100-w*d[1]-18)/(d[1]-54));
  const j=3+(w%2)*35,k=3+(1-w%2)*35;
  return {x:(d[j]*(1-t)+d[k]*t)/128+1,y:(d[j+1]*(1-t)+d[k+1]*t)/128-1};
}

export function music(no:number,f:number,ink:Ink,d:Uint16Array){
  if(no<=44)return bell(f,ink,d);
  if(no<=48)return aria(no,f,ink,d);
  if(no<=52)return orchestra(no,f,ink,d);
  throw Error('Missing music '+no);
}

function bell(f:number,ink:Ink,d:Uint16Array){
  const ways=d[2];
  for(let w=0;w*d[1]+d[0]/100-35<f;w++){
    const k=3+35*(w%2),age=f-w*d[1]-d[0]/100;
    const x=d[k]/128,y=d[k+1]/128,phase=d[k+2]/10000;
    const elapsed=age+34;
    if(elapsed<=0)continue;
    const r=33*(1-(1-clip(elapsed/33))**2);
    const grow=2*clip(1-elapsed/33),sign=w%2?-1:1;
    for(let i=0;i<ways;i++){
      const a=(tau*i+phase)/ways,c=Math.cos(a),s=Math.sin(a);
      const sx=x+r*c,sy=y+r*s;
      for(let j=0;j<16;j++){
        const t=age+4-d[k+3+2*j]/100;
        const v=d[k+4+2*j]/10000;
        if(j&&t<=0||t*v>275)continue;
        const h=Math.max(0,t),l=a+sign*j*10.5*rad;
        const dx=v*Math.cos(l),dy=v*Math.sin(l);
        dot(ink,213+w%2,w*600+i*16+j+1,sx+h*dx,sy+h*dy,grow*c+(t>0?dx:0),grow*s+(t>0?dy:0),clip((j?t:elapsed)/4));
      }
    }
  }
}
// Integrate a capped acceleration, rounding the two velocity reversals
// over four ticks. The same site survives a red sortie and its blue return.
function excursion(t:number,turn:number){
  const smooth=(x:number)=>x< -2?0:x>2?x:(x+2)**2/8;
  const h=smooth(t);
  const distance=2*h-14.4+.025*Math.max(0,24-h)**2-2.4*smooth(h-turn);
  return distance<.6&&h>turn?Math.max(0,distance+.6)**2/2.4:distance;
}

function aria(no:number,f:number,ink:Ink,d:Uint16Array){
  const ways=[3,6,6,10][no-45];
  const aim=(w:number)=>rad*(w?[90,120,61,77,115,102,58,125][w%8]:d[1]);
  const wings=no>=47?1:0;
  for(let w=0;w*85+d[0]-40<f;w++){
    const age=f-w*85-d[0];
    if(age>18)continue;
    for(let j=-wings;j<=wings;j++){
      const phi=aim(w)+20*j*rad,c=Math.cos(phi),s=Math.sin(phi);
      for(let i=0;i<5;i++){
        const t=age+36-5*i;
        dot(ink,215,1000+w*30+5*(j+1)+i,96+3*t*c,72+3*t*s,3*c,3*s,clip(Math.min(t,26-t)/4));
      }
    }
  }
  for(let i=0;i<d[2];i++){
    const k=3+4*i,j=d[k],arm=d[k+1],radius=16+j*14;
    const a=rad*((no===45?105:45)+10*j)+tau*arm/ways,c=Math.cos(a),s=Math.sin(a);
    const homeX=96+radius*c,homeY=72+radius*s;
    const lit=f-6-j*4.72-(no===45?4:0);
    if(lit<0)continue;
    let x=homeX,y=homeY,hot=0,flash=clip(1-Math.abs(lit-3)/4),busy=0;
    for(let w=0;w*85+d[0]-10<f;w++){
      const start=w*85+d[0],t=f-start;
      if(start<busy)continue;
      const phi=aim(w);
      const tx=96+81*Math.cos(phi),ty=72+81*Math.sin(phi);
      if(w===0?!d[k+2]:Math.hypot(homeX-tx,homeY-ty)>(wings?79:62))continue;
      const angle=w?Math.atan2(ty+14-homeY,tx-homeX)+.24*Math.sin(i*13+w):(d[k+2]-1)*rad;
      const turn=w?55+3*Math.sin(w*47+i):d[k+3];
      const offset=excursion(t,turn);
      busy=start+turn+(2*turn-14.4)/.4+14;
      x=homeX+offset*Math.cos(angle);y=homeY+offset*Math.sin(angle);
      hot=clip(Math.min(t+6,turn+3-t)/5);
      flash=Math.max(0,1-Math.min(Math.abs(t+5.5),Math.abs(t-turn))/4);
    }
    dot(ink,220,i+1,x,y,hot,flash,clip(lit/3.5));
  }
}
function orchestra(no:number,f:number,ink:Ink,d:Uint16Array){
  const sides=no===52?2:1;
  for(let w=Math.max(0,Math.floor((f-700)/d[2]));w*d[2]<f;w++){
    const h=f-w*d[2],base=1+2000*w;
    const offset=barCenter(no,w,d),x=offset.x,y=offset.y;
    for(let r=0;r<sides&&h<164;r++){
      const sign=r?-1:1,id=no<=50?142:r?144:143;
      const life=[54,48,41,44][no-49];
      // Extend each chord from its leading end, then retract the tail.
      // Keep the same coordinates at the shared endpoints.
      function chord(k:number,sx:number,sy:number,ex:number,ey:number,age:number,dt:number){
        const lo=clip((age-life)/dt),hi=clip(age/dt);
        if(lo>=hi)return;
        const a=clip(Math.min(age,life+dt-age)/3);
        if(a>0)ink(id,sx+lo*(ex-sx),sy+lo*(ey-sy),(hi-lo)*(ex-sx),(hi-lo)*(ey-sy),a,k);
      }
      for(let lane=0;lane<5;lane++){
        const key=base+r*300+lane*50;
        if(h<life+40){
          const slope=[-1.58,-.97,-.54,-.17,.145][lane];
          const curve=[.004,.0028,.0022,.0013,.00112][lane];
          const delay=Math.hypot(1,slope);
          for(let j=0;j<17;j++){
            const u=j*7,v=u+7;
            chord(key+j,x+sign*u,y+u*(slope+curve*u),x+sign*v,y+v*(slope+curve*v),h-u*delay/5.9,7*delay/5.9);
          }
        }
        const off=3+r*65+lane*13;
        const beta=w?6*Math.sin(w*1.73+r*2.7):0;
        const at=(j:number)=>d[off+j]/128-32+beta*(j/6-1);
        const begin=[67,69,69,70][no-49];
        for(let j=12;j>0;j--){
          const sx=r?192-j*16:j*16;
          chord(key+38-j,sx,at(j),sx-16*sign,at(j-1),h-begin-(12-j)*3.15,3.15);
        }
      }
    }
    let i=3+65*sides;
    for(const id of [215,222]){
      const count=d[i++];
      for(let j=0;j<count;j++,i+=4){
        const b=d[i]/100,age=h-b;
        if(age<=0)continue;
        const cap=72-.54*(b-22);
        const r=age-(Math.max(0,age-cap+16)**2-Math.max(0,age-cap-16)**2)/64;
        const falling=Math.max(0,age-cap-16),down=d[i+3]/10000;
        const angle=d[i+1]/10000+(w?.11*Math.sin(w*7.1+j*23.6):0);
        const u=Math.cos(angle)*d[i+2]/10000,v=Math.sin(angle)*d[i+2]/10000;
        const rate=clip((cap+16-age)/32);
        const drop=clip(falling/3);
        const yy=y+v*r+down*(falling<2?falling*falling*.25:falling-1);
        const exits=y+v*cap< -7&&v<0;
        const alpha=clip(age/4)*(exits?clip((cap+12-age)/5):1);
        dot(ink,id,base+610+i,x+u*r,yy,u*rate,v*rate+drop*down,alpha);
      }
    }
  }
}
function barCenter(no:number,w:number,d:Uint16Array){
  return {x:d[0]+(w?Math.sin(w*2.42)*10:0),y:d[1]+(w?Math.sin(w*1.8)*6:0)};
}
