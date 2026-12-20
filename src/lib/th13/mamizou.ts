import {type Ink,clip,rad,tau,dot,ray,ease,spline} from '../th12/field.ts';

// Each column samples the player's position again. The target can move
// considerably during the last three, slower volleys.
const aim=[
  [[96,215],[98,213],[99,214],[106,211],[107,213],[108,213],[109,215],[114,212],[152,215],[170,200],[172,198]],
  [[128,184],[128,206],[123,217],[106,215],[102,213],[99,213],[97,214],[96,214],[87,216],[70,216],[51,208]]
];
function figure(a:number,h:number,sign:number){
  const dt=Math.min(20,Math.max(0,h-39)),q=sign*dt*(h-39-dt/2)/20;
  const u=Math.cos(a),v=Math.sin(a);
  const r=h<30?2.2*h:h<34?70-2*(34-h)**2/8:70;
  return {x:96+r*u-q*v,y:80.3+r*v+q*u};
}
function people(t:number,ink:Ink,data:Uint16Array){
  for(let g=0;g*210<t;g++){
    const h=t-g*210;
    if(h>708)continue;
    const sign=g%2?1:-1,count=16+Math.floor(g/2);
    for(let i=0;i<count;i++){
      const key=g*1000+50*i+1,a=[13.25,14.2,7.15,4][g%4]*rad+i*tau/count;
      const {x,y}=figure(a,h,sign);
      dot(ink,260,key,x,y,clip((h-30)/4),sign,clip(h/4));
      for(let j=0;j<13;j++){
        const ix=g<2?(g*208+j*16+i)*2:g===2&&j<5?(416+j*17+i)*2:-1;
        const fit=ix>=0&&data[ix]>0;
        const birth=58.5+j*10,age=h-birth-(fit?data[ix]/1024-8:0);
        if(age<=0)break;
        const p=figure(a,birth,sign);
        if(!fit&&(p.x<0||p.x>192||p.y<0||p.y>224))continue;
        const [tx,ty]=aim[g%2][Math.min(j,10)];
        const angle=fit?data[ix+1]/128*rad:Math.atan2(ty-p.y,tx-p.x);
        ray(ink,264,key+1+j,p.x,p.y,angle,3-.2*j,age);
      }
    }
  }
}

function hunt(t:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<data.length;i+=6){
    const first=data[i]/128;
    for(let g=0;g<3;g++){
      if(g&&first<235)break;
      const h=t-first-g*220;
      if(h< -7||h>182)continue;
      const x=data[i+1]/256-16,v=data[i+2]/10000-.2;
      const wait=data[i+3]/256,dt=h-wait;
      const u=dt< -2?h:dt<2?wait-(dt-2)**2/8:wait;
      const a=data[i+4]/10000-1,sign=x>96?-1:1;
      const r=Math.max(0,dt)**2*data[i+5]/1e6;
      dot(ink,261,1+g*2000+i,x+v*u+sign*r*Math.cos(a),u*3.2+sign*r*Math.sin(a),
        clip((dt+2)/5),sign,clip((h+7)/4));
    }
  }
}
function wings(t:number,ink:Ink,data:Uint16Array){
  for(let g=0;g*50<t;g++){
    const h=t-g*50-.25;
    if(h<=0||h>186)continue;
    const j=g%10*99,x=data[j]/256,y=data[j+1]/256;
    const u=h<30?h:h<34?32-(34-h)**2/8:32;
    for(let i=0;i<32;i++){
      const p=j+3+i*3,a=(data[j+2]/256+22.5*i)*rad,r=u*(i<16?2.2:3.2);
      const b=data[p]/10000-1,s=data[p+1]/1e6*Math.max(0,h-33-data[p+2]/1000+6)**2;
      dot(ink,262,1+g*32+i,x+r*Math.cos(a)-s*Math.sin(b),y+r*Math.sin(a)+s*Math.cos(b),
        clip((h-29)/5),1,clip(h/4)*(s||data[p+1]?1:clip((36-h)/5)));
    }
  }
}
function wingSource(t:number,data:Uint16Array){
  const j=Math.floor(t/50),p=j%10*99,q=(j+1)%10*99,u=ease(t/50-j);
  return {x:(data[p]+(data[q]-data[p])*u)/256,y:(data[p+1]+(data[q+1]-data[p+1])*u)/256};
}

