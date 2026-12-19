import {murasa,murasaAt} from './murasa.ts';
import {ichirin,ichirinAt} from './ichirin.ts';
import {kogasa,kogasaAt} from './kogasa.ts';
import type { Ink } from './field.ts';
import { nazrin,nazrinAt } from './nazrin.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=10)return nazrinAt(no,f);
    if(no<=26)return kogasaAt(no,f);
    if(no<=42)return ichirinAt(no,f);
    return murasaAt(no,f);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=10)return nazrin(no,f,ink,data);
    if(no<=26)return kogasa(no,f,ink,data);
    if(no<=42)return ichirin(no,f,ink,data);
    if(no<=57)return murasa(no,f,ink,data);
    throw Error('Missing pattern '+no);
  }
  return {no,emitter,visit,sight:()=>null};
}
