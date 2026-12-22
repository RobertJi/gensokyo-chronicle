import { rain } from './rain.ts';
import { along, clamp, polar, towards, pi, tau, type Path, type Script, type XY, type Hue, type Shape } from './chart.ts';

// 保留采样时 384 × 448 的坐标系，距离和速度只在绘制或发射时换算。
const unit = 432 / 384;
const deg = Math.PI / 180;
const field = (x: number, y: number) => ({ x: x * unit, y: y * unit });
function point(path: Path, t: number) {
  const p = along(path, t);
  return field(p.x, p.y);
}
const middle = field(192, 224);
const top = field(192, 80);

// 只循环发射和移动的日程。粒子的年龄、瞄准时刻、纸鹤路线都沿用全局时间。
const periods: Record<number, number> = { 53: 5, 55: 12.6, 56: 7.6, 58: 10.3, 60: 10.5, 61: 10.4, 62: 5.8, 64: 12.9 };
export function phaseAt(no: number, t: number) {
  const period = periods[no];
  return period ? Math.max(0, t - Math.floor(t / period + 1e-9) * period) : t;
}
function orbit(c: Script, path: Path) {
  const loop = [...path, [periods[c.no], path[0][1], path[0][2]]];
  c.motion(t => point(loop,phaseAt(c.no,t)));
}

// 匀加速到上限。扫过画面的弹列和下落的彩弹都可直接回拖。
function accelerate(c: Script, start: number, p: XY, a: number, acc: number, limit: number,
  color: Hue, shape: Shape, r: number, hold = 0, life = 9) {
  const ramp = limit / acc, cs = Math.cos(a), sn = Math.sin(a);
  c.effects.push((t, draw) => {
    const age = t - start;
    if (age < 0 || age > life) return;
    const u = Math.max(0, age - hold);
    const d = unit * (u < ramp ? acc * u * u / 2 : limit * (u - ramp / 2));
    const x = p.x + cs * d, y = p.y + sn * d;
    if (x < -r || x > 432+r || y < -r || y > 504+r) return;
    draw(shape, color, r, x, y, a, Math.min(limit, acc*u)*unit, 0, 1);
  });
}

function selene(c: Script) {
  const path = [[0,192,80],[.68,192,80],[1.08,181,49],[1.64,170,48],[2,166.4,48],
    [3.7,166.4,48],[3.88,157,52.5],[4.17,138.5,62.6],[4.55,119.6,72.6],[4.84,110.8,77.2],
    [5.22,106.5,79.4],[6.86,106.5,79.4],[7.15,127.3,66.8],[7.72,154.4,50.7],[8,164.2,48]];
  c.motion(t => point(path, t <= 9.6 ? t : Math.abs((t-9.6) % 16 - 8)));
  // 连发五列后补一路，左右两侧各错开半个间隔。合拢后交替换相。
  for (let j = 0; ; j++) {
    const t = j * .09594 + (j >= 10 ? .041 : 0);
    if (t >= c.clear) break;
    const group = Math.floor(j / 5), n = Math.min(24, 12 + group);
    const offset = group > 12 && group % 2 ? 7.5 : 0;
    c.fan(t, c.boss(t), n, (-90 + offset)*deg, 15*deg, 172.4*unit, 'cyan', 'grain', 6.3);
  }
  // 蓝雨独立于发射点。按纵向速度范围及密度生成固定随机样本。
  c.repeat(.098, t => {
    for (let j = 0; j < 2; j++) c.shoot(t, field(384*c.random(),0), pi/2,
      (45+72*c.random())*unit, 'blue', 'grain', 5.4);
  }, 0);
}

function flare(c: Script, base: number) {
  c.motion(() => top);
  // 第一轮的三个发射点从画面中心旋出，每一对弹沿两条固定方向加速。
  for (let i=0; i<40; i++) for (let j=0; j<3; j++) {
    const axis = j*tau/3 + base*6*deg;
    const p = polar(middle, axis + (8.445 + 8.439*i)*deg, (5.72+6.009*i)*unit);
    for (const side of [-1,1]) {
      accelerate(c, base+i*.096245, p, axis + side*14.97*deg, 58.95, 112.04, 'red', 'orb', 6.4);
    }
  }
}

// 每对紫弹到达场地中心的时刻和入射角。由两侧亮点的速度向量反推。
const crossings = [[3.63,49.3],[3.12,35.7],[2.89,17.4],[2.97,-1.5],[3.29,-18.3],[3.74,-30.3],
  [4.22,-38.5],[4.67,-43.9],[5.07,-47.5],[5.39,-49.5],[5.65,-49.5],[5.34,-63.2],[5.26,-76.7],
  [5.38,-91.1],[5.66,-103.9],[6.02,-113.2],[6.41,-120.3],[6.78,-125.3],[7.13,-128.3],[7.41,-130.1]];
