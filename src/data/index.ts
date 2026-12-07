import { characters as th06Characters } from './th06/characters';
import { spellcards as th06Cards } from './th06/spellcards';
import * as th06Game from './th06/game';
import { characters as th07Characters } from './th07/characters';
import { spellcards as th07Cards } from './th07/spellcards';
import * as th07Game from './th07/game';
import { characters as th08Characters } from './th08/characters';
import { spellcards as th08Cards } from './th08/spellcards';
import * as th08Game from './th08/game';

// 新增一作：在 src/data/thXX/ 下照着 th06 写三份数据，然后在这里登记，
// 再把 games.ts 里这一作的 ready 改成 true。
const pack = (characters: typeof th06Characters, spellcards: typeof th06Cards, game: typeof th07Game) => ({
  characters,
  spellcards,
  overview: game.overview,
  stages: game.stages,
  otherTracks: game.otherTracks,
  cast: game.cast,
});

export const content = {
  th06: pack(th06Characters, th06Cards, th06Game as unknown as typeof th07Game),
  th07: pack(th07Characters, th07Cards, th07Game),
  th08: pack(th08Characters, th08Cards, th08Game as unknown as typeof th07Game),
};

export type GameId = keyof typeof content;
export const hasContent = (id: string): id is GameId => id in content;
