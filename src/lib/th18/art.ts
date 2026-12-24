import {painter as classic} from '../th17/art.ts';
import {tau,type Ink} from '../th17/field.ts';
type Pen=CanvasRenderingContext2D;

/** A bullet shape beyond the common set, registered next to the cards using it. */
export type Sprite={
  /** Hit radius in field units at size 1. 0 makes it a mere light. */
  radius:number,
  /** Drawn once around (0, 0) in field units, pointing right */
  draw?:(g:Pen)=>void,
  /** Half the side of the drawing in field units, 16 by default */
  half?:number,
  /** Follow the heading (default), stay upright, or turn at so many radians a second */
  turn?:'heading'|'none'|number,
  /** Add the light up where sprites overlap */
  light?:boolean,
  /** For ids from 900 up: beam colour, drawn from (x, y) along (u, v) */
  beam?:string,
};
export type Sprites=Record<number,Sprite>;

const beams=new Map<string,HTMLCanvasElement>();
function ray(ctx:Pen,tint:string,x:number,y:number,u:number,v:number,a:number,w:number){
  const length=Math.hypot(u,v);
  if(length<.06||w<=0)return;
  let sprite=beams.get(tint);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.width=8;sprite.height=96;
    const g=sprite.getContext('2d')!,shade=g.createLinearGradient(0,0,0,96);
    for(const [f,c]of [[0,tint+'00'],[.17,tint+'33'],[.3,tint+'d0'],[.38,'#fffafc'],[.5,'#fff'],[.62,'#fffafc'],[.7,tint+'d0'],[.83,tint+'33'],[1,tint+'00']] as const)shade.addColorStop(f,c);
    g.fillStyle=shade;g.fillRect(0,0,8,96);
    beams.set(tint,sprite);
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const r=w*5;ctx.drawImage(sprite,0,-r,length,2*r);ctx.restore();
}
const tiles=new WeakMap<Sprite,HTMLCanvasElement>();
function tile(s:Sprite){
  let c=tiles.get(s);
  if(!c){
    const half=s.half??16,side=Math.min(320,Math.round(half*10));
    c=document.createElement('canvas');c.width=c.height=side;
    const g=c.getContext('2d')!;
    g.translate(side/2,side/2);g.scale(side/2/half,side/2/half);g.lineJoin='round';
    s.draw!(g);tiles.set(s,c);
  }
  return c;
}
export function painter(ctx:Pen,t:number,sprites:Sprites):Ink{
  const common=classic(ctx,t);
  return (id,x,y,u,v,a,size)=>{
    const s=sprites[id];
    if(!s)return common(id,x,y,u,v,a,size);
    if(s.beam)return ray(ctx,s.beam,x,y,u,v,a,size);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(s.light)ctx.globalCompositeOperation='lighter';
    if(typeof s.turn==='number')ctx.rotate((s.turn*t+x*.06)%tau);
    else if(s.turn!=='none')ctx.rotate(Math.atan2(v,u));
    const r=(s.half??16)*size;ctx.drawImage(tile(s),-r,-r,2*r,2*r);ctx.restore();
  };
}
