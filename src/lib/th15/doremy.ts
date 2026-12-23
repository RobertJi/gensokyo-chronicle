import {type Ink,clip,dot,ease,tau,rad,ray,edge,beam} from '../th12/field.ts';

// Player-relative centres and orientations in the filmed opening. The crane
// traces a separately planned route, so these bearings must survive seeks.
const red=[
 [[96,103,0,0],[106,121,-17.22,5.22],[125.7,105,-3.88,-3.7]],
 [[96.45,94.5,0,0],[61.05,96.5,53.57,8.61],[60.27,122.87,39.58,-5.58]],
 [[96,192.3,0,0],[120,192.25,-14.19,-14.22],[94.57,192.26,1.25,-10.12]],
 [[96.43,192.26,0,0],[123.68,192.24,-16.13,13.85],[99.48,192.27,-2.01,-2.09]]
];
const redBoss=[
 [96,72,110,71,123,63,133,73,119,69,106,65,96,72],
 [96,72,111,77,97,76,112,73,99,69,85,65,96,72],
 [96,72,82,64,68,65,82,66,96,72,109,68,96,72],
 [96,72,81,70,93,63,81,70,95,65,109,70,96,72]
];
function drift(path:number[],f:number,period:number,delay:number,duration=23){
  const k=Math.floor(f/period),j=2*(k%(path.length/2-1)),w=ease((f-k*period-delay)/duration);
  return {x:path[j]+(path[j+2]-path[j])*w,y:path[j+1]+(path[j+3]-path[j+1])*w};
}
// 花环总是围着自机展开。前三轮取录像里的位置，低两档之后跟着自机往下退。
const retreat=[[100,140],[96,160],[112,176],[127,181],[104,186],[82,184],[98,189],[118,186],[94,182]];
function ringAt(no:number,k:number){
  const [x,y,theta,phase]=red[no-23][k%3];
  if(k<3||no>24)return {x,y,theta,phase};
  const [cx,cy]=retreat[(k-3)%9];
  return {x:cx,y:cy,theta:theta+37*Math.sin(k*2.3),phase:phase+11*Math.sin(k*1.7)};
}
export function redTarget(no:number,f:number){
  const t=Math.max(0,f-4)/76,k=Math.floor(t),q=ease((t-k-.2)/.75);
  const a=ringAt(no,k),b=ringAt(no,k+1);
  return {x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q};
}
function scarlet(no:number,f:number,ink:Ink){
  const ways=[4,8,10,12][no-23],count=no<25?16:32;
  for(let k=Math.max(0,Math.floor((f-370)/76));k<=f/76;k++){
    const {x:cx,y:cy,theta,phase}=ringAt(no,k);
    for(let j=0;j<count;j++){
      const a=(theta+(k%2?-1:1)*(11.25*j+(k%2?0:180)))*rad;
      const x=cx+64*Math.cos(a),y=cy+64*Math.sin(a);
      if(x< -8||x>200||y>232)continue;
      const t=f-k*76-(no===24?5.1:5.6)-16*j/count;
      if(t< -5)continue;
      for(let l=0;l<ways;l++){
        const b=rad*(90+phase)+tau*l/ways,u=Math.cos(b),v=Math.sin(b);
        const s=t< -2?0:t>2?t:(t+2)**2/8;
        dot(ink,15,1+500*k+12*j+l,x+s*u,y+s*v,u,v,clip((t+5)/7));
      }
    }
  }
}
export function doremyAt(no:number,f:number,data:Uint16Array){
  if(no<=26)return drift(redBoss[no-23],f,76,18);
  if(no<=30)return drift(blueBoss[no-27],f,bluePeriods[no-27],no<=28?51:136,30);
  if(no<=34)return drift(goldBoss[no-31],f,150,115,24);
  if(no<=38)return drift(catchBoss[no-35],f,no===38?300:270,no===38?244:213,26);
  return {x:96,y:72};
}
export function doremy(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=26)return scarlet(no,f,ink);
  if(no<=30)return indigo(no,f,ink);
  if(no<=34)return gold(no,f,ink);
  if(no<=38)return catcher(no,f,ink,data);
  return nightmare(no,f,ink);
}

