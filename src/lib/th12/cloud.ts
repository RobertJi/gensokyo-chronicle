import {unzan} from './ichirin.ts';
import {tau} from './field.ts';

type Pen=CanvasRenderingContext2D;
function cloudLine(ctx:Pen,path:string,fill:string,edge='#d73675',width=2.4){
  const p=new Path2D(path);
  ctx.lineJoin='round';ctx.lineWidth=width;
  ctx.fillStyle=fill;ctx.fill(p);
  ctx.strokeStyle=edge;ctx.stroke(p);
}
function puff(ctx:Pen,x:number,y:number,r:number,c:string){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=c;ctx.fill();
}
const stamps=new Map<string,HTMLCanvasElement>();
function stamp(pen:Pen,name:string,paint:(ctx:Pen)=>void){
  let im=stamps.get(name);
  if(!im){
    im=document.createElement('canvas');im.width=im.height=560;
    const ctx=im.getContext('2d')!;
    ctx.translate(280,280);ctx.scale(2,2);
    paint(ctx);stamps.set(name,im);
  }
  pen.drawImage(im,-140,-140,280,280);
}
function glow(ctx:Pen){
  const g=ctx.createRadialGradient(0,0,25,0,0,117);
  g.addColorStop(0,'#fffcf9');g.addColorStop(.35,'#ff4f7aee');
  g.addColorStop(.7,'#ff3c643a');g.addColorStop(1,'#ff1a5700');
  ctx.fillStyle=g;ctx.fillRect(-121,-121,242,242);
}
function mist(ctx:Pen,x:number,y:number,r:number,center:string,rim:string){
  const g=ctx.createRadialGradient(x-r*.14,y-r*.16,1,x,y,r);
  g.addColorStop(0,center);g.addColorStop(.54,rim);g.addColorStop(1,rim+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function knuckles(c:Pen){
  glow(c);
  mist(c,0,2,110,'#fe4caa','#fc1593');
  for(let j=0;j<9;j++){
    puff(c,Math.sin(j*2.8)*29,-87+j*7,36,'#ff55766c');
    puff(c,Math.sin(j*3.3)*27,-72+j*5,29,'#ffecf7ab');
  }
  cloudLine(c,'M-68 16 Q-85 -21 -52 -50 L-28 -77 L-21 -68 Q12 -88 30 -63 Q62 -58 67 -33 L72 -4 L65 29 L23 49 L-40 37 Z','#ffe7fa');
  cloudLine(c,'M-64 0 Q-66 -27 -35 -52 L-20 -59 L8 -48 L17 -37 L-4 -17 L-29 -7 L-48 17 Z','#fff');
  for(let j=0;j<4;j++){
    c.save();c.translate(-47+j*31,[10,17,14,5][j]);c.rotate((1.5-j)*.14);
    cloudLine(c,'M-17 -7 L-11 -23 Q-1 -30 15 -21 L21 -5 L18 31 L7 45 L-12 42 L-20 29 Z','#fff9fe','#e20d7b',2.1);
    cloudLine(c,'M-18 16 L-6 32 L9 34 L18 28 L11 44 L-10 42 L-18 32 Z','#ff71b3','#ec2579',1);
    cloudLine(c,'M-13 -4 L-6 -16 L9 -17 L-4 -12 Z','#fd5d9d','#fb52a5',1);
    mist(c,2,-3,19,'#ffffff','#fff0f9');
    c.restore();
  }
  cloudLine(c,'M53 -32 L23 -48 L7 -46 L-23 -22 L-17 -5 Q-9 7 12 0 L26 -4 L37 14 L59 15 L70 2 L70 -18 Z','#fff','#f33083',3);
  cloudLine(c,'M-15 -9 Q0 -2 19 -18 L33 -14 L37 0 L23 -4 Q-6 14 -15 -9 Z','#ff68ae','#fa308c',1.2);
}
export function punch(ctx:Pen,x:number,y:number,u:number,v:number,a:number,flip:boolean){
  ctx.save();a*=ctx.globalAlpha;ctx.globalAlpha=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u)-Math.PI/2);
  if(flip)ctx.scale(-1,1);
  ctx.scale(1.08,1.12);
  for(let j=0;j<8;j++){
    const r=76-j*2;
    ctx.globalAlpha=a*(.88-.1*j);
    mist(ctx,6*Math.sin(j*5),-47-j*29,r,'#ff7578','#ff404b');
  }
  ctx.globalAlpha=a;
  const g=ctx.createLinearGradient(0,-275,0,0);
  g.addColorStop(0,'#ff294300');g.addColorStop(.66,'#ff677a57');g.addColorStop(1,'#fff8ed');
  ctx.fillStyle=g;ctx.fillRect(-68,-275,136,274);
  stamp(ctx,'hand',knuckles);ctx.restore();
}

