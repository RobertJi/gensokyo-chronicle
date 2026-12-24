import {studio} from './scene.ts';
import {marketFigure} from './figures.ts';
import {book} from './cards/index.ts';
import index from './index.json';
import cards from '../../data/cards/th18.json';

export const marketStudy=studio({game:'th18',book,cards,index:index as any,endurance:[73,74,75,76,96],figure:marketFigure,
  ground:no=>no<=8?['#2a1606d6','#ffb45a']:no<=20?['#06200fd9','#7fdc8a']:no<=32?['#240a26d6','#ff8ab8']:no<=44?['#0b0d2cd9','#8aa6ff']:
    no<=60?['#07162fd9','#7fd0ff']:no<=84?['#170a2cd9','#c79bff']:no<=87?['#24180ad6','#ffd56a']:['#081f1cd9','#6fe6c2']});
