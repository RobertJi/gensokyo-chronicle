import { along, clamp, inField, pi, polar, tau, towards, type Hue, type Path, type Script, type XY } from '../th06/chart.ts';

const unit = 432 / 384;
const at = (x: number, y: number) => ({ x: x * unit, y: y * unit });
const origin = at(192,112);
const size = 4.7;
type Bloom = [time: number, x: number, y: number];

// 气泡在不同位置先后破开。只固定这组观测到的起手，下一组由同一随机序列换位。
const bubbles: Bloom[][] = [
  [[.30,220,91],[.47,135,149],[.64,94,95],[2.01,104,65],[2.18,212,50],[2.35,117,104],
    [3.51,231,180],[3.68,154,37],[3.85,210,82],[4.02,223,188],[4.19,83,67],
    [5.52,124,184],[5.69,291,155],[5.86,198,56]],
  [[.27,224,110],[.44,298,95],[.61,235,65],[1.98,228,98],[2.15,236,69],[2.32,220,98],
    [3.49,230,135],[3.66,149,82],[3.83,267,86],[4,182,199],[4.17,303,185],
    [5.5,219,130],[5.67,263,131],[5.84,163,86]],
  [[.29,171,82],[1.29,181,36],[2.79,308,111],[3.46,70,191],[3.63,293,79],[4.96,73,106]],
  [[.30,308,84],[1.30,296,126],[1.47,121,36],[3.47,315,54],[3.64,239,81],[4.97,273,99]],
];
type Bubble = { t: number, p: XY, color: Hue };
const forecasts = new WeakMap<Script, Bubble[]>();

export function phoenixLights(c: Script, time: number, draw: (p: XY, r: number, color: Hue, alpha: number) => void) {
  for (const { t, p, color } of forecasts.get(c) ?? []) {
    const u = time - t;
    if (u > -.88 && u < .12) draw(p, 12 + 4 * Math.cos(4 * u), color, clamp(2 * (u + .88)) * clamp(1 - u / .12));
  }
}

function phoenix(c: Script) {
  c.motion(() => origin);
  const marks: Bubble[] = [];
  forecasts.set(c, marks);
  const wing = c.d >= 2;
  const radius = [42,48,72,90][c.d] * unit;
  const layers = [2,2,4,5][c.d];
  c.repeat(c.clip!.period!, (start, wave) => {
    bubbles[c.d].forEach(([offset,x,y], i) => {
      const t = start + offset;
      const p = wave ? at(192 + c.spread(300), 112 + c.spread(160)) : at(x,y);
      const sign = i % 2 ? -1 : 1;
      const color: Hue = wing ? (sign > 0 ? 'blue' : 'green') : (sign > 0 ? 'red' : 'orange');
      marks.push({ t, p, color });
      const n = [16,20,20,22][c.d] / (!wing && sign < 0 ? 2 : 1);
      const phase = c.random() * tau;
      // 重叠的几层先同时减速至停，随后从同一圆周出发。
      c.effects.push((now,paint) => {
        const u = now - t;
        if (u < 0 || u >= 1) return;
        for (let j = 0; j < n; j++) {
          const a = phase + tau * j / n;
          const q = polar(p, a, radius * u * (2 - u));
          paint('arrow', color, size, q.x,q.y, a, 2 * radius * (1 - u), 0, 1);
        }
      });
      for (let j = 0; j < n; j++) {
        const a = phase + tau * j / n;
        const q = polar(p, a, radius);
        for (let k = 0; k < layers; k++) {
          const angle = wing ? a + sign * pi / 2 : a + c.spread(1.94);
          const speed = wing ? (c.d === 2 ? 57 + k * 11 : 60 + k * 14) : 39 + c.d * 7 + c.random() * 38;
          c.shoot(t + 1, q, angle, speed * unit, color, 'arrow', size);
        }
      }
    });
  }, 0);
}

