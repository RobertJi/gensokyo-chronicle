import type {Card} from '../../th10/shots.ts';
import {shrine} from './shrine.ts';
import {blade} from './blade.ts';
import {lunar} from './lunar.ts';
import {ice} from './ice.ts';
import {band} from './band.ts';
import {field} from './field.ts';
import {river} from './river.ts';

/** One attack arriving. f: the frame its name slides in. at: the same moment in seconds of the footage. */
export type Call={f:number,at:number,level:string,petals?:number[][]};
/**
 * Coordinates are the usual 192 × 224 with the narrow field of this game in the middle: x runs from 24 to 168,
 * so x = 24 + pixel/2 and y = pixel/2 of the original 288 × 448. f is in 30 Hz frames.
 */
export type Scene=Card&{
  calls:Call[],                                             // petals: [x, y] of the flower marks that open the attack
  cast?:(f:number)=>{x:number,y:number}[],
  back?:(ctx:CanvasRenderingContext2D,f:number)=>void,      // light and scenery under the bullets
  front?:(ctx:CanvasRenderingContext2D,f:number)=>void,     // light over the bullets
};
/** kind: 2 and 3 are the charge attacks Lv2 and Lv3, 4 is the boss attack. end is the last 30 Hz frame. */
export type Make=(no:number,kind:number,end:number)=>Scene;
export type Table=[number[],Make][];
export const table:Table=[...shrine,...blade,...lunar,...ice,...band,...field,...river];