function perimeter(angle: number) {
  return Math.min(192 / Math.abs(Math.cos(angle)),224 / Math.abs(Math.sin(angle)));
}
const edgePath: Path = crossings.map(([through, angle]) => {
  const a = angle * deg, radius = perimeter(a);
  return [through - radius/82,192 - radius*Math.cos(a),224 - radius*Math.sin(a)];
}).sort((a,b) => a[0]-b[0]);
export function trap(t: number, side: number, mirror = false) {
  t = phaseAt(55,t);
  const p = along(edgePath, mirror ? t-6.66 : Math.min(t,10.65)%5.33);
  const x = mirror ? 384 - p.x : p.x;
  return field(side ? 384-x : x, side ? 448-p.y : p.y);
}
function cranberry(c: Script, base: number) {
  const path = [[0,154,46],[1.65,154,46],[3,149,115],[4,148,119],[5.3,219,65],
    [6.1,219,65],[7.3,144,100],[8.7,144,100],[10,211,55],[12,208,57]];
  if (!base) orbit(c,path);
  // 第二轮原方向重发，约 1.33 秒后再叠加反向的一组。
  for (const [offset, mirror] of [[0,false],[5.33,false],[6.66,true]] as const) {
    for (const [through, angle] of crossings) for (const side of [0,1]) {
      const a = (mirror ? pi-angle*deg : angle*deg) + side*pi;
      const hit = offset+through, t = Math.max(0, hit - perimeter(a)/82);
      c.shoot(base+t, polar(middle, a, (t-hit)*82*unit), a, 82*unit, 'violet', 'orb', 6.2);
    }
  }
  c.repeat(.17, t => {
    const q = c.target(t);
    for (const side of [0,1]) {
      const p = trap(t,side);
      c.shoot(t,p,towards(p,q),86*unit,'blue','orb',6.5);
    }
  }, base+2.76, Math.min(c.clear,base+periods[55]));
}

function sweep(c: Script, base: number) {
  const path = [[0,192,80],[1.61,192,80],[2.28,69,40],[3.48,4,22],[3.9,0,24],
    [4.5,178,53],[5.06,300,74],[5.77,373,86],[6.8,381,84]];
  if (!base) orbit(c,path);
  // 第一段在原地转动，第二段保持竖直横移。两段都留下间距 48 的米弹列。
  c.effects.push((t, draw) => {
    const age = t-base, arc = age < 2.1, u = arc ? age : age-3.71;
    if (u < .12 || u > (arc ? 1.63 : 2.48)) return;
    const p = c.boss(t);
    const w = clamp(Math.min((u-.24)*4,((arc?1.63:2.48)-u)*4));
    const a = arc ? Math.min(94, -90 + Math.max(0,u-.26)*169)*deg : pi/2;
    draw(w > 0 ? 'beam' : 'guide','red', w*16 + 1,p.x,p.y,a,0,430*unit,1);
  });
  for (let j=0; j<17; j++) {
    const a = (87.57-11*j)*deg;
    for (let k=0; k<8; k++) {
      const p = polar(top,a,(32+48*k)*unit);
      accelerate(c,base+1.276-.07374*j,p,a+pi/2,85.94,137,'red','grain',5.6,0,4.2);
    }
  }
  for (let j=0; j<16; j++) {
    const x = -6+40.5*j-1.157*j*j, y = 24+6.46*j-.19*j*j;
    for (let k=0; k<9; k++) {
      accelerate(c,base+4.015+.08895*j,field(x,y+48*k),0,68,270,'red','grain',5.6);
    }
  }
}

const fourPaths = [
  [[0,136,84],[.48,149,78],[1.10,166,63],[1.72,169,61],[2.97,169,61],[3.6,138,68],[4.22,119,72],
    [4.85,116,73],[6.09,116,73],[6.71,138,48]],
  [[0,320,84],[.032,320,84],[.655,294,58],[1.28,283,46],[1.90,282,45.6]],
  [[0,252,84],[.352,275.4,75.4],[.973,299,64],[1.597,305,61.6]],
  [[0,64,84],[.899,75.8,41],[1.835,77,35.5]],
];
const quartetTime = (t: number) => t <= 7 ? t : Math.abs((t-7) % 14 - 7);
export const quartet = (t: number) => fourPaths.map(path => point(path,quartetTime(t)));
function four(c: Script) {
  c.motion(t => point(fourPaths[0],quartetTime(t)));
  // 四个发射点的第一轮浅色米弹。左侧第三个分身的周期更长。
  const arms = [[.48, .624, 48, 3.06, 11], [.032,.624,32,-1.78,10],
    [.352,.624,32,4.1,10], [.899,.94,32,-1.31,7]];
  arms.forEach(([start, period, n, phase, count], k) => {
    c.repeat(period, (t,i) => {
      if (t < 7 && i >= count) return;
      c.ring(t, point(fourPaths[k],quartetTime(t)), n, phase*deg, (t>4.5?129.7:129)*unit,'rose','grain',5.8);
    }, start);
  });
}

