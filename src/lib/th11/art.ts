import {beam,bullet} from '../th08/art.ts';
type Pen=CanvasRenderingContext2D;

function lance(ctx:Pen,x:number,y:number,u:number,v:number,a:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));ctx.globalAlpha*=a;
  ctx.scale(93,30);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'white');g.addColorStop(.62,'#fffaff');g.addColorStop(.72,'#ffeafa');
  g.addColorStop(.78,'#ffb6de');g.addColorStop(.88,'#fa68cc59');g.addColorStop(1,'#e837a900');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
const tiles=new Map<number,HTMLCanvasElement>();
function grains(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number,needle:boolean){
  const key=id+(needle?100:0);
  let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=80;
    const p=tile.getContext('2d')!;
    p.translate(40,40);p.scale(2,2);
    if(id===61){
      for(const [r,color] of [[14,'#171939'],[13,'#52c6ef'],[11.25,'#f1fdff']] as const){
        p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.fillStyle=color;p.fill();
      }
    }else{
      const h=id===12?'#7affb3':id===15?(needle?'#ff785c':'#ff9aba'):'#e8a0fb';
      const g=p.createRadialGradient(0,0,0,0,0,11);
      g.addColorStop(0,'#fff');g.addColorStop(.37,h+(needle?'74':'33'));g.addColorStop(1,h+'00');
      p.fillStyle=g;p.fillRect(-11,-11,22,22);
      p.beginPath();p.moveTo(-6.6,0);p.quadraticCurveTo(needle?6:2,-6.4,6.5,0);
      p.quadraticCurveTo(needle?6:2,6.4,-6.6,0);p.fillStyle=h;p.fill();
      p.beginPath();p.ellipse(needle?1.2:0,0,5.13,2.27,0,0,Math.PI*2);
      p.fillStyle='#fff9f2';p.fill();
    }
    tiles.set(key,tile);
  }
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);
  if(id!==61)ctx.rotate(Math.atan2(v,u));
  const r=needle||id===61?20:16.4;
  ctx.drawImage(tile,-r,-r,2*r,2*r);ctx.restore();
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number){
  if(id===200)return lance(ctx,x,y,u,v,a);
  if(no<=10)return grains(ctx,id,x,y,u,v,a,no>=7);
  if(id>=140)return beam(ctx,id,x,y,u,v,a);
  bullet(ctx,id,x,y,Math.atan2(v,u),a,false,no<=2?68:0);
}