function hatch(ink:Ink,key:number,x:number,y:number,age:number){
  if(age<=0||age>394||x< -8||x>200||y< -8||y>232)return;
  for(let j=0;j<12;j++){
    const a=(15+30*j)*rad;
    ray(ink,264,key+1+j,x,y,a,j%3===1?1.497:1.195,age);
    if(j%3!==1)ray(ink,264,key+13+j,x,y,a,.894,age);
  }
}
function pond(t:number,ink:Ink){
  for(let g=0;g*325<t;g++)for(let j=0;j<7;j++){
    const h=t-325*g-30*j-.45;
    if(h<=0)continue;
    const age=h-117.55-j*6.55,wait=6.5*(j+1),dt=h-wait;
    const u=dt< -2?h:dt<2?wait-(dt-2)**2/8:wait;
    for(let i=0;i<4;i++){
      const a=((g%2?45.5-j*20:84.3+j*20)+90*i)*rad;
      const key=g*1000+j*120+i*30+1,x=96+u*2.8*Math.cos(a),y=112+u*2.8*Math.sin(a);
      dot(ink,263,key,x,y,clip(dt/5),0,clip(h/4)*clip((2-age)/7));
      hatch(ink,key,x,y,age);
    }
  }
}

function swarm(n:number,t:number,ink:Ink,data:Uint16Array){
  const period=n===114?420:n===116?580:285;
  for(let i=0;i<data.length;i+=5){
    const start=data[i]/100,type=data[i+1],side=type%2;
    const g=Math.floor((t-start)/period),h=t-start-g*period;
    if(g<0||h>128)continue;
    if(g>0&&n===114&&start<(type<4?80:97))continue;
    if(g>0&&n===116&&start<68)continue;
    if(g>0&&n===127&&start<(type<4?148:161))continue;
    const d=h*h*data[i+4]/1e6-(type>=24?6:8),y=data[i+2]/256-12+d*(data[i+3]/10000-1);
    const key=1+i+g*5000;
    if(type===4)dot(ink,262,key,y,d,1,1,clip(h/4));
    else dot(ink,type<4?261:262,key,side?192-d:d,y,1,(side?-1:1)*(type<4?1:2),clip(h/4));
  }
  if(n===114)for(let g=0;g<6;g++){
    const h=t-134.5-g*120,age=h-119;
    if(h<=0)continue;
    for(let i=0;i<4;i++){
      const key=30001+g*150+i*30;
      const r=h<8?2.8*h:h<13?29.4-.28*(13-h)**2:29.4;
      const x=96+r*Math.cos((i+.5)*tau/4),y=96+r*Math.sin((i+.5)*tau/4);
      dot(ink,263,key,x,y,clip((h-10)/5),0,clip(h/4)*clip((-age-1)/7));
      hatch(ink,key,x,y,age);
    }
  }
}

function school(t:number,ink:Ink,data:Uint16Array){
  for(let row=0;row*90<t+20;row++){
    const h=t-row*90;
    if(h< -19||h>390)continue;
    for(let i=0;i<=12;i++){
      const key=1+row*100+i*7,x=i*16;
      dot(ink,260,key,x,h+7,1,1,clip((h+19)/4));
      for(let j=0;j<5;j++){
        const g=row*2+j,p=(g<data.length/4?g:12+g%4)*4;
        const age=h-23-j*45-data[p+2]/256+4;
        if(age<=0)continue;
        const y=24+45*j+data[p+3]/256-4;
        ray(ink,264,key+1+j,x,y,Math.atan2(data[p+1]/256-y,data[p]/256-x),2,age);
      }
    }
  }
}

export function mamizouAt(n:number,f:number,data:Uint16Array){
  if(n===112)return wingSource(f,data);
  if(n===113)return {x:96,y:112};
  if(n===115)return {x:spline([96,96,104,108,104,90,89,92,77,74,61,73,89,77,94],f/60),y:spline([64,64,58,54,53,54,52,53,50,51,45,51,59,53,64],f/60)};
  if(n===114)return {x:96,y:96};
  if(n===116||n===127){
    const od=n===127;
    return {x:spline(od?[96,96,96,108,108,98,96,84,74,81,96,111,108,95,90]:[96,96,96,80,86,94,82,76,72,85,96,79,78,91,96],f/60),
      y:spline(od?[65,65,64,72,72,60,60,57,55,55,65,72,64,57,60]:[65,65,64,58,59,68,67,77,74,79,76,61,55,61,64],f/60)};
  }
  if(n===111)return {x:spline([93,74,75,92,116,121,108,65,66,91,108,76,85,110,94],f/60),y:spline([59,50,52,69,57,65,80,66,64,59,52,63,75,56,65],f/60)};
  return {x:96,y:80};
}
export function mamizou(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n===112)return wings(f,ink,data);
  if(n===113)return pond(f,ink);
  if(n===114||n===116||n===127)return swarm(n,f,ink,data);
  if(n===115)return school(f,ink,data);
  if(n===111)return hunt(f,ink,data);
  if(n===110)return people(f,ink,data);
}
