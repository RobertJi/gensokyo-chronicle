import type {Table} from './cards/index.ts';
import {beam,tau,type Ink} from '../th08/rule/field.ts';
import {families,glow} from './art.ts';
import {lane} from '../th10/shots.ts';

export const kinds=['','','Lv2','Lv3','Boss'];
export const horizon=27.5;
export function field(no:number,kind:number,table:Table){
  const make=table.find(([list])=>list.includes(no))?.[1];
  if(!make)throw Error('没有这张符卡的弹幕 '+no);
  const card=make(no,kind,horizon*30);
  const emitter=(t:number)=>card.boss(t*30);
  function visit(t:number,draw:Ink){
    card.visit(t*30,(id,x,y,u,v,a,size)=>{
      if(a<=0||!beam(id)&&(x<0||x>192||y< -24||y>248))return;
      draw(id,x,y,u,v,Math.min(1,a),size);
    });
  }
  function obstacles(t:number,stamp:(x:number,y:number,r:number,dx:number,dy:number)=>void){
    if(!card.hidden?.(t*30))for(const p of [emitter(t),...card.cast?.(t*30)??[]])stamp(p.x,p.y,8,0,0);
    visit(t,(id,x,y,u,v,a,size)=>{
      if(a<.35||glow(id))return;
      if(beam(id)){if(size>=.33)stamp(x,y,id>=210?3.5*size:.6+1.5*size,u,v)}
      else stamp(x,y,(families[Math.floor(id/10)]?.hit??1.8)*size,0,0);
    });
  }
  // left and right: the narrow field
  return {no,kind,card,horizon,left:24,right:168,visit,emitter,obstacles,sight:(t:number)=>card.aim?card.aim(t*30):lane(t*30)};
}
/** Second of the footage that shows moment t of the demo, counted from the first call. */
export function footage(calls:Call[],t:number){
  const f=t*30,c=calls.findLast(c=>c.f<=f)??calls[0];
  return c.at+(f-c.f)/30;
}
type Call={f:number,at:number};
/** The flower mark that opens every charge attack: a furry five-pointed band that closes in on the launching point and turns 3 degrees a frame */
export function petals(ctx:CanvasRenderingContext2D,card:{calls:{f:number,petals?:number[][]}[]},f:number){
  for(const c of card.calls)for(const [x,y,tone=0] of c.petals??[]){
    const age=f-c.f;
    if(age<=3||age>=35)continue;
    const r=57-2.4*(age-12),turn=-(age-12)*tau/120-tau/4,notch=Math.min(.5,Math.max(.18,.18+(age-12)*.02));
    const outer=(a:number)=>r*(.83+.17*Math.cos(5*a)),inner=(a:number)=>r*(notch+(.72-notch)*(.5+.5*Math.cos(5*a))**1.6);
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);
    ctx.globalAlpha=Math.min(1,(age-3)/7,(35-age)/5);
    ctx.beginPath();
    for(let j=0;j<=70;j++){const a=j*tau/70,q=outer(a)*.95;ctx.lineTo(q*Math.cos(a),q*Math.sin(a))}
    ctx.closePath();
    for(let j=0;j<=70;j++){const a=-j*tau/70,q=inner(a)*1.06;j?ctx.lineTo(q*Math.cos(a),q*Math.sin(a)):ctx.moveTo(q,0)}
    ctx.closePath();
    ctx.lineJoin='round';ctx.strokeStyle=tone?'#a878ff38':'#ff8cc038';ctx.lineWidth=.13*r+2;ctx.stroke();
    ctx.fillStyle=tone?'#e6d6ffb0':'#ffe2f0b0';ctx.fill('evenodd');
    ctx.strokeStyle=tone?'#f4ecff90':'#fff4fa90';ctx.lineWidth=.022*r+.25;
    ctx.beginPath();
    for(let j=0;j<110;j++){
      const a=j*tau/110,k=Math.sin(j*127.1)*43758.5,q=k-Math.floor(k),i=inner(a)*(.9+.2*q),o=outer(a)*(1.03-.14*q),b=a+.05*(q-.5);
      ctx.moveTo(i*Math.cos(a),i*Math.sin(a));ctx.lineTo(o*Math.cos(b),o*Math.sin(b));
    }
    ctx.stroke();ctx.restore();
  }
}
// Header and route
export function decode(raw:Uint16Array,no:number,kind:number,table:Table){
  const [key,hz,count]=raw;
  if(key!==no*10+kind||!hz||raw.length!==3+2*count)throw Error('演示数据不完整');
  const path=Array.from({length:count},(_,j)=>[j/hz,raw[3+j*2]*.5625,raw[4+j*2]*.5625]);
  return {no,kind,path,hz,model:field(no,kind,table)};
}
