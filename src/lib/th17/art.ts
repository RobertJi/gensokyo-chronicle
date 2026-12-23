import {beam,cs,sn,tau,type Ink} from './field.ts';
type Pen=CanvasRenderingContext2D;
const stamps=new Map<number,HTMLCanvasElement>();
const auras=new Map<number,HTMLCanvasElement>();
// id = family × 10 + colour: red, blue, cyan, green, purple, yellow, white, pink
const colors=['#ff4459','#5f74ff','#4fe6f2','#4fe08a','#d07bff','#ffe04a','#f4f0ff','#ff9bb0'];
const pastel=['#ff9a8c','#8d9dff','#8fe3f6','#96e0a6','#d9a4f6','#fff09a','#f1f1ff','#ffb9bd'];
const halo:Record<number,string>={80:'#ff2b45',81:'#5a49ff',82:'#e33cff',83:'#eef4ff',84:'#ffd45c',85:'#ffffff'};
function soft(id:number){
  let tile=auras.get(id);
  if(tile)return tile;
  tile=document.createElement('canvas');tile.width=tile.height=96;
  const g=tile.getContext('2d')!,c=id===78?'#ff2a55':id>=70&&id<80?'#d428ff':colors[id%10],bloom=g.createRadialGradient(48,48,0,48,48,48);
  for(const [s,a] of [[0,'ff'],[.36,'e0'],[.5,'8c'],[.7,'34'],[1,'00']] as const)bloom.addColorStop(s,c+a);
  g.fillStyle=bloom;g.fillRect(0,0,96,96);
  auras.set(id,tile);
  return tile;
}
function stamp(id:number){
  const cached=stamps.get(id);
  if(cached)return cached;
  const tile=document.createElement('canvas');
  tile.width=tile.height=160;
  const g=tile.getContext('2d')!,c=colors[id%10],p=pastel[id%10],kind=Math.floor(id/10),dark='#240f32';
  g.translate(80,80);g.scale(5,5);g.lineJoin='round';
  const oval=(x:number,y:number,r:number,h:number,fill:string|CanvasGradient)=>{
    g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill();
  };
  const path=(d:string,scale:number,fill:string,stroke?:string,width=.8)=>{
    const q=new Path2D(d);g.save();g.scale(scale,scale);
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(q)}
    g.fillStyle=fill;g.fill(q);g.restore();
  };
  const star=(r:number,inner:number,fill:string)=>{
    g.beginPath();
    for(let k=0;k<10;k++){const a=-tau/4+tau*k/10,q=r*(k%2?inner:1);g.lineTo(q*cs(a),q*sn(a))}
    g.closePath();g.fillStyle=fill;g.fill();
  };
  if(id===8||id===9){
    // 8: pale yellow ball of Extra, 9: white ball in a soft red light
    const ball=g.createRadialGradient(0,0,0,0,0,id===8?4.2:5.6);
    const stops=id===8?[[0,'#ffffff'],[.6,'#fffff0'],[.8,'#fff9b4'],[.93,'#d9c64e'],[1,'#8a7a2000']]:[[0,'#ffffff'],[.56,'#ffffff'],[.65,'#ff6f7e'],[.74,'#ff3348b0'],[1,'#ff204000']];
    for(const [at,shade] of stops as [number,string][])ball.addColorStop(at,shade);
    oval(0,0,5.6,5.6,ball);
  }else if(kind===8&&halo[id]){
    // 80–85: soft lights without a hitbox
    const bloom=g.createRadialGradient(0,0,0,0,0,15),h=halo[id];
    [['#ffffff',0,'f2'],['#ffffff',.28,'cc'],[h,.55,'a4'],[h,.8,'3c'],[h,1,'00']].forEach(([shade,at,a])=>bloom.addColorStop(Number(at),`${shade}${a}`));
    oval(0,0,15,15,bloom);
  }else if(kind===8){
    // 86 archer, 87 swordsman, 88 horseman: clay figures without a hitbox
    const edge='#4a2415',clay='#b0632c',light='#ffbf3e',dim='#e08a1c';
    if(id===88){
      // Seen from the front: rider with raised arms over the horse's head and legs
      path('M-5 -1Q-6 6 -5 15H-1.4L-.8 7H.8L1.4 15H5Q6 6 5 -1Z',1,clay,edge);
      path('M-4.6 0L-5.4 -5Q-8.6 -8 -5.6 -11L-4.6 -9.6L-4 -7L-2.6 -8H2.6L4 -7L4.6 -9.6L5.6 -11Q8.6 -8 5.4 -5L4.6 0Z',1,light,edge,.7);
      path('M-2.3 -1.2Q-3.2 4 -1.6 6.6Q0 8 1.6 6.6Q3.2 4 2.3 -1.2Z',1,'#d58a4a',edge,.6);
      oval(-1.5,.6,.5,.8,edge);oval(1.5,.6,.5,.8,edge);
      oval(0,-9,2.9,2.8,edge);oval(0,-9,2.5,2.4,dim);path('M-3.6 -10.4L0 -15L3.6 -10.4Z',1,'#f4c98c',edge,.7);
    }else{
      path('M-3.6 3L-2.6 11Q0 13 2.8 11L4 3Z',1,dim,edge,.7);
      path('M4 1Q8 2 9.6 -3Q10 -5 8.4 -4.4Q7 -2 4 -3ZM-5 0Q-9 4 -8.4 6.4Q-7 7.6 -4 4Z',1,light,edge,.7);
      oval(0,-1.5,6.4,7.4,edge);oval(0,-1.5,5.9,6.9,light);oval(-1.2,-3.6,3.4,3.6,'#ffd873');
      oval(-2.3,-2.4,1,1.4,edge);oval(2.3,-2.4,1,1.4,edge);oval(0,1.6,1,1.5,edge);
      if(id===86)path('M8 -10Q15 -2 8 7Q12 -2 8 -10',1,'#f6e2b4',edge,.6);
      else path('M7.6 -2L10.6 -14L12 -6Z',1,'#fbfbef',edge,.6);
    }
  }else if(kind===1){
    const d='M3.52 0Q.3 -3.75 -3.5 0Q.3 3.75 3.52 0Z';
    path(d,.98,p,dark+'b0');path(d,.68,'#fff');
  }else if(kind===2){
    // Scale: a white seed inside a coloured crescent
    const d='M3.6 0Q1.6 -3.9 -2.9 -3.3L-1.9 0L-2.9 3.3Q1.6 3.9 3.6 0';
    path(d,1,c,dark+'c0');path('M2.6 0Q1 -2.4 -2 -2L-1.2 0L-2 2Q1 2.4 2.6 0',1,'#fff');
    path('M1.6 0Q.4 -1.3 -1.6 -1.1L-.9 0L-1.6 1.1Q.4 1.3 1.6 0',1,c);path('M2 0Q.8 -.8 -.8 -.5V.5Q.8 .8 2 0',1,'#fff');
  }else if(kind===3){
    // Soul: a round head with a wisp of flame behind it
    path('M2 3Q-2 6 -7 1.4L-5 1Q-7 -1.4 -10 -2.6Q-5.4 -3 -4 -2L-7 -5Q-2 -4 2 -3Q6 0 2 3',1,(id===36?'#cdb8ff':c)+'c8');
    oval(0,0,4.1,4.1,id===36?'#e9dcff':c);oval(.3,0,3.2,3.2,'#fff');
  }else if(kind===4){
    g.fillStyle='#1c0f33c0';g.fillRect(-3.85,-3.1,7.7,6.2);
    g.fillStyle='#ffffffd8';g.fillRect(-3.6,-2.85,7.2,5.7);
    g.fillStyle=p;g.fillRect(-3.15,-2.4,6.3,4.8);
  }else if(kind===5){
    // Middle ball, radius 6
    oval(0,0,6.3,6.3,dark+'70');oval(0,0,6,6,id===56?'#f2c9c9':id===50?'#d8182c':c);oval(0,0,id===56?5.6:id===50?4.2:4.5,id===56?5.6:id===50?4.2:4.5,id===50?'#ffeae4':'#fff');
  }else if(kind===6){
    // Water crystal, a crooked shard
    path('M3.3 .2L.3 -1.9L-1.2 -2.6L-3.1 -.4L-1.5 .9L-1.1 2.3L.8 1.7Z',1,p,dark+'c0');
    path('M2.7 .1L.1 -1.3L-1.9 -.3L-.5 1.2Z',1,'#fffffff0');
  }else if(id===78){
    // Saki's red sphere has no rim
    const orb=g.createRadialGradient(0,0,0,0,0,5.2);
    orb.addColorStop(0,'#fff');orb.addColorStop(.86,'#fff');orb.addColorStop(1,'#ff9db400');oval(0,0,5.2,5.2,orb);
  }else if(kind===7){
    // Great stone, radius 5 before it swells
    oval(0,0,5,5,'#5a2130');oval(0,0,4.75,4.75,'#c9705c');oval(0,0,4.4,4.4,'#fff6f0');oval(0,0,4,4,'#fff');
  }else if(kind===9){
    const core=g.createRadialGradient(0,0,0,0,0,3.9);
    core.addColorStop(0,'#fff');core.addColorStop(.66,'#fff');core.addColorStop(1,'#ffffff00');
    oval(0,0,3.9,3.9,core);
  }else if(kind===10){
    // Barbed arrowhead, made to be strung in rows
    const barb=['#ee8d80','#8490ea','#8fe3f6','#96e0a6','#d9a4f6','#f2e64f','#dedf9c','#ffb9bd'][id%10];
    path('M3.6 0L-1 -3.1L-2.4 -3L-1.4 -.9V.9L-2.4 3L-1 3.1Z',1,barb,dark+'b8',.6);
    path('M2.9 0L-.4 -1.2V1.2Z',1,'#ffffffe0');
  }else if(id===111){
    // Sword blade: one white-edged link, laid row on row behind the point
    g.fillStyle='#ffffffe8';g.fillRect(-3,-2.9,6,5.8);
    g.fillStyle='#3a43d8';g.fillRect(-3,-1.75,6,3.5);
    path('M1.2 -1.75L2.4 0L1.2 1.75H.2L1.4 0L.2 -1.75Z',1,'#9fb0ff');
  }else if(id===116){
    path('M7 0L2 -2.9H-3V2.9H2Z',1,'#fff','#5f74ff80',.6);
  }else if(kind===11){
    // Knife: white blade in front, red grip behind
    path('M6.4 0L.2 -1.9L-1 -1.4V1.4L.2 1.9Z',1,'#fff','#ffb0a4',.7);
    path('M-1 -1.5L-4.6 -1.2V1.2L-1 1.5Z',1,'#ff3b40',dark+'a0',.5);
  }else if(kind===12){
    // Pin: a bright head on a short needle
    path('M3 0L-3.6 -.42V.42Z',1,p+'d0');path('M3.4 0L.2 -1.6L.9 0L.2 1.6Z',1,'#fff',c,.5);
  }else if(kind===13){
    const kernel=g.createRadialGradient(.4,0,0,.4,0,3.9);
    kernel.addColorStop(0,'#fff');kernel.addColorStop(.45,'#ffffffd8');kernel.addColorStop(1,'#ffffff00');
    oval(0,0,5.1,2.5,dark+'90');oval(0,0,4.85,2.25,p);
    g.save();g.scale(1,.46);oval(.4,0,3.9,3.9,kernel);g.restore();
  }else{
    if(kind===16){
      // Small red butterfly petals
      path('M2.6 0Q.6 -2.2 -2.2 -1.6L-1.2 0L-2.2 1.6Q.6 2.2 2.6 0Z',1,c,dark+'a0',.5);oval(.4,0,1.35,.7,'#fff');
    }else if(kind===17){
      star(3.9,.5,c);star(3,.5,'#fffde8');
    }else if(kind===18){
      star(8.2,.52,c+'90');star(6.6,.52,p);oval(0,0,3.4,3.4,'#fff');
    }else{
      const r=3.35;
      oval(0,0,r+.34,r+.34,dark);oval(0,0,r,r,c);oval(0,0,r*.72,r*.72,'#ffffff90');oval(0,0,r*.61,r*.61,'#fff');
    }
  }
  stamps.set(id,tile);
  return tile;
}
// Beam colours for 140 to 147, in the order of the bullets
const beams=new Map<number,HTMLCanvasElement>();
function light(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,w:number){
  const length=Math.hypot(u,v);
  if(length<.06||w<=0)return;
  let sprite=beams.get(id);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.width=8;sprite.height=96;
    const g=sprite.getContext('2d')!,tint=colors[id-140],gradient=g.createLinearGradient(0,0,0,96);
    for(const [f,c]of [[0,tint+'00'],[.17,tint+'33'],[.3,tint+'d0'],[.38,'#fff4fb'],[.5,'#fff'],[.62,'#fff4fb'],[.7,tint+'d0'],[.83,tint+'33'],[1,tint+'00']] as const)gradient.addColorStop(f,c);
    g.fillStyle=gradient;g.fillRect(0,0,8,96);
    beams.set(id,sprite);
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const r=w*5;ctx.drawImage(sprite,0,-r,length,2*r);ctx.restore();
}
export function painter(ctx:Pen,t:number):Ink{
  return (id,x,y,u,v,a,size)=>{
    if(beam(id))return light(ctx,id,x,y,u,v,a,size);
    const kind=Math.floor(id/10);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    // Families 7 and 9 glow: where they overlap the light adds up
    if(kind===9||kind===7){
      ctx.globalCompositeOperation='lighter';
      const h=kind===7?8*size+11:3.9*size+3.2;ctx.drawImage(soft(id),-h,-h,2*h,2*h);
      ctx.globalCompositeOperation='source-over';
    }
    if(kind===17||kind===18)ctx.rotate(3.4*t+x*.06);
    else if(kind!==0&&kind!==5&&kind!==7&&kind!==8&&kind!==9)ctx.rotate(Math.atan2(v,u));
    if(kind===3)ctx.scale(1+.04*sn(t*21+x),1);
    const r=16*size;ctx.drawImage(stamp(id),-r,-r,2*r,2*r);ctx.restore();
  };
}
