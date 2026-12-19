import {lobe} from './treasure.ts';
import {tau} from './field.ts';

type Pen=CanvasRenderingContext2D;
const palette=['#395dff','#20efff','#29fa48','#ffe832','#ff9b24','#ff2530','#fa62ef','#b966ff','#fff3cf','#c3d2ff'];
const lights=new Map<number,HTMLCanvasElement>();
function spot(ctx:Pen,x:number,y:number,a:number,r:number,id:number){
  const color=palette[id%10];
  let tile=lights.get(id);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=148;
    const c=tile.getContext('2d')!;
    const g=c.createRadialGradient(74,74,0,74,74,74);
    g.addColorStop(0,'#fff');g.addColorStop(id>=110?.27:.32,'#fff');
    g.addColorStop(.4,id>=110?'#edf3ff':'#f7f6ff');g.addColorStop(.51,color);g.addColorStop(.72,color+'59');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(0,0,148,148);
    if(id>=110){
      c.translate(74,74);
      for(let j=0;j<18;j++){
        c.rotate(tau/18);c.fillStyle='#ffffff68';c.beginPath();c.moveTo(-6,5);
        c.lineTo(0,43+j%3*14);c.lineTo(6,5);c.fill();
      }
    }
    lights.set(id,tile);
  }
  const prev=ctx.globalAlpha;ctx.globalAlpha*=a;ctx.drawImage(tile,x-r,y-r,2*r,2*r);ctx.globalAlpha=prev;
}
export function gleam(ctx:Pen,no:number,id:number,x:number,y:number,alpha:number){
  const radius=no===104&&id===113?29:no>=94&&no<=96?9.45:id<110?14.6:no<=65?143:no<=69?54:no<=73?96:57;
  spot(ctx,x,y,alpha,radius,id);
}
export function laser(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number){
  const length=Math.hypot(u,v);
  if(!length||a<=0)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  const color=palette[id%10];
  const split=id>=170;
  const width=(id===146||id===149||id===143?no===107?5.2:6.1:no===112?9.5:no>=66&&no<=69?24:id===152?26:split?15:21)*(.13+.87*a);
  if(split){
    const inner=new Path2D();
    inner.moveTo(0,0);inner.lineTo(length,0);
    ctx.lineWidth=2.3;ctx.strokeStyle='#fff498';ctx.stroke(inner);
    ctx.lineJoin='round';ctx.lineCap='round';
    const paths=new Path2D();
    for(const sign of [-1,1]){
      const size=Math.max(2,Math.ceil(length/5));
      for(let j=0;j<=size;j++){
        const z=j*length/size;
        const y=sign*2*lobe(248-(length-z)/2);
        if(j)paths.lineTo(z,y);else paths.moveTo(z,y);
      }
    }
    for(const [scale,c] of [[1.41,color+'36'],[1.13,color+'69'],[.91,color],[.66,'#d9dcf8'],[.42,'#ffffff']] as const){
      ctx.strokeStyle=c;ctx.lineWidth=width*scale;ctx.stroke(paths);
    }
  }else{
    const g=ctx.createLinearGradient(0,-width,0,width);
    for(const [p,c] of [[0,color+'00'],[.22,color+'4d'],[.33,color+'ce'],[.43,'#fff7fc'],[.48,'#ffffff']] as const){
      g.addColorStop(p,c);g.addColorStop(1-p,c);
    }
    ctx.fillStyle=g;ctx.fillRect(0,-width,length,2*width);
    if(no>=70&&no<=73){
      // The bright centre falls away towards the tips of each blade.
      const haze=ctx.createRadialGradient(length*.5,0,2,length*.5,0,161);
      haze.addColorStop(0,'#ffffff');haze.addColorStop(.16,'#f7fffe');
      haze.addColorStop(.48,'#3dfa5275');haze.addColorStop(1,'#35d25400');
      ctx.fillStyle=haze;
      ctx.beginPath();ctx.ellipse(length*.5,0,161,22,0,0,tau);ctx.fill();
    }
  }
  ctx.restore();
}
