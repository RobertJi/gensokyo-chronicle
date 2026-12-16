import { moonlight, demarcation, flowers } from './measured.ts';
import { type Script, pi, tau, rainbow, towards } from './chart.ts';

// 1、3 面的束数和方向参考 https://wikiwiki.jp/thk/紅/1 与 /3。
// 1、3、8、9 号的测量参数在 measured.ts。夜鸟 Easy 是道中之后第一段通常攻击超时的分支。
export function early(c: Script) {
  const { no, d, shoot, repeat, ring, wander, motion, random, spread, target, boss } = c;
  switch (no) {
    case 1: return moonlight(c);
    case 2: {
      wander(50, 14, 6.4);
      repeat([1.85, 1.45, 1.37, 1.32][d], (t, i, p) => {
        const a = towards(p, target(t));
        for (let row = 0; row < Math.max(1, d); row++) {
          for (let j = -11; j <= 11; j++) {
            const delay = 0.035 * Math.abs(j) + row * 0.12;
            shoot(t + delay, boss(t + delay), a + j * (d ? 0.092 : 0.122), 116 + 12 * d + Math.abs(j) * 2,
              i % 2 ? 'cyan' : 'blue', 'grain', 6.2);
          }
        }
      });
      break;
    }
    case 3: return demarcation(c);
    case 8: case 9: return flowers(c);
    case 10: {
      motion(t => ({ x: 216, y: 85 + 6 * t }));
      repeat(0.065, (t, i, p) => {
        const direction = Math.floor(i / 49) % 2 ? -1 : 1;
        const k = i % 49, row = Math.floor(k / 7);
        if (k % 7 >= 5) return;
        const angle = pi / 2 + direction * ((k - 23) * 0.012 + 0.14);
        ring(t, p, 6 + d * 2, angle, 113 + d * 13, rainbow[row], 'grain', 5.6);
      });
      break;
    }
    case 11: {
      wander(77, 22, 7);
      // Hard 更密，Lunatic 更快。
      repeat(d === 2 ? 0.06 : 0.08, (t, i, p) => {
        const a = random() * tau;
        for (let j = 0; j < 7; j++) {
          shoot(t, p, a + spread(1.5), (d === 2 ? 88 : 146) + 65 * random(), rainbow[(i + j) % 7], 'grain', 5.3);
        }
      });
      break;
    }
    case 12: case 13: {
      wander(85, 19, 7);
      repeat(0.065, (t, i, p) => {
        for (let j = 0; j < 3 + d; j++) {
          const side = random() < (no === 13 ? 0.68 : 0.5) ? 1 : -1;
          const start = { x: p.x + side * (40 + 150 * random()), y: p.y + spread(95) };
          if (start.x < 0 || start.x > 432) continue;
          shoot(t, start, pi / 2 + side * (0.28 + random() * 0.45), 100 + d * 15 + random() * 65,
            rainbow[(Math.floor(i / 6) + j) % 7], 'grain', 5.5);
        }
      });
      break;
    }
    case 14:
      wander(61, 18, 5.3);
      repeat(0.04, (t, i, p) => {
        for (let j = 0; j < 3 + d; j++) {
          const red = j === 0 || (d === 3 && j === 1);
          shoot(t, p, pi / 2 + Math.sin(t * 3.7) * 0.9 + spread(2.9), (red ? 190 : 80) + random() * 89 + d * 8,
            red ? 'red' : rainbow[1 + (i + j) % 6], 'grain', 5);
        }
      });
      break;
    default: throw new Error('未定义的一至三面演示 ' + no);
  }
}
