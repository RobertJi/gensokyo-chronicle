import { type Script, tau, clamp } from '../th06/chart.ts';
import { templeRed } from './boundaries.ts';

type Pen = CanvasRenderingContext2D;

// 敌机位置用横向隙间和金色菱形瞳孔标记，开合只读演示时间。
export function gapSeal(ctx:Pen,t:number) {
  ctx.save();
  ctx.translate(0,1.1*Math.cos(3*t));
  ctx.rotate(-.08+.056*Math.sin(2.6*t));
  ctx.scale(1,.94+.1*Math.sin(4*t));
  const eye=new Path2D('M-25 0Q0 -20 25 0Q0 20 -25 0Z');
  const shine=ctx.createLinearGradient(0,-11,0,11);
  shine.addColorStop(0,'#b266fd');shine.addColorStop(.4,'#26144b');
  shine.addColorStop(.68,'#0d0527');shine.addColorStop(1,'#88278d');
  ctx.lineWidth=3.6;
  ctx.strokeStyle='#53104d';
  ctx.stroke(eye);
  ctx.fillStyle=shine;
  ctx.fill(eye);
  ctx.lineWidth=1.48;
  ctx.strokeStyle='#ffe4fc';
  ctx.stroke(eye);
  ctx.fillStyle='#ffcc56';
  ctx.fill(new Path2D('M0 -8 L7 0 L0 8 L-7 0 Z'));
  ctx.fillStyle='#351243';
  ctx.fill(new Path2D('M0 -5L2 0L0 5L-2 0Z'));
  for(const dir of [-1,1]){
    ctx.save();
    ctx.scale(dir,1);
    ctx.fillStyle='#fff3db';
    ctx.fill(new Path2D('M9 0Q13 -4.5 17 0Q13 4.5 9 0Z'));
    ctx.fillStyle='#f52769';
    ctx.beginPath(); ctx.arc(13,0,1.6,0,tau);ctx.fill();
    ctx.translate(22,0);ctx.rotate(dir*.09*Math.cos(3*t));
    const knot=new Path2D('M0 0L-4 -9L3 -6L0 0L6 8L-2 7Z');
    ctx.strokeStyle='#fff0e7';ctx.lineWidth=1.45;ctx.stroke(knot);ctx.fill(knot);
    ctx.restore();
  }
  ctx.restore();
}

export function boundaryField(ctx:Pen,c:Script,t:number) {
  const p=c.boss(t);
  ctx.save();
  const closing=c.id==='th07-141' ? clamp((t-c.clear+1.03)*4) : 0;
  ctx.fillStyle='#0e061e9a';
  ctx.fillRect(0,0,432,504);
  if(closing) {
    ctx.fillStyle='rgba(113,0,19,'+closing*.77+')';
    ctx.fillRect(0,0,432,504);
  }
  ctx.translate(p.x,p.y);
  const aura=ctx.createRadialGradient(0,0,24,0,0,276);
  aura.addColorStop(0,'#88377830');
  aura.addColorStop(.49,'#2d174955');
  aura.addColorStop(.67,'#ab5fde3e');
  aura.addColorStop(.76,'#51157b1c');
  aura.addColorStop(1,'#32166d00');
  ctx.fillStyle=aura;ctx.fillRect(-276,-276,552,552);
  if(c.id==='th07-136') {
    const red=templeRed(t);
    const bloom=ctx.createRadialGradient(0,0,8,0,0,100+3*Math.cos(t*8));
    bloom.addColorStop(0,red?'#ffddd7':'#e1e3ff');
    bloom.addColorStop(.32,red?'#ff8c8cfc':'#b1baffeb');
    bloom.addColorStop(.53,red?'#f3344acb':'#6866e391');
    bloom.addColorStop(.73,red?'#c3173957':'#6157e144');
    bloom.addColorStop(1,red?'#b9163300':'#6d57e100');
    ctx.fillStyle=bloom;ctx.fillRect(-104,-104,208,208);
  }
  ctx.rotate(.18*t);
  ctx.strokeStyle='#ae77cd44';
  ctx.lineWidth=1.25;
  ctx.beginPath();
  for(let i=0;i<8;i++) {
    ctx.rotate(tau/8);
    ctx.moveTo(0,188);
    ctx.bezierCurveTo(-200,57,-196,-73,0,-185);
    ctx.bezierCurveTo(77,-67,142,46,0,188);
  }
  ctx.stroke();
  ctx.strokeStyle='#ecd4ff78';
  ctx.beginPath();
  for(const r of [165,179,184]) {
    ctx.moveTo(r,0);ctx.arc(0,0,r,0,tau);
  }
  for(let j=0;j<64;j++) {
    ctx.rotate(tau/64);
    ctx.moveTo(0,179);ctx.lineTo(6,172);ctx.lineTo(0,165);ctx.lineTo(-6,172);ctx.closePath();
  }
  ctx.stroke();
  ctx.rotate(-.87*t);
  ctx.lineWidth=1.62;
  for(let j=0;j<6;j++) {
    ctx.rotate(tau/6);ctx.save();
    ctx.translate(0,74);ctx.rotate(t*.74);
    ctx.strokeRect(-9,-9,18,18);ctx.rotate(.78);ctx.strokeRect(-6,-6,12,12);
    ctx.restore();
  }
  ctx.restore();
}
