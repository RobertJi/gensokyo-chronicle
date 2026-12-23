import {type Ink,spline,clip,ease,dot,tau,rad,random} from '../th12/field.ts';

// 「怪力乱神」的锁链：几个看不见的发射点从勇仪身边同时走出去，一边走一边撒弹。
// 走法是匀速前进叠加匀速转圈，所以每隔六十格就绕出一个密实的结。
// 下面是沿前进方向量出的一条链（单位 0.1 格），后面的结按六十格一个重复。
// 奇数轮左右翻转，而且从结的位置起步。
const strands=[
  {head:[0,0,86,24,138,51,212,56,279,50,335,26,375,-22,400,-96,401,-151,358,-106,373,-45,400,-2,430,38,480,89,534,119,617,138,692,145,765,130,838,96,905,52],
   steps:[2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1],
   loop:[50,-71,94,-170,100,-256,48,-263,12,-189,25,-103,64,-40,118,-8,167,33,229,64,305,73,387,72,462,53,535,26,600,-21]},
  {head:[0,0,83,29,148,58,208,49,223,-19,278,-65,346,-93,462,-87,557,-41,607,24],
   steps:[3,3,3,2,2,1,1,1,1],
   loop:[37,79,64,183,55,269,2,268,-20,188,7,106,57,51,115,27,170,-4,237,-25,313,-21,393,-5,465,26,532,65,588,122]},
].map(({head,steps,loop},side)=>{
  const points=[...head],m=[...steps];
  for(let k=0;k<3;k++){
    const x=points[points.length-2],y=points[points.length-1];
    for(let i=0;i<loop.length;i+=2){points.push(x+loop[i],y+loop[i+1]);m.push(i<14?2:1)}
  }
  const beads:{x:number,y:number,a:number}[]=[];
  const xs=points.filter((_,i)=>i%2===0),ys=points.filter((_,i)=>i%2===1);
  for(let i=0;i<m.length;i++)for(let k=0;k<m[i];k++){
    const p=i+k/m[i],x=spline(xs,p)/10,y=spline(ys,p)/10;
    // 弹的朝向匀速旋转，每绕一个结刚好转一圈，方向和发射点转圈的方向相反。
    const n=beads.length,turn=tau/22;
    beads.push({x,y,a:side?-.79-turn*(n-17):-1.43+turn*(n<22?(n-22)*.82:n-22)});
  }
  return beads;
});
const homes=[
  [[104,52],[88,56],[94,73],[110,58]],[[104,52],[112,69],[122,53],[115,70]],
  [[104,52],[122,48],[139,49],[121,51]],[[104,52],[88,61],[100,73],[112,59]],
];
const oddTurn=[.48,.63,.42,.07];
const linkGap=.96;
function wave(no:number,j:number){
  const side=j%2,[x,y]=homes[no-27][j%4];
  return {x,y,side,arms:side&&no===27?4:[6,8,10,12][no-27],turn:side?oddTurn[no-27]:2.13};
}
// 每条链的头部此刻在哪里，用来画走在前面的光团。
export function chainHeads(no:number,f:number,visit:(x:number,y:number,k:number)=>void){
  const w=wave(no,Math.floor(f/168)),beads=strands[w.side],t=f%168-2,i=t/linkGap;
  if(i<0||i>=beads.length-1)return;
  const p=beads[Math.floor(i)],q=beads[Math.floor(i)+1],s=i%1;
  const x=p.x+(q.x-p.x)*s,y=p.y+(q.y-p.y)*s;
  for(let k=0;k<w.arms;k++){
    const a=w.turn+tau*k/w.arms,u=Math.cos(a),v=Math.sin(a);
    visit(w.x+x*u-y*v,w.y+x*v+y*u,clip(t/8));
  }
}
export function capitalAt(no:number,f:number,data:Uint16Array){
  if(no<=30){
    const i=Math.floor(f/168),s=ease((f%168-98)/62);
    const a=wave(no,i),b=wave(no,i+1);
    return {x:a.x+(b.x-a.x)*s-8,y:a.y+(b.y-a.y)*s+16};
  }
  if(no<=34){
    const t=Math.max(0,f-100),j=Math.floor(t/105);
    const m=(j%2?-1:1)*(1-2*ease((t%105-3)/31));
    return {x:96+32*(j===0?-.5+.5*m:m),y:112-48*ease((t-3)/31)};
  }
  return {x:96,y:no<=38?96:112};
}
function force(no:number,f:number,ink:Ink){
  for(let j=0;j*168<=f;j++){
    const t=f-j*168;
    if(t>420)continue;
    const w=wave(no,j),beads=strands[w.side];
    for(let k=0;k<w.arms;k++){
      const turn=w.turn+tau*k/w.arms,u=Math.cos(turn),v=Math.sin(turn);
      for(let i=0;i<beads.length;i++){
        // 先是紫色停在原地，一秒半以后变红，再从静止加速飞走。
        const born=2+linkGap*i,age=t-born-53;
        if(t<=born)break;
        const {x,y,a}=beads[i],r=.005*Math.max(age,0)**2;
        const px=w.x+x*u-y*v,py=w.y+x*v+y*u;
        if(px< -40||px>232||py< -40||py>264)continue;
        dot(ink,202,j%4*4000+k*300+i+1,px+r*Math.cos(a+turn),py+r*Math.sin(a+turn),a+turn,clip((age+9)/12),
          clip((t-born)/6)*clip((420-t)/8));
      }
    }
  }
}
function shackles(no:number,f:number,ink:Ink,data:Uint16Array){
  // These are unbroken rings. The reference holds fire throughout.
  const ring=(key:number,x:number,y:number,t:number)=>{
    if(t<=0||y>269||x< -45||x>237)return;
    ink(160,x,y,38.3*ease(t/13),0,clip(t/7),key);
  };
  for(let j=0;j<6;j++){
    const a=tau*j/6+Math.PI/2;
    ring(1+j,96+.7*f*Math.cos(a),112+.7*f*Math.sin(a),f);
  }
  ring(7,96,112+.7*(f-100),f-100);
  for(let j=0;j<7;j++)ring(10+j,j%2?128:64,64+.7*(f-210-105*j),f-210-105*j);
  const count=[4,16,32,40][no-31];
  for(let cycle=0;cycle<=f/525;cycle++){
    for(let i=0;i<data.length;i+=2){
      const t=f-525*cycle-data[i]/64;
      if(t<=0||t>341)continue;
      const x=Math.floor(i/(2*count))%2?128:64;
      const z=clip(t/35.5),r=128*z*(2-z),speed=(256/35.5)*(1-z);
      const h=Math.max(0,t-35.5),fall=h>5?h-2.5:h*h*.1;
      const phase=(data[i+1]/10000-Math.PI)/24;
      for(let j=0;j<24;j++){
        const a=tau*j/24+phase,u=Math.cos(a),v=Math.sin(a);
        // The falling grains leave a corridor directly below Yuugi.
        if(v>.866||v<-.58&&t>35.5)continue;
        dot(ink,28,100+cycle*6000+12*i+j,x+r*u,64+r*v+fall,u*speed,v*speed+clip(h/5),clip(t/4)*clip((341-t)/10));
      }
    }
  }
}
function storm(f:number,ink:Ink,data:Uint16Array){
  for(let cycle=0;cycle<=f/600;cycle++){
    for(let i=0;i<data.length;i+=4){
      const t=f-cycle*600-data[i]/64;
      if(t>108||t<=0)continue;
      const a=data[i+1]/10000,s=data[i+3]/100,u=Math.cos(a)*s,v=Math.sin(a)*s;
      dot(ink,137,1+cycle*1000+i/4,(u>0?-16:208)+u*t,data[i+2]/64+t*v,u,v,clip(t/4));
    }
  }
}

