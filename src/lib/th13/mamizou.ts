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

function decoyAt(t:number,data:Uint16Array){
  const k=Math.min(208,Math.floor(t/4)),p=k*9,u=clip(t/4-k);
  return {x:(data[p]*(1-u)+data[p+9]*u)/256,y:(data[p+1]*(1-u)+data[p+10]*u)/256};
}
function decoy(t:number,ink:Ink,data:Uint16Array){
  for(let i=0;i<210&&i*4<t;i++){
    const j=i*9,h=t-i*4,stop=1-clip(1-h/30)**2;
    const frog=i%6===5;
    if(!frog&&h>149)continue;
    for(let s=0;s<2;s++){
      const p=j+3+3*s,key=1+20*i+10*s,sign=s*2-1;
      const x=data[j]/256+sign*(data[j+2]?14.25:-14.25)*stop,y=data[j+1]/256+sign*34.42*stop;
      const angle=data[p]/10000;
      if(frog){
        dot(ink,263,key,x,y,clip((h-30)/6),-2,clip(h/4)*clip((485-h)/8));
        if(h>483&&x>=-5&&x<=197&&y>=-5&&y<=229){
          for(let m=0;m<4;m++){
            const a=angle+m*tau/4,r=(h-483)*.95;
            dot(ink,266,key+1+m,x+r*Math.cos(a),y+r*Math.sin(a),1,a,clip((h-483)/5));
          }
        }
      }else{
        const age=Math.max(0,h-22-data[p+2]/1000);
        const r=age*age*data[p+1]/1e6;
        dot(ink,265,key,x+r*Math.cos(angle),y+r*Math.sin(angle),clip((h-30)/6),angle,clip(h/4));
      }
    }
  }
}

