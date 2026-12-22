import { clamp, ease, inField, pi, polar, tau, towards, type Hue, type Script, type XY } from '../th06/chart.ts';

// 用场地像素描述阵型。生成弹道和人偶时都由同一条轨迹取位置。
const u = 432 / 384;
const home = { x: 192 * u, y: 112 * u };
const at = (p: XY, a: number, radius: number) => polar(p, a, radius * u);
const mix = (p: XY, q: XY, k: number) => ({ x: p.x + k * (q.x-p.x), y: p.y + k * (q.y-p.y) });
type Puppet = { start: number, end: number, fire: number, color: Hue, move: (age: number) => XY };
const ensembles = new WeakMap<Script, Puppet[]>();
function doll(c: Script, fire: number, life: number, color: Hue, move: Puppet['move'], lead = .42) {
  ensembles.get(c)!.push({ start: fire - lead, end: fire + life, fire, color, move });
}
export function visitDolls(c: Script, t: number, draw: (p: XY, hue: Hue, age: number, fade: number) => void) {
  for (const { start, end, fire, move, color } of ensembles.get(c) ?? []) {
    if (t < start || t >= end) continue;
    const age = t-fire;
    draw(move(age), color, age, clamp(Math.min(t-start, end-t)*6));
  }
}

type SplitOptions = {
  branch?: { doll: number; white: number };
  green?: (time: number, from: XY, angle: number, speed: number) => void;
};

export function puppetry(c: Script, options?: SplitOptions) {
  ensembles.set(c, []);
  c.motion(() => home);
  switch (c.id) {
    case 'th07-27': return bunraku(c);
    case 'th07-29': case 'th07-32': return split(c, options);
    case 'th07-33': case 'th07-35': return clusters(c);
    case 'th07-37': case 'th07-39': return colors(c);
    case 'th07-40': return kyoto(c);
    case 'th07-41': case 'th07-44': return curse(c);
  }
}

// 预告线锁定后方向不再跟随纸鹤。红色散弹在离开人偶时较慢，随后逐渐加速。
function bunraku(c: Script) {
  const extra = c.d === 3;
  c.repeat(c.clip!.period!, (t, round) => {
    const fire = t + (extra ? .91 : .63);
    const count = extra ? 12 : 10;
    for (let j = 0; j < count; j++) {
      const a = j*tau/count + c.spread(.58);
      const p = at(home, a, 72 + c.spread(71));
      const move = (s: number) => mix(home, p, ease((s+.57)/.57));
      doll(c, fire, 2.25, 'blue', move, .6);
      const direction = pi/2 - (p.x-home.x)/205 + c.spread(.5);
      const from = fire + .95;
      const beam = (j + round) % (extra ? 3 : 2) === 0;
      c.effects.push((now, paint) => {
        if (beam) c.beam(now, from, from+.86, p, direction, 660, 'red', 4.5, paint, .98);
      });
      for (let k = 0; k < (extra ? 4 : 1); k++) {
        const heading = direction + k*pi/2;
        for (let n = 0; n < 10; n++) {
          c.shoot(fire + n/(extra ? 20 : 30), p, heading, (extra ? 209 : 273)*u, 'blue', 'orb', 3.45);
        }
      }
      for (let n = 0; n < (extra ? 25 : 29); n++) {
        const birth = fire + .39 + c.random()*.34;
        const heading = c.random()*tau;
        const v = (37 + c.random()*39)*u;
        const acc = (15+c.random()*19)*u;
        c.effects.push((now, paint) => {
          const age = now-birth;
          if (age < 0 || age > 6) return;
          const q = polar(p, heading, age*(v+.5*acc*age));
          if (inField(q, 8)) paint('orb','red',3.4,q.x,q.y,heading,v+age*acc,0,1);
        });
      }
    }
  }, 0);
}

