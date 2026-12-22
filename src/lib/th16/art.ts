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
  if(id===7){
    const haze=g.createRadialGradient(-3,0,0,-3,0,13);
    haze.addColorStop(0,'#ff624fce');haze.addColorStop(.53,'#ff303542');haze.addColorStop(1,'#e31e3600');
    g.fillStyle=haze;g.fillRect(-16,-13,26,26);g.scale(1,1.16);
    const blade=(d:string,c:string)=>{
      g.fillStyle=c;g.fill(new Path2D(d));
    };
    blade('M-14 -2L-8 -3L-8 -5L-5 -5L-4 -4Q6 -5 15 0Q7 5 -5 4L-7 5L-8 5L-8 3L-14 2Z','#320c29');
    blade('M-13 -1.5L-6 -2L-6 2L-13 1.5Z','#925357');
    blade('M-5 -3.6Q5 -4 13 0Q5 4 -5 3.6Z','#d12b4c');
    blade('M-3 -3.1L2 -3.1L12.5 0L1 3.1L-3 3.1Z','#f96c6d');
    blade('M-1 -2.8Q7 -2.6 13 0L1 2.8Z','#fff8ee');
    blade('M-7 -4.4L-5 -4.4V4.4H-7Z','#ffa890');
    blade('M-6 -1L13 0L-6 1Z','#fff');
  }else if(id===8){
    oval(14.7,14.7,'#f11a3928');oval(13.1,13.1,'#d9224566');
    oval(12.3,12.3,'#eb7784');oval(11.65,11.65,'#ffc4cd');
    oval(10.5,10.5,'#fff8ff');oval(9.4,9.4,'#fff');
  }else if(id===6){
    oval(7.4,4.9,'#f489461f');oval(6.5,4.2,'#fff6a299');
    oval(5.9,3.7,'#fff2b5');oval(5.35,3.36,'#fffef3');oval(4.3,2.6,'#fff');
  }else if(id===5){
    oval(6.6,3.87,'#0b142bb5');
    oval(6,3.55,'#7076cf');oval(5.4,3.1,'#b6c2ff');
    oval(4.8,2.68,'#f2f4ff');oval(3.9,2,'#fff');
  }else if(id===2){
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
  if(id!==2&&id!==8)ctx.rotate(Math.atan2(v,u));
  if(id===7&&alpha<1){
    const q=1-alpha;
    ctx.save();ctx.globalAlpha*=q;
    const flash=ctx.createRadialGradient(0,0,2,0,0,24);
    flash.addColorStop(0,'#fff5e2');flash.addColorStop(.43,'#ff472d');flash.addColorStop(1,'#ae072900');
    ctx.fillStyle=flash;ctx.fillRect(-24,-24,48,48);ctx.restore();
  }
  ctx.drawImage(stamp(id),-16,-16,32,32);
  ctx.restore();
}
