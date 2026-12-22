import { reference } from './reference.ts';
import { replayClear, replayDuration } from '../replayTiming.ts';
import { early } from './early.ts';
import { library } from './library.ts';
import { scarlet } from './scarlet.ts';
import { extra } from './extra.ts';
import { player } from './player.ts';
import { boundaries } from '../th07/boundaries.ts';
import { shikigami } from '../th07/shikigami.ts';
import { blossoming } from '../th07/blossoming.ts';
import { swordplay } from '../th07/netherworld.ts';
import { ensemble } from '../th07/ensemble.ts';
import { puppetry } from '../th07/puppetry.ts';
import { mayohiga } from '../th07/mayohiga.ts';
import { snowfield } from '../th07/snowfield.ts';

export const names = ['Easy', 'Normal', 'Hard', 'Lunatic', 'Extra', 'Phantom', 'Bomb', 'Phantasm', 'LastWord', 'OverDrive'] as const;
export type Rank = typeof names[number];
export type XY = { x: number, y: number };
export type Path = number[][]; // 秒、横坐标、纵坐标
export type Shape = 'orb' | 'grain' | 'dart' | 'flame' | 'gem' | 'star' | 'ring' | 'beam' | 'guide' | 'arrow' | 'note' | 'needle' | 'butterfly';
export type Hue = 'red' | 'rose' | 'violet' | 'blue' | 'cyan' | 'green' | 'gold' | 'orange' | 'silver';
export type Brush = (shape: Shape, color: Hue, r: number, x: number, y: number, angle: number,
  speed: number, length: number, scale: number, age?: number) => void;
export const pi = Math.PI, tau = pi * 2;
export const rainbow: Hue[] = ['red', 'orange', 'gold', 'green', 'cyan', 'blue', 'violet'];
export const polar = (p: XY, a: number, d: number) => ({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d });
export const towards = (p: XY, q: XY) => Math.atan2(q.y - p.y, q.x - p.x);
export const center = { x: 216, y: 105 };
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const inField = (p: XY, pad = 0) => p.x >= -pad && p.x <= 432 + pad && p.y >= -pad && p.y <= 504 + pad;

export function along(path: Path, t: number): XY {
  let lo=0, hi=path.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(path[mid][0]<t)lo=mid+1;
    else hi=mid;
  }
  const i=lo===path.length?-1:lo;
  const [, x, y] = path[i < 0 ? path.length - 1 : i];
  if (i <= 0) return { x, y };
  const [s, a, b] = path[i - 1];
  const f = (t - s) / (path[i][0] - s);
  return { x: a + f * (x - a), y: b + f * (y - b) };
}

type Particle = XY & { start: number, end: number, shape: Shape, color: Hue, r: number,
  angle: number, speed: number, vx: number, vy: number };
export type Script = ReturnType<typeof timeline>;

