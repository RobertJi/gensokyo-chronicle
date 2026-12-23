import {type Ink,clip,dot,ease,tau,rad,ray} from '../th12/field.ts';

export function sagumeAt(no:number,f:number,data:Uint16Array){
  if(no>=55)return egretAt(no,f);
  return {x:96,y:64};
}
export function sagume(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=46)return flock(no,f,ink,data);
  if(no<=50)return mines(no,f,ink,data);
  if(no<=54)return crown(no,f,ink);
  egret(no,f,ink);
}
// 札弹折向的那一刻瞄准的位置，由录像里各张札的方向交汇反推，[帧, x, y]。
const marks=[
  [[52,50,205],[76,62,215],[100,72,218],[112,84,205],[124,100,202],[136,124,208],[150,154,213]],
  [[52,157,212],[76,157,216],[100,150,217],[124,144,216],[148,132,200],[172,132,214]],
  [[40,190,130],[64,186,122],[100,181,126],[124,182,142],[148,186,162],[172,185,168]],
  [[0,48,214],[40,5,216],[104,7,218],[124,29,214],[148,50,208],[166,62,212],[186,98,214],[216,133,216],[222,144,214]],
];
export function flockTarget(no:number,f:number){
  const cycle=no===46?222:125,w=Math.max(0,Math.floor(f/cycle)),t=f-w*cycle,list=marks[no-43];
  const at=(t:number)=>{
    let i=0;while(i<list.length-2&&t>list[i+1][0])i++;
    const q=clip((t-list[i][0])/(list[i+1][0]-list[i][0]));
    return [list[i][1]+q*(list[i+1][1]-list[i][1]),list[i][2]+q*(list[i+1][2]-list[i][2])];
  };
  let [x,y]=at(t);
  if(no!==46&&w&&t<50){
    const [u,v]=at(t+cycle),q=ease(t/48);
    x=(192-u)*(1-q)+x*q;y=v*(1-q)+y*q;
  }
  return {x:w%2?192-x:x,y};
}
function flock(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no!==46)for(let i=0;i<=f/60;i++){
    for(let j=0;j<8;j++)ray(ink,115,1+8*i+j,96,64,tau*j/8,2,f-i*60-3.2);
  }
  for(let i=0;i<9;i++){
    // 「二重咒」红蓝成对出现，每 222 帧一对，下一对左右镜像、颜色对调。
    const flip=no===46&&(i>>1)%2===1,side=i%2===1,blue=side!==flip,reverse=side;
    const phase=no===46?(i>>1)*222+(side?64:0):i*125;
    const age=f-phase;
    if(age<0)break;
    if(age>350)continue;
    for(let k=no===43?4:0;k<=(no===43?8:12);k++){
      const x=16*(reverse?12-k:k),t=age-k*5;
      const key=200+500*i+20*k;
      const yy=3*(t-1.4);
      dot(ink,blue?60:67,key,flip?192-x:x,yy,0,3,clip((yy+8)/9));
      for(let j=-3;j<14;j++){
        const offset=((17*k+j+3)*3);
        const h=t-19-j*5;
        if(h<0)break;
        const y=data[offset]/100,turn=no===46?32:data[offset+1]/100;
        if(y<5||y>250)continue;
        const goal=no===46?flockTarget(no,(side?64:0)+k*5+19+j*5+turn):null;
        const a=goal?Math.atan2(goal.y-y+38.4,goal.x-x):data[offset+2]/100*rad;
        const u=4*Math.cos(a)*(reverse&&no!==46?-1:1),v=4*Math.sin(a);
        const q=h-turn;
        const l=q< -2?0:q>2?q:(q+2)**2/8;
        const lift=Math.min(h/34,1);
        const sy=y-38.4*lift*(2-lift);
        const tilt=ease((q+3)/6);
        dot(ink,blue?57:55,key+j+4,flip?192-x-u*l:x+u*l,sy+v*l,(flip?-1:1)*u*tilt,v*tilt-2*(1-tilt),clip(h/5));
      }
    }
  }
}

function mines(no:number,f:number,ink:Ink,data:Uint16Array){
  const dt=no===47?10:5;
  for(let j=0;j<=f/dt;j++){
    const key=j*10+1;
    const t=f-j*dt;
    const phi=-j*dt*tau/180;
    const x=96+(no%2===0?.4:0)+80*Math.sin(phi),y=150-80*Math.cos(phi);
    const i=2*(j%(data.length/2));
    const dir=data[i]*.01*rad,dx=Math.cos(dir),dy=Math.sin(dir);
    const age=t-20;
    const r=age< -2?0:age>2?age:(age+2)**2/8;
    const after=age-132;
    dot(ink,65,key,x+dx*r,y+dy*r,dx,dy,clip(t/5)*clip((3-after)/6));
    if(after<=0)continue;
    const X=x+132*dx,Y=y+132*dy;
    for(let d=0;d<3;d++){
      const a=data[i+1]*rad+tau*d/3;
      if(no>47)ray(ink,59,key+d+1,X,Y,a,.95,after);
      const spread=no>=49?.085:.012;
      const b=a+Math.PI/3;
      const alpha=clip(after/7)*clip((253-after)/20);
      dot(ink,19,key+4+d,X+spread*after*Math.cos(b),Y+spread*after*Math.sin(b),
        spread*Math.cos(b),spread*Math.sin(b),alpha);
    }
  }
}

