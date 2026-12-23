import { along, clamp, pi, polar, tau, towards, type Path, type Script, type XY } from '../th06/chart.ts';

// 录像中的场地统一换算到 384 × 448，进入共用播放器时再放大。
const unit = 432 / 384, down = Math.PI / 2, deg = Math.PI / 180;
const at = (x: number, y: number) => ({ x: x * unit, y: y * unit });
const origin = at(192, 112);

function movement(c: Script, period: number, path: Path) {
  c.motion(t => {
    const p = along(path, t % period);
    return at(p.x, p.y);
  });
}

// 霜柱。沿冰雾每隔十二帧留下一个弹源。蓝弹瞄准当时的位置，白弹的偏角逐列改变。
function frost(c: Script) {
  const side = c.d === 2 ? 1 : -1;
  const n = c.d === 2 ? 4 : 8;
  const path: Path = [[0, 192, 128], [.11, 192, 128], [.53, 192 + side * 64, 99],
    [1.27, 192 + side * 64, 99], [1.72, 192 + side * 50, 91], [2.45, 192 + side * 50, 91],
    [2.95, 192, 91], [3.7, 192, 91], [3.84, 192, 91], [4.33, 246, 72],
    [4.97, 246, 72], [5.5, 191, 82], [6.15, 191, 82], [6.8, 192, 128], [7.4, 192, 128]];
  movement(c, 7.4, path);
  c.repeat(7.4, start => {
    for (let i = 0; i < 6; i++) {
      const t = start + (i >= 3 ? 3.7 : 0) + (i % 3) * 7 / 6;
      if (t >= c.clear) break;
      const p = c.boss(t);
      const aim = towards(p, c.target(t));
      const tilt = (i < 3 ? 1 : -1) * (1 + i % 3) * .25;
      for (let j = 0; j < 5; j++) {
        const q = polar(p, aim, j * 31.2 * unit);
        for (const speed of [48, 156]) {
          c.ring(t + j * .2, q, n, aim, speed * unit, 'blue', 'grain', 5.35);
          c.ring(t + j * .2 + .2, q, n, down + tilt, speed * unit, 'silver', 'grain', 5.35);
        }
      }
    }
  }, .03);
}

// 寒符。纵列减速后从同一位置接上两翼。表中是各对青弹展开后的横速和纵速。
const wings = [
  [[20, 73], [53, 90], [94, 74], [135, 43]],
  [[13, 86], [30, 123], [56, 151], [90, 166], [124, 167]],
  [[11, 79], [28, 113], [56, 146], [90, 171], [130, 185]],
  [[10, 76], [27, 109], [51, 139], [81, 162], [117, 171]],
];
export function coldPhase(c: Script, t: number) {
  const first = c.clip!.period!;
  return t < first ? t : (t - first) % 6;
}

function cold(c: Script) {
  const d = c.d, column = wings[d], layers = Math.max(1, d);
  const path = [[0,192,112], [.35,192,112], [.8,232,110], [1.34,232,110],
    [1.85,208,97], [2.36,208,97], [2.85,187,81], [4.5,187,81], [5.75,192,112]];
  const first = c.clip!.period!;
  // 第一轮宣言后有额外的间隔，后续实机的起手相距六秒。
  c.motion(t => {
    const p = along(path, coldPhase(c, t));
    return at(p.x, p.y);
  });
  for (let start = 0; start < c.clear; start += start ? 6 : first) {
    for (let wave = 0; wave < 3; wave++) {
      const t = start + wave;
      if (t >= c.clear) break;
      const p = c.boss(t), a = towards(p, c.target(t));
      const split = .8;
      const depth = 92 * unit;
      const head = polar(p, a, depth);
      c.effects.push((time, paint) => {
        const u = (time - t) / split;
        if (u < 0 || u >= 1) return;
        const dist = depth * (.52 * u + .48 * (1 - (1 - u) ** 5));
        const speed = (depth / split) * (.52 + 2.4 * (1 - u) ** 4);
        for (let j = 0; j <= column.length; j++) {
          const q = polar(p, a, dist * (1 - j * .158));
          paint('orb', 'cyan', j ? 6.1 : 10, q.x, q.y, a, speed * (1 - j * .158), 0, 1);
        }
      });
      c.shoot(t + split, head, a, 60 * unit, 'cyan', 'orb', 10);
      column.forEach(([vx, vy], j) => {
        const base = polar(head, a, -(j + 1) * .158 * depth);
        for (let layer = 0; layer < layers; layer++) {
          const factor = 1 + layer * .138;
          for (const sign of [-1, 1]) c.shoot(t + split, base, a + sign * Math.atan2(vx, vy),
            Math.hypot(vx, vy) * factor * unit, 'cyan', 'orb', 6.35);
        }
      });
    }
    // 雾的移动轨迹同时控制发射位置和底层的雾光。散射方向使用固定随机样本。
    c.repeat(.18, t => {
      const p = fog(t - start);
      for (let j = 0; j < [3, 4, 5, 6][d]; j++) {
        const q = polar(p, c.random() * tau, c.random() * 39);
        c.shoot(t, q, down + c.spread(4.8), (43 + 47 * c.random()) * unit, 'blue', 'orb', 5.8);
      }
    }, start + 1.04, Math.min(start + 5.4, c.clear));
  }
}

