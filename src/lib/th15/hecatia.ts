import {type Ink,clip,dot,ease,rad,tau,ray} from '../th12/field.ts';
export function otherAt(no:number,f:number,data:Uint16Array){
  if(no===110)return {x:96.15,y:96.25};
  if(no===112){
    const j=Math.floor(f/40);
    const index=(i:number)=>(i<14?i:3+(i-14)%11)*4;
    const u=index(j),v=index(j+1),a=ease((f-40*j-9)/29);
    return {x:(data[u+1]*(1-a)+data[v+1]*a)/100,y:(data[u+2]*(1-a)+data[v+2]*a)/100};
  }
  if(no===113)return {x:96.15,y:96.25};
  if(no===116){
    const x=96-20*ease((f-152)/40)+20*ease((f-265)/42);
    return {x,y:64.25};
  }
  if(no===117){
    let i=0;
    while(i+8<data.length&&data[i+4]/50<f)i+=4;
    const a=ease((f-data[i+4]/50+23)/20);
    return {x:(data[i+1]*(1-a)+data[i+5]*a)/100,y:(data[i+2]*(1-a)+data[i+6]*a)/100};
  }
  if(no===118)return {x:96,y:42};
  if(no===119)return {x:128.15,y:64.25};
  return {x:96.1,y:64.25};
}
export function other(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no===110)return dusk(f,ink,data);
  if(no===111)return taint(f,ink,data);
  if(no===112)return reflected(f,ink,data);
  if(no===113)return simple(f,ink,data);
  if(no===114)return nonideal(f,ink,data);
  if(no===115)return rain(f,ink,data);
  if(no===116)return impact(f,ink,data);
  if(no===117)return murder(f,ink,data);
  if(no===118)return trinity(f,ink,data);
  if(no===119)return duet(f,ink,data);
}

// Sampled radius and unwrapped bearing in the rotating frame. Both
// sweeps share the outer turn but trace different paths on the return.
const out=[[0,0,-5.1],[10,20,10],[20,40,25],[30,60,40],[40,80,55],
  [45,88,62.7],[50,92,70.6],[55,93.9,79],[60,93,87],[65,91,94],[70,87,100]];
const turn=[
  [...out,[75,79,106],[80,68,111],[84,58,113],[89,46,113],[94,38,106],
   [98,36,100],[103,39,94],[107,48,89],[111,59,87.3],[115,71,88.3],
   [120,85,93.5],[125,96,96.9],[130,108,101.5],[135,128,109],[145,168,124]],
  [...out,[75,80,108],[80,72,118.5],[85,64,126.5],[90,54,135.5],[95,47,146],
   [100,43,154],[104,46,148],[109,52,141],[113.5,63,136],[117.5,71,139],
   [121,82,147],[125,96,157],[130,111,167],[135,128,179],[145,165,204]]
];
function sweep(t:number,rev:number,paths=turn){
  const points=paths[rev];
  let j=0;
  while(j+2<points.length&&points[j+1][0]<t)j++;
  const a=points[j],b=points[j+1],h=(t-a[0])/(b[0]-a[0]);
  const value=(k:number)=>{
    const x=a[k],y=b[k];
    const l=points[j-1],r=points[j+2],step=b[0]-a[0];
    const u=l?step*(y-l[k])/(b[0]-l[0]):y-x;
    const v=r?step*(r[k]-x)/(r[0]-a[0]):y-x;
    return x+h*(u+h*(3*(y-x)-2*u-v+h*(2*(x-y)+u+v)));
  };
  return [value(1),value(2)];
}
function dusk(f:number,ink:Ink,data:Uint16Array){
  for(let j=Math.max(0,Math.ceil(f-146));j<f;j++){
    const t=f-j,rev=Math.floor(j/300)%2,sign=rev?-1:1;
    const [r,theta]=sweep(t,rev);
    const a=clip(t/4)*clip((146-t)/6);
    const u=(theta-1.5*(f+193))*rad*sign;
    if(!a)continue;
    for(let k=0;k<8;k++){
      // Each arm's break trails the previous one by three frames.
      const pause=(j+48-sign*3*k+6*Math.floor(j/300))%24;
      if(pause>=7&&pause<=14)continue;
      const l=k*tau/8+u;
      dot(ink,116,8*j+k+1,96.15+r*Math.cos(l),96.25+r*Math.sin(l),0,0,a);
    }
  }
}

