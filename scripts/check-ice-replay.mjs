// node --experimental-strip-types scripts/check-ice-replay.mjs
import assert from 'node:assert/strict';
import {
  bossAt, bulletRadius, craneAt, fanAnglesAt, flight, front, hailWaveAt, iceBeat, openingSeconds, openingPeriod,
  isHail, levels, patternAt, durationFor, stage,
} from '../src/lib/iceTimeline.ts';
import { freezeBeat, freezeSeconds } from '../src/lib/cirnoPatterns.ts';

function checkFlight(section, level) {
  const { volleys, clear } = flight(level, section);
  assert.equal(durationFor(section), 30);
  assert.equal(clear, 27.5);
  assert.equal(volleys.at(-1).hit, clear);
  assert.ok(frameAt(section, level, 26.5).length > 0);
  assert.ok(volleys.every((v, i) => v.hit > v.start && (!i || v.hit > volleys[i - 1].hit)));
  for (const { hit, endX, endY, start, x, y } of volleys) {
    const boss = bossAt(hit, level, section);
    assert.equal(endX, boss.x);
    assert.equal(endY, boss.y + 24);
    assert.ok(Math.abs((hit - start) * 800 - Math.hypot(endX - x, endY - y)) < 0.01);
  }
  let gap = Infinity;
  let seenGold = false;
  for (let frame = 0; frame <= Math.ceil(clear * 240); frame++) {
    const t = Math.min(frame / 240, clear);
    const p = craneAt(t, level, section);
    assert.ok(p.x > 16 && p.x < stage.width - 16 && p.y > 16 && p.y < stage.height - 16);
    patternAt(t, level, (kind, x, y, angle, scale) => {
      assert.ok(Number.isFinite(angle));
      assert.equal(kind === 'hail', section === 'opening' && isHail(level));
      if (kind === 'gold') seenGold = true;
      // 用包住整颗弹的圆验算，纸鹤中心红点半径 3。
      const radius = bulletRadius[kind] * scale;
      if (section === 'opening' && level === 'Easy') assert.ok(Math.hypot(x - front.x, y - front.y) > radius + front.radius);
      const distance = Math.hypot(x - p.x, y - p.y) - radius - 3;
      assert.ok(distance > 0, `${section} ${level} 碰撞 ${kind} @ ${t.toFixed(3)}s`);
      gap = Math.min(gap, distance);
    }, section);
  }
  assert.equal(seenGold, section === 'opening' && level === 'Normal');
  assert.ok(Number.isFinite(gap));
  console.log(`${section} ${level} · 收取 ${clear.toFixed(2)} s · 判定点最小净距 ${gap.toFixed(1)} px`);
}

function frameAt(section, level, t) {
  const bullets = [];
  patternAt(t, level, (kind, x, y, angle, scale, speed) => bullets.push({ kind, x, y, angle, scale, speed }), section);
  return bullets;
}
let lastSpray = 0, lastBlizzard = 0;
for (const level of levels) {
  checkFlight('opening', level);
  checkFlight('freeze', level);
  const freeze = t => frameAt('freeze', level, freezeSeconds(t, level));
  const spray = freeze(2.5);
  assert.ok(spray.length > lastSpray);
  lastSpray = spray.length;
  for (const offset of [0, freezeBeat.interval]) {
    const white = freeze(offset + 4);
    assert.ok(white.length > 20 && white.every(b => b.kind === 'frozen' && b.speed === 0));
    // 边缘的蓝弹在末波之前就可能离场，逐波检查刚发出的部分。
    for (let i = 0; i < 5; i++) {
      const fan = freeze(offset + freezeBeat.fan + i * 0.15 + 0.01);
      assert.deepEqual(fan.filter(b => b.kind === 'frozen'), white);
      assert.equal(fan.filter(b => b.kind === 'blue' && b.scale < 1).length, 3 * (level === 'Easy' ? 6 : 8));
    }
    assert.deepEqual(freeze(offset + freezeBeat.thaw - 0.01), white);
    const thawed = freeze(offset + freezeBeat.thaw);
    assert.deepEqual(thawed.map(b => [b.x, b.y]), white.map(b => [b.x, b.y]));
    assert.ok(thawed.every(b => b.kind === 'frozen' && b.speed > 0));
  }
  const overlap = freeze(freezeBeat.interval + 0.9);
  assert.ok(overlap.some(b => b.kind === 'frozen') && overlap.some(b => b.kind !== 'frozen'));
  const third = freezeBeat.interval * 2;
  assert.ok(freeze(third + 4).some(b => b.kind === 'frozen' && b.speed === 0));
  assert.ok(freeze(third + freezeBeat.fan + .1).some(b => b.kind === 'blue'));
  assert.deepEqual(freeze(2.5), spray);
  if (level === 'Easy') {
    assert.throws(() => frameAt('blizzard', level, 1), RangeError);
    continue;
  }
  checkFlight('blizzard', level);
  const needles = frameAt('blizzard', level, 4.6);
  assert.ok(needles.length > lastBlizzard && needles.every(b => b.kind === 'needle'));
  assert.ok(needles.some(b => b.speed < 100) && needles.some(b => b.speed > 210));
  assert.notDeepEqual(bossAt(1, level, 'blizzard'), bossAt(3, level, 'blizzard'));
  lastBlizzard = needles.length;
  frameAt('blizzard', level, 11);
  assert.deepEqual(frameAt('blizzard', level, 4.6), needles);
}

