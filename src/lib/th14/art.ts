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
  if(id>=213&&id<=219){
    const [rim,color,highlight]=[
      ['#472331','#c2a82e','#fffbb1'],['#1a1642','#5254dd','#b3cdff'],
      ['#451027','#e0394f','#ffac9a'],['#3a1556','#c441e9','#efadff'],
      ['#132d56','#279bce','#c5ffff'],['#193a25','#4da756','#c1ff83'],
      ['#4c1f12','#ee8a33','#fffbb0']
    ][id-213];
    const stem=new Path2D('M3.2 .2 L3.2 -10 Q4.1 -8.1 7.1 -6.5 Q10 -4.9 8.1 -1.7 Q8.5 -4.1 5.8 -5.5 L3.5 -6.9');
    g.lineCap='round';
    for(const [w,c]of [[3.7,rim],[2.7,color],[1.48,highlight]]as const){
      g.lineWidth=w;g.strokeStyle=c;g.stroke(stem);
    }
    g.rotate(-.48);
    oval(6,5,rim);oval(5.5,4.55,color);oval(4.9,4.03,highlight);oval(4.33,3.73,'#fff');
  }else if(id===272){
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
  }else if(id===220||id===221){
    const bright=id===221;
    const wash=g.createRadialGradient(0,0,1,0,0,11.7);
    wash.addColorStop(0,'#fff');wash.addColorStop(.57,bright?'#ffbcae':'#bbdbff');
    wash.addColorStop(.78,bright?'#ff533d':'#5b6be2');wash.addColorStop(1,bright?'#ff2c3200':'#575efe00');
    g.fillStyle=wash;g.fillRect(-12,-12,24,24);oval(6.8,6.6,'white');
  }else if(id===222){
    const shape=new Path2D('M-2 -9 L2 -5 L-2 -.5 L2 3 Q-6 2 -1 8');
    for(const [w,c]of [[5.2,'#352f87'],[3.8,'#8d9dff'],[2.6,'white']]as const){
      g.lineWidth=w;g.strokeStyle=c;g.stroke(shape);
    }
  }else if(id===223){
    oval(11.1,5.9,'#ff264690');oval(10.3,5.3,'#f32651');oval(9.2,4.6,'#ff9384');
    oval(8,4,'#ffe7cc');oval(6.4,3.3,'#fff');
  }else if(id===224){
    const glow=g.createRadialGradient(0,0,0,0,0,12);
    glow.addColorStop(0,'#ffffff');glow.addColorStop(.48,'#fff5ff');
    glow.addColorStop(.59,'#e571ff');glow.addColorStop(.77,'#bc19ffb6');glow.addColorStop(1,'#c002fd00');
    g.fillStyle='#ef46fdac';g.fill(new Path2D('M-7 0Q-8 -4 -4 -11L-3 -7Q1 -8 1 -12Q4 -9 4 -6L7 -8Q9 -4 6 1Z'));
    g.fillStyle=glow;g.fillRect(-12,-12,24,24);oval(6.4,6.4,'#fffcff');
  }else if(id>=225&&id<=230){
    const color=['#ff4e64','#ec61ff','#657bff','#70edff','#98ff9d','#ffdc68'][id-225];
    const halo=g.createRadialGradient(0,0,1.4,0,0,8.2);
    halo.addColorStop(0,color+'ab');halo.addColorStop(1,color+'00');
    g.fillStyle=halo;g.fillRect(-9,-9,18,18);
    const tail=g.createLinearGradient(-11,0,6,0);
    tail.addColorStop(0,color+'00');tail.addColorStop(.42,color+'d0');tail.addColorStop(1,'white');
    g.fillStyle=tail;g.fillRect(-11,-1.24,12,2.48);
    const point=new Path2D('M5.7 0L-.5 4.7L-2 1.8L-6 0L-2 -1.8L-.5 -4.7Z');
    g.fillStyle=color;g.fill(point);
    g.scale(.82,.75);g.fillStyle='#fffefc';g.fill(point);
    g.fillStyle='white';g.fillRect(-4,-.55,6,1.1);
  }else if(id===231){
    oval(6.5,4.4,'#ff5f5c6c');oval(5.5,3.4,'#ffe3d8');oval(4.8,2.7,'#a42d38');
    oval(3.9,1.78,'#ff8070');oval(3.5,.92,'#ffefe6');
  }else if(id===275){
    const halo=g.createRadialGradient(0,0,1,0,0,12);
    halo.addColorStop(0,'#fff6dc');halo.addColorStop(.31,'#ffa09bb0');
    halo.addColorStop(.7,'#ff93704d');halo.addColorStop(1,'#ff8b7c00');
    g.fillStyle=halo;g.fillRect(-12,-12,24,24);
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if(id>=140&&id<200)return;
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
  if(id===220){
    ctx.save();
    ctx.rotate(Math.sin(t*5+key*3.41)*.28);
    ctx.lineWidth=3.8;ctx.lineCap='round';ctx.strokeStyle=u>.5?'#ffc2ab':'#c8e2ff';
    ctx.beginPath();ctx.moveTo(1,-4);ctx.bezierCurveTo(7,-13,-6,-8,0,-18);ctx.stroke();
    ctx.restore();
    ctx.drawImage(stamp(220),-12,-12,24,24);
    if(u>0){
      ctx.save();ctx.globalAlpha*=u;ctx.drawImage(stamp(221),-12,-12,24,24);ctx.restore();
    }
    if(v>0){
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=v;
      const r=12+v*10;ctx.drawImage(stamp(u>.5?221:220),-r,-r,2*r,2*r);
    }
    ctx.restore();return;
  }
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
  if(id===273&&no>=73){
    const r=9+a*15;
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(stamp(224),-r,-r,2*r,2*r);
    ctx.restore();return;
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
  if(id===231){
    const r=Math.hypot(x-192,y-192)*.5;
    const intensity=Math.max(0,1-Math.abs(r-32)/8,1-Math.abs(r-86)/10);
    ctx.rotate(Math.atan2(v,u));
    ctx.drawImage(stamp(id),-12,-12,24,24);
    if(intensity>0){
      ctx.globalAlpha*=(r<60?.36:.56)*intensity;
      ctx.drawImage(stamp(275),-18,-18,36,36);
    }
    ctx.restore();return;
  }
  if(id>=225&&id<=230){
    const edge=Math.min(x,384-x,y,448-y);
    const k=id===225?Math.max(0,1-Math.abs(y-180)/26):Math.max(0,1-Math.abs(edge+1)/23);
    if(k>0){
      const r=7+9*k;
      const halo=ctx.createRadialGradient(0,0,0,0,0,r);
      halo.addColorStop(0,'white');halo.addColorStop(.38,'#fffbffaa');
      halo.addColorStop(.72,['#ff8a90','#fe87fc','#84a1ff','#80ecff','#aaffc2','#fff185'][id-225]+'8f');
      halo.addColorStop(1,'#fff0');
      ctx.save();ctx.globalAlpha*=k;ctx.fillStyle=halo;ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();
    }
    ctx.scale(1.06,1.06);
  }
  if(id===224){
    ctx.save();ctx.translate(0,-4);ctx.rotate(.34*Math.sin(t*10+key));
    ctx.fillStyle='#d936ffbf';ctx.fill(new Path2D('M-5 1Q-6 -5 0 -12Q-1 -7 3 -7L4 -10Q7 -6 4 1Z'));
    ctx.restore();
  }else if(id===222)ctx.scale(1.04,1.04);
  else if(id<213||id>219)ctx.rotate(Math.atan2(v,u));
  else{
    if(no>=57&&no<=60)ctx.scale(1.1,1.36);
    else if(no>=61&&no<=64)ctx.scale(1,1.25);
    else ctx.scale(1.12,1.12);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=no>=61&&no<=64?.79:no>=57&&no<=60?.96:.86;
  }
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
    if(id>=142&&id<=144){
      const [halo,core]=id===142?['#ffae40','#ffe8b9']:id===143?['#ff354e','#ff859a']:['#6c59ff','#b2a6ff'];
      for(const [width,col]of [[9,halo+'36'],[6,halo+'73'],[4.4,core],[2.6,id===142?'#fffcf8':id===143?'#ffe3ee':'#f0e7ff']]as const){
        ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke(path);
      }
      continue;
    }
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
  if(no>=49&&no<=52){
    const w=Math.floor(t*30/d[2]),h=t*30-w*d[2];
    if(h>61)return;
    const color=no<=50?'#ffc642':'#fe677c';
    const r=31+4*Math.sin(t*18);
    ctx.save();
    ctx.translate(2*(d[0]+(w?Math.sin(w*2.42)*10:0)),2*(d[1]+(w?Math.sin(w*1.8)*6:0)));
    const glow=ctx.createRadialGradient(0,0,0,0,0,r);
    glow.addColorStop(0,'#fff');glow.addColorStop(.38,'#fff8df');
    glow.addColorStop(.55,color+'cc');glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;ctx.globalAlpha*=Math.min(1,h/5,(61-h)/15);
    ctx.fillRect(-r,-r,2*r,2*r);ctx.restore();return;
  }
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
