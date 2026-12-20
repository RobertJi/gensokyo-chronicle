import type {Ink} from '../th12/field.ts';
import {cave,caveAt} from './cave.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=10)return caveAt(no,f);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=10)return cave(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  return {no,emitter,visit,sight:()=>null};
}