// 检查同一时刻的难度差异、黄弹间隔与观察模式的方向标记。
const sample = (t, level) => {
  const ice = [], gold = [];
  patternAt(t, level, (kind, ...point) => {
    if (kind === 'gold') gold.push(point);
    else ice.push([kind, ...point]);
  });
  return { ice, gold };
};
for (let frame = 0; frame / 60 < flight('Easy').clear; frame++) {
  const t = frame / 60;
  const easy = sample(t, 'Easy');
  const normal = sample(t, 'Normal');
  assert.equal(easy.gold.length, 0);
  if (t >= iceBeat.start) assert.ok(easy.ice.length && normal.ice.length);
  assert.equal(normal.gold.length % 5, 0);
  if (!normal.gold.length) continue;
  const angles = fanAnglesAt(t);
  assert.equal(angles.length, 5);
  assert.ok(Math.abs(angles[4] - angles[0] - Math.PI / 3) < 1e-9);
  normal.gold.slice(-5).forEach(([x, y], i) => {
    const r = Math.hypot(x - stage.x, y - stage.y);
    assert.ok(Math.abs(x - stage.x - Math.sin(angles[i]) * r) < 1e-8);
    assert.ok(Math.abs(y - stage.y - Math.cos(angles[i]) * r) < 1e-8);
  });
}

// 手工读出两张攻略截图里的蓝弹中心，检查内外两列、两侧落差和交叉前的位置。
// https://yusagi-tourerv.hatenablog.com/entry/2023/02/15/182453
// 原图可动区左上角 (32, 16)，尺寸 384 × 448。对应时刻是按形状配准的估计值。
function checkLayout(t, points) {
  const { ice } = sample(openingSeconds(t, 'Normal'), 'Normal');
  for (const [x, y] of points) {
    const gap = Math.min(...ice.map(([, u, v]) =>
      Math.hypot(u * 384 / stage.width + 32 - x, v * 448 / stage.height + 16 - y)));
    assert.ok(gap < 8, `蓝弹偏离参考点 (${x}, ${y}) @ ${t} s，误差 ${gap.toFixed(1)} px`);
  }
}
checkLayout(3.4, [[96, 266], [115, 239], [126, 210], [39, 234], [50, 210],
  [357, 291], [335, 260], [322, 224], [411, 255], [398, 226]]);
checkLayout(5.65, [[164, 181], [179, 201], [196, 230], [203, 289], [193, 322],
  [180, 355], [159, 390], [112, 236], [135, 274], [134, 322], [105, 373], [82, 395]]);

// 不同走位会改变方位，比较同一张截图里两波黄弹离发射点的径向距离。
const { gold } = sample(openingSeconds(3.4, 'Normal'), 'Normal');
assert.equal(gold.length, 10);
for (const [i, [x, y]] of gold.entries()) {
  const radius = Math.hypot(x - stage.x, y - stage.y) * 384 / stage.width;
  assert.ok(Math.abs(radius - (i < 5 ? 332 : 144)) < 5);
}

for (const [level, ways] of [['Hard', 8], ['Lunatic', 13]]) {
  const { ice } = sample(iceBeat.start + 0.2, level);
  assert.equal(ice.length, ways * 3);
  const first = hailWaveAt(iceBeat.start, level);
  for (const [i, angle] of first.angles.entries()) {
    let last = 0;
    for (const [, x, y] of ice.slice(i * 3, i * 3 + 3)) {
      const r = Math.hypot(x - stage.x, y - stage.y);
      assert.ok(r > last);
      assert.ok(Math.abs(x - stage.x - r * Math.cos(angle)) < 1e-8);
      assert.ok(Math.abs(y - stage.y - r * Math.sin(angle)) < 1e-8);
      last = r;
    }
  }
  for (let round = 0; round < 6; round++) {
    const start = iceBeat.start + openingPeriod(level) * round;
    const end = hailWaveAt(start + openingPeriod(level) - 0.01, level);
    assert.equal(end.index, 7);
    assert.equal(end.angles.length, ways + round);
    assert.deepEqual(end.origin, bossAt(start, level));
    assert.notDeepEqual(end.origin, bossAt(start + openingPeriod(level), level));
    const next = hailWaveAt(start + openingPeriod(level) + 0.1, level);
    assert.ok(Math.hypot(next.vx, next.vy) > Math.hypot(end.vx, end.vy));
  }
}

// 两段录像中可动区宽约 330 px。用可辨认的弹心比对起手扇角与三层间距。
// 以第一波的图形对齐，时间是演示内的秒数，未使用视频时间作为精确帧号。
const videoScale = 330 / stage.width;
function checkHailFrame(level, time, points, tolerance) {
  const { ice } = sample(openingSeconds(time,level), level);
  for (const [x, y] of points) {
    const i = ice.findIndex(([, u, v]) => Math.hypot(u * videoScale - x, v * videoScale - y) <= tolerance);
    assert.ok(i >= 0, `${level} @ ${time}s 缺少参考点 (${x}, ${y})`);
    ice.splice(i, 1);
  }
}
// BV19JVZ6QEjn 04:40–04:41，左上、右下射线及第一束折转。
checkHailFrame('Hard', 0.79, [[80, 46], [100, 53], [119, 59], [211, 88], [231, 94],
  [250, 100], [86, 114], [105, 104], [123, 95], [145, 138], [206, 152]], 5);
checkHailFrame('Hard', 1.35, [[121, 243], [133, 205], [145, 167], [255, 233],
  [236, 196], [218, 161], [19, 158], [54, 139], [89, 120]], 10);
// BV1dfvRBPE3S 04:07 左侧水平射线与右侧上下分开的两束。
checkHailFrame('Lunatic', 0.78, [[119, 73], [99, 73], [80, 72], [210, 62], [229, 57],
  [249, 53], [90, 33], [108, 43], [125, 52], [229, 89], [248, 94]], 5);
