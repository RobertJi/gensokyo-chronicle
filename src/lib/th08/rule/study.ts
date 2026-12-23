import {timeline,clamp,type Rank} from '../../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../../icicleFall';
import {url} from '../../url';
import {nightFigure} from '../figures.ts';
import {painter} from './art.ts';
import {decode} from './engine.ts';
import {table} from './cards/index.ts';
import {tau} from './field.ts';
import index from './index.json';

type Pen=CanvasRenderingContext2D;
// Video, part and second of the footage, then hash, poster time, length, whether the card is shown
// in full, whether it is an endurance card, and the title used by cards shown in full
type Row=[string,number,number,string,number,number,boolean,boolean,string];
const rows=index as unknown as Record<string,Row>;
// Some recordings were paused, spliced or slowed down: frames of the card against frames of the video
const splices:Record<number,number[][]>={
  193:[[0,0],[388,388],[388,438.6],[560,610.6]],
  194:[[0,0],[115,115],[181.7,215],[466.7,500]],
  208:[[0,0],[218,218],[239.3,250],[378.3,389],[433.7,472],[492.7,531],[534,593],[951,1010]],
  209:[[0,0],[130,130],[130,213],[220.3,304],[310.3,394.6],[400.3,484.6],[490.3,575.4],[580.3,666],[670.3,755.6],[760.3,845.7],[818,903.5]],
  211:[[0,0],[330,330],[404,440],[405,441]],
  214:[[0,0],[109.0,109.0],[109.0,179.0],[222.0,292.0],[264.0,357.0],[388.0,481.0],[391.0,486.0],[391.0,489.0],[394.0,490.0],[400.0,498.0],[404.0,506.0],[452.0,578.0],[452.0,648.0],[570.0,767.0],[645.0,893.0],[647.0,894.0],[656.0,909.0]],
  215:[[0,0],[200,200],[201,384],[229,412],[230,463],[313,547],[314,564],[494,744],[495,965],[502,972],[503,1023],[572,1092],[581,1106],[582,1157],[596,1178],[626,1222],[640,1242],[670,1272],[697,1279],[731,1313],[732,1364],[849,1481],[866,1509],[869,1514],[894,1539],[917,1576],[942,1601],[962,1632],[990,1660],[1016,1704],[1037,1738],[1048,1749]],
  217:[[0,0],[301,301],[302,361],[830,889]],
  219:[[0,0],[125,125],[470,600],[760,890]],
  220:[[0,0],[370,370],[407,440],[830,865]],
};
function footage(no:number,t:number){
  const list=splices[no];
  if(!list)return t;
  const f=t*30,at=list.findIndex(([g])=>g>f),i=at<0?list.length-1:Math.max(1,at),[a,x]=list[i-1],[b,y]=list[i];
  return (x+(y-x)*(f-a)/(b-a))/30;
}
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th08/'+no+'.bin?v='+rows[no][3])).then(async res=>{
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
/** Night blindness: everything beyond r is dark, r in units of the 192 × 224 field */
function night(ctx:Pen,x:number,y:number,r:number){
  const g=ctx.createRadialGradient(x,y,r*.72,x,y,r*1.12);
  g.addColorStop(0,'#00000000');g.addColorStop(.6,'#030413a0');g.addColorStop(1,'#02010afa');
  ctx.fillStyle=g;ctx.fillRect(0,0,192,224);
}
export async function ruleStudy(id:string,no:number,rank:Rank,owner:string,poster=false){
  const [video,part,origin,,cover,,,survival,title]=rows[no];
  const {seconds,full,path,model:m,stamps}=decode(await download(no),rank,table),{card}=m;
  const c=timeline(id,rank,path,full?{duration:Math.ceil(seconds+2.2),clear:seconds}:undefined);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.survival=survival;
  c.clip={title:full?title:undefined,video,part,start:origin,study:'rule',seconds,frames:[stamps.length,0,1000/30],stamps,
    sourceOffset:t=>footage(no,t)};
  const volleys=full?Math.floor((c.clear-.7)/.15)+1:175;
  const shots=poster||survival?[]:Array.from({length:volleys},(_,k)=>{
    const hit=c.clear-(volleys-1-k)*.15,target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  const figure=(ctx:Pen,x:number,y:number,t:number)=>{
    ctx.save();ctx.translate(x,y);nightFigure(ctx,owner,no,t,poster);ctx.restore();
  };
  function draw(ctx:Pen,time:number,replay:boolean,handover?:{x:number,y:number}){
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
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      for(const q of card.cast?.(f)??[])figure(ctx,q.x*2.25,q.y*2.25,t+q.x);
      figure(ctx,p.x,p.y,t);ctx.restore();
    }
    if(card.front)layer(q=>card.front!(q,f));
    const sight=replay&&after<0?card.sight?.(f)??0:0;
    if(sight)layer(q=>night(q,player.x/2.25,player.y/2.25,sight));
    if(replay){
      const s=clamp(after/.45),q=s*s*(3-2*s);
      const pos=handover&&after>0?{x:player.x+(handover.x-player.x)*q,y:player.y+(handover.y-player.y)*q}:player;
      crane(ctx,t,pos,after>0?pos:c.point(Math.max(0,t-.05)),after);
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
    if(after>=0&&!handover)finish(ctx,after,rank,c.clear,p);
  }
  return {draw,chart:c,cover};
}
