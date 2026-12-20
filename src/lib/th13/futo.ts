import {banquet,banquetAt} from './banquet.ts';
import {type Ink,clip,dot,ease,rad,spline,tau} from '../th12/field.ts';

const X=[96,93,86,75,57,35,13,-6,-20,-29,-33,-28,-8,20,61,104,146,181,205,220,225,219,201,160,120,78,38,8,-13,-29,-34];
const Y=[[62,63,62,61,57,54,50,47,44,43,42,41,40,38,34,29,24,20,18,16,16,16,16,16,16,16,16,16,16,16,16],
 [62,64,65,66,67,67,69,70,71,71,71,71,67,62,56,50,44,39,35,34,34,35,36,37,39,41,42,43,44,45,46],
 [62,64,65,67,70,73,76,77,78,79,79,78,73,66,56,44,32,24,18,16,16,16,16,16,16,16,16,16,16,16,16],
 [61,63,61,57,51,42,34,26,20,16,14,14,15,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16]];
const bearings=[[2.33,-9.57,-7.11,-.82],[7.42,-5.7,9.91,-3.81],[.29,4.17,-3.89,9.65],[.43,5.89,-9.03,-6.14]];
const sx=[[26,42,59],[168,181.6,192.6],[166,150,133],[23.8,10.5,-1.6]];
const sy=[
  [[38,36,34],[22,20,18],[16,16,16],[16,16,16]],
  [[62,59,56],[41,39,37],[37,38,40],[43,44,44]],
  [[65,61,57],[28,25,22],[16,16,16],[16,16,16]]
];
const rate=(n:number)=>n===64?1.195/1.2:n===65?.995:1;
const tick=(f:number)=>f<360?f:120+(f-360)%240;
export function futoAt(n:number,f:number,data:Uint16Array){
  if(n<=66){
    const t=tick(f*rate(n));
    const y=spline(Y[n-63],t/12);
    return {x:spline(X,t/12),y:y+(Y[n-63][30]-Y[n-63][10])*clip((155-t)/35)*Number(f*rate(n)>=360)};
  }
  if(n<=70){
    const t=f*plateRate(n);
    const rows=throws[n-67];
    const g=phase(n,t),a=rows[pick(g)],b=rows[pick(g+1)],h=ease((t-release(n,g)-40)/43);
    return {x:a[1]+(b[1]-a[1])*h,y:a[2]+(b[2]-a[2])*h};
  }
  if(n<=74){
    const t=f*burnRate(n),h=t%360;
    const offset=ease((h-62)/34)-2*ease((h-216)/37)+ease((h-330)/30);
    return {x:96+(n===71?-17:17)*offset,y:112+(n===71?9:-11)*Math.abs(offset)};
  }
  return banquetAt(n,f);
}

function rain(n:number,t:number,ink:Ink,data:Uint16Array){
  const d=n-63;
  for(let g=0;120+g*240<t||g===0;g++){
    const time=t-g*240;
    if(time>565)continue;
    for(let i=0;i<data.length;i+=7){
      const b=data[i]>>1,h=time-b;
      if(h<=0||h>=198||g&&b<120)continue;
      const u=data[i+3]/15000-2,v=data[i+4]/15000-2;
      const ax=data[i+5]/600000-.05,ay=data[i+6]/600000-.05;
      const j=Math.min(h,60),k=j*(h-j*.5);
      dot(ink,data[i]&1?12:16,1+i+g*10000,data[i+1]/128-128+u*h+ax*k,
        data[i+2]/128-128+v*h+ay*k,u+j*ax,v+j*ay,clip(h/4)*clip((198-h)/6));
    }
    for(let b=0;b<4;b++){
      for(let j=0;j<(d?3:2);j++){
        const h=time-[160,200,280,320][b]-j*5+[1.77,2.52,1.82,1.26][d];
        if(h<=0||h>145)continue;
        const x=sx[b][j],y=d===3?16:sy[d][b][j];
        for(let i=0;i<18;i++){
          const a=bearings[d][b]*rad+i*tau/18,u=Math.cos(a),v=Math.sin(a);
          const r=(d?3.2:2.2)*h;
          dot(ink,204,60000+g*256+b*60+j*20+i,x+u*r,y+v*r,u,v,clip(h/4));
        }
      }
    }
  }
}

export function futo(n:number,f:number,ink:Ink,data:Uint16Array){
  if(n<=66)return rain(n,f*rate(n),ink,data);
  if(n<=70)return plates(n,f*plateRate(n),ink,data);
  if(n<=74)return flames(n,f*burnRate(n),ink,data);
  return banquet(n,f,ink,data);
}

