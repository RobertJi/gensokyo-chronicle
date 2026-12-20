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
export function bridgeLight(ctx:Pen,no:number,f:number,data:Uint16Array,x:number,y:number){
  function soft(u:number,v:number,r:number,alpha:number,color:string){
    const g=ctx.createRadialGradient(2*u,2*v,0,2*u,2*v,r);
    g.addColorStop(0,'#f4fff2');g.addColorStop(.29,color+'af');g.addColorStop(.86,color+'19');g.addColorStop(1,color+'00');
    ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=g;ctx.fillRect(2*u-r,2*v-r,2*r,2*r);ctx.restore();
  }
  if(no<=14){
    const phase=f%720;
    for(let i=0;i<data.length;i+=3){
      const gap=data[i]-phase;
      if(gap< -6||gap>29||Math.floor(data[i]/240)!==Math.floor(phase/240))continue;
      const k=Math.sin((gap+6)*Math.PI/35);
      soft(data[i+1]/4,data[i+2]/4,32+15*k,k*.5,'#c0ff9d');
    }
  }else if(no<=18){
    const t=(f+27)%45;
    if(t>=26){
      const j=Math.floor((f+27)/45)%12;
      soft(data[3*j]/4,data[3*j+1]/4,62-(t-26),Math.sin(Math.PI*(t-26)/19),'#7fff7b');
    }
  }else if(no<=22){
    const t=f%(no===22?121:196);
    soft(x,y,76,.5,'#92aaff');soft(192-x,y,76,.48,'#ff7665');
    if(t<(no===22?80:160)){
      const q=t%40;
      soft(192-x,y,60,.83*Math.max(0,1-Math.abs(q-5)/7),'#9cff94');
    }
  }else if(no>=25)soft(x,y,34,.7,'#f34d61');
}

function bridgeTile(ctx:Pen,id:number,x:number,y:number,u:number,v:number,a:number){
  const key=id===201?300+Math.floor(15*Math.min(1,Math.max(0,(v-65)/70))):id+500;
  let tile=tiles.get(key);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=160;
    const p=tile.getContext('2d')!;
    p.translate(80,80);p.scale(2,2);
    if(id===201){
      const tone=key-300;
      p.beginPath();p.moveTo(-6,0);p.quadraticCurveTo(1,-7,6,0);p.quadraticCurveTo(1,7,-6,0);
      p.fillStyle='white';p.strokeStyle='rgb(252,'+(140-tone*6)+','+(215-tone*11)+')';p.lineWidth=1.5;
      p.fill();p.stroke();
    }else if(id===95){
      p.fillStyle='#ff9075';p.beginPath();p.moveTo(8,0);p.lineTo(-6,-3);p.lineTo(-6,3);p.fill();
      p.fillStyle='#fff3db';p.fillRect(-4,-1.65,10,3.3);
    }else{
      const r=id===62?14:id===132?33:id===119?15:5;
      const g=p.createRadialGradient(0,0,0,0,0,r);
      const stops:[number,string][]=id===62?
        [[0,'white'],[.73,'#edfffc'],[.83,'#8ffeb7'],[.9,'#2dd979'],[.98,'#132537'],[1,'#06172700']]:
        id===132?[[0,'#0c1929'],[.12,'#001c17'],[.49,'#20ea25'],[.77,'#efffe9'],[.9,'white'],[1,'#f1fff200']]:
        id===119?[[0,'white'],[.39,'#faffff'],[.51,'#d5ebff'],[.76,'#6099fcad'],[1,'#4b7dde00']]:
        [[0,'white'],[.49,'#fffcf5'],[.8,'#d7cdff'],[1,'#918fff00']];
      for(const [k,color] of stops)g.addColorStop(k,color);
      p.fillStyle=g;p.fillRect(-r,-r,2*r,2*r);
    }
    tiles.set(key,tile);
  }
  const r=id===132?36:id===28?6:16;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
  if(id===201||id===95)ctx.rotate(id===201?u:Math.atan2(v,u));
  ctx.drawImage(tile,80-r*2,80-r*2,4*r,4*r,-r,-r,r*2,r*2);ctx.restore();
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number){
  if(id===200)return lance(ctx,x,y,u,v,a);
  if(no<=10)return grains(ctx,id,x,y,u,v,a,no>=7);
  if(no<=26)return bridgeTile(ctx,id,x,y,u,v,a);
  if(id>=140)return beam(ctx,id,x,y,u,v,a);
  bullet(ctx,id,x,y,Math.atan2(v,u),a,false,no<=2?68:0);
}
