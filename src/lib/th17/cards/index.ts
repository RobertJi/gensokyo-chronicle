import type {Card} from '../../th10/shots.ts';
import {stones} from './stones.ts';
import {trials} from './trials.ts';
import {dragon} from './dragon.ts';
import {haniwa} from './haniwa.ts';
import {shapes} from './shapes.ts';
import {idols} from './idols.ts';
import {blood} from './blood.ts';
import {pegasus} from './pegasus.ts';

export type Make=(no:number,end:number)=>Card;
export type Table=[number,number,Make][];
const table:Table=[...stones,...trials,...dragon,...haniwa,...shapes,...idols,...blood,...pegasus];
/** end is the last 30 Hz frame of the demonstration */
export function perform(no:number,end:number){
  const make=table.find(([a,b])=>no>=a&&no<=b);
  if(!make)throw Error('没有这张符卡的弹幕 '+no);
  return make[2](no,end);
}
