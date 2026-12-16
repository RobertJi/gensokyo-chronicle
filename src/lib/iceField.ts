import { replayDuration } from './replayTiming.ts';

export const levels = ['Easy', 'Normal', 'Hard', 'Lunatic'] as const;
export type IceLevel = typeof levels[number];
export type Section = 'opening' | 'freeze' | 'blizzard';
export const stage = { width: 432, height: 504, x: 216, y: 94.5 };
export const durationFor = (_section: Section) => replayDuration;

// 取绘制轮廓的外接圆，不计柔光。
export const bulletRadius = {
  ice: 8.5, gold: 8.4, hail: 7.9, needle: 8,
  red: 6.8, amber: 6.8, green: 6.8, violet: 6.8, frozen: 7.5, blue: 6,
};
export type Bullet = keyof typeof bulletRadius;
export const orbColors = {
  red: '#ff2854', amber: '#ffc321', green: '#0bd886', violet: '#7550ff', frozen: '#edf5ff', blue: '#2455ff',
} as const;
export type Paint = (kind: Bullet, x: number, y: number, angle: number, scale: number, speed?: number) => void;

// 时间（秒）、相对中轴的横向偏移、纵坐标。
export type Point = [number, number, number];
export function positionAt(route: Point[], seconds: number) {
  const i = route.findIndex(([t]) => t >= seconds);
  if (i <= 0) {
    const [, x, y] = route[i === 0 ? 0 : route.length - 1];
    return { x: stage.x + x, y };
  }
  const [start, x, y] = route[i - 1];
  const [end, u, v] = route[i];
  const p = (seconds - start) / (end - start);
  const f = p * p * (3 - 2 * p);
  return { x: stage.x + x + (u - x) * f, y: y + (v - y) * f };
}
