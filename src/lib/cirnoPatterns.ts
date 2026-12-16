import { reference } from './th06/reference.ts';
import { durationFor, positionAt, stage, type Bullet, type IceLevel, type Paint, type Point } from './iceField.ts';

// 在原来的轨迹时钟上定位冻结、蓝弹和解冻。实机时间来自连续三帧静止亮点与蓝色亮点统计。
// 对照和延伸采用同一分段映射，冻结期间移动的蓝弹、纸鹤和施法动作共用这个时钟。
export const freezeBeat = { start: 0.35, interval: 10.65, stop: 3.55, fan: 4.92, thaw: 8.72 };
const anchor = [0, freezeBeat.stop, freezeBeat.fan, freezeBeat.thaw, freezeBeat.interval];
const recorded = (rank: IceLevel, stop: number, fan: number, thaw: number) =>
  [0, stop, fan, thaw, reference('6', rank)!.period!];
const clocks = {
  Easy: recorded('Easy', 3.35, 4.917, 8.283),
  Normal: recorded('Normal', 3.533, 4.967, 9),
  Hard: recorded('Hard', 3.429, 4.796, 8.763),
  Lunatic: recorded('Lunatic', 3.077, 4.443, 8.377),
};
function remap(t: number, from: number[], to: number[]) {
  const round = Math.floor(t / from[4]);
  const local = t - round * from[4];
  let i = 0;
  while (i < 3 && local + 1e-10 >= from[i+1]) i++;
  const rate = (to[i+1] - to[i]) / (from[i+1] - from[i]);
  const elapsed = Math.abs(local - from[i]) < 1e-10 ? 0 : local - from[i];
  return { time: round * to[4] + to[i] + elapsed * rate, rate };
}
export const freezeClock = (time: number, level: IceLevel) => remap(time, clocks[level], anchor);
export const freezeTime = (time: number, level: IceLevel) => freezeClock(time, level).time;
export const freezePhase = (time: number, level: IceLevel) => freezeTime(time, level) % freezeBeat.interval;
export const freezeSeconds = (time: number, level: IceLevel) => remap(time, anchor, clocks[level]).time;
const freezePaths: Record<IceLevel, Point[]> = {
  Easy: [[0, 0, 94], [1.8, 114, 71], [4.5, 114, 71], [6.6, 80, 148], [10.65, 80, 148],
    [12.5, -16, 85], [15.1, -16, 85], [17.25, -82, 121]],
  Normal: [[0, 0, 94], [1.7, 43, 64], [4.45, 43, 64], [6.6, -91, 68], [10.65, -91, 68],
    [12.8, -28, 143], [15.1, -28, 143], [17.25, -88, 64]],
  Hard: [[0, 0, 94], [1.7, -104, 69], [4.45, -104, 69], [6.6, 4, 135], [10.65, 4, 135],
    [12.6, 96, 75], [15.1, 96, 75], [17.25, 23, 114]],
  Lunatic: [[0, 0, 94], [1.9, 112, 90], [4.45, 112, 90], [6.6, -12, 75], [10.65, -12, 75],
    [12.5, -88, 125], [15.1, -88, 125], [17.25, 61, 82]],
};
const blizzardPaths: Record<Exclude<IceLevel, 'Easy'>, Point[]> = {
  Normal: [[0, 0, 93], [1.7, -48, 74], [3.5, 35, 140], [5.4, 97, 88],
    [7.2, 16, 72], [8.7, -87, 126], [10.2, -30, 70], [12.4, 72, 120], [14.6, -5, 100]],
  Hard: [[0, 0, 90], [1.6, -50, 70], [3, -80, 123], [4.6, -9, 83],
    [6, 84, 125], [7.5, 100, 100], [9, 40, 60], [10.8, -72, 122], [12.5, -96, 65], [14.5, 6, 143]],
  Lunatic: [[0, 26, 110], [1.4, 82, 65], [3, 40, 110], [4.4, -59, 80],
    [5.8, 18, 97], [7, -82, 150], [8.6, -112, 76], [10.2, 8, 104], [11.7, 97, 67],
    [13, 37, 128], [14.5, -53, 92]],
};

const colors = ['red', 'amber', 'green', 'violet'] as const;
type Position = { x: number, y: number };
type Ray = Position & {
  kind: Bullet, start: number, end: number, angle: number, speed: number, vx: number, vy: number,
};

