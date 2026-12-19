import {extra,nueAt} from './nue.ts';
import {shower,showerAt} from './shower.ts';
import {lotus,lotusAt} from './lotus.ts';
import {treasure,treasureAt} from './treasure.ts';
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
    if(no<=57)return murasaAt(no,f);
    if(no<=77)return treasureAt(no,f);
    if(no<=100)return lotusAt(no,f);
    if(no<=103)return showerAt(no,f);
    return nueAt(no,f);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=10)return nazrin(no,f,ink,data);
    if(no<=26)return kogasa(no,f,ink,data);
    if(no<=42)return ichirin(no,f,ink,data);
    if(no<=57)return murasa(no,f,ink,data);
    if(no<=77)return treasure(no,f,ink,data);
    if(no<=100)return lotus(no,f,ink,data);
    if(no<=103)return shower(no,f,ink,data);
    return extra(no,f,ink,data);
  }
  return {no,emitter,visit,sight:()=>null};
}