// 三波的相位相关。母弹从人偶所在的圆周切向滑出，下一层从上一层的终点发射。
function split(c: Script, { branch, green }: SplitOptions = {}) {
  const n = [4,6,10,8][c.d], more = c.d === 3;
  const ways = more ? 5 : 7;
  const period = c.clip!.period!, wave = period/3;
  const phase = [1.04,.62,.59,.54][c.d];
  const first = [.98,.94,1.07,.64][c.d], second = [1.39,1.43,1.39,.77][c.d];
  const turns = [1, -.78, .63, -1, .4, -.32];
  const phaseStep = [-.17,.31,.12,-.23][c.d];
  c.motion(t => {
    const i = Math.floor(t/wave);
    const age = t-i*wave;
    const f = ease((age-.13)/.84) * ease((wave-age)/1.28);
    return { x: home.x + turns[i%turns.length]*f*58*u, y: home.y - 23*u*Math.sin(f*pi) };
  });
  for (let j = 0; j < n; j++) {
    const start = phase + j*tau/n - Math.atan2(first*104,96);
    const move = (t: number) => {
      const local = t % wave;
      const radius = 96-47*Math.sin(pi*clamp(local/wave))**.6;
      return at(c.boss(t), start + (tau+phaseStep)*t/wave, radius);
    };
    doll(c,0,c.clear+.3,'blue',move,.3);
  }
  c.repeat(wave, (t, index, origin) => {
    const step = index%3;
    const shift = [.46,0,-.39][step];
    for (let j = 0; j < n; j++) {
      if (branch && j !== branch.doll) continue;
      const base = phase + j*tau/n + phaseStep*index;
      const a = base-Math.atan2(first*104,96);
      const p = at(origin, a, 96);
      const q = at(p, a + pi/2, first*104);
      c.shoot(t,p,a+pi/2,104*u,'blue','arrow',3.25,first);
      for (let k = 0; k < ways; k++) {
        if (branch && k !== branch.white) continue;
        const offset = k-(ways-1)/2;
        const b = base+pi + offset*.28 + shift;
        const end = at(q,b,second*(more ? 125 : 102));
        const s = t+first;
        c.shoot(s,q,b,(more ? 125 : 102)*u,'silver','arrow',3.25,second);
        for (let l = 0; l < ways; l++) {
          const bend = (l-(ways-1)/2) * (more ? .39 : .285);
          // 红色小扇面沿白弹来路折回，第二波的偏角为零。
          const h = b-pi + bend;
          const v = more ? 105 : 100;
          const time = s+second;
          c.shoot(time,end,h,v*u,'red','arrow',3.05,more ? .84 : 7);
          if (more) {
            const next = at(end,h,.84*v);
            for (let m = -2; m <= 2; m++) {
              const angle = h+pi+(m*.83)+offset*.31;
              if (green) green(time+.84,next,angle,84*u);
              else c.shoot(time+.84,next,angle,84*u,'green','arrow',3);
            }
          }
        }
      }
    }
  }, 0);
}

// 沿场地两侧依次点亮弹源。每瓣米弹由前排和两翼组成，飞远后才看得出各颗的间隔。
function clusters(c: Script) {
  const extra = c.d >= 2;
  const cycle = c.clip!.period!/2;
  const height = [
    [[156,34,53,140,57,181,142], [146,176,143,66,126,106,163]],
    [[74,62,106,116,69,144,165], [57,62,137,92,123,138,144]],
    [[77,145,148,155,75,66,138], [123,176,97,63,121,108,60]],
    [[161,56,102,87,116,142,123], [158,143,97,55,102,66,173]],
  ][c.d];
  const ways = [4,7,6,6][c.d], v = [73,79,73,80][c.d];
  c.motion(t => ({ x: home.x + Math.sin(pi*t/cycle)*64*u, y: home.y-27*u*Math.sin(pi*t/cycle)**2 }));
  c.repeat(cycle, (t, row) => {
    const reverse = row%2;
    const hue = (extra ? ['blue','red'] : ['cyan','rose'])[reverse] as Hue;
    for (let j = 0; j < (extra ? 12 : 7); j++) {
      const side = j >= 7;
      const x = side ? [338,308,333,320,334][j-7] : 32+j*48;
      const y = (side ? 176+48*(j-7) : height[reverse][j]) + (row > 1 ? c.spread(61) : 0);
      const p = { x: (reverse ? 384-x : x)*u, y: y*u };
      const fire = t+reverse*((c.d === 3 ? 10/3 : 3.5)-cycle)+j*(side ? .165 : .15);
      doll(c, fire, cycle-(fire-t)+.15, hue, () => p);
      const angle = (extra ? .12 : 0) + c.spread(.2);
      for (let i = 0; i < ways; i++) {
        const a = angle + i*tau/ways;
        for (let k=-1;k<=1;k++) {
          c.shoot(fire,p,a+k*.046,(v+(k ? -4 : 5))*u,hue,'grain',2.4);
        }
        if (c.d) {
          for (const k of [-1,1]) c.shoot(fire,p,a+k*.026,(v-13)*u,hue,'grain',2.4);
        }
      }
    }
  }, 0);
}

