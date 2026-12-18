import { type Script, tau } from '../th06/chart.ts';

type Pen = CanvasRenderingContext2D;

// 敌机用金色九尾纹章。每片尾羽都围绕同一枚紫色印心轻摆。
export function foxSeal(ctx: Pen,t: number) {
  ctx.save();
  ctx.translate(0,1.2*Math.sin(t*3.6));
  ctx.lineJoin='round';
  for(let j=-4;j<=4;j++) {
    ctx.save();
    ctx.rotate(j*.515+.045*Math.sin(t*3-j*.56));
    const h=22-1.25*Math.abs(j)+1.2*Math.cos(j+t*2.6);
    const gold=ctx.createLinearGradient(0,0,0,-h);
    gold.addColorStop(0,'#983854');
    gold.addColorStop(.38,'#e67b22');
    gold.addColorStop(.77,'#ffdc5e');
    gold.addColorStop(.81,'#fff6d7');
    gold.addColorStop(1,'white');
    ctx.beginPath();
    ctx.moveTo(0,-2);
    ctx.bezierCurveTo(-8,-10,-2,-h+5,1,-h);
    ctx.bezierCurveTo(3,-h+6,8,-9,0,-2);
    ctx.lineWidth=1.15;
    ctx.strokeStyle='#341337';
    ctx.stroke();
    ctx.fillStyle=gold;
    ctx.fill();
    ctx.restore();
  }
  const seal=new Path2D('M-11 -5 L-4 -2 L0 -7 L4 -2 L11 -5 L8 5 L0 14 L-8 5Z');
  ctx.fillStyle='#40285c';
  ctx.fill(seal);
  ctx.strokeStyle='#fff3c8';
  ctx.lineWidth=1.3;
  ctx.stroke(seal);
  ctx.fillStyle='#ffc867';
  ctx.fill(new Path2D('M-7 1L-3 3L-3 5L-7 3ZM7 1L3 3L3 5L7 3Z'));
  ctx.fillStyle='white';
  ctx.fill(new Path2D('M0 -4L2 0L0 7L-2 0Z'));
  ctx.restore();
}

export function foxField(ctx: Pen,c: Script,t: number) {
  const p=c.boss(t);
  ctx.save();
  ctx.fillStyle='#24081c84';
  ctx.fillRect(0,0,432,504);
  ctx.translate(p.x,p.y);
  const shade=ctx.createRadialGradient(0,0,8,0,0,398);
  shade.addColorStop(0,'#5319366b');
  shade.addColorStop(.58,'#94213972');
  shade.addColorStop(1,'#13071985');
  ctx.fillStyle=shade;
  ctx.fillRect(-490,-520,980,1040);
  ctx.rotate(.21*t);
  ctx.strokeStyle='#ff879629';
  ctx.lineWidth=1.5;
  ctx.beginPath();
  for(let i=0;i<16;i++) {
    ctx.rotate(tau/16);
    ctx.moveTo(-93,-152);
    ctx.lineTo(0,-445);
    ctx.lineTo(93,-152);
    ctx.rect(-99,-99,198,198);
  }
  ctx.stroke();
  ctx.strokeStyle='#ffd5de98';
  ctx.beginPath();
  for(const radius of [162,166,183]) {
    ctx.moveTo(radius,0);ctx.arc(0,0,radius,0,tau);
  }
  for(let i=0;i<72;i++) {
    ctx.rotate(tau/72);
    ctx.moveTo(-6,169);ctx.lineTo(0,180);ctx.lineTo(6,169);
  }
  ctx.stroke();
  ctx.rotate(-t*.87);
  ctx.strokeStyle='#fff5e68f';
  for(let i=0;i<6;i++) {
    ctx.rotate(tau/6);
    ctx.strokeRect(-9,62,18,18);
    ctx.strokeRect(-5,66,10,10);
  }
  ctx.restore();
}
