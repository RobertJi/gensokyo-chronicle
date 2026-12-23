import {tau} from './field.ts';
/** Tools for drawing one 40 × 40 unit sprite tile, origin at its centre, heading +x */
export type Easel={
  g:CanvasRenderingContext2D,
  c:string,p:string,      // body colour and its pastel
  k:number,               // colour index 0–9
  disc(r:number,fill:string|CanvasGradient):void,
  fade(r:number,stops:[number,string][]):void,
  path(d:string,scale:number,fill:string,stroke?:string,width?:number):void,
};
export type Family={
  draw:(e:Easel)=>void,
  turn?:boolean,          // follow the heading (u, v)
  lighter?:boolean,       // add light where sprites overlap
  hit?:number,            // hit radius at size 1, 0 for lights that cannot hit
  tint?:Record<number,[string,string]>, // colours that differ from the common row
};
export type Families=Record<number,Family>;
export const colors=['#f0203c','#3a3cf0','#12b4d6','#14b46a','#a824e8','#f0e61e','#f4f4ff','#ff6f9c','#ff8a1e','#7a0c1c'];
export const pastel=['#ffb0a8','#a9b8ff','#a6ecf6','#b6f0c4','#e4b0ff','#fdfab0','#ffffff','#ffd2de','#ffd6a0','#e88a90'];
export const dark='#16102a';
export function easel(g:CanvasRenderingContext2D,c:string,p:string,k:number):Easel{
  const disc=(r:number,fill:string|CanvasGradient)=>{g.fillStyle=fill;g.beginPath();g.arc(0,0,r,0,tau);g.fill()};
  return {g,c,p,k,disc,
    fade(r,stops){const q=g.createRadialGradient(0,0,0,0,0,r);for(const [at,s] of stops)q.addColorStop(at,s);disc(r,q)},
    path(d,scale,fill,stroke,width=.7){
      const q=new Path2D(d);g.save();g.scale(scale,scale);
      if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(q)}
      g.fillStyle=fill;g.fill(q);g.restore();
    }};
}
export function star(points:number,outer:number,inner:number){
  let d='';
  for(let j=0;j<points*2;j++){const a=j*Math.PI/points,r=j%2?inner:outer;d+=(j?'L':'M')+(r*Math.cos(a)).toFixed(3)+' '+(r*Math.sin(a)).toFixed(3)}
  return d+'Z';
}
