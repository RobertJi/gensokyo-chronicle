import windows from './windows.json' with { type: 'json' };
import snow from '../th07/windows.json' with { type: 'json' };
import type { Rank } from './chart.ts';

// 视频的绝对秒数。片段只取宣言后、收取或使用 Bomb 前能看到弹道的部分。
// seconds 是能和录像逐帧对照的时长。此后继续模拟，直至统一收取。
// 分 P 的 Easy 录像按分集计时。时间戳取自解码帧，不能把码流标称帧率当游戏帧率。
const easy = 'BV1As411s7Ze', normal = 'BV1NW41147DH', hard = 'BV19JVZ6QEjn', lunatic = 'BV1dfvRBPE3S';
// frames 记录帧数、首帧相对零点的毫秒数、帧间隔毫秒数。
// 仅用于播放器步进。回归测试逐帧检查还原时间与解码 PTS 的偏差。
type Clip = { title?:string, sourceOffset?: (t:number)=>number, stamps?: Uint16Array | Uint32Array, gap?: number[], study?: 'rule' | 'sample' | 'stop' | 'burst' | 'freeze' | 'cadence' | 'rotation' | 'trajectory' | 'activation', period?: number, video: string, start: number, seconds: number, part?: number, frames: [number, number, number] };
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

// 数值样点留在 scripts/。只有记录过连续时间戳的档位才切到原片步进。
// period 可以是待复核的候选值，不能仅凭这个字段把样点标成已验证。
// 录像中跨波次的亮点总量相关性，以及首轮与模拟的密度相关性，均由离线测试复核。
// 短于一秒的子波不提升标记。这里只表示密度变化，不表示所有弹道都已还原。
const density = new Set([
  '11-Hard',
  '16-Easy', '16-Normal', '23-Lunatic', '24-Hard', '24-Lunatic', '28-Easy', '28-Normal', '28-Hard', '28-Lunatic',
  '31-Hard', '31-Lunatic',
  '33-Easy', '33-Normal', '34-Lunatic', '45-Normal', '49-Hard', '49-Lunatic', '50-Hard', '50-Lunatic', '54-Extra',
]);
for (const [key, item] of Object.entries(windows)) {
  const id = Number(key.split('-')[0]);
  const study = id === 2 || id === 4 || id === 5 ? 'burst' : id === 6 ? 'freeze' : id === 10 ? 'rotation' :
    id >= 35 && id <= 40 ? 'stop' : density.has(key) ? 'cadence' : 'sample';
  const [count, first, step] = item.frames;
  clips[key] = {
    ...item, study, seconds: item.end / 1e6 - item.start, frames: [count, first, step],
  };
}

// 妖妖梦已收录的各档原片均为 30 fps，时间戳误差在离线逐帧检查中核对。
for (const [key, { count, ...clip }] of Object.entries(snow)) {
  clips[key] = { ...clip, seconds: count / 30 + ('gap' in clip ? clip.gap[1] / 1000 : 0), frames: [count, 0, 1000 / 30],
    study: key.startsWith('th07-3-') ? 'burst' : 'cadence' };
}

export function reference(id: string, rank: Rank): Clip | undefined {
  return clips[id + '-' + rank];
}

export function nextFrame(clip: Clip, seconds: number) {
  if (clip.stamps) {
    const index = clip.stamps.findIndex(t => t > seconds * 1000 + 1e-5);
    return index < 0 ? clip.seconds : clip.stamps[index] / 1000;
  }
  const [count, first, step] = clip.frames;
  // EX 的原片在 244.928 秒后有一个长帧。步进时保留这段间隔。
  const [at, delay] = clip.gap ?? [Infinity, 0];
  const ms = seconds * 1000 - first;
  const index = ms < at * step + delay - 1e-6
    ? Math.min(at, Math.floor(ms / step + 1e-8) + 1)
    : Math.floor((ms - delay) / step + 1e-8) + 1;
  return index < count ? (first + index * step + (index >= at ? delay : 0)) / 1000 : clip.seconds;
}

export function sourceURL(clip: Clip, offset = 0) {
  const { video, start, part } = clip;
  const query = (part ? 'p=' + part + '&' : '') + 't=' + Math.floor(start + offset);
  return 'https://www.bilibili.com/video/' + video + '/?' + query;
}
