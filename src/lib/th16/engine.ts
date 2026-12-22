import {anarchy} from './anarchy.ts';
import {sarugaku} from './sarugaku.ts';
import {performer} from './performer.ts';
import {dipper} from './dipper.ts';
import {inward} from './inward.ts';
import {theatre} from './theatre.ts';
import {flares} from './flares.ts';
import {cocoon} from './cocoon.ts';
import {rear} from './rear.ts';
import {reverse} from './reverse.ts';
import {typhoon} from './typhoon.ts';
import {cheers} from './cheers.ts';
import {aurora} from './aurora.ts';
import {maple} from './maple.ts';
import {crystals} from './crystals.ts';
import {breeze} from './breeze.ts';
import {april} from './april.ts';
import {winter} from './winter.ts';
import {autumn} from './autumn.ts';
import {summer} from './summer.ts';
import {halo} from './halo.ts';
import {concert} from './concert.ts';
import {behind} from './behind.ts';
import {tanabata} from './tanabata.ts';
import {fans} from './fans.ts';
import {salvation} from './salvation.ts';
import {golem} from './golem.ts';
import {bodhi} from './bodhi.ts';
import {breath} from './breath.ts';
import {pinwheel} from './pinwheel.ts';
import {walk} from './walk.ts';
import {spring} from './spring.ts';
import {blades} from './cleaver.ts';
import {grind} from './grind.ts';
import {shower} from './shower.ts';
import {butterfly} from './larva.ts';
import type {Ink} from '../th12/field.ts';

export type Field={
  no:number,
  second?:(time:number)=>{x:number,y:number,alpha:number,owner?:string},
  emitter:(time:number)=>{x:number,y:number},
  visit:(time:number,ink:Ink)=>void,
  sight:(time:number)=>{x:number,y:number}|null
};
export function field(no:number,data:Uint16Array):Field{
  if(no<=8)return butterfly(no,data);
  if(no<=12)return shower(no,data);
  if(no<=16)return grind(no,data);
  if(no<=20)return blades(no,data);
  if(no<=22)return spring(no,data);
  if(no<=26)return walk(no,data);
  if(no<=30)return pinwheel(no,data);
  if(no<=34)return breath(no,data);
  if(no<=38)return bodhi(no,data);
  if(no<=42)return golem(no,data);
  if(no<=46)return salvation(no,data);
  if(no<=54)return fans(no,data);
  if(no<=58)return tanabata(no,data);
  if(no<=66)return behind(no,data);
  if(no<=70)return concert(no,data);
  if(no<=74)return halo(no,data);
  if(no<=78)return summer(no,data);
  if(no<=82)return autumn(no,data);
  if(no<=86)return winter(no,data);
  if(no<=90)return april(no,data);
  if(no<=94)return breeze(no,data);
  if(no<=98)return crystals(no,data);
  if(no<=102)return maple(no,data);
  if(no<=106)return aurora(no,data);
  if(no<=108)return cheers(no,data);
  if(no<=109)return typhoon(no,data);
  if(no<=110)return reverse(no,data);
  if(no<=111)return rear(no,data);
  if(no<=112)return cocoon(no,data);
  if(no<=113)return flares(no,data);
  if(no<=114)return theatre(no,data);
  if(no<=115)return inward(no,data);
  if(no<=116)return dipper(no,data);
  if(no<=117)return performer(no,data);
  if(no<=118)return sarugaku(no,data);
  if(no<=119)return anarchy(no,data);
  throw Error('未知编号 '+no);
}
