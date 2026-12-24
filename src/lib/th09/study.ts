import {timeline,clamp,type Rank} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {flowerFigure} from './figures.ts';
import {painter} from './art.ts';
import {decode,footage,kinds,petals,horizon} from './engine.ts';
import {table} from './cards/index.ts';
import {tau} from '../th08/rule/field.ts';
import index from './index.json';

type Pen=CanvasRenderingContext2D;
// All demos were measured on one recording. Rows hold the hash and the poster time.
const video='BV1Hs41177fr';
const rows=index as unknown as Record<string,[string,number]>;
const cache=new Map<string,Promise<Uint16Array>>();
function download(key:string){
  const current=cache.get(key);
  if(current)return current;
  const data=fetch(url('/danmaku/th09/'+key+'.bin?v='+rows[key][0])).then(async res=>{
    if(!res.ok)throw Error('无法加载符卡 '+key);
    return new Uint16Array(await res.arrayBuffer());
  }).catch(e=>{cache.delete(key);throw e});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(key,data);
  return data;
}
function circle(ctx:Pen,x:number,y:number,t:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(.31*t);
  const g=ctx.createRadialGradient(0,0,0,0,0,130);
  g.addColorStop(0,'#c8405c50');g.addColorStop(.6,'#a02c5418');g.addColorStop(1,'#80162600');
  ctx.fillStyle=g;ctx.fillRect(-130,-130,260,260);
  ctx.strokeStyle='#ffd2dc50';ctx.lineWidth=1.1;
  for(const r of [46,51]){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()}
  ctx.restore();
}
export async function flowerStudy(id:string,rank:Rank,owner:string,poster=false){
  const no=Number(id.slice(5)),kind=kinds.indexOf(rank),key=no+'-'+kind;
  const {path,model:m}=decode(await download(key),no,kind,table),{card}=m,boss=kind===4;
  const c=timeline(id,rank,path);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  const origin=footage(card.calls,0);
  c.clip={video,start:origin,study:'rule',seconds:horizon,frames:[Math.floor(horizon*30)+1,0,1000/30],
    sourceOffset:t=>footage(card.calls,t)-origin};
  const shots=poster||!boss?[]:Array.from({length:175},(_,k)=>{
    const hit=c.clear-(174-k)*.15,target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  const figure=(ctx:Pen,x:number,y:number,t:number)=>{
    ctx.save();ctx.translate(x,y);flowerFigure(ctx,owner,t,poster);ctx.restore();
  };
  function draw(ctx:Pen,time:number,replay:boolean){
    const t=Math.min(c.clear,time),after=time-c.clear,p=c.boss(t),player=c.point(t),f=t*30;
    // 432 × 504 for figures and crane, 192 × 224 for the bullets. The field is 324 wide, from 54 to 378.
    ctx.setTransform(ctx.canvas.width/432,0,0,ctx.canvas.height/504,0,0);
    ctx.clearRect(0,0,432,504);
    ctx.fillStyle='#08081cb4';ctx.fillRect(0,0,432,504);
    const gone=!boss||card.hidden?.(f),fade=clamp(1-after*2.3);
    ctx.save();ctx.beginPath();ctx.rect(54,0,324,504);ctx.clip();
    const layer=(paint:(ctx:Pen)=>void)=>{
      if(!fade)return;
      ctx.save();ctx.globalAlpha=fade;ctx.scale(2.25,2.25);paint(ctx);ctx.restore();
    };
    // The warning flash just before each attack
    if(!boss&&after<0)for(const call of card.calls){
      const age=f-call.f+24;
      if(age<0||age>24)continue;
      ctx.fillStyle='#ff1020';ctx.globalAlpha=.34*Math.min(1,age/5,(24-age)/9);ctx.fillRect(54,0,324,504);ctx.globalAlpha=1;
    }
    if(!gone&&after<.25)circle(ctx,p.x,p.y,t);
    if(card.back)layer(q=>card.back!(q,f));
    layer(q=>petals(q,card,f));
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    layer(q=>m.visit(t,painter(q)));
    if(after<.25&&!gone){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      for(const q of card.cast?.(f)??[])figure(ctx,q.x*2.25,q.y*2.25,t+q.x);
      figure(ctx,p.x,p.y,t);ctx.restore();
    }
    if(card.front)layer(q=>card.front!(q,f));
    if(replay)crane(ctx,t,player,c.point(Math.max(0,t-.05)),after);
    ctx.restore();
    // Side panels: the original shows two such fields next to each other
    ctx.fillStyle='#06060fe6';ctx.fillRect(0,0,54,504);ctx.fillRect(378,0,54,504);
    ctx.fillStyle='#cdb98a70';ctx.fillRect(53,0,1,504);ctx.fillRect(378,0,1,504);
    if(replay&&after<0){
      if(boss){ctx.save();ctx.translate(38,0);ctx.scale(.94,1);gauge(ctx,t,hp,c.clear);ctx.restore()}
      const call=card.calls.findLast(q=>q.f<=f+24);
      if(call&&!boss){
        ctx.save();ctx.font='bold 13px sans-serif';ctx.textBaseline='middle';
        const w=ctx.measureText(call.level).width+14;
        ctx.fillStyle='#09082ec7';ctx.fillRect(60,9,w,20);
        ctx.fillStyle='#fff';ctx.fillText(call.level,67,19);ctx.restore();
      }
    }
    if(after>=0)finish(ctx,after,rank==='Boss'?'Boss 攻击':rank,c.clear,boss?p:{x:216,y:120});
  }
  return {draw,chart:c,cover:rows[key][1]};
}
