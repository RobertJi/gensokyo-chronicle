import { along, clamp, polar, towards, tau, pi, rainbow, type Script, type Path, type XY, type Hue } from './chart.ts';

// 录像里的游戏区域为 384 × 448。这里用该坐标系记录测量结果，进入图鉴时才缩放。
const unit = 432 / 384;
const deg = Math.PI / 180;
const field = (x: number, y: number) => ({ x: x * unit, y: y * unit });

// 「彩虹の風鈴」按颜色同时发射。由四段录像中同半径的米弹反推各色路数，
// 顺时针 48 步再逆时针 48 步。这里只循环发射角，美铃与已发出的弹都不复位。
const chimeWays = [
  [2, 1, 1, 2, 1, 3, 2],
  [2, 3, 4, 2, 4, 3, 2],
  [2, 3, 4, 2, 6, 3, 2],
  [2, 3, 4, 2, 8, 3, 2],
];
// 首轮每 8 批的相对秒数。Easy 原片帧速波动较大，按每 4 批取时。
const chimeTimes = [
  [.244, .697, 1.149, 1.597, 2.083, 2.586, 3.09, 3.601, 4.06, 4.535, 5.067, 5.598, 6.132,
    6.665, 7.173, 7.611, 8.086, 8.612, 9.129, 9.629, 10.138, 10.623, 11.081, 11.524, 11.971],
  [.255, 1.197, 2.136, 3.047, 3.975, 4.911, 5.848, 6.785, 7.724, 8.662, 9.6, 10.505, 11.444],
  [.226, 1.175, 2.112, 3.042, 3.977, 4.923, 5.856, 6.789, 7.734, 8.672, 9.607, 10.56, 11.508],
  [.266, 1.159, 2.057, 2.951, 3.845, 4.739, 5.632, 6.528, 7.426, 8.325, 9.235, 10.134, 11.03],
];

export function windChime(c: Script) {
  const d = c.d, times = chimeTimes[d], last = times.length - 1;
  const stride = 96 / last;
  function clock(t: number) {
    const j = times.findIndex(mark => mark > t);
    // 延伸段沿用整个往返的平均节奏，避免重放原片中的卡顿。
    const i = j < 0 ? last : Math.max(0, j - 1);
    const rate = j < 0 ? 96 / (times[last] - times[0]) : stride / (times[i + 1] - times[i]);
    return { row: i * stride + (t - times[i]) * rate, rate };
  }
  const originY = (row: number) => (d === 0 ? 63.2 : 66) + .56 * Math.max(0, row);
  c.motion(t => field(192, originY(clock(t).row)));
  const spacing = d === 0 ? 19.1 : 21.7, slowSpacing = 13.83;
  const maxAge = Math.ceil(Math.hypot(192 + 7, 448 + 7) / (d >= 2 ? slowSpacing : spacing));
  const waves = Array.from({ length: 96 }, (_, i) => {
    const turn = (48 - Math.abs(i - 48)) * 7.5;
    const rays: { angle: number; color: Hue; step: number; dx: number; dy: number }[] = [];
    function emit(color: Hue, ways: number, start: number, step = spacing) {
      for (let j = 0; j < ways; j++) {
        const angle = start * deg + tau * j / ways;
        rays.push({ angle, color, step, dx: step * Math.cos(angle), dy: step * Math.sin(angle) });
      }
    }
    rainbow.forEach((color, k) => emit(color, chimeWays[d][k], 50.1 + 6.5 * k + turn));
    if (d >= 2) {
      emit('green', 4, 84.55 - turn);
      emit('cyan', 4, 91.05 - turn);
      emit('cyan', chimeWays[d][4], 76.1 + turn, slowSpacing);
    }
    return rays;
  });
  c.effects.push((t, paint) => {
    const { row, rate } = clock(t);
    // 同一时钟决定发射批次和离开弹源后的距离。早先的弹保持原发射点和方向。
    for (let n = Math.max(0, Math.ceil(row - maxAge)); n <= row; n++) {
      const age = row - n, y0 = originY(n);
      for (const ray of waves[n % waves.length]) {
        const x = 192 + age * ray.dx, y = y0 + age * ray.dy;
        if (x < -7 || x > 391 || y < -7 || y > 455) continue;
        paint('grain', ray.color, 5.6, x * unit, y * unit, ray.angle, ray.step * rate * unit, 0, 1.4);
      }
    }
  });
}

