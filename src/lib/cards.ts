import type { CardNote, Difficulty, ExtraCard, OwnerRange, RawCard, SpellCard } from '../data/types';

const LEVEL: Record<string, Difficulty> = {
  Easy: 'E', Normal: 'N', Hard: 'H', Lunatic: 'L', Extra: 'EX', Phantasm: 'PH', LastWord: 'LW', OverDrive: 'OD',
};
const ORDER: Difficulty[] = ['E', 'N', 'H', 'L', 'EX', 'PH', 'LW', 'OD'];

/** 去掉符名末尾的难度或副题后缀：「鳳凰卵 -Easy-」→「鳳凰卵」 */
export const baseName = (ja: string) => ja.replace(/[ 　]+-[^-「」]+-(?=」)/, '');

/**
 * 把游戏内的编号表整理成站内的符卡条目。
 * 相邻、同名（只差难度后缀或副题）的编号并成一条，例如 No. 3–6。
 * 每一条都必须在 notes 里有解说，缺了直接报错，免得漏写。
 */
export function buildCards(
  raw: RawCard[],
  ranges: OwnerRange[],
  notes: Record<string, CardNote>,
  extras: ExtraCard[] = [],
): SpellCard[] {
  const groups: { rows: RawCard[]; key: string }[] = [];
  for (const row of raw) {
    const key = baseName(row.ja);
    const last = groups[groups.length - 1];
    if (last && last.key === key && last.rows[0].stage === row.stage) last.rows.push(row);
    else groups.push({ rows: [row], key });
  }

  const missing: string[] = [];
  const used = new Set<string>();
  const built: SpellCard[] = groups.map(({ rows, key }) => {
    const first = rows[0].no;
    const last = rows[rows.length - 1].no;
    const range = ranges.find((r) => first >= r.from && last <= r.to);
    if (!range) throw new Error(`符卡 No.${first} 没有登记使用者`);
    const same = rows.every((r) => r.ja === rows[0].ja);
    const ja = same ? rows[0].ja : key;
    const note = notes[ja] ?? notes[key];
    if (!note) missing.push(ja);
    used.add(notes[ja] ? ja : key);
    const diffs = ORDER.filter((d) => rows.some((r) => r.lv.some((l) => LEVEL[l] === d)));
    return {
      ...(note ?? { zh: ja, meaning: '', motif: 'ring' }),
      id: String(first),
      label: first === last ? `No. ${first}` : `No. ${first}–${last}`,
      owner: range.owner,
      ja,
      stage: range.stage,
      group: range.group ?? range.stage.replace(/道中$/, '').trim(),
      diffs,
    };
  });
  if (missing.length) throw new Error(`这些符卡还没有解说：\n${missing.join('\n')}`);
  const unused = Object.keys(notes).filter((k) => !used.has(k));
  if (unused.length) throw new Error(`这些解说对不上任何符卡（符名写错了？）：\n${unused.join('\n')}`);

  const extra = (e: ExtraCard): SpellCard => {
    const { no, place, diffs, label, ...rest } = e;
    return {
      ...rest,
      id: no,
      label: label ?? (no.startsWith('P') ? '自机' : no.startsWith('EX') ? `新典 ${no}` : no),
      diffs: diffs ?? [],
    };
  };
  return [
    ...extras.filter((e) => e.place === 'before').map(extra),
    ...built,
    ...extras.filter((e) => e.place === 'after').map(extra),
  ];
}
