import {glow} from '../icicleFall';
import {tau} from './field.ts';
type Pen=CanvasRenderingContext2D;

// Palette, clothing and accessories adapted from the site's portraits.
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const paths=new Map<string,Path2D>();
const palette:Record<string,string[]>={
  shizuha:['#ffcb72','#c77738','#c62529','#8c4824'],
  minoriko:['#ffda78','#b87330','#ef9522','#b66925'],
  hina:['#65bea2','#25545b','#c32546','#2e907a'],
  nitori:['#76affb','#395a96','#4a93d1','#3665a1'],
  aya:['#484154','#211f35','#fff7f3','#c43c4c'],
  sanae:['#adec9b','#478965','#fcfcff','#438690'],
  kanako:['#9477be','#554783','#a12336','#c34246'],
  suwako:['#ffdb7d','#b27e43','#fff9ef','#724223'],
};
export function windFigure(ctx:Pen,owner:string,t:number,poster:boolean){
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
  const autumn=owner==='shizuha'||owner==='minoriko',frog=owner==='suwako';
  const skirt=({minoriko:'#b62324',aya:'#271e3b',sanae:'#2563b5',kanako:'#43213a',suwako:'#5a4293'} as Record<string,string>)[owner]??dress;
  if(owner==='kanako'){
    ctx.save();ctx.rotate(.08*lift);
    for(let j=0;j<24;j++){
      ctx.rotate(tau/24);oval(0,-16,3.1,1.98,j%2?'#f7e3a2':'#b77e46',.68);
      if(j%6===2)paint('M0 -16L4 -20H0L2 -24L-3 -20L-1 -18L-4 -16Z',white,.4);
    }
    ctx.restore();
  }
  pair(side=>{
    ctx.rotate(side*.04*wave);
    paint('M3 -9Q18 -10 13 0Q18 7 11 13L5 8Z',shade);
    if(owner==='hina'||owner==='sanae'||owner==='nitori')paint('M9 -7Q17 0 13 3Q19 9 12 14L17 16Q5 16 8 7Z',hair);
    if(owner==='aya'){
      ctx.rotate(.16*lift);
      paint('M7 4Q13 -8 24 -9Q24 -4 21 -1L24 -2L18 6L19 9L13 7L9 10Z','#352841');
      paint('M10 5L20 -5L16 1L21 0L14 6Z','#695e79',0);
    }
    oval(4.4,13.7,1.91,3.1,skin,.68);
    oval(4.9,15.72,2.33,1.52,owner==='aya'?red:shade,.69);
  });
  paint('M-6 4H6L13 13Q0 17 -13 13Z',skirt);
  paint('M-11 11Q0 15 11 11L12 13Q0 16 -12 13Z',autumn?gold:white,.5);
  paint('M-6 0H6L8 9H-8Z',dress);
  pair(side=>{
    ctx.translate(4,3);ctx.rotate(-.32+side*.2*wave);
    paint('M1 0L6 -2L9 3L2 6Z',dress);
    oval(8,1,2.36,2.2,skin,.8);
    if(frog){oval(10,2,4,4,'#e0d7de',.75);oval(10,2,2.85,2.85,ink)}
    if(side===1&&(owner==='sanae'||owner==='aya')){
      ctx.translate(8,1);ctx.rotate(.41+.18*lift);
      paint('M-.7 5H.7V-11H-.7Z','#b97744');
      if(owner==='sanae')paint('M0 -10L6 -10L4 -5L9 -6L7 -1L13 -3L10 1L4 2L5 -3L0 -2Z',white);
      else paint('M0 -6L-5 -13L-1 -11L0 -16L2 -11L6 -13L4 -7Z',red);
    }
  });
  paint('M-6 3L-1 4L6 2L4 7L0 5L-2 9L-3 6L-6 6Z',owner==='sanae'?skirt:red,.52);
  if(owner==='nitori')oval(0,7,1.3,1.5,gold,.4);
  if(owner==='hina')paint('M-6 10Q-4 6 1 8Q6 11 0 12L0 10L2 10L0 9Q-3 8 -4 12Z',white,0);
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
    if(owner==='hina')paint('M0 -8L12 -15L10 -6L13 -3L6 -3Z',red);
  });
  oval(0,5,.88,.54,'#a33247');
  if(owner==='aya')paint('M-6 -9L-3 -14L3 -14L6 -9Z',red);
  if(frog){
    paint('M-14 -7L-7 -17H7L14 -7Z','#d69d55');
    oval(0,-7,16.1,2.05,'#ffce7c',.92);
    pair(()=>{oval(7,-15,4.18,4.38,white,.8);oval(7.44,-14,2,2.22,ink)});
  }
  if(owner==='nitori'||owner==='minoriko'){
    const c=autumn?'#b42543':'#57a869';
    paint('M-12 -5Q-11 -16 4 -13L10 -10L12 -4L2 -8Z',c);
    oval(-3,-6.5,10.7,1.94,c,.9);
    if(autumn)for(let j=0;j<6;j++)oval(6+j%2*3,-11+2.35*Math.floor(j/2),1.9,1.9,'#9566c9',.6);
    else oval(1,-10,2.8,1.73,gold,.5);
  }
  if(owner==='sanae'){
    oval(-8,-6,4.87,2.58,'#69b642',.75);
    for(const x of [-10,-6]){oval(x,-8,1.84,1.84,white,.5);oval(x,-8,.92,.92,ink)}
    oval(10,5,2.7,1.1,white,.66);
  }
  if(owner==='shizuha'||owner==='kanako'){
    paint('M5 -5L0 -10L4 -10L5 -15L8 -11L14 -12L11 -8L14 -6Z',red);
    oval(7,-8,1.55,1.3,gold,.5);
  }
  ctx.restore();ctx.restore();
}
