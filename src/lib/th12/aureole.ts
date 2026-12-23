import {mandala,dashes,dashGap,legs,releases} from './lotus.ts';
import {bladeHalf,volleys} from './maelstrom.ts';
import {opening,rings} from './saucers.ts';
import {clip,tau} from './field.ts';

type Pen=CanvasRenderingContext2D;
function tile(size:number,paint:(c:Pen)=>void){
  const t=document.createElement('canvas');t.width=t.height=size*4;
  const c=t.getContext('2d')!;c.scale(4,4);c.translate(size/2,size/2);
  c.lineJoin='round';c.lineCap='round';paint(c);return t;
}
let bloom:HTMLCanvasElement|undefined,leaves:HTMLCanvasElement|undefined,crest:HTMLCanvasElement|undefined;
// Eight peach petals round a dark heart with an ember in it
const drawBloom=(c:Pen)=>{
  const petal=new Path2D('M-3.4 -5C-8.8 -10.5 -7.8 -18.4 -3 -18.6Q-1.1 -18.8 0 -17.2Q1.1 -18.8 3 -18.6C7.8 -18.4 8.8 -10.5 3.4 -5Z');
  for(const [shift,back] of [[tau/16,true],[0,false]] as const)for(let j=0;j<8;j++){
    c.save();c.rotate(shift+j*tau/8);
    if(back)c.scale(.94,.94);
    const g=c.createLinearGradient(0,-5,0,-19);
    g.addColorStop(0,back?'#b9682f':'#d98a45');g.addColorStop(.42,back?'#e2a35f':'#f6bf7e');g.addColorStop(1,back?'#efc185':'#ffe2ae');
    c.fillStyle=g;c.fill(petal);c.strokeStyle=back?'#8a4424':'#a85c30';c.lineWidth=.55;c.stroke(petal);
    c.beginPath();c.moveTo(0,-8);c.lineTo(0,-14);c.strokeStyle='#b96a37a0';c.lineWidth=.6;c.stroke();
    c.restore();
  }
  c.beginPath();
  for(let j=0;j<16;j++){const a=j*tau/16,r=j%2?4.9:7.4;c.lineTo(r*Math.cos(a),r*Math.sin(a))}
  c.closePath();c.fillStyle='#4a1015';c.fill();c.strokeStyle='#8c3b23';c.lineWidth=.7;c.stroke();
  const e=c.createRadialGradient(1,1.4,0,.4,.6,4.3);
  e.addColorStop(0,'#fff2a6');e.addColorStop(.36,'#ff8b2b');e.addColorStop(.74,'#c42318');e.addColorStop(1,'#5a0f1500');
  c.fillStyle=e;c.beginPath();c.arc(.4,.6,4.3,0,tau);c.fill();
};
// Openwork leaves turning behind the bloom
const drawLeaves=(c:Pen)=>{
  const leaf=new Path2D('M0 -13C-9 -17 -10 -24 0 -32C10 -24 9 -17 0 -13Z');
  const vein=new Path2D('M0 -14V-29M0 -18L-4.4 -21.6M0 -18L4.4 -21.6M0 -22L-3.4 -25M0 -22L3.4 -25');
  for(let j=0;j<6;j++){
    c.rotate(tau/6);
    c.fillStyle='#e0251b40';c.fill(leaf);
    c.strokeStyle='#ff7a3cc8';c.lineWidth=1.1;c.stroke(leaf);
    c.strokeStyle='#ffab5c8a';c.lineWidth=.6;c.stroke(vein);
  }
};
// Gilded frame between the flowers, drawn once and mirrored
const drawCrest=(c:Pen)=>{
  const frame=new Path2D('M50 -28L73 -2L61 25L45 38M50 -28L59 0L45 38M59 0L73 -2M55 -14L66 -2L57 15M61 25L52 21'
    +'M45 38Q26 50 6 46M42 32Q24 43 5 40M14 45Q17 38 24 42Q30 45 34 37'
    +'M58 34C74 53 98 62 113 53C124 46 121 32 110 34C102 36 104 46 111 44M74 47C90 52 101 48 103 40'
    +'M113 53Q128 52 139 40Q137 58 120 62Q98 68 76 52');
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.strokeStyle='#ff9a1d4d';c.lineWidth=5;c.stroke(frame);
    c.strokeStyle='#e8a51ce6';c.lineWidth=2;c.stroke(frame);
    c.strokeStyle='#fff08a';c.lineWidth=.8;c.stroke(frame);
    c.restore();
  }
};
/** How far the four flowers are lit, from 0 to 1 */
function lit(n:number,f:number){
  if(n<86)return .9;
  if(n>=97)return Math.max(0,...opening(n).map(t=>f<t?clip((f-t+7)/5):clip(1-(f-t)/6)));
  return n<90?.55*Math.max(0,...volleys(n,f+7).map(t=>f<t?clip((f-t+7)/7):clip(1-(f-t)/5))):0;
}
export function aureole(c:Pen,n:number,f:number){
  bloom??=tile(44,drawBloom);leaves??=tile(70,drawLeaves);crest??=tile(300,drawCrest);
  const spots=mandala(n,f),cy=spots[0][1]+40,glow=lit(n,f);
  c.save();c.translate(192,2*cy);
  // Red mist with a violet heart
  const mist=c.createRadialGradient(0,0,8,0,0,112);
  for(const [p,color] of [[0,'#3a0c5cb0'],[.3,'#6d1040a0'],[.56,'#b0162084'],[.8,'#90101c38'],[1,'#7d0a1a00']] as const)mist.addColorStop(p,color);
  c.fillStyle=mist;c.fillRect(-112,-112,224,224);
  c.drawImage(crest,-150,-150,300,300);
  c.restore();
  spots.forEach(([x,y],j)=>{
    c.save();c.translate(2*x,2*y);
    c.save();c.rotate(f*.012*(j%2?-1:1));c.drawImage(leaves!,-35,-35,70,70);c.restore();
    c.rotate(f*.004*(j%2?1:-1));c.drawImage(bloom!,-22,-22,44,44);
    if(glow>0){
      c.globalAlpha*=glow;
      const h=c.createRadialGradient(0,0,2,0,0,40);
      h.addColorStop(0,'#fff');h.addColorStop(.42,'#fdfbff');h.addColorStop(.62,'#d9d4ff9e');h.addColorStop(1,'#9f9aff00');
      c.fillStyle=h;c.fillRect(-40,-40,80,80);
    }
    c.restore();
  });
}
// The charms of one saucer hang on a single blue thread.
export function threads(c:Pen,n:number,f:number){
  c.save();c.strokeStyle='#4a5cff';c.lineWidth=1.3;c.lineJoin='round';
  rings(n,f,({x,y,r,n:count,start,alpha})=>{
    if(r<22)return;
    c.globalAlpha=.44*alpha*clip((r-22)/18);
    c.beginPath();
    for(let i=0;i<count;i++)c.lineTo(2*(x+r*Math.cos(start+i*tau/count)),2*(y+r*Math.sin(start+i*tau/count)));
    c.closePath();c.stroke();
  });
  c.restore();
}
const inks:Record<number,[string,string]>={57:['#7a63ff','#c9b8ff'],51:['#49b9f2','#b5ecff'],53:['#e2b93c','#fff0a8'],56:['#d565e6','#ffc4f4'],55:['#f0605c','#ffc6bd']};
const slips=new Map<number,HTMLCanvasElement>();
/** A paper charm: white border, tinted field and a brushed sign */
export function charm(c:Pen,id:number,x:number,y:number,u:number,v:number,a:number){
  let t=slips.get(id);
  if(!t){
    const [deep,pale]=inks[id];
    t=tile(24,p=>{
      const g=p.createRadialGradient(0,0,3,0,0,11.5);
      g.addColorStop(0,deep+'b0');g.addColorStop(.55,deep+'66');g.addColorStop(1,deep+'00');
      p.fillStyle=g;p.fillRect(-12,-12,24,24);
      p.fillStyle='#fffdff';p.fillRect(-6.9,-5.9,13.8,11.8);
      p.fillStyle=pale;p.fillRect(-5,-4.1,10,8.2);
      p.strokeStyle=deep;p.lineWidth=1.35;
      p.stroke(new Path2D('M-3 -2.4Q0 -.6 3 -2.6M-2.7 2.3Q-.4 .9 2.9 2.2M-.2 -2.6V2.4'));
    });
    slips.set(id,t);
  }
  c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(Math.atan2(v,u));c.drawImage(t,-12,-12,24,24);c.restore();
}
let twinkle:HTMLCanvasElement|undefined;
export function star(c:Pen,x:number,y:number,a:number,t:number){
  twinkle??=tile(28,p=>{
    const g=p.createRadialGradient(0,0,1,0,0,13);
    g.addColorStop(0,'#c8d2ff');g.addColorStop(.42,'#7d92ffa8');g.addColorStop(1,'#4a62ff00');
    p.fillStyle=g;p.fillRect(-14,-14,28,28);
    p.beginPath();
    for(let j=0;j<10;j++){const q=j*tau/10-tau/4,r=j%2?3.1:6.9;p.lineTo(r*Math.cos(q),r*Math.sin(q))}
    p.closePath();p.strokeStyle='#5367f0';p.lineWidth=2.2;p.stroke();p.fillStyle='#fff';p.fill();
  });
  c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(t*4);c.drawImage(twinkle,-14,-14,28,28);c.restore();
}
let wing:HTMLCanvasElement|undefined;
export function perfumeWing(c:Pen,x:number,y:number,u:number,v:number,a:number,r=18){
  if(!wing){
    wing=document.createElement('canvas');wing.width=wing.height=80;
    const b=wing.getContext('2d')!;b.translate(40,40);
    const g=b.createRadialGradient(0,0,1,0,0,40);
    g.addColorStop(0,'#fff');g.addColorStop(.33,'#dddfff');g.addColorStop(.63,'#a5abff83');g.addColorStop(1,'#b4bcff00');
    b.fillStyle=g;b.fillRect(-40,-40,80,80);
    for(const d of [-1,1]){
      b.save();b.scale(1,d);
      b.beginPath();b.moveTo(2,0);b.bezierCurveTo(17,6,26,24,15,24);
      b.quadraticCurveTo(6,23,-1,13);b.bezierCurveTo(-9,26,-23,21,-16,11);
      b.lineTo(-2,0);b.fillStyle='#bbc1ff85';b.fill();
      b.strokeStyle='#e7e9ffac';b.lineWidth=1.5;b.stroke();b.restore();
    }
    for(const [r,color] of [[14,'#f0efff'],[12,'#111349'],[10,'#535bea'],[7,'#fff']] as const){
      b.fillStyle=color;b.beginPath();b.arc(0,0,r,0,tau);b.fill();
    }
  }
  c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(Math.atan2(v,u));c.drawImage(wing,-r,-r,2*r,2*r);c.restore();
}
/** A sliver of an arc that comes to a point at both ends */
function crescent(x:number,y:number,r:number,from:number,half:number,w:number){
  const p=new Path2D(),n=14;
  for(let i=0;i<=2*n;i++){
    const q=(i<=n?i:2*n-i)/n*2-1,edge=(i<=n?1:-1)*w*Math.pow(1-q*q,.62);
    const a=from+q*half;
    p.lineTo(x+(r+edge)*Math.cos(a),y+(r+edge)*Math.sin(a));
  }
  p.closePath();return p;
}
export function curvedBlade(c:Pen,x:number,y:number,u:number,v:number,a:number){
  c.save();c.globalAlpha*=a;
  const theta=Math.atan2(v,u),ox=x-2*u,oy=y-2*v;
  for(const [k,w,color] of [[1.05,6.8,'#ffd21a22'],[1.02,4.9,'#f6c81a59'],[1,3.5,'#efe23a'],[.88,2.7,'#fff6a0'],[.74,1.9,'#fffeec']] as const){
    c.fillStyle=color;c.fill(crescent(ox,oy,252,theta,bladeHalf*k,w));
  }
  c.restore();
}
export function scrollGlow(c:Pen,n:number,f:number){
  const d=n-94;
  for(let w=0;w*dashGap[d]<f+3;w++){
    const phase=f-w*dashGap[d];
    for(let i=0;i<8;i++){
      const age=phase-dashes[d][i]+2.5;
      if(age<=0||phase>=releases[d][i]+2)continue;
      const [x,y]=legs[w%4][i],[tx,ty]=legs[w%4][i+1],k=clip(age/3.2);
      c.save();c.globalAlpha*=clip((releases[d][i]+2-phase)/5);
      c.beginPath();c.moveTo(x*2,y*2);c.lineTo(2*(x+(tx-x)*k),2*(y+(ty-y)*k));
      c.lineCap='round';
      c.strokeStyle='#675aff40';c.lineWidth=14;c.stroke();
      c.strokeStyle='#fbfeff';c.lineWidth=7;c.stroke();
      c.restore();
    }
  }
}