export function createPattern(section: 'freeze' | 'blizzard', level: IceLevel, targetAt: (t: number) => Position) {
  const rays: Ray[] = [];
  let seed = 0x1ce06;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const direction = () => random() * 2 * Math.PI;
  const inside = (x: number, y: number) => x >= -8 && x <= stage.width + 8 && y >= -8 && y <= stage.height + 8;
  function emit(kind: Bullet, { x, y }: Position, start: number, angle: number, speed: number, end = Infinity) {
    const vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
    // 按离开版面的时间裁掉直线段，已飞出的彩弹不会在解冻后飞回来。
    const exitX = vx === 0 ? Infinity : ((vx > 0 ? stage.width + 8 : -8) - x) / vx;
    const exitY = vy === 0 ? Infinity : ((vy > 0 ? stage.height + 8 : -8) - y) / vy;
    rays.push({ kind, x, y, start, end: Math.min(end, start + Math.min(exitX, exitY)), angle, speed, vx, vy });
    return { vx, vy };
  }
  if (section === 'blizzard' && level === 'Easy') throw new RangeError('钻石风暴从 Normal 开始');
  const first = section === 'blizzard' && level !== 'Easy' ? blizzardPaths[level] : freezePaths[level];
  const restart = section === 'freeze' ? freezeBeat.interval * 2 : 14.6;
  const path = first.slice();
  const [end, x, y] = first.at(-1)!;
  if (end < restart) path.push([restart, x, y]);
  for (const [t, x, y] of first.slice(1)) path.push([t + restart, x, y]);
  const bossAt = (t: number) => positionAt(path, t);

  if (section === 'freeze') {
    const count = { Easy: 2, Normal: 3, Hard: 4, Lunatic: 6 }[level];
    const beat = freezeBeat;
    for (let offset = 0; offset < durationFor(section); offset += beat.interval) {
      const stop = offset + beat.stop, thaw = offset + beat.thaw;
      for (let frame = 0; frame < 80; frame++) {
        const start = offset + beat.start + frame / 30;
        const from = bossAt(start);
        for (let i = 0; i < count; i++) {
          const kind = colors[Math.floor(random() * colors.length)];
          const { vx, vy } = emit(kind, from, start, direction(), 105 + random() * 225, stop);
          const x = from.x + vx * (stop - start), y = from.y + vy * (stop - start);
          if (!inside(x, y)) continue;
          emit('frozen', { x, y }, stop, 0, 0, thaw);
          emit('frozen', { x, y }, thaw, direction(), 100 + random() * 70);
        }
      }
      // 实机路数随 Rank 变化。演示取偶数路样本，每波重新以纸鹤的位置为扇面中轴。
      const ways = level === 'Easy' ? 6 : 8;
      for (let wave = 0; wave < 5; wave++) {
        const start = offset + beat.fan + wave * 0.15;
        const from = bossAt(start), target = targetAt(start);
        const aim = Math.atan2(target.y - from.y, target.x - from.x);
        for (let i = 0; i < ways; i++) {
          const angle = aim + (i - (ways - 1) / 2) * Math.PI / 8;
          for (const speed of [195, 225, 255]) emit('blue', from, start, angle, speed);
        }
      }
    }
  } else if (level !== 'Easy') {
    // 同一小束内的针弹有不同初速，离开发射点后沿各自的方向直行。
    const rate = { Normal: 27, Hard: 41, Lunatic: 61 }[level];
    for (let n = 0; n < durationFor(section) * rate; n++) {
      const start = 0.35 + n / rate;
      const from = bossAt(start), angle = direction();
      const count = 1 + Math.floor(3 * random());
      for (let i = 0; i < count; i++) {
        emit('needle', from, start, angle + (random() - 0.5) * 0.24, 70 + random() * 170);
      }
    }
  }
  rays.sort((a, b) => a.start - b.start);
  function patternAt(t: number, paint: Paint) {
    for (const ray of rays) {
      if (ray.start > t) break;
      if (ray.end <= t) continue;
      const age = t - ray.start;
      const scale = ray.kind === 'frozen' ? 1 : Math.min(1, age * 12);
      paint(ray.kind, ray.x + ray.vx * age, ray.y + ray.vy * age, ray.angle - Math.PI / 2, scale, ray.speed);
    }
  }
  return { bossAt, patternAt };
}
