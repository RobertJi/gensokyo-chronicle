import { sequence } from '../longplay/data.ts';
import { complete } from '../longplay/model.ts';
import { type Rank, timeline, clamp } from '../th06/chart.ts';
import { crane, gauge, feathers, finish } from '../icicleFall';
import { url } from '../url';
import { unpack, tau, type Motion } from './motion.ts';
import { record } from './catalog.ts';
import { beam, bullet, crest, colors } from './art.ts';
import { nightFigure } from './figures.ts';
import { playerStudy } from './player.ts';
import { wriggleLights } from './wriggle.ts';
import { reimuLights } from './reimu.ts';
import { exposure, hypnosis, reisenLights } from './reisen.ts';
import { marisaLights } from './marisa.ts';
import { keineLights } from './keine.ts';
import { mystiaLights } from './mystia.ts';

type Pen=CanvasRenderingContext2D;
const cache=new Map<number,Promise<Uint16Array>>();
function download(no:number,digest:string) {
  const current=cache.get(no);
  if(current)return current;
  const data=fetch(url('/danmaku/th08/'+no+'.bin?v='+digest)).then(async res=>{
    if(!res.ok)throw Error('无法加载符卡 '+no);
    const bytes=new Uint16Array(await res.arrayBuffer());
    if(bytes[2+bytes[1]*2+1]!==no)throw Error('符卡与难度不对应');
    return bytes;
  }).catch(error=>{cache.delete(no);throw error;});
  if(cache.size>=8)cache.delete(cache.keys().next().value!);
  cache.set(no,data);
  return data;
}

// The boss and crane use the shared 432 × 504 frame. Neither affects the measured paths.
function origin(m:Motion,t:number){
  const {x,y}=m.emitter(t);
  return {x:x*2.25,y:y*2.25};
}

function ambience(ctx:Pen,part:number,s:number){
  const red=part===68;
  const hot=part>=54 && part<=64 || part===71;
  ctx.fillStyle=hot?'#100b2ba9':'#08081caf';
  ctx.fillRect(0,0,384,448);
  if(red) {
    const a=Math.max(0,Math.cos(tau*(s-1.08)/3.83));
    ctx.save();
    ctx.globalAlpha=.17+a*.57;
    const g=ctx.createRadialGradient(192,203,7,192,203,269);
    g.addColorStop(0,'#390314');g.addColorStop(.44,'#a20526');g.addColorStop(1,'#39001400');
    ctx.fillStyle=g;ctx.fillRect(0,0,384,448);
    ctx.fillStyle='#ff2336';ctx.shadowColor='#fa103d';ctx.shadowBlur=18;
    for(const d of [-1,1]){
      ctx.save();ctx.translate(192+d*97,178);
      ctx.rotate(-.24*d);ctx.beginPath();ctx.ellipse(0,0,64,3+12*a,0,0,tau);ctx.fill();ctx.restore();
    }
    ctx.restore();
  }
}

