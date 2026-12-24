import type {Book} from '../../th18/engine.ts';
import * as shrine from './shrine.ts';
import * as wind from './wind.ts';
import * as familiar from './familiar.ts';
import * as strays from './strays.ts';
import * as beasts from './beasts.ts';
import * as gluttony from './gluttony.ts';
import * as oni from './oni.ts';
import * as newcomers from './newcomers.ts';
import * as emptiness from './emptiness.ts';

const parts=[shrine,wind,familiar,strays,beasts,gluttony,oni,newcomers,emptiness];
export const book:Book={table:parts.flatMap(p=>p.table),sprites:Object.assign({},...parts.map(p=>p.sprites)),edge:22};
