import { clamp, ease, pi, tau, type Hue, type Script } from '../th06/chart.ts';

type Pen = CanvasRenderingContext2D;
// 按飞行方向画在局部坐标系中，+X 指向前方。前翅外展，后翅较短，薄翼透出底色。
export function butterfly(p:Pen,h:Hue) {
  const [ink,edge,light,veil]=h==='red' ? ['#a31030','#eb4354','#ff966e','#fff0ca']
    :h==='gold' ? ['#945113','#e8981c','#ffd46b','#fff6d8']
    :h==='green' ? ['#126348','#32ad79','#73ebae','#e0fffc']
    :h==='cyan' ? ['#25406a','#49769b','#a6ddea','#f3faff']
    :h==='blue' ? ['#24206a','#4453ae','#83a9ff','#eaefff']
    :h==='rose' ? ['#792349','#c44387','#ff93ce','#ffedfa']
    :['#491e76','#8746ac','#d192ff','#f7eaff'];
  const halo=p.createRadialGradient(0,0,3,0,0,16);
  halo.addColorStop(0,light+'98');
  halo.addColorStop(.36,light+'55');
  halo.addColorStop(.74,light+'20');
  halo.addColorStop(1,light+'00');
  p.fillStyle=halo;
  p.fillRect(-16,-16,32,32);

  // 翅缘有浅色窄边和弧形缺口，细纹止于翼尖内侧。
  const fore=new Path2D('M-3 -4 C-1 -9 4 -14.7 9.8 -15.1 C12.9 -15.5 12.1 -12 11 -10.1 Q11.9 -8.6 9.8 -7.2 Q10.1 -5.4 7 -4.9 Q7 -3.3 4 -2.4 L2 -2 Z');
  const hind=new Path2D('M0 -5 Q-2.7 -12.3 -6.9 -11.8 Q-10 -11.7 -10.2 -9 L-13.7 -10.1 Q-13 -8.7 -10.9 -7.4 Q-11 -5.1 -9 -4.9 Q-8 -2 -4 -2 Z');
  const veins=new Path2D('M4 -5 Q8 -8 9.9 -13.9 M1 -6 Q4 -11 9.1 -13.9 M6 -4 L9.4 -7.5 M-3 -5 Q-6 -9 -9.7 -9.8 M-5 -3.8 Q-8 -5 -10 -8');
  const wash=p.createRadialGradient(0,0,5,0,0,19);
  wash.addColorStop(0,veil+'b9');
  wash.addColorStop(.42,light+'4c');
  wash.addColorStop(.74,veil+'50');
  wash.addColorStop(1,light+'2a');
  for (const sign of [-1,1]) {
    p.save();
    p.scale(1,sign);
    p.fillStyle=wash;
    p.strokeStyle=veil+'85';
    p.lineWidth=.76;
    p.lineJoin='round';
    for (const wing of [fore,hind]) { p.fill(wing); p.stroke(wing); }
    p.strokeStyle=veil+'78';
    p.lineWidth=.68;
    p.stroke(veins);
    p.fillStyle=veil+'c2';
    for(const [x,y,r] of [[8.9,-10,.85],[9.6,-8.2,.53],[-7.7,-8,.82],[-8.7,-6.5,.5]]) {
      p.beginPath();p.arc(x,y,r,0,tau);p.fill();
    }
    p.restore();
  }
  // 白芯和深色环始终同心，外侧第二圈白光柔和地融入翅根。
  const iris=p.createRadialGradient(0,0,0,0,0,10);
  for(const [r,color] of [[0,'#ffffff'],[.23,'#ffffff'],[.31,veil],[.39,edge],
    [.49,ink],[.56,ink],[.63,edge],[.70,veil+'e4'],[.77,veil+'af'],
    [.87,light+'66'],[1,light+'00']] as const) iris.addColorStop(r,color);
  p.fillStyle=iris;
  p.fillRect(-10,-10,20,20);
}

