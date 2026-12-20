import {beam,bullet} from '../th08/art.ts';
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
function almond(p:Pen){
  p.scale(17,9);
  const g=p.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#ffffff');g.addColorStop(.39,'#fffaff');g.addColorStop(.54,'#ffb5ff');
  g.addColorStop(.63,'#fd43dbb3');g.addColorStop(1,'#d8099500');
  p.fillStyle=g;p.fillRect(-1,-1,2,2);
}
function pearl(p:Pen){
  const g=p.createRadialGradient(0,0,0,0,0,19);
  g.addColorStop(0,'#ffffff');g.addColorStop(.46,'#fffcff');g.addColorStop(.6,'#ffe0ee');
  g.addColorStop(.75,'#fa91ad77');g.addColorStop(1,'#ff427700');
  p.fillStyle=g;p.fillRect(-19,-19,38,38);
}
function casing(p:Pen){
  p.beginPath();p.roundRect(-5,-2.65,10.5,5.3,[.7,2.65,2.65,.7]);
  p.strokeStyle='#282261';p.lineWidth=1.65;p.stroke();
  p.fillStyle='#c9ddff';p.fill();p.fillStyle='white';p.beginPath();p.ellipse(1.3,0,3.9,2,0,0,Math.PI*2);p.fill();
  p.fillStyle='#5d6caf';p.fillRect(-4.4,-2.35,1,4.7);
}
function scale(p:Pen){
  const edge=new Path2D('M-5 -5Q3 -4 6 0Q3 4 -5 5L-2 0Z');
  p.strokeStyle='#571029';p.lineWidth=1.6;p.stroke(edge);
  p.fillStyle='#ed3940';p.fill(edge);
  p.strokeStyle='#fff0da';p.lineWidth=1.35;
  p.stroke(new Path2D('M-3.7 -3.7Q2 -2.8 4.3 0Q2 2.8 -3.7 3.7'));
  p.fillStyle='#fff5dd';p.fillRect(-2,-.9,2.8,1.8);
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number){
  if(no<=2&&id===16){
    ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
    ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(stamp(id,almond),-30,-30,60,60);ctx.restore();return;
  }
  if(no<=10&&(id===45||id===68||id===99)){
    ctx.save();ctx.globalAlpha*=a;
    if(id===68)ctx.globalCompositeOperation='screen';
    ctx.translate(x,y);if(id!==68)ctx.rotate(Math.atan2(v,u));
    if(id===99)ctx.scale(1.14,1.12);
    ctx.drawImage(stamp(id,id===45?scale:id===68?pearl:casing),-30,-30,60,60);ctx.restore();return;
  }
  if(id>=140)return beam(ctx,id,x,y,2*u,2*v,a);
  bullet(ctx,id,x,y,Math.atan2(v,u),a);
}
