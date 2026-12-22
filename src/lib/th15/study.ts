import {trinityLaunches} from '../longplay/launches.ts';
import { sequence } from '../longplay/data.ts';
import { complete } from '../longplay/model.ts';
import {warnings} from './hecatia.ts';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {mark} from './art.ts';
import {lunarFigure} from './figures.ts';
import {field} from './engine.ts';
import index from './index.json';
import cards from '../../data/cards/th15.json';
import {tau} from '../th12/field.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,hash:string){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th15/'+no+'.bin?v='+hash)).then(async res=>{
    if(!res.ok)throw Error('载入失败 '+no);
    const values=new Uint16Array(await res.arrayBuffer());
    if(values[0]!==no)throw Error('符卡编号与难度不符');
    return values;
  }).catch(e=>{cache.delete(no);throw e});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(no,data);
  return data;
}
function circle(ctx:Pen,x:number,y:number,t:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(.31*t);
  const g=ctx.createRadialGradient(0,0,0,0,0,161);
  g.addColorStop(0,'#bd569b58');g.addColorStop(.65,'#ac5abf18');g.addColorStop(1,'#81162600');
  ctx.fillStyle=g;ctx.fillRect(-163,-163,326,326);
  ctx.strokeStyle='#fff1ba60';ctx.lineWidth=1.2;
  for(const r of [96,102,140]){
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
  }
  for(let j=0;j<2;j++){
    ctx.rotate(tau/6);ctx.beginPath();
    for(let i=0;i<3;i++)ctx.lineTo(96*Math.cos(tau*i/3),96*Math.sin(tau*i/3));
    ctx.closePath();ctx.stroke();
  }
  ctx.restore();
}

export async function lunarStudy(id:string,rank:Rank,owner:string,poster=false){
  const start=Number(id.slice(5)),first=cards[start-1];
  const card=cards.find(c=>c.no>=start&&c.ja===first.ja&&c.stage===first.stage&&c.lv.includes(rank));
  if(!card)throw Error('未知难度 '+id+' '+rank);
  const no=card.no;
  const [video,part,origin,hash,cover]=(index as unknown as Record<number,[string,number,number,string,number]>)[no];
  const raw=await download(no,hash);
  const [,hz,count,n]=raw;
  const long=poster?undefined:await sequence('15-'+no);
  const path=long?.path??Array.from({length:count},(_,i)=>[i/hz,raw[4+2*i]*.5625,raw[5+2*i]*.5625]);
  const offset=4+2*count;
  const stamps=raw.subarray(offset,offset+n);
  const original=raw.subarray(offset+n);
  const data=no===118&&long?trinityLaunches(original,long.lead):original;
  const base=field(no,data);
  const m=long?complete(15,no,base,long):base;
  const c=timeline(id,rank,path,long);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.clip={video,part,start:origin,study:'sample',seconds:(stamps[n-1]+33.333)/1000,frames:[n,0,1000/30],stamps};
  c.survival=(no>=59&&no<=62)||(no>=75&&no<=78)||(no>=99&&no<=102)||no===118;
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
    if(no<=10){
      const g=ctx.createRadialGradient(boss.x/1.125,boss.y/1.125,5,boss.x/1.125,boss.y/1.125,248);
      g.addColorStop(0,'#ac315555');g.addColorStop(.62,'#a32c4e44');g.addColorStop(1,'#61213513');
      ctx.fillStyle=g;ctx.fillRect(0,0,384,448);
    }
    if(!c.survival)circle(ctx,boss.x/1.125,boss.y/1.125,t);
    if(no===119)circle(ctx,128.3,128.5,t);
    ctx.save();ctx.scale(1/1.125,1/1.125);
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    ctx.restore();
    const fade=clamp(1-after*2.3);
    if(fade){
      ctx.save();ctx.globalAlpha=fade;
      if(no===118)warnings(ctx,(t-(long?.lead??0))*30,data);
      if(!replay&&!poster){
        ctx.beginPath();ctx.strokeStyle='#cbe6ff6b';ctx.lineWidth=.87;
        m.visit(t,(id,x,y,u,v,a)=>{
          if(id>=140)return;
          ctx.moveTo(2*x,2*y);ctx.lineTo(2*x-5*u*a,2*y-5*v*a);
        });ctx.stroke();
      }
      if(no>=95&&no<=98){
        // Batch adjacent pieces of the same brightness to keep the glow
        // continuous at joins even at poster scale.
        const bands=Array.from({length:25},()=>new Path2D());
        m.visit(t,(_,x,y,u,v,a)=>{
          const path=bands[Math.round(a*24)];
          const pad=.24/Math.max(1,Math.hypot(u,v));
          path.moveTo(2*x-u*pad,2*y-v*pad);path.lineTo(2*(x+u)+u*pad,2*(y+v)+v*pad);
        });
        ctx.lineCap='butt';ctx.globalCompositeOperation='lighter';
        for(let i=1;i<bands.length;i++){
          ctx.globalAlpha=fade*i/24;
          for(const [width,color] of [[16,'#c0219d29'],[10,'#e442a445'],[6,'#ef97d691'],[3.4,'#ffeafb']] as const){
            ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(bands[i]);
          }
        }
      }else m.visit(t,(id,x,y,u,v,a,k)=>mark(ctx,no,id,2*x,2*y,u,v,a,t,k,data));
      ctx.restore();
    }
    ctx.scale(1/1.125,1/1.125);
    if(after<.25){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      if(no===119){
        ctx.save();ctx.translate(64.15*2.25,boss.y);lunarFigure(ctx,'hecatia',t,poster,no);ctx.restore();
      }
      ctx.translate(boss.x,boss.y);lunarFigure(ctx,no===113||no===117||no===119?'junko':owner,t,poster,no);ctx.restore();
    }
    if(replay){
      crane(ctx,t,c.point(t),c.point(Math.max(0,t-.05)),after);
      if(after<0&&!c.survival)gauge(ctx,t,hp,c.clear);
      if(after<0&&c.survival){
        ctx.save();ctx.fillStyle='#09082ec7';ctx.fillRect(10,9,107,20);
        ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textBaseline='middle';
        ctx.fillText((long?'耐久  ':'耐久节选  ')+Math.ceil(-after)+' 秒',16,19);
        ctx.restore();
      }
    }
    if(after>=0)finish(ctx,after,rank,c.clear,boss);
  }
  return {draw,chart:c,cover};
}