// The fitted release clock changes rate. Keep the angular sequence
// running across the transition instead of restarting each ring.
function crown(no:number,f:number,ink:Ink){
  const i=no-51;
  const first=[75,111,76,90][i];
  const angle=[1.22,2.1,.27,.93][i];
  for(let k=first;k<1800;k++){
    const start=no===51?Math.min(3*k-126,2*k+7.75):
      no===52?Math.min(1.5*k-70,k+15.35,.5*k+160.8):
      no===53?Math.min(1.5*k-17,k+50.88,.5*k+168.8):
      k<148?.5*k+51:Math.min(k-24.02,.5*k+111.5);
    const h=f+95-start;
    if(h<0)break;
    if(h>92)continue;
    const a=(angle-137.508*k)*rad;
    const u=Math.cos(a),v=Math.sin(a);
    const key=10*k;
    const r=14+Math.max(0,h-2.7)**2/15;
    const breakable=v>.75&&Math.abs(39*u)<[19.8,19.8,22,22][i];
    const burst=h-22;
    dot(ink,63,key,96.3+u*r,71.5+v*r,u,v,clip(h/5)*(breakable?clip((2-burst)/4):1));
    if(!breakable||burst<0)continue;
    const fan=[1,1,2,2][i],da=[27,27.5,20,27.5][i];
    const d=.045*(h-15.25)**2-6.2;
    for(let j=-fan;j<=fan;j++){
      const b=a+j*da*rad,dx=Math.cos(b),dy=Math.sin(b);
      dot(ink,53,key+4+j,96.3+39*u+d*dx,71.5+39*v+d*dy,dx,dy,clip(burst/6));
    }
  }
}

// Each diagonal has different end points. The return trip reflects
// the launch geometry, including the two offsets from the centre.
const flights=[
  [[49.85,154.45],[24.67,157.5],[28.26,159.08],[25,159]],
  [[21.86,160.23],[41.71,158.68],[56.1,157.32],[32,159]],
  [[27.55,162.02],[48.03,159],[17.77,164],[47,160]],
  [[46,165.52],[17.6,163.11],[37.01,165],[25,161]],
];
function glide(t:number){
  t=clip(t);
  return t<.5?2*t*t:1-2*(1-t)**2;
}
function egretAt(no:number,f:number){
  const i=no-55;
  const period=[110,110,100,80][i];
  const duration=[80,80,75,62.5][i];
  const j=Math.floor(f/period),h=f-period*j;
  const [x,y]=flights[i][j%4],next=192-flights[i][(j+1)%4][0];
  const a=glide(h/duration),b=glide((h-duration)/(period-duration));
  const u=x+(y-x)*a+(next-y)*b;
  return {x:j%2?192-u:u,y:96-64*(a-b)};
}
function egret(no:number,f:number,ink:Ink){
  const period=[110,110,100,80][no-55];
  const dt=no===55?4:no===58?1.5:2;
  const count=no===55?20:40;
  const speed=no===55?.024:.036,scale=no===55?38:22;
  // 出手后指数加速，光束长约 330，伸满之后尾端才离开源头。
  const top=14,length=332,transition=Math.log(top/(speed*scale))/speed;
  for(let j=Math.max(0,Math.floor((f-222)/period));j<=f/period;j++){
    const sign=j%2?-1:1;
    for(let k=0;k<count;k++){
      const born=j*period+dt*k;
      const age=f-born;
      if(age<=0||age>145)continue;
      const p=egretAt(no,born);
      const angle=rad*(-180+480*k/count);
      const far=scale*Math.expm1(Math.min(age,transition)*speed)+top*Math.max(0,age-transition);
      const tail=Math.max(0,far-length);
      if(tail>316)continue;
      for(let m=0;m<4;m++){
        const normal=m<2?-10:10;
        const a=angle+(m===0?-40:m===3?40:0)*rad;
        const u=sign*Math.cos(a),v=Math.sin(a);
        const x=p.x-sign*normal*Math.sin(angle),y=p.y+normal*Math.cos(angle);
        // 源头的光团，光束离开时熄灭。
        const flash=clip(age/6)*clip(1-tail/70);
        if(flash)ink(152,x,y,0,0,flash,100001+200*j+4*k+m);
        ink(153,x+tail*u,y+tail*v,(far-tail)*u,(far-tail)*v,clip(age/5)*clip((316-tail)/50),1+200*j+4*k+m);
      }
    }
  }
}
