import { type Script, pi, inField, towards, polar, rainbow } from './chart.ts';

// 《新典》追加的三张。原版 64 张在 cards/。
// https://game-logbook.com/touhou_eosd-clear/
export function extra(c: Script) {
  const { id, ring, shoot, repeat, motion, target, random } = c;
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
  throw new Error('未定义的演示 ' + id);
}
