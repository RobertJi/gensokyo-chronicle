// node scripts/check-orleans.mjs
import assert from 'node:assert/strict';
import { makeChart } from '../src/lib/th06/chart.ts';
import { fps, openingFrame, orleansScene, period, splitDelay } from '../src/lib/imagined/orleans.ts';

function sample(scene, t) {
  const points = [];
  scene.visit(t, (kind, color, r, x, y, angle, speed, length, scale, age) => {
    if (x >= 0 && x < 432 && y >= 0 && y < 504) {
      points.push({ x, y, angle, speed, color, age });
    }
  });
  return points;
}

const reference = makeChart('th07-32', 'Lunatic', []);
const original = orleansScene('original', false);
const imagined = orleansScene('imagined', false);
const single = orleansScene('imagined', true);
const first = 3.15;
assert.equal(period, 12.8);
assert.equal(splitDelay, .9);
for (const t of [0, .9, 1.8, 2.75, first - .001, first, 5.5, 8, 12.79]) {
  const chart = sample(reference, t);
  assert.deepEqual(sample(original, t), chart);
  if (t < first) assert.deepEqual(sample(imagined, t), chart);
}

for (const [t, color, count] of [[1, 'silver', 1], [1.8, 'red', 5], [2.75, 'green', 25], [openingFrame / fps, 'gold', 50]]) {
  const group = sample(single, t);
  assert.equal(group.length, count);
  assert.ok(group.every(b => b.color === color));
}
assert.equal(sample(orleansScene('original', true), openingFrame / fps).length, 25);

// 后两波开花时，上一波的黄弹可能还在场内，只核对这个时刻新生成的两路。
for (let i = 0; i < 3; i++) {
  const t = first + i * period / 3 + 1e-9;
  const parents = sample(original, t).filter(b => b.color === 'green' && Math.abs(b.age - splitDelay) < 1e-7);
  const children = sample(imagined, t).filter(b => b.age < 1e-7);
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
console.log('Orleans: three waves, two yellow scales per green scale OK');