const blueBoss=[
 [96,64,106,74,120,70,109,65,96,64,82,70,70,65,82,62,96,64],
 [96,64,85,54,96,61,108,66,117,58,104,66,92,62,81,55,96,64],
 [96,64,110,61,98,58,84,63,96,64],
 [96,64,110,59,98,65,86,59,96,64]
];
const bluePeriods=[100,100,170,180];
const blueOrigin=[
 [[96.04,125.96,0],[133.11,117.01,-31.69],[80,126,20],[102,134,-4]],
 [[96.48,116.99,0],[64.71,101.56,23.54],[107,130,-11],[84,118,8]],
 [[96.04,125.97,0],[135,120,-14],[75,124,12],[96,120,5]],
 [[96.48,135,0],[126,132,-16],[79,135,17],[96,128,-5]]
];
function release(age:number,target=2){
  const t=Math.max(0,age-60);
  return .3*age+(target-.3)*(t>30?t-15:t*t/60);
}
type Fan={key:number,x:number,y:number,u:number,v:number,delay:number};
function indigoWave(no:number,k:number){
  const out:Fan[]=[];
  const [cx,cy,bearing]=blueOrigin[no-27][k%4];
  const count=[9,16,16,32][no-27],ways=no===27?4:8;
  for(let w=0;w<(no<29?1:3);w++)for(const s of [-1,1]){
    const turn=no===29?(s<0?[0,3.30,9.72]:[0,1.10,-6.68]):[0,0,.29];
    for(let i=0;i<count;i++){
      const j=no===30?i/2:i;
      const a=(bearing+turn[w]+(s<0?180:0)-s*j*11.25)*rad;
      const r=64+j*(no===30?5:4);
      const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
      if(x< -11||x>203||y< -11)continue;
      const delay=4.84+w*(no===29?35:40)+j;
      for(let m=0;m<ways;m++){
        const b=a+tau*m/ways;
        out.push({x,y,delay,key:1+k*2000+out.length,u:Math.cos(b),v:Math.sin(b)});
      }
    }
  }
  return out;
}
const fans=new Map<number,Fan[]>();
function indigo(no:number,f:number,ink:Ink){
  const period=bluePeriods[no-27];
  for(let k=Math.max(0,Math.floor((f-380)/period));k<=f/period;k++){
    const code=no*10+k;
    if(!fans.has(code))fans.set(code,indigoWave(no,k));
    for(const b of fans.get(code)!){
      const t=f-k*period-b.delay;
      if(t< -4)continue;
      const r=release(Math.max(0,t));
      dot(ink,10,b.key,b.x+r*b.u,b.y+r*b.v,b.u,b.v,clip((t+4)/8));
    }
  }
}

const goldBoss=[
 [96,64,103,67,97,62,91,67,84,65,91,62,96,64],
 [96,64,103,64,96,68,89,67,95,62,102,66,96,64],
 [96,64,89,67,96,63,103,65,110,63,103,66,96,64],
 [96,64,102,60,96,65,90,62,97,59,104,64,96,64]
];
const goldCenters=[
 [94.14,131.91,92,131],[95.01,149.69,100,160],
 [93.71,139.38,78,140],[102.17,124.86,112,133]
];
function goldWave(no:number,k:number){
  const [x0,y0,x1,y1]=goldCenters[no-31];
  const cx=k%2===0?x0:x1,cy=k%2===0?y0:y1;
  const out:(Fan&{speed:number})[]=[];
  for(let j=0;j<[50,50,100,182][no-31];j++){
    const phi=(k%2===0?-1:1)*j*tau/(no===34?48:32);
    const x=cx+64*Math.cos(phi),y=cy+64*Math.sin(phi);
    const delay=(no%2===0?5:5.5)+j*(no===34?.5:1);
    const fan=(ways:number,angle:number,speed:number,lag=0)=>{
      for(let i=0;i<ways;i++){
        if(no===31&&i%4===2)continue;
        const b=angle+i*tau/ways;
        out.push({x,y,delay:delay+lag,key:1+k*3000+out.length,u:Math.cos(b),v:Math.sin(b),speed});
      }
    };
    if(no<=32)fan(8,-phi,1);
    else{
      fan(no===33?8:6,-phi+(no===33?22.5:30)*rad,no===33?1.8:2);
      fan(5,phi,no===33?1.5:2,.55);
    }
  }
  return out;
}
const yellow=new Map<number,ReturnType<typeof goldWave>>();
function gold(no:number,f:number,ink:Ink){
  for(let k=Math.max(0,Math.floor((f-430)/150));k<=f/150;k++){
    const code=no*10+k;
    if(!yellow.has(code))yellow.set(code,goldWave(no,k));
    for(const b of yellow.get(code)!){
      const t=f-k*150-b.delay;
      if(t< -5)continue;
      const r=release(Math.max(0,t),b.speed);
      dot(ink,13,b.key,b.x+r*b.u,b.y+r*b.v,b.u,b.v,clip((t+5)/8));
    }
  }
}

