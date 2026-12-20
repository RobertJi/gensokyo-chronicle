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
function well(no:number,f:number,ink:Ink,data:Uint16Array){
  const w=no-1;
  for(let j=0;j<=f/30;j++){
    const t=f-30*j-1;
    if(t<=0||t>=64)continue;
    for(let k=-w;k<=w;k++){
      const a=k*20*rad,u=Math.sin(a),v=Math.cos(a),d=6*ramp(t,22);
      ink(200,drops[w][j]+u*d,40+v*d,u,v,clip(t/7)*clip((64-t)/4),1+3*j+k+w);
    }
  }
  for(let i=0;i<data.length;i+=4){
    for(let j=0;j<=f/480;j++){
      const t=f-j*480-data[i];
      if(t<0||t>169)continue;
      const h=Math.max(0,t-90),g=data[i+3]/1000;
      dot(ink,61,1000+j*1000+i,data[i+1]/4,data[i+2]/4+g*h*h,0,g*Math.min(128,2*h),clip(t/6));
    }
  }
}

// Velocity and position constraints at the end of the pull come from
// the free flight of the same knot. The cubic starts at rest on the web.
function web(no:number,f:number,ink:Ink,data:Uint16Array){
  const speed=no===6?1.5:1;
  let offset=0;
  for(let w=0;w<4;w++){
    const size=data[offset++],end=offset+5*size;
    for(let wave=w;wave<=f/120;wave+=4){
      const t=f-120*wave;
      if(t<3||t>416)continue;
      for(let i=offset;i<end;i+=5){
        const jitter=(random(i)-.5)*.072;
        const x=data[i]/64-256-(data[i+1]/64-256)*jitter,y=data[i+1]/64-256+x*jitter;
        const r=Math.hypot(x,y),age=t-4-r/9;
        if(age<=0)continue;
        const a=data[i+4]/10000-Math.PI,dx=speed*Math.cos(a),dy=speed*Math.sin(a);
        const ex=data[i+2]/64-256,ey=data[i+3]/64-256;
        const b=54+.014*r,h=90-b,z=clip((t-b)/h),s=ease(z);
        const k=6*z*(1-z)/h,g=z*z*(z-1)*h+Math.max(t-90,0),dg=3*z*z-2*z;
        const u=dx*dg+(ex-x)*k,v=dy*dg+(ey-y)*k;
        dot(ink,wave%2?12:15,10000+wave*1000+(i-offset)/5,
          100+x+(ex-x)*s+dx*g,56+y+(ey-y)*s+dy*g,
          u+.0006*x*(1-s),v+.0006*y*(1-s),clip(age/6)*clip((416-t)/12));
      }
    }
    offset=end;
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
        // The fixed front and the delayed needles share the lift. Only
        // the latter coast to a stop, forming a second, much larger coil.
        const held=random(key*3)>(side?.5:.39);
        const speed=side?1.45:1.56;
        const wait=b-82-random(key)*11;
        const d=r+speed*(ramp(b,30)-(held?ramp(b-30,30):0))+(held?3*ramp(wait,6):0);
        const velocity=speed*(clip(b/30)-(held?clip((b-30)/30):0))+(held?3*clip(wait/6):0);
        dot(ink,flip?17:15,key,x+u*d,y+v*d,u*(.06+velocity),v*(.06+velocity),
          clip(age/5)*clip((359-t)/10));
      }
    }
  }
}
export function cave(no:number,f:number,ink:Ink,data:Uint16Array){
  if(no<=2)return well(no,f,ink,data);
  if(no<=6)return web(no,f,ink,data);
  fever(no,f,ink);
}