function taint(f:number,ink:Ink,data:Uint16Array){
  for(let j=0;j<110;j++){
    const t=f-7.5*j-.3;
    if(t<=0||t>242)continue;
    const i=j%72*4;
    for(let side=0;side<2;side++){
      const sign=side?-1:1,x=side?192-data[i]/100:data[i]/100;
      const speed=data[i+1]/1000,delay=data[i+2]/100,h=t-delay,y=224-speed*delay;
      const key=j*6+side*2+1;
      dot(ink,117,key,x,224-speed*t,0,-speed,clip(t/5)*clip((6-h)/6));
      if(h<=0||h>=100)continue;
      const a=data[i+3]*rad/100,u=sign*Math.cos(a),v=Math.sin(a);
      const head=8+1.85*h+.026*Math.max(0,h-17)**2;
      const tail=Math.max(0,head-47);
      ink(149,x+u*tail,y+v*tail,(head-tail)*u,(head-tail)*v,clip(h/5)*clip((100-h)/10),key+1);
    }
  }
  for(const [j,angle] of [[71,4],[91,-.8],[331,1.1],[551,4],[571,-.8],[811,1.1]]){
    const t=f-j;
    if(t<=0||t>146)continue;
    for(let k=0;k<32;k++)ray(ink,79,2000+40*j+k,96.1,64.2,angle*rad+tau*k/32,1.5,t);
  }
}

function reflected(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<=f/40;i++){
    const j=(i<14?i:3+(i-14)%11)*4,t=f-(40*i+data[j]/100),x=data[j+1]/100,y=data[j+2]/100;
    if(t<=0||t>262)continue;
    for(let k=0;k<48;k++){
      const key=i*100+k*2+1,a=(data[j+3]/100+7.5*k)*rad,u=Math.cos(a),v=Math.sin(a);
      const sx=(u<0?-x:192-x)/u,sy=(v<0?-y:224-y)/v;
      const dist=Math.min(sx,sy),h=t-dist/1.5;
      if(h<3)dot(ink,79,key,x+1.5*u*t,y+1.5*v*t,1.5*u,1.5*v,clip(t/4)*clip((3-h)/3));
      if(h<=0||h>=97||(sy<sx&&v>0))continue;
      const du=sx<sy?-u:u,dv=sx<sy?v:-v;
      const head=15+3.5*h,start=Math.max(0,head-42);
      ink(149,x+dist*u+du*start,y+dist*v+dv*start,du*(head-start),dv*(head-start),clip(h/3)*clip((97-h)/4),key+1);
    }
  }
}

export function chase(f:number,data:Uint16Array){
  let i=2;
  while(i+2<data.length&&data[i]<f*10)i+=2;
  const a=data[i-1]/100*rad,b=data[i+1]/100*rad;
  const theta=a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clip((f*10-data[i-2])/(data[i]-data[i-2]));
  const r=Math.min(85/Math.abs(Math.cos(theta)),(Math.sin(theta)<0?78:110)/Math.abs(Math.sin(theta)),97);
  return {x:96+r*Math.cos(theta),y:96+r*Math.sin(theta)};
}
function simple(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<data.length;i+=2){
    const t=f-data[i]/10;
    if(t<=0)break;
    const a=data[i+1]/100*rad,c=Math.cos(a),s=Math.sin(a);
    for(let k=-2;k<8;k++){
      const v=k<0?.2+.5*k:.2+.486*k,r=20+t*v;
      dot(ink,19,i*6+k+3,96.15+r*c,96.25+r*s,v*c,v*s,clip(t/3));
    }
  }
}

