// 首页年表的装饰纹样，仅使用下方预设的 SVG 片段。
const marks = (n: number, fn: (index: number) => string) =>
  Array.from({ length: n }, (_, i) => fn(i)).join('');
const spin = (n: number, path: string, offset = 0) =>
  marks(n, (i) => '<g transform="rotate(' + ((i * 360) / n + offset) + ')">' + path + '</g>');
const yinyang =
  '<circle r="16" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M0-16a16 16 0 1 1 0 32a8 8 0 1 1 0-16a8 8 0 1 0 0-16" /><circle cy="-8" r="2.8"/><circle cy="8" r="2.8" fill="var(--bg)"/>';
const star =
  '<path d="M0 -17L10 14L-16 -5H16L-10 14Z" fill="none" stroke="currentColor" stroke-width="2"/><circle r="3.7"/>';
const flower = (n: number) =>
  spin(n, '<path d="M0 -4Q-9 -13 -3 -17L0 -14L3 -17Q9 -13 0 -4"/>') + '<circle r="2.8"/>';
const moon =
  '<path d="M-2 -17A17 17 0 1 0 17 3A15 15 0 0 1 -2 -17Z"/><path d="M8-15L9-10L14-8L9-7L8-2L7-7L2-8L7-10Z"/>';
const snow = spin(
  6,
  '<path d="M0 0 V-18 M-5 -14L0 -9L5 -14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
);
const diamond = spin(4, '<path d="M0-20 L6 -11L0-3L-6-11Z"/><circle cx="10" cy="-10" r="1.8"/>');
const iris = spin(8, '<path d="M0-19Q-6-8 0-5Q6-8 0-19"/>') + '<circle r="3"/>';
const flame = spin(3, '<path d="M-1-2C-21 -9 -5-25 6-14C-7-13 4-7-1-2Z" />');
const fullmoon =
  '<circle r="16"/><path d="M-20 5Q-13 -1 1 4T21 0M-16 8H8" fill="none" stroke="#f7f4ec" stroke-width="2.5"/>';
const maple =
  '<path d="M0 -19L4 -7L12 -12L10 -3L18 -5L13 2L16 5L4 9L6 13L1 11L1 19H-1V11L-7 13L-5 9L-16 5L-13 2L-18 -5L-10 -3L-12 -12L-4 -7Z"/>';
const ship = '<path d="M-17 6H17L11 13H-10ZM-1 -16L-14 3H-1ZM2-13V3H16Z"/><circle cx="-11" cy="-10" r="3"/>';
const ghost =
  '<path d="M10 -18C6 -11 10 -9 13 -4C24 17 -11 24 -14 6C-17 -9 4 -6 10 -18Z"/><circle r="6" cy="4" fill="#f7f4ec"/><circle cx="2.5" cy="3" r="4.5"/>';
const castle = '<path d="M-13 -11H13V-6H-13ZM-18 -4H18L9 1H4V4H12L5 9H2L0 18L-2 9H-5L-12 4H-4V1H-9Z"/>';
const ribbon = spin(6, '<path d="M0 -19 C5 -15 6 -8 2 -3C-8 1 -5 -10 0 -19Z"/>');
const paw =
  '<path d="M-3-2Q0-6 3-2L12 8Q15 17 4 14H-4Q-15 17-12 8Z"/><ellipse rx="3.3" ry="5.4" cx="5" cy="-11"/><ellipse rx="3.3" ry="5.4" cx="-5" cy="-11"/><ellipse rx="3.3" ry="4.5" cx="-14" cy="-3"/><ellipse rx="3.3" ry="4.5" cx="14" cy="-3"/>';
const rainbow =
  '<g stroke="currentColor" fill="none" stroke-width="2.4"><path d="M-17 5A17 17 0 0 1 17 5M-12 5A12 12 0 0 1 12 5M-7 5A7 7 0 0 1 7 5M-13 11H13"/></g>';
const crystal =
  '<path d="M-17-5L-10-13H10L17-5L0 16Z M-17-5H17 M-10-13L-6-5L0 16L6-5L10-13M-6-5L0-13L6-5" stroke-width="2" stroke-linejoin="round" stroke="currentColor" fill="none"/>';

// 任侠传：盘着的龙，眼睛留着没有点
const coil =
  '<path d="M-1 3A4 4 0 1 1 5 3A9.5 9.5 0 1 1 -9 -6A15 15 0 0 1 11 -11" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><circle cx="13.5" cy="-8.5" r="4.4"/><circle cx="14.4" cy="-9.2" r="1.7" fill="#f7f4ec"/>';

export const workCrests: Record<string, string> = {
  orig: coil,
  th01: yinyang,
  th02: star,
  th03: diamond,
  th04: flower(6),
  th05: iris,
  th06: moon,
  th07: flower(5),
  th08: fullmoon,
  th09: flower(8),
  th10: maple,
  th11: flame,
  th12: ship,
  th13: ghost,
  th14: castle,
  th15: ribbon,
  th16: snow,
  th17: paw,
  th18: rainbow,
  th19: flower(7),
  th20: crystal,
};
