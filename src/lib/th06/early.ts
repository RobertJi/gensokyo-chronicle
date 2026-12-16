import { moonlight, demarcation, flowers } from './measured.ts';
import { type Script, ease, pi, polar, tau, rainbow, towards } from './chart.ts';

// 1、3 面的束数和方向参考 https://wikiwiki.jp/thk/紅/1 与 /3。
// 1、3、8、9 号的测量参数在 measured.ts。夜鸟 Easy 是道中之后第一段通常攻击超时的分支。
export function early(c: Script) {
  const { no, d, shoot, repeat, ring, wander, motion, random, spread, target, boss } = c;
  switch (no) {
    case 1: return moonlight(c);
    case 2: {
      if (d === 0) {
        // Easy 的限时分支没有同档录像，沿用原先的单层示意。
        wander(50, 14, 6.4);
        repeat(1.85, (t, i, p) => {
          const aim = towards(p, target(t));
          for (let j = -11; j <= 11; j++) {
            const s = t + .035 * Math.abs(j);
            shoot(s, boss(s), aim + j * .122, 116 + Math.abs(j)*2, i % 2 ? 'cyan' : 'blue', 'grain', 6.2);
          }
        });
        break;
      }
      // 左右交替的扇列之间没有大停顿，成组发射后才换位。
      const period = c.clip?.period ?? 6.4;
      // 八次蓝、青交替。波内间隔不含停火换位所用的时间。
      const spacing = [0,.529,.526,.52][d];
      const [x, y] = [[192,84],[204,70],[152,114],[145,136]][d];
      motion(t => {
        const shift = ease((t % period - 4.23) / (period - 4.23));
        const mix = Math.floor(t / period) % 2 ? 1-shift : shift;
        return { x: 216 + (x-192) * 1.125 * mix, y: 94.5 + (y-84) * 1.125 * mix };
      });
      repeat(period, (base, _, p) => {
        for (let i = 0; i < 8; i++) {
          const t = base + i * spacing;
          if (t >= c.clear) break;
          const aim = towards(p, target(t));
          const side = i % 2 ? -1 : 1;
          for (let j = 0; j < 17; j++) {
            const angle = aim + side * (11 - j) * .14;
            for (let layer = 0; layer < d; layer++) {
              const speed = (d > 1 ? 249 : 207) - j * 2.9 - layer * (d === 3 ? 48 : 88);
              // 第一段出弹快，穿过中场后扇列逐渐减速。各段在上一段终点衔接。
              const color = i % 2 ? 'cyan' : 'blue';
              let at = t + j * .014, origin = p;
              for (const [length, ratio] of [[.46, 1], [.6, .83], [1.25, .72], [4, .61]]) {
                shoot(at, origin, angle, speed * ratio, color, 'orb', 5.4, length);
                at += length;
                origin = polar(origin, angle, speed * ratio * length);
                if (origin.x < -6 || origin.x > 438 || origin.y < -6 || origin.y > 510) break;
              }
            }
          }
        }
      }, [0,.105,.15,.18][d]);
      break;
    }
    case 3: return demarcation(c);
    case 8: case 9: return flowers(c);
    case 10: {
      motion(t => ({ x: 216, y: 85 + 6 * t }));
      repeat((c.clip?.period ?? 3.185) / 49, (t, i, p) => {
        const direction = Math.floor(i / 49) % 2 ? -1 : 1;
        const k = i % 49, row = Math.floor(k / 7);
        if (k % 7 >= 5) return;
        const angle = pi / 2 + direction * ((k - 23) * 0.012 + 0.14);
        ring(t, p, 6 + d * 2, angle, [148, 204, 198, 202][d], rainbow[row], 'grain', 5.6);
      });
      break;
    }
    case 11: {
      wander(77, 22, c.clip?.period ?? 7);
      // Hard 更密，Lunatic 更快。
      repeat(d === 2 ? 0.06 : 0.08, (t, i, p) => {
        const a = random() * tau;
        for (let j = 0; j < 7; j++) {
          shoot(t, p, a + spread(1.5), (d === 2 ? 113 : 146) + 65 * random(), rainbow[(i + j) % 7], 'grain', 5.3);
        }
      });
      break;
    }
    case 12: case 13: {
      const period = c.clip?.period ?? 7;
      wander(85, 19, period);
      repeat(period / 108, (t, i, p) => {
        for (let j = 0; j < 3 + d; j++) {
          const side = random() < (no === 13 ? 0.68 : 0.5) ? 1 : -1;
          const start = { x: p.x + side * (40 + 150 * random()), y: p.y + spread(95) };
          if (start.x < 0 || start.x > 432) continue;
          shoot(t, start, pi / 2 + side * (0.28 + random() * 0.45), [90, 119, 125, 138][d] + random() * 65,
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
          shoot(t, p, pi / 2 + Math.sin(t * 3.7) * 0.9 + spread(2.9), (red ? 174 : 72) + random() * 61 + d * 2,
            red ? 'red' : rainbow[1 + (i + j) % 6], 'grain', 5);
        }
      });
      break;
    default: throw new Error('未定义的一至三面演示 ' + no);
  }
}