const catchBoss=[
 [96,72,102,68,96,72,89,68,96,72],[96,72,103,71,96,68,103,72,96,72],
 [96,72,102,75,96,72,89,74,96,72],[96,72,101,77,96,72,103,69,96,72]
];
const net=[
 [93.9,192.25,-159.2046,11.03,86,181],
 [95.47,192.26,-159.6547,10.94,108,137],
 [92.96,192.25,-158.67,10.78,115,131],
 [94.2,192.29,-159.108,10.99,105,130]
];
function catcher(no:number,f:number,ink:Ink,data:Uint16Array){
  const period=no===38?300:270,speed=no<=36?2.3:2.5;
  for(let k=Math.max(0,Math.floor((f-440)/period));k<=f/period;k++){
    const [x0,y0,phi,d,x1,y1]=net[no-35];
    const cx=k%2?x1:x0,cy=k%2?y1:y0;
    for(let i=0;i<50;i++){
      const t=f-period*k-i,key=1+k*1000+i*10;
      if(t<0)break;
      let a=(phi+i*137.50776)*rad;
      let x=cx-30*Math.cos(a)-d*Math.sin(a),y=cy-30*Math.sin(a)+d*Math.cos(a);
      const until=no<=36?23.7:22.85;
      const u=clip(t/until);
      const head=t<until?u*(60-speed*until+(speed*until-30)*u):30+speed*(t-until);
      let start=0;
      for(let j=0;j<=(no===38?3:2);j++){
        const len=edge(x,y,a);
        const r=head-start;
        if(r<=0)break;
        const from=Math.max(0,r-59),to=Math.min(len,r);
        if(to>from){
          beam(ink,149,key+j,x+from*Math.cos(a),y+from*Math.sin(a),a,to-from,
            clip((to-from)/8)*clip(t/5));
        }
        x+=len*Math.cos(a);y+=len*Math.sin(a);
        if(y>223.99&&no===35)break;
        a=x<.01||x>191.99?Math.PI-a:-a;
        start+=len+30;
      }
      if(no<37)continue;
      const age=t-(no===37?1.6:2.4);
      const theta=(i*137.50776+(no===37?1:.4))*rad;
      const sx=cx+32*Math.cos(theta),sy=cy+32*Math.sin(theta);
      const out=data[i*2]*.01*rad,back=data[i*2+1]*.01*rad;
      const vx=Math.cos(out),vy=Math.sin(out),end=edge(sx,sy,out);
      if(sy>=224||age<=0)continue;
      const q=age-end;
      const bounced=sy+vy*end<223.9;
      const w=bounced?(q>1?q:q< -1?0:(q+1)**2/4):0;
      const dx=Math.cos(back)-vx,dy=Math.sin(back)-vy;
      dot(ink,0,key+5,sx+age*vx+w*dx,sy+age*vy+w*dy,vx,vy,clip(age/6));
    }
  }
}

function spiral(no:number,k:number){
  const x0=no%2===0?96.45:96.03;
  const out:Fan[]=[];
  for(const violet of [false,true]){
    const extra=k===0?0:[0,-1,-5,-10][no-39]*rad*(k===1?1:-1);
    const count=no===39?180:360;
    for(let i=0;i<count;i++){
      const j=i*180/count;
      const phi=extra+rad*j*(violet?3:-6),b=extra+rad*j*(violet?-40:20);
      const r=32+j*(no===39?.55:.7);
      const x=x0+r*Math.cos(phi),y=72.25+r*Math.sin(phi);
      if(x< -14||x>206||y< -14||y>238)continue;
      const key=k*1000+1+(violet?400:0)+i;
      const delay=j+(violet?84:4);
      out.push({x,y,u:Math.cos(b),v:Math.sin(b),delay,key});
      if(no===42||no===41&&!violet){
        // A second train sharing the same origins. Once both have
        // accelerated the gap is ten frames at terminal velocity.
        out.push({x,y,u:Math.cos(b),v:Math.sin(b),delay:delay+10,key:key+10000});
      }
    }
  }
  return out;
}
function nightmare(no:number,f:number,ink:Ink){
  for(let k=Math.max(0,Math.floor((f-602)/260));k<=f/260;k++){
    const code=no*10+k;
    if(!fans.has(code))fans.set(code,spiral(no,k));
    for(const b of fans.get(code)!){
      const t=f-k*260-b.delay;
      if(t< -4)continue;
      const r=release(Math.max(0,t),no===42?1.7:1.5);
      dot(ink,b.key%1000>400?17:10,b.key,b.x+r*b.u,b.y+r*b.v,b.u,b.v,clip((t+4)/7));
    }
  }
}
