import {makeChart,timeline,clamp,tau,type Rank,type Hue} from '../th06/chart.ts';
import {barrierField} from '../th08/braids.ts';
import {centre} from './model.ts';
import type {Sequence} from './data.ts';

const tones:Hue[]=['blue','cyan','green','gold','orange','red','rose','violet','silver'];
export function classic(id:string,rank:Rank,long:Sequence){
  const {path,clear,lead,fit,clip,aux}=long;
  const c=timeline(id,rank,path,long);
  c.clip=clip;
  if(!fit.length){
    const base=makeChart(id,rank,path,long);
    const bloom=id==='th07-113';
    const time=(t:number)=>bloom?t-lead+.006*Math.min(t,65)-.62*Math.max(0,t-67.1):id==='th07-141'?t-lead:t;
    c.motion(t=>base.boss(time(t)));
    c.effects.push((t,paint)=>base.visit(time(t),paint));
    return c;
  }
  const tracks=barrierField(fit,true);
  const cage=id==='th07-127'||id==='th07-139';
  c.motion(t=>{
    if(!cage)return {x:216,y:252};
    const {x,y}=centre(aux,t);
    return {x:x*2.25,y:y*2.25};
  });
  if(cage)c.effects.push((t,paint)=>{
    const s=t-lead;
    if(s<.33)return;
    const p=c.boss(t);
    const r=1.125*(123-1.42*s+141*(1-clamp((s-.39)/1.42))**2);
    const w=5*clamp((s-.33)*4)*clamp((clear-t)*2.5);
    for(let i=0;i<6;i++)for(const sign of [-1,1]){
      const a=tau*i/6+.4-.28*s+sign*(.25+.21*Math.sin(1.96*s));
      const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
      for(const offset of [-.055,.055])paint('beam',sign>0?'red':'gold',w,x,y,a+offset,0,512,1);
    }
  });
  c.effects.push((t,paint)=>tracks(t*30,(kind,x,y,u,v,alpha)=>{
    const scale=kind>=40,wing=kind===17;
    paint(scale?'gem':wing?'butterfly':'orb',scale?(kind===40?'cyan':'rose'):tones[kind%10],
      scale?3.4:wing?3.7:cage?4.2:8.25,x*2.25,y*2.25,Math.atan2(v,u),68,0,alpha);
  }));
  return c;
}