function fog(t: number) {
  return polar(origin, pi + (t - 1.16) * 1.56, unit * (62 + 36 * Math.sin(t * 2.4)));
}

// 花之凋零。用单瓣的极坐标控制点画出回弯，再沿同一切线拉出星角。
// 三路米弹从移动的光点出发，离开发射点后不再随花瓣转弯。
const petal: Path = [
  [0,0,4],[.12,58,23],[.25,92,35],[.42,122,48],[.58,143,60],[.7,158,70],
  [.82,166,80],[.94,167,88],[1.08,159,96],[1.22,142,103],[1.36,122,111],
  [1.5,101,115],[1.65,82,114],[1.78,70,111],[1.9,64,104],[1.97,64,97],
];
const drift = [63.3, 74, 81.6, 87, 90.5, 93.2, 95.1, 96.5, 97.6, 98.4, 99.8, 101.1];
const petalPeriod = 11 / 3;
function flowerPoint(s: number, j: number, reverse: boolean) {
  const sign = reverse ? -1 : 1;
  const base = j * tau / 5 + (reverse ? pi : 0);
  if (s < 1.97) {
    const {x: radius, y: angle} = along(petal, s);
    return polar(origin, base + sign * angle * deg, radius * unit);
  }
  const i = (s - 1.97) * 12;
  const x = 58.5 + 3.26 * i + .673 * i * i;
  const y = 26.82 - 8.23 * i - .101 * i * i;
  const end = base + sign * (tau / 5 + Math.atan2(y, x));
  return polar(origin, end, Math.hypot(x,y) * unit);
}

function flower(c: Script) {
  c.motion(() => origin);
  c.repeat(petalPeriod, (t, wave) => {
    const reverse = wave % 2 === 1;
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < drift.length; i++) {
        const s = 1.97 + i / 12;
        const q = flowerPoint(s, j, reverse);
        const a = (drift[i] + 45) * deg + tau / 5;
        const axis = j * tau / 5 + (reverse ? pi - a : a);
        c.fan(t + s, q, 3, axis, pi / 4, (c.d ? 72 : 60) * unit, 'silver', 'grain', 5.45);
        if (c.d === 1) {
          // Normal 的两侧慢弹在约 0.75 秒时相距 36 像素，1.5 秒时交叉。
          for (const sign of [-1, 1]) {
            const angle = axis + sign * down;
            c.effects.push((now, paint) => {
              const u = now - t - s;
              if (u < 0 || u >= 1.5) return;
              const speed = 48 * (1 - u / .75) * unit;
              const r = polar(q, angle, 48 * u * (1 - u / 1.5) * unit);
              paint('grain', 'silver', 5.45, r.x, r.y, angle, speed, 0, 1);
            });
            c.shoot(t + s + 1.5, q, angle + pi, 48 * unit, 'silver', 'grain', 5.45);
          }
        }
      }
    }
    // 第二次起手时，蓝色圆弹从花心追上前一层白弹。
    if (wave % 2) {
      for (let j = 0; j < 3; j++) c.ring(t + 1.05 + j * .11, origin, c.d ? 20 : 16,
        j * .085, (99 + c.d * 12 - j * 14) * unit, 'blue', 'orb', 5.3);
    }
    c.effects.push((now, paint) => {
      const age = now - t;
      if (age <= 0 || age >= 4.04) return;
      const start = Math.max(0, age - Math.min(.76, .32 + .31 * age));
      const end = Math.min(age, 3.39);
      if (start >= end) return;
      // 弧光按弧段相接，渲染和纸鹤的线段距离检测共用每个端点。
      const steps = Math.ceil((end - start) * 33);
      for (let j = 0; j < 5; j++) {
        let p = flowerPoint(start, j, reverse);
        for (let i = 1; i <= steps; i++) {
          const s = start + i / steps * (end - start);
          const q = flowerPoint(s, j, reverse);
          const width = 2.1 * Math.sin(pi * (i - .5) / steps) ** .55;
          paint('beam', 'silver', width, p.x, p.y, towards(p, q), 0, Math.hypot(p.x-q.x,p.y-q.y), 1);
          p = q;
        }
      }
    });
  }, 0);
}

