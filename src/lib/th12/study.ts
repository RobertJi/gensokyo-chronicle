import { sequence } from '../longplay/data.ts';
import { complete } from '../longplay/model.ts';
import {sky} from './saucer.ts';
import {aureole,scrollGlow,threads} from './aureole.ts';
import {spirits} from './cloud.ts';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {mark} from './art.ts';
import {shipFigure} from './figures.ts';
import {field} from './engine.ts';
import index from './index.json';
import cards from '../../data/cards/th12.json';
import {rainRadius} from './kogasa.ts';
import {tau} from './field.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,hash:string){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th12/'+no+'.bin?v='+hash)).then(async res=>{
    if(!res.ok)throw Error('载入失败 '+no);
    const values=new Uint16Array(await res.arrayBuffer());
    if(values[0]!==no)throw Error('符卡编号与难度不符');
    return values;
  }).catch(e=>{cache.delete(no);throw e});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(no,data);
  return data;
}
let ward:HTMLCanvasElement|undefined,seal:HTMLCanvasElement|undefined;
function ringTile(paint:(c:Pen)=>void){
  const t=document.createElement('canvas');t.width=t.height=720;
  const c=t.getContext('2d')!;c.translate(360,360);c.scale(2,2);c.lineCap='round';paint(c);return t;
}
// The spell declaration's circle: a pale rope of script outside, a red
// hexagram inside. Both stay dim so that no bullet hides against them.
function circle(ctx:Pen,x:number,y:number,t:number){
  ward??=ringTile(c=>{
    c.strokeStyle='#8f7ad02e';c.lineWidth=13;c.beginPath();c.arc(0,0,153,0,tau);c.stroke();
    for(const [r,w,color] of [[147,1.7,'#c9bdf566'],[159.5,1.5,'#b4a5ec5c']] as const){
      c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    c.strokeStyle='#d9cffb52';c.lineWidth=1.2;
    for(let j=0;j<72;j++){
      c.save();c.rotate(j*tau/72);c.translate(153,0);
      c.stroke(new Path2D(['M-3 -3L3 3M3 -3L-3 3','M-3.5 0H3.5M0 -3V3','M-3 -3H3M-3 3H3M0 -3V3','M-3 2Q0 -5 3 2'][j*5%7%4]));
      c.restore();
    }
  });
  seal??=ringTile(c=>{
    const g=c.createRadialGradient(0,0,0,0,0,118);
    g.addColorStop(0,'#e14a3a50');g.addColorStop(.6,'#c4202438');g.addColorStop(1,'#7a0f2400');
    c.fillStyle=g;c.fillRect(-118,-118,236,236);
    for(const [w,color] of [[6,'#ff3a3a1f'],[1.7,'#ff6a5a80']] as const){
      c.strokeStyle=color;c.lineWidth=w;
      for(const r of [84,96]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
      for(let j=0;j<2;j++){
        c.beginPath();
        for(let i=0;i<3;i++)c.lineTo(84*Math.cos(tau*(i/3+j/6)),84*Math.sin(tau*(i/3+j/6)));
        c.closePath();c.stroke();
      }
    }
  });
  ctx.save();ctx.translate(x,y);
  const open=1+.018*Math.sin(t*1.7);
  ctx.save();ctx.rotate(-.12*t);ctx.scale(open,open);ctx.drawImage(ward,-180,-180,360,360);ctx.restore();
  ctx.rotate(.31*t);ctx.drawImage(seal,-180,-180,360,360);ctx.restore();
}

const covers:Record<number,number>={1:2.45,2:2.23,3:5.7,4:5.8,5:2.9,6:2.75,7:1.85,8:2.3,9:2.18,10:3.1,11:1.57,12:1.8,13:1.62,14:1.95,15:1.94,16:1.54,17:1.47,18:1.8,19:4.76,20:3.48,21:2,22:3.35,23:3.12,24:2.94,25:3,26:2.7,
  27:4.5,28:4.5,29:3.3,30:4.2,31:2.38,32:2.59,33:2.52,34:2.63,35:3.14,36:3.13,37:2.06,38:3.58,39:3.6,40:3.15,41:4,42:4.34,
  43:2.23,44:2.39,45:2.62,46:2.45,47:4.9,48:4.9,49:4.7,50:4.7,51:2.85,52:2.95,53:2.61,54:2.38,55:5.56,56:5.51,57:4.62,
  58:1.91,59:2.07,60:1.84,61:1.57,62:1.73,63:1.95,64:2.1,65:2.05,66:5,67:4.4,68:5.2,69:5.4,70:5.74,71:4.9,72:7.35,73:6.79,74:2.95,75:3.35,76:3.5,77:4.3,
  78:1.15,79:1.45,80:1.6,81:1.25,82:3.44,83:3.97,84:3.81,85:3.52,86:6,87:5.6,88:9.3,89:9.3,
  90:12.95,91:12.23,92:9.36,93:7.4,94:6.86,95:5.6,96:4.7,97:6,98:19.6,99:6.4,100:16.5,
  101:1.5,102:3.1,103:2.43,104:5.75,105:2.75,106:1.35,107:9.7,108:5.53,109:3.27,
  110:3.04,111:3.91,112:6.15,113:5.5};
export async function shipStudy(id:string,rank:Rank,owner:string,poster=false){
  const start=Number(id.slice(5)),first=cards[start-1];
  const card=cards.find(c=>c.no>=start&&c.ja===first.ja&&c.stage===first.stage&&c.lv.includes(rank));
  if(!card)throw Error('未知难度 '+id+' '+rank);
  const no=card.no;
  const [video,part,origin,hash]=(index as unknown as Record<number,[string,number,number,string]>)[no];
  const raw=await download(no,hash);
  const [,hz,count,n]=raw;
  const long=poster?undefined:await sequence('12-'+no);
  const path=long?.path??Array.from({length:count},(_,i)=>[i/hz,raw[4+2*i]*.5625,raw[5+2*i]*.5625]);
  const offset=4+2*count;
  const stamps=raw.subarray(offset,offset+n);
  const base=field(no,raw.subarray(offset+n));
  const m=long?complete(12,no,base,long):base;
  const c=timeline(id,rank,path,long);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.clip={video,part,start:origin,study:'sample',seconds:(stamps[n-1]+33.333)/1000,frames:[n,0,1000/30],stamps};
  c.survival=no===112;
  if(long){c.clip=long.clip;c.survival=long.survival;}
  const volleys=long?Math.floor((c.clear-.7)/.15)+1:175;
  const shots=poster||c.survival?[]:Array.from({length:volleys},(_,k)=>{
    const hit=c.clear-(volleys-1-k)*.15,target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  function draw(ctx:Pen,time:number,replay:boolean){
    const t=Math.min(c.clear,time),after=time-c.clear,boss=c.boss(t);
    ctx.setTransform(ctx.canvas.width/384,0,0,ctx.canvas.height/448,0,0);
    ctx.clearRect(0,0,384,448);
    ctx.fillStyle='#0a081bd2';ctx.fillRect(0,0,384,448);
    if(!c.survival&&(no<55||no>57))circle(ctx,boss.x/1.125,boss.y/1.125,t);
    ctx.save();ctx.scale(1/1.125,1/1.125);
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    ctx.restore();
    if(no>=19&&no<=22){
      const r=2*rainRadius(no,t*30);
      if(r>1){
        const x=boss.x/1.125,y=boss.y/1.125;
        const g=ctx.createRadialGradient(x,y,.35*r,x,y,r);
        g.addColorStop(0,'#9827aa03');g.addColorStop(.7,'#ba66f23b');g.addColorStop(.97,'#b47effa9');g.addColorStop(1,'#ffbaf8');
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
      }
    }
    const fade=clamp(1-after*2.3);
    if(fade){
      ctx.save();ctx.globalAlpha=fade;
      if(no>=101)sky(ctx,no,t*30);
      if(no>=82&&no<=93||no>=97&&no<=100)aureole(ctx,no,t*30);
      if(no>=97&&no<=100)threads(ctx,no,t*30);
      if(no>=31&&no<=42)spirits(ctx,no,t*30);
      if(!replay&&!poster){
        ctx.beginPath();ctx.strokeStyle='#cbe6ff6b';ctx.lineWidth=.87;
        m.visit(t,(id,x,y,u,v,a)=>{
          if(id>=140)return;
          ctx.moveTo(2*x,2*y);ctx.lineTo(2*x-5*u*a,2*y-5*v*a);
        });ctx.stroke();
      }
      m.visit(t,(id,x,y,u,v,a)=>mark(ctx,no,id,2*x,2*y,u,v,a,t));
      if(no>=94&&no<=96)scrollGlow(ctx,no,t*30);
      ctx.restore();
    }
    ctx.scale(1/1.125,1/1.125);
    if(!c.survival&&after<.25){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      ctx.translate(boss.x,boss.y);shipFigure(ctx,owner,t,poster);ctx.restore();
    }
    if(replay){
      crane(ctx,t,c.point(t),c.point(Math.max(0,t-.05)),after);
      if(after<0&&!c.survival)gauge(ctx,t,hp,c.clear);
    }
    if(after>=0)finish(ctx,after,rank,c.clear,boss);
  }
  return {draw,chart:c,cover:covers[no]??5.6};
}
