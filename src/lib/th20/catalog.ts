import {names,type Rank} from '../th06/chart.ts';
/** Ranks of the 51 entries in the order of the archive, X is Extra. The game counts every rank of every card, from 1 to 113. */
const ranks=[
  'EN','HL','EN','HL','ENHL','EN','HL','EN','HL','EN','HL','EN','HL',
  'EN','HL','ENHL','ENHL','EN','HL','EN','HL','ENHL','ENHL','ENHL','EN','H',
  'L','ENHL','ENHL','ENHL','EN','HL','ENHL','ENHL','ENHL','ENHL','EN','HL','X',
  'X','X','X','X','X','X','X','X','X','X','X','X',
];
export function number(id:string,rank:Rank){
  const n=Number(id.slice(5))-1,at=ranks[n]?.indexOf('ENHLX'[names.indexOf(rank)])??-1;
  if(at<0)throw Error('未知难度 '+id+' '+rank);
  return 1+ranks.slice(0,n).join('').length+at;
}
/** Page of the strategy wiki */
export const stage=(id:string)=>{
  const n=Number(id.slice(5));
  return n<6?1:n<12?2:n<18?3:n<24?4:n<30?5:n<39?6:'EX';
};
