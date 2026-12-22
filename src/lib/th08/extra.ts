import { braids } from './braids.ts';
import type { Ink } from './motion.ts';
import { clip,deg,dot,turn,between } from './four.ts';

const tau=2*Math.PI;
const cx=96.4,cy=64.25;
const wingSites=[[96.4,64.25],[68.4,53.8],[98.1,51.2],[98.1,51.2],[125.2,37.5],[96.4,64.25]];
const wingTimes=[17,87,157,272,342,412];
const mountain=[[96.4,64.25],[65,46.8],[98,35],[125,31],[98,27],[66,31],[42,43]];

export function extraPosition(no:number,f:number,observed:(t:number)=>{x:number,y:number}){
  if(no===198 || no===205)return {x:cx,y:96.25};
  if([192,194,195,199,201,204].includes(no))return {x:cx,y:cy};
  if(no===196){
    const age=f%466;
    for(let j=1;j<wingTimes.length;j++)if(age<=wingTimes[j]){
      return between(wingSites[j-1],wingSites[j],(age-wingTimes[j-1]-12)/28);
    }
    return {x:cx,y:cy};
  }
  if(no===202){
    const t=(f+34)%540,k=Math.floor(t/68);
    return between(mountain[k%7],mountain[(k+1)%7],(t%68-44)/24);
  }
  // Return to the initial position during the handoff, including the
  // passage of the phoenix underneath the field.
  const period=no===193?415:no===197?405:no===200?514:684;
  const t=f%period;
  const at=observed(Math.min(t,period-26)/30);
  if(t<=period-26)return at;
  const home=observed(0);
  return between([at.x,at.y],[home.x,home.y],(t-period+26)/26);
}

// Quantized launch coefficients. A missing detection never hides an
// individual point. An end time is set only for a deliberate cancellation.
export function streams(data:Uint16Array,f:number,period:number,ink:Ink){
  for(let repeat=0;repeat*period<=f+89;repeat++){
    const local=f-repeat*period;
    if(local>period+450)continue;
    for(let j=0;j<data.length;j+=7){
      const t=local+90-data[j]/16;
      if(t<=0)break;
      const life=data[j+6]/16;
      if(life && t>=life)continue;
      const u=(data[j+4]-32768)/4096,v=(data[j+5]-32768)/4096;
      const x=data[j+2]/128-128+u*t,y=data[j+3]/128-128+v*t;
      const fade=life?clip((life-t)/7):1;
      dot(ink,data[j+1],1+repeat*4600+j/7,x,y,u,v,clip(t/4)*fade);
    }
  }
}

function history(modern:boolean,f:number,ink:Ink){
  const period=modern?255:219;
  const origins=[[32.4,64.25,1],[160.4,64.25,-1],[76.4,110.25,-1],[116.4,110.25,1],
    [16.4,94.25,-1],[176.4,94.25,1],[81.4,75.25,1],[111.4,75.25,-1]];
  for(let wave=0;wave*period<f+24;wave++){
    const local=f-wave*period;
    const speed=modern?.8:2;
    const key=1001+wave*5000;
    for(let site=0;site<8;site++){
      if(!modern && (site>>2)!==(wave%2))continue;
      const [x,y,sign]=origins[site];
      const step=site<4?9:6;
      for(let k=0;k<(modern?17:31);k++){
        const age=local-(modern?-18.8+4*k:-7.6+2*k);
        if(age<=0)break;
        const r=age*speed;
        if(r>235)continue;
        for(let j=0;j<4;j++){
          const a=(90*j+sign*step*Math.max(0,k-(modern?4:6)))*deg;
          const u=Math.cos(a),v=Math.sin(a);
          dot(ink,10,key+site*128+k*4+j,x+r*u,y+r*v,u*speed,v*speed,clip(age/3));
        }
      }
    }
    if(!modern)continue;
    // In the orange haze some entire spokes are submerged. Preserve
    // the slow outer shells at the measured radial speeds.
    for(let k=0;k<31;k++){
      const t=local-72-k*3.35;
      if(t<=0)break;
      for(let j=0;j<8;j++){
        const id=key+1100+k*8+j;
        const a=(j/8+k*.1385+.048*Math.sin(id*13.1))*tau;
        const speed=1.65+.44*Math.cos(id*23.19);
        const u=speed*Math.cos(a),v=speed*Math.sin(a);
        dot(ink,15,id,cx+u*t,cy+v*t,u,v,clip(t/5));
      }
    }
  }
}

function curse(f:number,ink:Ink){
  for(let i=0;i*5<f+11.1;i++){
    const t=f+11.1-5*i;
    if(t>105)continue;
    for(let j=0;j<8;j++){
      const a=j*tau/8-i*.04488;
      const u=2*Math.cos(a),v=2*Math.sin(a);
      dot(ink,12,16001+i*8+j,cx+u*t,cy+v*t,u,v,clip(t/4));
    }
  }
}

