type Pen=CanvasRenderingContext2D;
// Supersampled local stamps are rotated at the analytical tangent, without
// rounding the coordinates or quantizing the angle.
const stamps=new Map<number,HTMLCanvasElement>();
function stamp(id:number){
  let tile=stamps.get(id);
  if(tile)return tile;
  tile=document.createElement('canvas');tile.width=tile.height=96;
  const g=tile.getContext('2d')!;
  g.scale(3,3);g.translate(16,16);g.lineJoin='round';
  const oval=(r:number,h:number,c:string)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(0,0,r,h,0,0,2*Math.PI);g.fill();
  };
  if(id===2){
    oval(8.2,8.2,'#0b052c');
    oval(7.4,7.4,'#4533c3');
    oval(6.4,6.4,'#6d89fb');
    oval(5.45,5.45,'#e4f7ff');
    oval(4.6,4.6,'#fff');
  }else if(id===4){
    oval(14,6.5,'#481734');
    oval(13.1,5.9,'#d3123d');
    oval(12,5.1,'#ff607c');
    oval(10.4,3.9,'#ffcfdd');
    oval(9,3.15,'#fff');
  }else{
    const lime=id===1;
    oval(6.68,3.92,'#0f152fa6');
    oval(6.05,3.5,lime?'#64ab71':'#be912b');
    oval(5.4,3.02,lime?'#b0fdaf':'#ffe984');
    oval(4.6,2.53,lime?'#eeffef':'#ffffea');
    oval(3.8,2.1,'#fff');
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,id:number,x:number,y:number,u:number,v:number,alpha:number,t:number,k:number){
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha*=alpha;
  if(id!==2)ctx.rotate(Math.atan2(v,u));
  ctx.drawImage(stamp(id),-16,-16,32,32);
  ctx.restore();
}
