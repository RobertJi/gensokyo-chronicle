// node scripts/check-th07.mjs — 首轮时间戳、波次密度和难度差异。纸鹤另跑 check-th06.mjs --th07。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeChart } from '../src/lib/th06/chart.ts';
import { nextFrame, sourceURL } from '../src/lib/th06/reference.ts';
import { sources } from '../src/lib/th06/guide.ts';
import { pcbCases } from './th07-cases.mjs';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const samples = { ...read('scripts/th07-stage1.json'), ...read('scripts/th07-stage2.json') };
const paths = read('src/lib/th07/routes.json');
const keys = pcbCases().map(({ no, lv }) => no + '-' + lv[0]);
assert.equal(new Set(keys).size, 26);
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
  const arrows = [], blue = [];
  const chen = Number(c.id.slice(5)) > 10;
  c.visit(t, (shape, color, r, x, y, a, speed, length) => {
    x /= 1.125;
    y /= 1.125;
    if (length || x < 5 || x >= 379 || y < 40 || y >= 406) return;
    // 多层鳞弹在刚展开时重叠，按原片亮点的分辨尺度合并相邻中心。
    const blueStar = c.id === 'th07-15' && color === 'blue';
    if (chen && shape === 'arrow') {
      const points = blueStar ? blue : arrows;
      if (points.some(([a,b]) => (x-a)**2 + (y-b)**2 < 8**2)) return;
      points.push([x,y]);
    }
    if (blueStar) {
      if (y >= 240) row[4]++;
      return;
    }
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
  assert.ok(full > .78 && field > .76, key + ' 首轮或延伸前的密度变化超出范围 ' + full.toFixed(3) + ' / ' + field.toFixed(3));
  if (key.startsWith('th07-15-')) {
    assert.ok(score(row => row[4]) > .76, key + ' 下半场蓝弹时序');
  }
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
  if (c.id === 'th07-11' || c.id === 'th07-13') {
    const first = shots(.4, k => k === 'arrow');
    const count = [16,20,20,22][c.d];
    assert.equal(first.length, count);
    if (c.d < 2) {
      // 第三只红色气泡还在减速，只有第一只已分为两层。
      assert.equal(shots(1.36, (_,hue,v) => hue === 'red' && v > 40).length, count * 2);
    } else {
      const layers = new Set();
      c.visit(1.36, (_,hue,r,x,y,a,v) => { if (hue === 'blue') layers.add(v); });
      assert.equal(layers.size, c.d === 2 ? 4 : 5);
    }
  }
  if (['th07-15','th07-17','th07-18'].includes(c.id)) {
    const period = c.clip.period;
    assert.equal(c.boss(.24).x, 135 * 1.125);
    assert.ok(Math.abs(c.boss(period + .24).x - 249 * 1.125) < .01);
    assert.ok(shots(.5, k => k === 'beam').length);
    if (c.d < 2) {
      for (const color of ['red','blue']) assert.ok(shots(1, (_, hue) => hue === color).length);
    } else {
      assert.ok(shots(3.9, k => k === 'orb').length);
      assert.ok(shots(period + .52, (_, hue) => hue === 'rose').length);
    }
  }
  if (c.id === 'th07-19') {
    const centers = [0, 1/3, 2/3, 1, 4/3].map(t => c.boss(t));
    const gaps = centers.slice(1).map(({x},i) => centers[i].x - x);
    assert.ok(gaps.every((gap,i) => !i || gap > gaps[i-1]));
    const spacing = t => Math.abs(c.boss(t).x - c.boss(t+1/6).x) / 1.125;
    assert.ok(Math.abs(spacing(3.73) - 76) < 1 && Math.abs(spacing(4.92) - 38) < 1);
    const t = c.d ? 7.87 : 7.8;
    const red = shots(t - .0001, (k,hue) => hue === 'red');
    const white = shots(t, (k,hue) => hue === 'silver');
    assert.ok(red.length && white.length);
    assert.ok(white.every(([x,y]) => red.some(([a,b]) => Math.hypot(x-a, y-b) < .01)));
    assert.ok(shots(10, (k,hue,v) => hue === 'silver' && v > 70).length);
  }
  if (c.id === 'th07-21' || c.id === 'th07-22') {
    assert.equal(c.boss(3.6).x, (c.d === 2 ? 76 : 304) * 1.125);
    assert.ok(shots(4, (_,hue) => hue === 'gold').length);
    assert.ok(shots(7.55, (_,hue) => hue === 'orange').length);
  }
  if (c.id === 'th07-23') {
    assert.equal(shots(.25, k => k === 'arrow').length, c.d ? 44 : 24);
    assert.notDeepEqual(c.boss(2), c.boss(0));
  }
  if (c.id === 'th07-25') assert.deepEqual(c.boss(0), c.boss(21));
  if (c.id === 'th07-26') {
    assert.equal(shots(.45, (_,hue) => hue === 'cyan').length, 72);
    for (const color of ['blue','green']) assert.ok(shots(1, (_,hue,v) => hue === color && v > 170).length);
  }
}

let count = 0, maxError = 0;
for (const key of keys) {
  const cut = key.lastIndexOf('-');
  const c = makeChart(key.slice(0, cut), key.slice(cut + 1), paths[key]);
  const clip = c.clip;
  assert.ok(clip?.period > 0 && clip.seconds > clip.period);
  assert.equal(sources(c)[1][1], sourceURL(clip));
  assert.ok(sources(c)[0][1].endsWith('%E5%A6%96/' + (Number(c.id.slice(5)) >= 11 ? 2 : 1)));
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
