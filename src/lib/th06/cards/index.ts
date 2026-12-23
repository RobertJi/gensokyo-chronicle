import type {Card,Point} from '../../th10/shots.ts';
import {names,type Rank} from '../chart.ts';
import {night} from './night.ts';
import {rainbow} from './rainbow.ts';
import {elements} from './elements.ts';
import {alloys} from './alloys.ts';
import {knives} from './knives.ts';
import {scarlet} from './scarlet.ts';
import {basement} from './basement.ts';

/** cast adds further figures of the boss, stop is the darkness of halted time from 0 to 1 */
export type Scene=Card&{cast?:(f:number)=>Point[],stop?:(f:number)=>number};
/** d is the difficulty: 0 Easy to 3 Lunatic, 4 Extra. end is the last 30 Hz frame. */
export type Make=(no:number,d:number,end:number)=>Scene;
export type Table=[number[],Make][];
const table:Table=[...night,...rainbow,...elements,...alloys,...knives,...scarlet,...basement];
export function perform(no:number,rank:Rank,end:number){
  const make=table.find(([list])=>list.includes(no));
  if(!make)throw Error('没有这张符卡的弹幕 '+no);
  return make[1](no,names.indexOf(rank),end);
}
