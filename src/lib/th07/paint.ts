import { butterfly } from './blossomArt.ts';
import { clamp, type Hue, type Shape, type XY } from '../th06/chart.ts';

// 以下尺寸都在 384 × 448 的实机场地上量取。画布统一缩放一次，判定仍由弹道脚本提供。
const unit = 432 / 384;
type Pen = CanvasRenderingContext2D;
const edge: Record<Hue, string> = {
  blue: '#474cdd', cyan: '#00c7d7', green: '#03c977', rose: '#e04abe',
  red: '#ee163c', orange: '#f68a33', gold: '#edbf1e', silver: '#d4cafa', violet: '#995fea',
};
const sprites = new Map<string, HTMLCanvasElement>();

function arrow(p: Pen, color: Hue) {
  const tint = edge[color];
  // 后沿留出缺口，外侧是细亮边，内侧的有色带把弹芯和轮廓分开。
  const face = new Path2D('M-5.05 -5.55 Q3.1 -5.1 6.1 0 Q3.1 5.1 -5.05 5.55');
  const body = new Path2D(face);
  body.quadraticCurveTo(-1.8, 0, -5.05, -5.55);
  p.lineCap = p.lineJoin = 'round';
  p.strokeStyle = '#0906219c';
  p.lineWidth = 3.35;
  p.stroke(face);
  p.fillStyle = tint;
  p.fill(body);
  p.lineWidth = 2;
  p.strokeStyle = tint;
  p.stroke(face);
  p.lineWidth = 1.04;
  p.strokeStyle = '#fffaff';
  p.stroke(face);
  const core = new Path2D('M2.8 0 Q-.2 -3 -2.95 -1.28 Q-4 0 -2.95 1.28 Q-.2 3 2.8 0');
  p.lineWidth = 1.15;
  p.strokeStyle = '#300d4970';
  p.stroke(core);
  p.fillStyle = '#fffefa';
  p.fill(core);
}

// 京人偶的亮芯几乎铺满米弹，只在边沿保留一圈颜色。使用场地像素，判定不随亮芯放大。
const riceTints: Partial<Record<Hue, [string, string, string]>> = {
  green: ['#26c877','#b7f9ca','#eafff0'],
  blue:  ['#5552eb','#cccaff','#f6f6ff'],
  gold:  ['#c4d539','#edf7aa','#fcffdf'],
  cyan:  ['#24c5d9','#a7f4ff','#e2ffff'],
  rose:  ['#f46da8','#ffbee4','#fff5ff'],
  violet:['#9552ef','#dac4ff','#fff5ff'],
  orange:['#f7983d','#ffce9b','#fff1e3'],
};
function paleGrain(p: Pen, color: Hue) {
  const [rim, soft, white] = riceTints[color]!;
  const body = new Path2D('M7.55 0C4.4 -5 -4.4 -5 -7.55 0C-4.4 5 4.4 5 7.55 0');
  p.lineJoin = 'round';
  p.lineWidth = 2.05;
  p.strokeStyle = '#0c0c269a';
  p.stroke(body);
  p.fillStyle = rim;
  p.fill(body);
  const light = p.createLinearGradient(-7,0,7,0);
  light.addColorStop(0,soft);
  light.addColorStop(.32,white);
  light.addColorStop(.62,'#fff');
  light.addColorStop(1,soft);
  p.fillStyle = light;
  p.scale(.94,color === 'green' ? .97 : .9);
  p.fill(body);
}

