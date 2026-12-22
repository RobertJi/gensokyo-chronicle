import type { Ink } from './motion.ts';

// The source panels use 192 × 224 cells. All ages are continuous values
// in 30 Hz frames, including after the last measured frame.
const deg=Math.PI/180;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
type Light=(x:number,y:number,r:number,a:number)=>void;
function dot(ink:Ink,id:number,k:number,x:number,y:number,u:number,v:number,a:number){
  const pad=id>=130?16:7;
  if(a>0 && x>=-pad && y>=-pad && x<192+pad && y<224+pad)ink(id,x,y,u,v,a,k);
}
function ray(ink:Ink,id:number,k:number,x:number,y:number,angle:number,speed:number,t:number){
  if(t<=0)return;
  const u=speed*Math.cos(angle*deg),v=speed*Math.sin(angle*deg);
  dot(ink,id,k,x+t*u,y+t*v,u,v,clamp(t/3));
}

const pyramidAim=[
  [90,90,109.6,84.5],[81.7,95,104.2,86.7],
  [78.9,94.5,91.5,89.8],[86.1,99.6,95.6,91.6]
];
function pyramid(n:number,f:number,ink:Ink){
  const dt=[10,7,6,6][n],speed=[1.5,1.8,2,2.2][n];
  for(let j=Math.max(0,Math.floor((f-180)/dt));j*dt+10<f;j++){
    // Six directed edges per triangle. The perpendicular distance of
    // each line from (96,96) is constant even as the vertices rotate.
    const t=f-j*dt-[14.49,14.42,14.43,15.42][n];
    if(t<=0)continue;
    for(let h=0;h<=n;h++){
      const r=[16,24,32,36][h],d=t*speed-Math.sqrt(3)*r;
      const phase=[0,60,30,90][h]+(h%2?1:-1)*Math.max(0,j*dt-30)*9/7;
      for(let i=0;i<6;i++){
        const a=deg*(phase+i*60),p=i%2?r:-r,c=Math.cos(a),s=Math.sin(a);
        dot(ink,0,1+j*24+h*6+i,96+c*d-s*p,96+s*d+c*p,speed*c,speed*s,clamp(t/3));
      }
    }
  }
  for(let j=0;100*j+50<f;j++){
    const t=f-100*j-(n===3?51.4:50.4);
    if(t>95)continue;
    for(let i=0;i<3;i++)for(let l=0;l<3;l++)
      ray(ink,137,5001+j*9+i*3+l,96,96,pyramidAim[n][j%4]+120*i,2+.55*l,t);
  }
}

const hubs=[[48,64],[144,64],[96,112]];
// Integral of a linear change of velocity around the turn. This leaves
// both straight sections unchanged and avoids snapping the arrow sprite.
function turn(t:number){
  return t<=-2?0:t>=2?t:(t+2)**2/8;
}
function crisis(n:number,f:number,ink:Ink){
  const interval=n===3?5.5:6.5;
  const speed=[1,1,1.23,1.18][n],out=[1,1,1.2,1.7][n];
  const directions=n===0?[0]:n===1?[-30,30]:[-60,0,60];
  for(let k=Math.max(0,Math.floor((f-292)/interval));interval*k+9<f;k++){
    const now=f-interval*k;
    const t=now-[14.32,13.75,14.05,14.2][n];
    if(t<=0)continue;
    const bend=n<2?-2:now-(n===2?43.6:46.25);
    const q=turn(bend),p=clamp((bend+2)/4);
    for(let l=0;l<(n?3:2);l++){
      const [cx,cy]=hubs[l];
      for(let j=0;j<(l===2?4:3);j++){
        const sign=l===2?(j%2?-1:1):l?-1:1;
        const a=(l===2?90*j:30+120*j)+sign*Math.max(0,k*interval-30)*9/7;
        const x=cx-16*Math.cos(a*deg),y=cy-16*Math.sin(a*deg);
        for(let i=0;i<directions.length;i++){
          const angle=deg*(a+directions[i]),b=angle-sign*25.5*deg;
          const u=speed*Math.cos(angle),v=speed*Math.sin(angle);
          const du=out*Math.cos(b)-u,dv=out*Math.sin(b)-v;
          dot(ink,[11,10,10,45][n],1+k*36+l*12+j*3+i,x+t*u+du*q,y+t*v+dv*q,u+du*p,v+dv*p,clamp(t/4));
        }
      }
    }
  }
  const aim=[[90,90,90,86],[90,91,82,94],[88,88,94,90],[90,89,90,94]][n];
  for(let k=0;k*90+90<f;k++)ray(ink,61,6001+k,96,64,aim[k%4],.8,f-90*(k+1));
}

