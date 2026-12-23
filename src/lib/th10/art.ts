import {beam,sn,tau,type Ink} from './field.ts';
type Pen=CanvasRenderingContext2D;
const stamps=new Map<number,HTMLCanvasElement>();
const auras=new Map<number,HTMLCanvasElement>();
// Glow colours for the no-hit marks 83 to 89
const halo:Record<number,string>={83:'#b46bff',84:'#ffd45c',85:'#b07cff',86:'#6dff9c',87:'#7bff9f',88:'#7deaff',89:'#eef4ff'};
const colors=['#ff4459','#697aff','#61f4ff','#79f994','#eb80ff','#ffde59','#fff7e1','#b381ff'];
// Charms and husks are pastel where the plain bullets are vivid
const pastel=['#ff8d7c','#8492ff','#7fd9f2','#92dba0','#d996f4','#ffe768','#f4f4ff','#b99aff'];
// Water and fire bullets carry an additive glow: overlapping ones burn white
function aura(id:number){
  let tile=auras.get(id);
  if(tile)return tile;
  tile=document.createElement('canvas');tile.width=tile.height=64;
  const g=tile.getContext('2d')!,c=colors[id%10],bloom=g.createRadialGradient(32,32,0,32,32,32);
  for(const [s,a] of [[0,'ff'],[.36,'f0'],[.5,'8c'],[.7,'30'],[1,'00']] as const)bloom.addColorStop(s,c+a);
  g.fillStyle=bloom;g.fillRect(0,0,64,64);
  auras.set(id,tile);
  return tile;
}
function stamp(id:number){
  const cached=stamps.get(id);
  if(cached)return cached;
  const tile=document.createElement('canvas');
  tile.width=tile.height=128;
  const g=tile.getContext('2d')!,c=colors[id%10],kind=Math.floor(id/10);
  g.translate(64,64);g.scale(4,4);g.lineJoin='round';
  function oval(x:number,y:number,r:number,h:number,fill:string|CanvasGradient){
    g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill();
  }
  function path(d:string,scale:number,fill:string,stroke?:string){
    const p=new Path2D(d);g.save();g.scale(scale,scale);
    if(stroke){g.lineWidth=.79;g.strokeStyle=stroke;g.stroke(p)}
    g.fillStyle=fill;g.fill(p);g.restore();
  }
  function glow(r:number){
    const bloom=g.createRadialGradient(0,0,0,0,0,r);
    for(const [s,color] of [[0,'#fff'],[.32,c+'e1'],[.57,c+'7e'],[.8,c+'25'],[1,c+'00']] as const)bloom.addColorStop(s,color);
    oval(0,0,r,r,bloom);
  }
  const dark='#240f32';
  if(id===18){
    // Warm rice with a soft red edge. Leave the ends visible when two
    // adjacent grains point in opposite directions at a turn.
    g.scale(.9,.45);
    const rice=g.createRadialGradient(.42,0,0,0,0,5);
    rice.addColorStop(0,'#fff1e9');rice.addColorStop(.42,'#ffe1d9');
    rice.addColorStop(.59,'#ffb3b0');rice.addColorStop(.72,'#ff757de8');
    rice.addColorStop(.87,'#ff415853');rice.addColorStop(1,'#e8274100');
    oval(0,0,5,5,rice);
  }else if(id===117){
    const pearl=g.createRadialGradient(0,0,0,0,0,16);
    pearl.addColorStop(0,'#36156098');pearl.addColorStop(.45,'#7a2bbeae');
    pearl.addColorStop(.63,'#d789ff');pearl.addColorStop(.8,'#fff');
    pearl.addColorStop(.89,'#fffaff');pearl.addColorStop(1,'#bc86ff00');
    oval(0,0,16,16,pearl);
  }else if(id===81||id===82){
    const bloom=g.createRadialGradient(0,0,0,0,0,15);
    const stops=id===81?['#633affed','#4522ffdc','#4017f575','#2819e600']
      :['#ffebeb','#ffbcc2','#fc405abf','#ff193600'];
    [0,.29,.63,1].forEach((s,i)=>bloom.addColorStop(s,stops[i]));
    oval(0,0,15,15,bloom);
  }else if(halo[id]){
    const bloom=g.createRadialGradient(0,0,0,0,0,15);
    [['#ffffff',0,'f2'],['#ffffff',.3,'d8'],[halo[id],.56,'a8'],[halo[id],.8,'40'],[halo[id],1,'00']].forEach(([shade,at,a])=>bloom.addColorStop(Number(at),`${shade}${a}`));
    oval(0,0,15,15,bloom);
  }else if(kind===8){
    glow(15.5);oval(0,0,7.5,7.5,'#ff203878');oval(0,0,4,4,'#ff8a9fbd');
  }else if(kind===1){
    const d='M3.52 0Q.3 -3.75 -3.5 0Q.3 3.75 3.52 0Z';
    path(d,.98,c,dark+'b0');path(d,.72,'#fff');
  }else if(kind===2){
    const d='M3.46 0Q.8 -3.8 -2.9 -3.25L-1.97 0L-2.9 3.25Q.8 3.8 3.46 0';
    path(d,1,c,dark);
    if(id%10===5)path(d,.5,'#fff6b0');
    else{path(d,.76,'#fff');path(d,.43,c);path(d,.23,'#fff')}
  }else if(kind===3){
    glow(8.5);
    path('M2 3Q-2 6 -7 1L-5 1Q-7 -2 -10 -3Q-5 -3 -4 -2L-7 -5Q-2 -4 2 -3Q6 0 2 3',1,c+'d8');
    oval(0,0,4.04,4.04,c);oval(.3,0,3,3,'#fff');
  }else if(kind===4){
    const p=pastel[id%10];
    g.fillStyle='#1c0f33c0';g.fillRect(-3.85,-3.1,7.7,6.2);
    g.fillStyle='#ffffffd8';g.fillRect(-3.6,-2.85,7.2,5.7);
    g.fillStyle=p;g.fillRect(-3.15,-2.4,6.3,4.8);
    g.strokeStyle='#3a1650a0';g.lineWidth=.62;
    g.beginPath();g.moveTo(-1.3,-1.1);g.lineTo(1.2,1.1);g.moveTo(1.2,-1.1);g.lineTo(-1.3,1.1);g.moveTo(-1.6,0);g.lineTo(1.6,0);g.stroke();
  }else if(kind===13){
    // Husks and petals: a clear rim round a white kernel
    const p=pastel[id%10],kernel=g.createRadialGradient(.4,0,0,.4,0,3.9);
    kernel.addColorStop(0,'#fff');kernel.addColorStop(.4,'#ffffffe0');kernel.addColorStop(1,'#ffffff00');
    oval(0,0,5.15,2.9,dark+'90');oval(0,0,4.9,2.65,p);
    g.save();g.scale(1,.54);oval(.4,0,3.9,3.9,kernel);g.restore();
  }else if(kind===12){
    oval(0,0,2.7,2.7,dark+'a0');oval(0,0,2.45,2.45,['#ff9d8c','#8d9bff','#8fe9ff','#9ff0ae','#e9a4ff','#ffe77a','#dfe3ff'][id%10]);oval(0,0,1.75,1.75,'#fff');
  }else if(kind===7){
    // A bead with a dark eye
    oval(0,0,2.75,2.75,c+'50');oval(0,0,2.35,2.35,c);oval(0,0,1.15,1.15,'#0b1036');
  }else if(id===107){
    // The columns of 創符: long grains, rosy in front and violet behind
    const rim=g.createLinearGradient(-4.6,0,4.6,0);
    rim.addColorStop(0,'#a79bff');rim.addColorStop(.45,'#f3a6c4');rim.addColorStop(1,'#ff8f86');
    oval(0,0,4.6,1.75,dark+'b0');oval(0,0,4.3,1.5,rim);oval(.3,0,3,.78,'#fff');
  }else if(kind===16){
    // A drop of water with a dark eye near its round head
    const drop=g.createLinearGradient(-9,0,4,0);
    drop.addColorStop(0,c+'00');drop.addColorStop(.35,c+'c0');drop.addColorStop(.7,'#f4fffb');drop.addColorStop(1,'#fff');
    path('M4.4 0Q4.2 2.4 1.6 2.5Q-3.4 2.2 -9 0Q-3.4 -2.2 1.6 -2.5Q4.2 -2.4 4.4 0Z',1,'#ffffff00',c+'90');
    path('M4.4 0Q4.2 2.4 1.6 2.5Q-3.4 2.2 -9 0Q-3.4 -2.2 1.6 -2.5Q4.2 -2.4 4.4 0Z',1,drop as unknown as string);
    oval(1.7,0,1.25,1.15,id%10===3?'#24a45e':'#2a8fc4');
  }else if(kind===18){
    for(const [r,fill] of [[3.95,dark],[3.6,c]] as const)for(let j=0;j<6;j++){
      const a=j*tau/6;oval(2.35*Math.cos(a),2.35*Math.sin(a),r-2.1,r-2.1,fill);
    }
    oval(0,0,2.6,2.6,c);oval(0,0,2.1,2.1,'#f2fff6');
  }else if(kind===10){
    // A knife: white blade in front, red grip behind
    path('M5 0L-.9 1.55V-1.55Z',1,'#fff','#ff8f86');
    g.fillStyle='#7a0d1c';g.fillRect(-5,-1.45,4.3,2.9);
    g.fillStyle='#ff3b40';g.fillRect(-4.75,-1.2,3.8,2.4);g.fillStyle='#ff9d93';g.fillRect(-4.4,-.75,3,.6);
  }else if(kind===9){
    const core=g.createRadialGradient(0,0,0,0,0,3.9);
    core.addColorStop(0,'#fff');core.addColorStop(.66,'#fff');core.addColorStop(1,'#ffffff00');
    oval(0,0,3.9,3.9,core);
  }else if(kind===5){
    oval(0,0,6.75,6.75,dark+'90');oval(0,0,6.35,6.35,c);oval(0,0,5.25,5.25,'#fff');
  }else{
    const r=3.35;
    oval(0,0,r+.34,r+.34,dark);oval(0,0,r,r,c);oval(0,0,r*.72,r*.72,'#ffffff90');oval(0,0,r*.61,r*.61,'#fff');
  }
  stamps.set(id,tile);
  return tile;
}
const needles:Record<number,string>={151:'#4457ff',152:'#f03a3a',153:'#ef4a52',154:'#3fd6ea',155:'#58d592'};
const beams=new Map<number,HTMLCanvasElement>();
function light(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,w:number){
  const length=Math.hypot(u,v);
  if(length<.06||w<=0)return;
  let sprite=beams.get(id);
  if(!sprite&&id>150){
    // Needles and pillars taper towards both ends.
    sprite=document.createElement('canvas');sprite.width=256;sprite.height=64;
    const g=sprite.getContext('2d')!,edge=needles[id]??colors[id-190];
    const lens=(h:number,inset:number,fill:string)=>{
      g.fillStyle=fill;g.beginPath();g.moveTo(inset,32);
      g.quadraticCurveTo(38+inset,32-h,84,32-h);g.lineTo(172,32-h);g.quadraticCurveTo(218-inset,32-h,256-inset,32);
      g.quadraticCurveTo(218-inset,32+h,172,32+h);g.lineTo(84,32+h);g.quadraticCurveTo(38+inset,32+h,inset,32);g.fill();
    };
    lens(31,0,edge+'38');lens(25,3,edge+'a8');lens(19,7,edge);lens(id===151?17:14,id===151?9:12,'#fff');
    beams.set(id,sprite);
  }else if(!sprite){
    sprite=document.createElement('canvas');sprite.width=96;sprite.height=96;
    const g=sprite.getContext('2d')!;
    const tint=id===141?'#7dffbd':id===142?'#ffde69':id===143?'#8395ff':'#ff565d';
    const gradient=g.createLinearGradient(0,0,0,96);
    for(const [f,c]of [[0,tint+'00'],[.17,tint+'33'],[.32,tint+'c5'],[.41,'#fff4fb'],[.5,'#fff'],[.59,'#fff4fb'],[.68,tint+'c5'],[.83,tint+'33'],[1,tint+'00']] as const)gradient.addColorStop(f,c);
    g.fillStyle=gradient;
    if(id===145){g.beginPath();g.moveTo(0,40);g.lineTo(96,0);g.lineTo(96,96);g.lineTo(0,56);g.fill()}
    else{g.beginPath();g.moveTo(0,0);g.lineTo(60,9);g.lineTo(96,48);g.lineTo(60,87);g.lineTo(0,96);g.fill()}
    beams.set(id,sprite);
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const r=w*(id===152?5.6:id>150?3.3:5.24);ctx.drawImage(sprite,0,-r,length,2*r);ctx.restore();
}
export function painter(ctx:Pen,t:number):Ink{
  return (id,x,y,u,v,a,size)=>{
    if(beam(id))return light(ctx,id,x,y,u,v,a,size);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(id>=10&&id<50||id>=100)ctx.rotate(Math.atan2(v,u));
    if(id>=30&&id<40)ctx.scale(1+.034*sn(t*21+x),1);
    if(id>=90&&id<100){
      ctx.globalCompositeOperation='lighter';
      const h=3.9*size+4.7;ctx.drawImage(aura(id),-h,-h,2*h,2*h);
      ctx.globalCompositeOperation='source-over';
    }
    ctx.drawImage(stamp(id),-16*size,-16*size,32*size,32*size);ctx.restore();
  };
}
