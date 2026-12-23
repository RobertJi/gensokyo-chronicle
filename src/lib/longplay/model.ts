import {divisions} from './layers.ts';
import {philosophy} from '../th11/roses.ts';
import {souls} from '../th13/miko.ts';
import {barrierField} from '../th08/braids.ts';
import {clip} from '../th08/four.ts';
import type {Ink} from '../th08/motion.ts';
import type {Sequence} from './data.ts';

export function centre(aux:Uint16Array,t:number){
  const j=Math.min(aux.length/2-2,Math.floor(t*10)),a=clip(t*10-j);
  const at=(k:number)=>(aux[j*2+k]*(1-a)+aux[j*2+k+2]*a)/128;
  return {x:at(0),y:at(1)};
}

type Model={visit:(t:number,ink:Ink)=>void,emitter:(t:number)=>{x:number,y:number},sight?:(t:number)=>unknown};
// Keep the original model's other hooks (e.g. sight, screen rotation).
// All times below are wall seconds from the first frame of the declaration.
export function complete<M extends Model>(game:number,no:number,m:M,long:Sequence):M{
  const {lead,fit,aux}=long;
  const tracked=fit.length?barrierField(fit,true):undefined;
  const emitter=(t:number)=>{
    if(aux.length&&game===11)return centre(aux,t);
    return m.emitter(Math.max(0,t-lead));
  };
  const visit=(t:number,ink:Ink)=>{
    const s=t-lead;
    if(game===12&&no===112)return divisions(t,ink,aux);
    if(game===11&&no===174)return philosophy(t*30,ink,aux,centre(aux,t));
    if(game===13&&no<=106)return souls(no,t*30*(no===104?1.195/1.2:no===105?.995:1),ink,aux,16);
    if(!tracked){
      if(s>=0)m.visit(s,ink);
      return;
    }
    tracked(t*30,ink);
  };
  // The star ship's aims are kept on the clock of the spell itself.
  if(game===12&&m.sight)return {...m,visit,emitter,sight:(t:number)=>m.sight!(t-lead)};
  return {...m,visit,emitter};
}
