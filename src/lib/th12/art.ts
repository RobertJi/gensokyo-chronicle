import {wake} from './murasa.ts';
import {extraMark} from './saucer.ts';
import {perfumeWing,curvedBlade,charm,star} from './aureole.ts';
import {feather,gleam,laser,rod} from './light.ts';
import {punch,spike} from './cloud.ts';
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
const trainTiles=new Map<number,HTMLCanvasElement>();
function trainMark(ctx:Pen,id:number,x:number,y:number,angle:number,alpha:number){
  let tile=trainTiles.get(id);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=80;
    const p=tile.getContext('2d')!;
    p.translate(40,40);p.scale(2.5,2.5);
    if(id===45){
      const g=p.createRadialGradient(1,0,1,0,0,14);
      g.addColorStop(0,'#ff685dba');g.addColorStop(.6,'#f71d424d');g.addColorStop(1,'#bc082300');
      p.fillStyle=g;p.fillRect(-14,-14,28,28);
      p.lineJoin='round';p.lineWidth=1.3;
      p.fillStyle='#e4213a';p.strokeStyle='#ff8681';
      const wing=new Path2D('M-6 -5.5Q3 -5.5 6.5 0Q3 5.5 -6 5.5L-2.4 0Z');
      p.stroke(wing);p.fill(wing);
      p.fillStyle='#fff5ce';p.fill(new Path2D('M-1 -2.3Q2 -2.4 5 0Q2 2.4 -1 2.3L.5 0Z'));
    }else{
      const color=id===50?'#686aff':'#64dfff';
      p.shadowColor=color;p.shadowBlur=7;
      p.fillStyle=color;p.fillRect(-8,-6.3,16,12.6);p.shadowBlur=0;
      p.strokeStyle='#e5faff';p.lineWidth=1.25;p.strokeRect(-6.5,-5,13,10);
      p.fillStyle=id===50?'#4845a4':'#3e84ad';p.fillRect(-4.5,-3.4,9,6.8);
      p.fillStyle='#bbf7ff';p.fillRect(-1,-1,2,2);
    }
    trainTiles.set(id,tile);
  }
  ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(angle);
  ctx.drawImage(tile,-16,-16,32,32);ctx.restore();
}
function parasol(ctx:Pen,x:number,y:number,t:number,a:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(t*.92);ctx.scale(.9,.9);ctx.globalAlpha*=a;
  const g=ctx.createRadialGradient(-4,-6,1,0,0,29);
  g.addColorStop(0,'#fff9d2');g.addColorStop(.29,'#ecaba3');g.addColorStop(.6,'#623744');g.addColorStop(1,'#16142c');
  ctx.beginPath();ctx.arc(0,0,26,0,tau);ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle='#fdd5ad';ctx.lineWidth=1.4;ctx.stroke();
  for(let j=0;j<12;j++){
    ctx.rotate(tau/12);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(26,0);ctx.lineTo(23,7);ctx.closePath();
    ctx.fillStyle='#26091a5e';ctx.fill();ctx.strokeStyle='#ffd19a92';ctx.lineWidth=.9;ctx.stroke();
  }
  ctx.beginPath();ctx.arc(0,0,4,0,tau);ctx.fillStyle='#ffc565';ctx.fill();ctx.restore();
}
let pollen:HTMLCanvasElement|undefined;
function pink(ctx:Pen,x:number,y:number,a:number){
  if(!pollen){
    pollen=document.createElement('canvas');pollen.width=pollen.height=48;
    const brush=pollen.getContext('2d')!;
    const g=brush.createRadialGradient(24,24,2,24,24,24);
    g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffedff');g.addColorStop(.39,'#fe99ff');
    g.addColorStop(.51,'#fc64d796');g.addColorStop(1,'#ee43ee00');
    brush.fillStyle=g;brush.fillRect(0,0,48,48);
  }
  const prev=ctx.globalAlpha;
  ctx.globalAlpha=prev*a;ctx.drawImage(pollen,x-11,y-11,22,22);ctx.globalAlpha=prev;
}
let anchorTile:HTMLCanvasElement|undefined;
function anchor(ctx:Pen,x:number,y:number,u:number,v:number,a:number,tail:number){
  if(!anchorTile){
    anchorTile=document.createElement('canvas');anchorTile.width=anchorTile.height=256;
    const c=anchorTile.getContext('2d')!;
    c.translate(128,128);c.scale(2,2);
    const g=c.createRadialGradient(0,2,3,0,0,58);
    g.addColorStop(0,'#fff');g.addColorStop(.58,'#fffafe');
    g.addColorStop(.68,'#0063f7');g.addColorStop(.78,'#3143deae');g.addColorStop(1,'#284cfa00');
    c.fillStyle=g;c.fillRect(-61,-61,122,122);
    const p=new Path2D('M-6 -19A8 8 0 1 1 6 -19L6 -11H24V-1H6V22L22 13L16 11L33 3L32 22L27 19Q18 33 0 38Q-18 33 -27 19L-32 22L-33 3L-16 11L-22 13L-6 22V-1H-24V-11H-6Z');
    c.lineJoin='round';c.strokeStyle='#9dffad';c.lineWidth=6;c.stroke(p);
    const b=c.createLinearGradient(0,-36,0,35);
    b.addColorStop(0,'#027abf');b.addColorStop(.62,'#03c5ee');b.addColorStop(1,'#165ad5');
    c.fillStyle=b;c.fill(p);c.strokeStyle='#359bdd';c.lineWidth=1.8;c.stroke(p);
  }
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u)-Math.PI*.5);
  if(tail>1){
    const g=ctx.createLinearGradient(-20,0,20,0);
    for(const [p,c] of [[0,'#362bf000'],[.2,'#2450eeb7'],[.35,'#5d96fdf4'],[.49,'#ebfbff']] as const){
      g.addColorStop(p,c);g.addColorStop(1-p,c);
    }
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-16,-tail*.72);
    ctx.quadraticCurveTo(0,-tail*1.27,16,-tail*.72);ctx.lineTo(20,0);ctx.fill();
    ctx.save();ctx.shadowColor='#67a6ff';ctx.shadowBlur=11;
    ctx.strokeStyle='#fff7ff';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,-tail*.68,11,tail*.37,0,0,tau);ctx.stroke();ctx.restore();
  }
  ctx.drawImage(anchorTile,-64,-64,128,128);ctx.restore();
}
let waterTile:HTMLCanvasElement|undefined;
function water(ctx:Pen,x:number,y:number,a:number){
  if(!waterTile){
    waterTile=document.createElement('canvas');waterTile.width=waterTile.height=48;
    const c=waterTile.getContext('2d')!;
    const g=c.createRadialGradient(24,24,2,24,24,23);
    g.addColorStop(0,'#fff');g.addColorStop(.2,'#eafdff');g.addColorStop(.47,'#65e7ff');g.addColorStop(.61,'#428effa5');g.addColorStop(1,'#3665fa00');
    c.fillStyle=g;c.beginPath();c.moveTo(24,0);c.bezierCurveTo(52,33,35,44,24,44);
    c.bezierCurveTo(13,44,-4,33,24,0);c.fill();
  }
  const prev=ctx.globalAlpha;ctx.globalAlpha*=a;
  ctx.drawImage(waterTile,x-8,y-9,16,18);ctx.globalAlpha=prev;
}
const drops:HTMLCanvasElement[]=[];
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,alpha:number,t:number){
  if(no<=2&&id===147)return rod(ctx,x,y,u*2,v*2,alpha);
  if(no>=3&&no<=6&&id>=110&&id<120)return feather(ctx,x,y,u,v,alpha,id===113);
  if(no>=101)return extraMark(ctx,no,id,x,y,u,v,alpha,t);
  if(no>=78&&no<=100){
    if(id===6)return pink(ctx,x,y,alpha);
    if(id===39)return perfumeWing(ctx,x,y,u,v,alpha);
    if(id===163)return curvedBlade(ctx,x,y,u,v,alpha);
    if(id>=140)return laser(ctx,no,id,x,y,u*2,v*2,alpha);
    if(id===0)return gleam(ctx,no,0,x,y,alpha);
    if(no>=97)return charm(ctx,id,x,y,u,v,alpha);
    if(id===130)return star(ctx,x,y,alpha,t);
    if(id===60)return perfumeWing(ctx,x,y,u,v,alpha,12);
    if(id===135)return bullet(ctx,id,x,y,0,alpha,false,0);
    if(id===68)return bullet(ctx,id,x,y,0,alpha,false,68);
  }
  if(no>=58&&no<=77){
    if(id>=140)return laser(ctx,no,id,x,y,u*2,v*2,alpha);
    if(id===43){
      ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=alpha;
      ctx.fillStyle='#ffea50';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-5.4);ctx.lineTo(-2,0);ctx.lineTo(-5,5.4);ctx.closePath();ctx.fill();
      ctx.fillStyle='#fffabc';ctx.fillRect(-1,-1.5,5,3);ctx.restore();return;
    }
    if(id<10||id>=110&&id<120)return gleam(ctx,no,id,x,y,alpha);
  }
  if(id===204){
    const f=t*30;
    const length=no<=46?wake(no,f):99*Math.sin(Math.PI*Math.min(1,(f%[145,155,154,132][no-51])/63));
    if(no<=46){
      ctx.save();ctx.translate(x,y);ctx.scale(1.23,1.23);
      anchor(ctx,0,0,u,v,alpha,length/1.23);
      ctx.restore();return;
    }
    return anchor(ctx,x,y,u,v,alpha,length);
  }
  if(no>=43&&no<=54&&(id===0||id===1)){
    const prev=ctx.globalAlpha;
    ctx.globalAlpha*=alpha;
    if(!drops[id]){
      const tile=document.createElement('canvas');tile.width=tile.height=40;
      const pen=tile.getContext('2d')!;
      const g=pen.createRadialGradient(20,20,3,20,20,20);
      g.addColorStop(0,'#ffffff');g.addColorStop(.27,'#d9fbff');
      g.addColorStop(.46,id?'#64ecff':'#7db3ff');g.addColorStop(1,id?'#2ad6fc00':'#545fff00');
      pen.fillStyle=g;pen.fillRect(0,0,40,40);drops[id]=tile;
    }
    const r=no<=46?(id?7.4:11.5):14;
    ctx.drawImage(drops[id],x-r,y-r,r*2,r*2);ctx.globalAlpha=prev;return;
  }
  if(no>=47&&no<=50&&id===11)return water(ctx,x,y,alpha);
  if(id===202||id===203)return punch(ctx,x,y,u,v,alpha,id===203);
  if(id===201){parasol(ctx,x,y,t,alpha);return}
  if(id===200){crystal(ctx,x,y,.8*t+Math.atan2(v,u)*.29,alpha);return}
  if(id>=140){
    if(no>=39&&no<=42)return spike(ctx,x,y,u*2,v*2,alpha);
    beam(ctx,id,x,y,u*2,v*2,alpha);
    return;
  }
  const angle=Math.atan2(v,u);
  if(no>=39&&no<=42&&id===116){
    const g=ctx.createRadialGradient(x,y,13,x,y,44);
    g.addColorStop(0,'#ffffff');g.addColorStop(.37,'#fff7fc');g.addColorStop(1,'#ff62b100');
    ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=g;ctx.fillRect(x-44,y-44,88,88);ctx.restore();
    return;
  }
  if(id>=110&&id<120){
    const color=['#816fff','#71f6ff','#78ffb9','#fff469','#ffd47f','#ff7b80'][id%10]??'#cbbfff';
    const g=ctx.createRadialGradient(x,y,0,x,y,27);
    g.addColorStop(0,'#fff');g.addColorStop(.38,color);g.addColorStop(1,color+'00');
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=alpha;
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,27,0,tau);ctx.fill();ctx.restore();
  }
  if(no>=23&&no<=26&&(id===45||id===51||id===50))return trainMark(ctx,id,x,y,angle,alpha);
  if(no>=11&&no<=42&&id===6)return pink(ctx,x,y,alpha);
  bullet(ctx,id,x,y,angle,alpha,false,0);
}
