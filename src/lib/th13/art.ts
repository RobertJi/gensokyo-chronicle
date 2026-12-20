import {chamber,voice} from './kyouko.ts';
import {beam,bullet,colors} from '../th08/art.ts';
type Pen=CanvasRenderingContext2D;
const tiles=new Map<number,HTMLCanvasElement>();
function stamp(id:number,paint:(p:Pen)=>void){
  let tile=tiles.get(id);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=120;
    const p=tile.getContext('2d')!;
    p.translate(60,60);p.scale(2,2);paint(p);tiles.set(id,tile);
  }
  return tile;
}

// The glowing wings sit outside the bright circular core.
function spirit(p:Pen,id:number){
  const col=id===110?'#41429e':id===115?'#d53950':id===117?'#773f90':colors[id%10];
  const g=p.createRadialGradient(0,0,0,0,0,17);
  g.addColorStop(0,'#fff');g.addColorStop(.32,'#fff5ffaf');
  g.addColorStop(.56,id===117?'#ffdcffb3':'#ffeffe53');g.addColorStop(1,col+'00');
  p.fillStyle=g;p.fillRect(-17,-17,34,34);
  for(const x of [-1,1]){
    p.save();p.scale(x,1);
    p.fillStyle='#fffdff61';p.beginPath();p.moveTo(0,0);
    p.bezierCurveTo(-11,-15,-15,-4,-8,0);
    p.bezierCurveTo(-13,8,-8,11,0,0);p.fill();p.restore();
  }
  const b=p.createRadialGradient(0,0,0,0,0,7.05);
  b.addColorStop(0,'#fff');b.addColorStop(.43,'#fff');
  b.addColorStop(.63,col);b.addColorStop(.76,col);b.addColorStop(1,col+'00');
  p.fillStyle=b;p.fillRect(-8,-8,16,16);
}
export function bloom(ctx:Pen,no:number,t:number){
  if(no>=27&&no<=30){
    const {x,y,r,a}=voice(no,t*30);
    if(a===0)return;
    ctx.save();ctx.globalAlpha*=a;
    const g=ctx.createRadialGradient(x*2,y*2,0,x*2,y*2,2*r);
    g.addColorStop(0,'#445cf900');g.addColorStop(.72,'#5d62ff44');g.addColorStop(.987,'#8997ffa9');
    g.addColorStop(1,'#b1bcff28');ctx.fillStyle=g;ctx.beginPath();
    ctx.arc(x*2,y*2,r*2,0,2*Math.PI);ctx.fill();ctx.restore();return;
  }
  if(no>=19&&no<=22){
    const {w,h,a}=chamber(no,t*30);
    ctx.save();ctx.translate(192,224);
    const light=ctx.createRadialGradient(0,0,0,0,0,w*2.45);
    light.addColorStop(0,'#3948f800');light.addColorStop(.8,'#6376ff47');light.addColorStop(1,'#adc7ff85');
    ctx.globalAlpha*=a;ctx.fillStyle=light;ctx.fillRect(-w*2,-h*2,4*w,4*h);
    ctx.strokeStyle='#a0bfff7c';ctx.strokeRect(-w*2,-h*2,4*w,4*h);
    ctx.restore();return;
  }
  if(no>=5&&no<=8){
    const f=t*30*[1,.991,.997,1][no-5]%240;
    const h=f-148;
    const gate=h>=-14&&h<=49;
    const alpha=gate?Math.max(0,Math.min(.92,(h+14)/10,(49-h)/9)):Math.max(0,1-Math.abs(f-52)/21);
    if(!alpha)return;
    const radius=gate?Math.max(26,42-h*.45):45+1.6*(f-31);
    ctx.save();ctx.translate(gate?49+7.1*h:192,gate?131-17*Math.sin(.18*h):176);
    const g=ctx.createRadialGradient(0,0,0,0,0,radius);
    g.addColorStop(0,'#fff6fb');g.addColorStop(.32,'#fff6fbdf');
    g.addColorStop(.57,'#ff47bed4');g.addColorStop(1,'#ea64ce00');
    ctx.fillStyle=g;ctx.globalAlpha*=alpha;
    ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();return;
  }
  if(no>4)return;
  const period=no===4?140:180;
  let f=t*30*[0,1,.989,.995,1][no];
  for(let k=period;f>=k;k=Math.max(120,k-10))f-=k;
  if(f>=92)return;
  ctx.save();
  const g=ctx.createRadialGradient(192,144,0,192,144,62);
  g.addColorStop(0,'#fff3ff');g.addColorStop(.4,no===1?'#adaaffc4':'#ffabb9c4');
  g.addColorStop(1,no===1?'#855df700':'#eb536700');
  ctx.globalAlpha*=Math.min(.96,f/9,(92-f)/22);
  ctx.fillStyle=g;ctx.fillRect(130,82,124,124);ctx.restore();
}

