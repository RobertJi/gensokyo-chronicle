import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;

// Palette, clothing and accessories adapted from the site's portraits.
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const paths=new Map<string,Path2D>();
const palette:Record<string,string[]>={
  larva:['#83dfcf','#2f8579','#4d912f','#267873'],
};
export function seasonFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  ctx.lineJoin='round';ctx.lineCap='round';
  if(poster)ctx.scale(1.52,1.52);
  glow(ctx,34,'#78d5ffac');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#adf0ffbb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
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
  if(owner==='larva')pair(()=>{
    ctx.save();ctx.rotate(.12*lift);ctx.scale(.86+.12*wave,1);
    paint('M6 0Q12 -14 25 -12Q29 -7 19 1Q25 8 18 11L18 16L14 11Q6 10 6 0Z','#1b2532',1);
    paint('M9 -2Q14 -11 23 -10L20 -6Z',gold,.6);
    paint('M10 -1L23 -6L18 -1ZM10 0L17 2L18 6L14 5L14 9Z','#ffbd39',.7);
    oval(19,7,1.5,1.5,red);oval(21,-2,1.2,.8,white);oval(24,-5,1,.9,white);
    ctx.restore();
  });
  pair(()=>{oval(4.3,13,2.1,3.4,skin,.7);oval(4.6,15,2.1,1.45,skin,.5)});
  paint('M-7 4H7L13 13Q0 16 -13 13Z',dress,1);
  if(owner==='larva')paint('M-12 12L-6 6L-5 13L0 6L4 13L7 8L11 12L5 11L3 15L-3 12L-7 15Z','#c0da49',.6);
  paint('M-7 0H7L7 8L0 10L-8 9Z',dress,1);
  pair(side=>{
    ctx.save();ctx.translate(5,3);ctx.rotate(-.38+wave*.16*side);
    paint('M0 0L7 -1L9 5L2 6Z',dress,.85);
    oval(9.3,1.8,2.65,2.45,skin,.75);ctx.restore();
  });
  paint('M-5 2L0 4L5 1L3 5L0 5L-4 6Z',gold,.6);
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
  oval(0,5,.88,.54,'#a33247');
  if(owner==='larva'){
    pair(side=>{
      ctx.save();ctx.rotate(.05*wave*side);
      paint('M3 -8Q8 -20 13 -15Q8 -18 4 -7Z',ink,.5);
      oval(12,-15,1.8,1.2,ink);ctx.restore();
    });
    paint('M-14 -7L-9 -13L-5 -10L-10 -8L-9 -5Z','#f77b5f',1);
    oval(-10,-9,1.6,1.6,gold);
    paint('M-6 -9Q0 -17 6 -11L0 -11L-1 -7Z','#abd859',.75);
  }
  ctx.restore();ctx.restore();
}
