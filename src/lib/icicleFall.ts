import {
  bossAt, bulletRadius, craneAt, fanAnglesAt, flight, front, hailWaveAt, isHail, patternAt, stage, type IceLevel, type Section,
} from './iceTimeline';
import { freezeBeat, freezePhase } from './cirnoPatterns';
import { orbColors } from './iceField';

const { width, height, x: x0, y: y0 } = stage;
const tau = Math.PI * 2;
type Pen = CanvasRenderingContext2D;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function circle(ctx: Pen, radius: number) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, tau);
}

function glow(ctx: Pen, radius: number, color: string) {
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = light;
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
}

// 轮廓与高光只描一次。蓝弹长轴始终沿当前速度方向。
function sprite(paint: (ctx: Pen) => void) {
  const image = document.createElement('canvas');
  image.width = image.height = 144;
  const ctx = image.getContext('2d')!;
  ctx.setTransform(3, 0, 0, 3, 72, 72);
  paint(ctx);
  return image;
}

function ice() {
  return sprite((ctx) => {
    const r = bulletRadius.ice;
    glow(ctx, 10, '#615dff70');
    const lens = new Path2D(`M0 ${-r}Q7.6 0 0 ${r}Q-7.6 0 0 ${-r}Z`);
    const edge = ctx.createLinearGradient(-3.8, 0, 3.8, 0);
    edge.addColorStop(0, '#182cbd');
    edge.addColorStop(0.27, '#8ebdff');
    edge.addColorStop(0.48, '#f2faff');
    edge.addColorStop(0.75, '#aebfff');
    edge.addColorStop(1, '#2835c0');
    ctx.fillStyle = edge;
    ctx.fill(lens);
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.8, 5.9, 0, 0, tau);
    ctx.fillStyle = '#fff';
    ctx.fill();
  });
}

function halo(ctx: Pen, t: number, tip: Path2D) {
  ctx.save();
  glow(ctx, 83, '#53d8ffbb');
  ctx.rotate(t * tau / 6);
  ctx.strokeStyle = '#bbf5ff73';
  ctx.lineWidth = 0.8;
  circle(ctx, 48);
  ctx.stroke();
  ctx.setLineDash([1, 54 * tau / 72 - 1]);
  circle(ctx, 54);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ecffffcf';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(tau / 6);
    ctx.fill(tip);
  }
  ctx.restore();
}

function crane(ctx: Pen, seconds: number, level: IceLevel, after: number, section: Section) {
  const { x, y } = craneAt(seconds, level, section);
  const prev = craneAt(seconds - 0.05, level, section);
  const glide = clamp((after - 0.85) / 1.15);
  ctx.save();
  ctx.translate(x + (x0 - x) * glide, y + (394 - y) * glide * glide * (3 - 2 * glide));
  ctx.rotate((x - prev.x) * 0.015);
  glow(ctx, 30, '#ff4168d9');
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.9;
  const flap = Math.sin(seconds * 9);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    const span = 17 + flap;
    ctx.strokeStyle = '#ffd3b0';
    ctx.fillStyle = '#b91e43';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(5, 16);
    ctx.lineTo(6, 5);
    ctx.lineTo(12, 3);
    ctx.lineTo(span, -7 - 3 * flap);
    ctx.lineTo(3, -4);
    ctx.lineTo(0, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff6df';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(3, -4);
    ctx.lineTo(span, -7 - 3 * flap);
    ctx.lineTo(8, 1);
    ctx.lineTo(0, 6);
    ctx.fill();
    ctx.fillStyle = '#ff9185';
    ctx.beginPath();
    ctx.moveTo(4, 3);
    ctx.lineTo(8, 1);
    ctx.lineTo(12, 3);
    ctx.lineTo(5, 5);
    ctx.fill();
    ctx.restore();
  }
  circle(ctx, 5);
  ctx.fillStyle = '#fffde4';
  ctx.fill();
  ctx.strokeStyle = '#5b163c';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  circle(ctx, 3);
  ctx.fillStyle = '#ed1645';
  ctx.fill();
  ctx.restore();
}