// 波状光。以旋臂的局部切线和法线为基准，分批展开弧形弹列。
// 最后一波在屏幕中央合流，二次起手前仍有第一波的细光束在向下飞。
const rayPeriod = 71 / 6;
const rayWaves = [0, 2.75, 5.52, 8.3];
function rayHead(p: XY, s: number, dir: number) {
  return polar(p, pi + dir * (s - .44) * 2.46, (9 + 45 * s) * unit);
}
function undulation(c: Script) {
  movement(c, rayPeriod, [[0,192,112],[2.45,192,112],[3.18,130,76],[5.14,130,76],
    [5.82,192,64],[7.85,192,64],[8.43,192,112],[rayPeriod,192,112]]);
  c.repeat(rayPeriod, start => {
    rayWaves.forEach((offset, wave) => {
      const t = start + offset;
      const p = c.boss(t);
      for (const sign of wave === 3 ? [1, -1] : [wave === 1 ? -1 : 1]) {
        const rows = wave === 3 ? 2 : 4;
        for (let row = 0; row < rows; row++) {
          for (let i = 0; i < 12; i++) {
            const s = .24 + row * .245 + i * (.129 + row * .012);
            const axis = (-53 + i * (38 - 1.27 * i) - row * 7) * deg;
            const spacing = (4.6 + i * 1.5) * deg;
            for (let j = -2; j <= 2; j++) {
              const a = axis + j * spacing;
              const theta = sign === 1 ? a : pi - a;
              const base = polar(p, theta, (38 - row * 4) * unit);
              const q = polar(base, theta + sign * down, (i * 6 + j * .6) * unit);
              c.shoot(t + s, q, theta, 108 * unit, 'blue', 'grain', 5.25);
            }
          }
        }
        c.effects.push((now, paint) => {
          const age = now - t;
          if (age < 1.39 || age > 4.1) return;
          for (let i = 0; i < 9; i++) {
            const a = (.4 + i * .35) * sign + (sign === 1 ? 0 : pi);
            const u = age - 1.46 - i * .061;
            if (u <= 0) continue;
            const q = polar(p, a + down * sign, -79 * unit);
            const head = (64 * u * u + 162 * u) * unit;
            const len = Math.min(head, (23 + 67 * u) * unit);
            const tail = polar(q, a, head - len);
            paint('beam', 'silver', 2.05, tail.x, tail.y, a, 0, len, 1);
          }
        });
      }
    });
  }, 0);
}