export function pulseLight(ctx: Pen, sources: XY[], hue: Hue, age: number, front: boolean) {
  // 青弹出膛时仍有蓝紫色的辉光。相邻光斑在内圈相接，停火时自然散去。
  const tint = hue === 'cyan' ? 'blue' : hue;
  const key = 'pulse'+tint;
  let image = sprites.get(key);
  if (!image) {
    image = document.createElement('canvas');
    image.width = image.height = 96;
    const p = image.getContext('2d')!;
    const [rim,soft,white] = riceTints[tint]!;
    const glow = p.createRadialGradient(48,48,0,48,48,48);
    glow.addColorStop(0,white);
    glow.addColorStop(.4,white+'fc');
    glow.addColorStop(.61,soft+'df');
    glow.addColorStop(.8,rim+'66');
    glow.addColorStop(1,rim+'00');
    p.fillStyle = glow;
    p.fillRect(0,0,96,96);
    sprites.set(key,image);
  }
  const w = (18.5-age*.53)*unit;
  ctx.save();
  const opacity = front ? (hue === 'green' ? .49 : hue === 'gold' ? .58 : .76) : .93;
  ctx.globalAlpha *= opacity*clamp((age+6)/2)*clamp((7-age)/5);
  for (const p of sources) ctx.drawImage(image,p.x-w,p.y-w,2*w,2*w);
  ctx.restore();
}

function grain(p: Pen, color: Hue) {
  const body = new Path2D('M7 0 Q.4 -6.2 -7 0 Q.4 6.2 7 0');
  p.strokeStyle = '#0c0929d9';
  p.lineWidth = 2.6;
  p.stroke(body);
  p.lineWidth = .85;
  p.fillStyle = p.strokeStyle = edge[color];
  p.stroke(body);
  p.fill(body);
  const core = p.createLinearGradient(-6, 0, 6, 0);
  core.addColorStop(0, color === 'silver' ? '#e4deff' : '#969bff');
  core.addColorStop(.45, '#fff');
  core.addColorStop(1, '#f8feff');
  p.fillStyle = core;
  p.scale(.84, color === 'silver' ? .94 : .72);
  p.fill(body);
}

function orb(p: Pen, color: Hue, radius: number, shard = false) {
  const tint = shard ? (color==='rose' ? '#b80b9b' : '#c91425') : edge[color];
  if (shard) {
    // 横斩后的碎弹有深色内缘和宽的红紫色光晕，小弹密集时仍须看得出白芯。
    const halo=p.createRadialGradient(0,0,radius*.8,0,0,radius*1.65);
    halo.addColorStop(0,color==='rose'?'#fa35eaa0':'#ff3a378f');
    halo.addColorStop(.45,color==='rose'?'#db13e543':'#fa122538');
    halo.addColorStop(1,tint+'00');
    p.fillStyle=halo;
    p.fillRect(-16,-16,32,32);
  }
  const light = p.createRadialGradient(0, 0, 0, 0, 0, radius * 1.24);
  const core = shard ? .73 : color === 'cyan' ? (radius > 9 ? .48 : .61) : color === 'silver' ? .91 : .76;
  light.addColorStop(0, '#fff');
  light.addColorStop((core - .09) / 1.24, '#fff');
  light.addColorStop(core / 1.24, '#fffbff');
  light.addColorStop((core + .09) / 1.24, tint);
  light.addColorStop(1 / 1.24, tint);
  light.addColorStop(1.09 / 1.24, shard ? '#420c33cb' : '#080a20e0');
  light.addColorStop(1, '#080a2000');
  p.fillStyle = light;
  p.fillRect(-16,-16,32,32);
}

// 音符的头部与旗尾一起绘制。转化前没有判定，白色的小高光留在符头一侧。
function music(p: Pen, color: Hue) {
  const path = new Path2D('M-6 3L-6 -7L7 -10L7 4L5 4L5 -6L-4 -4L-4 5Z');
  for (const [x,y] of [[-7,6],[4,4]]) {
    path.moveTo(x+4,y);
    path.ellipse(x,y,4.1,3,-.51,0,Math.PI*2);
  }
  p.lineWidth = 1.5;
  p.strokeStyle = '#190e34';
  p.stroke(path);
  const light = p.createLinearGradient(0,-10,0,10);
  light.addColorStop(0,'#fff8fd');
  light.addColorStop(.28,edge[color]);
  light.addColorStop(.73,edge[color]);
  light.addColorStop(1,'#fff3df');
  p.fillStyle = light;
  p.fill(path);
  p.fillStyle = '#ffffffc2';
  for (const [x,y] of [[-9,5],[2,3]]) p.fillRect(x,y,2,1.5);
}

