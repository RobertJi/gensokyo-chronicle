import type {Rank} from '../th06/chart.ts';
import {record} from './catalog.ts';
import {playerStudy} from './player.ts';
import {ruleStudy} from './rule/study.ts';

export async function nightStudy(id:string,rank:Rank,owner:string,poster=false){
  if(rank==='Bomb')return playerStudy(id,owner,poster);
  return ruleStudy(id,record(id,rank)[0],rank,owner,poster);
}