// The first coordinate measures time from crossing radius 90, so the
// two different angular laws can use the same radial reference.
const lobes=[
 [[-53,0,6],[-36,28,-24],[-32,37,-32],[-29,44,-42],[-26,50,-47.8],
  [-20.5,60,-56.5],[-14.7,70,-65.2],[-11.3,75,-70],[-7.6,80,-74.8],
  [-3.5,85,-80],[0,90,-85.5],[5.6,100,-96.1],[10.7,110,-108.1],
  [16.1,120,-122.8],[19.1,125,-131.6],[22.5,130,-142.3],[26.9,135,-155.9],
  [30.9,140,-168],[34.2,145,-177.4],[37,150,-185.4],[42.2,160,-199],
  [47.3,170,-211.2],[55,185,-227.6],[61,197,-239]],
 [[-61,0,19],[-44,34,6],[-40.5,40,5.2],[-35,50,3.3],[-29,60,-1.4],
  [-25.3,65,-4.9],[-20,70,-10.8],[-15,73,-15.6],[-11.4,75,-18.8],
  [-6,80,-24.1],[-2.8,85,-25.5],[0,90,-25.7],[5.1,100,-24.2],
  [10.4,110,-20.5],[16.3,120,-14.6],[19.6,125,-11.2],[22.5,130,-8.7],
  [27.5,140,-5.8],[32.5,150,-4.3],[38.6,160,-3.8],[42.6,165,-4.1],
  [47.3,170,-4.9],[53,175,-6],[61,185,-9],[68,197,-12]]
];
function nonideal(f:number,ink:Ink,data:Uint16Array){
  for(let cycle=0;cycle<2;cycle++){
    const now=f+36-cycle*690;
    for(let j=0;j<2;j++){
      const shift=j?444:93;
      const arms=j?16:8;
      for(let i=Math.max(0,Math.ceil((now-shift-61-j*7)/3));i<100;i++){
        const t=now-shift-3*i-.5;
        if(t<lobes[j][0][0])break;
        const [r,theta]=sweep(t,j,lobes);
        const alpha=clip((t-lobes[j][0][0])/5);
        for(let k=0;k<arms;k++){
          const phase=(shift+3*i+(j?48-15*k:24-3*k)+240)%(j?48:24);
          if(j?![0,6,12,24,30,42].includes(phase):phase===9||phase===12)continue;
          const a=(theta+(j?-.45:2.4145)*now)*rad+tau*k/arms;
          // Three separate flames make a short chord transverse to travel.
          for(let l=-1;l<=1;l++){
            const b=a+2.51*rad*l;
            dot(ink,115,2+cycle*16000+j*8000+i*48+3*k+l,96.15+r*Math.cos(b),64.25+r*Math.sin(b),0,0,alpha);
          }
        }
      }
    }
    const t=now-397.3;
    if(t>0&&t<147)for(let k=0;k<32;k++)ray(ink,79,40000+k+40*cycle,96.15,64.25,-4.88*rad+tau*k/32,1.5,t);
  }
}

function rain(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<11;i++){
    const t=f-data[2*i]/10;
    if(t<=0||t>148)continue;
    const a=data[2*i+1]/100*rad;
    for(let k=0;k<32;k++)ray(ink,79,1+32*i+k,96.15,64.25,a+tau*k/32,1.5,t);
  }
  for(let i=0;i<107;i++){
    const t=f-30-7.5*i;
    if(t<=0||t>=245)continue;
    const j=22+2*(i%92),speed=data[j+1]/1000,h=t-224/speed;
    for(let side=0;side<2;side++){
      const x=side?192-data[j]/100:data[j]/100,key=500+i*4+side*2;
      if(h<4)dot(ink,117,key,x,224-speed*t,0,-speed,clip(t/4)*clip((4-h)/4));
      if(h<=0||h>=72)continue;
      const head=h*4+9,tail=Math.max(0,head-41);
      ink(149,x,tail,0,head-tail,clip(h/3)*clip((72-h)/4),key+1);
    }
  }
}

