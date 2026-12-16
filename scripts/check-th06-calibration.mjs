/** node scripts/check-th06-calibration.mjs
 * 从原片亮点到模拟弹心的单向距离，单位为 384 × 448 游戏区中的像素。
 * 不用拟合结果筛除偏差大的样点。某层完全缺失时给它记一条场地对角线的误差。
 */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { makeChart } from '../src/lib/th06/chart.ts';
import { nextFrame } from '../src/lib/th06/reference.ts';
import { sources } from '../src/lib/th06/guide.ts';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const routes = read('src/lib/th06/routes.json');
const extra = read('scripts/th06-extra-probes.json');
const samples = { ...read('scripts/th06-probes.json'), ...extra };
const unit = 432 / 384;
const norm = (x, y) => Math.hypot(x, y);
function quantile(a, p) {
  const sorted = a.toSorted((a, b) => a - b);
  const k = (a.length - 1) * p, t = k % 1;
  return sorted[Math.floor(k)] * (1 - t) + sorted[Math.ceil(k)] * t;
}
const mid = a => quantile(a, 0.5);
function positions(c, t) {
  const row = [];
  c.visit(t, (shape, hue, r, x, y, a, speed) => {
    assert.ok(Number.isFinite(x + y + r + a + speed), '无效轨迹');
    row.push({ shape, hue, r, x: x / unit, y: y / unit, a, speed: speed / unit });
  });
  return row;
}

function error(points, candidates, axis) {
  const errors = [];
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i] / 10, y = points[i + 1] / 10;
    let best = norm(384, 448);
    for (const b of candidates) {
      const d = axis ? Math.abs(norm(x-192, y-axis) - norm(b.x-192, b.y-axis)) : norm(x-b.x, y-b.y);
      best = Math.min(best, d);
    }
    errors.push(best);
  }
  return mid(errors);
}

const layers = {
  1: [b => b.shape === 'orb'],
  3: [b => b.shape === 'grain'],
  8: [b => b.hue === 'gold', b => b.hue === 'red'],
  9: [b => b.hue === 'gold', b => b.hue === 'red'],
  52: [b => b.hue === 'cyan'],
  53: [b => b.hue === 'red'],
  55: [b => b.hue === 'violet'],
  56: [b => b.shape === 'grain'],
  57: [b => b.shape === 'grain'],
  58: [b => b.hue === 'green'],
  59: [b => b.hue === 'cyan', b => b.hue === 'blue'],
  60: [b => b.shape === 'orb'],
  61: [b => b.r > 20],
  62: [b => b.hue === 'red', b => b.shape === 'beam' || b.shape === 'guide'],
  64: [b => b.shape === 'grain'],
};

// 每个难度分别限制逐帧误差中位数与第 90 百分位，防止跨难度平均掩盖回退。
const limits = {
  '1-Hard': [4, 10, 1, 3.2], '1-Lunatic': [3, 5.2, .5, .8],
  '3-Easy': [1, 2], '3-Normal': [1, 2.3], '3-Hard': [1, 1.8], '3-Lunatic': [1, 2],
  '8-Easy': [1.2, 2.2, .7, 1.2], '8-Normal': [.8, 1.3, .4, .6],
  '9-Hard': [1.5, 3.8, .7, 1.5], '9-Lunatic': [1, 1.7, .5, .9],
  '59-Extra': [1.9, 3.3, 1.5, 6.4],
  '52-Extra': [1.4, 2.6], '53-Extra': [1.1, 1.6],
  '55-Extra': [1.9, 2.7], '56-Extra': [3, 7.6],
  '57-Extra': [1, 2], '58-Extra': [1.2, 17],
  '60-Extra': [1.6, 10], '61-Extra': [4, 12],
  '62-Extra': [4.4, 10.5, 1.2, 2], '64-Extra': [1.2, 2],
};

