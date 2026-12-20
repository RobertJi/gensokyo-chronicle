// Palette and costume details from this site's TH11 character portraits
// and the TH10 portrait of the Extra stage midboss.
import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const palette: Record<string,string[]>={
  kisume:['#64ba86','#235d5c','#e8e5d8','#13745b'],
  yamame:['#ffd876','#c18044','#623434','#963945'],
  parsee:['#ffe598','#d09a54','#473e72','#14875a'],
  yuugi:['#ffdf89','#d2823e','#545099','#cf2747'],
  satori:['#f7a3d5','#af589d','#77a4e3','#943486'],
  rin:['#e84b4a','#7b1c30','#244444','#a1184b'],
  utsuho:['#504259','#261c36','#56904f','#db2534'],
  sanae:['#96df9b','#3c9160','#4776cd','#2b7c73'],
  koishi:['#a9dec5','#50968b','#edc24d','#3c8172']
};
const paths=new Map<string,Path2D>();
export function earthFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  const [hair,shade,dress,eye]=palette[owner];
  const wave=Math.sin(t*3.7),lift=Math.cos(t*3);
  function paint(d:string,fill:string,line=.9,edge=ink){
    let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
    if(line){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke(p)}
    ctx.fillStyle=fill;ctx.fill(p);
  }
  function oval(x:number,y:number,r:number,h:number,c:string,outline=0){
    ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);ctx.fillStyle=c;ctx.fill();
    if(outline){ctx.strokeStyle=ink;ctx.lineWidth=outline;ctx.stroke()}
  }
  function pair(fn:(side:number)=>void){
    for(const s of [-1,1]){ctx.save();ctx.scale(s,1);fn(s);ctx.restore()}
  }
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  if(poster)ctx.scale(1.63,1.63);
  glow(ctx,33,'#92e6ffc9');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#adf0ffbb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
  ctx.translate(0,1.18*wave);
  if(owner==='kisume'){
    ctx.rotate(.065*lift);
    paint('M-14 6Q-18 -29 0 -25Q18 -29 14 6L12 5Q14 -23 0 -23Q-14 -23 -12 5Z','#c29451',.64);
    oval(0,6,15,5,'#693830',1);
  }
  if(owner==='yamame'){
    oval(0,-13,9,7,shade,1);
    paint('M0 -12L-9 -21L-12 -14L-7 -11H7L12 -14L9 -21Z',gold);
  }
  if(owner==='yuugi'||owner==='sanae'||owner==='utsuho')paint('M-9 -8Q-16 10 -19 12L-6 13L5 12L17 14Q12 4 10 -7Z',shade);
  if(owner==='utsuho')pair(()=>{
    ctx.rotate(.1*wave);
    paint('M6 0Q17 1 24 -14Q27 -5 21 2L25 -1L19 9L20 7Q15 15 8 12Z',ink,.65,'#9794ca');
  });
  if(owner==='rin')pair(()=>{
    paint('M3 -11L11 -21L12 -7Z',ink);
    for(let i=0;i<5;i++)oval(10+Math.sin(i+wave),i*3,2.6,2.8,i%2?shade:hair,.62);
  });
  if(owner==='satori'||owner==='koishi'){
    const wire=owner==='satori'?red:'#5ba4c6';
    ctx.save();ctx.rotate(.06*lift);
    paint('M12 6C35 -14 2 -13 17 9C29 28 -18 12 -17 1C-14 -18 4 15 12 6Z','#0000',1.5,wire);
    ctx.restore();
  }
  pair(()=>{
    oval(4.3,14,2.15,3.25,white,1);oval(4.5,16,2.6,1.6,ink);
    paint('M5 2L14 5L13 10L4 7Z',owner==='yamame'?dress:white);
    oval(13.4,7,2.15,2.1,skin,.85);
  });
  paint('M-6 0H6L8 6L13 13Q1 17 -13 13L-8 6Z',dress,1.2);
  paint('M-11 11Q0 15 11 11L12 13Q0 16 -12 13Z',owner==='yamame'?gold:white,.4);
  paint('M-6 0L0 9L6 0Z',owner==='yamame'?gold:white,.55);
  paint('M-4 4L0 5L4 4L2 7H-2Z',owner==='parsee'?gold:red,.65);
  if(owner==='kisume'){
    paint('M-15 5Q0 9 15 5L12 18Q0 22 -12 18Z','#b97c46',1.35);
    for(let i=-2;i<=2;i++)paint('M'+i*5+' 7L'+i*4+' 18',ink,.57);
    paint('M-15 6Q0 10 15 6L14 9Q0 13 -14 9ZM-13 15Q0 18 13 15L12 17Q0 20 -12 17Z',gold,.72);
    pair(()=>{oval(11.4,5,3,2.4,skin,.69);oval(11,-10,5,5,hair,.83)});
  }
  if(owner==='yamame'){
    paint('M-8 6L8 6L9 8L-9 8Z',gold);
    for(let i=-1;i<=1;i++)oval(6.2*i,11,1.63,1.63,gold);
  }
  if(owner==='parsee')pair(()=>paint('M7 -6L17 -9L9 -1Z',skin));
  ctx.save();ctx.rotate(.045*lift);ctx.translate(0,-5);
  oval(0,-.2,12,10,shade,1.08);oval(0,1.3,9.7,7.35,skin,1);
  paint('M-10 5Q-16 -5 -6 -10Q6 -15 12 -4L11 6L8 1L6 -4L3 0L2 -5L-3 0L-4 -5L-7 -1Z',hair,.96);
  paint('M-8 -6Q-4 -11 4 -9L-2 -7L-2 -8Z',white,0);
  pair(()=>{
    const open=Math.min(1,Math.abs(t%3.37-3)*15);
    oval(4.6,2.2,1.55,2.35*open+.19,ink);
    if(open>.51){
      oval(4.6,2.7,1.15,1.47,eye);
      oval(4.25,1.55,.55,.65,white);
    }
    oval(7,4.6,1.5,.64,'#ee998c');
  });
  paint('M-1 5Q0 6 1 5',skin,.66);
  if(owner==='parsee')paint('M-10 6L7 9L11 5L9 10L-7 11Z','#bd7332');
  if(owner==='yuugi'){
    paint('M-3 -7L2 -21L3 -7Z',red);
    paint('M-1 -9L1 -16L1 -9Z',white,0);
  }
  if(owner==='satori')paint('M-11 -4Q-5 -16 5 -11Q12 -14 10 -8L7 -6L4 -9Q-5 -13 -11 -4Z',gold);
  if(owner==='koishi'){
    oval(0,-11,10,5,ink);oval(0,-8,15,2.5,ink,.7);
    paint('M-10 -12Q0 -9 10 -11V-9Q0 -7 -10 -10Z',gold,.42);
    oval(9,-9,2.5,2.5,gold);
  }
  if(owner==='sanae'){
    oval(-8,-7,4,3,'#4cc695',1);
    for(const x of [-10,-6])oval(x,-9,1.1,1.3,white,.73);
    paint('M9 -3Q18 0 9 4Q6 6 13 7',white,1,white);
  }
  if(owner==='utsuho')paint('M0 -11L-10 -16L-8 -6L0 -9L9 -6L9 -16Z','#51ba7c');
  ctx.restore();
  if(owner==='satori'||owner==='koishi'||owner==='utsuho'){
    const x=owner==='utsuho'?0:12+lift;
    oval(x,7,4.4,4.3,owner==='koishi'?'#596591':red,1);
    oval(x,7,3,owner==='koishi'?.42:1.9,white,.66);
    if(owner!=='koishi')oval(x,7,1.25,1.6,ink);
  }
  if(owner==='yuugi'||owner==='utsuho'){
    ctx.save();ctx.translate(14,6);ctx.rotate(.38+.14*wave);
    if(owner==='yuugi')paint('M-5 -4H5L3 0H1V3H4V4H-4V3H-1V0H-3Z',red);
    else paint('M-3 -10H3L4 6H-4Z','#bc8147');
    ctx.restore();
  }
  ctx.restore();
}