// P14–15: the concentric rings continue to move while the beams cross.
// Each list is [speed, phase in degrees, launch frame].
const waves=[
  [[1.3,0,90.1],[1.6,0,89.85]],
  [[1.4,3.75,90.5],[1.8,0,90.3]],
  [[1.8,-3.21,91.92],[2.4,-1.6,91.64]],
  [[2.2,-3.21,90.78],[2.8,-1.6,90.56]],
  [[1.445,2.7,37.71],[1.685,2.7,37.44]],
  [[1.595,3.2,38.75],[1.985,1.95,38.59]],
  [[1.862,2.5,37.81],[2.528,-.2,37.83],[3.187,-2.9,37.8]]
];
const turns=[
  [0,2.15],[0,-1.5,.7,2.15,-3.1],[0,1.25,2.85,3.8,4.75,6.1],
  [0,1.1,2.1,3.2,4.75],[0,-1.95,-4.95,-6.85],[0,-1.9,-3.7,-5.95],[0,-1.4,-2.4,-3.5,-4.5,-5.8]
];
function historyRings(n:number,f:number,ink:Ink){
  const step=[150,30,20,20,15,20,15][n],count=[32,48,56,56,32,36,42][n];
  const repeat=[1,3,3,3,6,4,4][n];
  for(let k=Math.max(0,Math.floor((f-285)/step));k*step<f;k++){
    const group=n===1&&k>7?k-5:n===2&&k>6?2+Math.floor((k-7)/3):Math.floor(k/repeat);
    for(let l=0;l<waves[n].length;l++){
      const [speed,phase,start]=waves[n][l];
      const t=f-k*step-start;
      if(t<=0||speed*t>220)continue;
      const angle=phase+turns[n][group%turns[n].length];
      for(let i=0;i<count;i++)
        ray(ink,n<2?10:15,1+(k*3+l)*60+i,96,64,angle+360*i/count,speed,t);
    }
  }
}

function historyRays(n:number,f:number,ink?:Ink,light?:Light){
  const fixed=n>=4,step=fixed?16:[20,10,8,8][n],speed=n<2?1.4:n===2?2.2:2.55;
  const start=fixed?1:n<2?12:11;
  const first=fixed?0:Math.max(0,Math.floor((f-235)/step));
  for(let k=first;start+k*step<=f;k++){
    const t=f-start-k*step;
    // The first three warnings lie on the very same lines.
    if(fixed&&(k===1||k===2))continue;
    const end=fixed?(k===0?98:66):232;
    if(t>end)continue;
    const sweep=fixed?Math.max(0,k-2)*9:Math.max(0,step*k-30)*9/7;
    const a=fixed?clamp((t-35)/7)*clamp((end-t)/7):clamp(t/5);
    const power=fixed ? .19*clamp(t/5)*(1-clamp((t-33)/6))+a:a;
    const tip=fixed?280:t*speed;
    const tail=fixed?0:Math.max(0,tip-35);
    for(let h=0;h<3;h++){
      const [x,y]=hubs[h];
      for(let j=0;j<(h===2?4:3);j++){
        const sign=h===2?(j%2?-1:1):h?-1:1;
        if(h===2 && sweep%90===0 && j%2)continue;
        const angle=deg*((h===2?(j<2?0:180):30+120*j)+sign*sweep);
        const u=Math.cos(angle),v=Math.sin(angle);
        const sx=x-16*u,sy=y-16*v;
        const hold=fixed && k===0?step*3:step;
        if(light && t<hold+5)light(sx,sy,9,clamp(t/4)*clamp((hold+5-t)/5));
        if(!ink||power<=0)continue;
        ink(n<2||fixed?140:145,sx+u*tail,sy+v*tail,u*(tip-tail),v*(tip-tail),power,16001+k*12+h*4+j);
      }
    }
  }
}