// Modelled on the cloud spirit and folded brows of the site's Ichirin portrait.
function elder(ctx:Pen){
  glow(ctx);
  for(let j=0;j<23;j++){
    const a=tau*j/23;
    puff(ctx,72*Math.cos(a),90*Math.sin(a)-11,36,'#ff8a97ae');
    puff(ctx,70*Math.cos(a),88*Math.sin(a)-12,32,'#fff6f8');
  }
  mist(ctx,0,-4,138,'#ffffff','#ffcbc5');
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1);
    cloudLine(ctx,'M2 -34 Q17 -48 39 -84 Q56 -112 93 -107 Q81 -93 94 -74 Q107 -58 94 -39 Q88 -50 78 -46 Q73 -20 57 -20 L22 -10 L1 -13 Z','#ffe8e7','#e6637d');
    cloudLine(ctx,'M4 -22 Q21 -50 50 -52 Q69 -53 76 -76 Q76 -43 48 -34 L27 -16 Z','#fff','#ff9096');
    cloudLine(ctx,'M7 -4 Q25 -16 65 -32 L47 -11 Q22 5 7 -4 Z','#fe456b');
    puff(ctx,26,-8,7,'#fff');
    cloudLine(ctx,'M4 22 Q31 12 58 22 Q81 37 101 14 Q99 49 75 58 Q54 72 29 48 L3 37 Z','#fff','#f27886');
    cloudLine(ctx,'M2 47 Q34 44 60 83 L81 75 Q92 113 48 121 L8 125 L0 113 Z','#fff8f6','#ff8d92');
    mist(ctx,42,-48,35,'#ffffff','#ffe3e1');
    mist(ctx,34,77,47,'#ffdedf','#ffffff');
    mist(ctx,65,38,25,'#ffffff','#ffefec');
    ctx.restore();
  }
  cloudLine(ctx,'M-8 -9 L-18 13 Q-28 24 -9 27 L8 27 Q26 24 12 8 L6 -11','#ffdbd5','#e86473');
  cloudLine(ctx,'M-40 59 Q-20 26 4 37 Q25 34 40 59 Q4 43 -40 59 Z','#c74f59','#e85879');
}
export function spirits(ctx:Pen,n:number,f:number){
  for(const {x,y,a} of unzan(n,f))if(a>0){
    ctx.save();ctx.globalAlpha*=a;ctx.translate(2*x,2*y+3*Math.sin(f*.04));
    ctx.scale(.99,1.14);stamp(ctx,'elder',elder);ctx.restore();
  }
}
export function spike(ctx:Pen,x:number,y:number,u:number,v:number,a:number){
  const len=Math.hypot(u,v);
  if(len<.1)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const g=ctx.createLinearGradient(0,-5,0,5);
  for(const [p,c] of [[0,'#bf0e7900'],[.19,'#b7277ea6'],[.35,'#ffbfeb'],[.43,'#ffffff']] as const){
    g.addColorStop(p,c);g.addColorStop(1-p,c);
  }
  const taper=Math.min(33,len*.45);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(taper,-5);ctx.lineTo(len-taper,-5);ctx.lineTo(len,0);
  ctx.lineTo(len-taper,5);ctx.lineTo(taper,5);ctx.closePath();ctx.fillStyle=g;ctx.fill();
  ctx.restore();
}