export function vessel(ctx:CanvasRenderingContext2D,n:number,f:number){
  const t=tick(f*rate(n)),q=t%120;
  ctx.save();
  ctx.scale((Math.floor(t/120)%2?1:-1)*Math.min(1,Math.min(q+1,120-q)/8+(t<8?1:0)),1);
  ctx.translate(0,36);ctx.rotate(.14);
  const body=new Path2D('M-77 -25 Q-16 5 56 -5 L83 -15 Q69 24 24 25 L-47 19 Q-70 10 -77 -25Z');
  const g=ctx.createLinearGradient(0,-22,0,25);
  g.addColorStop(0,'#837941');g.addColorStop(.62,'#302d19');g.addColorStop(1,'#655532');
  ctx.lineWidth=2.7;ctx.strokeStyle='#39242b';ctx.fillStyle=g;ctx.fill(body);ctx.stroke(body);
  ctx.strokeStyle='#f4cd82';ctx.lineWidth=2;
  ctx.stroke(new Path2D('M-73 -20 Q-16 7 56 -2 L79 -11 M-57 10 Q2 24 63 11 M-40 -8 L-31 15 M-13 -4 L-10 17 M24 0 L21 17 M52 -2 L45 13'));
  ctx.restore();
  if(n>66)return;
  ctx.save();ctx.translate(t>=120&&t<240?64:-64,64);
  const glow=ctx.createRadialGradient(0,0,1,0,0,24+2*Math.cos(t*.46));
  glow.addColorStop(0,'#fff');glow.addColorStop(.36,'#e0fdffda');glow.addColorStop(1,'#a6caff00');
  ctx.fillStyle=glow;ctx.fillRect(-28,-28,56,56);ctx.restore();
}

// Release tick, centre, initial bearing. A later pass changes both the
// tilt of the fan and the point it strikes on the boundary.
const throws=[
  [[5.25,96,47.8,151.55],[130.7,71.8,47.6,4.5],[256.2,94.3,66.4,122.45]],
  [[7.54,96,47.3,29.55],[136.58,120,39.4,151.1],[268.1,100.4,61.8,30.5]],
  [[6.22,95.9,47.4,42.45],[138.15,71.6,39.3,135.55],[271,86.4,64.5,26.8]],
  [[5.87,95.85,47.4,49.38],[142.1,120.2,48,128.25],[281.87,95.85,47.4,49.38]]
];
const pick=(g:number)=>g?2-(g%2):0;
const plateRate=(n:number)=>n===68?1.195/1.2:n===69?.995:1;
const cycle=(n:number)=>[251,263,266,276][n-67];
function release(n:number,g:number){
  return throws[n-67][pick(g)][0]+(g?Math.floor((g-1)/2)*cycle(n):0);
}
function phase(n:number,t:number){
  let g=0;
  while(t>=release(n,g+1))g++;
  return g;
}

function plates(n:number,t:number,ink:Ink,data:Uint16Array){
  const d=n-67;
  for(let g=Math.max(0,phase(n,t)-2);g<=phase(n,t+3);g++){
    const [,x,y,angle]=throws[d][pick(g)];
    const b=release(n,g),sign=g%2?-1:1;
    const count=[9,19,25,31][d]+Math.min(g,3);
    for(let j=0;j<count;j++){
      const h=t-b-.5*j;
      if(h< -3||h>262)continue;
      const v=1+.2*j,theta=rad*(angle+sign*j*[12,11.87,9.37,7.73][d]);
      const r=21.25+h*v-Math.min(.25,(7.89-v)/14)*Math.max(0,4-h)**2;
      const u=Math.cos(theta),w=Math.sin(theta),px=x+u*r,py=y+w*r;
      const a=clip((h+3)/4)*clip((Math.min(px,192-px,py)+11)/Math.max(4,3.6*v));
      dot(ink,60,g*100+j+1,px,py,u,w,a);
    }
  }
  const period=cycle(n);
  for(let g=0;g*period<t;g++)for(let i=0;i<data.length;i+=7){
    const b=data[i],h=t-b-g*period;
    if(g&&b<(n===70?0:period*.48)||n===70&&b>=period||h<=0||h>=442)continue;
    const l=Math.min(h,60),q=Math.max(0,h-60),k=Math.min(q,60);
    const a=l*(1-l/120),c=q-k*(1-k/120);
    const u=data[i+3]/8000-4,v=data[i+4]/8000-4,s=data[i+5]/15000-2,w=data[i+6]/15000-2;
    dot(ink,206,1000+g*8000+i,data[i+1]/128-128+a*u+c*s,data[i+2]/128-128+a*v+c*w,
      u*(1-l/60)+s*(.07+k/60),v*(1-l/60)+w*(.07+k/60),clip(h/4)*clip((442-h)/6));
  }
}

const burnRate=(n:number)=>n===72?1.195/1.2:n===73?.995:1;
function flames(n:number,t:number,ink:Ink,data:Uint16Array){
  for(let g=0;g*360<t;g++)for(let i=0;i<data.length;i+=4){
    const h=t-g*360-data[i]/128;
    if(h<=-4||h>343)continue;
    const m=Math.min(Math.max(h-30,0),60);
    const r=.1*h+m*(h-30-m*.5)/60;
    const a=(data[i+3]>>1)/5000,u=Math.cos(a),v=Math.sin(a);
    dot(ink,(data[i+3]&1)?211:210,1+g*5000+i,data[i+1]/256-10+u*r,data[i+2]/256-10+v*r,
        u,v,clip((h+4)/5)*clip((343-h)/6));
  }
}
