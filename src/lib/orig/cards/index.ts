import type {Book} from '../../th18/engine.ts';
import * as street from './street.ts';
import * as burden from './burden.ts';
import * as tattoo from './tattoo.ts';

// 龙胆一华, the site's own character. Numbers follow the order of her fight, one for
// every rank of a card as in the games: 1 to 4 are the first card from Easy to
// Lunatic, 5 to 12 the other eight, which have their Lunatic only so far.
const parts=[street,burden,tattoo];
export const book:Book={table:parts.flatMap(p=>p.table),sprites:Object.assign({},...parts.map(p=>p.sprites)),edge:0};
