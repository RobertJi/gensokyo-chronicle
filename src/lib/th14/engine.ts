import {raiko,raikoAt} from './drums.ts';
import {duo,duoAt} from './duo.ts';
import {shinmyoumaru,shinmyoumaruAt} from './mallet.ts';
import {seija,seijaAt} from './inversion.ts';
import {strings,stringsAt} from './strings.ts';
import {music,musicAt} from './music.ts';
import {wolf,wolfAt} from './wolf.ts';
import {banki,bankiAt,bankiSight} from './banki.ts';
import {lake,lakeAt} from './lake.ts';
import type {Ink} from '../th12/field.ts';
import {blizzard,fairyAt} from './blizzard.ts';

export function field(no:number,data:Uint16Array){
  function emitter(time:number){
    const f=time*30;
    if(no<=2)return fairyAt(no,f);
    if(no<=10)return lakeAt(no,f,data);
    if(no<=26)return bankiAt(no,f,data);
    if(no<=40)return wolfAt(no,f,data);
    if(no<=52)return musicAt(no,f,data);
    if(no<=64)return stringsAt(no,f,data);
    if(no<=84)return seijaAt(no,f,data);
    if(no<=108)return shinmyoumaruAt(no,f,data);
    if(no<=110)return duoAt(no,f,data);
    if(no<=120)return raikoAt(no,f,data);
    throw Error('No emitter '+no);
  }
  function visit(time:number,ink:Ink){
    const f=time*30;
    if(no<=2)return blizzard(no,f,ink);
    if(no<=10)return lake(no,f,ink,data);
    if(no<=26)return banki(no,f,ink,data);
    if(no<=40)return wolf(no,f,ink,data);
    if(no<=52)return music(no,f,ink,data);
    if(no<=64)return strings(no,f,ink,data);
    if(no<=84)return seija(no,f,ink,data);
    if(no<=108)return shinmyoumaru(no,f,ink,data);
    if(no<=110)return duo(no,f,ink,data);
    if(no<=120)return raiko(no,f,ink,data);
    throw Error('No pattern '+no);
  }
  function sight(time:number){
    if(no>=19&&no<=26)return bankiSight(no,time*30,data);
    return null;
  }
  return {no,emitter,visit,sight};
}
