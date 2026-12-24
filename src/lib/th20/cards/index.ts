import type {Card,Point} from '../../th10/shots.ts';
import {dust} from './dust.ts';
import {spirit} from './spirit.ts';
import {maze} from './maze.ts';
import {deer} from './deer.ts';
import {tide} from './tide.ts';
import {winter} from './winter.ts';
import {stone} from './stone.ts';
import {data} from './data.ts';
import {truth} from './truth.ts';
import {river} from './river.ts';

/** who names another figure than the boss, alpha and size default to 1 */
export type Figure=Point&{who?:string,alpha?:number,size?:number};
/** Everything beyond bullets and boss is optional. Coordinates are the 192 × 224 field, f is in 30 Hz frames. */
export type Scene=Card&{
  cast?:(f:number)=>Figure[],                               // partners, puppets and mirror images
  back?:(ctx:CanvasRenderingContext2D,f:number)=>void,      // light and scenery under the bullets
  front?:(ctx:CanvasRenderingContext2D,f:number)=>void,     // light over the bullets
};
/** d is the difficulty: 0 Easy to 3 Lunatic, 4 Extra. end is the last 30 Hz frame. */
export type Make=(no:number,d:number,end:number)=>Scene;
export type Table=[number[],Make][];
export const table:Table=[...dust,...spirit,...maze,...deer,...tide,...winter,...stone,...data,...truth,...river];
