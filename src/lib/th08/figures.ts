// 根据站内 public/images/th08/characters/ 的八幅立绘和 th07 的紫立绘分层绘制。
// 坐标原点、轮廓和动作幅度与前两作的 figure 一致。只读演示时间，暂停时可重绘同一帧。
import { figure } from '../th06/figures.ts';
import { glow } from '../icicleFall';
import { tau } from './motion.ts';

type Pen = CanvasRenderingContext2D;
const ink = '#241535', ivory = '#fff8ef', skin = '#ffe1bf', scarlet = '#e12546', gold = '#ffce59';
const costumes = {
  // 发色、发影、衣料、眼睛
  wriggle: ['#48af91', '#124358', '#283452', '#58d6af'],
  mystia: ['#ffafbc', '#b35178', '#913e4b', '#ee4971'],
  keine: ['#cadcff', '#7c87c6', '#293d9b', '#5b7bdf'],
  hakutaku: ['#d2f7e6', '#60a798', '#1d7b67', '#eb4f60'],
  tewi: ['#534052', '#241c35', '#ff9fbd', '#d94a64'],
  reisen: ['#cdaaff', '#8250b2', '#373253', '#fa143e'],
  eirin: ['#ece9ff', '#9f98b8', '#3f4c9e', '#4567ab'],
  kaguya: ['#4a3048', '#201932', '#a12345', '#ae3656'],
  mokou: ['#fff5f2', '#bfaaca', '#cd2136', '#f53940'],
  yukari: ['#ffdf8d', '#ba743a', '#693892', '#8a48c5'],
} as const;
type Costume = keyof typeof costumes;
const paths = new Map<string, Path2D>();

