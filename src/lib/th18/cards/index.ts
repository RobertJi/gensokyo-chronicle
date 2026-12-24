import type {Book} from '../engine.ts';
import * as mike from './mike.ts';
import * as takane from './takane.ts';
import * as sannyo from './sannyo.ts';
import * as misumaru from './misumaru.ts';
import * as megumu from './megumu.ts';
import * as chimata from './chimata.ts';
import * as market from './market.ts';
import * as tsukasa from './tsukasa.ts';
import * as momoyo from './momoyo.ts';
import * as mine from './mine.ts';

const parts=[mike,takane,sannyo,misumaru,megumu,chimata,market,tsukasa,momoyo,mine];
export const book:Book={table:parts.flatMap(p=>p.table),sprites:Object.assign({},...parts.map(p=>p.sprites)),edge:0};
