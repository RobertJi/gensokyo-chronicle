import {timeline,clamp,type Rank} from './chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {painter} from './art.ts';
import {figure} from './figures.ts';
import {decode} from './engine.ts';
import {tau} from './field.ts';
import index from './index.json';
import cards from '../../data/cards/th06.json';

type Pen=CanvasRenderingContext2D;
// Video, part and second of the footage, then hash, poster time, length and whether the card is shown in full
type Row=[string,number,number,string,number,number,boolean];
const cache=new Map<string,Promise<Uint16Array>>();
function download(key:string,hash:string){
  const current=cache.get(key);
  if(current)return current;
  const data=fetch(url('/danmaku/th06/'+key+'.bin?v='+hash)).then(async res=>{
    if(!res.ok)throw Error('载入失败 '+key);
    const values=new Uint16Array(await res.arrayBuffer());
    if(values[0]!==Number(key.split('-')[0]))throw Error('符卡编号与难度不符');
    return values;
  }).catch(e=>{cache.delete(key);throw e});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(key,data);
  return data;
}
function circle(ctx:Pen,x:number,y:number,t:number){
  ctx.save();ctx.translate(x,y);ctx.rotate(.31*t);
  const g=ctx.createRadialGradient(0,0,0,0,0,150);
  g.addColorStop(0,'#c8405c50');g.addColorStop(.6,'#a02c5418');g.addColorStop(1,'#80162600');
  ctx.fillStyle=g;ctx.fillRect(-150,-150,300,300);
  ctx.strokeStyle='#ffd2dc50';ctx.lineWidth=1.1;
  for(const r of [52,57]){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()}
  for(let j=0;j<2;j++){
    ctx.rotate(tau/6);ctx.beginPath();
    for(let i=0;i<3;i++)ctx.lineTo(52*Math.cos(tau*i/3),52*Math.sin(tau*i/3));
    ctx.closePath();ctx.stroke();
  }
  ctx.restore();
}
export async function mansionStudy(id:string,rank:Rank,owner:string,poster=false){
  const no=Number(id),card=cards.find(c=>c.no===no),row=(index as unknown as Record<string,Row>)[id+'-'+rank];
  if(!card||!row)throw Error('未知难度 '+id+' '+rank);
  const [video,part,origin,hash,cover]=row;
  const {seconds,full,path,model:m,stamps}=decode(await download(id+'-'+rank,hash));
  const c=timeline(id,rank,path,full?{duration:Math.ceil(seconds+2.2),clear:seconds}:undefined);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  // Ranks without footage of their own have no clip
  c.clip=video?{title:card.ja,video,part,start:origin,study:'rule',seconds,frames:[stamps.length,0,1000/30],stamps}:undefined;
  const volleys=full?Math.floor((c.clear-.7)/.15)+1:175;
  const shots=poster||c.survival?[]:Array.from({length:volleys},(_,k)=>{
    const hit=c.clear-(volleys-1-k)*.15,target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  const boss=(ctx:Pen,x:number,y:number,t:number)=>{
    ctx.save();ctx.translate(x,y);if(poster)ctx.scale(1.86,1.86);
    figure(ctx,owner,t);
    ctx.restore();
  };
  function draw(ctx:Pen,time:number,replay:boolean){
    const t=Math.min(c.clear,time),after=time-c.clear,p=c.boss(t),{card}=m;
    // 432 × 504 for figures and crane, 192 × 224 for the bullets
    ctx.setTransform(ctx.canvas.width/432,0,0,ctx.canvas.height/504,0,0);
    ctx.clearRect(0,0,432,504);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,432,504);ctx.clip();
    ctx.fillStyle='#0c0616c4';ctx.fillRect(0,0,432,504);
    const gone=card.hidden?.(t*30);
    if(!gone&&after<.25)circle(ctx,p.x,p.y,t);
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    const fade=clamp(1-after*2.3),still=(card.stop?.(t*30)??0)*fade;
    if(still){ctx.fillStyle='#6b3e96';ctx.globalAlpha=.42*still;ctx.fillRect(0,0,432,504);ctx.globalAlpha=1}
    if(fade){
      ctx.save();ctx.globalAlpha=fade;ctx.scale(2.25,2.25);
      m.visit(t,painter(ctx,t));
      ctx.restore();
    }
    if(after<.25&&!gone){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      for(const q of card.cast?.(t*30)??[])boss(ctx,q.x*2.25,q.y*2.25,t+q.x);
      boss(ctx,p.x,p.y,t);ctx.restore();
    }
    if(replay)crane(ctx,t,c.point(t),c.point(Math.max(0,t-.05)),after);
    ctx.restore();
    if(replay&&after<0){
      if(!c.survival)gauge(ctx,t,hp,c.clear);
      else{
        ctx.save();ctx.fillStyle='#09082ec7';ctx.fillRect(10,9,107,20);
        ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textBaseline='middle';
        ctx.fillText('耐久  '+Math.ceil(-after)+' 秒',16,19);
        ctx.restore();
      }
    }
    if(after>=0)finish(ctx,after,rank,c.clear,p);
  }
  return {draw,chart:c,cover};
}