// Launch positions and speeds for independent clouds in P11 and P13.
// Coordinates are fixed point so an arbitrarily timed seek has the same
// position and direction as uninterrupted playback.
const clouds=[54,134,234,343,416,514],fastClouds=[44,114,204,289,361,434];
function ballistic(no:number,f:number,data:Uint16Array,ink:Ink,glints?:Uint8Array){
  const cloud=no<=39;
  const loop=cloud?(no===39?480:570):360;
  for(let k=0;k*loop<=f;k++){
    const local=f-loop*k;
    for(let i=0;i<data.length;i+=6){
      const age=local-data[i]/8;
      if(age<0)break;
      if(glints?.[i/6])continue;
      const u=(data[i+4]-32768)/8192,v=(data[i+5]-32768)/8192;
      const x=data[i+2]/128-128+u*age,y=data[i+3]/128-128+v*age;
      if(x< -8||x>200||y< -8||y>232)continue;
      const key=1+k*3000+i/6,id=data[i+1];
      if(cloud){
        // A folded white core opens into a coloured bead. Both layers
        // travel on the same line, including behind the next wave.
        const peaks=no===39?fastClouds:clouds;
        // A late blue flight can first emerge after the red fan has
        // started. Its colour still belongs to the preceding left cloud.
        const side=id===0?1:0;
        const wave=side+2*Math.max(0,Math.min(2,Math.round((data[i]/8-peaks[side])/(loop/3))));
        ink(id,x,y,u,v,clamp(age/4),key,clamp(Math.min(age-8,local-peaks[wave]+2)/7),68);
      }else dot(ink,id,key,x,y,u,v,clamp(age/4));
    }
  }
}
const swords=[[95.7,64,3.7],[124.4,42.2,-4.54],[88.7,37.2,.75],[119.5,55.9,-3.72]];
const jewels=[
  [[96,64,90],[123,42,82],[112,24,90]],
  [[96,64,90],[131,57,89],[114,45,92]]
];
// 玉和镜的大玉轨迹同时用于绘制和识别亮边，避免两处的发射时刻或角度不一致。
const jewelFans=jewels.map((waves,n)=>waves.flatMap(([x,y,a],j)=>{
  const count=n===0?3:7;
  return Array.from({length:count},(_,i)=>{
    const angle=deg*(a+(i-(count-1)/2)*(n===0?22.5:15));
    return {x,y,start:94+85*j,u:1.2*Math.cos(angle),v:1.2*Math.sin(angle),key:j*8+i};
  });
}));

// 录像中同一颗大玉的亮边会产生多个随行的亮点。只在解包时判定一次，
// 按整条轨迹剔除。独立发射、途中穿过大玉的米弹仍然连续运动。
export function jewelGlints(no:number,data:Uint16Array){
  if(no!==45 && no!==46)return;
  const fan=jewelFans[no-45],glints=new Uint8Array(data.length/6);
  for(let i=0;i<data.length;i+=6){
    const frame=data[i]/8,x=data[i+2]/128-128,y=data[i+3]/128-128;
    const u=(data[i+4]-32768)/8192,v=(data[i+5]-32768)/8192;
    for(const orb of fan){
      const age=frame-orb.start;
      if(age<0 || age>250)continue;
      const dx=x-orb.x-age*orb.u,dy=y-orb.y-age*orb.v;
      const du=15*(u-orb.u),dv=15*(v-orb.v);
      // 192×224 网格上亮边半径约 18 格，留出 4 格拟合误差。
      // 半秒内相对位移不超过 6 格，且仍贴着同一颗大玉。
      if(dx*dx+dy*dy<=22**2 && du*du+dv*dv<=6**2 && (dx+du)**2+(dy+dv)**2<=22**2){
        glints[i/6]=1;
        break;
      }
    }
  }
  return glints;
}

function treasures(no:number,f:number,ink:Ink){
  for(let k=0;360*k<=f;k++){
    const now=f-360*k,key=12001+k*256;
    if(no===44||no===47){
      for(let j=0;j<(no===44?4:1);j++){
        const [x,y,phase]=swords[j];
        const t=now-(no===44?7+90*j:3.5);
        if(t<0||t>245)continue;
        for(let i=0;i<32;i++){
          if(no===44)ray(ink,0,key+32*j+i,x,y,phase+360*i/32,1,t);
          else{
            const angle=360*i/32-.95;
            ray(ink,60,key+i,x,y,angle,1.5,t);
            ray(ink,60,key+32+i,x,y,angle,2,t);
          }
        }
      }
    }else{
      for(const {x,y,start,u,v,key:index} of jewelFans[no-45]){
        const t=now-start;
        if(t<=0||t>250)continue;
        dot(ink,no===45?135:132,key+index,x+t*u,y+t*v,u,v,clamp(t/3));
      }
    }
  }
}

