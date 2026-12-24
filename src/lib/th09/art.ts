import {families as common,brush} from '../th08/rule/art.ts';
import {beam} from '../th08/rule/field.ts';
import type {Families} from '../th08/rule/family.ts';
import {shrine} from './sprites/shrine.ts';
import {blade} from './sprites/blade.ts';
import {lunar} from './sprites/lunar.ts';
import {ice} from './sprites/ice.ts';
import {band} from './sprites/band.ts';
import {field} from './sprites/field.ts';
import {river} from './sprites/river.ts';
// id = family × 10 + colour. Families 0 to 23 are the common ones listed in th08/rule/art.ts,
// 30 to 99 belong to the files in sprites/.
export const families:Families={...Object.fromEntries(Object.entries(common).filter(([k])=>Number(k)<24)),
  ...shrine,...blade,...lunar,...ice,...band,...field,...river};
export const painter=brush(families);
/** Lights and after-images that cannot hit the player */
export const glow=(id:number)=>!beam(id)&&families[Math.floor(id/10)]?.hit===0;
