import {sagume,sagumeAt} from './sagume.ts';
import {doremy,doremyAt} from './doremy.ts';
import {ringo,ringoAt} from './ringo.ts';
import {seiran,seiranAt} from './seiran.ts';
import type {Ink} from '../th12/field.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=10)return seiranAt(no,f,data);
    if(no<=22)return ringoAt(no,f,data);
    if(no<=42)return doremyAt(no,f,data);
    if(no<=58)return sagumeAt(no,f,data);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=10)return seiran(no,f,ink,data);
    if(no<=22)return ringo(no,f,ink,data);
    if(no<=42)return doremy(no,f,ink,data);
    if(no<=58)return sagume(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  function sight(time:number){
    return null;
  }
  return {no,emitter,visit,sight};
}