export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if((no>=23&&no<=25)&&(id===5||id===65||id===67)){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,id===5?7.15:13.2);
      const c=id===67?'#df86ee':'#ff263c';
      g.addColorStop(0,'#fff');g.addColorStop(id===5?.49:.67,'#fff9fc');
      g.addColorStop(.82,c);g.addColorStop(.91,'#400521');g.addColorStop(1,'#280b2000');
      p.fillStyle=g;p.fillRect(-14,-14,28,28);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===135){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,0,0,0,30);
      g.addColorStop(0,'#110510');g.addColorStop(.28,'#290818');g.addColorStop(.52,'#e60627');
      g.addColorStop(.61,'#ff3445');g.addColorStop(.72,'#fff6f2');g.addColorStop(.89,'#fff');
      g.addColorStop(.94,'#fff9fdba');g.addColorStop(1,'#ffdddd00');
      p.fillStyle=g;p.fillRect(-30,-30,60,60);
    });
    ctx.save();ctx.globalAlpha*=a;ctx.drawImage(tile,x-30,y-30,60,60);ctx.restore();return;
  }
  if(id===45||id===47||id===13||id===15){
    const tile=stamp(id,p=>{
      const scale=id===45||id===47,lemon=id===13;
      const c=id===47?'#df32dd':lemon?'#fff23e':scale?'#e31d36':'#ee3545';
      const halo=p.createRadialGradient(0,0,2,0,0,scale?11:16);
      halo.addColorStop(0,scale?c+'a1':'#fff4dcc0');halo.addColorStop(1,c+'00');
      p.fillStyle=halo;p.fillRect(-16,-16,32,32);
      if(scale){
        const edge=new Path2D('M8 0 Q2 -6 -6 -6 L-4 0 L-6 6 Q2 6 8 0Z');
        p.strokeStyle='#470a28';p.lineWidth=1.5;p.stroke(edge);
        p.fillStyle=c;p.fill(edge);
        p.fillStyle=id===47?'#ffe6fe':'#ffd6c9';
        p.fill(new Path2D('M5 0 Q1 -4 -3 -4 L-1 0 L-3 4 Q1 4 5 0Z'));
      }else{
        p.beginPath();p.ellipse(0,0,10.5,4.8,0,0,Math.PI*2);
        p.strokeStyle='#120416';p.lineWidth=2.4;p.stroke();p.fillStyle=c;p.fill();
        p.beginPath();p.ellipse(0,0,8.7,3,0,0,Math.PI*2);
        p.fillStyle=lemon?'#fffbb8':'#fff5ee';p.fill();
      }
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id===18){
    const tile=stamp(id,p=>{
      const g=p.createRadialGradient(0,0,1,0,0,8);
      g.addColorStop(0,'#fff');g.addColorStop(1,'#fb64be00');
      p.fillStyle=g;p.fillRect(-9,-9,18,18);
      p.beginPath();p.ellipse(0,0,5.18,2.8,0,0,Math.PI*2);
      p.strokeStyle='#c875ae';p.lineWidth=1.18;p.stroke();p.fillStyle='#fff7ff';p.fill();
    });
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  if(id>=140)return beam(ctx,id,x,y,u*2,v*2,a);
  if(id>=110&&id<120){
    const tile=stamp(id,p=>spirit(p,id));
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u)-Math.PI/2);
    ctx.globalAlpha*=a;ctx.drawImage(tile,-30,-30,60,60);ctx.restore();return;
  }
  bullet(ctx,id,x,y,Math.atan2(v,u),a);
}
