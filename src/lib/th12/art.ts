import {beam,bullet} from '../th08/art.ts';
import {tau} from './field.ts';
type Pen=CanvasRenderingContext2D;
function crystal(ctx:Pen,x:number,y:number,t:number,a:number){
  ctx.save();
  ctx.translate(x,y);ctx.globalAlpha*=a;ctx.rotate(t);ctx.scale(1.17,1.17);
  ctx.shadowColor='#504eff';ctx.shadowBlur=16;
  const h=ctx.createLinearGradient(-22,-24,21,26);
  h.addColorStop(0,'#effaff');h.addColorStop(.43,'#aaaafa');h.addColorStop(.68,'#555bd8');h.addColorStop(1,'#c3c8ff');
  ctx.strokeStyle='#f3edff';ctx.lineWidth=1.2;ctx.fillStyle=h;
  ctx.beginPath();ctx.moveTo(0,-35);ctx.lineTo(25,0);ctx.lineTo(0,35);ctx.lineTo(-25,0);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.shadowBlur=0;
  for(let i=0;i<2;i++){
    ctx.rotate(Math.PI);
    ctx.beginPath();ctx.moveTo(0,-35);ctx.lineTo(0,0);ctx.lineTo(25,0);ctx.closePath();
    ctx.fillStyle=i?'#ffffff95':'#5f69d099';ctx.fill();
  }
  ctx.beginPath();ctx.moveTo(-16,-7);ctx.lineTo(0,-1);ctx.lineTo(12,-16);
  ctx.lineTo(3,0);ctx.lineTo(11,14);ctx.lineTo(-2,3);ctx.closePath();
  ctx.fillStyle='#fffcffca';ctx.fill();ctx.restore();
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,alpha:number,t:number){
  if(id===200){crystal(ctx,x,y,.8*t+Math.atan2(v,u)*.29,alpha);return}
  if(id>=140){
    beam(ctx,id,x,y,u*2,v*2,alpha);
    return;
  }
  const angle=Math.atan2(v,u);
  if(id>=110&&id<120){
    const color=['#816fff','#71f6ff','#78ffb9','#fff469','#ffd47f','#ff7b80'][id%10]??'#cbbfff';
    const g=ctx.createRadialGradient(x,y,0,x,y,27);
    g.addColorStop(0,'#fff');g.addColorStop(.38,color);g.addColorStop(1,color+'00');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=alpha;
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,27,0,tau);ctx.fill();ctx.restore();
  }
  bullet(ctx,id,x,y,angle,alpha,false,0);
}
