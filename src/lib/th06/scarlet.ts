import { type Script, type Hue, type XY, pi, tau, center, ease, towards, polar, inField } from './chart.ts';

// 参考 https://wikiwiki.jp/thk/紅/5 和 /6。预告线不计入弹幕判定。
const hasStop = (n: number) => n >= 35 && n <= 40;
export function stopped(n: number, t: number) {
  if (!hasStop(n)) return false;
  const local = t % 5.2;
  return local >= 1.85 && local < 3.15;
}
// 时停期间，走位与射击的时间不流逝，新布置的刀弹仍按演示进度依次出现。
export function actionTime(n: number, t: number) {
  if (!hasStop(n)) return t;
  return t - Math.floor(t / 5.2) * 1.3 - Math.min(1.3, Math.max(0, t % 5.2 - 1.85));
}
export function wallTime(n: number, t: number) {
  if (!hasStop(n)) return t;
  return t + Math.floor(t / 3.9) * 1.3 + (t % 3.9 > 1.85 ? 1.3 : 0);
}

export function scarlet(c: Script) {
  const { no, d, ring, shoot, random, spread, fan, repeat, wander, motion, target, boss, effects, beam, bounce } = c;
  const high = d >= 2;
  if (no === 33 || no === 34) {
    motion(t => {
      const local = t % 4;
      const dir = Math.floor(t / 4) % 2 ? -1 : 1;
      const dx = local < 1.73 ? ease(local / 1.65) : local < 3.54 ? -1 : 0;
      return { x: 216 + dir * dx * 133, y: 98 + 32 * Math.abs(dx) };
    });
    repeat(4, (start) => {
      for (let j = 0; j < 8; j++) {
        const t = start + 0.18 * j;
        ring(t, boss(t), 11 + 3 * d, j * 0.24, 96 + d * 10, 'red', 'grain', 5);
      }
      for (let j = 0; j < 3; j++) {
        const t = start + 1.86 + j * 0.21, p = boss(t);
        const a = towards(p, target(t));
        fan(t, p, 11, a, 0.14, 158 + d * 15, 'blue', 'dart', 7);
        if (high) fan(t, p, 11, a + 0.07, 0.14, 133 + d * 10, 'violet', 'dart', 6.6);
      }
    }, 0.23);
    return;
  }
  if (no >= 35 && no <= 40) {
    // 在停止时刻把已有的粒子切为三段。复动时保留每一枚的原始坐标。
    const doll = no === 37 || no === 40, clock = no === 36 || no === 39;
    repeat(5.2, (s, i, p) => {
      const stop = s + 1.85, resume = s + 3.15;
      const lead = target(s + 0.35);
      const aim = towards(p, lead);
      function suspend(t: number, a: number, speed: number, hue: Hue, shape: 'dart' | 'orb' | 'grain' | 'flame', r: number) {
        shoot(t, p, a, speed, hue, shape, r, stop - t);
        const q = polar(p, a, speed * (stop - t));
        if (!inField(q, r)) return;
        const turn = clock && high && random() < 0.46 ? spread(1.8) : 0;
        shoot(stop, q, a + turn, 0, hue, shape, r, resume - stop);
        shoot(resume, q, a + turn, speed, hue, shape, r, 3.9);
      }
      if (doll) {
        const n = [3, 4, 9, 15][d];
        for (let k = 0; k < 8; k++) {
          for (let j = 0; j < n; j++) {
            const a = aim + (high ? j * tau / n : (j - (n - 1) / 2) * 0.27) + k * (d === 3 ? 0.009 : 0.025);
            for (let m = 0; m < (high ? 3 : 1); m++) suspend(s + 0.25 + k * 0.11, a, 107 + m * 19, 'blue', 'dart', 6.6);
          }
        }
        const reds = [10, 15, 8, 8][d];
        for (let k = 0; k < reds; k++) {
          const count = high ? d * 2 + 1 : 1;
          for (let j = 0; j < count; j++) {
            const a = aim + (d === 3 ? 0.018 : 0.044) * (k - reds / 2) + (j - (count - 1) / 2) * (d === 3 ? 0.42 : 0.29);
            for (let m = 0; m < (high ? 4 : 1); m++) suspend(s + 1 + k * 0.05, a, 155 + 17 * m, 'red', 'dart', 6.2);
          }
        }
      } else if (clock) {
        if (d) {
          for (const n of d === 3 ? [12, 14] : [d === 1 ? 32 : 12]) {
            for (let j = 0; j < n; j++) suspend(s + (n === 14 ? 1 : 0.64), j * tau / n + i,
              122, high ? 'red' : 'violet', high ? 'flame' : 'grain', high ? 9 : 5);
          }
        }
      } else {
        for (let k = 0; k < 60 + 14 * d; k++) suspend(s + 0.23 + k * 0.01,
          pi / 2 + spread(3.7), 92 + random() * 92, high ? 'red' : 'silver', 'orb', high ? 9 : 4);
      }
      const q = target(stop);
      const n = 33 + 10 * d;
      for (let j = 0; j < n; j++) {
        const from = clock ? { x: 35 + random() * 362, y: q.y - 122 - random() * 203 }
          : doll ? polar(p, random() * tau, 50 + random() * 122)
          : { x: 52 + (j % 9) * 40, y: 85 + Math.floor(j / 9) * 33 };
        if (!inField(from)) continue;
        const aimed = doll ? false : clock ? j % 3 === 0 : high || j % 9 === 4;
        const a = aimed ? towards(from, q) : doll ? random() * tau : pi / 2 + spread(2.4);
        const color = (clock || doll) && !aimed ? 'green' : 'blue';
        const show = stop + 0.12 + j / n * 0.94;
        shoot(show, from, a, 0, color, 'dart', 7, resume - show);
        if (doll && !high) bounce(resume, from, a, 148 + d * 11, color, 'dart', 7);
        else shoot(resume, from, a, 137 + d * 13 + random() * 26, color, 'dart', 7, 3.9);
      }
    }, 0);
    return;
  }

  if (no === 41) {
    repeat(0.032, (t, i, p) => {
      for (let j = 0; j < 2 + d; j++) {
        const a = tau * random();
        shoot(t, polar(p, a, 31), a, 93 + 164 * random(), j ? 'blue' : 'cyan', 'orb', 5);
      }
    });
    return;
  }

  wander(42, 11, 8.7);
  // 大弹（或旋转的蓝色梭形弹）逐点留下停滞的小弹，再统一放散。
  function trails(t: number, p: XY, n: number, phase: number, blade: boolean, reflect: boolean, randomize: boolean) {
    for (let j = 0; j < n; j++) {
      const a = phase + tau * j / n;
      const speed = blade ? 157 : 125;
      const r = blade ? 8 : n > 36 ? 7 : 11;
      if (reflect) bounce(t, p, a, speed, 'red', 'orb', r);
      else shoot(t, p, a, speed, blade ? 'blue' : 'red', blade ? 'dart' : 'orb', r);
      const release = t + 2.45;
      for (let k = 1; k <= 10; k++) {
        const s = k * 0.21, q = polar(p, a, speed * s);
        if (!inField(q)) break;
        const angle = randomize ? tau * random() : a + Math.sin(k / 3) * 0.87;
        const color = k % 2 ? 'red' : 'rose';
        shoot(t + s, q, angle, 0, color, 'orb', 4, release - t - s);
        shoot(release, q, angle, 78 + random() * 57, color, 'orb', 4);
      }
    }
  }
  switch (no) {
    case 42: case 47:
      motion(() => center);
      repeat(4.3, (t, i, p) => {
        effects.push((time, paint) => {
          for (let j = 0; j < 6; j++) {
            const a = j * pi / 3 + pi / 2 + i * 0.4;
            const node = polar(p, a, 96);
            // 两个三角形的边越过顶点继续延伸。
            const angle = towards(node, polar(p, a + 2 * pi / 3, 96));
            beam(time, t + 0.77, t + 3.65, polar(node, angle, -540), angle, 1080, 'blue', 4, paint);
          }
        });
      });
      repeat(0.47, (t, i, p) => {
        ring(t, p, 12 + 2 * d, 0.16 * i, 104 + d * 9, 'blue', high ? 'orb' : 'ring', high ? 8 : 5);
        if (i % 2 === 0) ring(t, p, 9 + d, -0.23 * i, 83, 'red', 'orb', high ? 12 : 6);
      });
      break;
    case 43: case 48:
      repeat(1.45, (t, i, p) => {
        const offset = random() * tau;
        for (let k = 0; k < 4; k++) {
          const s = t + k * 0.113;
          ring(s, p, high ? 16 : 24, offset + 0.05 * k, 126, 'red', high ? 'dart' : 'orb', high ? 6 : 4);
          const n = high ? d === 2 ? 12 : 32 : 16;
          for (let j = 0; j < n; j++) {
            const a = -offset + j * tau / n;
            if (high) bounce(s, p, a, 144 + d * 7, 'violet', 'grain', 5);
            else {
              let prev = p;
              for (let b = 1; b <= 17; b++) {
                const next = polar(p, a, 19 * b);
                next.y += 1.9 * b * b;
                shoot(s + (b - 1) * 0.2, prev, towards(prev, next), 5 * Math.hypot(next.x - prev.x, next.y - prev.y), 'red', 'grain', 5, 0.2);
                if (!inField(next)) break;
                prev = next;
              }
            }
          }
        }
      });
      break;
    case 44: case 49:
      repeat(2.78, (t, i, p) => trails(t, p, high ? 16 + 2 * d : 13 + i, i * 0.35, !high, false, high));
      break;
    case 45: case 50: {
      function cluster(t: number, p: XY, a: number) {
        shoot(t, p, a, 184, 'red', 'orb', 13);
        for (let k = 0; k < 12 + d * 2; k++) {
          shoot(t, p, a + spread(0.42), 114 + 62 * random(), k % 2 ? 'red' : 'rose', 'orb', k % 4 ? 4.1 : 7);
        }
      }
      if (!high) repeat(0.98, (t, i, p) => {
        const a = towards(p, target(t)), n = i % 5 === 2 ? 3 : 5;
        for (let j = 0; j < n; j++) cluster(t, p, a + (j - (n - 1) / 2) * pi / 4);
      });
      else repeat(3.85, (t, i, p) => {
        const n = i % 2 ? 3 : 5, dir = i % 2 ? -1 : 1;
        const a = towards(p, target(t));
        for (let j = 0; j < 25 + n; j++) {
          const s = t + j * (d === 3 ? 0.092 : 0.107);
          cluster(s, boss(s), a + dir * Math.max(0, j - n + 1) * tau / 25);
        }
      });
      break;
    }
    case 46: case 51:
      repeat(3.87, (t, i, p) => trails(t, p, !high ? 16 : i % 2 ? 18 + d * 3 : 56, i * 0.42, false, !high, i % 2 === 0));
      break;
    default: throw new Error('未定义的五至六面演示 ' + no);
  }
}