const homes:Record<number,number[][]>={
  37:[[96,80],[63,42],[97,33],[135,36],[105,53],[63,42],[96,80]],
  38:[[96,80],[63,45],[101,40],[134,56],[97,37],[63,45],[96,80]],
  39:[[96,80],[60,48],[96,35],[133,32],[97,27],[60,48],[96,80]],
  44:[...swords,[84,51]],45:[[96,64],[123,42],[123,42],[97,24],[97,24]],
  46:[[96,64],[131,57],[131,57],[96,54],[96,54]],
  47:[[96,64],[127,45],[95,34],[122,53],[86,48]]
};
export function keinePosition(no:number,t:number){
  if(no<=36)return {x:96,y:96};
  const h=homes[no];
  if(!h)return {x:96,y:64};
  const cloud=no<40,step=cloud?(no===39?80:95):90;
  const f=t*30%(step*(h.length-1)),k=Math.floor(f/step);
  const start=cloud?12:no===45||no===46?80:40;
  const local=f%step;
  const ix=local<start?k-1:k;
  const [x,y]=h[ix<0?0:ix],end=h[ix+1];
  const a=clamp((local-start+(local<start?step:0))/28),s=a*a*(3-2*a);
  // Close the movement between the last caster position and the first.
  const tail=cloud?0:clamp((f-4*step+20)/20);
  return {x:(x+s*(end[0]-x))*(1-tail)+h[0][0]*tail,y:(y+s*(end[1]-y))*(1-tail)+h[0][1]*tail};
}

export function keineField(no:number,t:number,data:Uint16Array,ink:Ink,glints?:Uint8Array){
  const f=t*30;
  if(no<=36)pyramid(no-33,f,ink);
  else if(no<=39)ballistic(no,f,data,ink);
  else if(no<=43)crisis(no-40,f,ink);
  else if(no<=47){
    ballistic(no,f,data,ink,glints);
    treasures(no,f,ink);
  }else{
    historyRings(no-48,f,ink);
    historyRays(no-48,f,ink);
  }
}

export function keineLights(no:number,t:number,light:Light){
  const f=t*30;
  if(no>=48)return historyRays(no-48,f,undefined,light);
  if(no<=36){
    const n=no-33,phase=Math.max(0,f-44)*9/7;
    for(let h=0;h<=n;h++)for(let i=0;i<3;i++){
      const a=deg*([90,30,120,60][h]+120*i+(h%2?1:-1)*phase);
      const r=[32,48,64,72][h];
      light(96+r*Math.cos(a),96+r*Math.sin(a),10,.92);
    }
  }else if(no<=39){
    const peaks=no===39?fastClouds:clouds;
    const local=f%(no===39?480:570);
    for(let k=0;k<6;k++){
      const [x,y]=homes[no][k];
      const sign=k%2?-1:1;
      const age=local-peaks[k]+(no===39?43:52);
      const span=no===39?30:40;
      if(age<=0||age>span+6)continue;
      const r=age*(sign===1?184-x:x-8)/span;
      for(let j=-4;j<=4;j++){
        const a=deg*((k===0?14:30)+j*(no===39?7:5));
        for(let l=0;l<3;l++){
          const d=Math.max(0,r-l*3);
          light(x+sign*d*Math.cos(a),y+d*Math.sin(a),7-l,clamp(age/8)*clamp((span+6-age)/8)*(1-l*.26));
        }
      }
    }
  }else if(no<=43){
    for(let l=0;l<(no===40?2:3);l++){
      const [x,y]=hubs[l];
      for(let j=0;j<(l===2?4:3);j++){
        const sign=l===2?(j%2?-1:1):l?-1:1;
        const angle=deg*((l===2?90*j:30+120*j)+sign*Math.max(0,f-44)*9/7);
        light(x-16*Math.cos(angle),y-16*Math.sin(angle),8,.91);
      }
    }
  }else if(no===44||no===47){
    // Each stationary ring grows at its own cast point. Keep it there
    // when the caster has already left for the next one.
    for(let k=Math.max(0,Math.floor((f-125)/90));90*k+16<f;k++){
      const [x,y]=homes[no][k%4];
      const age=f-16-90*k;
      if(age<0||age>109)continue;
      for(let j=0;j<31;j++){
        const t=age-j*.58;
        if(t<=0)continue;
        const a=deg*(180+11.6*j+6*t)*(k%2?-1:1);
        const r=20*clamp(t/12);
        light(x+r*Math.cos(a),y+r*Math.sin(a),7,clamp(t/5)*clamp((109-age)/18)*(1-.38*clamp((age-40)/25)));
      }
    }
  }else if(no===45||no===46){
    for(let k=0;k<3;k++){
      const [x,y]=jewels[no-45][k],age=f%360-25-85*k;
      if(age<0||age>98)continue;
      for(let j=0;j<9;j++){
        const a=age-2*j;
        if(a<=0)continue;
        const theta=deg*(k%2?180+(-.93*a+12*j):.93*a+12*j);
        const r=.04*a*a;
        light(x+r*Math.cos(theta),y+r*Math.sin(theta),9,clamp(a/5));
      }
    }
  }
}
