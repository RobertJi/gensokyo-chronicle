import { sequence } from '../longplay/data.ts';
import { complete } from '../longplay/model.ts';
import {crossings,drumIndex} from './mamizou.ts';
import {guest} from './clan.ts';
import {vessel} from './futo.ts';
import {overhead} from './tao.ts';
import {mediumAt} from './medium.ts';
import {servant} from './duet.ts';
import {baseName} from '../cards';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {mark,bloom,curvedLight,edictLight} from './art.ts';
import {spiritFigure} from './figures.ts';
import {field} from './engine.ts';
import index from './index.json';
import cards from '../../data/cards/th13.json';
import {tau} from '../th12/field.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,hash:string){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th13/'+no+'.bin?v='+hash)).then(async res=>{
    if(!res.ok)throw Error('载入失败 '+no);
    const values=new Uint16Array(await res.arrayBuffer());
    if(values[0]!==no)throw Error('符卡编号与难度不符');
    return values;
  }).catch(e=>{cache.delete(no);throw e});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(no,data);
  return data;
}
function moonlight(ctx:Pen,t:number,data:Uint16Array){
  ctx.save();ctx.globalCompositeOperation='lighter';
  crossings.forEach((at,g)=>{
    const h=t-at;
    if(h< -34||h>96)return;
    const p=drumIndex(g)*12,x=data[p+10]/128,y=data[p+11]/128;
    const r=217*(1-clamp((70-h)/104)**2);
    const width=24+19*clamp((56-h)/84);
    const glow=ctx.createRadialGradient(x,y,Math.max(0,r-width),x,y,r+width);
    glow.addColorStop(0,'#a84dff00');glow.addColorStop(.21,'#ff7cd76c');
    glow.addColorStop(.31,'#fff4ffff');glow.addColorStop(.69,'#fff4ffff');
    glow.addColorStop(.81,'#ff63d386');glow.addColorStop(1,'#bb59ff00');
    ctx.save();ctx.globalAlpha*=clamp((h+34)/8)*clamp((96-h)/23);
    ctx.fillStyle=glow;ctx.fillRect(0,0,384,448);ctx.restore();
  });
  ctx.restore();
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

export async function spiritStudy(id:string,rank:Rank,owner:string,poster=false){
  const start=Number(id.slice(5)),first=cards[start-1];
  const card=cards.find(c=>c.no>=start&&baseName(c.ja)===baseName(first.ja)&&c.stage===first.stage&&c.lv.includes(rank));
  if(!card)throw Error('未知难度 '+id+' '+rank);
  const no=card.no;
  const [video,part,origin,hash,cover]=(index as unknown as Record<number,[string,number,number,string,number]>)[no];
  const raw=await download(no,hash);
  const [,hz,count,n]=raw;
  const long=poster?undefined:await sequence('13-'+no);
  const path=long?.path??Array.from({length:count},(_,i)=>[i/hz,raw[4+2*i]*.5625,raw[5+2*i]*.5625]);
  const offset=4+2*count;
  const stamps=raw.subarray(offset,offset+n);
  const data=raw.subarray(offset+n);
  const base=field(no,data);
  const m=long?complete(13,no,base,long):base;
  const c=timeline(id,rank,path,long);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.clip={video,part,start:origin,study:'sample',seconds:(2*stamps[n-1]-stamps[n-2])/1000,frames:[n,0,1000/30],stamps};
  c.survival=no===118;
  if(!long&&c.survival)c.clip.sourceOffset=t=>t+(t<8?0:t<16?440/30:28);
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
    if(no<=14||no===120){
      const g=ctx.createRadialGradient(boss.x/1.125,boss.y/1.125,5,boss.x/1.125,boss.y/1.125,248);
      if(no>=13){
        const silk=ctx.createLinearGradient(0,0,384,0);
        silk.addColorStop(0,'#3544ae66');silk.addColorStop(.38,'#95369556');
        silk.addColorStop(1,'#fc147c64');
        ctx.fillStyle=silk;ctx.beginPath();
        ctx.arc(192,128,223,Math.PI*.14,Math.PI*.86,true);ctx.closePath();ctx.fill();
      }
      g.addColorStop(0,'#86279555');g.addColorStop(.62,'#a32c4e44');g.addColorStop(1,'#61213513');
      ctx.fillStyle=g;ctx.fillRect(0,0,384,448);
    }
    if(!c.survival)circle(ctx,boss.x/1.125,boss.y/1.125,t);
    if(no>=63&&no<=66&&after<.25){
      ctx.save();ctx.translate(boss.x/1.125,boss.y/1.125);
      ctx.globalAlpha=clamp(1-4*after);vessel(ctx,no,t*30);ctx.restore();
    }
    if((no>=75&&no<=78||no===125)&&after<.25){
      ctx.save();ctx.translate(boss.x/1.125,boss.y/1.125);
      ctx.scale(.68,.68);ctx.globalAlpha=clamp(1-4*after);vessel(ctx,no,25);ctx.restore();
    }
    bloom(ctx,no,t,data);
    if(no>=87&&no<=90&&after<.25){
      for(const b of [0,1]){
        const q=guest(no,t*30,b);
        if(q.alpha<=0)continue;
        ctx.save();ctx.globalAlpha=q.alpha*clamp(1-4*after);
        ctx.translate(q.x*2,q.y*2);ctx.scale(.8,.8);
        spiritFigure(ctx,b?'futo':'tojiko',t,poster);
        if(q.flash>0){
          const glow=ctx.createRadialGradient(0,0,0,0,0,42);
          glow.addColorStop(0,'white');glow.addColorStop(.51,'#aeffffe8');glow.addColorStop(1,'#52ddff00');
          ctx.globalAlpha*=q.flash;ctx.fillStyle=glow;ctx.fillRect(-42,-42,84,84);
        }
        ctx.restore();
      }
    }
    if(no===118){
      const localTime=t-(long?.lead??0);
      const stage=localTime<680/30?0:localTime<44?1:2,local=localTime-[0,680/30,44][stage];
      for(const x of [24,168])for(const y of [112,24,200]){
        if(y!==112&&!stage)continue;
        ctx.save();ctx.translate(x*2,y*2);
        ctx.scale(.87,.87);ctx.globalAlpha=clamp(1-4*after)*(y===112?1:clamp(local*3)*clamp(stage===2?1:(44-localTime)*3));
        spiritFigure(ctx,owner,t,poster);ctx.restore();
      }
    }
    if((no>=48&&no<=59||no===123)&&after<.25){
      const q=no>=56?overhead(no,t*30,data):no>51?mediumAt(no,t*30):servant(no,t*30,data);
      ctx.save();ctx.globalAlpha=.62*clamp(1-4*after);
      ctx.translate(q.x*2,q.y*2);ctx.scale(.78,.78);circle(ctx,0,0,-t);ctx.restore();
      ctx.save();ctx.globalAlpha=clamp(1-4*after);ctx.translate(q.x*2,q.y*2);
      ctx.scale(1/1.125,1/1.125);spiritFigure(ctx,'yoshika',t,poster);ctx.restore();
    }
    ctx.save();ctx.scale(1/1.125,1/1.125);
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    ctx.restore();
    const fade=clamp(1-after*2.3);
    if(fade){
      ctx.save();ctx.globalAlpha=fade;
      if(!replay&&!poster){
        ctx.beginPath();ctx.strokeStyle='#cbe6ff6b';ctx.lineWidth=.87;
        m.visit(t,(id,x,y,u,v,a)=>{
          if(id>=140)return;
          ctx.moveTo(2*x,2*y);ctx.lineTo(2*x-5*u*a,2*y-5*v*a);
        });ctx.stroke();
      }
      if(no>=99&&no<=102)edictLight(ctx,m.visit,t);
      const tao=no>=52&&no<=59||no===123;
      if(tao){
        m.visit(t,(id,x,y,u,v,a,k)=>{if(id===139)mark(ctx,no,id,2*x,2*y,u,v,a,t,k,data)});
        curvedLight(ctx,t,m.visit);
      }
      const wheel=no>=75&&no<=78||no===125;
      if(wheel)ctx.globalCompositeOperation='lighter';
      let lit=wheel;
      m.visit(t,(id,x,y,u,v,a,k)=>{
        if(tao&&id===139)return;
        if(lit&&id!==225&&id!==223){ctx.globalCompositeOperation='source-over';lit=false}
        mark(ctx,no,id,2*x,2*y,u,v,a,t,k,data);
      });
      if(no===119)moonlight(ctx,t*30,data);
      ctx.restore();
    }
    ctx.scale(1/1.125,1/1.125);
    if(no!==118&&after<.25){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      ctx.translate(boss.x,boss.y);spiritFigure(ctx,owner,t,poster);ctx.restore();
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
