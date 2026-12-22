import type { SpellCard } from '../data/types';

// TH06 lists several low-rank spells first, followed by their high-rank
// counterparts. Patchouli's equipment-dependent variants share elements
// and can overlap in difficulty, so rank order alone cannot identify them.
const scarletRows = [
  [4, 5], [8, 9], [12, 13],
  [15, 20, 23], [16, 24], [17, 21, 25], [18, 22, 26], [19, 27],
  [33, 34], [35, 38], [36, 39], [37, 40],
  [42, 47], [43, 48], [44, 49], [45, 50], [46, 51],
];

function sameEncounter(a: SpellCard, b: SpellCard) {
  return a.owner === b.owner && a.stage === b.stage && a.group === b.group;
}

/** Keep each existing card (including its merged ranks, id and replay) intact. */
export function spellRows(gameId: string, cards: SpellCard[]): SpellCard[][] {
  if (gameId === 'th06') {
    const byId = new Map(cards.map(card => [Number(card.id), card]));
    const rows = new Map<SpellCard, SpellCard[]>();
    for (const ids of scarletRows) {
      const row = ids.map(id => byId.get(id)).filter((card): card is SpellCard => !!card);
      if (row.length < 2 || !row.every(card => sameEncounter(row[0], card))) continue;
      row.forEach((card, i) => rows.set(card, i === 0 ? row : []));
    }
    return cards.map(card => rows.get(card) ?? [card]).filter(row => row.length);
  }

  // From TH07 on, a new attack restarts the E/N/H/L sequence. Some start
  // at Normal or Hard. Extra, Last Word, player cards etc. stand alone.
  const ranks = ['E', 'N', 'H', 'L'];
  const rows: SpellCard[][] = [];
  for (const card of cards) {
    const row = rows.at(-1);
    const prev = row?.at(-1);
    const start = ranks.indexOf(card.diffs[0]);
    if (row && prev && start > 0 && sameEncounter(prev, card)
        && Number(prev.id) + prev.diffs.length === Number(card.id)
        && prev.diffs.at(-1) === ranks[start - 1]) {
      row.push(card);
    } else {
      rows.push([card]);
    }
  }
  return rows;
}