// 白色航迹只有头部经过后的一小段发亮，转角两条边共享同一个顶点。
function streak(c: Script, start: number, path: Path, tail: number) {
  for (let i = 1; i < path.length; i++) {
    const [from,x,y] = path[i - 1], [to,xx,yy] = path[i];
    if (Math.hypot(x - xx,y - yy) < 2) continue;
    const a = Math.atan2(yy-y,xx-x);
    c.effects.push((now,paint) => {
      const t = now - start;
      if (t < from || t >= to + tail) return;
      const lo = Math.max(from, t - tail), hi = Math.min(t, to);
      if (lo >= hi) return;
      const p = along(path, lo), q = along(path, hi);
      paint('beam','silver',2.7 * clamp((to + tail - t) / tail),p.x * unit,p.y * unit,a,0,
        Math.hypot(q.x - p.x,q.y - p.y) * unit,1);
    });
  }
}

function flight(c: Script, period: number, path: Path) {
  c.motion(t => {
    const p = along(path, t % period);
    return at(Math.floor(t / period) % 2 ? 384 - p.x : p.x, p.y);
  });
  c.repeat(period, (start,wave) => {
    streak(c, start, wave % 2 ? path.map(([t,x,y]) => [t,384-x,y]) : path, .42);
  }, 0);
}

const starPath = [[0,192,112],[.08,192,112],[.24,135,205],[.44,284,98],[.64,100,98],
  [.84,249,205],[1.04,192,32],[1.21,192,112]];

const orbitAt = (t: number) => -.44 + 3.45*(t-3.55);
// 晴明大纹末段绕场的两团白光。
export function seimeiLights(c: Script, time: number, draw: (p: XY, alpha: number) => void) {
  if (c.id !== 'th07-17' && c.id !== 'th07-18') return;
  const t = time % c.clip!.period!, wrapped = time >= c.clip!.period! && t < .3;
  const f = wrapped ? t + c.clip!.period! : t, alpha = clamp((f-2.95)/.3)*clamp((4.85-f)/.2);
  if (alpha > 0) for (const side of [0,pi]) for (let k = 0; k < 5; k++)
    draw(polar(origin,orbitAt(f)+side-k*.075,112*unit),alpha*(1-k/5.5));
}

function seimei(c: Script) {
  const period = c.clip!.period!;
  flight(c, period, starPath);
  c.repeat(period, (start, wave) => {
    const reverse = wave % 2;
    for (let i = 0; i < 5; i++) {
      const t = start + starPath[i+2][0], p = c.boss(t);
      const phase = towards(at(192,128),p);
      if (c.d < 2) {
        const layer = (k: number, count: number, offset: number) => {
          const hue = (i + k) % 2 ? 'red' : 'blue';
          const v = (reverse ? 36 + k * 21 : 60 + k * 18) * unit;
          for (let j = 0; j < count; j++) {
            const a = phase + tau * (j - (count - 1) / 2 + offset) / 16;
            if (!reverse) {
              c.shoot(t,p,a,v,hue,'arrow',size);
              continue;
            }
            const turn = start + 1.64 - t;
            const bend = (i % 2 ? 1 : -1) * .97;
            c.shoot(t,p,a,v,hue,'arrow',size,turn);
            const q = polar(p,a,turn*v);
            c.shoot(t + turn,q,a + bend,48 * unit,hue,'arrow',size,.56);
            c.shoot(t + turn + .56,polar(q,a+bend,48*.56*unit),a+bend,78*unit,hue,'arrow',size);
          }
        };
        layer(0,16,.5);
        layer(1,16,0);
        layer(2,16,.5);
        layer(3,4,0);
        layer(0,6,.75);
        continue;
      }
      // 高难度下，五个星角的弹先一起停下，再朝同一侧画弧，边转边加速。
      // 两趟转向相反。L 加速更慢、弧更长，前一轮会留在场内。
      const turn = start + 1.7, brake = .24;
      const [low,gain,ramp] = c.d === 2 ? [40,40,1] : [20,19,3];
      const color = reverse ? 'rose' : 'cyan';
      const w = (reverse ? -1 : 1) * 49 * pi / 180;
      const layer = (initial: number, n: number, count: number, offset: number) => {
        for (let j = 0; j < count; j++) {
          const a = phase + tau * (j - (count - 1) / 2 + offset) / n;
          c.shoot(t,p,a,initial * unit,color,'arrow',size,turn-t);
          const q = polar(p,a,(turn-t)*initial*unit);
          const stop = polar(q,a,(initial+low)/2*brake*unit);
          // 速度线性增加、方向匀速转动时的位移，在弹自身的坐标里积分。
          const arc = (u: number) => {
            const v = low+gain*u, x = Math.cos(w*u), y = Math.sin(w*u);
            const f = v*y/w + gain*(x-1)/(w*w), g = (low-v*x)/w + gain*y/(w*w);
            return { x: stop.x + unit*(f*Math.cos(a)-g*Math.sin(a)), y: stop.y + unit*(f*Math.sin(a)+g*Math.cos(a)) };
          };
          c.effects.push((now,paint) => {
            const u = now - turn;
            if (u < 0 || u >= brake+ramp) return;
            if (u < brake) {
              const r = polar(q,a,(initial*u+(low-initial)*u*u/(2*brake))*unit);
              paint('arrow',color,size,r.x,r.y,a,(initial+(low-initial)*u/brake)*unit,0,1);
              return;
            }
            const s = u-brake, r = arc(s);
            if (inField(r,9)) paint('arrow',color,size,r.x,r.y,a+w*s,(low+gain*s)*unit,0,1);
          });
          const end = arc(ramp);
          if (inField(end,9)) c.shoot(turn+brake+ramp,end,a+w*ramp,(low+gain*ramp)*unit,color,'arrow',size);
        }
      };
      // 两圈均匀鳞弹之上，星角外侧的扇面逐层缩窄。
      layer(54,24,24,0);
      layer(84,24,24,.5);
      [16,12,10,7,4,3].forEach((count,k) => layer(27 + k * 18,16,count,k % 2 ? 0 : .5));
    }
    if (c.d < 2) return;
    // 两团白光隔着橙对转，沿途不断留下圆弹，圆弹各自向圈内外漂开。
    for (let j = 0; j < 44; j++) {
      const t = start + 3.42 + j * .03;
      for (const side of [0,pi]) {
        const a = orbitAt(t-start) + side;
        const p = polar(origin,a,112 * unit);
        for (const out of [1,-1]) c.shoot(t,p,a + pi/2 + out*(1.05+c.spread(.5)),(66+c.spread(22)) * unit,'blue','orb',4.25);
      }
    }
  }, 0);
}

