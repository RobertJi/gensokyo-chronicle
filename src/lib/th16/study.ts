import {baseName} from '../cards';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {sweepLight,curtain,mark,ribbons,blades,reflected} from './art.ts';
import {seasonFigure} from './figures.ts';
import {field} from './engine.ts';
import index from './index.json';
import cards from '../../data/cards/th16.json';
import {tau} from '../th12/field.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,hash:string){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th16/'+no+'.bin?v='+hash)).then(async res=>{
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

export async function seasonStudy(id:string,rank:Rank,owner:string,poster=false){
  const start=Number(id.slice(5)),first=cards[start-1];
  const card=cards.find(c=>c.no>=start&&baseName(c.ja)===baseName(first.ja)&&c.stage===first.stage&&c.lv.includes(rank));
  if(!card)throw Error('未知难度 '+id+' '+rank);
  const no=card.no;
  const [video,part,origin,hash,cover]=(index as unknown as Record<number,[string,number,number,string,number]>)[no];
  const raw=await download(no,hash);
  const [,hz,count,n]=raw;
  const path=Array.from({length:count},(_,i)=>[i/hz,raw[4+2*i]*.5625,raw[5+2*i]*.5625]);
  const offset=4+2*count;
  const stamps=raw.subarray(offset,offset+n);
  const data=raw.subarray(offset+n);
  const m=field(no,data);
  const c=timeline(id,rank,path);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.clip={video,part,start:origin,study:'sample',seconds:(2*stamps[n-1]-stamps[n-2])/1000,frames:[n,0,1000/30],stamps};
  c.survival=no===118;
  const shots=poster||c.survival?[]:Array.from({length:175},(_,k)=>{
    const hit=c.clear-(174-k)*.15,target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  function draw(ctx:Pen,time:number,replay:boolean){
    const t=Math.min(c.clear,time),after=time-c.clear,boss=c.boss(t);
    ctx.setTransform(ctx.canvas.width/384,0,0,ctx.canvas.height/448,0,0);
    ctx.clearRect(0,0,384,448);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,384,448);ctx.clip();
    ctx.fillStyle='#080822c9';ctx.fillRect(0,0,384,448);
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
          if(id>=140&&id<200)return;
          ctx.moveTo(2*x,2*y);ctx.lineTo(2*x-5*u*a,2*y-5*v*a);
        });ctx.stroke();
      }
      if(no>=83&&no<=86){
        ctx.save();ctx.fillStyle='#04030a';
        ctx.beginPath();ctx.arc(192.5,128.5,56,0,tau);ctx.fill();
        ctx.strokeStyle='#852d4a96';ctx.lineWidth=1.7;ctx.stroke();ctx.restore();
      }
      const beams=no>=27&&no<=30?new Path2D():undefined;
      const fans=new Map<number,{path:Path2D,alpha:number,curved:boolean}>();
      let last=0;
      m.visit(t,(id,x,y,u,v,a,k)=>{
        if(id===146)sweepLight(ctx,2*x,2*y,2*u,2*v,a);
        else if(id===144||id===145)curtain(ctx,2*x,2*y,2*u,2*v,a,id===145);
        else if(id===143)reflected(ctx,2*x,2*y,2*u,2*v,a);
        else if(id===141||id===142){
          const curved=id===142,group=Math.floor(k/(curved?100000:100));
          const key=curved?-group:group;
          if(!fans.has(key))fans.set(key,{path:new Path2D(),alpha:a,curved});
          const path=fans.get(key)!.path;
          if(!curved||k%1000===1)path.moveTo(2*x,2*y);
          path.lineTo(2*(x+u),2*(y+v));
        }else if(id===140&&beams){
          const group=Math.floor(k/1000);
          if(group!==last)beams.moveTo(2*x,2*y);
          beams.lineTo(2*(x+u),2*(y+v));last=group;
        }else mark(ctx,id,2*x,2*y,u,v,a,t,k);
      });
      for(const {path,alpha,curved} of fans.values())blades(ctx,path,curved,alpha,no>=67&&no<=70);
      if(beams)ribbons(ctx,beams);
      ctx.restore();
    }
    ctx.scale(1/1.125,1/1.125);
    if(after<.25){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      const other=m.second?.(t);
      if(other&&other.alpha>0){
        ctx.save();ctx.globalAlpha*=other.alpha*(other.owner?1:.86);
        ctx.translate(other.x*2.25,other.y*2.25);ctx.scale(-1,1);
        seasonFigure(ctx,other.owner??owner,t+.37,poster);ctx.restore();
      }
      ctx.translate(boss.x,boss.y);seasonFigure(ctx,owner,t,poster);ctx.restore();
    }
    if(replay){
      ctx.save();
      const p=c.point(t);
      crane(ctx,t,p,c.point(Math.max(0,t-.05)),after);
      ctx.restore();
    }
    ctx.restore();ctx.scale(1/1.125,1/1.125);
    if(replay){
      if(after<0&&!c.survival)gauge(ctx,t,hp,c.clear);
      if(after<0&&c.survival){
        ctx.save();ctx.fillStyle='#09082ec7';ctx.fillRect(10,9,107,20);
        ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textBaseline='middle';
        ctx.fillText('耐久节选  '+Math.ceil(-after)+' 秒',16,19);
        ctx.restore();
      }
    }
    if(after>=0&&c.survival){
      ctx.save();ctx.translate(216,252);
      ctx.globalAlpha=clamp(after*2);
      const band=ctx.createLinearGradient(-216,0,216,0);
      band.addColorStop(0,'#08102d00');band.addColorStop(.23,'#0d193be8');
      band.addColorStop(.77,'#0d193be8');band.addColorStop(1,'#08102d00');
      ctx.fillStyle=band;ctx.fillRect(-216,-54,432,108);
      ctx.textAlign='center';ctx.font='600 28px "Noto Serif SC",SimSun,serif';
      ctx.fillStyle='#ffebbc';ctx.fillText('耐久节选结束',0,1);
      ctx.font='15px system-ui,sans-serif';ctx.fillStyle='#e1faff';
      ctx.fillText('完整过程请看同档实机录像',0,30);
      ctx.restore();
    }else if(after>=0)finish(ctx,after,rank,c.clear,boss);
  }
  return {draw,chart:c,cover};
}
