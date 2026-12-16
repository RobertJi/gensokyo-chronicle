import { createHailstorm, type HailLevel } from './hailstorm.ts';
import { createPattern } from './cirnoPatterns.ts';
import { positionAt, stage, type IceLevel, type Paint, type Point, type Section } from './iceField.ts';
import { replayClear, replayDuration } from './replayTiming.ts';

export { levels, stage, bulletRadius, durationFor, type IceLevel, type Section } from './iceField.ts';
export const isHail = (level: IceLevel): level is HailLevel => level === 'Hard' || level === 'Lunatic';

// 只依赖时间的轨迹。播放、拖动进度和离线验算使用同一套坐标。
export { replayDuration };
// 以第一轮开始为起点，略去符卡宣言。下列时序为录像与截图的近似值。
// Normal https://www.bilibili.com/video/BV1NW41147DH/?t=285
// Easy https://www.bilibili.com/video/BV1cTeNzXERv/?t=150
export const iceBeat = { start: 0.35, interval: 4.5 };
const hail = {
  Hard: createHailstorm('Hard', stage, iceBeat),
  Lunatic: createHailstorm('Lunatic', stage, iceBeat),
};
const patterns = new Map<string, ReturnType<typeof createPattern>>();
function pattern(section: 'freeze' | 'blizzard', level: IceLevel) {
  const key = section + level;
  if (!patterns.has(key)) patterns.set(key, createPattern(section, level, (t) => craneAt(t, level, section)));
  return patterns.get(key)!;
}
export function bossAt(t: number, level: IceLevel, section: Section = 'opening') {
  if (section !== 'opening') return pattern(section, level).bossAt(t);
  return isHail(level) ? hail[level].bossAt(t) : { x: stage.x, y: stage.y };
}
export const hailWaveAt = (t: number, level: HailLevel) => hail[level].waveAt(t);
const { width, height, x: x0, y: y0 } = stage;
const unit = width / 384;
export const front = { x: x0, y: 159, radius: 19 };

// 时间（秒）、相对中轴的横向偏移、纵坐标。各档有独立的示范路线。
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
    [15.9, -16, 440], [16.3, -48, 416], [16.8, -56, 384], [17.1, -40, 400], [18.7, -48, 408],
    [20, -48, 456], [21.8, -24, 464], [22.2, 0, 440], [22.6, -32, 432], [24.5, -24, 416],
    [24.8, -48, 424], [25.6, -32, 408], [26, -40, 416], [26.9, -16, 440], [27.5, -24, 448],
  ],
  Lunatic: [
    [0, 0, 328], [1.6, 0, 424], [2.8, 8, 456], [4.2, 40, 456], [5.2, 24, 456],
    [5.6, 56, 432], [6.6, 48, 400], [7.2, 64, 400], [7.6, 56, 400], [8.6, 72, 432],
    [9, 64, 448], [9.4, 64, 432], [10.4, 8, 440], [10.8, 24, 424], [11.2, 24, 408],
    [11.8, 24, 432], [12.2, 8, 448], [13, 32, 472], [13.4, 16, 448], [13.6, 24, 432],
    [14, 8, 416], [14.4, -16, 424],
    [14.6, -8, 432], [15.3, 0, 456], [15.7, -16, 464], [16, -8, 440], [16.2, -16, 416],
    [17.3, -32, 400], [17.7, -24, 424], [18, -24, 400], [18.4, -24, 400], [19, 8, 432],
    [20.2, 0, 416], [20.6, -24, 416], [21, -32, 384], [22, -8, 392], [22.5, -32, 424],
    [23.9, -24, 440], [24.6, 32, 448], [26.1, 48, 456], [27.5, 40, 472],
  ],
};