// Impact, resting centre, release. The three objects have independent
// clocks even at the near-simultaneous contacts on opposite edges.
const moons=[
 [[99,96,64,105],[171.4,95,224,185.1],[245.1,136.8,0,259.1],[318.7,89,224,333],
  [394.1,0,11,409],[470.2,141,224,484],[545.8,36.8,0,559],[620.1,86.8,224,633.8],
  [693.3,126.3,0,708],[768.8,35.6,224,782],[842.1,42,0,856],[916,98,224,930]],
 [[344,76,64,355],[413.7,0,153.5,428],[476,124,224,490],[549,77,0,562.5],
  [622.9,126,224,637],[696.7,90,0,711],[770.4,103.5,224,784.4],[844.2,70,0,858],
  [918,153,211,932]],
 [[671,99,64,679],[744.6,113.6,224,758.6],[820.5,1,0,835],[901,192,212,915],[978,67,0,990]]
];
function impact(f:number,ink:Ink,data:Uint16Array){
  const now=f+91;
  moons.forEach((path,index)=>{
    const start=path[0][0];
    if(now<=start)return;
    let j=0;
    while(j+2<path.length&&path[j+1][3]<now)j++;
    const [,x,y,release]=path[j],[end,b,c]=path[j+1];
    // Ease into the short stop without teleporting the centre at the boundary.
    const elapsed=now-release;
    const age=j===0&&elapsed<2?Math.max(0,elapsed+2)**2/8:elapsed;
    const h=clip((age-Math.max(0,Math.min(6,now-end+3))**2/12)/(end-release));
    const entry=(t:number)=>t+.02*t*t-.02*Math.max(0,t-50)**2;
    const diagonal=Math.hypot(b-x,c-y)>3.95*(end-release);
    const s=j===0?entry(h*(end-release))/entry(end-release):
      h*h*(diagonal?1+.33*(1-h):1);
    dot(ink,200,1+index,x+(b-x)*s,y+(c-y)*s,0,0,clip((now-start)/11));
  });
  for(let j=0;j<data.length;j+=3){
    const t=f-data[j]/50;
    if(t<=0||t>167)continue;
    const a=data[j+2]/1e6;
    dot(ink,79,100+j,data[j+1]/100,t+a*t*t,0,1+2*a*t,clip(t/4));
  }
}

function murder(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<data.length;i+=4){
    const t=f-data[i]/50;
    if(t<=0||t>=162)continue;
    const a=data[i+3]/100*rad;
    for(let k=0;k<61;k++)ray(ink,60,64*(i/4)+k+1,data[i+1]/100,data[i+2]/100,a+tau*k/61,1.5,t);
  }
}

// The next green mark is placed when its triangle first appears.
export function trianglePath(f:number,data:Uint16Array){
  const t=f+34;
  if(t<255||data.length>320&&t<762)return null;
  let prev=[data.length>320?762:255,94,186];
  for(let i=0;i<data.length;i+=5){
    if(data[i]!==1)continue;
    const end=data[i+1]/10,x=data[i+2]/100,y=data[i+3]/100;
    if(t<=end){
      const a=clip((t-prev[0])/(end-prev[0]));
      return {x:prev[1]+a*(x-prev[1]),y:prev[2]+a*(y-prev[2])};
    }
    prev=[end,x,y];
  }
  const a=ease((t-prev[0])/72);
  return {x:prev[1]*(1-a)+(96+7*Math.sin(t*.052))*a,y:prev[2]*(1-a)+(112+5*Math.cos(t*.04))*a};
}