function cage(c: Script, base: number) {
  const path = [[0,192,80],[5.5,192,80],[6.45,245,45],[7.6,248,44],[8.8,164,82],[9.6,144,88]];
  if (!base) orbit(c,path);
  const launches = [[3.85,116],[4.8,69],[6.86,129],[7.19,0],[7.36,36],[7.67,0]].map(([t,a]) => {
    t += base;
    const p = c.boss(t);
    const angle = a === 0 ? towards(p,c.target(t)) : a*deg;
    c.shoot(t,p,angle,225*unit,'gold','orb',19);
    return { t, p, angle };
  });
  // 横纵各线独立铺设，后续仅释放被大玉扫过的格点。
  const lines = [64,308,148,320,128,244,180,256,52,116];
  lines.forEach((v,i) => {
    const vertical = [64,128,256,320].includes(v);
    const plus = [64,128,116,148,180].includes(v);
    const max = vertical ? 448 : 384;
    for (let j=0; j<(vertical ? 23 : 20); j++) {
      const d = (vertical ? (plus ? 7.2 : 15.2) : 3.2) + j*19.2;
      const u = plus ? d : max-d;
      const p = vertical ? field(v,u) : field(u,v);
      const t = base + i*.16 + j*.096;
      // 下一轮织网前让剩余格点分批散开。
      let release = base + 9.6 + i*.06;
      for (const shot of launches) {
        const dx = p.x-shot.p.x, dy = p.y-shot.p.y;
        const cs = Math.cos(shot.angle), sn = Math.sin(shot.angle);
        const along = (dx*cs+dy*sn)/unit;
        const across = (dx*sn-dy*cs)/unit;
        if (along>0 && Math.abs(across) < 64)
          release = Math.min(release, shot.t + Math.max(0, along-Math.sqrt(64**2-across**2))/225 + .2);
      }
      // 被撞散的绿弹速度集中在 75 px/s 左右，方向以向下为主。
      const a = pi/2 + c.spread(pi/2);
      c.shoot(t,p,a,0,'green','orb',6.3,release-t);
      if (release < c.clear) c.shoot(release,p,a,74.8*unit,'green','orb',6.3);
    }
  });
}

export function clockCenter(t: number, side: number) {
  const x = 64 + Math.min(258,Math.max(0,t-.826)*73);
  return side ? field(384-x,160) : field(x,288);
}
function clock(c: Script, base: number) {
  c.motion(() => top);
  c.effects.push((now,draw) => {
    const t = now-base;
    if (t < 0 || t > 4.62) return;
    const width = clamp(Math.min((t-.53)*3, (4.62-t)*5));
    for (let k=0; k<2; k++) {
      const p = clockCenter(t,k);
      for (let i=0; i<4; i++) {
        const a = i*pi/2 + (k ? -1 : 1)*t*69.8*deg;
        draw(width ? 'beam':'guide','violet', 1 + 6*width, p.x,p.y,a,0,174*unit,1);
      }
    }
  });
  // 较慢的一组随纸鹤走位改变朝向。两侧快弹保持固定的 7.5 度间隔。
  for (let j=0; j<10; j++) {
    const t=base+.985+j*.3837;
    c.fan(t,top,17,towards(top,c.target(t)),9*deg,116.35*unit,'red','orb',6.3);
  }
  for (let j=0; j<15; j++) for (const a of [0,pi]) {
    c.fan(base+.981+j*.25585,top,8,a,7.5*deg,328*unit,'red','orb',6.3);
  }
}

