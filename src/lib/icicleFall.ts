// 各作演示共用的部件：纸鹤、光羽、血条、收取画面和柔光。
const width = 432, height = 504, x0 = width / 2;
const tau = Math.PI * 2;
type Pen = CanvasRenderingContext2D;
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function circle(ctx: Pen, radius: number) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, tau);
}

export function glow(ctx: Pen, radius: number, color: string) {
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = light;
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
}

export function crane(ctx: Pen, seconds: number, { x, y }: {x: number, y: number}, prev: {x: number}, after: number) {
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

export function feathers(ctx: Pen, seconds: number, volleys: { x: number, y: number, start: number, hit: number, endX: number, endY: number }[]) {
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

export function gauge(ctx: Pen, seconds: number, hp: number, limit: number) {
  ctx.save();
  ctx.fillStyle = '#061431d9';
  ctx.fillRect(23, 18, 328, 18);
  ctx.fillStyle = '#f0fcff';
  ctx.font = 'bold 13px monospace';
  // 略过宣言，直接从第一轮出弹前的倒计时开始。
  ctx.fillText(String(Math.ceil(limit - seconds)), 40, 32);
  ctx.fillStyle = '#35516a';
  ctx.fillRect(80, 25, 262, 4);
  ctx.fillStyle = '#93ecff';
  ctx.fillRect(80, 25, hp * 262, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(79 + hp * 262, 23, 2, 8);
  ctx.restore();
}

export function finish(ctx: Pen, after: number, level: string, clear: number, boss: {x: number, y: number}) {
  ctx.save();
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
