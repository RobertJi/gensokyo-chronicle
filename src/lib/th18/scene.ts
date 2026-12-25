import {baseName} from '../cards';
import {type Rank,timeline,clamp} from '../th06/chart.ts';
import {crane,gauge,feathers,finish} from '../icicleFall';
import {url} from '../url';
import {tau} from '../th17/field.ts';
import {painter} from './art.ts';
import {decode,type Book} from './engine.ts';
import type {RawCard} from '../../data/types';

type Pen=CanvasRenderingContext2D;
type Theme={game:string,book:Book,cards:RawCard[],index:Record<number,[string,number,number,string,number,number,boolean]>,
  endurance:number[],
  /** How the pattern is known, when not from footage of the game */
  basis?:(no:number)=>'remake'|'guess'|'original'|undefined,
  /** Seconds at which the crane holds its fire */
  hold?:(no:number)=>((seconds:number)=>boolean)|undefined,figure:(ctx:Pen,owner:string,t:number,poster:boolean)=>void,ground:(no:number)=>[string,string]};
function circle(ctx:Pen,x:number,y:number,t:number,tint:string){
  ctx.save();ctx.translate(x,y);ctx.rotate(.31*t);
  const g=ctx.createRadialGradient(0,0,0,0,0,161);
  g.addColorStop(0,tint+'58');g.addColorStop(.65,tint+'18');g.addColorStop(1,tint+'00');
  ctx.fillStyle=g;ctx.fillRect(-163,-163,326,326);
  ctx.strokeStyle='#ffd9e64f';ctx.lineWidth=1.2;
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

export function studio({game,book,cards,index,endurance,basis,hold,figure,ground}:Theme){
  const cache=new Map<number,Promise<Uint16Array>>(),side=book.edge*2;
  function download(no:number,hash:string){
    const current=cache.get(no);
    if(current)return current;
    const data=fetch(url('/danmaku/'+game+'/'+no+'.bin?v='+hash)).then(async res=>{
      if(!res.ok)throw Error('载入失败 '+no);
      const values=new Uint16Array(await res.arrayBuffer());
      if(values[0]!==no)throw Error('符卡编号与难度不符');
      return values;
    }).catch(e=>{cache.delete(no);throw e});
    if(cache.size>=8)cache.delete(cache.keys().next().value!);
    cache.set(no,data);
    return data;
  }
  return async (id:string,rank:Rank,owner:string,poster=false)=>{
    const start=Number(id.slice(5)),first=cards[start-1];
    const card=cards.find(c=>c.no>=start&&baseName(c.ja)===baseName(first.ja)&&c.stage===first.stage&&c.lv.includes(rank));
    if(!card)throw Error('未知难度 '+id+' '+rank);
    const no=card.no,[video,part,origin,hash,cover]=index[no];
    const {seconds,full,path,model:m,stamps}=decode(book,await download(no,hash));
    const long=full?{duration:Math.ceil(seconds+2.2),clear:seconds}:undefined;
    const c=timeline(id,rank,path,long);
    c.motion(t=>{const p=m.emitter(t);return {x:p.x*2.25,y:p.y*2.25}});
    c.clip={title:card.ja,video,part,start:origin,study:basis?.(no)??'rule',seconds,frames:[stamps.length,0,1000/30],stamps};
    c.survival=endurance.includes(no);
    const volleys=long?Math.floor((c.clear-.7)/.15)+1:175;
    // Nobody to shoot at while the boss stays outside the field
    const absent=m.emitter(8).y<0||m.emitter(8).x<0||m.emitter(8).x>192;
    const quiet=hold?.(no);
    const shots=poster||c.survival||absent?[]:Array.from({length:volleys},(_,k)=>{
      const hit=c.clear-(volleys-1-k)*.15,target=c.boss(hit),start=hit-.39;
      return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
    }).filter(shot=>!quiet?.(shot.hit));
    const [floor,ring]=ground(no);
    function draw(ctx:Pen,time:number,replay:boolean){
      const t=Math.min(c.clear,time),after=time-c.clear,boss=c.boss(t);
      ctx.setTransform(ctx.canvas.width/384,0,0,ctx.canvas.height/448,0,0);
      ctx.clearRect(0,0,384,448);
      if(side){
        // Versus play splits the screen, each half is narrower than a field
        ctx.fillStyle='#0a0713f2';ctx.fillRect(0,0,side,448);ctx.fillRect(384-side,0,side,448);
        ctx.fillStyle='#f3dfae66';ctx.fillRect(side-1.5,0,1.5,448);ctx.fillRect(384-side,0,1.5,448);
      }
      ctx.save();
      ctx.beginPath();ctx.rect(side,0,384-2*side,448);ctx.clip();
      ctx.fillStyle=floor;ctx.fillRect(0,0,384,448);
      circle(ctx,boss.x/1.125,boss.y/1.125,t,ring);
      ctx.save();ctx.scale(1/1.125,1/1.125);
      const hp=replay&&shots.length?feathers(ctx,t,shots):1;
      ctx.restore();
      const fade=clamp(1-after*2.3);
      if(fade){
        ctx.save();ctx.globalAlpha=fade;
        ctx.scale(2,2);
        m.visit(t,painter(ctx,t,book.sprites));
        ctx.restore();
      }
      ctx.scale(1/1.125,1/1.125);
      if(after<.25&&!m.hidden(t)){
        ctx.save();ctx.globalAlpha=clamp(1-4*after);
        ctx.translate(boss.x,boss.y);figure(ctx,owner,t,poster);ctx.restore();
      }
      if(replay){
        ctx.save();
        crane(ctx,t,c.point(t),c.point(Math.max(0,t-.05)),after);
        ctx.restore();
      }
      ctx.restore();ctx.scale(1/1.125,1/1.125);
      if(replay){
        if(after<0&&!c.survival&&!absent)gauge(ctx,t,hp,c.clear);
        if(after<0&&c.survival){
          ctx.save();ctx.fillStyle='#09082ec7';ctx.fillRect(10,9,107,20);
          ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.textBaseline='middle';
          ctx.fillText('耐久  '+Math.ceil(-after)+' 秒',16,19);
          ctx.restore();
        }
      }
      // A boss that has left the field still ends the card inside it
      if(after>=0)finish(ctx,after,rank,c.clear,{x:boss.x,y:Math.max(135,boss.y)});
    }
    return {draw,chart:c,cover};
  };
}