// 天仙鸣动。扇面从冲刺路线上的各个位置留下，换色时保留每一弹的位置。
function thunder(c: Script) {
  const period = c.clip!.period!;
  // 沿第一条斜线逐渐加速，五处发射点的间距随之拉开。
  const first = [[0,336,112],[1/3,321,122],[2/3,275,156],[1,201,212],[4/3,99,288],
    [1.72,-42,394],[2,-31,-32],[3.06,435,411],[3.55,424,48],[4.57,-38,48],
    [4.75,-38,112],[5.75,192,112],[9.42,192,112],[10.65,48,192]];
  const second = [[0,48,192],[1/3,63,190],[2/3,108,182],[1,182,169],[4/3,285,151],
    [1.72,428,126],[2,418,318],[3.06,-39,121],[3.55,-40,48],[4.57,422,48],
    [4.75,422,112],[5.75,192,112],[9.42,192,112],[10.65,336,112]];
  c.motion(t => {
    const p = along(Math.floor(t / period) % 2 ? second : first, t % period);
    return at(p.x,p.y);
  });
  c.repeat(period,(start,wave) => {
    const flip = wave % 2;
    const path = flip ? second : first;
    // 画面外换边时不在场内连线。
    streak(c,start,path.slice(0,6),.92);
    for (const i of [6,8,10]) streak(c,start,path.slice(i,i+2),.92);
    const change = start + (c.d ? 7.87 : 7.8);
    const burst = (offset: number, axis: number, ring = false) => {
      const n = 10;
      const t = start + offset;
      const p = c.boss(t);
      for (let j = 0; j < n; j++) {
        const b = axis + (ring ? j * tau / n : (j / (n-1) - .5) * pi/2);
        const v = 60 * unit;
        c.shoot(t,p,b,v,'red','orb',5.8,change-t);
        const q = polar(p,b,v * (change - t));
        if (q.x < 0 || q.x > 432 || q.y < 0 || q.y > 504) continue;
        const vx = c.spread(34) * unit;
        const vy = c.spread(27) * unit;
        const g = (33 + 7*c.random()) * unit;
        for (let k = 0; k < 2; k++) {
          const spread = k ? c.spread(16 + 4 * c.d) : 0;
          c.effects.push((now,paint) => {
            const u = now - change;
            if (u < 0 || u > 6) return;
            const x = q.x + u * (vx + spread), y = q.y + u * (vy + u*g/2 + spread);
            if (x < -6 || x > 438 || y > 510) return;
            paint('orb','silver',3.55,x,y,Math.atan2(vy + g*u,vx + spread),Math.hypot(vx + spread,vy + g*u),0,1 + .95 * clamp(1 - u*3.5));
          });
        }
      }
    };
    for (let i = 0; i < 5; i++) burst(i/3,flip ? 0 : -i*pi/8);
    burst(7/3,flip ? pi : -7*pi/8);
    burst(8/3,flip ? pi : -3*pi/4);
    // 上方横穿和折返时换为闭合弹环，环心分别相隔约 76 和 38 像素。
    for (let i = 0; i < 5; i++) {
      burst(3.73 + i/6, 0, true);
      burst(4.92 + i/6, 0, true);
    }
  },0);
}