function feathers(ctx: Pen, seconds: number, level: IceLevel, section: Section) {
  const { volleys } = flight(level, section);
  let hits = 0;
  ctx.save();
  ctx.lineCap = 'round';
  for (const { x, y, start, hit, endX, endY } of volleys) {
    if (seconds < start) break;
    if (seconds >= hit) {
      hits++;
      const spark = (seconds - hit) / 0.2;
      if (spark > 1) continue;
      ctx.save();
      ctx.translate(endX, endY);
      ctx.globalAlpha = 1 - spark;
      glow(ctx, 14, '#ffaf8fb3');
      ctx.fillStyle = '#fffac5';
      for (let i = 0; i < 8; i++) {
        ctx.rotate(tau / 8);
        ctx.fillRect(-0.7, 4 + 12 * spark, 1.4, 6 * (1 - spark));
      }
      ctx.restore();
      continue;
    }
    const t = (seconds - start) / (hit - start);
    for (const side of [-1, 1]) {
      const from = x + 9 * side;
      const dx = endX + 3 * side - from;
      const dy = endY - y;
      ctx.save();
      ctx.translate(from + dx * t, y + dy * t);
      ctx.rotate(Math.atan2(dx, -dy));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 19);
      ctx.strokeStyle = '#ff4868ad';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#fff0ca';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
  return 1 - hits / volleys.length;
}

// 观察模式的标记画在弹幕下方，保留真实弹点和发射角度。
function guides(ctx: Pen, seconds: number, level: IceLevel) {
  ctx.save();
  if (isHail(level)) {
    const { origin, angles, start } = hailWaveAt(seconds, level);
    ctx.translate(origin.x, origin.y);
    ctx.strokeStyle = '#8fe8ff';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 5]);
    ctx.globalAlpha = 0.65 * clamp(1 - (seconds - start) / 0.85);
    ctx.beginPath();
    for (const angle of angles) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      ctx.moveTo(27 * dx, 27 * dy);
      ctx.lineTo(112 * dx, 112 * dy);
    }
    ctx.stroke();
  } else if (level === 'Normal') {
    ctx.translate(x0, y0);
    ctx.strokeStyle = '#ffda75aa';
    ctx.fillStyle = '#ffe19acf';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([5, 5]);
    for (const a of fanAnglesAt(seconds)) {
      ctx.save();
      ctx.rotate(-a);
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(0, 137);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, 137);
      ctx.lineTo(0, 147);
      ctx.lineTo(4, 137);
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.translate(front.x, front.y);
    ctx.strokeStyle = '#87ffdf';
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#41ffd32e';
    ctx.setLineDash([5, 4]);
    circle(ctx, front.radius);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#baffea';
    ctx.textAlign = 'center';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.shadowColor = '#001639';
    ctx.shadowBlur = 4;
    ctx.fillText('安全区', 0, 42);
  }
  ctx.restore();
}

