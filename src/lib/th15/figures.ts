// Costumes adapted from the seven portraits supplied in public/images/th15.
import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const palette: Record<string,string[]>={
  seiran:['#96bbef','#526da4','#7292c4','#b73543'],
  ringo:['#ffdb88','#c68652','#ee802d','#b64b35'],
  doremy:['#6863ab','#332750','#262346','#ad3349'],
  sagume:['#eeeafa','#a9a0c9','#d4c9e2','#a44169'],
  clownpiece:['#ffdc6b','#ee9148','#4b72c5','#ba3642'],
  junko:['#ffd762','#c16a33','#9f2442','#c43d42'],
  hecatia:['#f24b51','#942644','#303045','#b02d3a']
};
const paths=new Map<string,Path2D>();
export function lunarFigure(ctx:Pen,owner:string,t:number,poster:boolean,no=0){
  const earth=owner==='hecatia'&&(no===111||no===115);
  const moon=owner==='hecatia'&&(no===112||no===116);
  const [hair,shade,dress,eye]=earth?['#4a99fa','#3049a1','#303045','#1d57cd']:
    moon?['#ffe265','#bc742f','#303045','#9a5825']:palette[owner];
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
  if(owner==='junko'||owner==='clownpiece'||owner==='hecatia'){
    paint('M-10 -6Q-16 1 -13 7L-18 12L-9 11Q-6 16 0 9Q6 16 9 11L18 12Q13 11 10 -6Z',shade);
  }
  if(owner==='sagume'){
    ctx.save();ctx.rotate(.08*wave);
    paint('M-6 6Q-14 -14 -23 -10Q-26 -2 -21 7L-22 1L-16 10L-16 5L-11 10Z',white);
    ctx.restore();
  }
  if(owner==='clownpiece')pair(()=>{
    ctx.rotate(.1*wave);
    paint('M7 6Q10 -3 22 -5Q21 4 7 6Z','#a3ceffbc');
  });
  if(owner==='seiran'||owner==='ringo')pair(side=>{
    ctx.rotate(.05*lift*side);
    if(owner==='seiran'){
      paint('M4 -9Q8 -30 14 -25Q17 -21 7 -9Z',white);
      paint('M6 -12Q11 -26 13 -24Q15 -20 6 -12Z','#eea3a4',0);
    }else{
      paint('M6 -12Q18 -10 16 3Q12 3 6 -12Z',white);
      paint('M9 -9Q15 -7 15 1Q14 1 9 -9Z','#e69598',0);
    }
  });
  pair(()=>{
    oval(4.3,14,2.15,3.25,white,1);oval(4.5,16,2.6,1.6,ink);
    paint('M5 2L14 5L13 10L4 7Z',owner==='junko'?ink:dress);
    oval(13.4,7,2.15,2.1,skin,.85);
  });
  paint('M-6 0H6L8 6L13 13Q1 17 -13 13L-8 6Z',dress,1.2);
  paint('M-11 11Q0 15 11 11L12 13Q0 16 -12 13Z',owner==='junko'?gold:white,.4);
  paint('M-6 0L0 9L6 0Z',white,.55);
  paint('M-4 4L0 5L4 4L2 7H-2Z',owner==='sagume'?'#823653':red,.65);
  if(owner==='seiran'){
    paint('M-9 7L0 9L9 7L9 9L-7 11Z',red);
    oval(0,6,2.3,2.1,gold,.4);oval(1,5,1.9,1.65,dress);
  }
  if(owner==='clownpiece'){
    paint('M0 2L-6 3L-12 13H0Z',red);
    paint('M0 4L-7 5L-8 7L0 6ZM0 9L-9 9L-11 11H0Z',white,0);
    for(const x of [2,5,8])oval(x,x===5?7:10,1,1,white);
  }
  if(owner==='junko')pair(()=>paint('M6 1L18 5L14 15L8 12Z',ink,.74,gold));
  if(owner==='doremy')for(let i=-2;i<=2;i++)oval(i*4,8-Math.abs(i),2,2,white,.46);
  if(owner==='hecatia')paint('M-9 8H9L13 13Q0 16 -13 13Z','#bd214e');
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
  if(owner==='ringo')paint('M-12 -6Q-7 -16 4 -13Q13 -12 12 -8L-9 -4Z','#79503d');
  if(owner==='doremy'||owner==='clownpiece'){
    paint('M-12 -6Q-3 -22 12 -14Q16 -12 17 -2Q4 -14 11 -6Q1 -11 -12 -6Z',owner==='doremy'?'#b43458':'#9e286a');
    for(const x of [-9,-3,4,10,17])oval(x,x===17?-2:-9+x*x/39,2,2,owner==='doremy'?white:gold,.6);
  }
  if(owner==='junko'){
    paint('M-11 -7L-14 -13Q0 -24 14 -13L11 -7Q0 -13 -11 -7Z',ink,.91,gold);
    oval(0,-13,2,2,gold);
  }
  if(owner==='hecatia'){
    oval(0,-10,11,2.7,ink);oval(0,-15+lift,5,5,earth?'#3f89df':moon?'#ffea89':'#a83b45',1);
    pair(()=>{oval(17,0+wave,3.6,3.6,white,.7)});
  }
  ctx.restore();
  ctx.save();ctx.translate(-13,7);ctx.rotate(-.33+.15*lift);
  if(owner==='seiran'){
    paint('M-1 -10H1V7H-1Z','#ad6c39');
    paint('M-6 -14H5V-7H-6Z','#b97549');
    oval(-6,-10.5,1.6,3.55,'#edb673',.7);
  }
  if(owner==='ringo'||owner==='clownpiece'){
    paint('M-1 -11H1V4H-1Z','#9f6545');
    if(owner==='ringo')[red,white,'#89bf56'].forEach((c,i)=>oval(0,-12+i*3.8,2.45,2.45,c,.7));
    else {oval(0,-12,4,5+lift,'#ff6029',.7);oval(0,-11,2.6,4,gold)}
  }
  oval(0,0,2.1,2,skin,.63);ctx.restore();
  ctx.restore();
}