export function noteFlash(ctx: Pen, x: number, y: number, hue: Hue, remaining: number) {
  if (remaining >= .15) return;
  const r = 17 * unit;
  const light = ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,'#fff');
  light.addColorStop(.32,'#fff8fece');
  light.addColorStop(.58,edge[hue]+'96');
  light.addColorStop(1,edge[hue]+'00');
  ctx.save();
  ctx.globalAlpha *= clamp(1-remaining/.15);
  ctx.fillStyle = light;
  ctx.fillRect(x-r,y-r,2*r,2*r);
  ctx.restore();
}

// 黑死蝶后半段。细刀尖沿飞行方向，短柄与刃背保留各自的颜色。
function knife(p: Pen, color: Hue) {
  const tint=edge[color];
  p.lineJoin='round';
  p.lineWidth=1.4;
  p.strokeStyle='#150d30';
  const steel=new Path2D('M-11 -1.7H-6V-4L6 -2.9L12 0L6 2.9H-6V1.7H-11Z');
  p.fillStyle=tint;
  p.fill(steel);p.stroke(steel);
  p.fillStyle='#fffbee';
  p.fill(new Path2D('M-4 -2L6 -1.45L11 0L3 1.5H-4Z'));
  p.fillRect(-7,-4,1.4,8);
}

function needle(p: Pen,color: Hue) {
  const path=new Path2D('M-8 0Q-1 -6.7 8 0Q-1 6.7 -8 0');
  p.strokeStyle='#180d31bc';
  p.lineWidth=1.75;
  p.stroke(path);
  const g=p.createLinearGradient(0,-3.35,0,3.35);
  for (const stop of [0,.18,.41,.59,.82,1])
    g.addColorStop(stop,stop<.4||stop>.6 ? edge[color] : '#fff');
  p.fillStyle=g;
  p.fill(path);
  p.scale(.83,.55);
  p.fillStyle='#fff9ec';
  p.fill(path);
}

// 大合葬的白芯从发射端渐亮，在外侧光柱的末端收尖。每种颜色只生成一次。
function taper(hue: Hue) {
  const key = 'concert-' + hue;
  let sprite = sprites.get(key);
  if (sprite) return sprite;
  sprite = document.createElement('canvas');
  sprite.width = 624;
  sprite.height = 96;
  const p = sprite.getContext('2d')!;
  p.setTransform(3,0,0,3,0,48);
  const rim = hue === 'rose' ? '#f23766' : hue === 'violet' ? '#7370ff' : edge[hue];
  for (const [r,color] of [[15,rim+'21'], [11,rim+'38'], [8,rim+'77'],
      [6.5,rim+'bb'], [5.7,'#ffedffab'], [4.7,'#fffaffeb'], [3,'#ffffff']] as const) {
    p.fillStyle = color;
    p.beginPath();
    p.moveTo(0,0);
    p.bezierCurveTo(53,-1.38*r,155,-1.38*r,208,0);
    p.bezierCurveTo(155,1.38*r,53,1.38*r,0,0);
    p.fill();
  }
  const fade = p.createLinearGradient(0,0,208,0);
  for (const [x,color] of [[0,'#fff0'], [.13,'#fff4'], [.32,'#fff'], [.82,'#fff'], [1,'#fff0']] as const)
    fade.addColorStop(x,color);
  p.globalCompositeOperation = 'destination-in';
  p.fillStyle = fade;
  p.fillRect(0,-16,208,32);
  sprites.set(key,sprite);
  return sprite;
}

