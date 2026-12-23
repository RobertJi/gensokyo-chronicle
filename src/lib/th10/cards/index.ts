import {harvest,leaves,sky} from './autumn.ts';
import {faith,hunt,pillars,porridge,rain,spring} from './kanako.ts';
import {biorhythm,flow,wheel} from './misfortune.ts';
import {arms,camouflage,falls,flood,plates} from './river.ts';
import {gueststar,parting,pentagram,rite,wind} from './sanae.ts';
import {cedar,crossing,fountain} from './shrine.ts';
import {banquet,curse,frog,hoops,jade,limbs,serpent,sevens,storm,war} from './suwako.ts';
import {crossroads,foliage,gale,procession} from './tengu.ts';
import {amulet} from '../amulet.ts';
import type {Card} from '../shots.ts';

// 「壊されたお守り」: centre and phase of each wave, repeated with a new phase
const charm=(no:number,end:number):Card=>{
  const waves=[
    [[96,64,.476],[118,50,.21],[84,44,.93]],[[96,64,.44],[80,46,.13],[112,54,.62]],
    [[96,64,.528684],[120.2,62.4,.03905],[115.4,38.2,.509885]],[[96,64,.045183],[85.5,41.6,.443798]],
  ][no-15];
  const {visit,emitter}=amulet(no,waves,end/30);
  return {visit:(f,ink)=>visit(f/30,ink),boss:f=>emitter(f/30)};
};
type Make=(no:number,end:number)=>Card;
const table:[number,number,Make][]=[
  [1,2,leaves],[3,6,sky],[7,10,harvest],
  [11,14,biorhythm],[15,18,charm],[19,22,wheel],[23,26,flow],
  [27,30,camouflage],[31,34,flood],[35,38,falls],[39,41,arms],[42,42,plates],
  [43,46,crossroads],[47,50,foliage],[51,53,gale],[54,57,procession],[58,61,pentagram],[62,65,gueststar],
  [66,69,parting],[70,73,rite],[74,77,wind],
  [78,81,pillars],[82,85,porridge],[86,87,hunt],[88,89,spring],
  [90,93,rain],[94,97,faith],[98,98,fountain],[99,99,cedar],[100,100,crossing],
  [101,101,banquet],[102,102,limbs],[103,103,hoops],[104,104,jade],[105,105,serpent],
  [106,106,sevens],[107,107,storm],[108,108,frog],[109,109,war],[110,110,curse],
];
/** end is the last 30 Hz frame of the demonstration */
export function perform(no:number,end:number){
  const make=table.find(([a,b])=>no>=a&&no<=b);
  if(!make)throw Error('没有这张符卡的弹幕 '+no);
  return make[2](no,end);
}
