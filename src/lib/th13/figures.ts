import {figure} from '../th06/figures';
import {shipFigure} from '../th12/figures';
import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;

// Dress and accessories follow the portraits provided with the entries.
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const palette: Record<string,string[]>={
  kyouko:['#498883','#234c4b','#ee938f','#4e9b63'],
  yoshika:['#59517a','#373253','#b42d34','#8152ac'],
  seiga:['#45649e','#24396d','#79bae4','#4163a4'],
  tojiko:['#bbd39f','#638974','#29644a','#76a778'],
  futo:['#dddceb','#a094b7','#fff6ec','#705383'],
  miko:['#e9bf92','#a2705b','#d5aedc','#ad694c'],
  mamizou:['#9f5738','#69331e','#d49a3a','#9b482e']
};
const paths=new Map<string,Path2D>();

export function spiritFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  if(owner==='nue'||owner==='kogasa')return shipFigure(ctx,owner,t,poster);
  ctx.lineJoin='round';ctx.lineCap='round';
  if(poster)ctx.scale(1.63,1.63);
  glow(ctx,32,'#78d5ffac');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#adf0ffbb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
  if(owner==='yuyuko')return figure(ctx,owner,t);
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
  ctx.save();ctx.translate(0,1.12*wave);
  if(owner==='mamizou'||owner==='kyouko'){
    const large=owner==='mamizou';
    ctx.save();ctx.scale(large?1:.72,large?1:.72);ctx.rotate(wave*.1);
    paint('M-4 9C-31 20 -27 -5 -19 -8Q-19 0 -4 4Z','#955331',1);
    if(large)paint('M-23 -3Q-20 3 -13 2L-9 3Q-13 10 -25 5ZM-24 8Q-20 11 -16 10L-13 14L-19 14Z','#512e24',0);
    ctx.restore();
  }
  if(owner==='seiga')pair(side=>{
    ctx.save();ctx.rotate(.11*wave*side);
    paint('M7 4C26 -7 11 -17 17 -14C29 -7 12 10 23 13Q12 14 14 3L8 8Z','#e3faffb5',.66,'#94bffc');
    ctx.restore();
  });
  if(owner==='tojiko')pair(side=>{
    ctx.save();ctx.rotate(wave*.12*side);
    paint('M0 7C16 8 1 16 11 20Q-2 19 0 7Z','#caffdbbb',.7,'#68cd9c');ctx.restore();
  });
  else pair(()=>{
    oval(4.3,14,2.15,3.25,white,1);oval(4.5,16,2.6,1.6,ink);
  });
  const skirt=owner==='yoshika'?ink:owner==='futo'?'#685083':owner==='mamizou'?'#823526':owner==='miko'?'#9561ad':dress;
  paint('M-7 4H7L13 13Q1 17 -13 13Z',skirt,1);
  paint('M-6 0H6L8 9L0 8L-8 9Z',dress,1);
  if(owner==='kyouko'||owner==='futo'||owner==='seiga'){
    paint('M-5 0L1 6L-2 8L6 0Z',white,.55);
    paint('M-7 6Q0 8 7 6V9Q0 11 -7 9Z',owner==='kyouko'?'#834431':skirt,.7);
  }
  if(owner==='yoshika'||owner==='tojiko'){
    for(const y of [5,8,11])paint('M-3 '+y+'l3 -1l3 1l-2 1h-2Z',owner==='yoshika'?gold:white,.45);
  }
  if(owner==='futo')for(const y of [5,9])oval(0,y,2,2,ink);
  if(owner==='miko')paint('M-8 6L8 8L7 11L-8 9Z',gold,.7);
  pair(side=>{
    ctx.save();ctx.translate(5,3);ctx.rotate((owner==='yoshika'?-.39:.21)+wave*.09*side);
    paint('M0 0L7 -1L9 5L2 6Z',dress,.85);oval(9.3,1.8,2.4,2.1,skin,.75);
    ctx.restore();
    if(owner==='kyouko'){
      ctx.save();ctx.rotate(.08*wave*side);
      paint('M6 -15Q11 -22 17 -6Q15 0 9 -5Z','#794431',1);ctx.restore();
    }
    if(owner==='mamizou')oval(10,-12,4.1,4.1,shade,1);
    if(owner==='miko'){
      paint('M3 -10L11 -21L10 -13L14 -16L9 -7Z',hair);
      oval(11,-4,3.1,5.3,'#54366d',.8);oval(12,-4,1.7,3.3,gold);
    }
    if(owner==='seiga')oval(4.9,-15,4,5,hair,1);
  });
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
  if(owner==='yoshika'){
    paint('M-12 -7Q-9 -19 6 -14L12 -8L10 -5Q2 -8 -12 -4Z','#4e4276');
    paint('M-5 -6L-4 1L0 0L-1 -7Z','#ffdaa2',.65);
    paint('M-4 -6L-2 -4L-4 -3L-2 0L-1 -4Z',red,0);oval(-3,-9,1.65,1.6,gold);
  }
  if(owner==='kyouko')pair(()=>{
    paint('M7 -8Q16 -2 10 9L8 3L10 -1Z',hair,.6);
  });
  if(owner==='seiga')paint('M-12 -5L-16 -7L12 -11L13 -10Z',white,.75);
  if(owner==='futo'||owner==='tojiko'){
    const hat=owner==='futo'?'#3a3759':ink;
    paint('M-6 -8L-3 -19Q0 -24 3 -19L6 -8Q0 -11 -6 -8Z',hat);
    paint('M-4 -14L4 -17L4 -15L-5 -13Z',white,.45);
    if(owner==='tojiko')pair(()=>paint('M3 -10Q9 -18 11 -12Q11 -9 4 -11Z','#dbcdd5'));
  }
  if(owner==='mamizou'){
    paint('M-8 -10Q-4 -16 4 -12Q-2 -7 -8 -10Z','#8aac48');
    pair(()=>oval(4.7,2.5,3.7,3.1,'#fffffa23',.85));
  }
  ctx.restore();
  ctx.save();ctx.translate(13,5);ctx.rotate(.28+lift*.12);
  if(owner==='kyouko'){
    paint('M-1 -14H1V5H-1Z','#efc679');
    paint('M-1 3H1L6 14L-6 14Z','#e6b862');
    paint('M-2 5L2 5L3 7L-3 7Z','#a44c35',.6);
    paint('M-1 8V14H0L1 8Z','#7a482b',0);
  }else if(owner==='miko'){
    paint('M-1 5L-2 -12Q0 -14 2 -12L1 5Z',gold);
  }else if(owner==='futo'){
    for(let i=0;i<3;i++)oval(1,-i*1.55,6,.94,white,.64);
  }
  ctx.restore();ctx.restore();
}
