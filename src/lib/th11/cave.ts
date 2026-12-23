import {type Ink,clip,dot,random,rad,tau,ease} from '../th12/field.ts';

const drops=[
 [96,64,23,1,39,68,103,155,172,190,168,120,98,67,18,1,28,60,82,105,140,183,190,167,123,88,47,6,36],
 [96,48,24,42,84,123,174,190,156,126,98,57,13,34,75,106,145,188,152,100,56,1,32,82,128,166,188,148,101],
];
export function caveAt(no:number,f:number){
  if(no>2)return {x:96,y:no<=6?72:96};
  const x=drops[no-1],j=Math.floor(f/30);
  return {x:x[j]+(x[j+1]-x[j])*ease(f/30-j),y:40};
}
function ramp(t:number,d:number){
  const a=Math.max(0,t);
  return a<d?.5*a*a/d:a-.5*d;
}
function well(no:number,f:number,ink:Ink){
  const w=no-1;
  for(let j=0;j<=f/30;j++){
    const t=f-30*j-1;
    if(t<=0||t>=64)continue;
    for(let k=-w;k<=w;k++){
      const a=k*20*rad,u=Math.sin(a),v=Math.cos(a),d=6*ramp(t,22);
      ink(200,drops[w][j]+u*d,40+v*d,u,v,clip(t/7)*clip((64-t)/4),1+3*j+k+w);
    }
  }
  // 桶走到哪里，水泡就在四周冒出来，停两秒后一颗颗加速落下。
  for(let i=Math.max(0,Math.floor((f-190)/2.4));i<=(f-6)/2.4;i++){
    const born=6+2.4*i,t=f-born;
    if(t<0)continue;
    const p=caveAt(no,born),a=random(i*3+no)*tau,r=6+25*Math.sqrt(random(i*3+1));
    const h=Math.max(0,t-116-6*random(i*3+2)),fall=h<34?.095*h*h:109.8+6.46*(h-34);
    dot(ink,61,1000+i,clip((p.x+r*Math.cos(a))/192)*192,Math.max(5,p.y+4+r*Math.sin(a))+fall,0,Math.min(128,2*h)*.095,clip(t/6));
  }
}

// 蛛网。每根丝由等距的弹连成，丝向外铺开后停住，再整根斜着往回收，从中心旁边擦过。
// 收势用尽时各弹偏转一个角度，匀速飞散。每根丝的弯折和偏转完全相同，所以始终保持旋转对称。
const webs=[[100,56],[97,62],[99,67.5],[102,68],[95,67],[100,68],[96,68],[101,67]];
function web(no:number,f:number,ink:Ink){
  const arms=[6,8,12,16][no-3],speed=no===6?1.5:1,step=3.85;
  for(let w=0;w<=f/120;w++){
    const t=f-120*w;
    if(t<3||t>380)continue;
    const [cx,cy]=webs[w%8],turn=w%2?-1:1,axis=random(w*7+no)*tau/arms;
    const lift=t<47.5?0:t<52.5?.37*(t-47.5)**2:3.7*(t-50);
    const pull=t<73?lift:85.1+3.7*(Math.min(t,85)-73)*(1-(Math.min(t,85)-73)/24);
    const q=clip((t-73)/12),go=speed*(t<73?0:t<85?6*q*q:6+t-85);
    for(let j=0;j<43;j++){
      const r=step*(j+1),age=t-3-r/8.5;
      if(age<=0)break;
      const k=w*100+j,bend=(random(k*5+no)-.5)*.11*r;
      const a=-.15+.75*random(k*5+3)+(j>24?.5*random(k*5+4):0);
      const slope=.5*Math.sin(2.1*j+w);
      const v0=t<50?.04:3.7*(1-q)*clip((t-47.5)/5);
      // 沿丝方向与垂直方向的位移、速度，先算一根，再转到每根丝上。
      const x=r-pull-go*Math.cos(a),y=bend+turn*(.1*pull+go*Math.sin(a));
      const u=(t<50?v0:-v0)-speed*q*Math.cos(a),v=t<50?v0*slope:turn*(.1*v0+speed*q*Math.sin(a));
      for(let i=0;i<arms;i++){
        const b=axis+i*tau/arms,c=Math.cos(b),s=Math.sin(b);
        dot(ink,w%2?12:15,10000+w*1000+i*50+j,cx+x*c-y*s,cy+x*s+y*c,u*c-v*s,u*s+v*c,clip(age/6)*clip((380-t)/12));
      }
    }
  }
}

function fever(no:number,f:number,ink:Ink){
  for(let wave=0;wave<=f/190;wave++){
    const t=f-wave*190-4;
    if(t<0||t>359)continue;
    for(let j=0;j<(no<9?1:3);j++){
      const side=j!==0,flip=Boolean(wave%2)!==side;
      const x=side?48*(j===1?1:3):100,y=side?48:80;
      const count=side?(no===9?122:211):no===7?(flip?460:320):(flip?790:640);
      const outer=side?26:44,inner=side?5:4;
      for(let i=0;i<count;i++){
        const key=40000+wave*3000+900*j+i;
        const p=i/count,age=t-p*76;
        if(age<=0)break;
        const r=inner+(outer-inner)*p;
        const pitch=side?(no===9?8.2:5.58):no===7?(flip?5.73:11.25):(flip?2.835:5.76);
        const direction=(wave%4===0||wave%4===3?1:-1)*(side?-1:1);
        const a=direction*((side?1:no===7&&!flip?.02:1.91)-r*tau/pitch)+(j===2?Math.PI:0);
        const u=Math.cos(a),v=Math.sin(a);
        const b=t+4-(side?151:no===7?155.8:153.5)+r*(side?2.1:no===7?1.78:1.73);
        // 一部分一直往外飞。其余的飞出四十多个单位就停下，稍后掉头冲向涡心，再从另一侧穿出。
        const held=random(key*3)>(side?.5:.39);
        const speed=side?1.45:1.56;
        const wait=b-82-random(key)*11;
        const d=r+speed*(ramp(b,30)-(held?ramp(b-30,30):0))-(held?3*ramp(wait,5):0);
        const velocity=speed*(clip(b/30)-(held?clip((b-30)/30):0))-(held?3*clip(wait/5):0);
        dot(ink,flip?17:15,key,x+u*d,y+v*d,u*(.06+velocity),v*(.06+velocity),
          clip(age/5)*clip((359-t)/10));
      }
    }
  }
}
export function cave(no:number,f:number,ink:Ink){
  if(no<=2)return well(no,f,ink);
  if(no<=6)return web(no,f,ink);
  fever(no,f,ink);
}
