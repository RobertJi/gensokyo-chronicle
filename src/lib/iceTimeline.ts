import { createHailstorm, type HailLevel } from './hailstorm.ts';

export const levels = ['Easy', 'Normal', 'Hard', 'Lunatic'] as const;
export type IceLevel = typeof levels[number];
export const isHail = (level: IceLevel): level is HailLevel => level === 'Hard' || level === 'Lunatic';

// 只依赖时间的轨迹。播放、拖动进度和离线验算使用同一套坐标。
export const stage = { width: 432, height: 504, x: 216, y: 94.5 };
export const replayDuration = 18;
// 以第一轮开始为起点，略去符卡宣言。下列时序为录像与截图的近似值。
// Normal https://www.bilibili.com/video/BV1NW41147DH/?t=285
// Easy https://www.bilibili.com/video/BV1cTeNzXERv/?t=150
export const iceBeat = { start: 0.35, interval: 4.5 };
const hail = {
  Hard: createHailstorm('Hard', stage, iceBeat),
  Lunatic: createHailstorm('Lunatic', stage, iceBeat),
};
export const bossAt = (t: number, level: IceLevel) =>
  isHail(level) ? hail[level].bossAt(t) : { x: stage.x, y: stage.y };
export const hailWaveAt = (t: number, level: HailLevel) => hail[level].waveAt(t);
const { width, height, x: x0, y: y0 } = stage;
const unit = width / 384;
export const front = { x: x0, y: 159, radius: 19 };
// 取绘制轮廓的外接圆，不计柔光。
export const bulletRadius = { ice: 8.5, gold: 8.4, hail: 7.9 };

// 时间（秒）、相对中轴的横向偏移、纵坐标。各档有独立的示范路线。
type Point = [number, number, number];
const easyPath: Point[] = [
  [0, 0, 450], [0.62, 0, 350], [1.9, 0, front.y],
];
// 中下段小幅引开黄弹，从左侧两列之间上穿，再退回中线附近。
const sidestep: Point[] = [
  [0, -22, 310], [0.55, 0, 334], [1.05, 0, 341], [1.57, 2, 331],
  [2, -18, 325], [2.4, -57, 321], [2.8, -62, 282], [3.25, -46, 258],
  [3.7, -23, 286], [4.1, -14, 317],
];
const normalPath: Point[] = [
  [0, 0, 462], [1.2, 10, 401], [2.45, -36, 396], [3.15, -36, 322],
];
export const dodgeStart = 3.5;
for (let start = dodgeStart; start < replayDuration; start += iceBeat.interval) {
  for (const [time, x, y] of sidestep) normalPath.push([start + time, x, y]);
}

const routes: Record<IceLevel, Point[]> = {
  Easy: easyPath,
  Normal: normalPath,
  Hard: [
    [0, 0, 376], [2.8, 8, 440], [4.2, 56, 432], [4.8, 80, 416], [5.8, 80, 384],
    [6.8, 72, 408], [7.8, 64, 448], [10.4, 64, 456], [11, 64, 432], [11.8, 48, 440],
    [12, 64, 424], [13.2, 16, 456], [13.6, 0, 440], [14.2, 24, 432],
  ],
  Lunatic: [
    [0, 0, 328], [1.6, 0, 424], [2.8, 8, 456], [4.2, 40, 456], [5.2, 24, 456],
    [5.6, 56, 432], [6.6, 48, 400], [7.2, 64, 400], [7.6, 56, 400], [8.6, 72, 432],
    [9, 64, 448], [9.4, 64, 432], [10.4, 8, 440], [10.8, 24, 424], [11.2, 24, 408],
    [11.8, 24, 432], [12.2, 8, 448], [13, 32, 472], [13.4, 16, 448], [13.6, 24, 432],
    [14, 8, 416], [14.4, -16, 424],
  ],
};

export function craneAt(seconds: number, level: IceLevel) {
  const route = routes[level];
  const i = route.findIndex(([t]) => t >= seconds);
  if (i <= 0) {
    const [, x, y] = route[i === 0 ? 0 : route.length - 1];
    return { x: x0 + x, y };
  }
  const [start, x, y] = route[i - 1];
  const [end, u, v] = route[i];
  const p = (seconds - start) / (end - start);
  const f = p * p * (3 - 2 * p);
  return { x: x0 + x + (u - x) * f, y: y + (v - y) * f };
}