// 蓝、红两条对角线之后是纵横两道黄弹。Hard 的圆环在原地缓慢张开，Lunatic 边走边放。
function guardian(c: Script) {
  const period = c.clip!.period!;
  const fast = c.d === 3;
  const column = fast ? 304 : 76;
  const path = [[0,336,112],[.14,336,112],[1.63,-38,468],[1.66,419,458],
    [3.03,0,-36],[3.06,column,-36],[4.14,column,489],[4.17,-36,489],[4.2,-36,75],
    [4.96,192,114],[5.26,192,160],[8.45,192,160],[period,192,160]];
  // 第二轮改从中心斜向右下，红弹沿另一条对角线返回。
  const alternate = [[0,192,160],[.14,192,160],[1.3,422,490],[1.32,-37,490],[1.34,-37,-40],[2.56,192,160],
    [3.81,-37,442],[3.82,-37,-40],[3.84,422,-40],[4.64,192,160],[4.68,192,160],[5.56,-35,160],[5.6,-35,160],[6.64,192,160],
    [8.5,192,160],[period,336,112]];
  c.motion(t => {
    const p = along(Math.floor(t / period) % 2 ? alternate : path,t % period);
    return at(p.x,p.y);
  });
  c.repeat(period,(start,wave) => {
    const v = (fast ? 78 : 66) * unit;
    const trail = (a: number,b: number,n: number,steps: number,hue: Hue) => {
      const coord = (s: number) => {
        const p = c.boss(start+s);
        return [s,p.x/unit,p.y/unit];
      };
      streak(c,start,[coord(a),coord(b)],.78);
      for (let i = 0; i < steps; i++) {
        const t = start + a + (b-a) * i / steps;
        const p = c.boss(t);
        const phase = c.spread(.22);
        if (fast) {
          c.ring(t,p,n,phase,v,hue,'arrow',size);
        } else {
          const delay = hue === 'blue' ? 1.52 : hue === 'red' ? 1.25 : .96;
          const radius = 24 * unit;
          c.effects.push((now,paint) => {
            const u = (now - t) / delay;
            if (u < 0 || u >= 1) return;
            for (let j = 0; j < n; j++) {
              const angle = phase + tau * j/n;
              const q = polar(p,angle,radius * u);
              paint('arrow',hue,size,q.x,q.y,angle,radius/delay,0,1);
            }
          });
          for (let j = 0; j < n; j++) {
            const angle = phase + tau * j/n;
            c.shoot(t+delay,polar(p,angle,radius),angle,v,hue,'arrow',size);
          }
        }
      }
    };
    if (wave % 2) {
      trail(.14,1.3,12,12,'blue');
      trail(1.34,2.56,12,11,'blue');
      trail(2.56,3.81,10,11,'red');
      trail(3.84,4.64,10,10,'red');
      trail(5.6,6.64,10,12,'gold');
    } else {
      trail(.14,1.63,12,18,'blue');
      trail(1.66,3.03,10,13,'red');
      trail(3.06,4.14,9,13,'gold');
      trail(4.2,4.96,9,10,'gold');
    }
    for (let i = 0; i < 6; i++) {
      const t = start + (wave % 2 ? 8.36 : fast ? 7.11 : 6.85) + .055 * i;
      c.ring(t,c.boss(t),16,i * .066,(123 - i * 4) * unit,'orange','arrow',size);
    }
  },0);
}