export function warnings(ctx:CanvasRenderingContext2D,f:number,data:Uint16Array){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<data.length;i+=5){
    const g=data[i],h=data[i+1]/10-f;
    // Each short-lived heart ring breaks apart before the stars disperse.
    const burst=-h-[29,19,19][g];
    if(burst>0&&burst<14){
      ctx.save();ctx.translate(data[i+2]/50,data[i+3]/50);
      ctx.globalAlpha*=.89*Math.sin(Math.PI*burst/14);
      ctx.strokeStyle=['#9980ff','#3eeb38','#ff4949'][g];
      const radius=[117,71,45][g];
      const mist=ctx.createRadialGradient(0,0,radius-41,0,0,radius+41);
      const light=['#9682ff','#4bff37','#ff2435'][g];
      mist.addColorStop(0,light+'00');mist.addColorStop(.52,light+'8c');mist.addColorStop(1,light+'00');
      ctx.fillStyle=mist;ctx.fillRect(-166,-166,332,332);
      ctx.lineWidth=3.8;ctx.beginPath();
      for(let k=0;k<84;k++){
        const a=tau*k/84+.005*burst;
        const l=radius+Math.sin(29*k)*burst*1.55;
        const x=l*Math.cos(a),y=l*Math.sin(a);
        ctx.moveTo(x,y);ctx.lineTo(x+burst*Math.sin(k*7.8),y+burst*Math.cos(k*7.8));
      }
      ctx.stroke();ctx.restore();
    }
    if(h<0||h>35)continue;
    const r=(g===2?5.5:10.7)*h;
    ctx.save();ctx.translate(data[i+2]/50,data[i+3]/50);ctx.rotate(i*2.39-.081*h);
    const fill=ctx.createLinearGradient(0,-r,0,r*.5);
    const color=['#4946ff','#20e740','#fb343b'][g];
    fill.addColorStop(0,color+'cb');fill.addColorStop(.46,color+'2d');fill.addColorStop(1,color+'a6');
    ctx.fillStyle=fill;ctx.globalAlpha*=clip((35-h)/10);
    ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(.866*r,.5*r);ctx.lineTo(-.866*r,.5*r);
    ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.restore();
}
function trinity(f:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<data.length;i+=5){
    const g=data[i],t=f-data[i+1]/10;
    if(t<=0||t>=317)continue;
    const x=data[i+2]/100,y=data[i+3]/100;
    const duration=[33,23,23][g],v=[2.25,2,1.35][g];
    const base=i*32+1;
    if(t<duration)for(let k=0;k<64;k++){
      const a=k*tau/64+.03*t;
      dot(ink,80+g,base+k,x+v*t*Math.cos(a),y+v*t*Math.sin(a),v*Math.cos(a),v*Math.sin(a),clip(t/4)*clip((duration-t)/6));
    }
    const age=t-2.8;
    if(age<=0)continue;
    const start=[2.5,2.22,1.5][g],end=g===2?1:1.5;
    const h=[27,22.5,16.5][g],b=Math.max(0,age-h+8),c=Math.max(0,age-h-8);
    const r=start*age-(start-end)*(b*b-c*c)/32;
    const speed=start-(start-end)*(b-c)/16;
    const ways=[32,48,15][g];
    for(let k=0;k<ways;k++){
      const a=k*tau/ways+data[i+4]/100*rad;
      dot(ink,g===2?5:70+g,base+64+k,x+r*Math.cos(a),y+r*Math.sin(a),speed*Math.cos(a),speed*Math.sin(a),clip(age/4));
    }
  }
}

function duet(f:number,ink:Ink,data:Uint16Array){
  // The two sources run independently through both changes in cadence.
  for(let i=Math.max(0,Math.floor((f-90)/2.5));i*2.5<f;i++){
    const t=f-.52-i*2.5;
    if(t<=0)continue;
    for(let k=0;k<5;k++)ray(ink,97,i*5+k+1,64.15,64.25,(57.35-i*4+72*k)*rad,2.5,t);
  }
  for(let j=0;j<74;j+=2){
    const ix=j<26?j:j<40?20+(j-26)%6:j<54?j-14:28+(j-54)%12;
    const start=j<26?data[j]/50:j<40?619+45*(j-26)/2:j<54?data[ix]/50+315:1184+30*(j-54)/2;
    const t=f-start;
    if(t<=0||t>152)continue;
    const layer=j<20?0:j<42?1:2;
    const v=[2.305,2.18,2.145][layer],a=[.00792,.00503,.00381][layer];
    const r=v*t-a*(t*t-Math.max(0,t-(v-1)/(2*a))**2),speed=Math.max(1,v-2*a*t);
    for(let k=0;k<90;k++){
      const angle=(data[ix+1]/100+4*k)*rad,c=Math.cos(angle),s=Math.sin(angle);
      dot(ink,0,2000+j*45+k,128.15+r*c,64.25+r*s,speed*c,speed*s,clip(t/6));
    }
  }
}
