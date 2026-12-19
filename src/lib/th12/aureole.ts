import {bladeHalf,mandala,bowls,dashes,dashGap,legs,releases} from './lotus.ts';
import {clip,tau} from './field.ts';

type Pen=CanvasRenderingContext2D;
export function aureole(c:Pen,n:number,f:number){
  const pulse=n>=97?Math.max(0,...bowls(n).map(s=>clip(1-Math.abs(f-s)/15))):0;
  for(const [x,y] of mandala(n,f)){
    c.save();c.translate(2*x,2*y);
    const g=c.createRadialGradient(0,0,4,0,0,46);
    g.addColorStop(0,'#fff3afbc');g.addColorStop(.55,'#f5531b66');g.addColorStop(1,'#ff362000');
    c.fillStyle=g;c.fillRect(-46,-46,92,92);
    c.rotate(f*.005*(x<96?1:-1));
    c.strokeStyle='#ffbb689e';c.lineWidth=1.25;c.fillStyle='#ffbf514d';
    for(let j=0;j<8;j++){
      c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-9,16,-5,21,0,27);
      c.bezierCurveTo(5,21,9,16,0,9);c.fill();c.stroke();c.rotate(tau/8);
    }
    c.strokeStyle='#ffe7a3';c.lineWidth=2;
    c.beginPath();c.arc(0,0,14,0,tau);c.stroke();
    if(n<86||pulse){
      c.globalAlpha*=n<86?.9:pulse;
      const h=c.createRadialGradient(0,0,2,0,0,44);
      h.addColorStop(0,'#fff');h.addColorStop(.34,'#fafdff');h.addColorStop(1,'#9f9aff00');
      c.fillStyle=h;c.fillRect(-44,-44,88,88);
    }
    c.restore();
  }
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
export function curvedBlade(c:Pen,x:number,y:number,u:number,v:number,a:number){
  c.save();c.globalAlpha*=a;
  const theta=Math.atan2(v,u);
  const arc=new Path2D();arc.arc(x-2*u,y-2*v,252,theta-bladeHalf,theta+bladeHalf);
  c.lineCap='round';
  for(const [w,color] of [[10,'#ffee4530'],[6,'#ffdd3ae6'],[3.4,'#fffbd2']] as const){
    c.strokeStyle=color;c.lineWidth=w;c.stroke(arc);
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
