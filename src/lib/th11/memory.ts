import {type Ink,clip,ease,dot,tau,rad,ray,spline,beam,edge} from '../th12/field.ts';

function nextGroup(data:Uint16Array,p:number){
  p+=2;
  for(let i=0;i<2;i++)p+=2+2*data[p+1];
  return p;
}
export function memoryAt(no:number,f:number,data:Uint16Array){
  if(no<47)return {x:96,y:112};
  if(no>54)return {x:96,y:96};
  const butterfly=no<=50,period=butterfly?90:no===54?110:165;
  const idx=Math.floor(f/period),m=ease((f%period-period+50)/44);
  function source(j:number){
    let p=0;
    for(let i=0;i<j%8;i++)p=nextGroup(data,p);
    return {x:data[p],y:data[p+1]};
  }
  if(!butterfly){
    const u=(f+618)%660+42;
    const start=1+data[0]*2;
    let i=start;
    while(i+12<data.length&&data[i+12]/2<=u)i+=12;
    const next=i+12<data.length?i+12:start,end=data[next]/2+(next===start?660:0);
    const h=ease((u-data[i]/2)/(end-data[i]/2));
    return {x:(data[i+1]*(1-h)+data[next+1]*h)/2,y:(data[i+2]*(1-h)+data[next+2]*h)/2};
  }
  const a=source(idx),b=source(idx+1);
  return {x:a.x+(b.x-a.x)*m,y:a.y+(b.y-a.y)*m};
}

function hypnotic(no:number,f:number,ink:Ink){
  const hard=no>=45,count=hard?32:16;
  const eyes=f/100,turn=Math.floor(eyes),side=turn%2?-1:1;
  const eyePhase=turn%2+side*ease((eyes-turn)*1.36);
  for(let j=0;j<count;j++){
    const a=tau*j/count+eyePhase*tau/4;
    dot(ink,no===43?28:117,1+j,96+32*Math.cos(a),112+32*Math.sin(a),0,0,clip(f/7));
  }
  for(let i=0;i<=f/100;i++){
    const t=f-100*i,d=i%2?-1:1,key=100+i*800;
    const alpha=clip(t/6)*(.21+.79*clip((t-95)/6))*clip((134-t)/6);
    if(alpha>0){
      for(let j=0;j<count;j++){
        const a=tau*j/count+d*ease(t/76)*tau/4;
        const x=96+12*Math.cos(a),y=112+12*Math.sin(a);
        beam(ink,145,key+j,x,y,a+d*3.1*rad,176,alpha);
      }
      const aimed=hard?6:3;
      for(let j=0;j<aimed;j++){
        const a=Math.PI/2+d*(j+.5)*tau/count*.63;
        const x=96+32*Math.cos(a),y=112+32*Math.sin(a);
        const target=96+(i%4===1?-10:i%4===2?7:i%4===3?-3:0)+d*15*(1-ease(t/90));
        beam(ink,145,key+40+j,x,y,Math.atan2(209-y,target-x),164,alpha*clip((t-25)/5));
      }
    }
    const ways=[8,8,12,20][no-43];
    for(let j=0;j<(no===43?1:16);j++){
      const age=t-(hard?101:99)-3*j;
      if(age<0||age>106)continue;
      for(let k=0;k<ways;k++){
        const angle=tau*k/ways+d*j*(no===46?90/13:12)*rad;
        ray(ink,3,key+60+ways*j+k,96,112,angle,hard?2:1.6,age);
      }
    }
    const age=t-158;
    if(age<=0||age>329)continue;
    for(let j=0;j<(hard?32:8);j++){
      const a=rad*(i%2?66-24*j:97+24*j);
      const b=hard?rad*(90+d*(5+j*(no===46?2.28:3.18))):a;
      const speed=hard?(no===46?2.35:2.07)-.053*j:1.5-.125*j;
      ray(ink,137,key+450+j,96,112,b,speed,age);
    }
  }
}