// Do not advance the second or third group into the opening phase.
function contest(f:number,ink:Ink,data:Uint16Array){
  const phase=f<680?0:f<1320?1:2,t=f-[0,680,1320][phase];
  const fade=phase===2?1:clip(((phase?640:680)-t)/12);
  const emit:Ink=(id,x,y,u,v,a,k)=>ink(id,x,y,u,v,a*fade,k+phase*10000);
  for(let g=0;g<(phase<2?6:9);g++){
    const time=t-(phase<2?g*120:g<3?10+g*115:310+80*(g-3));
    if(time<0||time>196)continue;
    for(let i=0;i<36;i++){
      const ix=((phase*2+(phase<2?g%2:g%3))*36+i)*3;
      const side=i<18?1:-1,j=i%9,sign=Math.floor(i/9)%2?1:-1;
      const wait=18+j*5+data[ix+2]/1000-5,h=time-wait;
      const launch=h+4+j*3.5;
      if(launch<=0)continue;
      const d=data[ix+1]/1e6*Math.max(h,0)**2;
      const a=clip(launch/(4+j*3.5));
      const y=112+sign*(7.5+13*j)*(2*a-a*a)+d*(data[ix]/10000-1);
      dot(emit,261,1+g*40+i,96+side*(d-72),y,clip((h+1)/5),side,clip(launch/5));
    }
  }
  if(!phase)return;
  for(let g=0;g<(phase===1?8:11);g++){
    const h=t-(phase===1?23:8)-80*g;
    if(h<=0||h>208)continue;
    for(let corner=0;corner<4;corner++){
      const x=corner%2?168:24,y=corner<2?24:200;
      const ix=756+((phase===1?0:8)+4*(g%(phase===1?2:4))+corner)*13;
      for(let i=0;i<6;i++){
        const a=data[ix]/10000+rad*19.5*(i-2.5),b=data[ix+i*2+1]/10000;
        const r=34.5*(1-clip(1-h/35)**2),d=data[ix+i*2+2]/1e6*Math.max(0,h-35)**2;
        dot(emit,262,201+g*24+corner*6+i,x+r*Math.cos(a)+d*Math.cos(b),y+r*Math.sin(a)+d*Math.sin(b),
          clip((h-33)/5),b,clip(h/5));
      }
    }
  }
  if(phase<2)return;
  for(let j=0;j<28;j++){
    const h=t-28-j*30;
    if(h<=0||h>280)continue;
    const reach=Math.min(h,120),d=reach*(h-reach/2)/120;
    const squeeze=ease((t-212)/140),left=40+squeeze*(38-10*clip(h/238));
    for(let i=0;i<4;i++){
      const sign=i<2?1:-1;
      dot(ink,260,20501+j*4+i,i%2?192-left:left,112+sign*(d-87),1,sign,clip(h/5));
    }
  }
}
export const crossings=[34,187,339,456,554,639,706,773,840];
for(let t=907;t<2500;t+=t<1410?67:t<1930?60:52)crossings.push(t);
export const drumIndex=(i:number)=>i<7?i:3+(i-7)%4;
function drumAt(t:number,data:Uint16Array){
  const j=Math.min(crossings.length-2,crossings.filter(c=>t>c-34).length-1);
  const i=Math.max(0,j);
  const u=ease((t-crossings[i]-8)/(crossings[i+1]-crossings[i]-42));
  const a=drumIndex(i)*12,b=drumIndex(i+1)*12;
  return {x:(data[a+10]*(1-u)+data[b+10]*u)/256,y:(data[a+11]*(1-u)+data[b+11]*u)/256};
}
function drum(t:number,ink:Ink,data:Uint16Array){
  for(let g=0;g<crossings.length;g++){
    const age=t-crossings[g],p=drumIndex(g)*12,base=g*200+1;
    if(age< -42||age>370)continue;
    const turn=g%2?-1:1;
    const cx=data[p+10]/256,cy=data[p+11]/256;
    const phase=(data[p+6]/1000-2)*rad;
    for(let j=0;j<56;j++){
      const hold=age-70,birth=age-data[p+7]/256-7.5*(j%2);
      const theta=phase+tau*j/56;
      // Gradually stop the revolving ring before changing to frogs.
      const sweep=hold< -4?hold:hold<4?-((hold-4)**2)/16:0;
      const a=theta+turn*.9*rad*sweep;
      const r=108.5*(1-clip(-hold/104)**2);
      const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
      dot(ink,263,base+j,x,y,clip((hold-1)/10),Math.exp(-(((birth+18)/9)**2)),clip((age+34)/5)*clip(-birth/10));
      if(birth>0&&x>=-6&&x<=198&&y>=-6&&y<=230){
        const b=Math.atan2(data[p+9]/256-y,data[p+8]/256-x);
        ray(ink,264,base+j+56,x,y,b,1.795,birth);
      }
    }
    for(let k=0;k<2;k++){
      const q=p+k*3,h=age-data[q]/256;
      if(h>118)continue;
      const v=data[q+1]/1e4*turn*(2*k-1),r=108.6*(1-clip(-h/102)**2);
      const start=(data[q+2]/1e3-10)*rad+v*Math.min(0,h)/108.6;
      const d=Math.max(0,h)*v;
      for(let j=0;j<28;j++){
        const a=start+tau*j/28,u=Math.cos(a),w=Math.sin(a);
        dot(ink,267,base+112+k*28+j,cx+r*u-d*w,cy+r*w+d*u,clip((h+4)/18),0,clip((h+102)/6));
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
  if(n===117)return decoyAt(f,data);
  if(n===118)return {x:96,y:112};
  if(n===119)return drumAt(f,data);
  if(n===111)return {x:spline([93,74,75,92,116,121,108,65,66,91,108,76,85,110,94],f/60),y:spline([59,50,52,69,57,65,80,66,64,59,52,63,75,56,65],f/60)};
  return {x:96,y:80};
}
export function mamizou(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n===112)return wings(f,ink,data);
  if(n===113)return pond(f,ink);
  if(n===114||n===116||n===127)return swarm(n,f,ink,data);
  if(n===115)return school(f,ink,data);
  if(n===117)return decoy(f,ink,data);
  if(n===118)return contest(f,ink,data);
  if(n===119)return drum(f,ink,data);
  if(n===111)return hunt(f,ink,data);
  if(n===110)return people(f,ink,data);
}
