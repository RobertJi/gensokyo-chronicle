import table from './index.json' with { type: 'json' };
import type { Rank } from '../th06/chart.ts';

const byRank: Record<string, (number|string)[]> = table;
export function record(id: string, rank: string) {
  return byRank[id.slice(5)+'-'+rank] as [number, number, string];
}

export const returns = [
  ['初月','三日月','上弦','待宵'], ['子时初刻','子时二刻','子时三刻','子时四刻'],
  ['丑时初刻','丑时二刻','丑时三刻','丑时四刻'], ['寅时初刻','寅时二刻','寅时三刻','寅时四刻'],
  ['朝雾','黎明','启明星','世明'],
];

export function nightLabel(id: string, rank:Rank) {
  const [no,part]=record(id,rank);
  if(part>=46 && part<=50)return returns[part-46][no-172-(part-46)*4];
  return 'No. '+no;
}

export function nightSource(no:number, rank:Rank) {
  const stage=no<14?'1':no<33?'2':no<55?'3':no<78?'4A':no<101?'4B':no<120?'5':no<148?'6A':no<192?'6B':no<206?'EX':'LW';
  let position='';
  if(no<=191) {
    const three=[11,30,37,52,75,98,117].some(first=>no>=first && no<first+3);
    position=no<3?(no===1?'上':'下'):three && rank==='Normal'?'上':
      ({Easy:'左上',Normal:'右上',Hard:'左下',Lunatic:'右下'} as Record<string,string>)[rank];
  }
  return {stage,position};
}
