import type { Motif } from '../data/types';

// 每张符卡一幅小图：按符名生成的抽象弹幕纹样。
// 纯装饰，取意而已，不是游戏里弹幕的复原。

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(1);
const dot = (x: number, y: number, r: number, o = 1) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${o.toFixed(2)}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, w = 1, o = 1) =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width="${w}" opacity="${o.toFixed(2)}"/>`;

export function patternSvg(seed: string, motif: Motif, color: string): string {
  const r = rng(seed);
  const S = 200;
  const c = S / 2;
  const dots: string[] = [];
  const lines: string[] = [];
  const TAU = Math.PI * 2;

  switch (motif) {
    case 'ring': {
      const rings = 3 + Math.floor(r() * 2);
      for (let k = 1; k <= rings; k++) {
        const n = 10 + k * 6;
        const rad = 14 + k * (78 / rings);
        const off = r() * TAU;
        for (let i = 0; i < n; i++) {
          const a = off + (i / n) * TAU;
          dots.push(dot(c + Math.cos(a) * rad, c + Math.sin(a) * rad, 2 + k * 0.5, 0.45 + 0.55 * (k / rings)));
        }
      }
      break;
    }
    case 'spiral': {
      const arms = 4 + Math.floor(r() * 3);
      const twist = 1.6 + r() * 1.4;
      for (let a = 0; a < arms; a++) {
        for (let i = 0; i < 16; i++) {
          const t = i / 15;
          const ang = (a / arms) * TAU + t * twist;
          const rad = 10 + t * 84;
          dots.push(dot(c + Math.cos(ang) * rad, c + Math.sin(ang) * rad, 1.6 + t * 3, 0.35 + t * 0.65));
        }
      }
      break;
    }
    case 'fan': {
      const fans = 3;
      for (let k = 0; k < fans; k++) {
        const dir = Math.PI / 2 + (k - 1) * 0.9;
        const n = 9;
        for (let j = 1; j <= 4; j++) {
          for (let i = 0; i < n; i++) {
            const a = dir + (i - (n - 1) / 2) * 0.09;
            const rad = 18 + j * 22;
            dots.push(dot(c + Math.cos(a) * rad, 28 + Math.sin(a) * rad, 1.8 + j * 0.4, 0.3 + j * 0.17));
          }
        }
      }
      break;
    }
    case 'rain': {
      for (let i = 0; i < 70; i++) {
        const x = 8 + r() * 184;
        const y = 8 + r() * 184;
        const len = 5 + r() * 10;
        const slant = (r() - 0.5) * 5;
        lines.push(line(x, y, x + slant, y + len, 2.2, 0.35 + r() * 0.65));
      }
      break;
    }
    case 'star': {
      const p = (i: number, rad: number, off = -Math.PI / 2) => [c + Math.cos(off + (i / 6) * TAU) * rad, c + Math.sin(off + (i / 6) * TAU) * rad];
      for (let i = 0; i < 6; i++) {
        const [x1, y1] = p(i, 84);
        const [x2, y2] = p(i + 2, 84);
        lines.push(line(x1, y1, x2, y2, 1.4, 0.8));
        dots.push(dot(x1, y1, 4.5, 1));
      }
      for (let i = 0; i < 28; i++) {
        const a = r() * TAU;
        const rad = 12 + r() * 60;
        dots.push(dot(c + Math.cos(a) * rad, c + Math.sin(a) * rad, 1.6 + r() * 1.6, 0.5));
      }
      break;
    }
    case 'cage': {
      for (let i = 0; i <= 6; i++) {
        const t = 22 + i * 26;
        for (let j = 0; j <= 12; j++) {
          const s = 22 + j * 13;
          dots.push(dot(t, s, 1.9, 0.65));
          dots.push(dot(s, t, 1.9, 0.65));
        }
      }
      dots.push(dot(c + (r() - 0.5) * 40, c + (r() - 0.5) * 40, 9, 0.95));
      break;
    }
    case 'cross': {
      const rot = r() * 0.6;
      for (const [cx, cy] of [[c - 34, c - 20], [c + 34, c + 20]]) {
        for (let k = 0; k < 4; k++) {
          const a = rot + (k / 4) * TAU;
          lines.push(line(cx, cy, cx + Math.cos(a) * 120, cy + Math.sin(a) * 120, 2.4, 0.75));
        }
        dots.push(dot(cx, cy, 5, 1));
      }
      for (let i = 0; i < 26; i++) dots.push(dot(10 + r() * 180, 10 + r() * 180, 1.8, 0.45));
      break;
    }
    case 'burst': {
      for (let i = 0; i < 90; i++) {
        const a = r() * TAU;
        const rad = Math.pow(r(), 0.6) * 90;
        dots.push(dot(c + Math.cos(a) * rad, c + Math.sin(a) * rad, 1.4 + r() * 3.4, 0.3 + r() * 0.7));
      }
      break;
    }
    case 'wave': {
      for (let k = 0; k < 5; k++) {
        const rad = 20 + k * 22;
        const ox = c + (k % 2 ? 26 : -26);
        const n = 14 + k * 7;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU;
          dots.push(dot(ox + Math.cos(a) * rad, c + Math.sin(a) * rad, 2.1, 0.3 + k * 0.14));
        }
      }
      break;
    }
    case 'knives': {
      for (let i = 0; i < 34; i++) {
        const x = 14 + r() * 172;
        const y = 14 + r() * 172;
        const a = Math.atan2(c + 40 - y, c - x) + (r() - 0.5) * 0.5;
        const len = 11;
        lines.push(line(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len, 2.6, 0.5 + r() * 0.5));
        dots.push(dot(x, y, 1.5, 0.9));
      }
      break;
    }
    case 'beam': {
      const tilt = (r() - 0.5) * 0.5;
      for (let k = -1; k <= 1; k++) {
        const x = c + k * 46;
        lines.push(line(x - Math.sin(tilt) * 100, 0, x + Math.sin(tilt) * 100, S, k === 0 ? 14 : 4, k === 0 ? 0.85 : 0.5));
      }
      for (let i = 0; i < 40; i++) dots.push(dot(10 + r() * 180, 10 + r() * 180, 1.4 + r() * 2, 0.5));
      break;
    }
    case 'maze': {
      for (let k = 1; k <= 5; k++) {
        const rad = k * 17;
        const n = 12 + k * 8;
        const gap = Math.floor(r() * n);
        for (let i = 0; i < n; i++) {
          const d = Math.min(Math.abs(i - gap), n - Math.abs(i - gap));
          if (d < 2 + Math.floor(k / 3)) continue;
          const a = (i / n) * TAU;
          dots.push(dot(c + Math.cos(a) * rad, c + Math.sin(a) * rad, 2.6, 0.4 + k * 0.12));
        }
      }
      break;
    }
  }

  return `<svg viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g fill="${color}">${dots.join('')}</g><g stroke="${color}" stroke-linecap="round">${lines.join('')}</g></svg>`;
}
