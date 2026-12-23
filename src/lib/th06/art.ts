import {beam,tau,type Ink} from './field.ts';
type Pen=CanvasRenderingContext2D;
// id = family × 10 + colour
//   0 small ball        1 rice            2 rice with a coloured rim    3 kunai
//   4 pellet            5 middle ball     6 fireball                    7 great ball
//   8 soft light        9 after-image, both without a hitbox
//  10 long knife       11 throwing knife  14 beam
// colours: red, blue, cyan, green, purple, yellow, white, pink, orange, dark red
const colors=['#f0203c','#3a3cf0','#12b4d6','#14b46a','#a824e8','#f0e61e','#f4f4ff','#ff6f9c','#ff8a1e','#7a0c1c'];
const pastel=['#ffb0a8','#a9b8ff','#a6ecf6','#b6f0c4','#e4b0ff','#fdfab0','#ffffff','#ffd2de','#ffd6a0','#e88a90'];
// Tints that differ from the row above. Pale gold and lime small balls stand at 7 and 9, and the great green ball is a purer green
const own:Record<number,[string,string]>={0:['#d0142c','#ffc4bc'],5:['#cfc420','#fbf6a0'],13:['#6f9e74','#e4f3dc'],7:['#bf963a','#ffe8b8'],9:['#4aa632','#c6ffac'],73:['#0db012','#b2f79c']};
const stamps=new Map<number,HTMLCanvasElement>();
function stamp(id:number){
  const cached=stamps.get(id);
  if(cached)return cached;
  const tile=document.createElement('canvas');
  tile.width=tile.height=192;
  const g=tile.getContext('2d')!,[c,p]=own[id]??[colors[id%10],pastel[id%10]],kind=Math.floor(id/10),dark='#16102a';
  // 192 px show 40 units, wide enough for the great ball
  g.translate(96,96);g.scale(4.8,4.8);g.lineJoin='round';
  const disc=(r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
  const fade=(r:number,stops:[number,string][])=>{const q=g.createRadialGradient(0,0,0,0,0,r);for(const [at,s] of stops)q.addColorStop(at,s);disc(r,q)};
  const path=(d:string,scale:number,fill:string,stroke?:string,width=.7)=>{
    const q=new Path2D(d);g.save();g.scale(scale,scale);
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(q)}
    g.fillStyle=fill;g.fill(q);g.restore();
  };
  if(kind===0){
    if(id===6){disc(3.9,'#8d8aa0');disc(3.55,'#fff')}
    else{disc(4,dark+'b0');disc(3.72,c);fade(3.15,[[0,id===5?'#ffffcc':'#fff'],[.72,id===5?'#ffffc4':'#fff'],[.9,p],[1,c]])}
  }else if(kind===1){
    const d='M3.7 0Q.5 -3 -3.5 0Q.5 3 3.7 0Z';
    path(d,1,'#fff',(id===16?'#5a6cb4':c)+'d0',.7);path('M3 .3Q.2 2.7 -3 .15Q.2 .7 3 .3Z',1,p);
  }else if(kind===2){
    const d='M3.9 0Q.3 -3.3 -3.8 0Q.3 3.3 3.9 0Z';
    path(d,1.04,c,dark+'a0',.5);path(d,.72,'#fff');
  }else if(kind===3){
    // Kunai: head in front, grip and ring behind
    path('M4.8 0L.6 -2.1L-.6 0L.6 2.1Z',1,p,c,.8);path('M4 0L1 -.9V.9Z',1,'#fff');
    path('M-.6 -.5H-2.7V.5H-.6Z',1,p,c,.7);
    g.strokeStyle=c;g.lineWidth=1.3;g.beginPath();g.arc(-3.9,0,1.1,0,tau);g.stroke();g.strokeStyle=p;g.lineWidth=.55;g.stroke();
  }else if(kind===4){disc(2.1,c);disc(1.5,p);disc(1.05,'#fff')}
  else if(kind===5){
    fade(6.4,[[0,'#fff'],[.66,'#fff'],[.75,p],[.82,c],[.93,c+'d8'],[1,c+'00']]);
  }else if(kind===6){
    // Fireball: a mottled ball a little longer than wide
    g.save();g.scale(1.17,1);
    fade(6.4,[[0,'#ffd8d0'],[.3,'#ff9d92'],[.56,'#fb5a62'],[.8,'#ee2a42'],[.92,'#d62038d0'],[1,c+'00']]);
    if(id!==60)fade(6.4,[[0,'#fff'],[.2,p],[.8,c],[.92,c+'c8'],[1,c+'00']]);
    g.restore();
    path('M4.6 -.4Q3.4 -3.2 .4 -2.4Q-3.6 -2.2 -1.6 -.4Q-3.2 1.6 .2 1.7Q3.8 3 4.6 -.4Z',1,'#ffffff80');path('M3.8 -.3Q2.6 -2 .8 -1.3Q-.6 -.2 .8 .8Q3 1.7 3.8 -.3Z',1,'#ffffffd0');
  }else if(kind===7){
    // Great ball: a broad white rim, the colour inside and a clear heart. Where two overlap the light adds up
    fade(15.6,[[0,c+'00'],[.2,c+'30'],[.34,c+'b0'],[.48,c+'fa'],[.6,p],[.65,'#fff'],[.94,'#fff'],[1,p+'00']]);
  }else if(kind===8){
    fade(15,[[0,'#fffffff4'],[.3,'#ffffffd2'],[.55,p+'a4'],[.8,c+'38'],[1,c+'00']]);
  }else if(kind===9){
    // An even pale disc with a thin coloured edge. 94 and 98 are the bright joints of a figure of beams
    const joint=id===94||id===98,q=joint?'#fff':'#ffeae8b8',edge=id===98?colors[0]:c;
    fade(14,[[0,q],[.84,q],[.92,edge+(joint?'f0':'90')],[1,edge+'00']]);
  }else if(kind===10){
    // Knife: a broad white blade, a cross-guard and a grip with two knobs
    path('M7.7 0Q3.8 -2.1 .6 -2.4L-1.9 -1.6V1.6L.6 2.4Q3.8 2.1 7.7 0Z',1,'#fff','#9397c0',.5);
    path('M7 .1Q3 .5 -1.7 .4V1.3L.6 2Q3.6 1.7 7 .1Z',1,'#ccd1e8');
    path('M-1.5 -2.6H-2.9V-1.4Q-4.3 -1.9 -4.9 -1.2Q-7.1 -2 -7.1 0Q-7.1 2 -4.9 1.2Q-4.3 1.9 -2.9 1.4V2.6H-1.5Z',1,c,dark+'90',.4);path('M-3 -.8H-4.3V0H-3ZM-5.2 -.8H-6.3V0H-5.2Z',1,p);
  }else if(kind===11){
    path('M6.4 -1.5L4.2 0L6.4 1.5L1.2 2.5L-1 1.7V-1.7L1.2 -2.5Z',1,'#f7f7ff','#7f83b4',.5);
    path('M6 1.4L1.2 2.2L-.8 1.5V.2L3.6 .2Z',1,'#c5cbe4');
    path('M-.8 -1.9Q-2.6 -3.4 -4 -2.2Q-5.6 -1.8 -5 0Q-5.6 1.8 -4 2.2Q-2.6 3.4 -.8 1.9Z',1,c,dark+'a0',.45);path('M-1.4 -1Q-3 -1.8 -4 -.4Q-2.6 0 -1.4 -.2Z',1,p);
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
    sprite=document.createElement('canvas');sprite.width=8;sprite.height=96;
    const g=sprite.getContext('2d')!,tint=colors[id-140],soft=pastel[id-140],shade=g.createLinearGradient(0,0,0,96);
    for(const [f,c]of [[0,tint+'00'],[.16,tint+'30'],[.27,tint+'d0'],[.35,soft],[.43,'#fff'],[.57,'#fff'],[.65,soft],[.73,tint+'d0'],[.84,tint+'30'],[1,tint+'00']] as const)shade.addColorStop(f,c);
    g.fillStyle=shade;g.fillRect(0,0,8,96);
    beams.set(id,sprite);
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';
  const r=w*5;ctx.drawImage(sprite,0,-r,length,2*r);ctx.restore();
}
/** Sprites are 40 units wide at size 1. Beams of size 1 are about 5 units across. */
export function painter(ctx:Pen,t:number):Ink{
  return (id,x,y,u,v,a,size)=>{
    if(beam(id))return light(ctx,id,x,y,u,v,a,size);
    const kind=Math.floor(id/10);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(kind===8||kind===7)ctx.globalCompositeOperation='lighter';
    if(kind===6)ctx.rotate(Math.atan2(v,u)+.12*Math.sin(t*19+x));
    else if(kind===1||kind===2||kind===3||kind>=10)ctx.rotate(Math.atan2(v,u));
    const r=20*size;ctx.drawImage(stamp(id),-r,-r,2*r,2*r);ctx.restore();
  };
}