// The reference eyes move in from the two sides during the interruption.
// Their brightness follows the same clock as the disappearing capsules.
function redEyes(ctx:Pen,phase:ReturnType<typeof hypnosis>){
  const {eye,progress,veil}=phase;
  if(veil<=0)return;
  ctx.save();
  const bg=ctx.createRadialGradient(192,213,15,192,213,270);
  bg.addColorStop(0,'#520521');bg.addColorStop(.57,'#aa0629');bg.addColorStop(1,'#3a0108');
  ctx.globalAlpha*=.66*veil;
  ctx.fillStyle=bg;
  ctx.fillRect(0,0,384,448);
  for(const side of [-1,1]){
    ctx.save();
    ctx.translate(192+side*(171-81*progress),228);
    ctx.scale(side,1);
    ctx.rotate(-.22);
    ctx.scale(1-.32*progress,eye);
    ctx.globalAlpha=eye*.81;
    ctx.shadowColor='#ff0b2b';ctx.shadowBlur=19;
    const red=ctx.createLinearGradient(0,-29,0,28);
    red.addColorStop(0,'#ff7e83');red.addColorStop(.3,'#ff1235');red.addColorStop(.8,'#ef041c');red.addColorStop(1,'#980315');
    ctx.fillStyle=red;
    ctx.beginPath();ctx.moveTo(-54,7);
    ctx.bezierCurveTo(-31,-36,29,-35,68,-22);
    ctx.bezierCurveTo(48,22,-5,38,-54,7);ctx.fill();
    ctx.fillStyle='#fff0de';ctx.beginPath();ctx.ellipse(-23,-14,18,3,-.16,0,tau);ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Broad highlights are not particles. Draw them behind the fitted cores.
function light(ctx:Pen,x:number,y:number,r:number,color:string,power=1){
  if(power<=0 || r<=0)return;
  ctx.save();ctx.globalAlpha*=Math.min(1,power);
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#fffbed');g.addColorStop(.21,'#fffbedeb');
  g.addColorStop(.44,color+'c8');g.addColorStop(.78,color+'53');g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
}
function highlights(ctx:Pen,m:Motion,s:number,bx:number,by:number){
  const i=m.part, color=colors[Math.floor(3*s)%8];
  if(i===81){
    // The boundary shrinks on the spell clock, independently of the
    // outward and inward releases. Keep the last field under the flash.
    const radius=265*clamp(1-s/129.4);
    const pulse=clamp(1-Math.abs(s-117.6)*1.3)+clamp((s-129.5)/4.9);
    light(ctx,bx,by,133+79*pulse,'#ee75d2',.3+.46*pulse);
    if(radius>1){
      ctx.save();
      ctx.translate(bx,by);
      ctx.rotate(s*.13);
      ctx.globalAlpha*=clamp(radius/42);
      const rim=ctx.createRadialGradient(0,0,Math.max(0,radius-17),0,0,radius+17);
      rim.addColorStop(0,'#e83b7100');rim.addColorStop(.45,'#ff447d62');
      rim.addColorStop(.5,'#fff1da99');rim.addColorStop(.55,'#ff437667');
      rim.addColorStop(1,'#dd225500');
      ctx.fillStyle=rim;ctx.fillRect(-286,-286,572,572);
      ctx.beginPath();ctx.arc(0,0,radius,0,tau);
      ctx.setLineDash([1,Math.max(1,tau*radius/96-1)]);
      ctx.lineWidth=7;ctx.strokeStyle='#ffe4cc88';ctx.stroke();
      ctx.restore();
    }
  }
  if([1,2,3,4,65].includes(i)){
    light(ctx,bx,by,47,'#c4ffca',.63+.21*Math.sin(3.9*s));
  }
  if(i===16 || i===20){
    // The two permeable borders persist while the seals cross them.
    ctx.save();
    ctx.shadowColor=ctx.strokeStyle=i===16?'#f9cce9':'#403def';
    ctx.shadowBlur=7;ctx.lineWidth=2.2;
    for(const range of (i===16?[68,m.no<57?140:172]:[136])){
      const r=Math.min(range,Math.max(0,(s-(i===16 ? .32 : .48))*122));
      if(!r)continue;
      ctx.beginPath();
      for(let edge=0;edge<4;edge++)for(let k=0;k<=72;k++){
        const a=edge*tau/4, x=k*r/36-r, y=-r+1.7*Math.sin(2.1*k+8*s+edge);
        ctx.lineTo(192+x*Math.cos(a)-y*Math.sin(a),(i===16?208:224)+x*Math.sin(a)+y*Math.cos(a));
      }
      ctx.globalAlpha*=i===20 ? .67 : .84;ctx.closePath();ctx.stroke();
    }
    ctx.restore();
  }
  if(i===51 || i===53){
    const f=(30*s)%(i===51?219:255);
    light(ctx,bx,by,i===51?51:64,'#ff5630',clamp((f-49)/14)*clamp(((i===51?212:242)-f)/16));
  }
  if(i===54)light(ctx,bx,by,68,'#a0eeff',.84);
  if(i===57)light(ctx,bx,by,36,'#ffa762',clamp(s-1));
  if(i===63)light(ctx,bx,by,141,'#ffabc9',clamp(2-Math.abs(s%21-16.2)*2));
  if(i===50){
    const palette=['#957fff','#57edff','#77ef68','#f3d665','#ff5262','#e585ff'];
    const f=Math.max(0,(s*30-65)/100+1);
    const stage=Math.floor(f),mix=clamp((f-stage)*5);
    const size=stage>=6?92:70;
    light(ctx,bx,by,size,palette[Math.max(0,stage-1)%6],1-mix);
    light(ctx,bx,by,size,palette[stage%6],mix);
    if(s>18.5)light(ctx,bx,by,86,'#ffd680',.54*clamp(s-18.5));
  }
  if([54,55,71,79,80].includes(i)){
    const flame=i>=55?'#ff394a':color;
    const radius=i===80?69:52;
    light(ctx,bx,by,radius+6*Math.sin(s*8.1),flame,i===55 ? .85 : .97);
  }
  if(i===67)light(ctx,192,114,117,'#aed8ff',clamp(1.4-Math.abs(s%5.87-4.3)*.83));
  if(i===72)for(const side of [-1,1])light(ctx,192+side*66,104,44,'#ff465f');
  if(i===79){
    const age=(s*30)%91;
    light(ctx,bx,by,54+age,'#ff4a3c',clamp(age/7)*clamp((40-age)/15));
  }
  if(i===77){
    const f=s*30,t=f%137,x=46;
    const flash=clamp((t-61)/12)*clamp((137-t)/6);
    light(ctx,x,173,116+(t-61)*1.14,'#fc71bd',flash);
    for(let j=0;j<7;j++){
      const h=j*2.4+t*.041;
      light(ctx,x+93*Math.cos(h),173+93*Math.sin(h),73,'#ff9bee',flash*.87);
    }
    ctx.save();
    ctx.globalAlpha*=.83*flash;
    ctx.lineWidth=17;ctx.shadowBlur=23;ctx.shadowColor='#fd4a7d';ctx.strokeStyle='#fff0ee';
    ctx.beginPath();ctx.arc(x,173,86+138*clamp((t-61)/47),0,tau);ctx.stroke();ctx.restore();
  }
  if(i===35){
    const local=(s*30-106)%130;
    if(local>0 && local<40)light(ctx,bx,by,52,m.no===128?'#b8ff78':'#ff706d',Math.sin(Math.PI*local/40));
  }
  if(i===38 && s>4.63){
    const f=clamp((s-4.63)*1.9);
    for(let j=0;j<11;j++){
      for(let k=0;k<=j;k++){
        const x=192+(k-j*.5)*42, y=94+36*j;
        ctx.save();ctx.translate(x,y);ctx.globalAlpha*=f*.62;
        ctx.strokeStyle='#e15790';ctx.lineWidth=2.5;ctx.shadowColor='#ff282f';ctx.shadowBlur=6;
        ctx.beginPath();
        for(let h=0;h<6;h++)ctx.lineTo(23*Math.cos((h+.5)*tau/6),23*Math.sin((h+.5)*tau/6));
        ctx.closePath();ctx.stroke();ctx.restore();
      }
    }
  }
}

const posterTimes:Record<number,number>={
  1:2.7,2:4.8,3:2.76,4:3.44,5:3.34,6:4.5,7:3.5,8:1.56,9:4.8,13:3.2,15:5.4,
  16:4.25,17:4.45,18:2.66,19:5.45,20:7.4,21:6.25,22:3.6,23:8.62,24:10.1,25:4.9,27:11,
  28:3.62,29:4.9,30:3,31:6.5,32:8,34:5.35,35:7.3,36:8.42,37:1.6,38:8.5,39:7.5,
  41:5.1,42:3.68,43:5,44:5.66,45:3.61,46:3.3,47:3.2,48:4.44,49:4,50:7.63,51:2.28,
  52:2.17,53:4.08,54:6.4,55:6.25,56:4.5,57:6.52,58:4,60:7.5,61:6.03,62:18.35,
  63:7,64:10.43,65:8.38,66:2.62,67:4.38,68:3.36,69:3.5,70:6,71:5,72:4.48,
  73:2.35,74:5,75:2.1,76:3.2,77:11.92,78:4.28,79:3.1,80:3.65,81:68.6,
};
export async function nightStudy(id:string,rank:Rank,owner:string,poster=false){
  if(rank==='Bomb')return playerStudy(id,owner,poster);
  const [no,part,digest]=record(id,rank);
  const data=await download(no,digest);
  const hz=data[0],length=data[1];
  const long=poster?undefined:await sequence('08-'+no);
  const path=long?.path??Array.from({length},(_,j)=>[j/hz,data[j*2+2]*.5625,data[j*2+3]*.5625]);
  const base=unpack(data.subarray(2+length*2));
  const m=long?complete(8,no,base,long):base;
  const c=timeline(id,rank,path,no===222?{duration:137,clear:134.4}:long);
  c.motion(t=>origin(m,t));
  c.survival=part===39 || part>=46 && part<=50 || [62,64,81].includes(part);
  c.clip={video:part<=50?'BV1QGbz6BEVz':'BV1Bp4y1X7o2',part,start:m.start,study:'trajectory',
    seconds:c.singlePass?c.clear:m.period,frames:[m.ms.length,0,1000/30],stamps:m.ms};
  if(long){c.clip=long.clip;c.survival=long.survival;}
  const volleys=long?Math.floor((c.clear-.7)/.15)+1:175;
  const shots=poster||c.survival?[]:Array.from({length:volleys},(_,k)=>{
    const hit=c.clear-(volleys-1-k)*.15, target=c.boss(hit),start=hit-.39;
    return {...c.point(start),hit,start,endX:target.x,endY:target.y+8};
  });
  const draw=(ctx:Pen,time:number,replay:boolean,handover?:{x:number,y:number})=>{
    const t=Math.min(time,c.clear), s=t%m.period, after=time-c.clear;
    const boss=c.boss(t), player=c.point(t);
    ctx.setTransform(ctx.canvas.width/384,0,0,ctx.canvas.height/448,0,0);
    ctx.clearRect(0,0,384,448);
    ambience(ctx,part,s);
    const fade=clamp(1-after*2.3);
    ctx.save();ctx.globalAlpha=fade;
    const lunar=m.no>=101&&m.no<=119?hypnosis(m.no,t):null;
    if(lunar)redEyes(ctx,lunar);
    if(!c.survival)crest(ctx,owner,boss.x/1.125,boss.y/1.125,t);
    highlights(ctx,m,long?Math.max(0,t-long.lead):m.no>=55&&m.no<=222?t:s,boss.x/1.125,boss.y/1.125);
    if(m.no<=13)wriggleLights(m.no,t,(x,y,r,a)=>light(ctx,2*x,2*y,2*r,'#bfaaff',a));
    else if(m.no<=32)mystiaLights(m.no,t,(x,y,r,a)=>light(ctx,2*x,2*y,2*r,'#d6ccff',a));
    else if(m.no<=54)keineLights(m.no,t,(x,y,r,a)=>light(ctx,2*x,2*y,2*r,'#dcdcff',a));
    else if(m.no<=77)reimuLights(m.no,t,(x,y,r,a,c)=>light(ctx,2*x,2*y,2*r,c??'#ffe2ee',a));
    else if(m.no<=100)marisaLights(m.no,t,(x,y,r,a,c)=>light(ctx,2*x,2*y,2*r,c??'#ffefca',a));
    else if(lunar)reisenLights(m.no,t,(x,y,r,a,c)=>light(ctx,2*x,2*y,2*r,c??'#fff2fa',a));
    ctx.restore();
    ctx.save();ctx.scale(1/1.125,1/1.125);
    const hp=shots.length && replay?feathers(ctx,t,shots):1;
    ctx.restore();
    if(fade){
      ctx.save();ctx.globalAlpha=fade;
      if(!replay && !poster){
        ctx.beginPath();ctx.strokeStyle='#baeaff78';ctx.lineWidth=.85;
        m.visit(t,(id,x,y,u,v,alpha,_key,bloom)=>{
          if(id>=140)return;
          const length=lunar?6*alpha*(1-lunar.veil):m.no>=14 && m.no<=222?6*alpha*(bloom??1):6;
          ctx.moveTo(x*2,y*2);ctx.lineTo(x*2-length*u,y*2-length*v);
        });
        ctx.stroke();
      }
      m.visit(t,(id,x,y,u,v,alpha,_key,bloom,seed)=>{
        if(lunar)alpha*=exposure(m.no,id,lunar.veil);
        if(alpha<=0)return;
        if(id>=140)beam(ctx,id,x*2,y*2,u*2,v*2,alpha,m.part);
        else {
          if(part===43 && id===115){
            const leading=_key%2===1;
            light(ctx,x*2,y*2,leading?37:24,'#ff6248',alpha*(leading?.94:.35));
            if(leading)light(ctx,x*2,y*2,21,'#ffefe0',alpha*.73);
          }
          if(part===43 && id===65)light(ctx,x*2,y*2,16,'#ff5444',alpha*.59);
          if(part===42 && id===110)light(ctx,x*2,y*2,32,'#7295ff',alpha*.65);
          if(part===41 && id>=110 && id<120)light(ctx,x*2,y*2,39,'#a3ccff',alpha*.96);
          if(id===118&&!lunar){
            // A wisp loses its tail when it stops at a node.
            for(let j=3;j>0;j--)bullet(ctx,id,x*2-j*u*1.38,y*2-j*v*1.38,0,
              alpha*clamp(Math.hypot(u,v)*.46)*(1-j*.25));
          }
          // Keep the original core while a seed opens or a bead turns blue.
          if(bloom!==undefined && bloom<1)bullet(ctx,seed??(id===0 ? 1 : 28),x*2,y*2,0,alpha*(seed===undefined?1:1-bloom*bloom));
          bullet(ctx,id,x*2,y*2,part===57 && id>=50 && id<60?0:Math.atan2(v,u),alpha*(bloom??1),!!lunar,part);
        }
      });
      ctx.restore();
    }
    // Keep the figure above bursts and stars, but under the night-blindness mask.
    // Endurance changes the timer and shot layer, not the identity of the caster.
    if (after < .25) {
      ctx.save();
      ctx.scale(1/1.125,1/1.125);
      ctx.translate(boss.x,boss.y);
      ctx.globalAlpha=clamp(1-after*4);
      if(long&&no===203){
        ctx.save();ctx.globalCompositeOperation='lighter';
        light(ctx,0,0,68,'#f44036',.68);
        for(let side=-1;side<=1;side+=2)for(let j=0;j<7;j++){
          const a=side*(.3+j*.162+.08*Math.sin(4*t));
          light(ctx,106*Math.sin(a),-65*Math.cos(a)+24,46-2*j,'#fa372d',.36);
        }
        ctx.restore();
      }
      nightFigure(ctx,owner,no,t,poster);
      ctx.restore();
    }
    const sight=m.sight(t);
    if(sight && replay && !poster && after<0){
      const r=Math.max(48,sight.r*2.54);
      const x=player.x/1.125,y=player.y/1.125;
      const g=ctx.createRadialGradient(x,y,r*.5,x,y,r*1.43);
      g.addColorStop(0,'#00000000');g.addColorStop(.45,'#03041321');g.addColorStop(1,'#02010afc');
      ctx.fillStyle=g;ctx.fillRect(0,0,384,448);
    }
    ctx.scale(1/1.125,1/1.125);
    if(replay){
      const move=clamp(after/.45),q=move*move*(3-2*move);
      const pos=handover&&after>0?{x:player.x+(handover.x-player.x)*q,y:player.y+(handover.y-player.y)*q}:player;
      crane(ctx,t,pos,after>0?pos:c.point(Math.max(0,t-.05)),after);
      if(after<0){
        if(!c.survival)gauge(ctx,t,hp,c.clear);
        else {
          ctx.font='bold 14px system-ui';ctx.fillStyle='#fff5e5';
          // P81 holds 99 at the start and 00 under the final burst.
          const left=no===222?Math.min(99,Math.max(0,Math.ceil(129.4-t))):Math.ceil(c.clear-t);
          ctx.fillText('耐久  '+left,22,33);
        }
      }
    }
    if(after>=0&&!handover)finish(ctx,after,rank,c.clear,boss);
  };
  return {chart:c,draw,cover:posterTimes[part]??5.4};
}