const slow = (u: number) => 1 - (1 - clamp(u)) ** 2;
function track(c: Script, path: Path, period: number) {
  // 实测位移结束后先平滑归位，重复已有的换位节奏。
  const loop = [...path, [period, path[0][1], path[0][2]]];
  c.motion(t => {
    const p = along(loop, t % period);
    return field(p.x, p.y);
  });
}

export function moonlight(c: Script) {
  const hard = c.rank === 'Hard';
  track(c, hard ? [[0,192,84], [3.08,192,84], [3.8,204,110], [4.45,228,132],
    [5.1,240,132], [5.75,242,132], [6.5,242,132]] :
    [[0,192,84], [3.47,192,84], [3.64,187,74], [4.18,166,44], [4.3,166,44]], hard ? 10.8 : 5.4);
  const first = hard ? 0.55 : 0.31;
  c.repeat(hard ? 0.65 : 25 / 60, (t, _, p) => {
    c.ring(t, p, hard ? 42 : 48, towards(p, c.target(t)), (hard ? 153 : 173.4) * unit, 'violet', 'orb', 4.2);
  }, first);

  // 预告、展开、匀角速收拢、缩窄。下一束从换位后的位置开始。
  c.repeat(5.4, (start, _, p) => {
    c.effects.push((t, paint) => {
      const dt = t - start;
      if (dt < 0 || dt >= 2.68) return;
      const a = Math.max(10.2, 67 - Math.max(0, dt - 0.38) * 27.4) * deg;
      const width = 16.5 * unit * clamp(Math.min((dt - 0.05) / 0.53, (2.68 - dt) / 0.25));
      for (const side of [-1, 1]) {
        paint(dt < 0.08 ? 'guide' : 'beam', 'blue', width || 1, p.x, p.y, pi / 2 + side * a, 0, 640, 1);
      }
    });
  }, 0);
}

// 同一难度的后续轮次也会换位和改变弹数。每组记录圆心轨迹、折向半径、
// 蓝绿红三色每侧的路数和两列的起始相位（度）。
type Cross = {
  path: Path, radii: number[], ways: number[], phase: number[][], arc: number, speed: number,
  // 两轮蓝弧末端的折向点。只标定展开的形状，折向后要看本站纸鹤的走位。
  tips: [number, number][],
};
const crosses: Cross[] = [
  {
    path: [[0,192,84],[2.88,192,84],[3.55,257,98],[4.55,315,110],[5.4,248,89],
      [8.49,248,89],[9.12,263,45],[10.13,269,45],[11.1,211,51]],
    radii: [87.3,87.3,87.3], ways: [14,14,14,14,14,14,14], arc: 11, speed: 180,
    tips: [[150,131],[342,152],[203,128],[377,166],[175,92],[345,77],[183,78],[346,86]],
    phase: [[8.6,-6.5],[-8.2,6],[4.1,-10.8],[9.2,-6.2],[-10.7,3.5],[1.6,12],[.9,11.6]],
  },
  {
    path: [[0,192,84],[2.88,192,84],[3.54,225,132],[4.58,255,139],[5.4,268,76],
      [8.48,268,76],[9.15,218,131],[10.1,195,140],[11.1,222,83]],
    radii: [100.8,102.7,102.7], ways: [20,20,20,21,21,21,21,21,21], arc: 15, speed: 180,
    tips: [[114,162],[325,175],[136,157],[338,184],[138,147],[321,147],[108,190],[295,138]],
    phase: [[-5.8,.9],[-2.9,8.7],[-5.1,2],[1.3,7.6],[5.3,-.5],[-.3,5.7],[-7.6,-4.5],[8,7],[0,5]],
  },
  {
    path: [[0,192,84],[2.88,192,84],[3.54,146,128],[4.5,112,134],[5.4,124,75],
      [8.48,124,75],[9.3,196,104],[10.2,240,127],[11.1,173,102]],
    radii: [99.1,100.7,102.7], ways: [32,24,32,32,24,32,33,25], arc: 17, speed: 234,
    tips: [[69,165],[239,138],[36,197],[209,150],[60,112],[280,165],[112,126],[317,179]],
    phase: [[1.5,3.6],[1.5,-4.7],[-.8,1.3],[4.8,-4.4],[-6.8,1.8],[.5,2.5],[1,1.5],[-.8,-2.4]],
  },
  {
    path: [[0,192,84],[2.88,192,84],[3.55,133,57],[4.5,94,43],[5.4,127,83],
      [8.48,127,83],[9.3,206,82],[10.25,238,87]],
    radii: [107.7,107.6], ways: [34,34,34,34,34,34], arc: 19, speed: 240,
    tips: [[53,114],[233,55],[8,103],[199,47],[59,109],[308,123],[115,96],[342,132]],
    phase: [[1,-5],[5.3,1.3],[.9,-5],[4,-2.2],[3.2,-.8],[.6,5]],
  },
];