// 针对固定弹幕样本的走位。冻结期间沿蓝弹扇面中轴的空隙移动。
const freezeRoutes: Record<IceLevel, Point[]> = {
  Easy: [
    [0, 0, 450], [1.8, 90, 438], [4.6, 90, 438], [8.1, 90, 438], [11.1, 60, 438],
    [12.9, -18, 438], [13.3, -30, 438], [14.6, -36, 450], [15.2, -72, 438], [18.8, -72, 438],
    [20.4, -96, 432], [20.9, -96, 432],
    [22.9, 40, 424], [23.2, 64, 424], [27.5, 64, 424],
  ],
  Normal: [
    [0, 0, 450], [2.7, 54, 438], [4.1, -6, 414], [4.6, -42, 426], [8.1, -42, 426],
    [9.3, -102, 456], [13.3, -36, 438], [14.1, -60, 438], [15.2, -72, 438], [18.8, -72, 438],
    [20, -108, 426], [20.9, -108, 432],
    [21.1, -112, 416], [22.5, -16, 416], [23.6, 0, 440], [23.9, 24, 440], [27.5, 24, 440],
  ],
  Hard: [
    [0, 0, 450], [2, -102, 438], [2.4, -114, 438], [3.9, -78, 438], [4.6, -36, 438],
    [8.1, -36, 438], [9.2, -6, 438], [11, 12, 438], [13, 102, 438], [13.3, 108, 438],
    [14.6, 72, 426], [15.2, 36, 420], [18.8, 36, 420], [20.9, 18, 444],
    [21.8, 16, 424], [23.1, -48, 432], [23.9, -48, 440], [24.4, -80, 424], [24.7, -56, 424],
    [27.5, -40, 424],
  ],
  Lunatic: [
    [0, 0, 450], [2.3, 132, 438], [2.5, 120, 438], [3.2, 126, 438], [4.5, 42, 438],
    [4.6, 30, 438], [8.1, 30, 438], [9.6, -24, 450], [10.6, -30, 456], [13.2, -36, 444],
    [13.6, -24, 444], [14.9, 0, 450], [15.2, 18, 438], [18.8, 18, 438], [19.9, 48, 450],
    [20.5, 48, 438], [20.9, 48, 456],
    [21.3, 48, 424], [25.9, 64, 424], [27.5, 56, 424],
  ],
};
const blizzardRoutes: Record<Exclude<IceLevel, 'Easy'>, Point[]> = {
  Normal: [
    [0, 0, 450], [2.7, 6, 438], [3.8, 54, 438], [4.5, 42, 438], [6.3, 36, 438],
    [8.1, -66, 432], [10.5, -36, 426], [13.6, 24, 432], [14.6, -18, 432],
    [14.7, -8, 448], [14.9, 16, 440], [21.1, 24, 424], [22.2, -64, 424], [24.1, -56, 424],
    [25.5, -16, 424], [26.2, 24, 424], [27.5, 24, 424],
  ],
  Hard: [
    [0, 0, 450], [2.7, -72, 438], [4.8, 54, 462], [5.2, 66, 438], [7.6, 30, 438],
    [8.4, -18, 432], [9.7, -36, 432], [10.4, -30, 432], [12, -60, 432], [14.2, -30, 438],
    [14.6, -18, 438],
    [16.9, 16, 432], [18, -32, 416], [18.8, 8, 432], [20.8, 40, 432], [21.1, 64, 424],
    [22.4, 64, 424], [23.5, 24, 432], [23.8, 32, 424], [24.3, 0, 424], [27.5, 0, 424],
  ],
  Lunatic: [
    [0, 0, 450], [1.2, 42, 438], [5.2, 36, 438], [6.5, -30, 444], [7.1, -36, 444],
    [7.8, -72, 444], [8, -84, 432], [8.5, -78, 390], [9.6, 0, 432], [9.9, 18, 432],
    [10.7, 48, 432], [11.5, 132, 444], [12, 132, 462], [12.2, 114, 462], [13.3, 72, 450],
    [14, 78, 450], [14.6, 36, 444],
    [14.9, 24, 432], [15.5, 72, 424], [17.1, 80, 424], [18.1, 40, 424], [18.7, 0, 416],
    [19.1, 0, 432], [19.3, -8, 424], [20.1, 0, 440], [20.9, -88, 448], [23.3, -64, 424],
    [24.1, -8, 432], [25.3, 0, 424], [26, 56, 424], [27, 40, 416], [27.5, 64, 416],
  ],
};

export function craneAt(seconds: number, level: IceLevel, section: Section = 'opening') {
  if (section === 'freeze') return positionAt(freezeRoutes[level], seconds);
  if (section === 'blizzard') {
    if (level === 'Easy') throw new RangeError('钻石风暴从 Normal 开始');
    return positionAt(blizzardRoutes[level], seconds);
  }
  return positionAt(routes[level], seconds);
}

// 纸鹤每次发出一对光羽。最后一对到达时才算收取，拖动时间轴时不累计伤害。
function planFlight(level: IceLevel, section: Section) {
  const volleys = Array.from({ length: Math.floor((replayClear - .7) / .15) + 1 }, (_, i) => {
    const hit = replayClear - i * .15;
    const target = bossAt(hit, level, section);
    let start = hit;
    for (let j = 0; j < 12; j++) {
      const from = craneAt(start, level, section);
      start = hit - Math.hypot(from.x - target.x, from.y - 14 - (target.y + 24)) / 800;
    }
    const { x, y } = craneAt(start, level, section);
    return { x, y: y - 14, start, hit, endX: target.x, endY: target.y + 24 };
  }).reverse();
  return { volleys, clear: replayClear };
}

const plans = new Map<string, ReturnType<typeof planFlight>>();
export function flight(level: IceLevel, section: Section = 'opening') {
  const key = section + level;
  if (!plans.has(key)) plans.set(key, planFlight(level, section));
  return plans.get(key)!;
}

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

export function patternAt(seconds: number, level: IceLevel, paint: Paint, section: Section = 'opening') {
  if (section !== 'opening') return pattern(section, level).patternAt(seconds, paint);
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
