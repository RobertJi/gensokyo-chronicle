import { sequence } from '../longplay/data.ts';
import { complete } from '../longplay/model.ts';
import {sister} from './duo.ts';
import {magnification} from './mallet.ts';
import {view} from './inversion.ts';
import {baseName} from '../cards';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {mark,lights,charge} from './art.ts';
import {castleFigure} from './figures.ts';
import {field} from './engine.ts';
import index from './index.json';
import cards from '../../data/cards/th14.json';
import {tau} from '../th12/field.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,hash:string){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th14/'+no+'.bin?v='+hash)).then(async res=>{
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
  ctx.strokeStyle='#ffc1d258';ctx.lineWidth=1.2;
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

export async function castleStudy(id:string,rank:Rank,owner:string,poster=false){
  const start=Number(id.slice(5)),first=cards[start-1];
  const card=cards.find(c=>c.no>=start&&baseName(c.ja)===baseName(first.ja)&&c.stage===first.stage&&c.lv.includes(rank));
  if(!card)throw Error('未知难度 '+id+' '+rank);
  const no=card.no;
  const [video,part,origin,hash,cover]=(index as unknown as Record<number,[string,number,number,string,number]>)[no];
  const raw=await download(no,hash);
  const [,hz,count,n]=raw;
  const long=poster?undefined:await sequence('14-'+no);
  const path=long?.path??Array.from({length:count},(_,i)=>[i/hz,raw[4+2*i]*.5625,raw[5+2*i]*.5625]);
  const offset=4+2*count;
  const stamps=raw.subarray(offset,offset+n);
  const data=raw.subarray(offset+n);
  const base=field(no,data);
  const m=long?complete(14,no,base,long):base;
  const c=timeline(id,rank,path,long);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.clip={video,part,start:origin,study:'sample',seconds:(2*stamps[n-1]-stamps[n-2])/1000,frames:[n,0,1000/30],stamps};
  c.survival=no>=97&&no<=100||no===119;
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
    const {x:sx,y:sy,angle}=view(no,t*30);
    ctx.save();ctx.translate(192,224);ctx.rotate(angle);ctx.scale(sx,sy);ctx.translate(-192,-224);
    ctx.beginPath();ctx.rect(0,0,384,448);ctx.clip();
    ctx.fillStyle='#080822c9';ctx.fillRect(0,0,384,448);
    const other=no===109||no===110?sister(no,no===109?1:0):null;
    if(other)circle(ctx,2*other.x,2*other.y,t);
    circle(ctx,boss.x/1.125,boss.y/1.125,t);
    ctx.save();ctx.scale(1/1.125,1/1.125);
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    ctx.restore();
    const fade=clamp(1-after*2.3);
    if(fade){
      ctx.save();ctx.globalAlpha=fade;
      if(!replay&&!poster){
        ctx.beginPath();ctx.strokeStyle='#cbe6ff6b';ctx.lineWidth=.87;
        m.visit(t,(id,x,y,u,v,a)=>{
          if(id===220||id>=140&&id<200)return;
          ctx.moveTo(2*x,2*y);ctx.lineTo(2*x-5*u*a,2*y-5*v*a);
        });ctx.stroke();
      }
      charge(ctx,no,t,data);
      if(no>=11&&no<=26||no>=49&&no<=52||no===115||no===118)lights(ctx,m.visit,t);
      m.visit(t,(id,x,y,u,v,a,k)=>{
        if(id!==270&&(id<243||id>249))mark(ctx,no,id,2*x,2*y,u,v,a,t,k,data);
      });
      if(no>=105&&no<=108)m.visit(t,(id,x,y,u,v,a,k)=>{
        if(id>=243&&id<=249)mark(ctx,no,id,2*x,2*y,u,v,a,t,k,data);
      });
      ctx.restore();
    }
    ctx.scale(1/1.125,1/1.125);
    if(after<.25){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      if(other){
        ctx.save();ctx.translate(2.25*other.x,2.25*other.y);
        castleFigure(ctx,no===109?'yatsuhashi':'benben',t+.4,poster);ctx.restore();
      }
      ctx.translate(boss.x,boss.y);castleFigure(ctx,owner,t,poster,no>=11&&no<=26?'body':'all');ctx.restore();
    }
    if(no>=11&&no<=26&&fade){
      m.visit(t,(id,x,y,u,v,a,k)=>{
        if(id===270)mark(ctx,no,id,2.25*x,2.25*y,u,v,a*fade,t,k,data);
      });
    }
    if(replay){
      ctx.save();
      const p=c.point(t);
      if(no>=97&&no<=100){
        const size=1+(magnification(t*30)-1)*clamp(1-2*after);
        ctx.translate(p.x,p.y);ctx.scale(size,size);ctx.translate(-p.x,-p.y);
      }
      crane(ctx,t,p,c.point(Math.max(0,t-.05)),after);
      ctx.restore();
    }
    ctx.restore();ctx.scale(1/1.125,1/1.125);
    if(replay){
      if(after<0&&!c.survival)gauge(ctx,t,hp,c.clear);
      if(after<0&&c.survival){
        ctx.save();ctx.fillStyle='#09082ec7';ctx.fillRect(10,9,107,20);
        ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textBaseline='middle';
        ctx.fillText((long?'耐久  ':'耐久节选  ')+Math.ceil(-after)+' 秒',16,19);
        ctx.restore();
      }
    }
    if(after>=0){
      const x=(boss.x-216)*sx,y=(boss.y-252)*sy;
      finish(ctx,after,rank,c.clear,{x:216+x*Math.cos(angle)-y*Math.sin(angle),y:252+x*Math.sin(angle)+y*Math.cos(angle)});
    }
  }
  return {draw,chart:c,cover};
}
