import {families as common,brush} from '../../th08/rule/art.ts';
import {beam} from '../../th08/rule/field.ts';
import type {Families} from '../../th08/rule/family.ts';
import {kyouko} from './sprites/kyouko.ts';
import {yoshika} from './sprites/yoshika.ts';
import {seiga} from './sprites/seiga.ts';
import {tao} from './sprites/tao.ts';
import {prince} from './sprites/prince.ts';
import {spirits} from './sprites/spirits.ts';
import {tanuki} from './sprites/tanuki.ts';
// id = family × 10 + colour. Families 0 to 23 are the common ones listed in th08/rule/art.ts,
// 30 to 99 belong to the files in sprites/.
export const families:Families={...Object.fromEntries(Object.entries(common).filter(([k])=>Number(k)<24)),
  ...kyouko,...yoshika,...seiga,...tao,...prince,...spirits,...tanuki};
export const painter=brush(families);
/** Lights and after-images that cannot hit the player */
export const glow=(id:number)=>!beam(id)&&families[Math.floor(id/10)]?.hit===0;
