import {families as common,brush} from '../th08/rule/art.ts';
import {beam} from '../th08/rule/field.ts';
import type {Families} from '../th08/rule/family.ts';
import {dust} from './sprites/dust.ts';
import {spirit} from './sprites/spirit.ts';
import {maze} from './sprites/maze.ts';
import {deer} from './sprites/deer.ts';
import {tide} from './sprites/tide.ts';
import {winter} from './sprites/winter.ts';
import {stone} from './sprites/stone.ts';
import {data} from './sprites/data.ts';
import {truth} from './sprites/truth.ts';
import {river} from './sprites/river.ts';
// id = family × 10 + colour. Families 0 to 23 are the common ones listed in th08/rule/art.ts,
// 30 to 99 belong to the files in sprites/.
export const families:Families={...Object.fromEntries(Object.entries(common).filter(([k])=>Number(k)<24)),
  ...dust,...spirit,...maze,...deer,...tide,...winter,...stone,...data,...truth,...river};
export const painter=brush(families);
/** Lights and after-images that cannot hit the player */
export const glow=(id:number)=>!beam(id)&&families[Math.floor(id/10)]?.hit===0;
