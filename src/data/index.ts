import { characters as th01Characters } from './th01/characters';
import { spellcards as th01Cards } from './th01/spellcards';
import * as th01Game from './th01/game';
import { characters as th02Characters } from './th02/characters';
import { spellcards as th02Cards } from './th02/spellcards';
import * as th02Game from './th02/game';
import { characters as th03Characters } from './th03/characters';
import { spellcards as th03Cards } from './th03/spellcards';
import * as th03Game from './th03/game';
import { characters as th04Characters } from './th04/characters';
import { spellcards as th04Cards } from './th04/spellcards';
import * as th04Game from './th04/game';
import { characters as th05Characters } from './th05/characters';
import { spellcards as th05Cards } from './th05/spellcards';
import * as th05Game from './th05/game';
import { characters as th06Characters } from './th06/characters';
import { spellcards as th06Cards } from './th06/spellcards';
import * as th06Game from './th06/game';
import { characters as th07Characters } from './th07/characters';
import { spellcards as th07Cards } from './th07/spellcards';
import * as th07Game from './th07/game';
import { characters as th08Characters } from './th08/characters';
import { spellcards as th08Cards } from './th08/spellcards';
import * as th08Game from './th08/game';
import { characters as th09Characters } from './th09/characters';
import { spellcards as th09Cards } from './th09/spellcards';
import * as th09Game from './th09/game';
import { characters as th10Characters } from './th10/characters';
import { spellcards as th10Cards } from './th10/spellcards';
import * as th10Game from './th10/game';
import { characters as th11Characters } from './th11/characters';
import { spellcards as th11Cards } from './th11/spellcards';
import * as th11Game from './th11/game';
import { characters as th12Characters } from './th12/characters';
import { spellcards as th12Cards } from './th12/spellcards';
import * as th12Game from './th12/game';
import { characters as th13Characters } from './th13/characters';
import { spellcards as th13Cards } from './th13/spellcards';
import * as th13Game from './th13/game';
import { characters as th14Characters } from './th14/characters';
import { spellcards as th14Cards } from './th14/spellcards';
import * as th14Game from './th14/game';
import { characters as th15Characters } from './th15/characters';
import { spellcards as th15Cards } from './th15/spellcards';
import * as th15Game from './th15/game';
import { characters as th16Characters } from './th16/characters';
import { spellcards as th16Cards } from './th16/spellcards';
import * as th16Game from './th16/game';
import { characters as th17Characters } from './th17/characters';
import { spellcards as th17Cards } from './th17/spellcards';
import * as th17Game from './th17/game';
import { characters as th18Characters } from './th18/characters';
import { spellcards as th18Cards } from './th18/spellcards';
import * as th18Game from './th18/game';
import { characters as th19Characters } from './th19/characters';
import { spellcards as th19Cards } from './th19/spellcards';
import * as th19Game from './th19/game';
import { characters as th20Characters } from './th20/characters';
import { spellcards as th20Cards } from './th20/spellcards';
import * as th20Game from './th20/game';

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
  th01: pack(th01Characters, th01Cards, th01Game as unknown as typeof th07Game),
  th02: pack(th02Characters, th02Cards, th02Game as unknown as typeof th07Game),
  th03: pack(th03Characters, th03Cards, th03Game as unknown as typeof th07Game),
  th04: pack(th04Characters, th04Cards, th04Game as unknown as typeof th07Game),
  th05: pack(th05Characters, th05Cards, th05Game as unknown as typeof th07Game),
  th06: pack(th06Characters, th06Cards, th06Game as unknown as typeof th07Game),
  th07: pack(th07Characters, th07Cards, th07Game),
  th08: pack(th08Characters, th08Cards, th08Game as unknown as typeof th07Game),
  th09: pack(th09Characters, th09Cards, th09Game as unknown as typeof th07Game),
  th10: pack(th10Characters, th10Cards, th10Game as unknown as typeof th07Game),
  th11: pack(th11Characters, th11Cards, th11Game as unknown as typeof th07Game),
  th12: pack(th12Characters, th12Cards, th12Game as unknown as typeof th07Game),
  th13: pack(th13Characters, th13Cards, th13Game as unknown as typeof th07Game),
  th14: pack(th14Characters, th14Cards, th14Game as unknown as typeof th07Game),
  th15: pack(th15Characters, th15Cards, th15Game as unknown as typeof th07Game),
  th16: pack(th16Characters, th16Cards, th16Game as unknown as typeof th07Game),
  th17: pack(th17Characters, th17Cards, th17Game as unknown as typeof th07Game),
  th18: pack(th18Characters, th18Cards, th18Game as unknown as typeof th07Game),
  th19: pack(th19Characters, th19Cards, th19Game as unknown as typeof th07Game),
  th20: pack(th20Characters, th20Cards, th20Game as unknown as typeof th07Game),
};

export type GameId = keyof typeof content;
export const hasContent = (id: string): id is GameId => id in content;
