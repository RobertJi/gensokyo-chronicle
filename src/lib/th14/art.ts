import {cloud} from './thunder.ts';
import {entrances} from './seven.ts';
import {redness,launch} from './wall.ts';
import {core} from './mallet.ts';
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
  }else if(id===232||id===233){
    if(id===232){
      oval(5.1,5.1,'#aaaaff3d');oval(4.45,4.45,'#55539488');oval(3.85,3.85,'#b8b4ec');
      oval(3.35,3.35,'#f8f9ff');oval(2.65,2.65,'white');
    }else{
      oval(4.4,4.4,'#17233e');oval(4,4,'#70ef75');
      oval(3.2,3.2,'#cdffa3');oval(2.45,2.45,'#037637');oval(1.85,1.85,'#043c35');
    }
  }else if(id>=234&&id<=235){
    const blue=id===234;
    const halo=g.createRadialGradient(0,0,0,0,0,12);
    for(const [d,color]of [
      [0,'#ffffff'],[.49,'#ffffff'],[.535,blue?'#cedcff':'#ffe6de'],
      [.59,blue?'#4744e4':'#ef4745'],[.63,blue?'#201869':'#64112b'],
      [.684,blue?'#ffb9cae0':'#b4b2ffe0'],[.762,blue?'#ffe0ebb0':'#e2dcffb0'],
      [.86,blue?'#ff8fb050':'#b48cff50'],[1,'#ffc1fa00']
    ]as const)halo.addColorStop(d,color);
    g.fillStyle=halo;g.fillRect(-12,-12,24,24);
  }else if(id===236){
    const heart=new Path2D('M0 10 C-2 8 -10 2 -10 -4 C-10 -10 -4 -12 0 -7 C4 -12 10 -10 10 -4 C10 2 2 8 0 10 Z');
    g.lineWidth=2.93;g.strokeStyle='#322065';g.stroke(heart);
    g.lineWidth=1.5;g.strokeStyle='#6956bf';g.stroke(heart);
    g.fillStyle='#c9d2ff';g.fill(heart);
    g.scale(.85,.87);g.fillStyle='white';g.fill(heart);
  }else if(id===237||id===238){
    const blue=id===237;
    const blade=new Path2D('M-3 -3.3Q3 -4 10.6 0Q4 3.6 -3 3.3L-4 0Z');
    const metal=g.createLinearGradient(0,-4,0,4);
    metal.addColorStop(0,blue?'#7e6ece':'#565466');
    metal.addColorStop(.28,'#e9eaff');metal.addColorStop(.44,'#fff');
    metal.addColorStop(.77,'#fff');metal.addColorStop(1,blue?'#9080cc':'#a09ca9');
    g.strokeStyle=blue?'#705bde60':'#fff4eb70';g.lineWidth=2.1;g.stroke(blade);
    g.fillStyle=metal;g.fill(blade);
    g.fillStyle=blue?'#5149f9':'#757485';g.fillRect(-10,-1.45,7,2.9);
    g.fillStyle=blue?'#5348e1':'#dedde3';g.fillRect(-5,-3.7,2.1,7.4);
    g.fillStyle=blue?'#9993ff':'#fffefa';g.fillRect(-9,-.67,6,1.34);
  }else if(id===239){
    const shape=new Path2D('M10.5 0 L-2 -5.5 L-4 0 L-2 5.5 Z');
    g.strokeStyle='#6758eb9c';g.lineWidth=2.4;g.stroke(shape);
    g.fillStyle='#453fed';g.fill(shape);
    g.scale(.72,.59);g.fillStyle='#e3eaff';g.fill(shape);
    g.fillStyle='#8888ff';g.fillRect(-10,-1.6,7,3.2);
    g.beginPath();g.arc(-11,0,2.7,0,2*Math.PI);g.lineWidth=2;g.strokeStyle='#8e9bff';g.stroke();
  }else if(id===240){
    oval(10,8,'#ff405142');oval(8,6.6,'#f66962');oval(6.6,4.8,'#ffdfc7');oval(5.1,3.68,'white');
  }else if(id===241||id===242){
    const orb=g.createRadialGradient(0,0,0,0,0,11.5);
    orb.addColorStop(0,'white');orb.addColorStop(.41,'#fffbff');
    orb.addColorStop(.46,id===241?'#c5d0ff':'#ffc4cd');
    orb.addColorStop(.55,id===241?'#5865ff':'#ff2b57');
    orb.addColorStop(.68,id===241?'#4543ffa6':'#ff1847a6');
    orb.addColorStop(1,id===241?'#4e27ff00':'#ff083800');
    g.fillStyle=orb;g.fillRect(-12,-12,24,24);
  }else if(id>=243&&id<=249){
    const color=['#7779ff','#27ecff','#62ec8a','#fff663','#ffae39','#ff4c67','#fb6dfe'][id-243];
    g.fillStyle=color;g.strokeStyle=color;
    g.beginPath();g.moveTo(10,0);g.lineTo(-1,-5.6);g.lineTo(-5,0);g.lineTo(-1,5.6);g.closePath();g.fill();
    g.fillRect(-9,-1.28,6,2.56);
    g.beginPath();g.arc(-8,0,2.42,0,2*Math.PI);g.lineWidth=1.05;g.stroke();
    g.fillStyle='white';g.beginPath();g.moveTo(7,0);g.lineTo(-1,-2.75);g.lineTo(-3,0);g.lineTo(-1,2.75);g.closePath();g.fill();
  }else if(id>=250&&id<=252){
    const color=['#3fff85','#ffe312','#656bff'][id-250];
    const orb=g.createRadialGradient(0,0,1,0,0,11.8);
    orb.addColorStop(0,'#fff');orb.addColorStop(.33,'#fff');
    orb.addColorStop(.43,color+'ed');orb.addColorStop(.57,color+'8e');
    orb.addColorStop(.84,color+'23');orb.addColorStop(1,color+'00');
    g.fillStyle=orb;g.fillRect(-12,-12,24,24);
  }else if(id===277||id===278){
    const hue=id===277?'#ec654f':'#5955ec';
    g.lineCap='round';g.strokeStyle=hue;g.lineWidth=1.45;
    g.beginPath();g.moveTo(3,0);g.lineTo(3,-10.8);
    g.bezierCurveTo(6.6,-7.7,9.2,-5.4,7.6,-3.1);g.stroke();
    oval(5.8,4.3,hue+'5b');oval(5,3.9,hue);oval(4.7,3.45,'#f1e7fe');oval(3.69,3.01,'white');
  }else if(id===253||id===254){
    const drum=new Path2D('M-8.6 -8Q-11 .5 -8.2 8Q0 11.8 8.2 8Q11 .5 8.6 -8Z');
    const wood=g.createLinearGradient(-9,1,9,-1);
    for(const [p,c] of [[0,'#452636'],[.18,'#9a4123'],[.48,'#be6231'],[.8,'#83391f'],[1,'#3f1e26']] as const)wood.addColorStop(p,c);
    g.strokeStyle='#71c8e1';g.lineWidth=1.25;g.stroke(drum);
    g.fillStyle=wood;g.fill(drum);
    for(const y of [-7,7]){
      g.strokeStyle='#643625';g.lineWidth=1.2;
      g.beginPath();g.moveTo(-8.5,y);g.quadraticCurveTo(0,y+4,8.5,y);g.stroke();
      for(let j=-3;j<=3;j++){
        g.fillStyle='#deb467';g.beginPath();g.arc(2.65*j,y+1.8-.18*j*j,.42,0,Math.PI*2);g.fill();
      }
    }
    if(id===254){
      g.lineWidth=.84;g.strokeStyle='#ffead5';
      for(const s of [-1,1]){
        g.beginPath();g.moveTo(-4.9,s*4);g.lineTo(4.9,-s*4);g.stroke();
      }
      oval(4.28,3.48,'#ffefcf');g.fillRect(-2,1.5,4,2.7);
      for(const s of [-1,1]){
        g.fillStyle='#5e2a1f';g.beginPath();g.arc(1.68*s,-.3,1.14,0,Math.PI*2);g.fill();
      }
      g.fillRect(-.56,1,.99,1.3);
    }
    g.translate(0,-8);
    oval(9.3,2.99,'#77c8e4');oval(8.83,2.61,'#fff7e3');oval(7.7,2.24,'#fffcf9');
  }else if(id===255){
    oval(10,5.4,'#ff496a5e');oval(8.8,4.7,'#f87b80');oval(7.4,3.95,'#fff6f4');oval(6.7,3.35,'#fff');
  }else if(id===256){
    oval(10,9,'#ffe44b57');oval(8.3,7.3,'#ffee8e');oval(6.1,5.8,'#fff');
    g.beginPath();g.moveTo(-5,-3);g.bezierCurveTo(-13,-6,-7,-9,-11,-10);
    g.lineWidth=2.5;g.strokeStyle='#ffdf6d';g.stroke();
  }else if(id===257){
    oval(11,11,'#ff384154');oval(8.7,8.7,'#c32231');oval(6.4,6.4,'#ff7981');oval(5,5,'white');
  }else if(id===258){
    const glow=g.createRadialGradient(0,0,0,0,0,11);
    glow.addColorStop(0,'#fff');glow.addColorStop(.58,'#fff');
    glow.addColorStop(.64,'#fff8c5');glow.addColorStop(.71,'#ffe47785');glow.addColorStop(1,'#fff27b00');
    g.fillStyle=glow;g.fillRect(-12,-12,24,24);
  }else if(id===260){
    oval(10.4,5.9,'#ffde5052');oval(8.85,4.75,'#ffe584');oval(7.6,4.2,'#fffac9');oval(6.8,3.7,'#fff');
  }else if(id===261){
    const fire=g.createRadialGradient(0,0,0,0,0,12);
    for(const [p,c]of [[0,'#fff'],[.42,'#fff'],[.48,'#fffcde'],[.56,'#ffe648af'],[.72,'#ffd51346'],[1,'#ffd60000']] as const)fire.addColorStop(p,c);
    g.fillStyle=fire;g.fillRect(-12,-12,24,24);
  }else if(id===262){
    oval(11,11,'#ffef3759');oval(9.2,9.2,'#ffdf48');oval(7.4,7.4,'#ffffb6');oval(6.3,6.3,'#fff');
  }else if(id===264){
    const shape=new Path2D('M-3 -10L3 -5L-2 0L3 4Q-4 1 -1 9');
    for(const [w,c]of [[5.1,'#715322cc'],[3.8,'#d2a332'],[2.4,'#ffffce']] as const){
      g.lineWidth=w;g.strokeStyle=c;g.stroke(shape);
    }
  }else if(id>=265&&id<=268){
    const hue=['#555dff','#ff629e','#ff4439','#ffe74c'][id-265];
    oval(11,6.1,hue+'67');oval(9.45,5.28,hue);
    oval(8.1,4.2,['#93acff','#ffbcd9','#ff9682','#fffcc5'][id-265]);
    oval(5.85,3.18,'#fff');
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  if(id===153||id===154){
    const r=2*Math.hypot(u,v),w=id===153?16:14;
    if(r<.1)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
    const plume=ctx.createLinearGradient(0,-w,0,w);
    for(const [p,c]of [[0,'#ffca1c00'],[.14,'#fff46a'],[.24,'#fffef0'],[.5,'#fff'],[.76,'#fffef0'],[.86,'#fff46a'],[1,'#ffca1c00']]as const)plume.addColorStop(p,c);
    ctx.fillStyle=plume;ctx.beginPath();ctx.moveTo(0,-.57*w);
    ctx.bezierCurveTo(.33*r,-1.37*w,.7*r,-1.28*w,r,0);
    ctx.bezierCurveTo(.7*r,1.28*w,.33*r,1.37*w,0,.57*w);
    ctx.fill();ctx.restore();return;
  }
  if(id>=140&&id<200)return;
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
  if((no===109||no===110)&&(id===219||id===214)){
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.91;
    ctx.drawImage(stamp(id===219?277:278),-14,-16,28,32);
    ctx.restore();return;
  }
  if(id===259){
    ctx.rotate(Math.atan2(v,u)-Math.PI/2);ctx.drawImage(stamp(253),-25,-29,50,58);
    if(no===113){
      const beat=t*30-61.8;
      const distance=Math.abs(beat-Math.max(0,Math.round(beat/40))*40);
      if(distance<9){
        ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=1-distance/9;
        ctx.drawImage(stamp(261),-38,-38,76,76);
      }
    }
    if(no===117){
      const age=t*30-150*Math.floor((key-1)/4000);
      ctx.globalAlpha*=Math.min(1,Math.max(0,(age-60-5*((key-1)%4000))*.15));
      ctx.globalCompositeOperation='lighter';ctx.drawImage(stamp(258),-18,-18,36,36);
    }
    ctx.restore();return;
  }
  if(id===258){
    ctx.globalCompositeOperation='lighter';ctx.drawImage(stamp(258),-21,-21,42,42);
    ctx.restore();return;
  }
  if(id===260){
    ctx.rotate(Math.atan2(v,u));ctx.drawImage(stamp(id),-9.5,-9.5,19,19);ctx.restore();return;
  }
  if(id===261){
    ctx.globalCompositeOperation='lighter';ctx.drawImage(stamp(261),-27,-27,54,54);
    ctx.restore();return;
  }
  if(id===262){
    ctx.drawImage(stamp(262),-8,-8,16,16);ctx.restore();return;
  }
  if(id===263){
    ctx.rotate(key*2.4+t*4);ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle='#16d7ffa1';ctx.lineWidth=3.6;
    ctx.beginPath();ctx.arc(0,0,8,.25,4.78);ctx.stroke();
    ctx.fillStyle='#099cdd68';ctx.fill();ctx.restore();return;
  }
  if(id>=264&&id<=268){
    if(id>264)ctx.rotate(Math.atan2(v,u));
    const r=id===264?12.6:9.65;
    ctx.globalAlpha*=.96;
    ctx.drawImage(stamp(id),-r,-r,2*r,2*r);
    ctx.restore();return;
  }
  if(id===253||id===254){
    ctx.drawImage(stamp(id),-25,-29,50,58);ctx.restore();return;
  }
  if(id===256||id===257){
    if(id===256)ctx.rotate(Math.atan2(v,u));
    const r=id===256?17:11;
    ctx.drawImage(stamp(id),-r,-r,2*r,2*r);
    ctx.restore();return;
  }
  if(id===255){
    ctx.rotate(Math.atan2(v,u));ctx.drawImage(stamp(id),-10,-10,20,20);ctx.restore();return;
  }
  if(id>=243&&id<=252){
    if(id<250){
      ctx.rotate(Math.atan2(v,u));ctx.drawImage(stamp(id),-9,-8.4,18,16.8);
    }else{
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=.89;ctx.drawImage(stamp(id),-30,-30,60,60);
    }
    ctx.restore();return;
  }
  if(id===241){
    const red=redness(no,data,key,t*30);
    const opacity=ctx.globalAlpha;
    if(red<1){
      ctx.globalAlpha=opacity*Math.min(1,2-2*red);
      ctx.drawImage(stamp(241),-30,-30,60,60);
    }
    if(red>0){
      ctx.globalAlpha=opacity*Math.min(1,red*2);
      ctx.drawImage(stamp(242),-30,-30,60,60);
    }
    ctx.restore();return;
  }
  if(id===240){
    ctx.rotate(Math.atan2(v,u));ctx.drawImage(stamp(id),-7,-6,14,12);
    ctx.restore();return;
  }
  if(id===239){
    ctx.rotate(Math.atan2(v,u));ctx.drawImage(stamp(239),-9,-8,18,16);ctx.restore();return;
  }
  if(id===237||id===238){
    ctx.rotate(Math.atan2(v,u));
    if(id===237)ctx.scale(1.12,1.47);
    else ctx.scale(2.6,2.93);
    ctx.drawImage(stamp(id),-12,-12,24,24);
    ctx.restore();return;
  }
  if(id>=234&&id<=236){
    const radius=core(no,id,Math.hypot(u,v));
    const size=radius*(id===236?3.19:3.93);
    if(id===236)ctx.rotate(Math.atan2(-u,v)*.72);
    ctx.drawImage(stamp(id),-size,-size,2*size,2*size);
    ctx.restore();return;
  }
  if(id===276){
    const r=10+22*u;
    ctx.globalCompositeOperation='lighter';ctx.drawImage(stamp(220),-r,-r,2*r,2*r);
    ctx.restore();return;
  }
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
    if(no===119)ctx.scale(1.02,1.45);
    else if(no>=57&&no<=60)ctx.scale(1.1,1.36);
    else if(no>=61&&no<=64)ctx.scale(1,1.25);
    else ctx.scale(1.12,1.12);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=no===119?.96:no>=61&&no<=64?.79:no>=57&&no<=60?.96:.86;
  }
  ctx.drawImage(stamp(id),-12,-12,24,24);ctx.restore();
}