// 这是可来回定位的几何示意。时间和速度使用演示坐标，不依赖帧率或播放模式。
// 不改动弹道来迁就纸鹤。瞄准弹只读它们各自发射瞬间的位置。
export function timeline(id: string, rank: Rank, path: Path, oneShot?: {duration:number, clear:number}) {
  const no = Number(id) || 0; // 自机和新典追加符卡只通过字符串 id 区分
  const d = names.indexOf(rank);
  const bomb = rank === 'Bomb';
  const survival = no === 63 || id === 'th07-113' || id === 'th07-127' || id === 'th07-139' || id === 'th07-141';
  const clip = reference(id, rank);
  const duration = oneShot?.duration ?? (bomb ? 8 : replayDuration);
  const clear = oneShot?.clear ?? (bomb ? 7 : replayClear);
  const sample = new Set<number>();
  const point = (t: number) => along(path, t);
  const target = (t: number) => { sample.add(t); return point(t); };
  const rays: Particle[][] = Array.from({ length: duration }, () => []);
  const effects: ((t: number, paint: Brush) => void)[] = [];
  // 用符卡与演示难度固定序列。绝对时间定位时无需重新生成。
  let seed = [...id + rank].reduce((n, c) => Math.imul(n, 31) + c.charCodeAt(0), 606);
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const spread = (a: number) => (random() - 0.5) * a;
  let move = (_t: number): XY => center;
  const boss = (t: number) => move(t);
  function motion(fn: (t: number) => XY) { move = fn; }
  function wander(w: number, h: number, cycle: number) {
    motion(t => ({ x: 216 + w * Math.sin(t * tau / cycle), y: 96 + h * (1 - Math.cos(t * 1.65)) }));
  }
  function repeat(period: number, fn: (t: number, i: number, p: XY) => void, start = 0.4, end = clear) {
    for (let i = 0; start + i * period < end; i++) {
      const t = start + i * period;
      fn(t, i, boss(t));
    }
  }
  function shoot(t: number, p: XY, a: number, speed: number, color: Hue, shape: Shape = 'orb', r = 5, life = 12) {
    if (t >= clear || life <= 0) return;
    const vx = Math.cos(a) * speed, vy = Math.sin(a) * speed;
    const end = Math.min(clear + 0.1, t + life,
      vx === 0 ? Infinity : t + ((vx > 0 ? 432 + r : -r) - p.x) / vx,
      vy === 0 ? Infinity : t + ((vy > 0 ? 504 + r : -r) - p.y) / vy);
    const obj = { x: p.x, y: p.y, start: t, end, shape, color, r, angle: a, speed, vx, vy };
    for (let b = Math.floor(t); b <= Math.floor(end); b++) rays[b]?.push(obj);
  }
  function ring(t: number, p: XY, n: number, a: number, speed: number, color: Hue, shape: Shape = 'orb', r = 5, life = 12) {
    for (let j = 0; j < n; j++) shoot(t, p, a + j * tau / n, speed, color, shape, r, life);
  }
  function fan(t: number, p: XY, n: number, a: number, step: number, speed: number, color: Hue, shape: Shape = 'orb', r = 5) {
    for (let j = 0; j < n; j++) shoot(t, p, a + (j - (n - 1) / 2) * step, speed, color, shape, r);
  }
  function bounce(t: number, p: XY, a: number, speed: number, color: Hue, shape: Shape, r: number, times = 1) {
    for (let j = 0; j <= times; j++) {
      const dx = Math.cos(a), dy = Math.sin(a);
      const side = ((dx > 0 ? 432 : 0) - p.x) / dx;
      const top = dy < 0 ? -p.y / dy : Infinity;
      const distance = Math.min(side, top);
      if (j === times || p.y + distance * dy >= 504 || !Number.isFinite(distance)) {
        shoot(t, p, a, speed, color, shape, r);
        break;
      }
      shoot(t, p, a, speed, color, shape, r, distance / speed);
      p = polar(p, a, distance);
      a = side < top ? pi - a : -a;
      t += distance / speed;
    }
  }
  function beam(t: number, start: number, end: number, p: XY, angle: number, length: number,
    color: Hue, width: number, paint: Brush, warn = 0.6) {
    if (t < start - warn || t > end) return;
    const live = t >= start;
    const r = live ? width * clamp(Math.min(t - start, end - t) * 7) : 1;
    paint(live ? 'beam' : 'guide', color, r, p.x, p.y, angle, 0, length, 1);
  }
  function visit(t: number, paint: Brush) {
    for (const fn of effects) fn(t, paint);
    for (const b of rays[Math.floor(t)] ?? []) {
      if (t < b.start || t >= b.end) continue;
      const age = t - b.start, x = b.x + age * b.vx, y = b.y + age * b.vy;
      if (x < -b.r || x > 432 + b.r || y < -b.r || y > 504 + b.r) continue;
      paint(b.shape, b.color, b.r, x, y, b.angle, b.speed, 0, 1, age);
    }
  }
  return { no, id, d, rank, bomb, survival, clip, duration, clear, singlePass: !!oneShot, boss, motion, wander, point, sample, target, effects,
    random, spread, shoot, ring, fan, bounce, beam, repeat, visit };
}

export function makeChart(id: string, rank: Rank, path: Path, oneShot?: {duration:number,clear:number}) {
  const chart = timeline(id, rank, path, oneShot);
  const n = chart.no;
  if (id.startsWith('th07-') && Number(id.slice(5)) >= 131) boundaries(chart);
  else if (id.startsWith('th07-') && Number(id.slice(5)) >= 119) shikigami(chart);
  else if (id.startsWith('th07-') && Number(id.slice(5)) >= 93) blossoming(chart);
  else if (id.startsWith('th07-') && Number(id.slice(5)) >= 69) swordplay(chart);
  else if (id.startsWith('th07-') && Number(id.slice(5)) >= 45) ensemble(chart);
  else if (id.startsWith('th07-') && Number(id.slice(5)) >= 27) puppetry(chart);
  else if (id.startsWith('th07-') && Number(id.slice(5)) >= 11) mayohiga(chart);
  else if (id.startsWith('th07-')) snowfield(chart);
  else if (chart.bomb) player(chart);
  else if (rank === 'Phantom') extra(chart);
  else if (n < 15) early(chart);
  else if (n <= 32) library(chart);
  else if (n <= 51) scarlet(chart);
  else extra(chart);
  return chart;
}
