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
  }else if(id===207){
    oval(7.2,3.7,'#4033a599');oval(6.7,3,'#897fd2');oval(5.5,2.4,'#dbd6ff');oval(4.2,1.85,'#fff');
  }else if(id===208){
    oval(11.8,6.8,'#ff98b33b');oval(10.5,5.35,'#ff336e95');oval(8.6,4.25,'#ff4763');oval(7.6,3.45,'#ffb0bb');oval(6.6,2.8,'#fffdfa');
  }else if(id===209){
    oval(11.75,11.75,'#7560d640');oval(11.1,11.1,'#827bee');oval(10.25,10.25,'#ecebff');oval(9.3,9.3,'#fff');
  }else if(id===210){
    oval(11.8,11.8,'#ff276c25');oval(9.3,9.3,'#ff275853');oval(7.5,7.5,'#ff2337');oval(6,6,'#ffbac0');oval(4.9,4.9,'#fff');
  }else if(id===211){
    oval(11.7,11.7,'#651737');oval(11,11,'#ef6377');oval(10.2,10.2,'#fff6ec');
  }else if(id===212){
    oval(11.9,11.9,'#b008ed3e');oval(9,9,'#bb00ffc5');oval(7.4,7.4,'#e631ff');oval(6.15,6.15,'#ffccff');oval(5,5,'#fffcff');
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if(id>=140&&id<200)return;
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
  if(id===209||id===210){
    if(id===209){
      ctx.scale(1.14,1.14);
      if(a<1){
        ctx.save();
        ctx.rotate(t*4.5+key*1.74);
        ctx.globalAlpha*=1-a;
        ctx.strokeStyle='#8481ff';ctx.lineWidth=2.4;
        ctx.beginPath();ctx.arc(0,0,15,0,4.5);ctx.stroke();
        ctx.restore();
      }
    }
    ctx.drawImage(stamp(id),-12,-12,24,24);ctx.restore();return;
  }
  if(id===274){
    ctx.rotate(Math.atan2(v,u));
    const cone=ctx.createLinearGradient(8,0,178,0);
    cone.addColorStop(0,'#2436ff27');cone.addColorStop(.77,'#4328ffb4');cone.addColorStop(1,'#0f15ff00');
    ctx.fillStyle=cone;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,178,-.375,.375);ctx.fill();
    ctx.fillStyle='#6d66ff55';
    for(let i=-1;i<=1;i++){
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,158,i*.28-.02,i*.28+.02);ctx.fill();
    }
    ctx.restore();return;
  }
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

export function charge(ctx:Pen,no:number,t:number,d:Uint16Array){
  if(no<33||no>40)return;
  const howl=no<=36;
  const offset=howl?d[0]/10:[318,316,245,205][no-37];
  const period=howl?d[1]:[378,367,329,264][no-37];
  const age=((t*30-offset+period+60)%period)-60;
  if(age< -48||age>42)return;
  const q=Math.min(1,(age+48)/38);
  ctx.save();
  ctx.translate(192,howl?144:224);
  const radius=32+q*(howl?114:48);
  const glow=ctx.createRadialGradient(0,0,0,0,0,radius);
  glow.addColorStop(0,howl?'#4633ff89':'#fff8f8cb');
  glow.addColorStop(.58,howl?'#4c2cff81':'#fa30ec94');
  glow.addColorStop(.98,howl?'#704bfe69':'#a20abe00');
  glow.addColorStop(1,'#0000');
  ctx.globalAlpha*=Math.min(1,q*3,Math.max(0,(42-age)/42));
  ctx.fillStyle=glow;ctx.fillRect(-radius,-radius,2*radius,2*radius);
  if(howl){
    ctx.strokeStyle='#4663ff80';ctx.lineWidth=4;
    for(let j=0;j<3;j++){
      ctx.beginPath();ctx.arc(0,0,radius*(.76+j*.12),0,2*Math.PI);ctx.stroke();
    }
  }
  ctx.restore();
}
