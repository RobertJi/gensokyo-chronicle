import {type Ink,clip,ease,dot,rad,tau,ray} from '../th12/field.ts';

export function clownAt(no:number,f:number,data:Uint16Array){
  if(no>=63&&no<=66){
    const i=Math.floor(f/125),k=i%3,j=(i+1)%3;
    const m=ease((f-125*i-95)/27);
    return {x:data[2*k]*(1-m)+data[2*j]*m,y:data[2*k+1]*(1-m)+data[2*j+1]*m};
  }
  if(no>=67&&no<=70){
    const span=cycle(no);
    const i=Math.floor(f/span),k=i%2*444,h=f-i*span;
    const m=ease((h-span+36)/30);
    return {x:(data[k]*(1-m)+data[444-k]*m)/100,y:(data[k+1]*(1-m)+data[445-k]*m)/100};
  }
  if(no>=71&&no<=74)return {x:96.2,y:64};
  return {x:96.2,y:96};
}
export function clown(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=62)return eclipse(no,f,ink,data);
  if(no<=66)return stripes(no,f,ink,data);
  if(no<=70)return inferno(no,f,ink,data);
  if(no<=74)return abyss(no,f,ink,data);
  apollo(no,f,ink,data);
}
function moon(h:number){
  const a=(h-19.5)*1.6*rad;
  return {x:96.1+70*Math.cos(a),y:96+70*Math.sin(a)};
}
function spoke(h:number){
  const ramp=(t:number)=>t< -1?0:t>1?t:(t+1)**2/4;
  const a=(76-h)*2*rad,r=.5*(ramp(h-1.8)-ramp(h-97.8));
  return {x:96.2+r*Math.cos(a),y:96.3+r*Math.sin(a)};
}
// Test the moving disk at the projectile's flight times. Once a shot
// is intercepted, seeking forward cannot bring it back on the far side.
const eclipses=new Map<number,number>();
function intercept(no:number,key:number,h:number,x:number,y:number,u:number,v:number){
  const index=no*100000+key;
  const cached=eclipses.get(index);
  if(cached!==undefined)return cached;
  let end=46;
  for(let j=0;j<29;j++){
    const m=moon(h+j);
    const dx=x+j*u-m.x,dy=y+j*v-m.y;
    if(dx*dx+dy*dy<27*27){end=j;break}
  }
  eclipses.set(index,end);return end;
}
function eclipse(no:number,f:number,ink:Ink,data:Uint16Array){
  const ways=[4,8,10,12][no-59];
  for(let h=Math.max(0,Math.ceil(f-45));h<=f;h++){
    const p=spoke(h),age=f-h;
    for(let j=0;j<ways;j++){
      const key=1+h*12+j,a=(no===61?18:0)*rad-.8*h*rad+tau*j/ways;
      const u=Math.cos(a)*20/3,v=Math.sin(a)*20/3;
      const x=p.x+.225*u,y=p.y+.225*v;
      const end=intercept(no,key,h,x,y,u,v);
      if(end<=3)continue;
      dot(ink,115,key,x+age*u,y+age*v,u,v,clip(age/4)*clip((end+1-age)/4));
    }
  }
  const light=spoke(f);
  dot(ink,201,11999,light.x,light.y,0,0,1);
  const m=moon(f);
  dot(ink,200,12000,m.x,m.y,0,0,1);
  if(no<=60){
    for(let i=0;i<data.length;i+=3){
      for(let k=0;k<2;k++){
        const age=f+(no===59?136:137)-data[i]/50-360*k;
        const v=data[i+2]/1000;
        dot(ink,79,13000+i+k,data[i+1]/100,v*age,0,v,1);
      }
    }
  }else{
    for(let i=0;i<=f/60;i++){
      const age=f-198-i*60;
      if(age<0||age>231)continue;
      for(let j=0;j<32;j++){
        ray(ink,79,13000+32*i+j,96.2,96.3,rad*.01*data[i%data.length]+tau*j/32,1,age);
      }
    }
  }
}

const firstRow=[[219.3,219.3,218.1],[220,221.9,221.6],[222.6,219.8,219.4],[217.9,216.3,223.5]];
function stripes(no:number,f:number,ink:Ink,data:Uint16Array){
  const v=[.6,1.3,1.8,1.8][no-63];
  for(let i=0;i<=f/125;i++){
    const h=f-125*i;
    if(h>345)continue;
    const k=i%3;
    for(let j=0;j<=10;j++){
      const age=h-(no===64||no===65?1.7:1.2)-5*j;
      const y=firstRow[no-63][k]-32*j+age*v;
      const head=12*age;
      if(head< -10||head>1000||y< -10||y>234)continue;
      ink(155,head-796,y,796,0,1,1+11*i+j);
    }
    if(no>64)continue;
    const steps=no===64?8:4;
    for(let m=0;m<steps;m++){
      const a=data[6+k*steps+m];
      if(!a)continue;
      const start=28+m*(no===63?20:10);
      for(let j=0;j<20;j++){
        const angle=(a*.01+7*(j-9.5)*(no===64&&m%2?1:-1))*rad;
        ray(ink,78,200+200*i+20*m+j,data[2*k],data[2*k+1],angle,1.5,h-start-.5*j);
      }
    }
  }
  if(no>=65){
    for(let k=0;k<=2;k++){
      for(let i=6;i<data.length;i+=3){
        const age=f+169-data[i]/50-375*k;
        const v=data[i+2]/1000;
        dot(ink,79,3000+i+k,data[i+1]/100,v*age,0,v,1);
        // 和激光重叠的星弹数不到，左右翻转、错开半个周期再放一遍补足。
        const born=f-age-187.5;
        if(born>0&&(no===66||i%2===0))dot(ink,79,6000+i+k,192-data[i+1]/100,v*(f-born),0,v,1);
      }
    }
  }
}

