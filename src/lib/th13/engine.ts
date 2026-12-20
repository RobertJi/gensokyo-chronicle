import {mamizou,mamizouAt} from './mamizou.ts';
import {nue,nueAt} from './nue.ts';
import {miko,mikoAt} from './miko.ts';
import {futo,futoAt} from './futo.ts';
import {tojiko,tojikoAt} from './tojiko.ts';
import {seiga,seigaAt,lure} from './seiga.ts';
import {yoshika,yoshikaAt} from './yoshika.ts';
import {kogasa,kogasaAt} from './kogasa.ts';
import {kyouko,kyoukoAt} from './kyouko.ts';
import type {Ink} from '../th12/field.ts';
import {yuyuko,yuyukoAt,danceTarget} from './yuyuko.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=14||no===120)return yuyukoAt(no,f,data);
    if(no<=30||no===121)return kyoukoAt(no,f,data);
    if(no<=32)return kogasaAt(no,f,data);
    if(no<=44||no===122)return yoshikaAt(no,f,data);
    if(no<=59||no===123)return seigaAt(no,f,data);
    if(no<=62||no===124)return tojikoAt(no,f,data);
    if(no<=78||no===125)return futoAt(no,f,data);
    if(no<=106||no===126)return mikoAt(no,f,data);
    if(no<=109)return nueAt(no,f,data);
    if(no<=119||no===127)return mamizouAt(no,f,data);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=14||no===120)return yuyuko(no,f,ink,data);
    if(no<=30||no===121)return kyouko(no,f,ink,data);
    if(no<=32)return kogasa(no,f,ink,data);
    if(no<=44||no===122)return yoshika(no,f,ink,data);
    if(no<=59||no===123)return seiga(no,f,ink,data);
    if(no<=62||no===124)return tojiko(no,f,ink,data);
    if(no<=78||no===125)return futo(no,f,ink,data);
    if(no<=106||no===126)return miko(no,f,ink,data);
    if(no<=109)return nue(no,f,ink,data);
    if(no<=119||no===127)return mamizou(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  function sight(time:number){
    if(no>=2&&no<=4)return danceTarget(no,time);
    if(no>=45&&no<=47)return lure(no,time);
    return null;
  }
  return {no,emitter,visit,sight};
}