function events(c) {
  const count = (t, hue) => positions(c, t).filter(b => b.hue === hue).length;
  if (c.no === 1) {
    const hard = c.rank === 'Hard';
    assert.equal(count(.6, 'violet'), hard ? 42 : 48);
    // 以蓝色光带两侧的角度分位数估算中线，记录相对竖直方向的夹角。
    const angles = hard ? [[.319, 66.89], [1.087, 47.76], [1.622, 33.17], [2.056, 21], [2.624, 10.67]]
      : [[.317, 66.88], [1.083, 47.95], [1.617, 32.89], [2.05, 21.09], [2.617, 10.91]];
    for (const [t, degrees] of angles) {
      const beams = positions(c, t).filter(b => b.shape === 'beam');
      assert.equal(beams.length, 2);
      for (const {a} of beams) assert.ok(Math.abs(Math.abs(a * 180 / Math.PI - 90) - degrees) < 1);
    }
  } else if (c.no === 3) {
    assert.equal(count(.12, 'blue'), [28, 40, 64, 136][c.d]);
    const orbs = t => positions(c, t).filter(b => b.shape === 'orb');
    assert.equal(orbs(4.7).length, 4 * [11, 15, 17, 19][c.d]);
    const [x, y] = [[150,131], [114,162], [69,165], [53,114]][c.d];
    assert.ok(orbs(4.16).some(b => norm(b.x - x, b.y - y) < 3));
  } else if (c.no === 8 || c.no === 9) {
    assert.equal(count(.05, 'gold'), [8, 12, 10, 12][c.d]);
    assert.equal(count(.72, 'red'), [33, 44, 48, 52][c.d]);
    if (c.no === 9) {
      const radius = t => Math.max(...positions(c, t).filter(b => b.hue === 'gold').map(b => norm(b.x-192, b.y-144)));
      assert.ok(Math.abs(radius(1.1) - 165.5) < 1);
      assert.ok(radius(3.2) > 180);
    }
  } else if (c.no === 52) {
    assert.equal(count(.03, 'cyan'), 12);
    const newest = positions(c, .51).filter(b => b.hue === 'cyan' && norm(b.x-192, b.y-80)<10);
    assert.equal(newest.length, 13);
  } else if (c.no === 53) {
    assert.equal(count(.05, 'red'), 6);
    assert.equal(count(.11, 'red'), 12);
  } else if (c.no === 55) {
    const crossing = t => positions(c, t).filter(b => b.hue === 'violet' && norm(b.x-192, b.y-224)<1);
    assert.equal(crossing(2.89).length, 2);
    assert.equal(crossing(8.22).length, 2);
    assert.equal(crossing(9.55).length, 4);
  } else if (c.no === 56) {
    const sweep = t => positions(c, t).find(b => b.shape === 'beam');
    assert.ok(Math.abs(sweep(1.2).a * 180 / Math.PI - 69) < 2);
    assert.equal(sweep(4.6).a, Math.PI / 2);
    assert.ok(sweep(5).x > sweep(4.6).x + 70);
  } else if (c.no === 57) {
    assert.equal(count(.15, 'rose'), 32);
    assert.equal(count(.49, 'rose'), 112);
  } else if (c.no === 58) {
    assert.equal(count(3.7, 'green'), 212);
    assert.equal(count(4.85, 'gold'), 2);
    const moving = positions(c, 5.6).filter(b => b.hue === 'green' && b.speed > 0);
    assert.ok(moving.length > 35 && moving.every(b => Math.abs(b.speed-75)<2 && Math.sin(b.a)>0));
  } else if (c.no === 59) {
    assert.equal(count(.68, 'blue'), 0);
    assert.equal(count(.73, 'blue'), 72);
    assert.equal(count(1.36, 'blue'), 144);
    assert.equal(count(.16, 'cyan'), 20);
  } else if (c.no === 60) {
    const falling = t => positions(c, t).find(b => b.hue === 'cyan' && Math.abs(b.x-299)<1);
    assert.ok(Math.abs(falling(1).y-68)<2 && Math.abs(falling(2).y-104)<2);
    assert.ok(falling(2).speed > falling(1).speed * 1.9);
  } else if (c.no === 61) {
    const near = (t,x,y) => positions(c,t).some(b => b.r > 20 && norm(b.x-x,b.y-y)<5);
    assert.ok(near(.946,192,158) && near(8.946,224,104));
  } else if (c.no === 62) {
    const beams = positions(c, .94).filter(b => b.shape === 'beam');
    assert.equal(beams.length, 8);
    for (const b of beams) {
      const angle = (b.a*180/Math.PI + 360) % 90;
      assert.ok(Math.abs(angle - (b.y > 224 ? 65 : 26)) < 2);
    }
    assert.equal(count(1, 'red'), 33);
  } else if (c.no === 64) {
    assert.equal(count(.1, 'blue'), 88);
    for (const [t, v] of [[.1,73],[3.7,80],[6.9,84],[9.8,89]]) {
      assert.ok(Math.abs(Math.max(...positions(c,t).map(b => b.speed))-v)<1);
    }
  }
}

