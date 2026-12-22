import { orleans } from '../../data/imagined.ts';
import { pi, polar, timeline, type XY } from '../th06/chart.ts';
import { reference } from '../th06/reference.ts';
import { puppetry } from '../th07/puppetry.ts';

export const period = reference(orleans.preview, orleans.rank)!.period!;
export const splitDelay = 0.9;
export const openingFrame = 204;
export const fps = 60;
export type Version = 'original' | 'imagined';

export function orleansScene(version: Version, single: boolean) {
  const chart = timeline(orleans.preview, orleans.rank, [], {
    duration: Math.ceil(period), clear: period,
  });

  function fork(time: number, from: XY, angle: number, speed: number) {
    chart.shoot(time, from, angle, speed, 'green', 'arrow', 3, splitDelay);
    const end = polar(from, angle, speed * splitDelay);
    if (end.x < 0 || end.x >= 432 || end.y < 0 || end.y >= 504) return;
    // 以绿弹来路为中线，只保留左右各 60° 的两颗黄弹。
    chart.fan(time + splitDelay, end, 2, angle + pi, 2 * pi / 3, speed, 'gold', 'arrow', 3);
  }

  puppetry(chart, {
    // 这一路第一波的 25 颗绿弹在分裂时都还在场内。
    branch: single ? { doll: 2, white: 3 } : undefined,
    green: version === 'imagined' ? fork : undefined,
  });
  return chart;
}