// 春之京人偶。时间以 60 Hz 的演示帧表示。绿、蓝每九帧一轮，黄、青每七帧一轮。
// 人偶在齐射前发亮，光留在弹源，飞出的米弹保持发射时的速度与方向。
type Pulse = { frame: number, hue: Hue, sources: XY[] };
const kyotoPulses = new WeakMap<Script, Pulse[]>();

export function visitPulses(c: Script, t: number, draw: (sources: XY[], hue: Hue, age: number) => void) {
  for (const pulse of kyotoPulses.get(c) ?? []) {
    const age = t*60 - pulse.frame;
    if (age < -6) break;
    if (age < 7) draw(pulse.sources, pulse.hue, age);
  }
}

function kyoto(c: Script) {
  const pulses: Pulse[] = [];
  kyotoPulses.set(c, pulses);
  const period = Math.round(c.clip!.period! * 60);
  const deg = pi/180;
  // 由首轮分离后的绿弹反推各次发射的半径和方位。在相邻两次齐射之间插值。
  const radius = [0,21,44,64,79,89,95,96,83,72,63,56,51.5,49,48];
  const angle = [0,1.1,2.6,5,8.5,13.4,18.3,25,31,35.6,38.3,39.4,40,38.7,34.5];
  const interpolate = (values: number[], index: number) => {
    const i = Math.floor(index);
    return values[i] + (values[i+1]-values[i])*(index-i);
  };
  const orbit = (t: number) => {
    const f = Math.max(0, t*60-4);
    if (f < 14*9) return { r: interpolate(radius,f/9), a: interpolate(angle,f/9) };
    // 内圈每秒逆转 22.5 度。续轮在 60 帧内展开，转向并加速到每秒顺转 45 度。
    // 对角速度积分，确保展收和跨周期时人偶不会跳位。
    const base = 34.5 - .375*(f-126);
    if (f < period) return { r: 48, a: base };
    const phase = f % period;
    const open = clamp((phase-25)/60), close = clamp((phase-276)/60);
    const arc = (x: number, frames: number) => x*(frames-30*x);
    const turn = (Math.floor(f/period)-1)*251 + arc(open,phase-25) - arc(close,phase-276);
    return { r: 48*(1+open*(2-open)-close*(2-close)), a: base+1.125*turn };
  };
  c.motion(t => ({ x: home.x, y: home.y + 16*u*ease(t-3) }));
  const moves = Array.from({length:14}, (_,j) => {
    const move = (t: number) => {
      const {r,a} = orbit(t);
      return at(c.boss(t),j*tau/14+a*deg,r);
    };
    doll(c,0,c.clear+.3,'silver',move,.3);
    return move;
  });
  const phases: [Hue, number, number, number][] = [
    ['green',4,9,2], ['blue',184,9,3], ['gold',394,7,2], ['cyan',534,7,3],
  ];
  c.repeat(period/60, (_,round) => {
    for (const [hue,start,interval,ways] of phases) {
      for (let i=0;i<20;i++) {
        const frame = round*period + start + interval*i;
        const t = frame/60;
        if (t >= c.clear) return;
        const sources = moves.map(move => move(t));
        pulses.push({frame,hue,sources});
        const speed = ways === 2 ? 66+3*i : 126-3*i;
        // 首轮的绿、蓝弹随人偶编号转向。再次起手时十四个弹源同向放弹，整圈平移。
        const radial = round === 0 && (hue === 'green' || hue === 'blue');
        const angle = hue === 'green' ? (radial ? 5.5 : 0)+180*i/19
          : hue === 'blue' ? (radial ? 75 : 69.5)-18*i
          : (hue === 'gold' ? 18 : -18)*i;
        sources.forEach((p,j) => {
          c.ring(t,p,ways,angle*deg+(radial ? j*tau/14 : 0),speed*u,hue,'grain',2.25);
        });
      }
    }
  },0);
}