export function prismBeam(ctx: Pen,x: number,y: number,a: number,l: number,hue: Hue,finale: boolean) {
  const r=6.4*unit;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(a);
  if (finale) {
    ctx.drawImage(taper(hue),0,-16*unit,l,32*unit);
    ctx.restore();
    return;
  }
  const g=ctx.createLinearGradient(0,-2*r,0,2*r);
  for (const k of [-1,-.67,-.44,-.26,-.12,0,.12,.26,.44,.67,1]) {
    const h=Math.abs(k);
    g.addColorStop((k+1)/2,h>.8 ? edge[hue]+'00' : h>.5 ? edge[hue]+'55' :
      h>.35 ? edge[hue]+'db' : h>.2 ? '#f2ecffed' : '#ffffff');
  }
  ctx.fillStyle=g;
  ctx.fillRect(0,-2*r,l,4*r);
  const tip=ctx.createRadialGradient(0,0,0,0,0,14*unit);
  tip.addColorStop(0,'#fff'); tip.addColorStop(.3,'#fff9fc');
  tip.addColorStop(.62,edge[hue]+'92'); tip.addColorStop(1,edge[hue]+'00');
  ctx.fillStyle=tip;
  ctx.fillRect(-16,-16,32,32);
  ctx.restore();
}

function sprite(shape: Shape, color: Hue, large: boolean, pale: boolean, shard: boolean) {
  const key = shape + color + (large ? 'L' : '') + (pale ? 'P' : '') + (shard ? 'S' : '');
  let image = sprites.get(key);
  if (image) return image;
  image = document.createElement('canvas');
  image.width = image.height = 96;
  const p = image.getContext('2d')!;
  p.setTransform(3,0,0,3,48,48);
  if (shape === 'butterfly') butterfly(p,color);
  else if (shape === 'note') music(p,color);
  else if (shape === 'dart') knife(p,color);
  else if (shape === 'needle') needle(p,color);
  else if (shape === 'arrow') arrow(p, color);
  else if (shape === 'grain' && pale && riceTints[color]) paleGrain(p, color);
  else if (shape === 'grain') grain(p, color);
  else {
    const radius = color === 'cyan' ? (large ? 12 : 6.95) : color === 'silver' ? 3.65 : 5.75;
    orb(p, color, radius, shard);
  }
  sprites.set(key, image);
  return image;
}

export function paintBullet(ctx: Pen, shape: Shape, color: Hue, r: number,
    x: number, y: number, angle: number, scale: number, kyotoAge?: number, pale = false, shard = false) {
  if (shape === 'ring') {
    const w = 34*unit*scale;
    ctx.drawImage(globe(color),x-w,y-w,2*w,2*w);
    return;
  }
  const image = sprite(shape, color, r >= 9, pale || kyotoAge !== undefined, shard);
  const w = 16 * unit * scale;
  if (shape === 'orb') {
    ctx.drawImage(image, x-w, y-w, 2*w, 2*w);
  } else {
    ctx.save();
    if (kyotoAge !== undefined) ctx.globalAlpha *= clamp((kyotoAge*60-3)/5);
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.drawImage(image, -w,-w,2*w,2*w);
    ctx.restore();
  }
}

// 不把弧线逐段画成有圆帽的小棒。共享端点只取一次法线，整条光带共用亮芯和渐隐边缘。
type Segment = { x: number, y: number, dx: number, dy: number, r: number, length: number };
type Edge = { x: number, y: number, nx: number, ny: number };

// 从最外层到亮芯的半宽倍数、叠色。宽度基准是横截面越过约 60% 亮度的位置。
const profile: [number, string][] = [
  [2.2,'#9386ff08'], [2,'#978bff0d'], [1.8,'#a49aff14'], [1.6,'#a59bff1f'],
  [1.4,'#b3adff2a'], [1.2,'#c9c3ff36'], [1,'#e3e0ff43'], [.85,'#ece9ff53'],
  [.7,'#f6f3ff75'], [.55,'#fffaff73'], [.4,'#fffaff88'], [.24,'#ffffffbb'],
];

