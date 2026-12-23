import {curl,fog} from './nue.ts';
import {flash,showerAt} from './shower.ts';
import {tau,clip,ease} from './field.ts';
import {gleam,laser} from './light.ts';
import {bullet} from '../th08/art.ts';
type Pen=CanvasRenderingContext2D;

function disc(c:Pen,id:number,x:number,y:number,u:number,v:number,t:number,a:number){
  const color=['#fc3435','#3b7cff','#45eb5c'][id-205];
  c.save();c.translate(x,y);c.rotate(.21*u+.05*Math.sin(7*t+v));
  c.globalAlpha*=a;
  const oval=(y:number,w:number,h:number,z:string|CanvasGradient)=>{
    c.beginPath();c.ellipse(0,y,w,h,0,0,tau);c.fillStyle=z;c.fill();
  };
  const g=c.createRadialGradient(-7,-11,1,0,-5,19);
  g.addColorStop(0,'#ffffff');g.addColorStop(.36,'#ffeefd');g.addColorStop(.57,color);g.addColorStop(1,'#130d2d');
  oval(2,28,11,'#1b1034');oval(1,27,10,color);oval(-2,25,8,'#ffeae0');
  oval(-3,22,7,color);oval(-7,15,12,g);oval(0,18,3,'#28083190');
  for(let i=0;i<8;i++){
    const q=t*4+i*tau/8;
    if(Math.sin(q)<0)continue;
    c.beginPath();c.arc(23*Math.cos(q),1+7*Math.sin(q),1.8,0,tau);
    c.fillStyle='#fffeb2';c.fill();
  }
  c.restore();
}