function doll(ctx: Pen, id: Costume, t: number, phoenix: boolean) {
  const [hair, shade, dress, iris] = costumes[id];
  const bug = id === 'wriggle', bird = id === 'mystia', moon = id === 'kaguya';
  const horns = id === 'hakutaku', teacher = horns || id === 'keine';
  const hare = id === 'reisen', rabbit = id === 'tewi', archer = id === 'eirin';
  const fire = id === 'mokou', gap = id === 'yukari';
  const wave = Math.sin(t * 3.8), drift = Math.cos(t * 2.6), lift = Math.sin(t * 3.1);
  const pink = '#ff99b9', deep = '#822045';
  function shape(d: string, color: string, line = .85, edge = ink) {
    let p = paths.get(d);
    if (!p) { p = new Path2D(d); paths.set(d, p); }
    if (line) { ctx.lineWidth = line; ctx.strokeStyle = edge; ctx.stroke(p); }
    ctx.fillStyle = color; ctx.fill(p);
  }
  function dot(x: number, y: number, w: number, h: number, color: string, line = 0) {
    ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,tau);
    if (line) { ctx.lineWidth = line; ctx.strokeStyle = ink; ctx.stroke(); }
    ctx.fillStyle = color; ctx.fill();
  }
  function pair(draw: (side: number) => void) {
    for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1); draw(side); ctx.restore();
    }
  }
  function bow(x: number, y: number, scale: number, color: string) {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
    shape('M0 0L-5 -3L-6 2L-2 1L-4 6L-1 4L0 1L2 6L4 5L2 1L6 2L5 -3Z',color,.75);
    dot(0,0,1.5,1.35,color,.68); ctx.restore();
  }

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.translate(0, wave*.94-1.2);
  // 背景层。小幅转动发生在翼根或伞柄，始终让出脸部。
  if (bug) pair(() => {
    ctx.rotate(.06*wave);
    shape('M2 -3Q13 -5 19 12L14 10L11 14L4 9Z','#20203b',1.1);
    shape('M6 0Q12 3 16 10L11 8L10 12L6 8Z',scarlet,0);
    ctx.translate(17+2*lift, -5+2*drift);
    glow(ctx,6,'#caff75e8'); dot(0,0,1.24,1.24,'#ffffb2');
  });
  if (bird) pair(() => {
    ctx.translate(4,2); ctx.rotate(-.14+.26*Math.sin(t*5.4));
    shape('M0 0Q8 -1 19 -10Q19 -4 15 -2L18 -3Q15 2 11 2L14 3Q9 7 3 5Z','#b55771',1.1);
    shape('M6 0L18 -8Q15 -1 6 0M4 2L15 -2Q10 3 4 2M3 3L12 3Q7 6 3 3','#ffccd4',0);
  });
  if (gap) {
    ctx.save(); ctx.translate(-12,3); ctx.rotate(-.28+.07*lift);
    shape('M-1 1V-27H1V2Z',gold);
    shape('M-19 -17Q-14 -28 0 -29Q13 -28 18 -17Q2 -10 -19 -17Z','#ffd6ec',1.2);
    shape('M-19 -17Q-9 -19 0 -18Q10 -19 18 -17Q0 -10 -19 -17Z','#ab5187',.6);
    shape('M0 -29Q-7 -25 -9 -18Q-8 -24 0 -29Q8 -25 10 -18Q7 -25 0 -29','#f58ab7',.38,deep);
    for (let j=-4;j<=4;j++) dot(j*4.15,-15.4-j*j*.09,2.4,1.65,ivory,.55);
    bow(0,-28,.62,scarlet);
    ctx.restore();
  }
  if (fire) pair(() => {
    ctx.save();
    ctx.rotate(.15*wave); ctx.scale(phoenix?1.14:.83,phoenix?1:.79);
    shape('M4 0Q16 -2 23 -16Q26 -9 21 -4L25 -7Q25 2 17 3L20 4Q10 11 5 6Z','#ff4815bb',.57,'#ff904b');
    shape('M8 3Q16 0 21 -8L18 -1L22 -3Q18 4 8 3Z','#ffdd63',0);
    ctx.restore();
  });
  if (horns) {
    ctx.save(); ctx.rotate(.13*drift);
    shape('M-4 6Q-15 6 -16 -2Q-24 7 -14 9L-18 12Q-9 13 -4 6Z',hair);
    ctx.restore();
  }

  // 后发、辫梢及发间符纸
  if (archer) {
    ctx.save(); ctx.translate(-8,-4); ctx.rotate(.22+.12*drift);
    for (let j=0;j<7;j++) dot((j%2)*1.6-1, j*2.7,3.1-j*.17,2.57,j%2?hair:'#d2cde4',.87);
    bow(0,17,.67,dress); ctx.restore();
  } else if (bird || bug || rabbit) {
    pair(() => {
      if (rabbit) for(let j=0;j<3;j++) dot(8.5,-7+j*3.5,3.3,3.2,hair,1);
      else shape('M5 -12Q12 -10 10 -6L13 -3L10 -3L11 2L5 -1Z',shade);
    });
  } else {
    shape('M-9 -9L9 -9L10 11Q1 15 -10 12Z',shade);
    pair(() => {
      ctx.rotate(.055*drift);
      shape(moon?'M7 -11Q12 -12 11 4L15 16L9 14L6 8Z':
        'M6 -12Q13 -9 10 -4Q11 6 16 9L12 8L14 13Q5 12 6 3Z',shade);
      shape('M8 -9Q11 4 13 9Q8 5 8 0L8 7Q5 4 6 -9Z',hair,0);
      if (fire) bow(11,7,.57,scarlet);
      if (gap) for (let j=0;j<4;j++) dot(9+j%2,-2+j*3.1,2.7,2.6,hair,.7);
    });
  }

  // 身体和袖口
  pair(side => {
    dot(3.6,13.3,1.55,3.5,rabbit?skin:ivory,.68);
    dot(3.8,16,2.17,1.5,rabbit?skin:ink,rabbit ? .68 : 0);
    const extended = (archer || moon) && side===1 || gap && side===-1 || hare && side===1;
    ctx.translate(4,0);
    ctx.rotate(extended?-.29+.11*wave:fire ? .62+.07*lift:.26-.24*lift);
    const sleeve = moon?pink:hare || rabbit || gap?dress:archer && side<0?scarlet:ivory;
    if (moon || gap) {
      shape('M-2 -1Q4 -4 10 -1L12 10L8 8L3 10Z',sleeve,1);
      shape('M8 0L10 -1L12 10L10 9Z',ivory,.45);
    } else {
      shape('M-1 -1Q3 -5 6 -1L10 1L9 5L2 4Z',sleeve);
      if(!rabbit) shape('M7 0L10 1L9 6L6 5Z',ivory,.53);
    }
    dot(10,3.1,1.85,1.8,skin,.7);
    if (hare && side>0) {
      shape('M10 1L15 0L15 1.5L11 3Z',skin,.54);
      ctx.translate(16,.1); glow(ctx,5,'#ff3072c0'); dot(0,0,1,1,'#fff3fa');
    }
  });
  ctx.save(); ctx.rotate(.038*wave);
  if (bug || fire) {
    pair(() => {
      shape('M0 4H5Q10 9 7 14L2 15L0 9Z',dress,1.05);
      shape('M2 7L6 6L6 7L5 7Z',fire?gold:'#546594',0);
      if (fire) shape('M4 8L7 9L6 13L3 12Z',ivory,.52,scarlet);
    });
    shape('M-6 -2H6L5 6H-5Z',ivory);
    if (fire) pair(() => shape('M3 0L5 -1L4 6H2Z',scarlet,.54));
    else bow(0,.8,.64,ink);
    shape('M-5 5H5V6.9H-5Z',fire?scarlet:ink,.5);
    dot(0,5.8,.94,.94,gold);
  } else {
    shape('M-5 -2L5 -2L5 4Q9 9 12 12Q0 17 -12 12Q-7 7 -5 4Z',hare?pink:dress,1.25);
    if (archer) {
      shape('M-5 -1H0V5H-5ZM0 5H5L12 12L0 14Z',scarlet,.45);
      shape('M-5 2H5M-4 4H4M1 8L5 10L7 8M-3 7L-6 10L-1 12',ivory,.37,ivory);
      for(const [x,y] of [[1,8],[5,10],[7,8],[-3,7],[-6,10],[-1,12]]) dot(x,y,.57,.57,gold);
    } else {
      shape('M-11 11Q0 14 11 11L10 13Q0 16 -10 13Z',moon?gold:ivory,.42);
      if (hare) {
        shape('M-5 -1H5L6 8L0 6L-6 8Z',dress);
        shape('M-4 0H4L0 4Z',ivory,.45);
        shape('M-1 0H1L1.6 4L0 6L-1.6 4Z',scarlet,.46);
        dot(4,2,1.12,1.12,gold); dot(4.5,1.65,.84,.87,dress);
      } else if (rabbit) {
        shape('M-2 2L2 2L0 7Z','#ff8426',.61);
        shape('M0 2L-2 0L0 1L1 -1L2 0Z','#75ce72',.5);
        pair(()=>dot(6,10,1,.75,deep));
      } else if (moon) {
        shape('M-6 -2H6L5 6L-5 6Z',pink);
        for(let i=0;i<3;i++) bow(0,i*2.46,.39,ivory);
        pair(()=>shape('M1 12L6 7Q7 10 4 10L8 10Q6 12 1 12Z',gold,0));
      } else if (gap) {
        shape('M-5 0L0 3L5 0L8 14L-8 14Z',ivory);
        pair(()=>{for(let j=0;j<3;j++) dot(3.5,6+j*2,1.84,.48,ink);});
        bow(0,1,.56,scarlet);
      } else {
        shape('M-6 -1L0 2L6 -1L3 3L0 2L-3 3Z',ivory,.55);
        bow(0,1,.67,bird?pink:scarlet);
        if (bird) pair(()=>shape('M2 9L7 7L5 10Z',pink,.36));
      }
    }
  }
  ctx.restore();

  // 眼睛、刘海和头饰
  ctx.save(); ctx.rotate(.045*Math.sin(2.8*t));
  dot(0,-7.6,10,8.9,shade,1.5);
  dot(0,-6,8,6.7,skin,.7);
  const open = (t+id.length/5)%3.7>.12;
  pair(() => {
    shape('M7 -12Q11 -7 9 1L6 -3Z',hair);
    dot(3.6,-5.1,1.49,open?2.16:.43,ink);
    if (open) {
      dot(3.52,-4.45,1.12,1.02,iris);
      dot(3.12,-5.97,.55,.58,ivory);
    }
    dot(5.8,-3,1.4,.61,'#ff9285');
  });
  dot(0,-2.26,.78,.39,deep);
  shape(moon?'M-10 -6Q-11 -17 0 -17Q11 -17 10 -6L7 -9L7 -8L-7 -8L-7 -9Z':
    'M-10 -6Q-11 -17 0 -17Q10 -17 10 -7L6 -10L5 -7L2 -10L0 -6L-3 -10L-6 -7L-6 -10Z',hair);
  shape('M-7 -12Q-2 -16 5 -13Q-1 -14 -7 -12','#fff4d399',0);
  if (bug) pair(() => {
    ctx.translate(4,-15); ctx.rotate(.12*lift);
    shape('M0 0Q3 -12 10 -8Q4 -10 1 0Z',ink,.65,'#b2e5ad');
    dot(10,-8,1,1,gold,.58);
  });
  if (bird) {
    shape('M-12 -10Q-12 -21 0 -20Q10 -21 12 -11L8 -12L4 -11L0 -13L-4 -11L-8 -12Z',dress,1);
    shape('M-10 -12Q0 -18 10 -12Q0 -16 -10 -11Z',pink,0);
    pair(() => shape('M6 -17Q12 -17 17 -22Q16 -17 13 -16L15 -16Q12 -12 7 -14Z','#ffe1d6',.94));
  }
  if (teacher && !horns) {
    shape('M-7 -14L-6 -19L0 -21L7 -19L8 -14L0 -16Z',dress);
    shape('M-10 -17L0 -22L10 -17L0 -19Z','#364477',.8,gold);
    bow(0,-22,.82,scarlet);
    dot(0,-16.4,.94,.94,gold);
  }
  if (horns) {
    pair(()=>shape('M5 -14Q8 -16 11 -23Q14 -16 9 -12Z','#ffffde',1.16));
    bow(-9,-15,.78,scarlet);
  }
  if (hare || rabbit) pair(side => {
    ctx.translate(hare?4:6,-14);ctx.rotate(.085*lift*side+.05*wave);
    if (hare) {
      shape('M-2 0Q1 -18 7 -15L13 -7L15 -9L14 -4L10 -5L6 -10L2 0Z',ivory,1.1);
      shape('M0 -2Q3 -17 6 -13L11 -7L6 -10L4 -10Z',pink,.3);
    } else {
      shape('M-2 -1Q4 -9 9 -4Q16 2 10 7Q7 8 6 1L3 -2L1 0Z',ivory,1.1);
      shape('M4 -4Q10 -3 11 4L10 5Q8 0 4 -4Z',pink,0);
    }
  });
  if (archer) {
    shape('M-10 -16Q-1 -24 10 -16L7 -12Q0 -16 -7 -12Z',dress,1.07);
    shape('M-1 -20H1V-18H3V-16H1V-14H-1V-16H-3V-18H-1Z',scarlet,.43,ivory);
  }
  if (fire) {
    shape('M0 -15L-10 -23L-13 -13L-7 -14L-10 -9L0 -14L10 -9L7 -14L13 -13L10 -23Z',ivory,1.2);
    pair(()=>shape('M1 -15L9 -22L10 -19L4 -15ZM10 -18L12 -14H9L7 -16Z',scarlet,0));
    dot(0,-15,2.42,2.06,scarlet,.71);
  }
  if (gap) {
    shape('M-11 -12Q-10 -22 0 -20Q11 -21 11 -12Z','#ffd4ee');
    for(let j=-3;j<=3;j++) dot(j*3.18,-13+j*j*.22,2.43,1.95,ivory,.57);
    bow(1,-17,.76,scarlet);
  }
  ctx.restore();

  if (archer) {
    ctx.save(); ctx.translate(13,1); ctx.rotate(-.14+.08*lift);
    shape('M-2 -17Q10 -2 -1 15Q6 -1 -2 -17Z','#a93f37',.78,gold);
    shape('M-2 -17L-4 0L-1 15',ivory,.48,ivory);
    dot(0,0,1.71,1.81,skin,.62);ctx.restore();
  }
  if (moon) {
    ctx.save(); ctx.translate(14,1); ctx.rotate(.18+.12*lift);
    shape('M-2 6L0 -12L-3 -16L1 -13L3 -18L2 -7L6 -10L1 -4L0 6Z',gold,.72);
    ['#fa4b45','#ffab3a','#ffe853','#53df66','#39dcfb','#6287ff','#d66fff'].forEach((c,i) => {
      dot(i%2?4:-2, -16+2.15*i, 1.7,1.7,c,.84);
      dot(i%2?3.6:-2.4,-16.5+2.15*i,.57,.57,ivory);
    });
    dot(0,0,1.95,1.75,skin,.7);ctx.restore();
  }
  ctx.restore();
}

