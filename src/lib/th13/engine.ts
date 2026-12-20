import type {Ink} from '../th12/field.ts';
import {yuyuko,yuyukoAt,danceTarget} from './yuyuko.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=14||no===120)return yuyukoAt(no,f,data);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=14||no===120)return yuyuko(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  function sight(time:number){
    if(no>=2&&no<=4)return danceTarget(no,time);
    return null;
  }
  return {no,emitter,visit,sight};
}
