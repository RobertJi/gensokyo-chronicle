import { characters as th06Characters } from './th06/characters';
import { spellcards as th06Cards } from './th06/spellcards';
import * as th06Game from './th06/game';

// 新增一作：在 src/data/thXX/ 下照着 th06 写三份数据，然后在这里登记。
export const content = {
  th06: {
    characters: th06Characters,
    spellcards: th06Cards,
    overview: th06Game.overview,
    stages: th06Game.stages,
    otherTracks: th06Game.otherTracks,
    cast: th06Game.cast,
  },
} as const;

export type GameId = keyof typeof content;
export const hasContent = (id: string): id is GameId => id in content;