function side(path: Path2D, points: Edge[], width: number) {
  path.moveTo(points[0].x,points[0].y);
  for (const p of points) path.lineTo(p.x + p.nx * width,p.y + p.ny * width);
  for (let i = points.length - 1; i >= 0; i--) {
    const p = points[i];
    path.lineTo(p.x - p.nx * width,p.y - p.ny * width);
  }
  path.closePath();
}

function blade(segments: Segment[]) {
  const first = segments[0], last = segments[segments.length - 1];
  const end = { x: last.x + last.dx * last.length, y: last.y + last.dy * last.length, nx: 0, ny: 0 };
  const outline = [{ x: first.x, y: first.y, nx: 0, ny: 0 }];
  if (segments.length === 1) {
    // 波状光的直线从两端收尖，最亮的一段在中间偏前。
    for (const [at, radius] of [[.2,.71],[.58,1],[.89,.85]]) {
      outline.push({ x: first.x + first.dx * first.length * at, y: first.y + first.dy * first.length * at,
        nx: -first.dy * radius, ny: first.dx * radius });
    }
  } else {
    for (let i = 1; i < segments.length; i++) {
      const a = segments[i-1], b = segments[i];
      const factor = (a.r + b.r) / (4 * 2.05);
      outline.push({ x: b.x, y: b.y, nx: -(a.dy+b.dy)*factor, ny: (a.dx+b.dx)*factor });
    }
  }
  outline.push(end);
  return outline;
}

export function lightTrails(id: string) {
  const dash = Number(id.slice(5)) >= 11;
  const star = id === 'th07-15' || id === 'th07-17' || id === 'th07-18';
  const radius = (star ? 5.75 : dash ? 5.2 : 3.25) * unit;
  const lines: Segment[][] = [];
  function add(x: number, y: number, angle: number, r: number, length: number) {
    const line = lines[lines.length-1];
    const prev = line?.[line.length-1];
    const s = { x,y,dx: Math.cos(angle),dy: Math.sin(angle),length,r };
    if (prev && Math.hypot(prev.x + prev.dx*prev.length - x,prev.y + prev.dy*prev.length - y) < .01)
      line.push(s);
    else lines.push([s]);
  }
  function finish(ctx: Pen) {
    if (!lines.length) return;
    ctx.save();
    if (dash) {
      ctx.lineCap = ctx.lineJoin = 'round';
      for (const line of lines) {
        const path = new Path2D();
        path.moveTo(line[0].x,line[0].y);
        let peak = 0;
        for (const s of line) {
          path.lineTo(s.x + s.dx*s.length,s.y + s.dy*s.length);
          peak = Math.max(peak,s.r);
        }
        // 橙离开后尾光逐渐收窄。一次描完整条折线，转角不会露出接缝。
        const w = radius * 2 * Math.sqrt(peak/2.7);
        for (const [spread,color] of profile) {
          ctx.lineWidth = w * spread;
          ctx.strokeStyle = color;
          ctx.stroke(path);
        }
      }
    } else {
      const outlines = lines.map(blade);
      for (const [spread,color] of profile) {
        const path = new Path2D();
        for (const outline of outlines) side(path,outline,spread*radius);
        ctx.fillStyle = color;
        ctx.fill(path);
      }
    }
    ctx.restore();
    lines.length = 0;
  }
  return { add, finish };
}

// 大玉的暗心仍能透出背景。白边约 10 像素，和普通小圆弹的亮芯方向相反。
function globe(color:Hue) {
  const key = 'globe-'+color;
  let image = sprites.get(key);
  if (image) return image;
  image = document.createElement('canvas');
  image.width = image.height = 204;
  const pen = image.getContext('2d')!;
  const fill = pen.createRadialGradient(102,102,0,102,102,102);
  const [core,inner,outer,rim]=color==='red' ? ['#400514be','#790c18df','#bd1637f0','#ff7777']
    :color==='green' ? ['#073117ae','#195d1faa','#56cf47dc','#b6ffa0']
    :color==='gold' ? ['#4c3209ae','#704e14ad','#e2ae33d6','#ffff98']
    :['#06002ca8','#0c025bc4','#3702afdf','#8162fdf6'];
  for (const [radius,tint] of [
    [0,core],[.26,inner],[.39,outer],[.49,rim],
    [.59,'#e4e0ff'],[.72,'#ffffff'],[.85,'#fffaff'],[.88,'#eee9ff'],
    [.908,'#150a2a99'],[1,'#24074f00'],
  ] as const) fill.addColorStop(radius,tint);
  pen.fillStyle = fill;
  pen.fillRect(0,0,204,204);
  sprites.set(key,image);
  return image;
}

