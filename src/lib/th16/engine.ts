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
  throw Error('未知编号 '+no);
}