// 折扇以扇钉为轴。渐变、扇骨与樱枝只绘制一次，回拖时不累积花瓣。
let fan: HTMLCanvasElement | undefined;
function foldingFan() {
  if(fan)return fan;
  const tile=document.createElement('canvas');
  tile.width=1440; tile.height=734;
  const p=tile.getContext('2d')!;
  p.setTransform(2,0,0,2,720,724);
  const rim=new Path2D();
  rim.arc(0,0,350,-pi+.38,-.38);
  rim.arc(0,0,126,-.38,-pi+.38,true);rim.closePath();
  const grad=p.createLinearGradient(-257,-177,257,-177);
  for(const [stop,color] of [[0,'#3469ab'],[.28,'#523b8c'],[.52,'#68205c'],[.8,'#b41145'],[1,'#fe506a']] as const)
    grad.addColorStop(stop,color);
  p.fillStyle=grad;p.fill(rim);
  p.save();p.clip(rim);
  const branch=new Path2D('M-245 -173Q-170 -179 -124 -240Q-87 -284 -47 -274M-135 -225Q-160 -265 -150 -308M-92 -266Q-67 -307 -26 -336M-140 -219L-49 -238L-8 -260M-97 -227L-65 -204');
  for(const sign of [1,-1]){
    p.save();p.scale(sign,1);p.strokeStyle='#f4d0f698';p.lineWidth=3.6;p.stroke(branch);
    for(let i=1;i<=122;i++){
      const x=-(i*79%194),y=-275-x*.34-39*Math.cos(i*1.56)-42*Math.sin(i*.5);
      p.save();p.translate(x,y);p.rotate(i);
      p.fillStyle=i%3?'#ffe4faa3':'#ffe5ed5c';
      p.beginPath();
      for(let j=0;j<5;j++){
        p.rotate(tau/5);
        const r=2.7+i%8;
        p.moveTo(0,0);p.bezierCurveTo(-r*.7,-.25*r,-r*.3,-1.25*r,0,-.81*r);
        p.bezierCurveTo(r*.3,-1.25*r,r*.7,-.25*r,0,0);
      }
      p.fill();p.restore();
    }
    p.restore();
  }
  for(let i=0;i<26;i++) {
    const da=(pi-.76)/26,a=-pi+.38+da*i;
    p.beginPath();p.moveTo(0,0);p.arc(0,0,354,a,a+da);p.closePath();
    p.fillStyle=i%2?'#eee4ff10':'#12041940';p.fill();
    p.strokeStyle='#fff7d763';p.lineWidth=1;p.stroke();
  }
  p.restore();
  p.strokeStyle='#ffb8d5';p.lineWidth=5;p.stroke(rim);
  p.strokeStyle='#fff4bc';p.lineWidth=1.3;p.stroke(rim);
  for(const r of [132,136,337,342]) {
    p.beginPath();p.arc(0,0,r,-pi+.38,-.38);p.stroke();
  }
  fan=tile;
  return tile;
}

export function blossomField(ctx:Pen,c:Script,t:number) {
  const p=c.boss(t);
  const last=c.id==='th07-113', sakura=c.id==='th07-109', first=c.id==='th07-93';
  ctx.save();
  const g=ctx.createLinearGradient(30,85,357,406);
  g.addColorStop(0,'#41195084');g.addColorStop(.52,'#85145249');g.addColorStop(1,'#100a3273');
  ctx.fillStyle=g;ctx.fillRect(0,0,432,504);
  if(!last && !first){
    const u=c.id==='th07-97'?ease(t/.8):1;
    ctx.save();
    ctx.translate(p.x,p.y+177);
    ctx.scale(.08+.92*u,1);
    ctx.rotate(.032*Math.sin(t*1.5));
    ctx.globalAlpha*=sakura?.85:.67;
    ctx.drawImage(foldingFan(),-360,-362,720,367);
    ctx.restore();
  }
  ctx.save();ctx.translate(p.x,p.y);
  ctx.rotate(t*.16);
  ctx.strokeStyle='#ffbfd54c';
  for(const r of [181,185,196,199]){
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.lineWidth=r===185?2.6:1;ctx.stroke();
  }
  for(let i=0;i<64;i++){
    ctx.rotate(tau/64);
    ctx.fillStyle=i%4?'#ffe5ed46':'#ffe5ed94';ctx.fillRect(-.85,186,1.7,i%4?5:9);
  }
  ctx.restore();
  if(last||sakura) {
    for(let j=0;j<55;j++){
      ctx.save();
      ctx.translate((j*97+24*Math.sin(t+j*6.45))%456-8,(j*257+(13+j%24)*t)%534-12);
      ctx.rotate(j+t*(j%2?1.55:-.79));
      ctx.fillStyle=j%3?'#ffb7d657':'#f3c2ff96';
      ctx.beginPath();ctx.ellipse(0,0,.75+Math.abs(Math.sin(t+j))*1.4,4.2,0,0,tau);ctx.fill();
      ctx.restore();
    }
  }
  if(first || last){
    ctx.save();
    ctx.translate(p.x,p.y);
    const center=ctx.createRadialGradient(0,0,1,0,0,first?52:39);
    center.addColorStop(0,first?'#ffeeffe8':'#eac2fb9d');
    center.addColorStop(.52,first?'#ff94bbd2':'#f0c8f060');
    center.addColorStop(1,'#ff539100');
    ctx.fillStyle=center;ctx.fillRect(-56,-56,112,112);ctx.restore();
  }
  if(last){
    ctx.translate(p.x,p.y);
    const a=t%6.9,n=6+2*Math.floor(t/6.9);
    for(let i=0;i<n;i++){
      const col=i%2?'#74ffff':'#ff60b6';
      const halo=ctx.createRadialGradient(75,0,0,75,0,25);
      halo.addColorStop(0,'#fff');halo.addColorStop(.36,col+'dd');halo.addColorStop(1,col+'00');
      ctx.save();ctx.globalAlpha*=clamp((5.75-a)*2);
      ctx.fillStyle=halo;ctx.fillRect(50,-25,50,50);ctx.restore();ctx.rotate(tau/n);
    }
  }
  ctx.restore();
}
