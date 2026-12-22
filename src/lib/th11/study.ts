import { sequence } from '../longplay/data.ts';
import { complete } from '../longplay/model.ts';
import {fruitGlow} from './shrine.ts';
import {dollLight} from './dolls.ts';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {mark,bridgeLight} from './art.ts';
import {earthFigure} from './figures.ts';
import {field} from './engine.ts';
import index from './index.json';
import cards from '../../data/cards/th11.json';
import {tau} from '../th12/field.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,hash:string){
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th11/'+no+'.bin?v='+hash)).then(async res=>{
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
  g.addColorStop(0,'#ea633558');g.addColorStop(.65,'#df2c1c18');g.addColorStop(1,'#81162600');
  ctx.fillStyle=g;ctx.fillRect(-163,-163,326,326);
  ctx.strokeStyle='#ffa47060';ctx.lineWidth=1.2;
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

export async function earthStudy(id:string,rank:Rank,owner:string,poster=false){
  const start=Number(id.slice(5)),first=cards[start-1];
  const card=cards.find(c=>c.no>=start&&c.ja===first.ja&&c.stage===first.stage&&c.lv.includes(rank));
  if(!card)throw Error('未知难度 '+id+' '+rank);
  const no=card.no;
  const [video,part,origin,hash,cover]=(index as unknown as Record<number,[string,number,number,string,number]>)[no];
  const raw=await download(no,hash);
  const [,hz,count,n]=raw;
  const long=poster?undefined:await sequence('11-'+no);
  const path=long?.path??Array.from({length:count},(_,i)=>[i/hz,raw[4+2*i]*.5625,raw[5+2*i]*.5625]);
  const offset=4+2*count;
  const stamps=raw.subarray(offset,offset+n);
  const data=raw.subarray(offset+n);
  const base=field(no,data);
  const m=long?complete(11,no,base,long):base;
  const c=timeline(id,rank,path,long);
  c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
  c.clip={video,part,start:origin,study:'sample',seconds:(stamps[n-1]+33.333)/1000,frames:[n,0,1000/30],stamps};
  c.survival=no===170||no===174;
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
    if(!c.survival)circle(ctx,boss.x/1.125,boss.y/1.125,t);
    ctx.save();ctx.scale(1/1.125,1/1.125);
    const hp=replay&&shots.length?feathers(ctx,t,shots):1;
    ctx.restore();
    const fade=clamp(1-after*2.3);
    if(fade){
      ctx.save();ctx.globalAlpha=fade;
      if(no>=11&&no<=70)bridgeLight(ctx,no,t*30,data,boss.x/2.25,boss.y/2.25);
      if(no>=103&&no<=106){
        const f=t*30;
        const pulse=(x:number,y:number,born:number,period:number,color:string)=>{
          if(f<born-9)return;
          const v=Math.max(0,1-Math.abs((f-born+9)%period-9)/9);
          if(!v)return;
          const g=ctx.createRadialGradient(x,y,0,x,y,32);
          g.addColorStop(0,'white');g.addColorStop(.38,color+'de');g.addColorStop(1,color+'00');
          ctx.save();ctx.globalAlpha*=v;ctx.fillStyle=g;ctx.fillRect(x-32,y-32,64,64);ctx.restore();
        };
        pulse(320,112,26,[60,25,20,15][no-103],'#a1cdff');
        pulse(256,80,7,[60,25,20,15][no-103],'#bdffab');
        pulse(64,112,no===103?41:16,85,'#fff7ba');
      }
      if(no>=83&&no<=90)dollLight(ctx,no,t*30,data);
      if(no>=71&&no<=74){
        const phase=(t*30)%(no===74?110:120);
        const energy=clamp((phase-11)/6)*clamp((76-phase)/7);
        const g=ctx.createRadialGradient(192,128,2,192,128,39);
        g.addColorStop(0,'#fff');g.addColorStop(.46,no<=72?'#baffcdcf':'#d4efffc9');
        g.addColorStop(1,'#b9dcff00');ctx.save();ctx.globalAlpha*=energy;
        ctx.fillStyle=g;ctx.fillRect(150,86,84,84);ctx.restore();
      }
      if(!replay&&!poster){
        ctx.beginPath();ctx.strokeStyle='#cbe6ff6b';ctx.lineWidth=.87;
        m.visit(t,(id,x,y,u,v,a)=>{
          if(id>=140)return;
          ctx.moveTo(2*x,2*y);ctx.lineTo(2*x-5*u*a,2*y-5*v*a);
        });ctx.stroke();
      }
      if(no===164)fruitGlow(ctx,t*30,data);
      if(no>=139&&no<=142){
        // Paint each spoke as one stroke. Repeated caps would make
        // bright beads along the seam between adjacent segments.
        let prev=-2,shade=0,opacity=1,width=0;
        const stroke=()=>{
          if(prev<0)return;
          ctx.save();ctx.globalAlpha*=opacity;ctx.globalCompositeOperation='screen';ctx.lineCap=ctx.lineJoin='round';
          ctx.lineWidth=width*2.55;ctx.strokeStyle=shade===147?'#ff275046':'#7b9dff5e';ctx.stroke();
          ctx.lineWidth=width*1.52;ctx.strokeStyle=shade===147?'#ff2750ba':'#94a7ffd2';ctx.stroke();
          ctx.lineWidth=width;ctx.strokeStyle='#fffafa';ctx.stroke();ctx.restore();
        };
        m.visit(t,(id,x,y,u,v,a,key)=>{
          if(key!==prev+1){
            stroke();ctx.beginPath();ctx.moveTo(2*x,2*y);
            width=9.2+16*clamp(1-Math.hypot(x-96,y-64)/87);
            shade=id;opacity=a;
          }
          ctx.lineTo(2*(x+u),2*(y+v));prev=key;
        });
        stroke();
      }else m.visit(t,(id,x,y,u,v,a)=>mark(ctx,no,id,2*x,2*y,u,v,a,t));
      if(no>=91&&no<=94)dollLight(ctx,no,t*30,data);
      ctx.restore();
    }
    ctx.scale(1/1.125,1/1.125);
    if(no!==174&&after<.25){
      ctx.save();ctx.globalAlpha=clamp(1-4*after);
      if(no>=19&&no<=22){
        ctx.save();ctx.translate(432-boss.x,boss.y);
        ctx.globalAlpha*=.86;earthFigure(ctx,owner,t+.36,poster);ctx.restore();
      }
      ctx.translate(boss.x,boss.y);earthFigure(ctx,owner,t,poster);ctx.restore();
    }
    if(replay){
      crane(ctx,t,c.point(t),c.point(Math.max(0,t-.05)),after);
      if(after<0&&!c.survival)gauge(ctx,t,hp,c.clear);
    }
    if(after>=0)finish(ctx,after,rank,c.clear,boss);
  }
  return {draw,chart:c,cover};
}
