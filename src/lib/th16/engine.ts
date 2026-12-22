import {blades} from './cleaver.ts';
import {grind} from './grind.ts';
import {shower} from './shower.ts';
import {butterfly} from './larva.ts';
import type {Ink} from '../th12/field.ts';

export type Field={
  no:number,
  emitter:(time:number)=>{x:number,y:number},
  visit:(time:number,ink:Ink)=>void,
  sight:(time:number)=>null
};
export function field(no:number,data:Uint16Array):Field{
  if(no<=8)return butterfly(no,data);
  if(no<=12)return shower(no,data);
  if(no<=16)return grind(no,data);
  if(no<=20)return blades(no,data);
  throw Error('未知编号 '+no);
}
