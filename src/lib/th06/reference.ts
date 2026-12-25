import snow from '../th07/windows.json' with { type: 'json' };
import type { Rank } from './chart.ts';

// frames 记录帧数、首帧相对零点的毫秒数、帧间隔毫秒数。
// 仅用于播放器步进。回归测试逐帧检查还原时间与解码 PTS 的偏差。
type Clip = { title?:string, sourceOffset?: (t:number)=>number, stamps?: Uint16Array | Uint32Array, gap?: number[], study?: 'rule' | 'remake' | 'guess' | 'original' | 'sample' | 'stop' | 'burst' | 'freeze' | 'cadence' | 'rotation' | 'trajectory' | 'activation', period?: number, video: string, start: number, seconds: number, part?: number, frames: [number, number, number] };

// 红魔乡的片段随各档数据载入，见 rule.ts。
const clips: Record<string, Clip> = {};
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
