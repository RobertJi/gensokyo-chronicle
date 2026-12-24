import {studio} from '../th18/scene.ts';
import {versusFigure} from './figures.ts';
import {book} from './cards/index.ts';
import index from './index.json';
import cards from '../../data/cards/th19.json';

export const versusStudy=studio({game:'th19',book,cards,index:index as any,endurance:[],basis:no=>[9,11].includes(no)?'guess':[5,28,29,35,36].includes(no)?'remake':undefined,figure:versusFigure,
  ground:no=>[24,25,26,32].includes(no)?['#3a0a06d6','#ff8a4a']:no>=34?['#160620d9','#d07bff']:no>=18&&no<=20?['#071233d9','#8aa6ff']:
    no>=21&&no<=23||no>=27&&no<=29?['#0a0a30d9','#a48aff']:['#1c0720d9','#e07bd0']});