/** In the same 432 × 504 coordinates as the PCB figures and the paper crane. */
export function nightFigure(ctx: Pen, owner: string, no: number, t: number, poster: boolean) {
  const costume = owner === 'keine' && ((no >= 192 && no <= 194) || no === 214) ? 'hakutaku' : owner;
  ctx.save();
  // The boss is small in the replay. Posters are rendered with the PCB thumbnail scale.
  const r = poster ? 41 : 23;
  glow(ctx, 1.8*r, '#bee8ffb0');
  ctx.save();
  ctx.rotate(1.12*t);
  ctx.strokeStyle = '#bee8ff';
  ctx.lineWidth = .87;
  ctx.beginPath(); ctx.arc(0,0,r,0,tau); ctx.stroke();
  ctx.setLineDash([r*.16,r*.29]);
  ctx.beginPath(); ctx.arc(0,0,r*.86,0,tau); ctx.stroke();
  ctx.restore();
  if (poster) {
    // Blazing Star stays at the very top. Allow for the tip of the hat.
    const scale = no === 216 ? 1.64 : 1.86;
    ctx.scale(scale,scale);
  }
  if (Object.hasOwn(costumes, costume)) {
    doll(ctx, costume as Costume, t, no === 203 || no === 205 || no === 212);
  } else {
    // 灵梦、魔理沙、咲夜、妖梦、爱丽丝、蕾米莉亚和幽幽子沿用前两作。
    const swing = owner === 'youmu' ? Math.max(0,1-Math.abs(t%2.23-.24)/.23) : 0;
    figure(ctx, owner, t, swing);
  }
  ctx.restore();
}
