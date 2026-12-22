import { orleans } from '../../data/imagined.ts';
import { pi, polar, timeline, type Path, type XY } from '../th06/chart.ts';
import { puppetry } from '../th07/puppetry.ts';

export const splitDelay = 0.9;

export function orleansScene(path: Path) {
  const chart = timeline(orleans.preview, orleans.baseRank, path);

  function fork(time: number, from: XY, angle: number, speed: number) {
    chart.shoot(time, from, angle, speed, 'green', 'arrow', 3, splitDelay);
    const end = polar(from, angle, speed * splitDelay);
    if (end.x < 0 || end.x >= 432 || end.y < 0 || end.y >= 504) return;
    // 以绿弹来路为中线，只保留左右各 60° 的两颗黄弹。
    chart.fan(time + splitDelay, end, 2, angle + pi, 2 * pi / 3, speed, 'gold', 'arrow', 3);
  }

  puppetry(chart, fork);
  return chart;
}
