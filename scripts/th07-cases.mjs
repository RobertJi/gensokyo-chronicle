import { readFileSync } from 'node:fs';

// 与图鉴相同，同名的各档共用最小编号，实机样点和路线仍按原始难度分开。
export function pcbCases() {
  const rows = JSON.parse(readFileSync('src/data/cards/th07.json', 'utf8'));
  const groups = new Map();
  return rows.filter(row => ['One', 'Two', 'Three', 'Four', 'Five', 'Six'].includes(row.stage)).map(({ no, ja, lv }) => {
    const name = ja.replace(/ -[^-「」]+-」$/, '」');
    if (!groups.has(name)) groups.set(name, 'th07-' + no);
    return { no: groups.get(name), lv };
  });
}