// 桌灵转。五个方向共享一个旋转中心，外圈宽弧与内层五瓣同时展开。
const tableWaves = [0, 145 / 30, 293 / 30];
function turning(c: Script) {
  const period = c.clip!.period!;
  movement(c, period, [[0,192,112],[2.36,192,112],[3.14,128,112],[5.44,128,112],
    [6.64,192,112],[period,192,112]]);
  c.repeat(period, start => {
    for (const [wave, offset] of tableWaves.entries()) {
      const t = start + offset, p = c.boss(t);
      const sign = wave === 1 ? -1 : 1;
      const dart = (s: number, a: number, radius: number, gap: number, v: number) => {
        const q = polar(p, a, radius * unit);
        c.shoot(t + s, q, a + sign * gap, v * unit, 'blue', 'arrow', 5.4);
      };
      for (let arm = 0; arm < 5; arm++) {
        const base = arm * tau / 5;
        dart(0, base, 0, 0, 108);
        for (let j = 0; j < 15; j++) {
          const a = base + sign * (.43 + j * tau / 75);
          dart(.29 + j * .024, a, j * 1.85, .06 * Math.sin(j * .45), 90);
          if (j < 8) dart(.79 + j * .056, base + sign * (.51 + j * .073), 13 + j * 2.2, -.33, 90);
        }
        for (let layer = 0; layer < 2; layer++) {
          for (let j = 0; j < 7; j++) {
            const a = base + sign * (j * .215 - layer * .39);
            const s = .54 + layer * .71 + j * .11;
            const radius = 10 + 9 * layer + 2.1 * j;
            for (const turn of [-1, 1]) {
              dart(s, a, radius, turn * (.2 + layer * .37 + .12 * j), 108);
            }
          }
        }
      }
      // 外圈走远时，切向发射的一层小花仍在内侧交错。
      for (let j = 0; j < 5; j++) {
        for (let i = 0; i < 7; i++) {
          const s = 1.93 + i * .395;
          const a = tau * j / 5 + sign * (i * .63 - .1);
          const q = polar(p, a, (35 + i * 10) * unit);
          c.ring(t + s, q, 5, a + i * .25, (i % 2 ? 90 : 108) * unit, 'blue', 'arrow', 5.4);
        }
      }
      // 一条长光弧从蕾蒂身边甩出，绕着她转一圈半，越转越大，沿途不断放出五瓣小花。
      {
        const tip = (s: number) => polar(p, down + sign * (.17 + 3.2 * (s - 1.56)), unit * (28 + 50 * (s - 1.56)));
        for (let j = 0; j < 44; j++) {
          const s = 1.63 + j * .075;
          const q = tip(s);
          c.ring(t + s, q, 5, sign * j * .29 + down, (j % 2 ? 90 : 108) * unit, 'blue', 'arrow', 5.4);
        }
        c.effects.push((now, paint) => {
          const s = now - t;
          if (s < 1.65 || s > 5.37) return;
          const from = Math.max(1.65, s - .62);
          const to = Math.min(s, 4.87);
          if (from >= to) return;
          let q = tip(from);
          for (let j = 1; j <= 24; j++) {
            const r = tip(from + (to - from) * j / 24);
            paint('beam', 'silver', 2.6 * Math.sin((j - .5) * pi / 24), q.x, q.y,
              towards(q,r), 0, Math.hypot(r.x-q.x,r.y-q.y), 1);
            q = r;
          }
        });
      }
    }
  }, 0);
}

// 雾和光点只指示弹源，不计入碰撞。缩略图与两种播放模式共用相同的坐标。
export function snowLights(c: Script, time: number, light: (p: XY, radius: number, alpha: number) => void) {
  if (c.id === 'th07-3') {
    const t = coldPhase(c, time);
    for (let i = 0; i < 12; i++) {
      const age = t - i * .08;
      if (age < .15 || age > 5.6) continue;
      light(fog(age), 47 + 17 * Math.cos(age * 5), .24 * clamp((5.6 - age) * 2) * (1 - i / 15));
    }
  } else if (c.id === 'th07-1') {
    const t = (time - .03) % 3.7;
    const age = t % (7 / 6);
    if (t >= 0 && t < 3.5) {
      const start = time - age;
      const p = c.boss(start);
      const a = towards(p, c.point(start));
      light(polar(p, a, age * 156 * unit), 36, .8 * clamp((1.16 - age) * 4));
    }
  } else if (c.id === 'th07-7') {
    const wave = Math.floor(time / petalPeriod), age = time % petalPeriod;
    if (age >= 1.86 && age <= 3.22)
      for (let i = 0; i < 5; i++) light(flowerPoint(age, i, !!(wave % 2)), 23, .85);
  } else if (c.id === 'th07-9') {
    const t = time % rayPeriod;
    rayWaves.forEach((offset, i) => {
      const age = t - offset;
      if (age < 0 || age > 2.18) return;
      const p = c.boss(time - age);
      for (const sign of i === 3 ? [1, -1] : [i === 1 ? -1 : 1]) {
        for (let j = 0; j < 9 && age >= j * .046; j++) {
          light(rayHead(p, age - j * .046, sign), 21, .8 * (1 - j / 10) * clamp((2.18 - age) * 3));
        }
      }
    });
  }
}

export function snowfield(c: Script) {
  switch (c.id) {
    case 'th07-1': return frost(c);
    case 'th07-3': return cold(c);
    case 'th07-7': return flower(c);
    case 'th07-9': return undulation(c);
    case 'th07-10': return turning(c);
    default: throw new Error('未登记的妖妖梦符卡 ' + c.id);
  }
}