function cycle(no:number){return no===69?195:no===70?190:180}
function wave(no:number,j:number){return cycle(no)*Math.floor(j/3)+60*(j%3)}
export function grazeTarget(no:number,f:number,data:Uint16Array){
  if(no===67)return null;
  for(let j=0;j<15;j++){
    const age=f-wave(no,j);
    if(age<44||age>103)continue;
    const row=j%6*148;
    let count=0,x=0,y=0;
    for(let i=0;i<144;i++){
      const turn=data[row+4+i];if(!turn)continue;
      const a=(data[row+2]/100+i*2.5)*rad;
      x+=(turn*1.5+12)*Math.cos(a);y+=(turn*1.5+12)*Math.sin(a);count++;
    }
    if(count)return {x:data[row]/100+x/count,y:Math.min(215,data[row+1]/100+y/count)};
  }
  return null;
}
function inferno(no:number,f:number,ink:Ink,data:Uint16Array){
  const count=no===67?64:144;
  for(let j=0;j<15;j++){
    const h=f-wave(no,j);
    if(h<0)break;
    if(h>221)continue;
    const row=j%6*148,key=200*j+1;
    const x=data[row]/100,y=data[row+1]/100;
    const age=Math.max(0,h-(no<69?.35:.8));
    for(let k=0;k<count;k++){
      const a=rad*data[row+2]/100+tau*k/count;
      const turn=data[row+4+k];
      const d=age-turn;
      const lag=turn===0||d< -2?0:d>2?d:(d+2)**2/8;
      const r=1.5*age-1.1*lag;
      const v=1.5-1.1*(turn?ease((d+2)/4):0);
      const u=Math.cos(a),w=Math.sin(a);
      dot(ink,115,key+k,x+r*u,y+r*w,v*u,v*w,clip(age/7));
    }
    if(no===70||no===69&&j%3===2){
      for(let m=0;m<32;m++)ray(ink,115,key+150+m,x,y,rad*data[row+3]/100+tau*m/32,1.5,age-15);
    }
  }
}

function abyss(no:number,f:number,ink:Ink,data:Uint16Array){
  const length=[148,294,320,348][no-71];
  for(let i=0;i<=f/80;i++){
    const start=1+165*Math.floor(i/2)+80*(i%2);
    if(f-start>146)continue;
    for(let side=0;side<2;side++){
      const flip=(side+i)%2;
      const origin=data[2*(i%6)+side]/100;
      for(let j=0;j<8;j++){
        const age=f-start-4.5*side-j*5;
        const head=6*age;
        const level=origin-32*j+age*.5;
        if(head< -10||head>205+length||level< -10||level>234)continue;
        const tail=head-length;
        ink(155,flip?192-tail:tail,side?224-level:level,flip?-length:length,0,1,1+16*i+8*side+j);
      }
    }
  }
}

function satellite(no:number,f:number,index:number){
  const t=110+f;
  const raw=.00485*Math.max(t-99.5,0)**2;
  const r=raw<68?raw:raw>72?70:70-(72-raw)**2/8;
  const a=-1.6*rad*(t-155.5),b=4*rad*(t-122.35)+tau*index/3;
  return {
    x:96+(no%2===0?.4:0)+r*Math.cos(a)+70*Math.cos(b),
    y:96+r*Math.sin(a)+70*Math.sin(b),
  };
}
type Flight={x:number,y:number,u:number,v:number,end:number,key:number};
const pulses=new WeakMap<Uint16Array,Map<number,Flight[]>>();
function corona(no:number,i:number,start:number,data:Uint16Array){
  let cache=pulses.get(data);
  if(!cache){cache=new Map();pulses.set(data,cache)}
  const hit=cache.get(i);
  if(hit)return hit;
  const paths:Flight[]=[];
  const count=[18,23,23,26][no-75],speed=no<=76?.8:1.2;
  const disks=Array.from({length:367},(_,dt)=>[0,1,2].map(j=>satellite(no,start+dt,j)));
  for(let j=0;j<3;j++){
    const p=disks[0][j];
    for(let k=0;k<count;k++){
      const a=data[i%data.length+1+j]*rad/100+tau*k/count;
      const u=speed*Math.cos(a),v=speed*Math.sin(a);
      const offset=(no<=76?36:35.5)/speed;
      const x=p.x+offset*u,y=p.y+offset*v;
      let end=366;
      for(let h=1;h<366;h++){
        if(disks[h].some(m=>(x+u*h-m.x)**2+(y+v*h-m.y)**2<26.5**2)){end=h;break}
      }
      if(end>3)paths.push({x,y,u,v,end,key:100+25*i+30*j+k});
    }
  }
  cache.set(i,paths);
  return paths;
}
function apollo(no:number,f:number,ink:Ink,data:Uint16Array){
  const cadence=[30,15,12.5,12.5][no-75];
  for(let i=0;i<data.length+96;i+=4){
    const start=i<data.length?data[i]/50:data[data.length-4]/50+cadence*(1+(i-data.length)/4),h=f-start;
    if(h<=0)break;
    if(h>368)continue;
    for(const p of corona(no,i,start,data)){
      if(p.end+1<=h)continue;
      const alpha=clip(h/4)*clip((p.end+1-h)/4);
      dot(ink,117,p.key,p.x+h*p.u,p.y+h*p.v,p.u,p.v,alpha);
    }
  }
  for(let j=0;j<3;j++){
    const p=satellite(no,f,j);
    dot(ink,200,1+j,p.x,p.y,0,0,1);
  }
}
