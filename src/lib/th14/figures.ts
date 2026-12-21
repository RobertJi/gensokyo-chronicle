import {createIceFairy} from '../iceFairy';
import {glow} from '../icicleFall';
import {tau} from '../th12/field.ts';
type Pen=CanvasRenderingContext2D;

// Palette, clothing and accessories adapted from the site's portraits.
const ink='#241734',white='#fff9ef',skin='#ffe1bf',gold='#ffd45b',red='#ee3449';
const paths=new Map<string,Path2D>();
const palette:Record<string,string[]>={
  wakasagihime:['#455789','#182642','#39705b','#4275ad'],
  sekibanki:['#b53743','#641835','#271b2b','#b13a48'],
  kagerou:['#703e35','#49253a','#fff3f4','#bb3948'],
  benben:['#c2a8e9','#816098','#f1e4fd','#735693'],
  yatsuhashi:['#875243','#4c2b38','#643b67','#845455'],
  seija:['#343246','#18162c','#fff5e9','#cc3935'],
  shinmyoumaru:['#d994db','#974883','#e34735','#b94394'],
  raiko:['#d03744','#822738','#fcf3ff','#cd5137'],
};
export function castleFigure(ctx:Pen,owner:string,t:number,poster:boolean,part:'body'|'head'|'all'='all'){
  ctx.lineJoin='round';ctx.lineCap='round';
  if(poster)ctx.scale(1.52,1.52);
  glow(ctx,part==='head'?22:34,'#78d5ffac');
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle='#adf0ffbb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
  if(owner==='cirno'){
    ctx.scale(.55,.55);createIceFairy(ctx)(t,'blizzard','Lunatic');return;
  }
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
  if(part!=='head'){
  const fish=owner==='wakasagihime',wolf=owner==='kagerou',drummer=owner==='raiko';
  if(owner==='sekibanki')pair(()=>paint('M1 2L15 1L19 15L12 12L6 16Z','#ac2033',1));
  if(drummer){
    ctx.save();ctx.rotate(.16*wave);
    for(let i=0;i<7;i++){
      ctx.rotate(tau/7);
      oval(0,-19,5.2,5.2,'#613144',1);
      oval(0,-19,4.6,4.6,'#ffd298');oval(0,-19,2.5,2.5,'#883943');
    }
    ctx.restore();
  }
  if(fish){
    ctx.save();ctx.rotate(.12*lift);
    paint('M-7 7Q-5 23 10 17Q16 14 15 9Q7 15 6 7Z','#659ed4',1);
    paint('M15 11Q22 8 19 2L15 8L10 4Q9 10 15 11Z','#d1faff',.85);
    paint('M-3 12Q0 19 11 14Q1 21 -3 12Z','#bdf9ff',0);ctx.restore();
  }else{
    pair(()=>{oval(4.3,14,2.15,3.25,white,1);oval(4.5,16,2.6,1.6,ink)});
    paint('M-7 4H7L13 13Q0 17 -13 13Z',wolf||owner==='sekibanki'?red:drummer?ink:dress,1);
  }
  paint('M-7 0H7L8 9L0 8L-8 9Z',dress,1);
  paint('M-5 0L1 6L-2 8L6 0Z',white,.55);
  paint('M-7 6Q0 8 7 6V9Q0 11 -7 9Z',fish?'#26455a':gold,.7);
  pair(side=>{
    ctx.save();ctx.translate(5,3);ctx.rotate(.2+wave*.125*side);
    paint('M0 0L7 -1L9 5L2 6Z',dress,.85);oval(9.3,1.8,2.65,2.45,skin,.75);
    if(drummer)paint('M9 2l1 0 8 -15 -1 0Z',gold,.8);
    ctx.restore();
    if(wolf){
      paint('M3 -13L10 -22L13 -5Z',shade,1);
      paint('M7 -13L10 -19L11 -10Z','#f49492',0);
    }
    if(owner==='seija')paint('M7 -9L9 -19L12 -9Z',white,1);
  });
  }
  if(part==='body'){
    paint('M-11 0Q0 3 11 0L12 5Q0 8 -12 5Z','#cf203e',1);
    ctx.restore();return;
  }
  const fish=owner==='wakasagihime';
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
    if(fish)paint('M9 0L16 -5L14 1L16 3L10 5Z','#a8deee',.8);
    if(owner==='sekibanki')paint('M0 -7L10 -15L10 -8Z','#6c358b',1);
    if(owner==='seija')paint('M3 -9L8 -3L6 -1Z',red,0);
  });
  oval(0,5,.88,.54,'#a33247');
  if(owner==='sekibanki')paint('M-12 3Q0 8 12 3L12 9Q0 14 -12 9Z','#c82236',1);
  if(owner==='seija')paint('M-11 -5L-4 -10L-6 -6L-11 -3Z',white,0);
  if(owner==='benben'){
    paint('M-10 -9L-5 -24L8 -9Z','#492746',1);
    paint('M-8 -14L2 -17L-7 -18L-4 -21',gold,.7);
    oval(-9,-8,2.8,2.8,white,1);
  }
  if(owner==='shinmyoumaru'){
    paint('M-14 -6Q-11 -21 0 -18Q10 -18 14 -6Q0 -11 -14 -6Z','#34202a',1);
    oval(3,-14,2.6,2,gold);
  }
  ctx.restore();
  if(owner==='shinmyoumaru'){
    ctx.save();ctx.translate(13,6);ctx.rotate(.18+wave*.19);
    paint('M-1 4V-13H1V4Z',gold,1);paint('M-5 -17H5V-10H-5Z','#ffbe38',1);
    oval(4.5,-13.5,2.4,3.6,'#ffe089',.7);ctx.restore();
  }
  if(owner==='benben'||owner==='yatsuhashi'){
    ctx.save();ctx.translate(0,8);ctx.rotate((owner==='benben'?-.72:-.23)+lift*.07);
    if(owner==='benben'){
      paint('M-6 -4H19V-1H-6Z','#cc7d3e',1);oval(-6,-1,7,5,'#be6c32',1);
    }else paint('M-16 -4H16V4H-16Z','#9f6044',1);
    for(let i=-2;i<=1;i++)paint('M-11 '+i+'h25v.5h-25Z','#ffec96',0);
    ctx.restore();
  }
  ctx.restore();
}
