// 雹符「冰雹暴风」。按两段录像估计起手角度、换位和落向，不读取原作脚本。
// Hard    https://www.bilibili.com/video/BV19JVZ6QEjn/?t=279
// Lunatic https://www.bilibili.com/video/BV1dfvRBPE3S/?t=245
export type HailLevel = 'Hard' | 'Lunatic';
type Field = { width: number, height: number, x: number, y: number };
type Paint = (x: number, y: number, angle: number, scale: number, speed: number) => void;

const rad = Math.PI / 180;
const opening = {
  Hard: [18, -14, 27, 35, -9, 22, 2, -5],
  Lunatic: [180, 172, 187, 178, 169, 182, 175, 190],
};
// 角度以向右为零。相邻弹束落向各异，前后批次在下半场重叠。
const slopes = [23, 68, 114, 156, 46, 92, 137, 73];
const spacing = 0.3;
const turn = 5 / 6;
const shiftStart = spacing * opening.Hard.length;
const rings = [104, 150, 196];

export function createHailstorm(level: HailLevel, field: Field, beat: { start: number, interval: number }) {
  const unit = field.width / 384;
  const { x, y } = field;
  // 以场地中上方为起点，先偏右上，再移向右下。后半段延伸至左侧再回中线。
  const origins = [
    { x, y },
    { x: x + 58 * unit, y: y - 19 * unit },
    { x: x + 79 * unit, y: y + 26 * unit },
    { x: x + 17 * unit, y: y + 4 * unit },
    { x: x - 57 * unit, y: y - 16 * unit },
    { x: x - 72 * unit, y: y + 23 * unit },
    { x, y },
  ];

  function bossAt(t: number) {
    const elapsed = Math.max(0, t - beat.start);
    const i = Math.floor(elapsed / beat.interval);
    if (i >= origins.length - 1) return origins[origins.length - 1];
    const p = Math.min(1, Math.max(0, (elapsed - i * beat.interval - shiftStart) / 1.55));
    const f = p * (2 - p);
    const a = origins[i], b = origins[i + 1];
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
  }

  // 预先记录各波的发射点、三层折转位置及速度。拖动进度或切换模式不改变弹道。
  const waves = origins.flatMap((origin, round) => {
    const ways = (level === 'Hard' ? 8 : 13) + round;
    const speed = (1 + 0.08 * round) * unit;
    return opening[level].map((phase, index) => {
      const start = beat.start + round * beat.interval + index * spacing;
      const drift = slopes[(index + round * 3) % slopes.length] * rad;
      const vx = Math.cos(drift) * 70 * speed, vy = Math.sin(drift) * 70 * speed;
      const angles = Array.from({ length: ways }, (_, j) =>
        (phase + round * 11) * rad + j * 2 * Math.PI / ways);
      const shards = angles.flatMap((angle) => rings.map((radius) => {
        const dx = Math.cos(angle) * radius * speed;
        const dy = Math.sin(angle) * radius * speed;
        const departed = outside(origin.x + dx, origin.y + dy);
        return { dx, dy, angle: angle - Math.PI / 2, departed };
      }));
      return { start, origin, index, angles, shards, vx, vy, tilt: drift - Math.PI / 2 };
    });
  });

  function outside(u: number, v: number) {
    return u < -10 || u > field.width + 10 || v < -10 || v > field.height + 10;
  }

  function patternAt(t: number, paint: Paint) {
    for (const wave of waves) {
      const age = t - wave.start;
      if (age < 0) break;
      const fall = Math.max(0, age - turn);
      const p = Math.min(1, age / turn);
      const ox = wave.origin.x + wave.vx * fall;
      const oy = wave.origin.y + wave.vy * fall;
      const scale = Math.min(1, age * 12);
      for (const { dx, dy, angle, departed } of wave.shards) {
        if (departed && fall > 0) continue;
        const u = ox + dx * p, v = oy + dy * p;
        if (!outside(u, v)) paint(u, v, fall > 0 ? wave.tilt : angle, scale,
          fall > 0 ? Math.hypot(wave.vx,wave.vy) : Math.hypot(dx,dy) / turn);
      }
    }
  }

  function waveAt(t: number) {
    return waves.findLast((wave) => wave.start <= t) ?? waves[0];
  }
  return { bossAt, patternAt, waveAt };
}