// 先减速展开，再沿切线交叉。减速段按绝对时间计算，直线段进入通用粒子表。
function opening(c: Script, t: number, p: XY, angle: number, radius: number, delay: number,
  color: Hue, round = false) {
  const r = round ? 6.6 : 7.4;
  c.effects.push((now, paint) => {
    if (now < t || now >= t + delay) return;
    const u = (now - t) / delay, q = polar(p, angle, radius * slow(u));
    paint(round ? 'orb' : 'grain', color, r, q.x, q.y, angle, 2 * radius * (1 - u) / delay, 0, 1);
  });
  return polar(p, angle, radius);
}

export function demarcation(c: Script) {
  const cfg = crosses[c.d];
  // 前两次换位有完整的四道蓝弧，第三次只量到了起手。随后沿用这两组换位。
  const hold = cfg.path.at(-1)!;
  const loop = [[2.88, hold[1], hold[2]], ...cfg.path.filter(([t]) => t > 2.88)];
  c.motion(t => {
    const p = t < 11.2 ? along(cfg.path, t) : along(loop, t % 11.2);
    return field(p.x,p.y);
  });
  const colors: Hue[] = ['blue', 'green', 'red'];
  const dt = [0.999, 1, 1.0025, 1][c.d];
  c.repeat(5.6 * dt, (start, wave, p) => {
    colors.forEach((color, row) => {
      const t = start + row * dt;
      if (t >= c.clear) return;
      const key = wave * 3 + row < cfg.ways.length ? wave * 3 + row : (wave % 2) * 3 + row;
      const ways = cfg.ways[key], delay = (c.d === 3 ? 0.774 : 0.767) * dt;
      const outer = cfg.radii[wave] ?? cfg.radii[wave % 2];
      for (const radius of c.d === 3 ? [outer, 73.7] : [outer]) {
        for (const side of [-1, 1]) for (let j = 0; j < ways; j++) {
          const a = tau * j / ways + deg * cfg.phase[key][side < 0 ? 0 : 1];
          const from = opening(c, t, p, a, radius * unit, delay, color);
          c.shoot(t + delay, from, a + side * pi / 2, 90 * unit / dt, color, 'grain', 7.4);
        }
      }
    });
    // 四道弧左右交替扫出。录像里各弧末端分别约在 4.16、4.56、4.96、5.36 秒折向。
    // 从末颗回推起点，每颗在自己的折向时刻重新瞄准，本站走位会改变后续落点。
    for (let i = 0; i < 4; i++) {
      const end = start + (3.4 + i * .4) * dt;
      const side = i % 2 ? -1 : 1;
      if (end - (cfg.arc - 1) * dt / 60 >= c.clear) break;
      const tip = field(...cfg.tips[(wave % 2) * 4 + i]), base = c.boss(end);
      const edge = towards(base, tip);
      const radius = Math.hypot(tip.x - base.x, tip.y - base.y);
      for (let j = 0; j < cfg.arc; j++) {
        const t = end - j * dt / 60, delay = (46 + j * .6) * dt / 60;
        if (t >= c.clear) continue;
        const origin = c.boss(t);
        const a = edge - side * j * 6 * deg;
        const from = opening(c, t, origin, a, radius, delay, 'blue', true);
        c.shoot(t + delay, from, towards(from, c.target(t + delay)), cfg.speed * unit, 'blue', 'orb', 6.6);
      }
    }
  }, 0);
}