function wings(f:number,ink:Ink){
  for(let w=0;w<2;w++)for(let i=0;i<wingTimes.length;i++){
    const [x,y]=wingSites[i],local=f-w*466-wingTimes[i];
    if(local< -45||local>218)continue;
    const bossKey=16001+w*6500+i*1000;
    const count=i===2?4:1;
    for(let k=0;k<count;k++){
      const t=local-(count===1?0:k*5-10);
      if(t<=0)break;
      for(let j=0;j<32;j++){
        const a=(j*11.25-2.3+5.625*k+i*3.4)*deg;
        const u=2.5*Math.cos(a),v=2.5*Math.sin(a);
        dot(ink,15,bossKey+k*32+j,x+u*t,y+v*t,u,v,clip(t/5));
      }
    }
    // A short, curled front of incandescent pellets follows the wing.
    for(let k=0;k<24;k++){
      const t=local-19-k*.53;
      if(t<0||t>=59)continue;
      const a=k*.155;
      const tx=x-2.15*t+24*Math.cos(a),ty=y+3.0*t+28*Math.sin(a);
      dot(ink,115,bossKey+240+k,tx,ty,-2.15,3,clip(t/7)*clip((59-t)/10));
    }
  }
}

function seals(f:number,ink:Ink){
  // Each arm grows outwards. When the next colour takes its place,
  // the tail of the old arm bends away from the fixed corner.
  const corners=[[0,0],[0,-40.5],[81,-40.5],[81,81],[-81,81]];
  for(let wave=0;wave*46<f+12;wave++)for(let j=0;j<4;j++){
    const t=f+11-46*wave;
    if(t>193)continue;
    const a=j*tau/4;
    let step=0;
    for(let k=0;k<4;k++){
      const [x,y]=corners[k],[bx,by]=corners[k+1];
      const size=[5,10,15,20][k];
      for(let l=0;l<size;l++,step++){
        const age=t-step*1.53;
        if(age<=0||age>=73)continue;
        const alpha=clip(age/6)*clip((73-age)/11);
        const shift=turn(age-49,6);
        const dx=x+(bx-x)*l/size,dy=y+(by-y)*l/size;
        const q=a+(wave%2?1:-1)*.012*shift;
        const px=dx*Math.cos(q)-dy*Math.sin(q),py=dx*Math.sin(q)+dy*Math.cos(q);
        const key=1001+wave*260+j*60+step;
        dot(ink,wave%2?55:50,key,cx+px,96.25+py,0,0,alpha);
      }
    }
  }
  for(let wave=0;wave*30+70.5<f;wave++){
    const r=(f-70.5-wave*30)*1.6;
    if(r>190)continue;
    for(let j=6;j<=82;j++){
      const a=tau*(j/88+.25),u=Math.cos(a),v=Math.sin(a);
      dot(ink,14,16001+wave*90+j,cx+u*r,96.25+v*r,u*1.6,v*1.6,clip(r/14));
    }
  }
}

function honesty(data:Uint16Array,f:number,ink:Ink){
  // Short oscillations of the white rays are phase-locked. Keep the
  // time-averaged node and its first harmonic, including behind the fan.
  for(let i=0;i<data.length;i+=8){
    const age=f-data[i];
    if(age<=0)continue;
    const a=age*tau/12,u=Math.cos(a),v=Math.sin(a);
    const x=data[i+1]/128+(u*(data[i+3]-32768)+v*(data[i+4]-32768))/4096;
    const y=data[i+2]/128+(u*(data[i+5]-32768)+v*(data[i+6]-32768))/4096;
    const h=data[i+7]/10000;
    dot(ink,10,i/8+1,x,y,Math.cos(h),Math.sin(h),clip(age/3));
  }
  for(let k=0;k*5+31<f;k++){
    const t=f-31-k*5;
    if(t>107)continue;
    for(let j=0;j<15;j++){
      const a=(48+6*j+2.25*Math.sin(k*.64))*deg,u=Math.cos(a),v=Math.sin(a);
      dot(ink,105,2001+k*16+j,cx+u*t*2.2,cy+v*t*2.2,u*2.2,v*2.2,clip(t/4));
    }
  }
  for(let k=0;k<6;k++){
    const t=f-75-139*k;
    if(t<=0||t>66)continue;
    const a=k%2?1.90-.0152*t:1.31+.015*t;
    const alpha=.22*clip(t/7)*clip((66-t)/8)+.78*clip((t-14)/7)*clip((62-t)/8);
    ink(145,cx,cy,259*Math.cos(a),259*Math.sin(a),alpha,8001+k);
  }
}

