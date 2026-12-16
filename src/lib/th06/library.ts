import { type Script, type XY, type Hue, inField, pi, tau, polar, towards } from './chart.ts';

// 四面按属性组合，各段取材于 https://wikiwiki.jp/thk/紅/4 及本站的符卡解说。
export function library(c: Script) {
  const { no, d, shoot, ring, repeat, random, spread, boss, wander, fan, effects, beam, target } = c;
  const hard = d >= 2;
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
    repeat(0.13, (t, i) => {
      const dir = Math.floor(i / 18) % 2 ? -1 : 1;
      for (let j = 0; j < lanes; j++) {
        const side = no === 17 ? dir : dir * (j % 2 ? 1 : -1);
        const p = { x: side > 0 ? 2 : 430, y: 35 + j * 36 + 20 * Math.sin(i / 6) };
        const a = pi / 2 - side * (0.83 + 0.18 * Math.cos(i / 7));
        const v = 116 + 14 * d;
        shoot(t, p, a, v, 'green', 'grain', 6, 1.32);
        shoot(t + 1.32, polar(p, a, v * 1.32), a + side * (0.32 + 0.1 * Math.sin(i * 0.35)), v * 1.07, 'green', 'grain', 6);
      }
    });
  }
  function earth(n: number) {
    repeat(0.47, (t, i, p) => {
      for (let j = 0; j < n; j++) {
        const a = pi / 2 + (j - (n - 1) / 2) * 0.102 + Math.sin(t * 3.8) * 0.21;
        const v = 117 + d * 13;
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
      shoot(t + 0.87, polar(q, a, 20.88), a, 136 + d * 10, color, 'orb', 5);
    }
  }
  switch (no) {
    case 15: case 20: case 23:
      fire((no === 15 ? 4 : 7) + d, (no === 23 ? 95 : 115) + d * 10, no === 15 ? 0.14 : 0.115);
      if (no === 23) repeat(0.42, (t, _, p) => ring(t, p, 8 + d, random() * tau, 100 + random() * 42, 'red', 'orb', 10));
      break;
    case 16: case 24:
      repeat(3.6, (t, i, p) => {
        const a = towards(p, target(t));
        const n = no === 16 ? 2 : (d === 2 ? 4 : 6);
        effects.push((time, paint) => {
          for (let j = 0; j < n; j++) {
            const angle = a + (j - (n - 1) / 2) * 0.38 + 0.09 * Math.sin((time - t) * 2 + i);
            beam(time, t + 0.75, t + 2.8, p, angle, 600, 'cyan', 3.5, paint);
          }
        });
      });
      repeat(0.58, (t, i, p) => ring(t, p, 10 + 2 * d, i * 0.22, 86 + d * 9, 'blue', 'orb', 9.5));
      repeat(1.3, (t, i, p) => fan(t, p, 3 + 2 * d, towards(p, target(t)), 0.19, 148 + 6 * d, 'cyan', 'grain', 5));
      break;
    case 17: case 21: case 25:
      wood(no === 17 ? 2 + d : no === 21 ? 3 + d : 5 + d);
      break;
    case 18: case 22: case 26:
      earth((no === 18 ? 9 : 12) + 2 * d);
      repeat(no === 26 ? 0.91 : 1.33, (t, i, p) => {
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
      repeat(0.53, (t, i, p) => {
        const n = d === 2 ? 8 : 10;
        const a = towards(p, target(t)) + 0.17 * Math.cos(i);
        for (let j = 0; j < n; j++) train(t, p, a + tau * j / n, 'silver', 3);
      });
      break;
    case 28:
      earth(7 + d);
      repeat(0.97, (t, i, p) => {
        const a = random() * tau;
        for (const v of [110, 132]) ring(t, p, 8 + d * 4, a, v, 'red', 'flame', 6.7);
      });
      break;
    case 29:
      wood(2 + d);
      fire(4 + d, 115 + d * 9, 0.18);
      break;
    case 30:
      repeat(0.46, (t, i, p) => {
        const a = towards(p, target(t));
        fan(t, p, 4 + 2 * d, a, 0.28, 96 + d * 14, 'blue', 'orb', hard ? 11 : 7);
        ring(t, p, 13 + d * 4, 0.11 * i, 136 + d * 14, 'green', 'grain', 5);
      });
      break;
    case 31:
      repeat(0.28, (t, i, p) => {
        for (const side of [-1, 1]) {
          ring(t, p, [0, 15, 20, 28][d], pi / 2 + side * (0.12 + Math.sin(i / 5) * 0.36),
            108 + d * 10, side > 0 ? 'silver' : 'blue', 'orb', 4.3);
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
          for (let k = 1; k <= 8; k++) shoot(t + k * 0.1, p, a + 0.077 * Math.sin(k + i), 129, 'gold', 'orb', 4);
        }
        ring(t, boss(t), 13 + 4 * d, i * 0.39, 97, 'green', 'grain', 5);
      });
      break;
    default: throw new Error('未定义的四面演示 ' + no);
  }
}
