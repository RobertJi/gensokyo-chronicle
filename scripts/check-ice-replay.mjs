// node --experimental-strip-types scripts/check-ice-replay.mjs
import assert from 'node:assert/strict';
import {
  bossAt, bulletRadius, craneAt, fanAnglesAt, flight, front, hailWaveAt, iceBeat,
  isHail, levels, patternAt, replayDuration, stage,
} from '../src/lib/iceTimeline.ts';

for (const level of levels) {
  const { volleys, clear } = flight(level);
  assert.ok(clear < replayDuration);
  assert.ok(volleys.every((v, i) => v.hit > v.start && (!i || v.hit > volleys[i - 1].hit)));
  for (const { hit, endX, endY, start, x, y } of volleys) {
    const boss = bossAt(hit, level);
    assert.equal(endX, boss.x);
    assert.equal(endY, boss.y + 24);
    assert.ok(Math.abs((hit - start) * 800 - Math.hypot(endX - x, endY - y)) < 0.01);
  }
  let gap = Infinity;
  let seenGold = false;
  for (let frame = 0; frame <= Math.ceil(clear * 240); frame++) {
    const t = Math.min(frame / 240, clear);
    const p = craneAt(t, level);
    assert.ok(p.x > 16 && p.x < stage.width - 16 && p.y > 16 && p.y < stage.height - 16);
    patternAt(t, level, (kind, x, y, angle, scale) => {
      assert.ok(Number.isFinite(angle));
      assert.equal(kind === 'hail', isHail(level));
      if (kind === 'gold') seenGold = true;
      // 用包住整颗弹的圆验算，纸鹤中心红点半径 3。
      const radius = bulletRadius[kind] * scale;
      if (level === 'Easy') assert.ok(Math.hypot(x - front.x, y - front.y) > radius + front.radius);
      const distance = Math.hypot(x - p.x, y - p.y) - radius - 3;
      assert.ok(distance > 0, `${level} 碰撞 ${kind} @ ${t.toFixed(3)}s`);
      gap = Math.min(gap, distance);
    });
  }
  assert.equal(seenGold, level === 'Normal');
  assert.ok(Number.isFinite(gap));
  console.log(`${level} · 收取 ${clear.toFixed(2)} s · 判定点最小净距 ${gap.toFixed(1)} px`);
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
  const { ice } = sample(t, 'Normal');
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
const { gold } = sample(3.4, 'Normal');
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
  for (let round = 0; round < 3; round++) {
    const start = iceBeat.start + iceBeat.interval * round;
    const end = hailWaveAt(start + iceBeat.interval - 0.01, level);
    assert.equal(end.index, 7);
    assert.equal(end.angles.length, ways + round);
    assert.deepEqual(end.origin, bossAt(start, level));
    assert.notDeepEqual(end.origin, bossAt(start + iceBeat.interval, level));
    const next = hailWaveAt(start + iceBeat.interval + 0.1, level);
    assert.ok(Math.hypot(next.vx, next.vy) > Math.hypot(end.vx, end.vy));
  }
}

// 两段录像中可动区宽约 330 px。用可辨认的弹心比对起手扇角与三层间距。
// 以第一波的图形对齐，时间是演示内的秒数，未使用视频时间作为精确帧号。
const videoScale = 330 / stage.width;
function checkHailFrame(level, time, points, tolerance) {
  const { ice } = sample(time, level);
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