export function flowers(c: Script) {
  const p = field(192, 144);
  c.motion(() => p);
  const d = c.d, ways = [4, 6, 5, 6][d];
  const scarlet = [33, 44, 48, 52][d];
  // Hard 录像第三、四圈相对整秒提早约一帧，保留该片段实测的发射点。
  const hardRings = [0, 2, 3.96, 5.98];
  c.repeat([2.72, 4 / 3, 2, 2][d], (t, i) => {
    const start = d === 2 ? hardRings[i] ?? t : t;
    c.ring(start, p, scarlet, towards(p, c.target(start)), [60, 72, 108, 126][d] * unit, 'red', 'grain', 7);
  }, [0.689, 0.674, 0, 0][d]);
  c.repeat(d === 0 ? 0.102 : 0.1, (t, i) => {
    for (const sign of [-1, 1]) {
      if (c.no === 8) {
        const angle = sign > 0 ? (d ? 15.4 : 15.2) + 6.5 * i : (d ? 55.8 : 18.5) - 7.5 * i;
        c.ring(t, p, ways, angle * deg, (d ? 120 : 108) * unit, 'gold', 'grain', 7.1);
        continue;
      }
      // 卷柏 9 的黄弹在 165.5 处第一次折返，约一秒后再斜穿聚集的弹带。
      const a = (sign * 9 - 0.5) * i * deg;
      for (let j = 0; j < ways; j++) {
        const dir = a + j * tau / ways;
        const turn = opening(c, t, p, dir, 165.5 * unit, 1.1, 'gold');
        const from = opening(c, t + 1.1, turn, dir + pi + sign * pi / 6, 47 * unit, 1.01, 'gold');
        c.shoot(t + 2.11, from, dir + sign * pi / 3, 96 * unit, 'gold', 'grain', 7.4);
      }
    }
  }, 0);
}

export const mazeCenter = field(192, 224);
// 从第一组青米弹到计时原点相差 0.12 秒。各波蓝色圆弹的发射秒、缺口中线角度、内圈速度。
const walls = [
  [.598,111.8,140], [1.231,70,140], [1.863,28.2,139.5], [2.53,2,139.5],
  [3.164,-39.7,139.6], [3.797,-81.6,140.7], [4.464,-107.9,140.8],
  [5.098,-149.7,142.1], [5.764,-176,142.2], [6.398,-217.8,142.3], [7.031,-259.8,142.5],
];
export function gate(t: number) {
  return (111.8 - 57 * (t - .718)) * deg;
}
export function maze(c: Script) {
  c.motion(t => field(192, 84 + 140 * slow(t / .5)));
  // 每轮从上一轮缺口的延长线接上。间歇期保留在途的粒子。
  const period = 7.9;
  c.repeat(period, base => {
    for (const [i, [at, initial, speed]] of walls.entries()) {
      const t = base + at + .12, angle = initial - base*57;
      if (t >= c.clear) break;
      for (let k = 0; k < 3; k++) for (let j = 0; j < 24; j++) {
        const a = angle * deg + (j + 4.5) * tau / 32;
        c.shoot(t, mazeCenter, a, (speed + 32 * k) * unit, 'blue', 'orb', 7.1);
      }
      // 每束四颗，束间隔约 1/30 秒。每圈缺口两侧的束间角度会从 15.56° 扩到 38°。
      // 只有首轮的第一圈随发射点下移。
      const next = walls[i + 1]?.[0] ?? at + .667;
      for (let j = i || base ? 1 : -22; j <= Math.round((next - at) * 30); j++) {
        const s = Math.max(0, t + (j + .5) / 30);
        const a = angle + (j > 0 ? (j - 1) * 15.56 : j * 15.56 - 38.2);
        const v = i < 5 ? 84 : i < 7 ? 86 : 87;
        c.fan(s, c.boss(s), 4, a * deg, 3.68 * deg, v * unit, 'cyan', 'grain', 7);
      }
    }
  }, 0);
}