function voidLights(f:number,ink:Ink){
  for(let k=0;k<15;k++){
    const t=f-k*61;
    if(t<0||t>126)continue;
    const a=k*Math.PI/3,r=31+46*Math.sin(t*.024);
    for(let j=0;j<3;j++){
      const h=a+j*tau/3+t*.018;
      dot(ink,115,19501+4*k+j,cx+Math.cos(h)*r,81+Math.sin(h)*r,0,0,clip(t/12)*clip((126-t)/13));
    }
  }
}

function tail(f:number,ink:Ink){
  // A bright pair travels down from the shoulders and rises again.
  for(let k=0;k*20<f+10;k++){
    const t=f+10-20*k;
    if(t>=94)continue;
    for(let j=0;j<2;j++){
      const a=t*.038;
      const x=cx+(j?1:-1)*(36+58*Math.sin(a)),y=64+85*Math.sin(.8*a);
      dot(ink,115,17501+2*k+j,x,y,0,0,clip(t/7)*clip((94-t)/10));
    }
  }
}

const landings=[[22,104,89],[142,108,203],[202,168,110],[294,81,39],[395,28,166],[493,115,135]];
function volcano(f:number,ink:Ink){
  for(let w=0;w<2;w++)for(const [i,[start,x,y]] of landings.entries()){
    const t=f-w*536-start,origin=mountain[i];
    if(t< -49 || t>204)continue;
    const key=18001+w*5100+i*800;
    const dx=x-origin[0],dy=y-origin[1],h=Math.atan2(dy,dx);
    for(let k=0;k<19;k++){
      const time=t+47-1.47*k;
      if(time<=0)break;
      const progress=(time-turn(time-40,5))/40;
      for(let s=0;s<3;s++){
        const off=(s-1)*progress*11;
        const alpha=clip(time/6)*clip((44-time)/7);
        dot(ink,15,key+3*k+s,origin[0]+dx*progress+off*Math.sin(h),origin[1]+dy*progress-off*Math.cos(h),dx,dy,alpha);
      }
    }
    if(t<0)continue;
    for(let j=0;j<10;j++){
      const a=tau*j/10,u=Math.cos(a),v=Math.sin(a);
      const radius=4.32*t-.043*t*t;
      if(t<27)dot(ink,135,key+60+j,x+radius*u,y+radius*v,u,v,clip(t/5)*clip((27-t)/8));
      for(let k=0;k<7;k++){
        const age=t-15;
        if(age<=0)continue;
        const theta=a+tau*k/7;
        const dx=1.12*Math.cos(theta)+u*.61,dy=1.12*Math.sin(theta)+v*.61;
        const fade=clip(age/6)*clip((30-age)/9);
        dot(ink,5,key+90+7*j+k,x+55*u+age*dx,y+55*v+age*dy,dx,dy,fade);
      }
    }
    dot(ink,110,key+70,x,y,0,0,clip(t/5)*clip((33-t)/9));
  }
}

function dolls(f:number,data:Uint16Array,ink:Ink){
  braids(data,f,630,ink,10501);
  for(let k=0;k<9;k++){
    const t=f-483.86-k*20;
    if(t<=0||t>118)continue;
    for(let j=0;j<32;j++){
      const a=(j*11.25-2.9+k*4.91)*deg,u=2*Math.cos(a),v=2*Math.sin(a);
      dot(ink,14,k*40+j+1,cx+u*t,cy+v*t,u,v,clip(t/4));
    }
  }
  // The line pivots between the two moving endpoints. Interpolate
  // endpoints independently so passing across the vertical cannot flip it.
  const arcs=[
    [[42,48,18,165,220],[76,9,2,143,209],[102,19,-6,154,207],[135,158,-7,70,220],
      [173,176,83,22,182],[220,190,137,-5,94],[258,144,228,16,23]],
    [[46,137,-3,63,215],[84,165,1,76,212],[122,187,85,15,160],[152,164,16,12,209],
      [195,9,127,192,66],[231,181,142,9,96],[267,183,189,10,18]]
  ];
  for(let repeat=0;repeat<2;repeat++)for(let k=0;k<2;k++){
    const t=f-repeat*630,frames=arcs[k];
    for(let i=1;i<frames.length;i++){
      const a=frames[i-1],b=frames[i];
      if(t<a[0]||t>=b[0])continue;
      const alpha=clip((t-frames[0][0])/15)*clip((frames.at(-1)![0]-t)/15);
      const q=(t-a[0])/(b[0]-a[0]);
      const v=(j:number)=>a[j]+(b[j]-a[j])*q;
      ink(k?147:145,v(1),v(2),v(3)-v(1),v(4)-v(2),alpha,28001+repeat*4+k);
    }
  }
}

