import {glow} from '../icicleFall';
import {tau} from './field.ts';
type Pen=CanvasRenderingContext2D;

// Palette, clothing and accessories adapted from the site's portraits.
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const paths=new Map<string,Path2D>();
const palette:Record<string,string[]>={
  eika:['#eee4ea','#ab8d9d','#fff6ef','#9a514c'],
  urumi:['#62535f','#302637','#eeeae2','#9f6c46'],
  kutaka:['#ffd38a','#cc6f34','#fdf4e4','#bd6032'],
  yachie:['#ffe4a3','#b98740','#b8dfef','#a3582e'],
  mayumi:['#efbf60','#ad5f2f','#dd9250','#a15b28'],
  keiki:['#5675d6','#233679','#ffc441','#1687b0'],
  saki:['#553e47','#271e32','#f6e4d6','#b3522d'],
};
export function beastFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  ctx.lineJoin='round';ctx.lineCap='round';
  if(poster)ctx.scale(1.39,1.39);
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
  const clay=owner==='mayumi',rider=owner==='saki',hen=owner==='kutaka',creator=owner==='keiki';
  const skirt=({kutaka:'#ee8540',keiki:'#4b4476',yachie:'#348373',urumi:'#313044',saki:'#543344'} as Record<string,string>)[owner]??dress;
  pair(side=>{
    ctx.rotate(side*.04*wave);
    paint('M3 -9Q18 -10 13 0Q18 7 11 13L5 8Z',shade);
    if(creator||rider)paint('M9 -7Q18 -1 13 3Q20 9 11 14L17 16Q5 16 8 7Z',hair);
    if(rider||hen){
      ctx.rotate(.15*lift);
      paint('M7 4Q13 -8 24 -9Q24 -4 21 -1L24 -2L18 6L19 9L13 7L9 10Z',rider?'#44304d':'#fff9de',.9);
      paint('M10 5L20 -5L16 1L21 0L14 6Z',rider?'#7b5a7d':'#f1bb96',0);
    }
    oval(4.4,13.7,1.91,3.1,skin,.68);
    oval(4.9,15.72,2.33,1.52,rider?'#352033':shade,.69);
  });
  if(owner==='yachie'){
    ctx.save();ctx.rotate(.08*wave);
    paint('M-7 6Q-24 20 -22 2L-18 4Q-18 11 -11 1Z','#5a8f6b');
    paint('M-22 7L-25 -6L-20 -3L-17 -8L-16 5Z',hair);ctx.restore();
  }
  paint('M-6 4H6L13 13Q0 17 -13 13Z',skirt);
  paint('M-11 11Q0 15 11 11L12 13Q0 16 -12 13Z',clay?'#894634':gold,.5);
  paint('M-6 0H6L8 9H-8Z',dress);
  pair(side=>{
    ctx.translate(4,3);ctx.rotate(-.32+side*.2*wave);
    paint('M1 0L6 -2L9 3L2 6Z',dress);
    oval(8,1,2.36,2.2,skin,.8);
    if(side===1&&(clay||creator)){
      ctx.translate(8,1);ctx.rotate(.41+.18*lift);
      paint('M-.7 5H.7V-11H-.7Z','#855332');
      if(clay)paint('M0 -10Q12 -6 0 7Q8 -3 0 -10Z',gold);
      else paint('M-2 -7L-1 -16L3 -14L2 -7Z','#aca49e');
    }
  });
  paint('M-6 3L-1 4L6 2L4 7L0 5L-2 9L-3 6L-6 6Z',creator?'#31afb0':red,.52);
  if(owner==='urumi'||owner==='eika'){
    ctx.save();ctx.rotate(.1*wave);
    if(owner==='urumi')oval(-6,6,5.4,3.5,'#99929c',.8);
    for(let i=0;i<3;i++)oval(-8,10-i*2.39,4.3-.76*i,1.35,'#b5afa3',.56);
    ctx.restore();
  }
  ctx.save();ctx.rotate(.045*lift);ctx.translate(0,-5);
  oval(0,0,11.6,9.86,shade,1.02);oval(0,1.44,9.54,7.17,skin,1);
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
    if(owner==='yachie')paint('M6 -7L8 -14L6 -19L10 -16L14 -20L13 -14L10 -13L9 -7Z',gold,.81);
    if(owner==='urumi')paint('M7 -7Q16 -9 13 -15Q19 -7 9 -4Z','#f9e0a0');
    if(clay){oval(11,3,2.8,4.5,gold,.65);oval(11,3,1.68,3.15,shade)}
  });
  oval(0,5,.88,.54,'#a33247');
  if(owner==='eika'||rider){
    paint('M-10 -9L-6 -15L5 -16L9 -10Z',shade,1.2);
    oval(0,-9.2,rider?16.5:11.8,2.6,hair,.95);
    paint('M-9 -10Q0 -9 9 -11L8 -13Q0 -11 -8 -12Z',rider?red:gold,.68);
  }
  if(creator)paint('M-13 -3L-9 -12L0 -16L10 -12L13 -5L3 -9L-9 -6L-16 1Z','#82a349',1);
  if(clay){
    paint('M-12 -5L-7 -14L5 -15L11 -6Z','#c57937');
    paint('M-1 -6V-18H2V-6Z',gold,.68);
    oval(0,-6,11.5,1.6,'#f4b45c',.67);
  }
  if(hen){
    paint('M-3 -8L-5 -15L0 -13L4 -18L6 -8Z',red);
    oval(0,-15,4,3.4,gold,.76);oval(1.5,-16,.68,.68,ink);
    paint('M3 -16L6 -14L3 -14Z','#ea7b24',.5);
  }
  ctx.restore();ctx.restore();
}
