import {sn,tau,type Ink} from './field.ts';
type Pen=CanvasRenderingContext2D;
const stamps=new Map<number,HTMLCanvasElement>();
const colors=['#ff4459','#697aff','#61f4ff','#79f994','#eb80ff','#ffde59','#fff7e1','#b381ff'];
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
  }else if(kind===8){
    glow(15.5);oval(0,0,7.5,7.5,'#ff203878');oval(0,0,4,4,'#ff8a9fbd');
  }else if(kind===1){
    glow(4.45);
    const d='M3.52 0Q.3 -3.75 -3.5 0Q.3 3.75 3.52 0Z';
    path(d,1.07,c,dark);path(d,.78,'#fff');
  }else if(kind===2){
    const d='M3.46 0Q.8 -3.8 -2.9 -3.25L-1.97 0L-2.9 3.25Q.8 3.8 3.46 0';
    glow(4.9);path(d,1,c,dark);path(d,.76,'#fff');path(d,.43,c);path(d,.23,'#fff');
  }else if(kind===3){
    glow(8.5);
    path('M2 3Q-2 6 -7 1L-5 1Q-7 -2 -10 -3Q-5 -3 -4 -2L-7 -5Q-2 -4 2 -3Q6 0 2 3',1,c+'d8');
    oval(0,0,4.04,4.04,c);oval(.3,0,3,3,'#fff');
  }else if(kind===4){
    glow(5.9);
    g.fillStyle='#281442';g.fillRect(-3.95,-3.18,7.9,6.36);
    g.fillStyle=c;g.fillRect(-3.65,-2.88,7.3,5.76);
    g.fillStyle='#fffff4';g.fillRect(-3.09,-2.4,6.18,4.8);
    g.fillStyle=c;g.fillRect(-2.37,-1.87,4.74,3.74);
    g.fillStyle='#2e11476c';g.fillRect(-1.17,-1.08,2.34,2.16);
    g.fillStyle='#ffffffbe';g.fillRect(1.35,-1.42,.59,2.84);
  }else if(kind===10){
    const d='M4 0L-1 2.06L-2.83 0L-1 -2.06Z';
    glow(5.3);path('M-5 -1L-5 1L0 .7V-.7Z',1,c,dark);
    path(d,1,c,dark);path(d,.68,'#fff');
    oval(-4.62,0,1.42,1.4,c);oval(-4.62,0,.75,.75,dark);
  }else{
    const r=kind===5?6.35:kind===7?2.27:kind===9?3.66:3.35;
    glow(kind===9?9.7:r*1.77);
    if(kind!==9)oval(0,0,r+.34,r+.34,dark);
    oval(0,0,r,r,c);oval(0,0,r*.81,r*.81,'#ffffffae');
    const core=kind===9?.81:.67;
    oval(0,0,r*core,r*core,'#fff');
  }
  stamps.set(id,tile);
  return tile;
}
const beams=new Map<number,HTMLCanvasElement>();
function light(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,w:number){
  const length=Math.hypot(u,v);
  if(length<.06||w<=0)return;
  let sprite=beams.get(id);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.width=96;sprite.height=96;
    const g=sprite.getContext('2d')!;
    const tint=id===141?'#7dffbd':id===142?'#ffde69':id===143?'#8395ff':'#ff565d';
    const gradient=g.createLinearGradient(0,0,0,96);
    for(const [f,c]of [[0,tint+'00'],[.17,tint+'33'],[.32,tint+'c5'],[.41,'#fff4fb'],[.5,'#fff'],[.59,'#fff4fb'],[.68,tint+'c5'],[.83,tint+'33'],[1,tint+'00']] as const)gradient.addColorStop(f,c);
    g.fillStyle=gradient;
    if(id===145)g.fillRect(0,0,96,96);
    else{g.beginPath();g.moveTo(0,0);g.lineTo(60,9);g.lineTo(96,48);g.lineTo(60,87);g.lineTo(0,96);g.fill()}
    beams.set(id,sprite);
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const r=w*5.24;ctx.drawImage(sprite,0,-r,length,2*r);ctx.restore();
}
export function painter(ctx:Pen,t:number):Ink{
  return (id,x,y,u,v,a,size)=>{
    if(id>=140)return light(ctx,id,x,y,u,v,a,size);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(id>=10&&id<50||id>=100)ctx.rotate(Math.atan2(v,u));
    if(id>=30&&id<40)ctx.scale(1+.034*sn(t*21+x),1);
    ctx.drawImage(stamp(id),-16*size,-16*size,32*size,32*size);ctx.restore();
  };
}
