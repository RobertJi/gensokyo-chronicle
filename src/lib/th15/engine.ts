import {other,otherAt,chase,trianglePath} from './hecatia.ts';
import {dream,dreamAt} from './extra.ts';
import {pure,pureAt,anchor} from './junko.ts';
import {clown,clownAt,grazeTarget} from './clownpiece.ts';
import {sagume,sagumeAt,flockTarget} from './sagume.ts';
import {doremy,doremyAt,redTarget} from './doremy.ts';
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
    if(no<=78)return clownAt(no,f,data);
    if(no<=106)return pureAt(no,f,data);
    if(no<=109)return dreamAt(no,f,data);
    if(no<=119)return otherAt(no,f,data);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=10)return seiran(no,f,ink,data);
    if(no<=22)return ringo(no,f,ink,data);
    if(no<=42)return doremy(no,f,ink,data);
    if(no<=58)return sagume(no,f,ink,data);
    if(no<=78)return clown(no,f,ink,data);
    if(no<=106)return pure(no,f,ink,data);
    if(no<=109)return dream(no,f,ink,data);
    if(no<=119)return other(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  function sight(time:number){
    if(no>=23&&no<=26)return redTarget(no,time*30);
    if(no>=43&&no<=46)return flockTarget(no,time*30);
    if(no>=67&&no<=70)return grazeTarget(no,time*30,data);
    if(no>=99&&no<=102)return anchor(time*30,data);
    if(no===113)return chase(time*30,data);
    if(no===118)return trianglePath(time*30,data);
    if(no===119)return {x:128+8*Math.sin(time*.95),y:191-6*Math.sin(time*.63)};
    return null;
  }
  return {no,emitter,visit,sight};
}
