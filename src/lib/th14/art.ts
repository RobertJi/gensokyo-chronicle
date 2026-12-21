type Pen=CanvasRenderingContext2D;
// Supersampled local stamps are rotated at the analytical tangent, without
// rounding the coordinates or quantizing the angle.
const stamps=new Map<number,HTMLCanvasElement>();
function stamp(id:number){
  let tile=stamps.get(id);
  if(tile)return tile;
  tile=document.createElement('canvas');tile.width=tile.height=72;
  const g=tile.getContext('2d')!;
  g.scale(3,3);g.translate(12,12);g.lineJoin='round';
  const oval=(r:number,h:number,c:string)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(0,0,r,h,0,0,2*Math.PI);g.fill();
  };
  if(id===200){
    oval(7.4,3.6,'#111041');oval(6.7,3,'#415bfe');oval(4.9,2.05,'#dceaff');oval(3.9,1.65,'white');
  }else if(id===201){
    oval(9,5.2,'#13295c');oval(8.2,4.5,'#15ffff');oval(6.7,3.2,'#defeff');
  }else if(id>=202&&id<=205){
    const [edge,light]=[['#303dcb','#aec7ff'],['#0d945d','#84ff74'],['#0685bb','#57ffff'],['#c51e95','#ff86eb']][id-202];
    const shape=new Path2D('M7.5 0Q3.4 -5.5 -5.5 -5.4Q-8 0 -5.5 5.4Q3.4 5.5 7.5 0Z');
    g.lineWidth=1.25;g.strokeStyle='#19194f';g.stroke(shape);
    g.fillStyle=edge;g.fill(shape);
    g.scale(.91,.89);g.fillStyle=light;g.fill(shape);
    g.scale(.75,.76);g.fillStyle=edge;g.fill(shape);
    g.translate(1.2,0);g.scale(.71,.71);g.fillStyle='white';g.fill(shape);
  }
  stamps.set(id,tile);
  return tile;
}
export function mark(ctx:Pen,no:number,id:number,x:number,y:number,u:number,v:number,a:number,t:number,key:number,data:Uint16Array){
  ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(Math.atan2(v,u));
  ctx.drawImage(stamp(id),-12,-12,24,24);ctx.restore();
}