// 以镜像坐标计算反射。子弹中心在游戏区外的边界折返，拖动时无需保存上一帧。
function reflected(c: Script, start: number, p: XY, a: number, v: number,
  shape: Shape, r: number, margin: number) {
  const vx = Math.cos(a)*v, vy = Math.sin(a)*v;
  c.effects.push((t,draw) => {
    const u = t - start;
    if (u < 0 || u > 9) return;
    const w = 384+2*margin;
    const d = ((p.x/unit+margin+vx*u)%(2*w)+2*w)%(2*w);
    const x = Math.min(d,2*w-d)-margin, y0 = p.y/unit+vy*u+margin;
    const y = Math.abs(y0)-margin;
    if (y>448+r || y < -r || x < -r || x>384+r) return;
    draw(shape,'blue',r,x*unit,y*unit,Math.atan2(y0<0?-vy:vy,d>w?-vx:vx),v*unit,0,1);
  });
}
function ripples(c: Script, base: number) {
  const path = [[0,192,80],[2.55,192,80],[3.63,165.8,107.9],[5.65,165.8,107.9],
    [6.81,115.7,132],[8.66,115.7,132],[9.757,173,103],[11,173,103],[12.3,283,142]];
  if (!base) orbit(c,path);
  const waves=[[0,72.52,-.69],[3.6315,79.86,-.31],[6.8132,83.68,-.44],[9.7573,89.14,-.28]];
  if(c.singlePass){
    if(base)return;
    // Initial radii and subsequent wall reflections are in 384 x 448 units.
    // The two flash interruptions divide the measured series into three runs.
    const launches=[
      [0,192,80,72.52],[3.6315,165.8,107.9,79.86],[6.8132,115.7,132,83.68],
      [9.7573,173,103,89.14],[12.38,283,142,91],[14.86,302,72,94],
      [19.46,80,98,98],[21.51,226,138,101],[23.35,98,142,103],[25.01,296,116,104],
      [26.51,78,64,108],[30.68,201,110,110],[32.02,118,92,111],[33.18,152,106,113],
      [34.23,247,142,114],[35.23,335,74,117]
    ];
    c.motion(t=>{
      const i=Math.max(0,launches.findLastIndex(([time])=>time<=t));
      const [,x,y]=launches[i],[time,u,v]=launches[i+1]??launches[i];
      const a=i+1<launches.length?clamp(1-(time-t)/.68):0;
      return field(x+(u-x)*a,y+(v-y)*a);
    });
    for(const [i,[birth,x,y,speed]]of launches.entries()){
      const start= c.effects.length;
      for(let j=0;j<88;j++)reflected(c,birth,field(x,y),j*tau/88+(waves[i]?.[2]??-.4)*deg,speed,'grain',8,7.5);
      const paths=c.effects.splice(start),stop=birth<17?16.62:birth<28?27.78:c.clear;
      c.effects.push((t,paint)=>{
        if(t<birth||t>=stop||t-birth>9)return;
        for(const path of paths)path(t,paint);
      });
    }
    return;
  }
  for (const [t, speed, phase] of waves) {
    for (let j=0; j<88; j++) reflected(c,base+t,c.boss(base+t),phase*deg + j*tau/88,speed,'grain',5.8,7.5);
  }
}

function mirrors(c: Script, base: number) {
  const path = [[0,192,88],[1,192,88],[2.3,288,96],[2.82,288,96],[4.4,96,96],[4.82,96,96],
    [6.84,32,96],[8.46,288,96],[9.8,192,80]];
  if (!base) orbit(c,path);
  const burst = (t: number, x: number, y: number, a: number) => {
    t += base;
    const p = field(x,y);
    reflected(c,t,p,a,312,'orb',28*unit,32);
    // 大玉旁的中弹和小弹取相同初始扇面，速度与角度有离散变化。
    for (let i=0; i<8; i++) {
      reflected(c,t,p,a+c.spread(.056),303-i*23,'orb',10.3,16);
      reflected(c,t,p,a+c.spread(.23),116+i*15,'orb',5.7,8);
    }
  };
  for (let j=-2; j<=2; j++) {
    burst(-.04,192,88,(-90+j*22.5)*deg);
    burst(2.803,288,96,j*22.5*deg);
    burst(4.807,96,96,(180+j*22.5)*deg);
    burst(6.901+(j+2)*.4,32+(j+2)*64,96,-pi/2);
  }
}

function starbow(c: Script, base: number) {
  const hues: Hue[] = ['red','orange','gold','green','cyan','blue','violet'];
  const path = [[0,192,80],[1.7,112,45],[2.6,118,45],[4.2,190,91],[5.7,306,81],[7.5,211,63],[9.6,140,107]];
  if (!base) orbit(c,path);
  for (const [ms,x,y,acc,hue,limit] of rain) {
    accelerate(c,base+ms/1000-.48,field(x,y),pi/2,acc/10,limit,hues[hue],'orb',7.5,.48);
  }
}

function rounds(build: (c: Script, base: number) => void) {
  return (c: Script) => c.repeat(periods[c.no], base => build(c,base), 0);
}
export const extraSamples: Partial<Record<number, (chart: Script) => void>> = {
  52: selene, 53: rounds(flare), 55: rounds(cranberry), 56: rounds(sweep), 57: four,
  58: rounds(cage), 60: rounds(starbow), 61: rounds(mirrors), 62: rounds(clock), 64: rounds(ripples),
};