// 伦敦人偶随主体换位，西藏人偶以固定圆心展收。
function colors(c: Script) {
  const count = [4,7,6][c.d];
  const period = c.clip!.period!;
  const colors: Hue[] = ['green','blue','gold','cyan'];
  const steps = [0,3.05,6.1,7.78,period];
  // 起手阵型只展开一次。换色后弹源留在内圈，继续绕同一个圆心运行。
  const orbit = (t: number) => {
    const a = Math.min(1,t/1.5);
    const arc = (c.d === 2 ? 2.65 : 1.12) * ease(a);
    const drift = (c.d === 2 ? 1.53 : .53) * Math.max(0,t-1.5);
    const radius = 48*ease((t+.17)/.42) + 48*Math.sin(pi*clamp((t-.03)/1.83))**2;
    return { angle: arc-drift, radius };
  };
  const moves = Array.from({ length:count }, (_, j) => {
    const move = (t: number) => {
      const p = orbit(t);
      return at(c.boss(t), j*tau/count+p.angle, p.radius);
    };
    doll(c,0,c.clear+.3,'silver',move,.3);
    return move;
  });
  const sweep = [3.8,3.8,-3.7][c.d];
  const offset = 2.3;
  if (c.d < 2) c.motion(t => {
    const a = t*tau/period;
    return { x: home.x + u*55*Math.sin(a*2.32)*Math.sin(a/2), y: home.y-u*24*Math.sin(1.57*a)**2 };
  });
  c.repeat(period, t => {
    colors.forEach((hue, k) => {
      const start = t+steps[k], span = Math.min(2.5,steps[k+1]-steps[k]);
      const sign = k%2 ? -1 : 1;
      const speed = [90,80,80][c.d] * [1,1.13,1.06,.93][k];
      const shots = [26,27,28][c.d] - (k === 1 ? 5 : 0);
      for (let j=0;j<count;j++) {
        const a = j*tau/count + orbit(start).angle;
        const move = moves[j];
        for (let l=0;l<shots;l++) {
          const f = l/shots, age = span*f;
          const p = move(start+age);
          const dir = a + sign*(f*sweep + offset - .32*Math.sin(tau*f));
          const v = speed*(1+.1*Math.cos(tau*f))*u;
          if (c.d !== 2) {
            c.shoot(start+age,p,dir,v,hue,'grain',2.25);
          } else {
            // 西藏人偶的鳞弹先略向侧面偏移，弹头沿切线转动。
            const normal = dir+pi/2;
            c.effects.push((now, paint) => {
              const s = now-start-age;
              if (s < 0 || s > 8) return;
              const bend = 4.3*s+f*tau;
              const q = at(polar(p,dir,v*s),normal,sign*6*(Math.sin(bend)-Math.sin(f*tau)));
              if (!inField(q,9)) return;
              const w = sign*25.8*u*Math.cos(bend);
              paint('arrow',hue,3,q.x,q.y,dir+Math.atan2(w,v),Math.hypot(v,w),0,1);
            });
          }
        }
      }
    });
  },0);
}

// 魔彩光以交错的两组回转和两次蓝色齐射为一轮。大玉先向外减速，向内收拢后再飞出。
// 径向曲线的每个节点是时间、半径、径向速度，区间用三次 Hermite 插值保持速度连续。
function radial(age: number, points: number[][]) {
  for (let i=1;i<points.length;i++) {
    const [t,r,v] = points[i-1], [to,end,w] = points[i];
    if (age >= to) continue;
    const k = (age-t)/(to-t);
    return r + (end-r)*ease(k) + (to-t)*k*(1-k)*(v*(1-k)-w*k);
  }
  const [t,r,v] = points[points.length-1];
  return r + (age-t)*v;
}
const violet = [[0,0,185],[.6,82,102],[1.52,134,0],[2.64,94,0],[3.32,128,134]];
const hanging = [[0,0,162],[.72,84,85],[1.55,131,0],[2.32,109,0],[3.1,146,92]];
const yellow = [[0,96,0],[1.1,107,14],[2.1,127,0],[3.4,52,0],[4.16,74,76]];
const amber = [[0,59,-15],[.84,29,-46],[1.39,13,0],[2.9,105,24],[3.94,119,0],[4.65,89,0],[5.42,112,86]];

