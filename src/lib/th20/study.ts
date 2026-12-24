import {timeline,clamp,type Rank} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {stoneFigure} from './figures.ts';
import {painter} from './art.ts';
import {decode} from './engine.ts';
import {table} from './cards/index.ts';
import {tau} from '../th08/rule/field.ts';
import {number} from './catalog.ts';
import index from './index.json';

type Pen=CanvasRenderingContext2D;
// Video, part and second of the footage, then hash, poster time, length, whether the card is shown
// in full, whether it is an endurance card, and the title used by cards shown in full
type Row=[string,number,number,string,number,number,boolean,boolean,string];
const rows=index as unknown as Record<string,Row>;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th20/'+no+'.bin?v='+rows[no][3])).then(async res=>{
    if(!res.ok)throw Error('无法加载符卡 '+no);
    const values=new Uint16Array(await res.arrayBuffer());
    if(values[0]!==no)throw Error('符卡与难度不对应');
    return values;
  }).catch(e=>{cache.delete(no);throw e});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(no,data);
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
export async function stoneStudy(id:string,rank:Rank,owner:string,poster=false){
  const no=number(id,rank);
  const [video,part,origin,,cover,,,survival,title]=rows[no];
  const {seconds,full,path,model:m,stamps}=decode(await download(no),rank,table),{card}=m;
  const c=timeline(id,rank,path,full?{duration:Math.ceil(seconds+2.2),clear:seconds}:undefined);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.survival=survival;
  c.clip={title:full?title:undefined,video,part,start:origin,study:'rule',seconds,frames:[stamps.length,0,1000/30],stamps};
  const volleys=full?Math.floor((c.clear-.7)/.15)+1:175;
  const shots=poster||survival?[]:Array.from({length:volleys},(_,k)=>{
    const hit=c.clear-(volleys-1-k)*.15,target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  const figure=(ctx:Pen,x:number,y:number,t:number,who=owner,size=1)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);stoneFigure(ctx,who,t,poster);ctx.restore();
  };
  function draw(ctx:Pen,time:number,replay:boolean){
    const t=Math.min(c.clear,time),after=time-c.clear,p=c.boss(t),player=c.point(t),f=t*30;
    // 432 × 504 for figures and crane, 192 × 224 for the bullets
    ctx.setTransform(ctx.canvas.width/432,0,0,ctx.canvas.height/504,0,0);
    ctx.clearRect(0,0,432,504);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,432,504);ctx.clip();
    ctx.fillStyle='#08081cb4';ctx.fillRect(0,0,432,504);
    const gone=card.hidden?.(f),fade=clamp(1-after*2.3);
    const layer=(paint:(ctx:Pen)=>void)=>{
      if(!fade)return;
      ctx.save();ctx.globalAlpha=fade;ctx.scale(2.25,2.25);paint(ctx);ctx.restore();
    };
    if(!gone&&!survival&&after<.25)circle(ctx,p.x,p.y,t);
    if(card.back)layer(q=>card.back!(q,f));
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    layer(q=>m.visit(t,painter(q)));
    if(after<.25&&!gone){
      const seen=clamp(1-4*after);
      ctx.save();
      for(const q of card.cast?.(f)??[]){ctx.globalAlpha=seen*(q.alpha??1);figure(ctx,q.x*2.25,q.y*2.25,t+q.x,q.who,q.size)}
      ctx.globalAlpha=seen;figure(ctx,p.x,p.y,t);ctx.restore();
    }
    if(card.front)layer(q=>card.front!(q,f));
    if(replay){
      crane(ctx,t,player,c.point(Math.max(0,t-.05)),after);
    }
    ctx.restore();
    if(replay&&after<0){
      if(!survival)gauge(ctx,t,hp,c.clear);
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