// The two swarms coast to a halt, then follow opposite curved paths.
// Local radial and tangential offsets from the resting point, sampled
// every ten frames. Lunatic makes a longer turn before straightening.
const drift=[
  [0,.5,2.1,4.6,7.3,9.8,11,10.2,7.1,1,-7.4,-16,-24.6,-33.4,-42.3,-51,-60,-69,-78,-86,-95,-104,-113,-122,-131,-140],
  [0,.2,.7,2.5,5.9,11,17.8,25.9,35.3,44,52.4,61.1,69.8,78.3,87,96,105,113,122,131,139,148,157,166,175,184],
  [0,.5,2.7,5.9,9.7,12.9,14.8,14.4,10.6,2.8,-10.2,-26,-46,-68,-93,-118,-145,-172,-199,-226,-253,-280,-307,-334,-361,-388],
  [0,.2,1,3.3,7.5,14.3,23.3,34.6,47.3,59.5,71,79,84,84,84,84,84,84,84,84,84,84,84,84,84,84]
];
function deaths(no:number,f:number,ink:Ink,data:Uint16Array){
  let p=0;
  for(let i=0;i*90<f;i++){
    if(i%8===0)p=0;
    const t=f-90*i,fade=clip(t/6)*clip((362-t)/10);
    if(fade<=0){p=nextGroup(data,p);continue}
    const x=data[p++],y=data[p++];
    const h=clip(t/90),scale=h*(2-h),age=Math.max(0,t-120);
    for(let color=0;color<2;color++){
      const ways=data[p++],n=data[p++],side=color?1:-1;
      const at=Math.max(0,age-(no===48?1.35:no===49?.6:0)),q=no===50?2:0;
      const turn=side*Math.min(no===50?120:90,at)*Math.PI/120;
      const along=spline(drift[q],at*.1),across=side*spline(drift[q+1],at*.1);
      for(let j=0;j<n;j++){
        const dx=data[p++]-150,dy=data[p++]-150;
        const start=Math.atan2(dy,dx),r=Math.hypot(dx,dy)*scale+along;
        for(let k=0;k<ways;k++){
          const a=start+tau*k/ways,u=Math.cos(a),v=Math.sin(a);
          dot(ink,color?30:35,1+400*i+color*200+j*ways+k,
            x+r*u-across*v,y+r*v+across*u,Math.cos(a+turn),Math.sin(a+turn),fade);
        }
      }
    }
  }
}

function nest(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let wave=0;wave*660<=f+60;wave++){
    const key=1+wave*4000,t=f-wave*660;
    for(let i=0;i<data[0];i++){
      const h=t-data[1+2*i]/32+30;
      if(h<=-23||h>=37)continue;
      const y=150+3*h-.09*Math.min(0,h)**2;
      const a=clip((h+23)/5);
      if(a>0)ink(156,data[2+2*i]/32,y-25,0,50,a,key+i);
    }
    for(let p=1+data[0]*2,j=0;p<data.length;p+=12,j++){
      const age=t-data[p]/2;
      if(age<=0||age>=380)continue;
      const x=data[p+1]/2,y=data[p+2]/2;
      for(let k=0;k<8;k++){
        const a=data[p+3]/10000-Math.PI+tau*k/8;
        const b=data[p+4+k]/10000,dx=Math.cos(a),dy=Math.sin(a);
        const hit=edge(x,y,a),z=age-hit;
        const h=z<=-1?0:z>=1?z:(z+1)**2*.25;
        const acc=no<53?.015:.02;
        const len=h+acc*h*h,turn=clip((z+1)*.5);
        const u=Math.cos(b),v=Math.sin(b);
        if(y+hit*dy>223.9&&z>0)continue;
        const cut=y+hit*dy>223.9?clip(-z/5):1;
        dot(ink,37,key+1000+8*j+k,x+dx*(age-h)+len*u,y+dy*(age-h)+len*v,
          dx*(1-turn)+u*turn,dy*(1-turn)+v*turn,clip(age/6)*cut);
      }
    }
  }
}

function particles(no:number,t:number,ink:Ink){
  const k=no-55,ways=[2,5,8,8][k],phase=[45,54,22.5,22.5][k];
  const v0=[.815,.815,.8,1.71][k]+[.00927,.00927,.00937,.00952][k]*t;
  const v1=[3.075,3.08,3.07,3.955][k],w=ease((t-212)/38);
  const v=v0*(1-w)+w*v1;
  const r0=[5.8,5.8,6-.009*t,5-.022*t][k]*(1-w)+[1.9,1.75,.45,-2][k]*w;
  for(let j=Math.max(0,Math.floor(t-206));j<=t;j++){
    const age=t-j,r=v*age+r0;
    if(r>199)continue;
    const a=rad*(phase+.1125*j*(j-41));
    for(let i=0;i<ways;i++){
      const b=a+tau*i/ways,x=Math.cos(b),y=Math.sin(b);
      dot(ink,15,1+j*ways+i,96+r*x,96+r*y,v*x,v*y,clip(age/5));
    }
  }
}
export function memory(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=46)return hypnotic(no,f,ink);
  if(no<=50)return deaths(no,f,ink,data);
  if(no<=54)return nest(no,f,ink,data);
  particles(no,f,ink);
}
