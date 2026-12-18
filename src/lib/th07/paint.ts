import type { Hue, Shape } from '../th06/chart.ts';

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

function orb(p: Pen, color: Hue, radius: number) {
  const tint = edge[color];
  const light = p.createRadialGradient(0, 0, 0, 0, 0, radius * 1.24);
  const core = color === 'cyan' ? (radius > 9 ? .48 : .61) : color === 'silver' ? .91 : .76;
  light.addColorStop(0, '#fff');
  light.addColorStop((core - .09) / 1.24, '#fff');
  light.addColorStop(core / 1.24, '#fffbff');
  light.addColorStop((core + .09) / 1.24, tint);
  light.addColorStop(1 / 1.24, tint);
  light.addColorStop(1.09 / 1.24, '#080a20e0');
  light.addColorStop(1, '#080a2000');
  p.fillStyle = light;
  p.fillRect(-16,-16,32,32);
}

function sprite(shape: Shape, color: Hue, large: boolean) {
  const key = shape + color + (large ? 'L' : '');
  let image = sprites.get(key);
  if (image) return image;
  image = document.createElement('canvas');
  image.width = image.height = 96;
  const p = image.getContext('2d')!;
  p.setTransform(3,0,0,3,48,48);
  if (shape === 'arrow') arrow(p, color);
  else if (shape === 'grain') grain(p, color);
  else {
    const radius = color === 'cyan' ? (large ? 12 : 6.95) : color === 'silver' ? 3.65 : 5.75;
    orb(p, color, radius);
  }
  sprites.set(key, image);
  return image;
}

export function paintBullet(ctx: Pen, shape: Shape, color: Hue, r: number,
    x: number, y: number, angle: number, scale: number) {
  const image = sprite(shape, color, r >= 9);
  const w = 16 * unit * scale;
  if (shape === 'orb') {
    ctx.drawImage(image, x-w, y-w, 2*w, 2*w);
  } else {
    ctx.save();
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