export function sky(c:Pen,n:number,f:number){
  if(n===101){
    // Her parasol blazes while the arms pour out.
    const w=Math.floor((f+3)/123),t=f+3-w*123,a=ease((t-14)/16)*ease((88+6*w-t)/14);
    if(a>0){
      const {x,y}=showerAt(n,w*123),g=c.createRadialGradient(2*x,2*y,8,2*x,2*y,74);
      g.addColorStop(0,'#fff');g.addColorStop(.62,'#f4f3ff');g.addColorStop(.8,'#b9b4ff96');g.addColorStop(1,'#8d88ff00');
      c.save();c.globalAlpha*=.94*a;c.fillStyle=g;c.beginPath();c.arc(2*x,2*y,74,0,tau);c.fill();c.restore();
    }
  }
  if(n===103){
    const {x,y,offset,count}=flash(f);
    for(let i=0;i<count;i++){
      const a=offset+tau*i/count;
      gleam(c,n,9,2*x+64*Math.cos(a),2*y+64*Math.sin(a),.95);
    }
    c.save();c.strokeStyle='#fafaff9b';c.lineWidth=13;c.beginPath();c.arc(x*2,y*2,64,0,tau);c.stroke();c.restore();
  }else if(n===109){
    const t=f%190;
    for(let i=0;i<7;i++){
      const a=ease((t-15)/10)*ease((142-t)/19);
      if(a)gleam(c,n,112,12+i*60,46,a);
    }
  }else if(n===104||n===110){
    const {x,y,r}=fog(n,f);
    if(r<.1)return;
    c.save();c.translate(x*2,y*2);
    const g=c.createRadialGradient(0,0,0,0,0,r*2.6);
    g.addColorStop(0,'#04020bfc');g.addColorStop(.65,'#090816f9');g.addColorStop(1,'#0d062000');
    c.fillStyle=g;c.fillRect(-3*r,-3*r,6*r,6*r);
    c.rotate(f*.036);
    for(let j=0;j<29;j++){
      c.rotate(tau/29);
      const z=r*(1.57+Math.sin(j*2.19)*.34);
      c.beginPath();c.ellipse(z,0,r*.31,r*.44,.6,0,tau);
      c.fillStyle=j%2?'#17122e60':'#08071491';c.fill();
    }
    c.restore();
    if(n===104){
      const t=f%119,j=Math.floor(f/119),a=ease((t-35)/9)*ease((68-t)/21);
      for(let i=0;i<16&&a;i++){
        const q=i*tau/16+.11*Math.sin(j*3.9);
        gleam(c,n,113,192+126*Math.cos(q),128+126*Math.sin(q),a);
      }
    }
  }
}
// Snakes are pale at the head and green towards the tail, thin at both ends.
const skins:HTMLCanvasElement[]=[];
function serpent(c:Pen,x:number,y:number,u:number,v:number,back:boolean,alpha:number){
  const k=Number(back);
  if(!skins[k]){
    const t=document.createElement('canvas');t.width=288;t.height=112;
    const g=t.getContext('2d')!;g.translate(144,56);g.scale(4,4);
    for(const [w,ends,head,tail] of [[4.6,1.05,'#1c5a2c80','#0a3c1480'],[3.3,1,'#a6e39a','#2f8c36'],[2.2,.86,'#ffffff','#9be27a']] as const){
      const fill=g.createLinearGradient(-28*.5,0,28*.5,0);
      fill.addColorStop(0,tail);fill.addColorStop(.36,tail);fill.addColorStop(.62,head);fill.addColorStop(1,head);
      const left:number[][]=[],right:number[][]=[];
      for(let i=0;i<=24;i++){
        const p=.5+(i/24-.5)*ends,[ax,ay]=curl(1,0,back,p),[bx,by]=curl(1,0,back,p+.01);
        const len=Math.hypot(bx-ax,by-ay)||1,h=w*.5*Math.pow(Math.sin(Math.PI*i/24),.6);
        const nx=-(by-ay)/len*h,ny=(bx-ax)/len*h;
        left.push([ax+nx,ay+ny]);right.unshift([ax-nx,ay-ny]);
      }
      g.beginPath();for(const [px,py] of [...left,...right])g.lineTo(px,py);
      g.closePath();g.fillStyle=fill;g.fill();
    }
    skins[k]=t;
  }
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(Math.atan2(v,u));
  c.drawImage(skins[k],-72,-28,144,56);c.restore();
}
function greenCurve(c:Pen,id:number,x:number,y:number,u:number,v:number,alpha:number){
  const p=new Path2D();
  if(id===167)p.ellipse(x,y,2*u,2*v,0,0,tau);
  else for(let i=0;i<=12;i++){
    const [dx,dy]=curl(u,v,id===166,i/12);
    p.lineTo(x+dx*2,y+dy*2);
  }
  if(id!==167)return serpent(c,x,y,u,v,id===166,alpha);
  c.save();c.globalAlpha*=alpha;c.lineCap='round';
  for(const [width,color] of [[11,'#80ff6145'],[6.2,id===166?'#7cd254':'#71ff4e'],[3.6,id===166?'#f0ffc2':'#fffefa']] as const){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(p);
  }
  c.restore();
}
export function extraMark(c:Pen,n:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number){
  if(id===208){
    c.save();c.translate(x,y);c.rotate(Math.atan2(v,u));
    c.globalAlpha*=a;c.strokeStyle='#ff505a69';c.lineCap='round';c.lineWidth=78;
    c.beginPath();c.moveTo(-44,0);c.lineTo(44,0);c.stroke();
    c.strokeStyle='#ffe7f0';c.lineWidth=68;c.stroke();c.lineWidth=62;c.strokeStyle='#fff';c.stroke();
    c.restore();return;
  }
  if(id>=205)return disc(c,id,x,y,u,v,t,a);
  if(id===165||id===166||id===167)return greenCurve(c,id,x,y,u,v,a);
  if(id>=140)return laser(c,n,id,x,y,2*u,2*v,a);
  if(id<10){
    if(n===110){
      const q=fog(n,t*30),d=Math.hypot(x-2*q.x,y-2*q.y);
      a*=.16+.84*clip((d-1.45*q.r)/56);
    }
    return gleam(c,n,id,x,y,a);
  }
  const angle=Math.atan2(v,u);
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=a;
  if(id===18){
    c.fillStyle='#c3adff';c.beginPath();c.moveTo(8,0);c.lineTo(0,-4);c.lineTo(-8,0);c.lineTo(0,4);
    c.closePath();c.fill();c.fillStyle='#fffdff';c.beginPath();c.moveTo(6,0);c.lineTo(0,-2.5);c.lineTo(-6,0);c.lineTo(0,2.5);c.fill();
  }else if(id===11||id===12||id===13){
    const h=id===11?'#47ebff':id===12?'#50ff9f':'#fff04e';
    c.fillStyle=h;c.beginPath();c.ellipse(0,0,id===11?11:9,id===11?5.8:3.2,0,0,tau);c.fill();
    c.fillStyle=id===11?'#c5ffff':'#fffff1';c.beginPath();c.ellipse(0,0,7.6,id===11?4.1:2.2,0,0,tau);c.fill();
  }else bullet(c,id,0,0,0,1);
  c.restore();
}
