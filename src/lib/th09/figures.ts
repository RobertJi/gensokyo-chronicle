import {nightFigure} from '../th08/figures.ts';
import {windFigure} from '../th10/figures.ts';
import {glow} from '../icicleFall';
import {tau} from '../th08/rule/field.ts';
type Pen=CanvasRenderingContext2D;
// Four bosses are shown by a flower crest: petals, length, width, outer and inner colour, heart, leaf
const crests:Record<string,[number,number,number,string,string,string,string]>={
  medicine:[6,11,7.6,'#cfd6ff','#fffdf8','#8fbf7a','#5d9b68'],   // lily of the valley
  yuuka:[16,14.5,4.2,'#f2a81c','#ffe169','#6b3d1f','#5d9b3e'],   // sunflower
  komachi:[6,15.5,3.2,'#b3122a','#ff5a58','#ffd9a0','#8c1f33'],  // red spider lily
  eiki:[5,13,10.5,'#f48fb4','#fff0f5','#c8436f','#7d9a58'],      // cherry blossom
};
function crest(ctx:Pen,[n,length,width,outer,inner,heart,leaf]:typeof crests[string],owner:string,t:number){
  ctx.save();ctx.translate(0,1.1*Math.sin(t*3.7));ctx.lineJoin='round';ctx.lineCap='round';
  ctx.rotate(.12*Math.sin(t*1.7));
  const petal=(l:number,w:number,fill:string,line:string)=>{
    ctx.beginPath();ctx.moveTo(1.5,0);
    if(owner==='eiki'){ctx.bezierCurveTo(l*.3,-w*.75,l*.95,-w*.6,l,-w*.16);ctx.lineTo(l*.84,0);ctx.lineTo(l,w*.16);ctx.bezierCurveTo(l*.95,w*.6,l*.3,w*.75,1.5,0)}
    else{ctx.bezierCurveTo(l*.3,-w*.7,l*.8,-w*.55,l,0);ctx.bezierCurveTo(l*.8,w*.55,l*.3,w*.7,1.5,0)}
    ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=line;ctx.lineWidth=.85;ctx.stroke();
  };
  for(let j=0;j<3;j++){ctx.save();ctx.rotate(.5+j*tau/3);petal(length+3.5,5,leaf,'#241734');ctx.restore()}
  if(owner==='komachi'||owner==='yuuka')for(let j=0;j<n;j++){
    ctx.save();ctx.rotate((j+.5)*tau/n);
    if(owner==='yuuka')petal(length*.92,width,outer,'#5b2a10');
    else{
      // Long stamens curl past the petals
      ctx.strokeStyle='#ff6f6a';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(12,-7,18,-1);ctx.stroke();
      ctx.fillStyle='#ffe6b0';ctx.beginPath();ctx.arc(18,-1,1.1,0,tau);ctx.fill();
    }
    ctx.restore();
  }
  for(let j=0;j<n;j++){
    ctx.save();ctx.rotate(j*tau/n-tau/4);
    petal(length,width,outer,'#241734');ctx.translate(1,0);
    ctx.globalAlpha=.85;ctx.lineWidth=0;petal(length*.72,width*.55,inner,inner+'00');ctx.restore();
  }
  const r=owner==='yuuka'?5.6:owner==='komachi'?1.8:2.6;
  ctx.fillStyle=heart;ctx.strokeStyle='#241734';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fill();ctx.stroke();
  if(owner==='yuuka'||owner==='eiki')for(let j=0;j<10;j++){
    const a=j*tau/10,q=owner==='yuuka'?3.4:4.6;
    ctx.fillStyle=owner==='yuuka'?'#c98a35':'#ffd45b';ctx.beginPath();ctx.arc(q*Math.cos(a),q*Math.sin(a),.75,0,tau);ctx.fill();
  }
  ctx.restore();
}
/** In the same 432 × 504 coordinates as the paper crane */
export function flowerFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  if(owner==='aya')return windFigure(ctx,owner,t,poster);
  const flower=crests[owner];
  if(!flower)return nightFigure(ctx,owner,0,t,poster);
  if(poster)ctx.scale(1.39,1.39);
  glow(ctx,34,'#ffd9e6ac');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#ffe6eebb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
  crest(ctx,flower,owner,t);
}
