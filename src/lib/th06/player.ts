import { type Script, type XY, pi, tau, polar, rainbow, ease, towards } from './chart.ts';

export const user = { x: 216, y: 398 };
export const marks = [{ x: 87, y: 148 }, { x: 216, y: 90 }, { x: 345, y: 148 }];
export const burstAt = 1.55;
// https://wikiwiki.jp/thk/紅/Player 记录了七枚追踪光玉、八向星弹和各自消弹范围。
export function player(c: Script) {
  const { id, effects, repeat, shoot } = c;
  c.motion(() => user);
  const cast: Script['effects'][number] = (time, paint) => {
    const t = time - burstAt;
    if (t < 0 || t > 4.85) return;
    if (id === 'P1') {
      for (let j = 0; j < 7; j++) {
        const a = j * tau / 7 + t * 3.3;
        const src = polar(user, a, 93 * ease(t / 1.1));
        const dest = marks[j % 3], k = ease((t - 1.02 - j * 0.24) / 1.37);
        const p = { x: src.x + (dest.x - src.x) * k, y: src.y + (dest.y - src.y) * k };
        if (k < 1) paint('orb', rainbow[j % 7], 15, p.x, p.y, towards(p, dest), 150, 0, 1);
        else {
          const fade = (t - 2.39 - j * 0.24) / 0.55;
          if (fade < 1) paint('ring', rainbow[j % 7], 12 + fade * 70, p.x, p.y, 0, 0, 0, 1 - fade);
        }
      }
    } else if (id === 'P2') {
      const k = ease(t / 0.83) * ease((2.83 - t) / 0.5);
      for (let i = 0; i < 4; i++) {
        const a = i * pi / 2;
        paint('beam', 'rose', k * 30, user.x, user.y, a, 0, 449 * k, 1);
        for (let j = 0; j < 9; j++) {
          const p = polar(user, a, k * (j * 50 + 28));
          paint('gem', 'silver', 13, p.x, p.y, a + t, 0, 0, k);
        }
      }
    } else if (id === 'P3') {
      for (let j = 0; j < 23; j++) {
        const dt = t - j * 0.15;
        if (dt < 0) continue;
        for (let k = 0; k < 8; k++) {
          const a = k * tau / 8 + j * 0.21 + dt * 0.46;
          const p = polar(user, a, 170 * dt);
          paint('star', rainbow[(j + k) % 7], 9 + j % 4 * 2, p.x, p.y, a + dt * 3.4, 180, 0, 1);
        }
      }
    } else if (id === 'P4') {
      const k = ease(t / 0.66) * ease((4.63 - t) / 0.7);
      for (let j = 0; j < 7; j++) {
        const r = (7 - j) * k;
        paint('beam', rainbow[j], 7.5 * r, user.x, user.y, -pi / 2, 0, 470, 1);
        for (const sign of [-1, 1]) paint('beam', rainbow[j], 2.9 * r, user.x, user.y,
          -pi / 2 + sign * (0.032 * r + 0.015 * Math.sin(t * 14)), 0, 470, 1);
      }
      paint('beam', 'silver', 27 * k, user.x, user.y, -pi / 2, 0, 470, 1);
    }
  };
  effects.push(cast);

  // 先算出每颗背景弹消失的时刻，回拖时不会重新出现已经消掉的弹。
  const field: { x: number, y: number, a: number, t: number, end: number }[] = [];
  repeat(0.38, (t, i) => {
    for (const p of marks) for (let j = 0; j < 11; j++) {
      field.push({ ...p, a: 0.16 * i + j * tau / 11, t, end: t + 5 });
    }
  }, 0.1, burstAt);
  for (let f = 0; f < 4 * 60; f++) {
    const dt = f / 60, t = burstAt + dt;
    const areas: { x: number, y: number, r: number }[] = [];
    if (id === 'P1' || id === 'P3') cast(t, (shape, _, r, x, y) => {
      if (x > -90 && x < 522 && y > -90 && y < 594) areas.push({ x, y, r: r + 5 });
    });
    for (const b of field) {
      if (b.end <= t) continue;
      const p = polar(b, b.a, 103 * (t - b.t));
      if (p.y < -6 || p.y > 510 || p.x < -6 || p.x > 438) { b.end = t; continue; }
      const dx = Math.abs(p.x - user.x), dy = user.y - p.y;
      const erased = id === 'P2' ? Math.hypot(dx, dy) <= dt * 620 :
        id === 'P4' ? dy > -20 && dx <= (66 + Math.max(0, dy) * 0.25) * ease(dt / 0.66) :
        areas.some(a => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 <= a.r ** 2);
      if (erased) b.end = t;
    }
  }
  for (const b of field) shoot(b.t, b, b.a, 103, 'violet', 'grain', 5, b.end - b.t);
}