assert.deepEqual(Object.keys(samples).sort(), Object.keys(limits).sort());
let total = 0, observed = 0, probes = 0, repeats = 0, worstTime = 0;
console.log('档位        帧数  主层 P50/P90  辅层 P50/P90（px）');
for (const [key, rows] of Object.entries(samples)) {
  const [id, rank] = key.split('-'), c = makeChart(id, rank, routes[key]);
  events(c);
  const clip = c.clip;
  assert.equal(clip.frames[0], rows.length);
  assert.ok(c.clear > clip.seconds);
  const url = new URL(sources(c)[1][1]);
  assert.ok(url.pathname.includes(clip.video));
  assert.equal(url.searchParams.get('t'), String(Math.floor(clip.start)));
  assert.equal(url.searchParams.get('p'), clip.part ? String(clip.part) : null);
  const scores = layers[id].map(() => []);
  if (c.no === 1) scores.push([]);
  const before = observed;
  let at = 0;
  for (const [pts, duplicate, ...sets] of rows) {
    assert.equal(sets.length, layers[id].length);
    total++;
    repeats += duplicate;
    const t = pts / 1e6 - clip.start;
    at = nextFrame(clip, at);
    assert.ok(t >= 0 && t < clip.seconds && Math.abs(t - at) < .001, key + ' 步进偏差超过 1 ms');
    worstTime = Math.max(worstTime, Math.abs(t - at));
    const particles = positions(c, t);
    if (sets.some(s => s.length)) observed++;
    sets.forEach((points, i) => {
      if (!points.length) return;
      probes += points.length / 2;
      const matches = particles.filter(layers[id][i]);
      const radial = (c.no === 8 || c.no === 9) && i === 1;
      scores[i].push(error(points, matches, radial ? 144 : 0));
      if (c.no === 1 && t < 3.1) scores[1].push(error(points, matches, 84));
    });
  }
  assert.equal(nextFrame(clip, at), clip.seconds);
  const stats = scores.filter(a => a.length).flatMap(a => [mid(a), quantile(a, .9)]);
  assert.equal(stats.length, limits[key].length);
  stats.forEach((v, i) => assert.ok(v <= limits[key][i], key + ' 第 ' + (i+1) + ' 项误差超过上限 ' + v.toFixed(2)));
  console.log(key.padEnd(10), (observed-before) + '/' + rows.length, ...stats.map(v => v.toFixed(2)));
}
assert.equal(total, 5228);
assert.ok(observed >= 5010 && probes >= 21756);
console.log(`${total} 帧，${repeats} 帧疑似重复，${observed} 帧含 ${probes} 个样点，最大步进偏差 ${(1000 * worstTime).toFixed(3)} ms`);
