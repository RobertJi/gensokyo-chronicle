import {castleFigure} from './figures.ts';
import type {Ink} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;
// Supersampled local stamps are rotated at the analytical tangent, without
// rounding the coordinates or quantizing the angle.
const stamps=new Map<number,HTMLCanvasElement>();
function stamp(id:number){
  let tile=stamps.get(id);
  if(tile)return tile;
  tile=document.createElement('canvas');tile.width=tile.height=72;
  const g=tile.getContext('2d')!;
  g.scale(3,3);g.translate(12,12);g.lineJoin='round';
  const oval=(r:number,h:number,c:string)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(0,0,r,h,0,0,2*Math.PI);g.fill();
  };
  if(id===272){
    const glow=g.createRadialGradient(0,0,0,0,0,11);
    glow.addColorStop(0,'white');glow.addColorStop(.23,'#fff9ed');
    glow.addColorStop(.41,'#ff747a');glow.addColorStop(1,'#ff164600');
    g.fillStyle=glow;g.fillRect(-11,-11,22,22);
  }else if(id===200){
    oval(7.4,3.6,'#111041');oval(6.7,3,'#415bfe');oval(4.9,2.05,'#dceaff');oval(3.9,1.65,'white');
  }else if(id===201){
    oval(9,5.2,'#13295c');oval(8.2,4.5,'#15ffff');oval(6.7,3.2,'#defeff');
  }else if(id>=202&&id<=205){
    const [edge,light]=[['#303dcb','#aec7ff'],['#0d945d','#84ff74'],['#0685bb','#57ffff'],['#c51e95','#ff86eb']][id-202];
    const shape=new Path2D('M7.5 0Q3.4 -5.5 -5.5 -5.4Q-8 0 -5.5 5.4Q3.4 5.5 7.5 0Z');
    g.lineWidth=1.25;g.strokeStyle='#19194f';g.stroke(shape);
    g.fillStyle=edge;g.fill(shape);
    g.scale(.91,.89);g.fillStyle=light;g.fill(shape);
    g.scale(.75,.76);g.fillStyle=edge;g.fill(shape);
    g.translate(1.2,0);g.scale(.71,.71);g.fillStyle='white';g.fill(shape);
  }else if(id===206){
    oval(7.3,7.3,'#060834');oval(6.5,6.5,'#2539e8');oval(5.3,5.3,'#5878ff');oval(4.7,4.7,'#fafbff');
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if(id>=140&&id<200)return;
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
  if(id===270){
    ctx.scale(.64,.64);ctx.translate(0,5);
    castleFigure(ctx,'sekibanki',t,false,'head');ctx.restore();return;
  }
  if(id===273){
    ctx.rotate(Math.atan2(v,u)+t*5);ctx.strokeStyle='#fb30fdbf';ctx.lineWidth=3.6;
    for(let j=0;j<4;j++){
      ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(7,1);ctx.quadraticCurveTo(13,6,4,14);ctx.stroke();
    }
    ctx.restore();return;
  }
  if(id===271&&no>=23){
    const flash=ctx.createRadialGradient(0,0,0,0,0,19);
    flash.addColorStop(0,'#ffffff');flash.addColorStop(.22,'#fff8fff9');
    flash.addColorStop(.48,'#ffc8ff6c');flash.addColorStop(1,'#ec7eff00');
    ctx.fillStyle=flash;ctx.fillRect(-19,-19,38,38);ctx.restore();return;
  }
  if(id===271){
    const flash=ctx.createRadialGradient(0,0,0,0,0,22);
    flash.addColorStop(0,'#fff');flash.addColorStop(.24,'#fff4e8f0');
    flash.addColorStop(.48,'#ff715993');flash.addColorStop(1,'#fa174100');
    ctx.fillStyle=flash;ctx.fillRect(-22,-22,44,44);ctx.restore();return;
  }
  ctx.rotate(Math.atan2(v,u));
  ctx.drawImage(stamp(id),-12,-12,24,24);ctx.restore();
}

// Stroke a bent ribbon as a single path. Round joins prevent seams between
// chords, including when the end of a moving beam is still growing.
export function lights(ctx:Pen,visit:(t:number,ink:Ink)=>void,t:number){
  const lines=new Map<number,Path2D>();
  let endX=0,endY=0,last=0;
  visit(t,(id,x,y,u,v)=>{
    if(id<140||id>=200)return;
    let path=lines.get(id);
    if(!path){path=new Path2D();lines.set(id,path)}
    if(id!==last||Math.abs(x-endX)+Math.abs(y-endY)>.01)path.moveTo(2*x,2*y);
    last=id;endX=x+u;endY=y+v;path.lineTo(2*endX,2*endY);
  });
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  for(const [id,path]of lines){
    const w=id===151?6.5:id===150?6.8:2.6;
    if(id===151){
      for(const [width,color]of [[w+10,'#e53bff22'],[w+5,'#ff58cf42'],[w+2,'#ff99d99c'],[w,'#fff4fd'],[w*.72,'#fff']]as const){
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);
      }
      continue;
    }
    for(const [width,color]of [[w+7,'#e5145323'],[w+4,'#ff524f43'],[w+1.8,'#ff718da4'],[w,'#ffcfc5'],[w*.65,'#fffef5']]as const){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);
    }
  }
  ctx.restore();
}
