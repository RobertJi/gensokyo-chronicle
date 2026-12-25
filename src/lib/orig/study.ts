import {studio} from '../th18/scene.ts';
import {ichikaFigure} from './figures.ts';
import {book} from './cards/index.ts';
import {ceasefire} from './cards/street.ts';
import index from './index.json';
import cards from '../../data/cards/orig.json';

// The site's own character. No footage stands behind these cards, the rules in cards/ are all there is.
export const originalStudy=studio({game:'orig',book,cards,index:index as any,endurance:[21,22,23,24],basis:()=>'original',
  hold:no=>no>=13&&no<=16?ceasefire:undefined,figure:ichikaFigure,
  ground:no=>no<=8?['#2a1106d6','#ffb45a']:no<=16?['#1c0720d9','#e07bd0']:no<=24?['#0b0d2cd9','#8aa6ff']:no<=28?['#24180ad6','#ffd56a']:['#06141fd9','#7fd0ff']});
