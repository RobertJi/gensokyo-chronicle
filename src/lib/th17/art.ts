import {cs,sn,tau,type Ink} from './field.ts';
type Pen=CanvasRenderingContext2D;
const stamps=new Map<number,HTMLCanvasElement>();
const pink='#ff79d6',red='#ff3852',blue='#6097ff',teal='#54edfa',gold='#ffdc52',violet='#bb7bff',green='#58ffab';
const color:Record<number,string>={
  0:red,1:blue,2:teal,3:green,4:pink,5:'#ffe6d4',6:'#ffede7',7:'#ff8ca0',8:'#ff5d66',9:'#ffe437',
  10:'#ff8394',11:'#a2b3ff',12:'#ffc8e9',13:'#9dceff',20:'#ffffd2',21:'#ffa9ae',22:teal,
  30:'#fe402c',31:'#8892ff',32:'#e23a42',33:violet,34:'#ffbf5c',35:'#ff2e63',
  40:red,41:blue,42:green,43:'#55f27c',44:gold,45:teal,46:pink,50:red,51:blue,52:red,53:blue,54:gold,55:teal,56:pink,57:red,
  60:'#909fff',61:blue,62:'#ffe974',63:'#ff8591',64:violet,70:red,71:blue,72:gold,73:pink,90:gold,91:red
};
function stamp(id:number){
  const cached=stamps.get(id);
  if(cached)return cached;
  const tile=document.createElement('canvas');
  tile.width=tile.height=160;
  const g=tile.getContext('2d')!,c=color[id]??red;
  g.translate(80,80);g.scale(5,5);g.lineJoin='round';
  const oval=(x:number,y:number,r:number,h:number,fill:string|CanvasGradient)=>{
    g.fillStyle=fill;g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fill();
  };
  const icon=(d:string,scale:number,fill:string,stroke?:string)=>{
    const p=new Path2D(d);g.save();g.scale(scale,scale);
    if(stroke){g.lineWidth=.85;g.strokeStyle=stroke;g.stroke(p)}
    g.fillStyle=fill;g.fill(p);g.restore();
  };
  function halo(r:number,tint:string){
    const gradient=g.createRadialGradient(0,0,0,0,0,r);
    gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.36,tint+'cd');
    gradient.addColorStop(.6,tint+'62');gradient.addColorStop(1,tint+'00');
    g.fillStyle=gradient;g.fillRect(-r,-r,r*2,r*2);
  }
  if(id<10){
    const large=id>=5&&id<=7,r=large?6.12:id===8?4:3.27;
    halo(id===7?15:1.65*r,id===7?'#e645ff':c);
    oval(0,0,r+.46,r+.46,id===7?'#bc3279':'#240f32');
    oval(0,0,r,r,c);
    oval(0,0,r*.84,r*.84,large?'#fff4f3':'#ffffff92');
    oval(0,0,r*(large?.78:.68),r*(large?.78:.68),'#fff');
  }else if(id<20||id===57){
    const s=id===57?1.9:1;
    const d='M3.12 0Q.84 -3.42 -3.12 0Q.84 3.42 3.12 0';
    halo(4.26*s,c);
    icon(d,1.15*s,c,'#311633');icon(d,.8*s,'#fff');
  }else if(id<30){
    const d='M3.82 0L-.22 -2.52L-3.82 0L-.22 2.52Z';
    halo(4.82,c);icon(d,1,c,'#492537');icon(d,.73,'#fff');
    icon('M2.2 0L-.2 -1.32L-1.7 0Z',1,'#ffffffc8');
  }else if(id<40){
    const large=id===35;
    halo(large?16:id===31?9:7.7,c);
    if(large){
      const bloom=g.createRadialGradient(0,0,0,0,0,16);
      bloom.addColorStop(0,'#fff');bloom.addColorStop(.45,'#fff');
      bloom.addColorStop(.61,'#ffeefd');bloom.addColorStop(.78,'#ff82abd1');
      bloom.addColorStop(1,'#ff486900');oval(0,0,16,16,bloom);
    }else{
      icon('M2 3Q-2 6 -6.4 1L-5 1Q-6 -1 -9 -2.6Q-6 -3 -4 -2L-7 -5Q-2 -4 2 -3Q6 0 2 3',id===31?1.27:1,c+'ac');
      oval(0,0,4.1,4.1,c);oval(.3,0,3.04,3.04,'#fff');
      if(id===31)oval(-1.6,-1.6,1.54,1.1,'#ffc4ff');
    }
  }else if(id<50||id===54||id===55){
    const a=id===54||id===55;
    const d=a?'M6 0L-4 -3L-2 0L-4 3Z':'M3.63 0Q.8 -3.66 -3 -3.35L-1.95 0L-3 3.35Q.8 3.66 3.63 0';
    halo(a?6:4.8,c);icon(d,1,c,'#301834');
    icon(d,.73,id===54?'#fff798':'#fff');icon(d,.47,c);icon(d,.24,'#fff');
  }else if(id<60||id>=70&&id<80){
    const blade=id===52||id===53,d=blade?'M7 0L1 2.6L-3 1.6L-2 0L-3 -1.6L1 -2.6Z':'M4 0L-1 2.06L-2.83 0L-1 -2.06Z';
    halo(5.3,c);
    icon('M-5 -1L-5 1L0 .7V-.7Z',1,c,'#231f41');
    icon(d,1,c,'#27172e');icon(d,.68,'#fff');
    icon('M.6 0L-1 1L-1 -.8Z',1,c);
    if(!blade){oval(-4.62,0,1.42,1.4,c);oval(-4.62,0,.75,.75,'#372b55')}
  }else if(id<70){
    const d='M4.48 0L.3 -2.33L-3.78 -1.72L-4.1 .2L-2.3 1.91L.65 2.2Z';
    halo(5.2,c);icon(d,1,c,'#2b1743');
    icon('M4.04 0L-.6 -1.56L-2.1 .2L-.4 1.5Z',1,'#fff');
    icon('M-3.5 -.9L-.2 -1.9L-1.9 .3L-3.7 .42Z',1,'#fffcfbcc');
  }else if(id<90){
    halo(13,'#ff995f');
    const edge='#592b26',clay='#d38145',light='#ffd38e';
    if(id===82){
      icon('M-9 2L5 2L8 -3L12 -1L10 4L9 8L5 6L4 12L1 12V8H-3L-6 12H-8L-7 6L-11 4Z',1,clay,edge);
    }
    icon('M-4 -2L-7 6L-3 8L0 6L4 8L6 5L4 -2Z',1,clay,edge);
    icon('M-4 -1L-9 -4L-8 -1L-3 4L6 1L9 -4L7 -6L3 -2Z',1,light,edge);
    oval(0,-4,5.3,5.8,edge);oval(0,-4,4.58,5,clay);
    icon('M-6 -6L0 -12L6 -6Z',1,light,edge);
    for(const x of [-1.85,1.85])oval(x,-4,1,1.53,edge);
    oval(0,-1.45,1.26,.87,edge);
    if(id===80)icon('M6 -9Q14 -1 6 8Q11 -2 6 -9',1,light,edge);
    if(id===81)icon('M8 1L11 -13L12 -4Z',1,'#fbfbef',edge);
  }else{
    const size=id===91?6.53:3.2;
    halo(size*1.66,c);
    for(const [s,ink]of [[1,c],[.66,'#fffeef']] as const){
      g.beginPath();
      for(let k=0;k<10;k++){
        const a=tau*k/10,r=size*(k%2?.47:1)*s;
        g.lineTo(r*cs(a),r*sn(a));
      }
      g.closePath();g.fillStyle=ink;g.fill();
    }
  }
  stamps.set(id,tile);
  return tile;
}
function light(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,w:number){
  const length=Math.hypot(u,v);
  if(length<.06)return;
  const tint=id===141?'#97ffac':id===142||id===145?'#ffd484':id===143?'#959fff':id===144?'#6d97ff':'#b184ff';
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const r=w*(id===141?4.25:5.5);
  const g=ctx.createLinearGradient(0,-r,0,r);
  for(const [f,c]of [[0,tint+'00'],[.19,tint+'35'],[.32,tint+'ab'],[.41,'#fff6fc'],[.5,'#fff'],[.59,'#fff6fc'],[.68,tint+'ab'],[.81,tint+'35'],[1,tint+'00']] as const)g.addColorStop(f,c);
  ctx.fillStyle=g;ctx.fillRect(0,-r,length,2*r);ctx.restore();
}
export function painter(ctx:Pen,t:number):Ink{
  return (id,x,y,u,v,a,size)=>{
    if(id>=140)return light(ctx,id,x,y,u,v,a,size);
    const tile=stamp(id),r=16*size*(id===35?2.7:1);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    if(id>=10&&id<80&&id!==35)ctx.rotate(Math.atan2(v,u));
    if(id>=90)ctx.rotate(3.4*t+x*.06);
    ctx.drawImage(tile,-r,-r,2*r,2*r);ctx.restore();
  };
}
