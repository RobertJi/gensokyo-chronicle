import { tau, halfWidth } from './motion.ts';
type Pen=CanvasRenderingContext2D;
export const colors=['#4441e9','#22cfe5','#24d773','#ffd359','#ff8c23','#ed1648','#fa47af','#ac51fa','#eae5ff','#8fb9ff'];
const tiles=new Map<number,HTMLCanvasElement>();
// Body sizes are in 384×448 field pixels. Transparent halos are separate.
const sizes=[12,16,7.5,20,15,15,20,15,22,17,16,24,24,60];
const oriented=new Set([1,4,5,7,8,9,10,12]);
function body(id:number,lunar:boolean,seal:boolean,part:number){
  const barrier=part===81,treasure=part===13 && id>=130 && id<140;
  const key=treasure?id+4000:barrier?id+3000:seal?id+2000:lunar?id+1000:id;
  let image=tiles.get(key);
  if(image)return image;
  const type=Math.floor(id/10),h=colors[id%10];
  image=document.createElement('canvas');
  image.width=image.height=128;
  const p=image.getContext('2d')!;
  p.translate(64,64);
  p.scale(3.2,3.2);
  const circle=(r:number,fill:string|CanvasGradient)=>{
    p.beginPath();p.arc(0,0,r,0,tau);p.fillStyle=fill;p.fill();
  };
  const path=(d:string,fill:string,stroke:string,width:number)=>{
    const s=new Path2D(d);
    p.lineJoin='round';p.lineWidth=width;p.strokeStyle=stroke;p.stroke(s);p.fillStyle=fill;p.fill(s);
  };
  const halo=(r:number,a:string,b:string)=>{
    const g=p.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,h+'00');
    circle(r,g);
  };
  const white='#fffefa',dark='#180f31';
  if(barrier && seal){
    halo(18,h+'bf',h+'64');
    p.strokeStyle=h;p.lineWidth=3.3;p.strokeRect(-8,-8,16,16);
    p.strokeStyle=id===55?'#ffebc9':'#f3efff';p.lineWidth=2.2;p.strokeRect(-7.65,-7.65,15.3,15.3);
    p.fillStyle='#26113ac9';p.fillRect(-5.5,-5.5,11,11);
    p.fillStyle=h;p.fillRect(-2.6,-2.6,5.2,5.2);
    p.fillStyle='#fff4e5';p.fillRect(-1,-1,2,2);
  }else if(seal){
    p.fillStyle=h+'7a';p.fillRect(-10,-10,20,20);
    p.strokeStyle=white;p.lineWidth=2;p.strokeRect(-8,-8,16,16);
    p.strokeStyle=h;p.lineWidth=1.65;p.strokeRect(-6.4,-6.4,12.8,12.8);
    p.fillStyle='#111339ab';p.fillRect(-4.6,-4.6,9.2,9.2);
  }else if(type===1 || type===10){
    if(type===10)halo(14,white,h+'6b');
    const d='M10 0Q0 -8.6 -10 0Q0 8.6 10 0Z';
    path(d,h,dark,2.1);
    path('M7.9 0Q0 -5.5 -7.9 0Q0 5.5 7.9 0Z',type===10?dark:white,white,.85);
  }else if(type===3){
    // Twin translucent wings and a light collar outside the dark core.
    halo(17,white,h+'5b');
    for(const side of [-1,1]){
      p.save();p.scale(1,side);
      path('M-2 1C-11 3 -9 11 -4 9Q-1 9 1 4Q8 13 9 8Q10 2 1 1Z',h+'62','#ffe9ffd4',.7);
      path('M2 2Q4 6 8 8Q7 4 2 2Z',white+'ba',h,.45);
      p.restore();
    }
    circle(6,white);circle(5.4,dark);circle(4.67,h);circle(3.14,white);
  }else if(type===4){
    if(barrier)halo(16,h+'f0',h+'86');
    path('M-8 -7 Q3 -8 10 0 Q3 8 -8 7 L-3 0Z',h,dark,2.1);
    path('M-6 -6 Q4 -6 8 0 Q4 6 -6 6 Q7 0 -6 -6Z',white,white,.87);
    path('M-3 -2 L2 0 L-3 2Z',white,h,.7);
  }else if(type===5){
    p.fillStyle=white;p.fillRect(-9,-7,18,14);p.strokeStyle=dark;p.lineWidth=.9;p.strokeRect(-9,-7,18,14);
    p.strokeStyle=h;p.lineWidth=1.55;p.strokeRect(-7.3,-5.35,14.6,10.7);p.fillStyle=h;p.fillRect(-4,-3,8,6);
    p.fillStyle=white;p.fillRect(-1.4,-1.4,2.8,2.8);
  }else if(type===7 || type===8){
    halo(19,white,h+'6f');
    const star=new Path2D();
    for(let j=0;j<10;j++){
      const a=j*tau/10,r=j%2?5.65:10;
      star.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    star.closePath();p.lineJoin='round';p.strokeStyle=dark;p.lineWidth=2.3;p.stroke(star);
    p.fillStyle=h;p.fill(star);p.scale(.73,.73);p.fillStyle=white;p.fill(star);
  }else if(type===9&&lunar){
    // Short, flat casing and a rounded luminous tip on the stage 5 rounds.
    halo(13,white,h+'38');
    path('M-8 -4.25H4Q10 -4.25 10 0Q10 4.25 4 4.25H-8Z',h,dark,1.3);
    path('M-5.5 -3H4Q8 -3 8 0Q8 3 4 3H-5.5Z',white,white,.7);
    p.fillStyle=white+'93';p.fillRect(-7.8,-3.8,.9,7.6);
  }else if(type===9){
    path('M-10 0Q-9 -5 -3 -5L6 -5Q14 0 6 5L-3 5Q-9 5 -10 0Z',h,dark,1.65);
    path('M-7 0Q-6 -3 0 -3H6Q10 0 6 3H0Q-6 3 -7 0Z',white,white,.7);
    p.strokeStyle=h+'aa';p.lineWidth=.9;p.beginPath();p.moveTo(-7,0);p.lineTo(1,0);p.stroke();
  }else if(id===118&&lunar){
    // The advancing tip on Invisible Full Moon has a narrow trailing point.
    halo(14,'#fff4ff','#ff88bc66');
    path('M-12 0L-1 -3.7Q4 -5 5 0Q4 5 -1 3.7Z',white,'#ffb4d9',.95);
  }else if(type===11){
    halo(18,white,h+'d3');circle(6,h+'bb');circle(4.4,white);
  }else if(type===12){
    path('M-9 -1H-5V-4H-3V-2L5 -2Q9 -1 10 0L4 2H-3V4H-5V1H-9Z',white,dark,1.8);
    p.fillStyle=h;p.fillRect(-10,-1,7,2);p.fillRect(-5,-4,1.4,8);
  }else if(type===13){
    // 玉、镜的米弹从大玉背后穿过，暗心不透出后层的弹影。
    if(treasure)circle(6.2,'#100a14');
    const g=p.createRadialGradient(0,0,0,0,0,12);
    for(const [at,color] of [[0,'#100a1499'],[.29,'#220412ce'],[.51,h],[.66,'#fff4fd'],[.78,white],[.93,white+'66'],[1,white+'00']] as const)g.addColorStop(at,color);
    circle(12,g);
  }else{
    if(type===6)halo(16,white,h+'55');
    circle(10.7,dark);circle(9.55,h);circle(type===2?7.9:7.25,white);
  }
  tiles.set(key,image);
  return image;
}
export function bullet(ctx:Pen,id:number,x:number,y:number,angle:number,opacity=1,lunar=false,part=0){
  const type=Math.floor(id/10);
  const seal=(part===56||part===57||part===81)&&type===5;
  const r=part===21&&type===5?19:part===39&&type===1?20:part===62&&type===13?32:
    part===64&&type===1?14:part===81?(seal?15:16):part===68&&type===6?21:part===67&&type===6?16:part===80&&type===6?14.5:
    part===77&&type===1?22:part===71&&type===6?14:
    part===75&&type===7?20:part===75&&type===6?32:part===74&&type===5?20:part===76&&type===9?15:
    part===73&&type===13?39:part===69&&type===11?33:seal?(part===56?11:14):part===60&&type===11?15:part===55&&type===11?12:sizes[type];
  if(!r || x< -r || y< -r || x>384+r || y>448+r)return;
  const bitmap=body(id,lunar&&(type===9||id===118),seal,part);
  ctx.save();ctx.translate(x,y);
  if((!seal||part===81)&&oriented.has(type)||lunar&&id===118)ctx.rotate(angle);
  ctx.globalAlpha*=opacity*(part===75?(type===6?.38:.72):part===80&&type===6?.82:1);
  ctx.drawImage(bitmap,-r,-r,r*2,r*2);
  ctx.restore();
}