function gauge(ctx: Pen, seconds: number, hp: number, level: IceLevel, section: Section) {
  ctx.save();
  ctx.fillStyle = '#061431d9';
  ctx.fillRect(23, 18, 328, 18);
  ctx.fillStyle = '#f0fcff';
  ctx.font = 'bold 13px monospace';
  // 略过宣言，直接从第一轮出弹前的倒计时开始。
  const limit = section === 'freeze' ? 38 : section === 'blizzard' ? 30 : isHail(level) ? 33 : 28;
  ctx.fillText(String(Math.ceil(limit - seconds)), 40, 32);
  ctx.fillStyle = '#35516a';
  ctx.fillRect(80, 25, 262, 4);
  ctx.fillStyle = '#93ecff';
  ctx.fillRect(80, 25, hp * 262, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(79 + hp * 262, 23, 2, 8);
  ctx.restore();
}

function finish(ctx: Pen, after: number, level: IceLevel, clear: number, section: Section) {
  ctx.save();
  const boss = bossAt(clear, level, section);
  ctx.translate(boss.x, boss.y);
  if (after < 1.1) {
    ctx.globalAlpha = 1 - after / 1.1;
    circle(ctx, after * 640);
    ctx.strokeStyle = '#e9fdff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    glow(ctx, 140 + 200 * after, '#daffff');
  }
  // 收取后仍保留湖面和纸鹤。
  ctx.fillStyle = '#dffaff';
  for (let i = 0; i < 90; i++) {
    const a = i * 2.4;
    const r = (25 + (i * 113) % 245) * (1 - Math.exp(-3 * after));
    const x = Math.cos(a) * r, y = Math.sin(a) * r + 40 * after * after;
    ctx.globalAlpha = (0.5 + 0.5 * Math.cos(7 * after + i)) * clamp(4 - after);
    ctx.fillRect(x - 2, y, 5, 1);
    ctx.fillRect(x, y - 2, 1, 5);
  }
  const reveal = clamp((after - 0.72) / 0.5);
  ctx.globalAlpha = reveal;
  ctx.translate(x0 - boss.x, height / 2 - boss.y + 12 * (1 - reveal));
  const ribbon = ctx.createLinearGradient(-x0, 0, x0, 0);
  ribbon.addColorStop(0, '#06112800');
  ribbon.addColorStop(0.25, '#061128e3');
  ribbon.addColorStop(0.75, '#061128e3');
  ribbon.addColorStop(1, '#06112800');
  ctx.fillStyle = ribbon;
  ctx.fillRect(-x0, -64, width, 128);
  ctx.fillStyle = '#e7d6ab';
  for (const y of [-55, 55]) ctx.fillRect(-130, y, 260, 0.8);
  ctx.textAlign = 'center';
  ctx.font = '600 33px "Noto Serif SC", SimSun, serif';
  ctx.fillStyle = '#ffebbc';
  ctx.fillText('符 卡 收 取', 0, 3);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#e1faff';
  ctx.fillText(level + '   ·   ' + clear.toFixed(2) + ' 秒   ·   无伤', 0, 32);
  ctx.restore();
}

export function createIceScene(canvas: HTMLCanvasElement, ctx: Pen) {
  const tip = new Path2D('M0 -52 2 -48 0 -44 -2 -48Z');
  const blue = ice();
  const gold = sprite((pen) => {
    glow(pen, 12, '#ffdb0070');
    circle(pen, bulletRadius.gold);
    pen.fillStyle = '#a99508';
    pen.fill();
    circle(pen, 7.4);
    pen.fillStyle = '#ffef46';
    pen.fill();
    circle(pen, 6);
    pen.fillStyle = '#fffef4';
    pen.fill();
  });
  function orb(kind: keyof typeof orbColors) {
    return sprite((pen) => {
      const color = orbColors[kind], radius = bulletRadius[kind];
      glow(pen, radius * 1.7, color + 'af');
      circle(pen, radius);
      pen.fillStyle = kind === 'frozen' ? '#35435d' : '#181c48';
      pen.fill();
      circle(pen, radius - 0.9);
      pen.fillStyle = color;
      pen.fill();
      circle(pen, radius - 2.8);
      pen.fillStyle = '#fff';
      pen.fill();
    });
  }
  const images = {
    ice: blue, hail: blue, needle: blue, gold,
    red: orb('red'), green: orb('green'), amber: orb('amber'), violet: orb('violet'),
    frozen: orb('frozen'), blue: orb('blue'),
  };

  function draw(image: HTMLCanvasElement, x: number, y: number, angle: number, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.drawImage(image, -24, -24, 48, 48);
    ctx.restore();
  }

  return (seconds: number, level: IceLevel, replay: boolean, drawBoss: (time: number, section: Section) => void, section: Section) => {
    const t = seconds / 8; // 背景飘雪与光环的周期
    const { clear } = flight(level, section);
    const after = seconds - clear;
    const boss = bossAt(Math.min(seconds, clear), level, section);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#c1eaff';
    for (let i = 0; i < 36; i++) {
      const x = (i * 137.5) % width + 9 * Math.sin(tau * t + i);
      const y = (i * i * 13.7 + t * height) % height;
      ctx.globalAlpha = 0.18 + 0.13 * Math.sin(i + t * tau * 3);
      ctx.fillRect(x, y, i % 3 ? 1.3 : 2, i % 3 ? 1.3 : 2);
    }
    ctx.globalAlpha = 1;
    if (after < 0.3) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      ctx.scale(0.5, 0.5);
      ctx.globalAlpha = clamp(1 - after / 0.3);
      halo(ctx, t, tip);
      ctx.restore();
    }
    const hp = replay ? feathers(ctx, seconds, level, section) : 1;
    if (section === 'freeze') {
      const wave = (freezePhase(seconds) - freezeBeat.stop) / 0.48;
      if (wave >= 0 && wave < 1) {
        ctx.save();
        ctx.translate(boss.x, boss.y);
        ctx.globalAlpha = (1 - wave) * 0.75;
        circle(ctx, 20 + wave * 490);
        ctx.fillStyle = '#d8dfff55';
        ctx.fill();
        ctx.strokeStyle = '#eceaff';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.restore();
      }
    }
    if (!replay && after < 0) {
      if (section === 'opening') guides(ctx, seconds, level);
      else {
        // 统一取 0.14 秒的速度向量。冻结期间静止的白弹不画尾迹。
        ctx.beginPath();
        patternAt(seconds, level, (_, x, y, angle, scale, speed) => {
          if (!speed) return;
          const length = speed * 0.14 * scale;
          ctx.moveTo(x, y);
          ctx.lineTo(x + Math.sin(angle) * length, y - Math.cos(angle) * length);
        }, section);
        ctx.strokeStyle = '#aff5ff91';
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }
    }
    if (after < 1) {
      patternAt(Math.min(seconds, clear), level, (kind, x, y, angle, scale) => {
        const fade = after < 0 ? 0 : clamp((after - Math.hypot(x - boss.x, y - boss.y) / 640) / 0.15);
        if (fade >= 1) return;
        const image = images[kind];
        const size = image === blue ? bulletRadius[kind] / bulletRadius.ice : 1;
        draw(image, x, y, angle, scale * size * (1 - fade));
      }, section);
    }
    // 光环垫底，精灵盖在发射点上。密集出弹时也能看清脸和动作。
    if (after < 0.3) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      ctx.scale(0.5, 0.5);
      ctx.globalAlpha = clamp(1 - after / 0.3);
      drawBoss(seconds, section);
      ctx.restore();
    }
    if (replay) {
      crane(ctx, seconds, level, after, section);
      if (after < 0) gauge(ctx, seconds, hp, level, section);
    }
    if (after >= 0) finish(ctx, after, level, clear, section);
  };
}
