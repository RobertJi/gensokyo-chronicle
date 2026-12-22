// node scripts/check-orleans.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orleans } from '../src/data/imagined.ts';
import { makeChart } from '../src/lib/th06/chart.ts';
import { orleansScene, splitDelay } from '../src/lib/imagined/orleans.ts';

function sample(scene, t) {
  const points = [];
  scene.visit(t, (kind, color, r, x, y, angle, speed, length, scale, age) => {
    if (x >= 0 && x < 432 && y >= 0 && y < 504) {
      points.push({ x, y, angle, speed, color, age });
    }
  });
  return points;
}

const routes = JSON.parse(readFileSync(new URL('../src/lib/imagined/routes.json', import.meta.url), 'utf8'));
const path = routes[orleans.preview + '-' + orleans.rank];
const original = makeChart(orleans.preview, orleans.baseRank, path);
const imagined = orleansScene(path);
assert.equal(orleans.rank, 'Moonfall');
assert.equal(imagined.rank, 'Lunatic', '想象版沿用原符卡的 Lunatic 弹道参数');
const period = imagined.clip.period;
const first = 3.15;
assert.equal(imagined.duration, 30);
assert.equal(imagined.clear, 27.5);
assert.deepEqual(path[0], [0, 216, 432]);
assert.equal(path.at(-1)[0], imagined.clear);
for (let i = 1; i < path.length; i++) {
  const [t, x, y] = path[i], [s, a, b] = path[i - 1];
  assert.ok(t > s && Math.hypot(x-a, y-b) <= (t-s) * 227, '纸鹤移速异常 @ ' + t);
}
assert.equal(period, 12.8);
assert.equal(splitDelay, .9);
for (const t of [0, .9, 1.8, 2.75, first - .001]) {
  assert.deepEqual(sample(imagined, t), sample(original, t));
}

// 上一波的黄弹可能还在场内，只检查每次分裂时新生成的两路。
for (let i = 0; i < 6; i++) {
  const t = first + i * period / 3 + 1e-9;
  const parents = sample(original, t).filter(b => b.color === 'green' && Math.abs(b.age - splitDelay) < 1e-7);
  const frame = sample(imagined, t);
  assert.ok(frame.every(b => b.color !== 'green'));
  const children = frame.filter(b => b.age < 1e-7);
  if (!i) assert.equal(parents.length, 893);
  assert.ok(parents.length > 0);
  assert.equal(children.length, 2 * parents.length);
  for (const [j, parent] of parents.entries()) {
    for (const k of [0, 1]) {
      const child = children[2 * j + k];
      assert.equal(child.color, 'gold');
      assert.equal(child.speed, parent.speed);
      assert.ok(Math.hypot(child.x - parent.x, child.y - parent.y) < 1e-6);
      const expected = parent.angle + Math.PI + (2 * k - 1) * Math.PI / 3;
      assert.ok(Math.abs(child.angle - expected) < 1e-9);
    }
  }
}
console.log('Orleans: 30s replay, six splits, two yellow scales per green scale OK');
