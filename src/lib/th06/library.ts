import { ease, type Script, type XY, type Hue, inField, pi, tau, polar, towards } from './chart.ts';

// 四面按属性组合，各段取材于 https://wikiwiki.jp/thk/紅/4 及本站的符卡解说。
export function library(c: Script) {
  const { no, d, shoot, ring, repeat, random, spread, boss, wander, fan, effects, beam, target } = c;
  const hard = d >= 2;
  const period = c.clip?.period;
  wander(no === 24 && d === 3 ? 110 : 48, 18, 7.6);

  // 火焰沿弯曲的旋臂飞行，粒子朝向取运动切线。
  function fire(branches: number, speed: number, delay: number) {
    repeat(delay, (t, i, p) => {
      const turn = Math.floor(i / 28) % 2 ? 1 : -1;
      const a = pi / 2 + turn * (i % 28 - 14) * 0.084;
      for (let j = 0; j < branches; j++) {
        const theta = a + tau * j / branches;
        let prev = p;
        for (let k = 1; k <= 24; k++) {
          const next = polar(p, theta + turn * 0.42 * Math.sin(k * 0.28), k * speed * 0.18);
          shoot(t + (k - 1) * 0.18, prev, towards(prev, next), Math.hypot(next.x - prev.x, next.y - prev.y) / 0.18,
            j % 2 ? 'orange' : 'red', 'flame', 7, 0.18);
          if (!inField(next, 7)) break;
          prev = next;
        }
      }
    });
  }
  function wood(lanes: number) {
    // 17 号主层向左下，21 号向右下，25 号两向交叉。初速由连续三帧亮点估计。
    // 同一排从上沿及迎风一侧进入，避免把全部起点挤在左右两条竖线上。
    const left = no === 17;
    const speed = (left ? [109, 121][d] : no === 21 ? [0, 93, 99, 109][d] : no === 29 ? [86, 84, 86, 106][d] : 108) * 1.125;
    repeat(.14, (t, i) => {
      for (let j = 0; j < lanes; j++) {
        const side = left ? -1 : no === 21 ? 1 : (i+j) % 2 ? -1 : 1;
        const theta = .64 + .12 * Math.sin((i+j) * .34) + spread(.11);
        const a = pi / 2 - side * theta;
        const across = ((j + random()) / lanes) * (432 + 280 * Math.tan(theta));
        const x = across < 432 ? across : 432;
        const p = { x: side < 0 ? x : 432 - x, y: 24 + Math.max(0, across-432) / Math.tan(theta) };
        const v = speed * (1 + spread(.14));
        shoot(t, p, a, v, 'green', 'grain', 6, 1.32);
        shoot(t + 1.32, polar(p, a, v * 1.32), a + side * .13 * Math.sin(i * .35), v, 'green', 'grain', 6);
      }
    });
  }
  function earth(n: number) {
    repeat(0.47, (t, i, p) => {
      for (let j = 0; j < n; j++) {
        const a = pi / 2 + (j - (n - 1) / 2) * 0.102 + Math.sin(t * 3.8) * 0.21;
        const v = no === 18 ? [87, 78][d] : no === 22 ? [0, 123, 110, 136][d]
          : no === 28 ? [99, 108, 123, 141][d] : d === 3 ? 120 : 143;
        const k = (313 + 14 * Math.sin(j + t) - p.y) / (Math.sin(a) * v);
        const q = polar(p, a, v * k);
        const col = j % 2 ? 'gold' : 'orange';
        shoot(t, p, a, v, col, 'orb', 4.2, k);
        if (inField(q)) shoot(t + k, q, a + (i % 2 ? 0.47 : -0.47), 0.82 * v, col, 'orb', 4.2);
      }
    });
  }
  function train(t: number, p: XY, a: number, color: Hue, length: number) {
    for (let k = 0; k < length; k++) {
      const q = polar(p, a, 13 * k);
      if (!inField(q)) break;
      shoot(t, q, a, 24, color, 'orb', 5, 0.87);
      shoot(t + 0.87, polar(q, a, 20.88), a, (d === 2 ? 99 : 128), color, 'orb', 5);
    }
  }
  switch (no) {
    case 15: case 20: case 23:
      fire((no === 15 ? 4 : 7) + d, (no === 23 ? 95 + d * 10 : [90, 119, 104, 154][d]), period ? period / 56 : (no === 15 ? .14 : .115));
      if (no === 23) repeat(0.42, (t, _, p) => ring(t, p, 8 + d, random() * tau, 100 + random() * 42, 'red', 'orb', 10));
      break;
    case 16: case 24: {
      // 光束和同心波先行，后半轮才落下成批的水泡。换位时上一轮仍在运动。
      const cycle = period ?? 4.1;
      const speed = [165, 162, 147, 192][d];
      c.motion(t => {
        const phase = t / cycle;
        const wave = Math.floor(phase);
        const here = Math.sin(wave * 1.9), next = Math.sin((wave + 1) * 1.9);
        const x = here + (next - here) * ease((phase - wave - .55) / .32);
        return { x: 216 + (hard ? 100 : 72) * x, y: 94 + x * 12 };
      });
      repeat(cycle, (t, i, p) => {
        const a = towards(p, target(t));
        const n = hard ? (d === 2 ? 4 : 6) : 2;
        effects.push((time, paint) => {
          for (let j = 0; j < n; j++) {
            const side = j < n / 2 ? -1 : 1;
            const offset = side * (.21 + .055 * (j % (n / 2)));
            const angle = a + offset + .055 * Math.sin((time - t) * 3 + j);
            beam(time, t + .64, t + cycle * .68, p, angle, 600, 'cyan', 3.5, paint);
          }
        });
        for (let j = 0; j < 6; j++) {
          const start = t + j * cycle / 14;
          ring(start, p, hard ? 18 : 16 + d * 4, i * .22 + j * .07, speed, 'blue', 'orb', 5.2);
        }
        const count = [10, 12, 11, 13][d];
        for (let j = 0; j < (hard ? 9 : 6); j++) {
          const start = t + cycle * (hard ? .49 : .4) + j * (hard ? .128 : .105);
          fan(start, p, count, a + .05 * Math.sin(i + j), 2.22 / (count - 1),
            speed * (hard ? 1.45 - .052 * j : 1.28 - .072 * j), 'blue', hard ? 'ring' : 'orb', hard ? 14 : 8.5);
        }
      }, .32);
      break;
    }
    case 17: case 21: case 25:
      wood(no === 17 ? 2 + d : no === 21 ? 3 + d : 5 + d);
      break;
    case 18: case 22: case 26:
      earth((no === 18 ? 9 : 12) + 2 * d);
      repeat(no === 26 ? (period ?? 0.91) : 1.33, (t, i, p) => {
        const a = no === 26 ? towards(p, target(t)) : pi / 2 + Math.sin(i) * 0.42;
        fan(t, p, no === 26 ? 5 : 3, a, 0.34, 106 + 12 * d, 'gold', 'orb', 11);
      });
      break;
    case 19:
      repeat(1.23, (t, i, p) => {
        for (let j = 0; j < 8; j++) {
          const a = j * pi / 4 + i * 0.34;
          const q = polar(p, a, 124);
          shoot(t, p, a, 124, 'gold', 'orb', 9, 1);
          if (!inField(q)) continue;
          shoot(t + 1, q, a, 0, 'silver', 'orb', 10, 0.22);
          ring(t + 1.22, q, 8, a, 113, 'gold', 'orb', 5);
        }
      });
      break;
    case 27:
      repeat(period ?? .53, (t, i, p) => {
        const n = d === 2 ? 8 : 10;
        const a = towards(p, target(t)) + 0.17 * Math.cos(i);
        for (let j = 0; j < n; j++) train(t, p, a + tau * j / n, 'silver', 3);
      });
      break;
    case 28:
      earth(7 + d);
      repeat(period ?? .97, (t, i, p) => {
        const a = random() * tau;
        for (let j = 0; j < 4; j++) {
          ring(t + .17 * j, p, 8 + d * 4, a + j * .045, 108 + 5 * j, 'red', 'flame', 6.7);
        }
      });
      break;
    case 29:
      wood(2 + d);
      fire(4 + d, 115 + d * 9, (period ?? .72) / 4);
      break;
    case 30:
      repeat((period ?? 2.3) / 5, (t, i, p) => {
        const a = towards(p, target(t));
        fan(t, p, 4 + 2 * d, a, 0.28, [141, 167, 153, 166][d], 'blue', 'orb', hard ? 11 : 7);
        ring(t, p, 13 + d * 4, 0.11 * i, 136 + d * 14, 'green', 'grain', 5);
      });
      break;
    case 31:
      repeat((period ?? 6.16) / 22, (t, i, p) => {
        // 波列发散后留出短暂的换向空隙。
        if (i % 22 >= 18) return;
        for (const side of [-1, 1]) {
          ring(t, p, [0, 15, 20, 28][d], pi / 2 + side * (0.12 + Math.sin(tau * i / 22) * 0.36),
            [0, 96, 117, 123][d], side > 0 ? 'silver' : 'blue', 'orb', 4.3);
        }
      });
      break;
    case 32:
      repeat(1.1, (t, i, p) => {
        const n = d === 3 ? 3 : d === 0 ? 1 : 2;
        const angle = towards(p, target(t)) + spread(0.45);
        for (let j = 0; j < n; j++) {
          const a = angle + (j - (n - 1) / 2) * 0.65;
          shoot(t, p, a, 139 + d * 11, 'green', 'orb', 15.5);
          for (let k = 1; k <= 8; k++) shoot(t + k * 0.1, p, a + 0.077 * Math.sin(k + i), [136, 104, 136, 153][d], 'gold', 'orb', 4);
        }
        ring(t, boss(t), 13 + 4 * d, i * 0.39, 97, 'green', 'grain', 5);
      });
      break;
    default: throw new Error('未定义的四面演示 ' + no);
  }
}
