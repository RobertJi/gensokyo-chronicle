import type {Card,Point} from '../../../th10/shots.ts';
import {kyouko} from './kyouko.ts';
import {yoshika} from './yoshika.ts';
import {seiga} from './seiga.ts';
import {tao} from './tao.ts';
import {prince} from './prince.ts';
import {spirits} from './spirits.ts';
import {tanuki} from './tanuki.ts';

/** who names another figure than the boss, alpha and size default to 1 */
export type Figure=Point&{who?:string,alpha?:number,size?:number};
/** Everything beyond bullets and boss is optional. Coordinates are the 192 × 224 field, f is in 30 Hz frames. */
export type Scene=Card&{
  cast?:(f:number)=>Figure[],                               // partners, puppets and mirror images
  back?:(ctx:CanvasRenderingContext2D,f:number)=>void,      // light and scenery under the bullets
  front?:(ctx:CanvasRenderingContext2D,f:number)=>void,     // light over the bullets
};
/** d is the difficulty: 0 Easy to 3 Lunatic, 4 Extra, 5 OverDrive. end is the last 30 Hz frame. */
export type Make=(no:number,d:number,end:number)=>Scene;
export type Table=[number[],Make][];
export const table:Table=[...kyouko,...yoshika,...seiga,...tao,...prince,...spirits,...tanuki];
