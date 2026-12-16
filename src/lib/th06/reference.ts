import type { Rank } from './chart.ts';

// 视频的绝对秒数。片段只取宣言后、收取或使用 Bomb 前能看到弹道的部分。
// seconds 是能和录像逐帧对照的时长。此后继续模拟，直至统一收取。
// 分 P 的 Easy 录像按分集计时。时间戳取自解码帧，不能把码流标称帧率当游戏帧率。
const easy = 'BV1As411s7Ze', normal = 'BV1NW41147DH', hard = 'BV19JVZ6QEjn', lunatic = 'BV1dfvRBPE3S';
// frames 记录帧数、首帧相对零点的毫秒数、帧间隔毫秒数。
// 仅用于播放器步进。回归测试逐帧检查还原时间与解码 PTS 的偏差。
type Clip = { video: string, start: number, seconds: number, part?: number, frames: [number, number, number] };
const x = 'BV11Pb46xEVB', y = 'BV1Jx411D7KL';
const clips: Record<string, Clip> = {
  '1-Hard':      { video: hard,    start: 57.25,   seconds: 6.5,  frames: [194, 18.14, 33.4125] },
  '1-Lunatic':   { video: lunatic, start: 46.55,   seconds: 4.3,  frames: [129, 16.67, 100/3] },
  '3-Easy':      { video: easy,    start: 122.039, seconds: 11.8, frames: [295, 33.82, 39.96] },
  '3-Normal':    { video: normal,  start: 146.105, seconds: 13.3, frames: [399, 28.33, 100/3] },
  '3-Hard':      { video: hard,    start: 143.728, seconds: 12.5, frames: [374, 11.58, 33.4125] },
  '3-Lunatic':   { video: lunatic, start: 121.086, seconds: 10.4, frames: [312, 14, 100/3] },
  '8-Easy':      { video: easy,    start: 82.233,  seconds: 11.9, frames: [298, 7, 40], part: 3 },
  '8-Normal':    { video: normal,  start: 443.665, seconds: 10.3, frames: [309, 1, 100/3] },
  '9-Hard':      { video: hard,    start: 442.43,  seconds: 6.6,  frames: [198, 13.12, 33.4125] },
  '9-Lunatic':   { video: lunatic, start: 380.785, seconds: 7.9,  frames: [237, 15, 100/3] },
  '52-Extra':    { video: x, start: 83.67, seconds: 9.6, frames: [230, 31.31, 41.657] },
  '53-Extra':    { video: x, start: 98.948, seconds: 5, frames: [120, 41.44, 41.657] },
  '55-Extra':    { video: y, start: 241.999, seconds: 12, frames: [360, 0.67, 100/3] },
  '56-Extra':    { video: x, start: 214.936, seconds: 6.8, frames: [163, 14.75, 41.657] },
  '57-Extra':    { video: x, start: 238.18, seconds: 7, frames: [168, 15.38, 41.657] },
  '58-Extra':    { video: x, start: 267.75, seconds: 9.6, frames: [231, 10.06, 41.657] },
  '60-Extra':    { video: x, start: 320.645, seconds: 10, frames: [240, 19.5, 41.657] },
  '61-Extra':    { video: y, start: 491.02, seconds: 10, frames: [300, 12.33, 100/3] },
  '62-Extra':    { video: x, start: 435.81, seconds: 5.8, frames: [139, 23.06, 41.657] },
  '64-Extra':    { video: x, start: 542.719, seconds: 12.3, frames: [295, 35.87, 41.657] },
  '59-Extra':    { video: y, start: 383.33, seconds: 7.9, frames: [237, 2.33, 100/3] },
};

export function reference(id: string, rank: Rank): Clip | undefined {
  return clips[id + '-' + rank];
}

export function nextFrame(clip: Clip, seconds: number) {
  const [count, first, step] = clip.frames;
  const index = Math.floor((seconds * 1000 - first) / step + 1e-8) + 1;
  return index < count ? (first + index * step) / 1000 : clip.seconds;
}

export function sourceURL(clip: Clip, offset = 0) {
  const { video, start, part } = clip;
  const query = (part ? 'p=' + part + '&' : '') + 't=' + Math.floor(start + offset);
  return 'https://www.bilibili.com/video/' + video + '/?' + query;
}
