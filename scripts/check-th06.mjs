/** node scripts/check-th06.mjs [--th07 | --orleans] [--plan] [编号 ...]
 * --plan 从几何轨迹中寻路，写入关键帧。默认只读，在更高采样率下独立检查结果。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { makeChart as originalChart, along, polar } from '../src/lib/th06/chart.ts';
import { orleans } from '../src/data/imagined.ts';
import { orleansScene } from '../src/lib/imagined/orleans.ts';
import { rhythm, freezeStart, stopped, actionTime, wallTime } from '../src/lib/th06/scarlet.ts';
import { sources } from '../src/lib/th06/guide.ts';
import { gate, mazeCenter } from '../src/lib/th06/measured.ts';
import { humanCage, templeAngle } from '../src/lib/th07/boundaries.ts';
import { cage, wheel } from '../src/lib/th07/shikigami.ts';
import { musicians } from '../src/lib/th07/ensemble.ts';
import { pcbCases } from './th07-cases.mjs';
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const pcb = process.argv.includes('--th07');
const imagined = process.argv.includes('--orleans');
const makeChart = imagined ? (_id, _rank, path) => orleansScene(path) : originalChart;
const cards = imagined ? [{ no: orleans.preview, lv: [orleans.rank] }] : pcb ? pcbCases()
  : read('src/data/cards/th06.json').filter(row => row.no < 4 || row.no > 7);
if (!pcb && !imagined) for (const no of ['EX1', 'EX2', 'EX3']) cards.push({ no, lv: ['Phantom'] });
const file = imagined ? 'src/lib/imagined/routes.json' : pcb ? 'src/lib/th07/routes.json' : 'src/lib/th06/routes.json';
const routes = existsSync(file) ? read(file) : {};
const plan = process.argv.includes('--plan');
const only = process.argv.slice(2).filter(s => !s.startsWith('-'));
const cases = cards.flatMap(({ no, lv }) => lv.map(rank => [String(no), rank]));
function snapshot(c, time) {
  const frame = [];
  c.visit(time, (kind, hue, ...values) => {
    assert.ok(values.every(Number.isFinite), '坐标或速度无效');
    frame.push([kind, hue, ...values]);
  });
  return frame;
}
function testStudy(c) {
  const frame = snapshot(c, 3.7);
  snapshot(c, 8.3);
  if (c.bomb) {
    assert.equal(c.duration, 8);
  } else {
    assert.equal(c.duration, 30);
    assert.equal(c.clear, 27.5);
    // 末段仍要有弹幕，回拖和模式切换都不能依赖上一轮积累的状态。
    for (const start of [8, 11, 14, 17, 20, 23, 25]) {
      const live = [0, .5, 1, 1.5, 2].some(dt => snapshot(c, start+dt).some(([shape]) => shape !== 'guide'));
      assert.ok(live, '延伸段没有弹幕 @ ' + start);
    }
    const late = snapshot(c, 25.2);
    snapshot(c, c.clear);
    assert.deepEqual(snapshot(c, 25.2), late);
  }
  assert.ok(frame.length, '没有弹幕');
  assert.deepEqual(snapshot(c, 3.7), frame, '回拖后位置不一致');
  assert.ok(sources(c).every(([, url]) => url.startsWith('https://') && !url.includes('undefined')));
  if (c.no >= 35 && c.no <= 40) {
    const [period, hold] = rhythm(c);
    for (let start = freezeStart; start + hold < c.clear; start += period) {
      const a = start + .08, b = start + hold - .08, resumed = start + hold + .04;
      assert.ok(stopped(c, a) && stopped(c, b) && !stopped(c, resumed));
      const p = c.point(a), q = c.point(b);
      assert.ok(Math.hypot(p.x-q.x,p.y-q.y) < 1e-7);
      assert.ok(Math.abs(actionTime(c, a) - actionTime(c, b)) < 1e-8);
      assert.ok(Math.abs(wallTime(c, actionTime(c, resumed)) - resumed) < 1e-8);
    }
  } else {
    assert.equal(stopped(c, 2.5), false);
    assert.equal(actionTime(c, 3), 3);
  }
  if (c.no === 56) {
    for (const t of [.65, 1.25, 4.3, 5.1, 5.9, 8.25, 11.9, 16.45, 23.45]) {
      const b = snapshot(c, t).find(([k]) => k === 'beam');
      assert.deepEqual([b[3], b[4]], [c.boss(t).x, c.boss(t).y]);
    }
  }
}
const start = { x: 216, y: 432 };
function goal(id, t, boss, rank) {
  // P42 开场靠左引出第一组红弹，随后沿下半场横移。具体走位由避弹计算决定。
  if (['th07-81','th07-83','th07-84'].includes(id)) {
    const angle = Math.PI * (t<6 ? (t-6)/12 : Math.max(0,t-9.3)/6.2);
    const fast = rank === 'Hard' || rank === 'Lunatic';
    const bait = fast && (Math.abs(t-6.1) < .16 || Math.abs(t-8.2) < .21);
    return { x: 216-200*Math.cos(angle), y: {Easy:432, Normal:344, Hard:336, Lunatic:360}[rank], bait };
  }
  // 墨染樱的蝶弹在起手时取向。沿底部左右引弹，让纸鹤从两侧交替折返。
  if (id === 'th07-109') return { x: 216 + 135*Math.sin((t-1)*Math.PI/4.7), y: 430 };
  if (id === 'th07-121' || id === 'th07-123') {
    const period = id === 'th07-121' ? 7.6 : 6.8;
    return { x: 216 + (id === 'th07-121' ? -153 : 164) * Math.cos(t * 2 * Math.PI / period), y: id === 'th07-121' ? 428 : 323 };
  }
  if (id === 'th07-122') return { x: boss.x, y: 373 };
  if (id === 'th07-132') return {x: 216+143*Math.sin(1.24*t), y:365+58*Math.cos(1.24*t)};
  if (id === 'th07-133') return t<.86 ? {x:390,y:78} : {x:209,y:412};
  if (id === 'th07-135') return {x: 216-139*Math.sin((t-1)*Math.PI/3.95), y: 344};
  if (id === 'th07-136') return polar({x:216,y:252},templeAngle(t)+.97,103);
  if (id === 'th07-139') return humanCage(t);
  if (id === 'th07-141') {
    const a=t*1.05;
    return t>=23.85 ? polar({x:216,y:252}, a, Math.min(81,(t-23.85)*24)) : {x:216,y:252};
  }
  if (id === 'th07-127') return cage(t);
  if (id === 'th07-124') return polar({x:216,y:252}, wheel(t) + 1.01, 105);
  if (id === 'th07-130') return { x: 230+72*Math.sin(t*1.13), y: 244-66*Math.cos(t*1.24) };
  if (id === 'th07-129') return {x: 216 + 115*Math.sin(t*1.6), y: 440};
  if (id === '59') return polar(mazeCenter, gate(Math.max(0.6, t - 0.8)), 129);
  if (id === '63' && t < 15) return { x: 216 - 161 * Math.sin(t * 0.89), y: 252 + 179 * Math.cos(t * 0.89) };
  if (id === '56') return { x: 216 + 121 * Math.sin((t - 1) * Math.PI / 4), y: 234 + 186 * Math.cos(t * Math.PI / 2) };
  if (id === '62') return { x: 216 + 122 * Math.sin((t + 0.85) * Math.PI / 2.9), y: 417 };
  if (id === 'EX3') return { x: 216, y: 417 + 51 * Math.cos((t - 1.5) * Math.PI / 2.3) };
  return { x: 216 + (boss.x - 216) * 0.73, y: 434 + 11 * Math.sin(t * 1.54) };
}

// 8 像素格。每个时间点同时看前后半步，靠近弹道的路径增加代价。
// 检查时使用解析的线段距离，包含旋转光束、判定点半径和首尾两端。
function distance(p, x, y, angle, length) {
  if (!length) return Math.hypot(x - p.x, y - p.y);
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const s = Math.max(0, Math.min(length, dx * (p.x - x) + dy * (p.y - y)));
  return Math.hypot(p.x - x - dx * s, p.y - y - dy * s);
}
function check(c, hz = 240) {
  let gap = Infinity, at, kind;
  for (let f = 0; f <= c.clear * hz; f++) {
    const t = f / hz, p = c.point(t);
    assert.ok(p.x >= 16 && p.x <= 416 && p.y >= 16 && p.y <= 488);
    function consider(value, type) {
      if (value < gap) { gap = value; at = t; kind = type; }
    }
    if (!c.survival) {
      for (const b of musicians(c,t) ?? [c.boss(t)]) consider(Math.hypot(b.x - p.x, b.y - p.y) - 23, 'boss');
    }
    c.visit(t, (shape, _, r, x, y, a, speed, l) => {
      if (shape === 'guide' || shape === 'note' || (!l && Math.abs(p.y - y) > r + 28)) return;
      consider(distance(p, x, y, a, l) - r - 3, shape);
    });
  }
  return { gap, at, kind };
}
const W = 55, H = 64, size = W * H;
const X = i => (i % W) * 8, Y = i => Math.floor(i / W) * 8;
function solve(c, margin, prefix, fixed, penalties, hz) {
  const special = ['56', '59', '62', '63', 'th07-122', 'th07-123', 'th07-124', 'th07-127', 'th07-130', 'th07-132', 'th07-133', 'th07-135', 'th07-136', 'th07-139', 'th07-141'].includes(c.id);
  const top = special ? 4 : 28, bottom = 60;
  const history = [];
  const moves = [];
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
    if (dx * dx + dy * dy <= (hz === 10 ? 5 : 2)) moves.push([dx + W * dy, dx * dx + dy * dy]);
  }
  const block = new Float32Array(size);
  let cost = new Float32Array(size).fill(Infinity);
  const first = prefix[fixed];
  cost[first[1] / 8 + first[2] / 8 * W] = 0;
  function mark(x, y, radius) {
    const r = radius + 3 + margin, limit = r + 10;
    const left = Math.max(2, Math.ceil((x - limit) / 8)), right = Math.min(52, Math.floor((x + limit) / 8));
    const end = Math.min(bottom, Math.floor((y + limit) / 8));
    for (let v = Math.max(top, Math.ceil((y - limit) / 8)); v <= end; v++) {
      const yy = (y - v * 8) ** 2;
      for (let u = left; u <= right; u++) {
        const i = v * W + u, dd = (x - u * 8) ** 2 + yy;
        if (dd <= r * r) block[i] = Infinity;
        else if (dd < limit * limit) block[i] = Math.max(block[i], (limit - Math.sqrt(dd)) ** 2 * 0.025);
      }
    }
  }
  function sample(shape, col, radius, x, y, a, speed, length) {
    if (shape === 'guide' || shape === 'note') return;
    if (!length) {
      if (y >= top * 8 - radius - 22) mark(x, y, radius);
    } else {
      const vx = Math.cos(a), vy = Math.sin(a);
      for (let u = 0; u <= length; u += 5) mark(x + vx * u, y + vy * u, radius + 0.6);
    }
  }
  const last = Math.round(c.clear * hz);
  for (let j = fixed + 1; j <= last; j++) {
    const t = j / hz;
    const q = goal(c.id, t, c.boss(t), c.rank);
    const hold = stopped(c, t) || stopped(c, (j - 1) / hz);
    const next = new Float32Array(size).fill(Infinity);
    const from = new Int16Array(size);
    block.fill(0);
    for (let k = -2; k <= 2; k++) {
      const s = Math.min(t + k / (hz * 4), c.clear);
      c.visit(s, sample);
      if (!c.survival) {
        for (const b of musicians(c,s) ?? [c.boss(s)]) mark(b.x, b.y, 22);
      }
    }
    for (const bad of penalties) if (Math.abs(bad.at - t) < 0.115) mark(bad.x, bad.y, 2);
    let ok = false;
    for (let v = top; v <= bottom; v++) for (let u = 2; u <= 52; u++) {
      const i = v * W + u;
      if (!Number.isFinite(block[i])) continue;
      let min = Infinity, a;
      for (const [di, extra] of moves) {
        if (hold && di) continue;
        const value = cost[i + di] + extra * 0.55;
        if (value < min) { min = value; a = i + di; }
      }
      if (min === Infinity) continue;
      ok = true;
      next[i] = min + block[i] + (X(i) - q.x) ** 2 * (q.bait ? 0.005 : special ? 0.0008 : 0.00014)
        + (Y(i) - q.y) ** 2 * (special ? 0.0008 : 0.00029);
      from[i] = a;
    }
    if (!ok) return j;
    history[j] = from;
    cost = next;
  }
  let i = cost.indexOf(Math.min(...cost));
  const path = prefix.slice(0, fixed + 1);
  for (let j = last; j > fixed; j--) {
    path[j] = [j / hz, X(i), Y(i)];
    i = history[j][i];
  }
  return path;
}
function simplify(path) {
  return path.filter((p, i) => !i || i === path.length - 1 ||
    p[1] * 2 !== path[i - 1][1] + path[i + 1][1] || p[2] * 2 !== path[i - 1][2] + path[i + 1][2]);
}
function search(id, rank) {
  const initial = goal(id, 0, start, rank);
  const origin = [0, Math.round(initial.x / 8) * 8, Math.round(initial.y / 8) * 8];
  let failure;
  const penalties = [];
  const settings = [[10,6], [10,4.2], [10,2.6], [10,1], [10,3.5], [10,1.8], [20,5], [20,3], [20,2], [20,1], [20,0.7]];
  // 鳞弹交叉处很窄，额外尝试更细的时间步。仍按 240 Hz 复查整条折线。
  if (id==='th07-122') settings.push([20,1.7],[20,1.45],[24,2],[24,1.7],[24,1.45],[24,1.25],[24,1.1]);
  if (id==='th07-141') settings.unshift([24,2.8]);
  for (const [hz,margin] of settings) {
    if (hz === 20 && margin === 5) penalties.length = 0;
    let path = [origin], fixed = 0;
    for (let pass = 0; pass < 100; pass++) {
      const c = makeChart(id, rank, path);
      const next = solve(c, margin, path, fixed, penalties, hz);
      if (typeof next === 'number') {
        failure = 'blocked ' + next;
        break;
      }
      // 若改变发射时的自机坐标，就重算该次瞄准后的一段。最后以真实新轨迹验算。
      const data = simplify(next);
      const actual = makeChart(id, rank, data);
      const result = check(actual, 60);
      if (result.gap > 1 && check(actual).gap > 0.5) return data;
      const times = [...c.sample].sort((a,b) => a - b);
      const time = times.find(t => {
        const {x, y} = along(path, t), q = along(next, t);
        return t <= result.at && Math.hypot(q.x - x, q.y - y) > 0.01;
      });
      failure = result.kind + ' @ ' + result.at;
      if (time === undefined || Math.ceil(hz * time) <= fixed) {
        penalties.push({ at: result.at, ...along(next, result.at) });
        break;
      }
      path = next;
      fixed = Math.ceil(time * hz);
    }
  }
  throw new Error(failure ?? '没有收敛');
}

let passed = 0, min = Infinity;
for (const [id, rank] of cases) {
  const key = id + '-' + rank;
  if (only.length && !only.includes(id) && !only.includes(key)) continue;
  try {
    if (plan) routes[key] = search(id, rank);
    const path = routes[key];
    assert.ok(path?.length, '缺少示范路线');
    const c = makeChart(id, rank, path);
    testStudy(c);
    const { gap, at, kind } = check(c);
    assert.ok(gap > 0.5 && gap < Infinity, kind + ' @ ' + at);
    min = Math.min(gap, min);
    if (plan) console.log(key, gap.toFixed(1));
    passed++;
  } catch (e) {
    console.error('FAIL', key, e.message);
    process.exitCode = 1;
  }
}
if (plan) writeFileSync(file, '{\n' + cases.map(([id, rank]) => id + '-' + rank).filter(k => routes[k])
  .map(k => '  "' + k + '": ' + JSON.stringify(routes[k])).join(',\n') + '\n}\n');
console.log(passed, '条纸鹤路线通过，最小净距', min.toFixed(2), 'px');
if (imagined) {
  assert.equal(passed, 1);
} else if (!only.length && pcb) {
  assert.equal(cases.length, 139);
  assert.equal(passed, cases.length);
} else if (!only.length) {
  assert.equal(cases.length, 124);
  assert.equal(passed, cases.length);
  const bombs = ['P1', 'P2', 'P3', 'P4'].map(id => makeChart(id, 'Bomb', [[0, 216, 398]]));
  for (const c of bombs) testStudy(c);
  assert.equal(snapshot(bombs[0], 2.6).filter(([k]) => k === 'orb').length, 7);
  assert.equal(snapshot(bombs[1], 2.5).filter(([k]) => k === 'grain').length, 0);
  assert.equal(snapshot(bombs[2], 1.6).filter(([k]) => k === 'star').length, 8);
  assert.ok(snapshot(bombs[3], 3).some(([k, , r]) => k === 'beam' && r > 50));
  console.log('4 条自机符卡的发动与消弹检查通过');
}
