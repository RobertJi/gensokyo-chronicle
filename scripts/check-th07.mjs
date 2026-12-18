// node scripts/check-th07.mjs — 首轮时间戳、波次密度和难度差异。纸鹤另跑 check-th06.mjs --th07。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeChart } from '../src/lib/th06/chart.ts';
import { nextFrame, sourceURL } from '../src/lib/th06/reference.ts';
import { sources } from '../src/lib/th06/guide.ts';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const samples = read('scripts/th07-stage1.json');
const paths = read('src/lib/th07/routes.json');
const raw = read('src/data/cards/th07.json').filter(row => row.stage === 'One');
const keys = raw.map(({ no, lv }) => 'th07-' + (no < 3 ? 1 : no < 7 ? 3 : no < 9 ? 7 : no) + '-' + lv[0]);
assert.equal(new Set(keys).size, 10);
assert.deepEqual(Object.keys(samples), keys);
assert.deepEqual(Object.keys(paths), keys);

// 实机亮点包含少量背景及自机。比较变化趋势，不把像素计数当作真实弹数。
function correlation(a, b) {
  const mean = x => x.reduce((s, v) => s + v, 0) / x.length;
  const x = mean(a), y = mean(b);
  const covariance = mean(a.map((v, i) => (v - x) * (b[i] - y)));
  return covariance / Math.sqrt(mean(a.map(v => (v - x) ** 2)) * mean(b.map(v => (v - y) ** 2)));
}

function frame(c, t) {
  const row = [0, 0, 0, 0, 0];
  c.visit(t, (shape, color, r, x, y, a, speed, length) => {
    x /= 1.125;
    y /= 1.125;
    if (length || x < 5 || x >= 379 || y < 40 || y >= 406) return;
    row[y < 160 ? 0 : y < 240 ? 1 : y < 320 ? 2 : 3]++;
    if (color === 'cyan' && y >= 170) row[4] += r * r;
  });
  return row;
}

function verifyDensity(recorded, rendered, key) {
  const total = ([a, b, c, d]) => a + b + c + d;
  const lower = ([, b, c, d]) => b + c + d;
  const score = fn => correlation(recorded.map(fn), rendered.map(fn));
  const full = score(total), field = score(lower);
  assert.ok(full > .78 && field > .76, key + ' 首轮或延伸前的密度变化超出范围');
  if (key.startsWith('th07-3-')) {
    assert.ok(correlation(recorded.map(row => row[5]), rendered.map(row => row[4])) > .82, key + ' 青色翼弹时序');
  }
  return [full, field].map(x => x.toFixed(2)).join(' / ');
}

function distinctions(c) {
  const shots = (t, keep) => {
    const out = [];
    c.visit(t, (kind, hue, r, x, y, a, speed) => {
      if (keep(kind, hue, speed)) out.push([x, y]);
    });
    return out;
  };
  if (c.id === 'th07-1') {
    const n = shots(.13, (k, hue, speed) => hue === 'blue' && speed > 100).length;
    assert.equal(n, c.d === 2 ? 4 : 8);
  }
  if (c.id === 'th07-3') {
    assert.equal(shots(.88, (k, hue) => hue === 'cyan').length, [9, 11, 21, 31][c.d]);
  }
  if (c.id === 'th07-7') {
    const grains = (k, hue) => k === 'grain' && hue === 'silver';
    assert.equal(shots(2, grains).length, c.d ? 25 : 15);
    if (c.d) {
      const pair = t => shots(t, (kind, hue, speed) => grains(kind, hue) && Math.abs(speed) < 55);
      const [p, q] = pair(2.72);
      assert.ok(Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - 36 * 1.125) < .01);
      const [a, b] = pair(3.47).slice(-2);
      assert.ok(a && b);
      assert.deepEqual(a, b);
    }
  }
  if (c.id === 'th07-9') assert.ok(shots(2.2, k => k === 'beam').length >= 6);
  if (c.id === 'th07-10') {
    assert.equal(shots(.2, k => k === 'arrow').length, 5);
    assert.ok(shots(3.5, k => k === 'beam').length > 0);
  }
}

let count = 0, maxError = 0;
for (const key of keys) {
  const cut = key.lastIndexOf('-');
  const c = makeChart(key.slice(0, cut), key.slice(cut + 1), paths[key]);
  const clip = c.clip;
  assert.ok(clip?.period > 0 && clip.seconds > clip.period);
  assert.equal(sources(c)[1][1], sourceURL(clip));
  assert.ok(sources(c)[0][1].endsWith('%E5%A6%96/1'));
  assert.equal(samples[key].length, clip.frames[0]);
  let t = 0;
  const recorded = [], rendered = [];
  for (const [ms, ...data] of samples[key]) {
    const error = Math.abs(1000 * (clip.start + t) - ms);
    assert.ok(error <= 1, key + ' 逐帧时间戳偏差超过 1 ms');
    maxError = Math.max(maxError, error);
    recorded.push(data);
    rendered.push(frame(c, t));
    t = nextFrame(clip, t);
    count++;
  }
  assert.equal(t, clip.seconds);
  const end = Math.round(clip.period * 30) + 1;
  const first = verifyDensity(recorded.slice(0, end), rendered.slice(0, end), key);
  const all = verifyDensity(recorded, rendered, key);
  distinctions(c);
  console.log(key, recorded.length, '帧，首轮全场 / 中下场', first, '全部取样', all);
}
console.log(count, '帧，最大步进偏差', maxError.toFixed(3), 'ms');