// Stroke a bent ribbon as a single path. Round joins prevent seams between
// chords, including when the end of a moving beam is still growing.
export function lights(ctx:Pen,visit:(t:number,ink:Ink)=>void,t:number){
  const lines=new Map<number,Path2D>(),branches=new Path2D();
  let endX=0,endY=0,last=0;
  visit(t,(id,x,y,u,v,alpha,key)=>{
    if(id<140||id>=200)return;
    if(id===152){
      const q=alpha*Math.sin(key*9.53+.74*Math.sin(6*t-key));
      branches.moveTo(2*x,2*y);
      branches.lineTo(2*x+.61*u-.53*v*q,2*y+.61*v+.53*u*q);
      branches.lineTo(2*x+1.25*u+.32*v*q,2*y+1.25*v-.32*u*q);
      branches.lineTo(2*(x+u),2*(y+v));
      if(key%4===0){
        branches.lineTo(2*x+1.33*u+q*v,2*y+1.33*v-q*u);
        branches.lineTo(2*x+.6*u+q*v,2*y+.6*v-q*u);
      }
    }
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
    if(id===152){
      ctx.globalCompositeOperation='lighter';
      for(const [width,col]of [[12,'#414fff22'],[8,'#4174ff4c'],[5,'#96bfffa8'],[2.6,'#f6fbff']]as const){
        ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke(path);
      }
      ctx.strokeStyle='#bdddffb0';ctx.lineWidth=1.4;ctx.stroke(branches);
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
  if(no===115||no===118){
    const wrath=no===118,f=t*30,age=f%(wrath?150:115);
    const glow=wrath?Math.min(1,age/11,(77-age)/21):Math.min(1,(age+3)/9,(61-age)/11);
    if(glow<=0)return;
    const p=cloud(no,f);
    ctx.save();ctx.translate(2*p.x,2*p.y);
    ctx.globalAlpha*=glow*.73;ctx.globalCompositeOperation='lighter';
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7+f*.05;
      const r=31+1.8*Math.sin(a*5-f*.09);
      const size=12+2*Math.sin(f*.15+j);
      ctx.drawImage(stamp(wrath?252:258),r*Math.cos(a)-size,r*Math.sin(a)-size,size*2,size*2);
    }
    ctx.restore();return;
  }
  if(no>=105&&no<=108){
    const start=entrances(d);
    for(let i=0;i<3;i++){
      const age=t*30-start[i]+18;
      if(age<0)continue;
      const dx=[32,64,80][i];
      for(const sign of [-1,1]){
        ctx.save();ctx.globalAlpha*=Math.min(1,age/12)*.6;
        ctx.translate(192+sign*2*dx,160+16*i);
        ctx.drawImage(stamp(250+i),-29,-29,58,58);
        ctx.scale(.69,.69);castleFigure(ctx,'shinmyoumaru',t+.3*i,false);
        ctx.restore();
      }
    }
    return;
  }
  if(no>=101&&no<=104){
    for(let i=0;i<21;i++){
      const age=t*30-launch(no,d,i).h;
      if(age<0)break;
      if(age>22)continue;
      ctx.save();ctx.translate(192,128);
      const size=50-age*.82;
      ctx.globalAlpha*=Math.min(1,age/8,(22-age)/5);
      const pulse=ctx.createRadialGradient(0,0,0,0,0,size);
      pulse.addColorStop(0,'#ff9292b2');pulse.addColorStop(.7,'#fa453fce');pulse.addColorStop(.83,'#ff2929cf');pulse.addColorStop(1,'#fb142900');
      ctx.fillStyle=pulse;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore();
    }
    return;
  }
  if(no>=97&&no<=100){
    for(let j=0;j<d[1];j++){
      const k=2+6*j;
      if(d[k+5])continue;
      let end=k;
      while(end<2+6*(d[1]-1)&&d[end+11])end+=6;
      const age=t*30-d[k]/50,left=d[end]/50-t*30;
      if(age<=-35||left<=-4)continue;
      const open=Math.min(1,(age+35)/30);
      ctx.save();ctx.translate(192,128);ctx.rotate((d[k+3]/300-90)*Math.PI/180);
      ctx.globalAlpha*=Math.min(1,open*3,(left+4)/6);
      const r=82*(2*open-open*open);
      const pulse=ctx.createRadialGradient(0,0,3,0,0,66);
      pulse.addColorStop(0,'#ffffffb2');pulse.addColorStop(.33,'#e1dff776');pulse.addColorStop(1,'#dbccff00');
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,1);
        ctx.fillStyle=pulse;ctx.translate(r,0);ctx.fillRect(-66,-66,132,132);ctx.translate(-r,0);
        for(let i=no===97?0:-1;i<=(no===97?0:1);i++){
          ctx.drawImage(stamp(238),r-31,i*13-34,62,68);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    return;
  }
  if(no>=93&&no<=96){
    ctx.save();ctx.translate(192,144);ctx.globalAlpha*=Math.min(1,t*3);
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      for(let i=-1;i<=1;i++){
        ctx.drawImage(stamp(238),-5,i*12-32,73,64);
      }
      ctx.restore();
    }
    ctx.restore();return;
  }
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
