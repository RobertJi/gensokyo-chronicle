// Layered miniature figures based on the seven portraits in
// public/images/th12/characters. Local coordinates follow the crane.
import {glow} from '../icicleFall';
import {tau} from './field.ts';
type Pen=CanvasRenderingContext2D;
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const palette: Record<string,string[]>={
  nazrin:['#ccc5cd','#75687d','#4a465e','#ce2851'],
  kogasa:['#86e6ed','#3682b3','#1e9eaf','#2698be'],
  ichirin:['#a7adec','#454e84','#37418b','#6c61ba'],
  murasa:['#475564','#262443','#f7fff9','#169686'],
  shou:['#ffe17d','#e67d27','#b33629','#da6720'],
  byakuren:['#bc76c6','#e99a63','#47305d','#8f4d9a'],
  nue:['#58496b','#26213a','#2b223c','#e33147']
};
const paths=new Map<string,Path2D>();
export function shipFigure(ctx:Pen,owner:string,t:number,poster:boolean){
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
  if(owner==='nazrin'){
    ctx.save();ctx.rotate(.09*lift);
    paint('M6 8Q23 21 24 9Q24 3 20 6Q23 5 23 9Q22 19 7 6Z',shade,.7);ctx.restore();
  }
  if(owner==='kogasa'){
    ctx.save();ctx.translate(-10,-6);ctx.rotate(-.51+.07*wave);
    paint('M-1 -10H1V18H-1Z',gold);
    paint('M-18 -5Q-10 -17 0 -16Q12 -15 18 -5Q10 -8 5 -4Q-2 -8 -7 -4Q-12 -8 -18 -5Z','#9f498a');
    oval(0,-11,5,3,white,1);oval(0,-11,2,2,ink);
    paint('M-14 -6Q-19 8 -10 12Q-14 5 -10 -6Z','#fd7193');ctx.restore();
  }
  if(owner==='nue')pair(s=>{
    const c=s<0?red:'#55a2ff';
    for(let j=0;j<3;j++){
      ctx.save();ctx.rotate(-.67+.48*j+.09*wave);
      paint('M5 4Q15 -8 24 -1L21 4Q17 -5 6 6Z',c);ctx.restore();
    }
  });
  if(owner==='ichirin'||owner==='byakuren'){
    paint('M-10 -9Q-13 8 -19 11Q-5 16 2 11Q12 17 19 9Q12 8 10 -10Z',owner==='ichirin'?dress:shade);
  }
  pair(()=>{
    oval(4.3,14,2.15,3.25,white,1);oval(4.5,16,2.6,1.6,ink);
    paint('M5 2L14 5L13 10L4 7Z',owner==='shou'?gold:white);
    oval(13.4,7,2.15,2.1,skin,.85);
  });
  paint('M-6 0H6L8 6L13 13Q1 17 -13 13L-8 6Z',dress,1.2);
  paint('M-11 11Q0 15 11 11L12 13Q0 16 -12 13Z',owner==='murasa'?shade:white,.4);
  paint('M-6 0L0 9L6 0Z',owner==='murasa'?shade:white,.55);
  paint('M-4 4L0 5L4 4L2 7H-2Z',owner==='nazrin'?gold:red,.65);
  if(owner==='byakuren')paint('M-6 3L6 10L-6 10L6 3',gold,.7);
  ctx.save();ctx.rotate(.045*lift);ctx.translate(0,-5);
  if(owner==='nazrin')pair(()=>{
    oval(9,-8,6.05,6.5,hair,1.22);oval(9,-8,4.1,4.4,'#ad7f95',.52);
  });
  oval(0,-.2,12,10,shade,1.08);oval(0,1.3,9.7,7.35,skin,1);
  if(owner==='ichirin')paint('M-12 5Q-17 -14 0 -16Q17 -14 12 5L9 -2Q0 -11 -9 -2Z',dress,1.1,white);
  paint('M-10 5Q-16 -5 -6 -10Q6 -15 12 -4L11 6L8 1L6 -4L3 0L2 -5L-3 0L-4 -5L-7 -1Z',hair,.96);
  paint('M-8 -6Q-4 -11 4 -9L-2 -7L-2 -8Z',white,0);
  pair(s=>{
    const open=Math.min(1,Math.abs(t%3.37-3)*15);
    oval(4.6,2.2,1.55,2.35*open+.19,ink);
    if(open>.51){
      oval(4.6,2.7,1.15,1.47,owner==='kogasa'&&s>0?red:eye);
      oval(4.25,1.55,.55,.65,white);
    }
    oval(7,4.6,1.5,.64,'#ee998c');
  });
  paint('M-1 5Q0 6 1 5',skin,.66);
  if(owner==='murasa')paint('M-10 -8Q-12 -17 0 -14Q12 -17 10 -8Q0 -11 -10 -8Z',white);
  if(owner==='shou')pair(()=>paint('M3 -9L7 -13L8 -9L12 -11L9 -6Z',gold));
  ctx.restore();
  ctx.save();ctx.translate(13,7);ctx.rotate(.27+wave*.17);
  if(owner==='nazrin'){
    paint('M-1 -2H1L2 5H-1Z',gold,.65);
    paint('M0 4L4 8L0 13L-4 8Z','#947dd9',1);
    paint('M-3 8L0 5L1 9Z',white,0);
  }else if(owner==='murasa'){
    paint('M-1 -13H1V3L6 0L5 5L0 8L-6 4L-7 0L-1 3Z','#8cb6cc',1);
    oval(0,-13,3,3,'#7d9dbb',1);oval(0,-13,1.4,1.4,ink);
  }else if(owner==='ichirin'){
    ctx.beginPath();ctx.arc(2,-3,6,0,tau);ctx.lineWidth=2;ctx.strokeStyle=gold;ctx.stroke();
  }else if(owner==='shou'){
    paint('M-4 1H4L2 -2L4 -4L0 -11L-4 -4L-2 -2Z',gold);
    oval(0,-4,1.7,2.2,red);
  }else if(owner==='byakuren'){
    for(let j=0;j<5;j++)oval(-j*3,-j*.9,2,1.4,['#82f3fe','#adffc0',gold,'#f59275','#ff8bf9'][j],.2);
  }else if(owner==='nue')paint('M-1 9V-9L-4 -11V-16L0 -12L4 -16V-11L1 -9V9Z',gold);
  ctx.restore();ctx.restore();
}