export function beam(ctx:Pen,id:number,x:number,y:number,u:number,v:number,alpha:number,part=0) {
  const type=Math.floor(id/10),color=id===168?'#f8819f':colors[id%10];
  const len=Math.hypot(u,v);
  if(!len || alpha<=0)return;
  const width=part===69?2+5.4*alpha:part===72?13:part===80?8:type===16?106*alpha:type===15?10:part===15||part===26?1.6+3.8*alpha:
    part===44?1+4.55*alpha:part===41?1+8*alpha:part===36||part===42?1.3+3.2*alpha:5.4;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
  ctx.globalAlpha*=alpha;
  if(type===16) {
    // Continuous bands around a white centre, with the same cross sections as
    // the clearance test. The halo ends outside the solid body of the beam.
    ctx.globalCompositeOperation='lighter';
    for(const [scale,fill] of [[1.25,'#fa6ea62e'],[1.16,'#ffacc847'],[1.08,'#ff95c77c'],
      [1.03,'#ffafd2ae'],[1,'#ffedf6db'],[.96,'#fffaf5f7']] as const){
      ctx.beginPath();ctx.moveTo(0,0);
      for(const side of [1,-1]){
        for(let j=0;j<=35;j++){
          const z=len*(side===1?j:35-j)/35;
          ctx.lineTo(z,side*scale*2*halfWidth(id,z*.5,alpha));
        }
      }
      ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    }
    ctx.restore();return;
  }
  if(type===14)ctx.globalCompositeOperation='lighter';
  const ramp=ctx.createLinearGradient(0,-width,0,width);
  for(const [k,col] of [[0,color+'00'],[.18,color+'62'],[.33,color],[.45,'#fff4fc'],[.5,'#ffffff']] as const){
    ramp.addColorStop(k,col);if(k!==.5)ramp.addColorStop(1-k,col);
  }
  ctx.fillStyle=ramp;
  if(part===14||part===41){
    const taper=Math.min(len/2,13);
    ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(taper*.42,-width,taper,-width);
    ctx.lineTo(len-taper,-width);
    ctx.quadraticCurveTo(len-taper*.42,-width,len,0);
    ctx.quadraticCurveTo(len-taper*.42,width,len-taper,width);
    ctx.lineTo(taper,width);
    ctx.quadraticCurveTo(taper*.42,width,0,0);
    ctx.fill();
  }else ctx.fillRect(0,-width,len,2*width);
  ctx.restore();
}