// 纸鹤每次发出一对光羽。最后一对到达时才算收取，拖动时间轴时不累计伤害。
function planFlight(level: IceLevel) {
  const volleys = Array.from({ length: 91 }, (_, i) => {
    const start = 0.25 + i * 0.15;
    const { x, y } = craneAt(start, level);
    // 用到达时的人偶位置反算光羽的飞行时间，换位时也能命中。
    let hit = start;
    for (let i = 0; i < 5; i++) {
      const target = bossAt(hit, level);
      hit = start + Math.hypot(x - target.x, y - 14 - (target.y + 24)) / 800;
    }
    const target = bossAt(hit, level);
    return { x, y: y - 14, start, hit, endX: target.x, endY: target.y + 24 };
  });
  return { volleys, clear: volleys[volleys.length - 1].hit };
}

const plans = new Map(levels.map((level) => [level, planFlight(level)] as const));
export const flight = (level: IceLevel) => plans.get(level)!;

type Paint = (kind: keyof typeof bulletRadius, x: number, y: number, angle: number, scale: number) => void;
// 中下段路线前三波相隔较远，自机上移后第四波更紧。只拟合这条路线。
const sprays = Array.from({ length: Math.ceil(replayDuration / iceBeat.interval) }, (_, wave) =>
  [0.85, 2.1, 3.35, 3.8].map((delay) => iceBeat.start + wave * iceBeat.interval + delay)
).flat();

// 观察模式只隐藏纸鹤。弹幕和引导线都用通关路线在发射瞬间的坐标。
const fans = sprays.map((start) => {
  const { x, y } = craneAt(start, 'Normal');
  const aim = Math.atan2(x - x0, y - y0);
  return { start, angles: [-2, -1, 0, 1, 2].map((i) => aim + i * Math.PI / 12) };
});

export function fanAnglesAt(seconds: number) {
  return (fans.findLast(({ start }) => start <= seconds) ?? fans[0]).angles;
}

// 参照 https://yusagi-tourerv.hatenablog.com/entry/2023/02/15/182453
// 从水平略向上扫到斜下，同批蓝弹沿同一条射线分层，在各自半径处折转约直角。
// 转向后沿切线直行。先发的落在外侧，后发的在中线交叉。
const rows = Array.from({ length: 11 }, (_, i) => {
  const angle = -0.16 + i * 0.1;
  return {
    start: i * 0.3, travel: 1.05 + i * 7 / 60,
    angle, cos: Math.cos(angle), sin: Math.sin(angle),
  };
});
const distances = [1, 1.75, 2.5];
const sides = [-1, 1];

function blueWave(age: number, normal: boolean, paint: Paint) {
  const inner = (normal ? 101 : 94) * unit;
  for (const { start, travel, angle, cos, sin } of rows) {
    const t = age - start;
    if (t < 0) break;
    const turned = t >= travel;
    const distance = inner * Math.min(1, t / travel);
    for (const factor of distances) {
      const r = distance * factor;
      // 外层有些弹在折转前已经飞出画面，不能再从边缘折回。
      if (r * cos > x0 + 10) continue;
      for (const side of sides) {
        const fall = turned ? (t - travel) * (side < 0 ? 92 : 104) * unit : 0;
        const x = x0 + side * (r * cos - fall * sin);
        const y = y0 + r * sin + fall * cos;
        if (x < -10 || x > width + 10 || y > height + 10) continue;
        paint('ice', x, y, side * (angle - (turned ? 0 : Math.PI / 2)), Math.min(1, t * 12));
      }
    }
  }
}

export function patternAt(seconds: number, level: IceLevel, paint: Paint) {
  if (isHail(level)) {
    hail[level].patternAt(seconds, (x, y, angle, scale) => paint('hail', x, y, angle, scale));
    return;
  }
  const normal = level === 'Normal';
  for (let wave = 0; wave * iceBeat.interval + iceBeat.start <= seconds; wave++) {
    const age = seconds - (wave * iceBeat.interval + iceBeat.start);
    if (age < 10) blueWave(age, normal, paint);
  }
  if (!normal) return;
  for (const { start, angles } of fans) {
    const age = seconds - start;
    const r = age * 150 * unit;
    if (r < 0 || r > 550) continue;
    for (const a of angles) {
      paint('gold', x0 + r * Math.sin(a), y0 + r * Math.cos(a), 0, Math.min(1, age * 7));
    }
  }
}