export function redRay(ctx: Pen, x: number, y: number, angle: number, length: number, r: number, warning: boolean) {
  if (r <= 0) return;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  if (warning) {
    ctx.fillStyle = '#ff958ec7';
    ctx.fillRect(0,-.58,length,1.16);
  } else {
    const radius = r*2.65;
    const fill = ctx.createLinearGradient(0,-radius,0,radius);
    for (const [distance,color] of [[0,'#fff'],[.1,'#fff8ee'],[.2,'#ffb1b0'],
      [.31,'#ff6462'],[.5,'#ff2224b4'],[.72,'#ff3e513b'],[1,'#ff384000']] as const) {
      fill.addColorStop(.5-distance/2,color);
      if (distance) fill.addColorStop(.5+distance/2,color);
    }
    ctx.fillStyle = fill;
    ctx.fillRect(0,-radius,length,radius*2);
  }
  ctx.restore();
}

// 小人偶沿用本站立绘的红蝴蝶结、白围裙与深蓝裙摆。发弹前亮起同色光圈。
export function marionette(ctx: Pen, hue: Hue, age: number, x: number, y: number, fade: number) {
  let sprite = sprites.get('doll');
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = sprite.height = 72;
    const p = sprite.getContext('2d')!;
    p.setTransform(3,0,0,3,36,36);
    const shape = (d: string, fill: string, width = .65) => {
      const path = new Path2D(d);
      p.strokeStyle = '#261632';
      p.lineWidth = width;
      p.stroke(path);
      p.fillStyle = fill;
      p.fill(path);
    };
    shape('M-3 0L-8 3L-7 5L-4 4L-7 8Q0 12 7 8L4 4L7 5L8 3L3 0Z','#4057a6',1);
    shape('M-3 0L3 0L5 7Q0 10 -5 7Z','#fff0d9');
    shape('M-7 -1Q-7 -9 0 -8Q7 -9 7 -1L8 2L4 2L2 0H-2L-4 2L-8 2Z','#efae46');
    shape('M-5 -3Q-2 -3 -1 -6L5 -3Q5 2 0 2Q-5 2 -5 -3Z','#ffe4bb');
    shape('M0 -8L-5 -11L-5 -6L0 -7L5 -6L5 -11Z','#fd5462');
    p.fillStyle = '#221840';
    for (const x of [-2.8,1.55]) p.fillRect(x,-2.6,1.25,2.1);
    p.fillStyle = '#e94354';
    p.fillRect(-1.4,2,2.8,2.1);
    sprites.set('doll',sprite);
  }
  ctx.save();
  ctx.translate(x,y);
  ctx.globalAlpha *= fade;
  ctx.rotate(.14*Math.sin(age*5+x*.024));
  const flash = clamp(1-Math.abs(age+.07)*6);
  ctx.fillStyle = edge[hue] + '35';
  ctx.beginPath();
  ctx.arc(0,0,(11+flash*7)*unit,0,2*Math.PI);
  ctx.fill();
  ctx.drawImage(sprite,-14,-14,28,28);
  if (flash) {
    ctx.strokeStyle = edge[hue];
    ctx.globalAlpha *= flash;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

// 妖梦的斩痕只作预告。白芯比外缘窄，斩击与出弹共用同一段坐标。
export function swordTrace(ctx:Pen,x:number,y:number,a:number,length:number,opacity:number) {
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(a);
  ctx.globalAlpha*=opacity;
  const g=ctx.createLinearGradient(0,-10,0,10);
  for (const [t,color] of [[0,'#81c6ff00'],[.32,'#97baff66'],[.42,'#bbcfffaa'],
    [.47,'#fdfafffa'],[.53,'#fffffffa'],[.58,'#d8deffbd'],[.68,'#b594ff66'],[1,'#b797f300']] as const)
    g.addColorStop(t,color);
  ctx.fillStyle=g;
  ctx.fillRect(0,-10,length,20);
  ctx.restore();
}

export function swordField(ctx:Pen,t:number,boss:XY,slow:number,swing:number) {
  ctx.save();
  if(slow>0) {
    ctx.globalAlpha*=slow;
    const wash=ctx.createRadialGradient(boss.x,boss.y,28,boss.x,boss.y,540);
    wash.addColorStop(0,'#6e2347cc');
    wash.addColorStop(.5,'#510d36db');
    wash.addColorStop(1,'#2e092bdc');
    ctx.fillStyle=wash;
    ctx.fillRect(0,0,432,504);
    // 慢镜里的樱花是背景纹样，与带白芯的鳞弹保持明暗差。
    ctx.fillStyle='#ef809725';
    for(let i=0;i<80;i++) {
      ctx.save();
      ctx.translate((i%9)*57+(Math.floor(i/9)%2)*28-24,
        (Math.floor(i/9)*67+t*9)%595-35);
      ctx.rotate(i*.32+t*.26);
      ctx.beginPath();
      for(let j=0;j<5;j++) {
        ctx.rotate(Math.PI*.4);
        ctx.moveTo(0,0);
        ctx.bezierCurveTo(-7,-8,-5,-16,-2,-18);
        ctx.lineTo(0,-15);
        ctx.lineTo(2,-18);
        ctx.bezierCurveTo(5,-16,7,-8,0,0);
      }
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.save();
  ctx.translate(boss.x,boss.y);
  ctx.rotate(t*(slow?.32:1.22));
  const radius=156+Math.sin(t*3)*4;
  const halo=ctx.createRadialGradient(0,0,radius-20,0,0,radius+12);
  halo.addColorStop(0,'#b5ebff00');
  halo.addColorStop(.59,'#e8edff66');
  halo.addColorStop(.64,'#fffaffc9');
  halo.addColorStop(.72,'#dbdcff58');
  halo.addColorStop(1,'#b4ddff00');
  ctx.globalAlpha*=.38+.54*slow;
  ctx.fillStyle=halo;
  ctx.fillRect(-174,-174,348,348);
  ctx.strokeStyle='#fffaff9c';
  ctx.lineWidth=1.25;
  ctx.beginPath();
  ctx.arc(0,0,radius-6,0,2*Math.PI);
  ctx.stroke();
  for(let i=0;i<24;i++) {
    ctx.rotate(Math.PI/12);
    ctx.beginPath();
    ctx.moveTo(radius-8,0);
    ctx.lineTo(radius-19,4);
    ctx.lineTo(radius-12,-3);
    ctx.stroke();
  }
  if(slow) {
    ctx.fillStyle='#ffdfff80';
    for(let i=0;i<7;i++) {
      ctx.rotate(Math.PI*2/7);
      ctx.beginPath();
      ctx.moveTo(8,0);
      ctx.quadraticCurveTo(35,-24,83,-5);
      ctx.quadraticCurveTo(58,-3,55,7);
      ctx.quadraticCurveTo(31,-2,8,0);
      ctx.fill();
    }
  }
  if(swing) {
    ctx.globalAlpha=swing;
    ctx.fillStyle='#e5faffce';
    ctx.rotate(swing*2.5);
    ctx.beginPath();
    ctx.arc(0,0,67,-2.2,.8);
    ctx.quadraticCurveTo(93,-59,-39,-54);
    ctx.fill();
  }
  ctx.restore();
}
