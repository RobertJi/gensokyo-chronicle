import {glow} from '../icicleFall';
import {tau} from '../th08/rule/field.ts';
type Pen=CanvasRenderingContext2D;
// The bosses of this game are shown by a crest. Each layer is a path with its fill, '' for a line only.
type Layer=[string,string,string?];
const ink='#241734';
const crests:Record<string,{ring:string,light:string,layers:Layer[]}>={
  // A lidded chest with four feet and dust above it
  ubame:{ring:'#ffe2b0',light:'#ffb46aac',layers:[
    ['M-12 8L-10 14H-6L-6 8ZM12 8L10 14H6L6 8Z','#7a4a2c'],['M-13 -3H13V9H-13Z','#a5673a'],['M-14 -3Q-13 -10 -9 -10H9Q13 -10 14 -3Z','#c98a4e'],
    ['M-7 -9V9M7 -9V9','','#f3c987'],['M-2.5 -4H2.5V2H-2.5Z','#f7d27a'],['M-7 -14h2v2h-2ZM0 -17h2v2h-2ZM6 -14h1.6v1.6h-1.6Z','#ffe9c4','#ffe9c400']]},
  // Water, leaf and flame
  chimi:{ring:'#c8f4d8',light:'#7ff0c4ac',layers:[
    ['M0 -15C6 -8 7 -5 5 -1C3 2 -3 2 -5 -1C-7 -5 -6 -8 0 -15Z','#ff8d5c'],['M-1 -8C2 -5 3 -3 1.5 -1C0 0 -2 0 -2.6 -1.6C-3 -4 -2 -5 -1 -8Z','#ffe08a','#ffe08a00'],
    ['M-3 2C-3 9 -8 13 -15 12C-15 5 -10 1 -3 2Z','#5fbf6a'],['M-13 11Q-8 8 -4 3','','#d7ffd0'],
    ['M10 0C14 6 16 8 14 12C12 15 6 15 4 11C3 7 6 5 10 0Z','#58b6ee'],['M7 9Q7 12 10 12','','#eafaff']]},
  // A stepped pyramid with a doorway
  nareko:{ring:'#ffe9a0',light:'#ffd45bac',layers:[
    ['M-16 12L0 -14L16 12Z','#d9a441'],['M0 -14L16 12H4Z','#a97424'],['M-12.3 6H12.3M-8.6 0H8.6M-5 -6H5','','#ffe9b0'],
    ['M-3 12V7Q0 4 3 7V12Z','#4a2c1c'],['M0 -12.5L2.6 -8H-2.6Z','#fff3c4']]},
  // Antlers round a small screen
  yuiman:{ring:'#ffd4ee',light:'#ff9ad4ac',layers:[
    ['M-5 2C-8 -2 -8 -6 -7 -10M-8 -4C-12 -5 -14 -8 -14 -12M-7.6 -8C-4 -10 -3 -13 -3 -15M5 2C8 -2 8 -6 7 -10M8 -4C12 -5 14 -8 14 -12M7.6 -8C4 -10 3 -13 3 -15','','#c08a55'],
    ['M-9 1H9V13H-9Z','#3b3560'],['M-7 3H7V11H-7Z','#8fe3f2'],['M-5 9V6M-2 9V4.5M1 9V7M4 9V5','','#ff5fa8']]},
  // The two jewels that call and send back the tide
  toyohime:{ring:'#cfe6ff',light:'#9ac8ffac',layers:[
    ['M-16 9Q-12 4 -8 9T0 9T8 9T16 9V14H-16Z','#4b86d8'],['M-7 -10a6.4 6.4 0 1 0 .01 0Z','#e9f7ff'],['M7 -10a6.4 6.4 0 1 0 .01 0Z','#ffc4d8'],
    ['M-10 -5Q-9 -8 -6 -8M4 -5Q5 -8 8 -8','','#ffffff'],['M-14 11Q-10 8 -6 11T2 11T10 11','','#d8f0ff']]},
  // A cluster of rock crystal
  ariya:{ring:'#e4dcff',light:'#c0a8ffac',layers:[
    ['M-6 12L-12 -2L-9 -7L-5 -3L-3 12Z','#b7a4e8'],['M6 12L12 0L9 -5L5 -1L3 12Z','#9b88d6'],['M-4 13L-5 -10L0 -16L5 -10L4 13Z','#e6deff'],
    ['M0 -16V13M-5 -10L0 -7L5 -10','','#8a76c6'],['M-14 13H14L11 16H-11Z','#6a5a86']]},
  // A clam with a pearl
  nina:{ring:'#ffe6f4',light:'#b8d8ffac',layers:[
    ['M0 3C-16 3 -17 -8 -11 -12Q-8 -15 -5 -12Q-2.5 -16 0 -13Q2.5 -16 5 -12Q8 -15 11 -12C17 -8 16 3 0 3Z','#f2c6de'],
    ['M0 3L-10 -11M0 3L-4.5 -12M0 3L4.5 -12M0 3L10 -11','','#b87ba2'],['M-15 5H15Q12 14 0 14T-15 5Z','#d79bc0'],
    ['M0 1.4a4.2 4.2 0 1 0 .01 0Z','#fffdf4'],['M-1.8 5Q-1.4 3.4 .4 3.2','','#c9dcff']]},
};
const paths=new Map<string,Path2D>();
/** In the same 432 × 504 coordinates as the paper crane */
export function stoneFigure(ctx:Pen,owner:string,t:number,poster:boolean){
  const crest=crests[owner];
  if(!crest)throw Error('No crest for '+owner);
  if(poster)ctx.scale(1.39,1.39);
  glow(ctx,34,crest.light);
  ctx.save();ctx.rotate(t*.87);ctx.strokeStyle=crest.ring+'bb';ctx.lineWidth=.9;
  ctx.beginPath();ctx.arc(0,0,21,0,tau);ctx.stroke();ctx.setLineDash([3,7]);
  ctx.beginPath();ctx.arc(0,0,18,0,tau);ctx.stroke();ctx.restore();
  ctx.save();ctx.translate(0,1.1*Math.sin(t*3.7));ctx.rotate(.06*Math.sin(t*1.7));ctx.scale(1.12,1.12);ctx.lineJoin='round';ctx.lineCap='round';
  for(const [d,fill,line=ink] of crest.layers){
    let path=paths.get(d);
    if(!path){path=new Path2D(d);paths.set(d,path)}
    if(fill){ctx.lineWidth=1.5;ctx.strokeStyle=line;ctx.stroke(path);ctx.fillStyle=fill;ctx.fill(path)}
    else{ctx.lineWidth=2.6;ctx.strokeStyle=ink;ctx.stroke(path);ctx.lineWidth=1.3;ctx.strokeStyle=line;ctx.stroke(path)}
  }
  ctx.restore();
}
