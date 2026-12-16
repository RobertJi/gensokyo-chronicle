import { extraSamples } from './measuredExtra.ts';
import { maze } from './measured.ts';
import { type Script, type Hue, center, pi, tau, inField, towards, polar, rainbow } from './chart.ts';

// https://wikiwiki.jp/thk/紅/EX 与 https://game-logbook.com/touhou_eosd-clear/
export const stoneColors: Hue[] = ['blue', 'red', 'green', 'gold', 'silver'];
export const stone = (t: number, i: number) => polar(center, t * 0.91 + i * tau / 5, 66);
export const labyrinth = { x: 216, y: 248 };


export function extra(c: Script) {
  const { no, id, ring, shoot, repeat, spread, motion, target, fan, random } = c;
  if (id === 'EX1') {
    repeat(1.13, (t, i, p) => {
      const fixed = i % 5 === 4, q = target(t);
      for (const side of [-1, 1]) {
        for (let j = 0; j < 12; j++) {
          const a = pi / 2 + side * (0.08 + j * 0.111);
          const dist = 84 + 15 * j + 41 * Math.sin(0.89 * j + i);
          const from = polar(p, a, dist * 0.72);
          const turn = fixed ? pi / 2 : towards(from, q) + side * 0.09 * (j % 5 - 2);
          const col = rainbow[j % 7];
          shoot(t, p, a, dist, col, 'gem', 7, 0.72);
          shoot(t + 0.72, from, turn, 0, col, 'gem', 7, 0.32);
          shoot(t + 1.04, from, turn, 115 + 7 * j, col, 'gem', 7);
        }
      }
    });
    return;
  }
  if (id === 'EX2') {
    motion(() => ({ x: 216, y: 210 }));
    repeat(0.97, (t, i, p) => {
      for (let j = 0; j < 6; j++) {
        const a = i * 0.54 + j * pi / 3;
        shoot(t, p, a, 128, 'red', 'orb', 14);
        for (let k = 1; k < 18; k++) {
          const q = polar(p, a, k * 19.2);
          if (!inField(q)) break;
          const s = t + k * 0.15, turn = a + 1.5 * Math.sin(k * 0.58 + i);
          shoot(s, q, turn, 0, 'rose', 'orb', 4, 0.69);
          shoot(s + 0.69, q, turn, 65 + 43 * random(), 'red', 'orb', 4);
        }
      }
    });
    return;
  }
  if (id === 'EX3') {
    repeat(4.6, (t, i, p) => {
      for (let k = 0; k < 4; k++) ring(t + k * 0.12, p, 31, i + 0.043 * k, 161, 'red', 'orb', 5.5);
      const q = target(t + 1.91);
      for (const sign of [-1, 1]) for (let j = -8; j <= 8; j++) {
        const x = q.x + j * 24;
        const from = { x, y: sign < 0 ? q.y - 148 - 24 * Math.cos(j) : 495 };
        if (!inField(from)) continue;
        const a = -sign * pi / 2 + 0.25 * Math.sin(i + j);
        const s = t + 2.06 + (sign < 0 ? 0 : 0.42) + Math.abs(j) * 0.045;
        shoot(s, from, a, 0, rainbow[(j + 8) % 7], 'gem', 7, 0.39);
        shoot(s + 0.39, from, a, 139 + 24 * random(), rainbow[(j + 8) % 7], 'gem', 7);
      }
    });
    return;
  }
  const sample = extraSamples[no];
  if (sample) return sample(c);
  switch (no) {
    case 54:
      repeat((c.clip?.period ?? 1.96) / 2, (t, i) => {
        const q = target(t);
        stoneColors.forEach((color, j) => {
          const p = stone(t, j);
          if (j === 0) fan(t, p, 5, towards(p, q), 0.25, 175, color, 'grain', 6);
          else if (j === 1) for (const v of [94, 116]) ring(t, p, 11, random() * tau, v, color, 'flame', 6);
          else for (let k = 0; k < 10; k++) {
            const a = j === 3 ? towards(p, q) + spread(1.9) : k * tau / 10 + i * 0.25;
            const r = polar(p, a, 81);
            shoot(t, p, a, 108, color, 'orb', 5, 0.75);
            if (!inField(r)) continue;
            const turn = j === 2 ? 2.04 + spread(0.5) : j === 3 ? random() * tau : towards(r, target(t + 0.75));
            shoot(t + 0.75, r, turn, 105, color, 'orb', 5);
          }
        });
      });
      break;
    case 59: return maze(c);
    case 63: {
      // 耐久示意分为诱导和边缘包围两段。没有目标、血条或纸鹤射击。
      repeat(0.81, (t, i) => {
        const p = target(t);
        for (let k = 0; k < 3; k++) ring(t + 0.72 + k * 0.18, p, 11 + k, i + 0.18 * k, 76 + k * 22, k === 0 ? 'silver' : 'blue', 'orb', 4.4);
        shoot(t + 0.24, p, 0, 0, 'silver', 'orb', 7, 0.48);
      }, 0.3, 13);
      const colors: Hue[] = ['red', 'blue', 'green', 'orange', 'gold'];
      repeat(1.74, (t, i) => {
        for (let j = 0; j < 48; j++) {
          const a = tau * j / 48 + i * 0.25;
          const from = polar(labyrinth, a, 313);
          for (let k = 0; k < 3; k++) shoot(t + 0.14 * k, from, a + pi + 0.29 * Math.sin(4 * a + i), 105 + i % 5 * 8, colors[i % 5], 'orb', 4.7);
        }
      }, 14.6);
      break;
    }
    default: throw new Error('未定义的 Extra 演示 ' + id);
  }
}
