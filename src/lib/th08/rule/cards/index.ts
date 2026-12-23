import type {Card,Point} from '../../../th10/shots.ts';
import {firefly} from './firefly.ts';
import {history} from './history.ts';
import {shrine} from './shrine.ts';
import {magic} from './magic.ts';
import {lunar} from './lunar.ts';
import {medicine} from './medicine.ts';
import {princess} from './princess.ts';
import {returns} from './returns.ts';
import {phoenix} from './phoenix.ts';
import {barrier} from './barrier.ts';

/** Everything beyond bullets and boss is optional. Coordinates are the 192 × 224 field, f is in 30 Hz frames. */
export type Scene=Card&{
  cast?:(f:number)=>Point[],                                // further figures of the boss
  back?:(ctx:CanvasRenderingContext2D,f:number)=>void,      // light and scenery under the bullets
  front?:(ctx:CanvasRenderingContext2D,f:number)=>void,     // veils over the bullets
  sight?:(f:number)=>number,                                // night blindness: radius of clear sight round the player, 0 for none
};
/** d is the difficulty: 0 Easy to 3 Lunatic, 4 Extra, 5 Last Word. end is the last 30 Hz frame. */
export type Make=(no:number,d:number,end:number)=>Scene;
export type Table=[number[],Make][];
export const table:Table=[...firefly,...history,...shrine,...magic,...lunar,...medicine,...princess,...returns,...phoenix,...barrier];
