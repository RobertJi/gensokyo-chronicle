import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;

// Palette, clothing and accessories adapted from the site's portraits.
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const paths=new Map<string,Path2D>();
const palette:Record<string,string[]>={
  nemuno:['#e0dfec','#8789a3','#ffad3b','#962627'],
  narumi:['#b4ad9c','#70676b','#68556a','#9c6046'],
  lily:['#ffe384','#c5874e',white,'#b77b39'],
  aunn:['#9ae39d','#389879','#e65444','#31895c'],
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
  if(owner==='narumi')pair(()=>{
    paint('M4 -10Q16 -5 11 1L13 6L9 9L5 5Z',shade);
  });
  if(owner==='lily')pair(()=>{
    paint('M4 -10Q16 -8 12 4L17 8L11 10L13 13L6 10Z',hair);
    ctx.rotate(.16*lift);ctx.scale(.95+.1*wave,1);
    paint('M8 3Q15 -8 24 -13Q26 -5 21 -3L23 -3L21 2L17 2Q19 7 11 8Z','#fff9ffe3',.8,'#4c4674');
    paint('M9 3L23 -11L18 -3L20 -4L14 1L17 1Z','#b8dafd');
  });
  if(owner==='aunn')pair(()=>{
    ctx.rotate(.04*wave);
    paint('M6 -9Q18 -7 12 -2Q19 0 14 4Q19 9 12 12L6 6Z',shade);
    oval(12,5,3.9,3.2,hair,.7);oval(11,0,3.9,3.7,hair,.6);
    paint('M10 4Q16 3 13 7Q14 5 10 4Z',shade,.4);
  });
  if(owner==='nemuno')pair(()=>{
    paint('M8 -10Q15 -8 13 -1Q19 3 14 5Q20 11 16 14L7 11L6 -4Z',shade,1);
    paint('M9 -9Q15 -4 11 0Q17 2 12 6Q18 9 14 10L8 9Z',hair,.55);
  });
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
  if(owner==='nemuno'){
    paint('M-8 4H8L13 13L9 12L7 15L3 13L0 15L-4 13L-9 15L-12 13Z','#ce3830',.9);
    for(const x of [-7,-2,3,8])oval(x,11,1.1,1.2,'#ffc678');
  }
  if(owner==='larva')paint('M-12 12L-6 6L-5 13L0 6L4 13L7 8L11 12L5 11L3 15L-3 12L-7 15Z','#c0da49',.6);
  paint('M-7 0H7L7 8L0 10L-8 9Z',dress,1);
  pair(side=>{
    ctx.save();ctx.translate(5,3);ctx.rotate(-.38+wave*.16*side);
    paint('M0 0L7 -1L9 5L2 6Z',dress,.85);
    oval(9.3,1.8,2.65,2.45,skin,.75);ctx.restore();
  });
  if(owner==='nemuno'){
    ctx.save();ctx.translate(13,3);ctx.rotate(.34+.2*wave);
    paint('M-1 4H1V-12H-1Z','#71423e',1);
    paint('M-1 -6H5L9 -16L7 -24L-1 -22Z','#989bab',1);
    paint('M4 -7L7 -19V-23L9 -16L5 -7Z',white,0);
    ctx.restore();
  }
  if(owner==='narumi'){
    paint('M-10 4L-4 1L8 2L11 8L5 11L0 9L-6 12L-10 7Z','#c3343a');
    pair(()=>{oval(6,7,1.5,1.6,'#fff5d6',.7)});
    ctx.save();ctx.translate(-14,3);ctx.rotate(.14+.08*wave);
    paint('M-1 11H1V-14H-1Z','#a48358');
    oval(0,-14,3.15,4.3,gold,.8);oval(0,-14,1.8,2.65,shade,.55);
    pair(()=>oval(2.8,-11,1.4,2,gold,.6));ctx.restore();
  }
  if(owner==='lily'){
    paint('M-12 11L0 13L12 11L13 13L0 15L-13 13Z',red,.5);
    paint('M0 4L-7 2L-6 7L-2 6L-4 10L0 7L4 10L2 6L7 7L7 2Z',red);
  }
  if(owner==='aunn'){
    paint('M-8 4L0 8L8 4L6 8L0 10L-6 8Z',white,.65);
    pair(()=>{oval(6,11,1.5,1.2,white);oval(10,4,1,1,gold)});
    oval(0,7,2.13,2.05,gold,.65);
  }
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
  if(owner==='lily'){
    paint('M-13 -6L-9 -14L3 -16L10 -18L13 -6Q3 -10 -13 -6Z',white);
    paint('M-13 -8Q-1 -12 12 -9L14 -6Q-1 -9 -14 -5Z',red,.65);
    paint('M9 -9L7 -14L13 -11L17 -14L16 -8L14 -8L18 -5L12 -6L10 -3Z',red);
    oval(12,-9,1.6,1.5,gold,.6);
  }
  if(owner==='aunn'){
    pair(()=>{
      paint('M5 -9Q15 -17 16 -8L11 -2Z',shade);
      paint('M8 -8Q13 -13 14 -9L12 -6Z','#ffc197',.6);
      oval(9,-5,4,4,hair,.75);oval(5,-7,3.5,3.5,hair,.6);
      paint('M7 -6Q10 -11 12 -5Q8 -8 9 -4Z',shade,.4);
    });
    paint('M-2 -9L0 -16L3 -9L0 -7Z','#fff1c3',.9);
    oval(0,-5,3.6,3.4,hair,.6);
    paint('M-2 -3Q-3 -8 2 -6L0 -5Z',shade,.45);
  }
  if(owner==='nemuno'){
    paint('M-12 -5Q-5 -19 9 -10L14 -5L4 -10L-3 -7L-6 -10Z',hair,.85);
    paint('M-8 -2L-3 1L-8 0ZM8 -2L3 1L8 0Z',shade,.45);
    paint('M-9 2L-6 7L-5 7Z','#b03942',.35);
  }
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
