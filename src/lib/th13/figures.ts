import {figure} from '../th06/figures';
import {shipFigure} from '../th12/figures';
import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;

export function spiritFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  if(owner==='nue'||owner==='kogasa')return shipFigure(ctx,owner,t,poster);
  if(poster)ctx.scale(1.63,1.63);
  glow(ctx,32,'#78d5ffac');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#adf0ffbb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
  if(owner==='yuyuko')return figure(ctx,owner,t);
}