// 双瓣的轮廓来自各向不同的初速。相隔半圈的弹成对同速，弹离开后不再跟随橙移动。
const gatePaths: Path[] = [
  [[0,192,112],[.69,192,112],[1.53,148,144],[2.3,148,144],[3.5,187,65],[5.42,187,65],[6.78,217,110]],
  [[0,192,112],[.46,192,112],[1.6,123,112],[2.9,119,52],[4.13,161,26],[4.9,161,26],[6.7,226,88]],
  [[0,192,112]],
  [[0,192,112],[1.5,166,100],[3.76,144,146],[4.14,144,146],[5.53,187,42],[6.95,222,60]],
];
function gates(c: Script) {
  const hard = c.d === 2, lunar = c.d === 3;
  const cadence = [8/15,.4,1/3,2/3][c.d];
  const path = [...gatePaths[c.d]];
  if (!hard) {
    while (path[path.length - 1][0] < c.clear) {
      const [t,x,y] = path[path.length-1];
      path.push([t+.35,x,y],[t+1.55,Math.max(84,Math.min(300,x+c.spread(151))),
        Math.max(34,Math.min(146,y+c.spread(120)))]);
    }
  }
  c.motion(t => {
    const p = along(path,t);
    return at(p.x,p.y);
  });
  c.repeat(cadence,(t,wave,p) => {
    const petals = (n: number, phase: number, low: number, high: number, color: Hue, acceleration = 0) => {
      for (let j = 0; j < n; j++) {
        const u = j / n;
        const v = high - (high - low) * Math.abs(4*u - 2*Math.round(2*u));
        const a = phase + u * tau;
        if (!acceleration) {
          c.shoot(t,p,a,v * unit,color,'arrow',size);
        } else {
          const dx = Math.cos(a), dy = Math.sin(a);
          c.effects.push((now,paint) => {
            const dt = now - t;
            if (dt < 0 || dt > 4) return;
            const distance = dt * (v + acceleration * dt / 2) * unit;
            const x = p.x + dx * distance, y = p.y + dy * distance;
            if (x < -8 || y < -8 || x > 440 || y > 512) return;
            paint('arrow',color,size,x,y,a,(v + acceleration * dt) * unit,0,1);
          });
        }
      }
    };
    if (lunar) {
      // 青弹沿两条对角线张开，横纵轴上的蓝绿弹继续加速。
      petals(36,pi/4,48,108,'cyan');
      petals(36,-pi/4,48,108,'cyan');
      petals(24,pi/2,75,135,'green',54);
      petals(24,0,78,138,'blue',60);
    } else if (hard) {
      petals(36,wave ? c.random()*pi : 0,60,180,c.random() < .5 || wave < 6 ? 'blue' : 'red');
    } else {
      // 取样段的左右倾角序列。之后仍只在这两个倾角中选取。
      const opening = c.d ? 'BBBRRRBRRBRBBRBRB' : 'RBBBBBBRRBRBR';
      const blue = wave < opening.length ? opening[wave] === 'B' : c.random() < .5;
      petals(c.d ? 44 : 24,(blue ? 1 : -1)*pi/8,36,c.d ? 204 : 180,blue ? 'blue' : 'red');
    }
  }, .12);
}

export function mayohiga(c: Script) {
  switch (c.id) {
    case 'th07-11': case 'th07-13': return phoenix(c);
    case 'th07-15': case 'th07-17': case 'th07-18': return seimei(c);
    case 'th07-19': return thunder(c);
    case 'th07-21': case 'th07-22': return guardian(c);
    case 'th07-23': case 'th07-25': case 'th07-26': return gates(c);
    default: throw new Error('未登记的妖妖梦符卡 ' + c.id);
  }
}