const emblems: Record<string, [number,number]> = {
  wriggle:[2,4], mystia:[6,5], keine:[1,8], reimu:[5,4], marisa:[3,5],
  reisen:[5,6], eirin:[0,8], kaguya:[3,5], mokou:[4,6], tewi:[6,3],
  sakuya:[1,12], youmu:[2,6], alice:[3,7], remilia:[5,6], yuyuko:[6,5], yukari:[7,8],
};
export function crest(ctx:Pen,owner:string,x:number,y:number,t:number) {
  const [key,petals]=emblems[owner];
  const h=colors[key];
  ctx.save();
  ctx.translate(x,y);
  const glow=ctx.createRadialGradient(0,0,1,0,0,103);
  glow.addColorStop(0,h+'5a');glow.addColorStop(.69,h+'0a');glow.addColorStop(.94,h+'31');glow.addColorStop(1,h+'00');
  ctx.fillStyle=glow;ctx.fillRect(-104,-104,208,208);
  ctx.save();
  ctx.rotate(t*.17);ctx.lineWidth=.78;ctx.strokeStyle=h+'90';
  ctx.beginPath();
  for(let k=0;k<petals;k++){
    ctx.rotate(tau/petals);ctx.moveTo(0,92);
    ctx.bezierCurveTo(-62,52,-37,3,0,-75);ctx.bezierCurveTo(37,3,62,52,0,92);
  }
  for(const r of [89,94,97]){ctx.moveTo(r,0);ctx.arc(0,0,r,0,tau);}
  ctx.stroke();ctx.restore();
  ctx.restore();
}