function curse(c: Script) {
  const aimed = c.d === 3;
  const count = [6,9,12,12][c.d], arms = [4,4,6,6][c.d];
  const period = c.clip!.period!;
  // 蓬莱的横移发生在两次齐射之间。已放出的环始终以发射点为圆心。
  if (aimed) {
    const stops = [[0,0],[-48,-19],[-16,4],[38,-12],[9,9],[-32,-7],[0,0]];
    c.motion(t => {
      const i = Math.floor(t/period);
      const shift = ease((t-i*period-2.99)/1.18);
      const [x,y] = stops[i], [nx,ny] = stops[i+1];
      return { x: home.x + u*(x+(nx-x)*shift), y: home.y + u*(y+(ny-y)*shift) };
    });
  }
  // 位置按绝对时间计算。弹头和观察模式的拖线取同一条曲线的切线方向。
  function track(start: number, life: number, color: Hue, large: boolean, move: (s: number) => XY) {
    c.effects.push((now, paint) => {
      const s=now-start;
      if (s < 0 || s >= life) return;
      const q=move(s);
      if (!inField(q,large ? 37 : 9)) return;
      const r=move(s+.004);
      const speed=Math.hypot(q.x-r.x,q.y-r.y)/.004;
      paint(large ? 'ring' : 'arrow',color,large ? 16 : 3,q.x,q.y,towards(q,r),speed,0,1);
    });
  }
  c.repeat(period/2, (t, wave) => {
    const spin = wave%2 ? -1 : 1;
    const phase = wave*.38;
    const aim = (s: number) => aimed ? towards(c.boss(s),c.target(s))-pi/2 : 0;
    const offset = aim(t);
    const fire = t + (aimed ? 1.87 : 1.74);
    const center = c.boss(fire), outer = c.boss(t);
    const axis = aim(fire) + [1.22,pi/2,pi/2,1.28][c.d] + wave*pi/count;
    for (let j=0;j<count;j++) {
      const a = axis + j*tau/count;
      track(fire,6.9,'violet',true,s => at(center,a + spin*.43*Math.sin(pi*ease((s-1.44)/2.36)),
        radial(s,aimed ? hanging : violet)));
    }
    for (let j=0;j<arms;j++) {
      const a = phase + offset + j*tau/arms;
      const layers = [1,2,3,2][c.d], n = [10,9,7,8][c.d];
      const orbit = (s: number) => a + spin*(.38-1.52*clamp(s/.71));
      const move = (s: number) => at(outer,orbit(s),96*ease((s+.35)/.35));
      // 外层黄环每轮只铺一次，第二趟大玉回转时仍能看到第一趟留下的黄弹。
      if (wave%2 === 0) doll(c,t,.8,'gold',move);
      for (let l=0;wave%2 === 0 && l<n;l++) {
        const birth=.71*l/n;
        for (let m=0;m<layers;m++) {
          const base=orbit(birth);
          track(t+birth,8,'gold',false,s => {
            const f = ease(s/1.35), g=ease((s-1.9)/1.82);
            const angle = base + spin*(.16*s+.12*m*f+g*(1.23+birth*1.6));
            const size = radial(s,yellow) + (m-(layers-1)/2)*17*Math.sin(pi*clamp(s/2.3)) + 18*g*Math.sin(5*birth);
            return at(outer,angle,size);
          });
        }
      }
      const line = t + (c.d === 2 ? 1.11 : .95) - (wave%2 ? .45 : 0);
      const turn = (s: number) => a + spin*(.77-1.01*clamp(s/.83));
      const inner = (s: number) => at(c.boss(line+s),turn(s),59*ease((s+.23)/.23));
      doll(c,line,1,'orange',inner,.24);
      const length = [11,16,17,16][c.d];
      for (let k=0;k<length;k++) {
        const s = k*.91/length;
        const origin = c.boss(line+s);
        track(line+s,8,'orange',false,age => {
          const angle = turn(s) + spin*(.68*age+1.57*ease((age-.82)/1.11)+s*(c.d === 2 ? 1.36 : 1.04)*ease(age));
          return at(origin,angle,radial(age,amber)+10*Math.sin(6*s)*ease(age));
        });
      }
    }
  },0);
  c.repeat(period,t => {
    const dir = aimed ? towards(c.boss(t),c.target(t)) : pi/2;
    const spokes=[32,40,48,40][c.d];
    const groups = [1,2,2,1][c.d];
    for (let j=0;j<groups;j++) c.ring(t+j*.12,c.boss(t),spokes,dir+j*pi/spokes,(108-j*30)*u,'blue','arrow',3);
    // 第二次齐射的鳞弹同向不同速，同一条半径上的四颗同时出发。
    const n = [20,32,40,32][c.d];
    const burst = t + 2.1;
    const angle = aimed ? towards(c.boss(burst),c.target(burst)) : pi/2;
    for (let k=0;k<4;k++) {
      c.ring(burst,c.boss(burst),n,angle+pi/n,(66+21*k)*u,'blue','arrow',2.95);
    }
  },aimed ? 2.81 : 2.73);
}