function steps(no:number,f:number,ink:Ink,data:Uint16Array){
  for(let wave=0;wave*240<=f;wave++){
    const t=f-wave*240,key=1+wave*3000,even=wave%2===1;
    if(t>488)continue;
    const shard=(j:number,a:number,r:number)=>{
      const outer=r>32;
      const born=outer?60:21,age=t-born;
      const drift=t-(outer?246:180)-random(key+j)*7;
      const speed=outer?1.07:1.2;
      const d=drift<=0?0:speed*(drift<12?drift*drift/24:drift-6);
      const phi=a+(random(key+j+1)-.5)*(no<41?.32:.48);
      const id=even?(outer?107:105):(outer?101:100);
      dot(ink,id,key+j,96+r*Math.cos(a)+d*Math.cos(phi),112+r*Math.sin(a)+d*Math.sin(phi),
        Math.cos(phi),Math.sin(phi),clip(age/9)*clip((488-t)/10));
    };
    if(no<=40){
      const count=no===39?8:16;
      for(let k=0;k<count;k++){
        for(let j=0;j<23;j++){
          const r=j<9?6+j*2.65:34+(j-9)*3;
          const phase=j<9?(even?5-.76*r:7+.56*r):(even?-14+.4*r:3-.22*r);
          shard(32*k+j,tau*k/count+phase*rad,r);
        }
      }
    }else{
      const i=even?1+data[0]*2:0;
      for(let j=0;j<data[i];j++){
        const x=data[i+1+j*2]/16-96,y=data[i+2+j*2]/16-112;
        shard(j,Math.atan2(y,x),Math.hypot(x,y));
      }
    }
    const offset=2+2*data[0]+2*data[1+2*data[0]];
    const age=t-121,q=Math.max(0,t-(even?211:179)),d=.014*q*q;
    if(age<=0)continue;
    if(!even){
      for(let j=offset;j<data.length;j+=2){
        const x=data[j]/16-96,y=data[j+1]/16-112,a=Math.atan2(y,x)+(random(j)-.5)*.3;
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,no===42?65:8,key+1100+j/2,96+x+d*u,112+y+d*v,u*.028*q,v*.028*q,clip(age/9));
      }
    }else{
      const high=no===42;
      for(let j=0;j<140;j++){
        const a=tau*j/70+.017*(j%3),r=99+random(j)*17+(j>=70?23:0)+d;
        if(!high&&Math.sin(a)>.94)continue;
        const u=Math.cos(a),v=Math.sin(a);
        dot(ink,high?135:130,key+1100+j,96+r*u,112+r*v,u*.028*q,v*.028*q,clip(age/9));
      }
    }
  }
}
export function capital(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=30)return force(no,f,ink);
  if(no<=34)return shackles(no,f,ink,data);
  if(no<=38)return storm(f,ink,data);
  steps(no,f,ink,data);
}
