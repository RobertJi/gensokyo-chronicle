// 用法：node scripts/card-keys.mjs th07 —— 列出这一作需要写解说的符名（已合并难度后缀）
import fs from 'node:fs';
const id = process.argv[2];
const raw = JSON.parse(fs.readFileSync(new URL(`../src/data/cards/${id}.json`, import.meta.url)));
const base = (ja) => ja.replace(/[ 　]+-[^-「」]+-(?=」)/, '');
const groups = [];
for (const r of raw) {
  const key = base(r.ja);
  const last = groups.at(-1);
  if (last && last.key === key && last.rows[0].stage === r.stage) last.rows.push(r);
  else groups.push({ key, rows: [r] });
}
for (const g of groups) {
  const same = g.rows.every((r) => r.ja === g.rows[0].ja);
  const a = g.rows[0].no, b = g.rows.at(-1).no;
  console.log(`${a === b ? a : a + '-' + b}\t${same ? g.rows[0].ja : g.key}`);
}