export function shooting(f:number,ink:Ink,full=false){
  // The first 160 grains are 2.25 degrees apart. On each of the ten
  // spokes the travel is zero at both ends and largest halfway along.
  const wave=(key:number,id:number,x:number,y:number,r:number,count:number,
    onset:number,fold:number,release:number,angle:number,teeth:number)=>{
    const t=f-onset,age=f-fold;
    if(t<=0 || f>release+65)return;
    const entry=r/2.5;
    const grow=2.5*(t-turn(t-entry,3));
    const d=age-2*turn(age-64,12);
    const amp=.0305*Math.max(0,d)**2;
    const fade=clip(t/5);
    for(let j=0;j<count;j++){
      const a=angle+tau*j/count;
      const h=2*Math.abs((j*teeth/count+.5)%1-.5);
      const excess=turn(f-release+5,5);
      const radius=grow+amp*h+.108*excess*excess;
      if(radius>215)continue;
      const u=Math.cos(a),v=Math.sin(a);
      dot(ink,id,key+j,x+radius*u,y+radius*v,u,v,fade);
    }
  };
  wave(1,10,cx,96.25,79,160,-43,24,149,0,10);
  wave(201,10,cx,96.25,79,160,177,248,404,.187,10);
  wave(401,14,cx,96.25,45,144,218,278,405,.5,9);
  for(let i=0;i<3;i++){
    const [x,y]=[[66.4,126.25],[126.4,126.25],[96.4,66.25]][i];
    wave(601+i*200,[14,18,10][i],x,y,63,128,429+15*i,497+15*i,672+i*15,i*.26,8);
  }
  if(!full)return wave(1201,10,cx,96.25,79,160,709,758,907,.3,10);
  // The next five pairs climb from the bottom corners to the shoulders.
  // Each fold begins while the previous pair is still expanding.
  const pairs=[[24,212],[16,166],[14,121],[23,77],[48,49]];
  for(const [i,[x,y]] of pairs.entries())for(let side=0;side<2;side++){
    const at=681+60*i+27*side;
    wave(1201+i*320+160*side,side?10:14,side?192-x:x,y,44,128,at,at+49,at+173,.23*i,8);
  }
  // The two concentric groups have opposite folds. Later, the grains
  // travel on rotating arms whose inner ends have a larger angular speed.
  for(let i=0;i<5;i++)wave(3001+i*200,i%2?14:10,cx,96,46+i*14,160,1132+i*7,1206+i*5,1272+i*3,.16*i,10);
  for(let i=0;i<6;i++)wave(4101+i*200,i%2?14:10,cx,96,31+i*13,160,1308+i*13,1425-i*3,1579+i*4,.3*i,10);
  const spiral=(key:number,id:number,onset:number,arms:number,steps:number,turns:number,rate:number)=>{
    const age=f-onset;
    if(age<=0||age>274)return;
    const rise=turn(age-32,7)-turn(age-94,7);
    for(let i=0;i<steps;i++){
      const q=i/(steps-1),life=age-14*q;
      if(life<=0)continue;
      const r=12+q*104+Math.max(0,life-155)**2*.039;
      const angle=q*turns+rate*rise*(1-q)+.009*age+(.013+.026*q)*Math.sin(i*1.63);
      const a=clip(life/9)*clip((233-life)/8);
      for(let j=0;j<arms;j++){
        const h=angle+tau*j/arms,u=Math.cos(h),v=Math.sin(h);
        dot(ink,id,key+j*steps+i,cx+r*u,96.25+r*v,u,v,a);
      }
    }
  };
  spiral(5501,12,1590,6,53,1.82,.082);
  for(let i=0;i<3;i++)wave(6201+i*200,12,cx,96,72+10*i,160,1728+9*i,1783,1900+i*10,.06*i,6);
  spiral(6901,10,1902,6,59,1.4,.059);
  for(let i=0;i<5;i++)wave(7601+i*200,15,cx,96,18+9*i,160,1998+6*i,2021+6*i,2153+3*i,.053*i,4);
  spiral(8701,15,2147,9,51,1.33,.063);
}

export function extraField(no:number,f:number,data:Uint16Array,ink:Ink){
  switch(no){
    case 192:case 194:
      history(no===194,f,ink);
      return braids(data,f,no===192?438:510,ink,22001);
    case 193:return streams(data,f,415,ink);
    case 195:streams(data,f,410,ink);return curse(f,ink);
    case 196:braids(data,f,466,ink);return wings(f,ink);
    case 197:return streams(data,f,405,ink);
    case 198:return seals(f,ink);
    case 199:return honesty(data,f,ink);
    case 200:braids(data,f,514,ink);return voidLights(f,ink);
    case 201:streams(data,f,427,ink);return tail(f,ink);
    case 202:streams(data,f,536,ink);return volcano(f,ink);
    case 203:return streams(data,f,684,ink);
    case 204:return dolls(f,data,ink);
    case 205:return shooting(f,ink);
  }
}
