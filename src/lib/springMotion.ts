// 画布与水彩封面共用坐标系，动效仅绘制在透明层上。
export function initSpringMotion(cover: HTMLElement) {
  const canvas = cover.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx || !window.Path2D || !window.IntersectionObserver) return;
  const motion = cover.querySelector<HTMLButtonElement>('.breeze')!;
  motion.hidden = false;
  const preferStatic = matchMedia('(prefers-reduced-motion: reduce)');
  let running = !preferStatic.matches,
    inView = true,
    raf = 0,
    time = 0,
    prev = 0,
    breeze = 0,
    wind = 0;
  // 固定初始分布，暂停或切回前台时保持连续。
  const rand = (() => {
    let s = 7821;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  })();
  const drifts = Array.from({ length: 21 }, (_, i) => ({
    x: 915 + 1050 * rand(),
    z: 0.75 + rand() * 1.37,
    start: rand(),
    phase: rand() * 6.28,
    period: 8 + rand() * 10,
    sway: 26 + 36 * rand(),
    slide: 200 + rand() * 265,
    tint: ['#e6897f', '#ffc6b4', '#bd4d46', '#de725f', '#ffe7d4'][i % 5],
  }));
  const flashes = Array.from({ length: 68 }, (_, i) => ({
    x: (i < 47 ? 1202 : 1575) + (rand() - 0.5) * (i < 47 ? 462 : 352),
    y: 536 + rand() * 232,
    speed: 1.1 + rand() * 2.0,
    start: 6.28 * rand(),
    span: 5 + 30 * rand(),
  }));
  const glints = Array.from({ length: 20 }, () => ({
    x: 930 + rand() * 728,
    y: 516 + rand() * 239,
    start: 6.28 * rand(),
    speed: 1 + rand() * 1.3,
    size: 2 + rand() * 4,
  }));
  function sparkle(x: number, y: number, r: number, opacity: number, c: string) {
    ctx.globalAlpha = opacity;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.35);
    ctx.quadraticCurveTo(x + 0.6, y - 0.6, x + r, y);
    ctx.quadraticCurveTo(x + 0.6, y + 0.6, x, y + r * 1.35);
    ctx.quadraticCurveTo(x - 0.6, y + 0.6, x - r, y);
    ctx.quadraticCurveTo(x - 0.6, y - 0.6, x, y - r * 1.35);
    ctx.fill();
  }
  const petal = new Path2D('M-7 0 C-1 -5 6 -4.5 9 -1.5 L6.8 0 9 1.5 C5 6 -3 4.5 -7 0Z');
  function frame(t: number) {
    ctx.setTransform(canvas.width / 1962, 0, 0, canvas.height / 801, 0, 0);
    ctx.clearRect(0, 0, 1962, 801);
    breeze += (wind - breeze) * 0.037;
    // 日轮、湖面的反光和落樱依次叠加。
    ctx.save();
    ctx.translate(1248, 330);
    ctx.rotate(t * 0.026);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, i ? 235 : 226, 0, Math.PI * 2);
      ctx.strokeStyle = i ? '#945b33' : '#925932';
      ctx.globalAlpha = i ? 0.46 : 0.32;
      ctx.setLineDash(i ? [2.5, 8.9] : []);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      for (let j = 0; j < 8; j++) {
        ctx.globalAlpha = 0.52 - 0.043 * j;
        ctx.beginPath();
        ctx.ellipse(1.9 * j * j, -198 - j * 12, 1.85 + j * 0.34, 2.7 + j * 0.53, j * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? '#bd4633' : '#ab723e';
        ctx.fill();
      }
      if (i % 2 === 0) sparkle(0, -235, 10, 0.82, '#aa6530');
    }
    ctx.restore();
    for (const l of flashes) {
      const shine = Math.max(0, Math.sin(t * l.speed + l.start)),
        x = l.x + 9 * Math.cos(t * 0.74 + l.start);
      ctx.globalAlpha = 0.72 * shine;
      ctx.fillStyle = '#fff8cd';
      ctx.beginPath();
      ctx.ellipse(x, l.y, 1 + l.span * shine, 1.15 * shine, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const g of glints) {
      const shine = Math.pow(Math.max(0, Math.cos(g.start + g.speed * t)), 9);
      if (shine > 0.015) sparkle(g.x, g.y, g.size * shine, shine, '#fffeec');
    }
    for (const f of drifts) {
      const p = (t / f.period + f.start) % 1;
      const phase = f.phase + p * 15.7;
      const x = f.x - f.slide * p + Math.sin(phase) * f.sway + breeze * 43 * f.z;
      const y = -25 + p * 771 + 14 * Math.sin(phase * 2);
      const size = f.z * (0.76 + 0.24 * Math.cos(phase));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.56 + 0.86 * Math.sin(phase + 0.4) + 0.34 * Math.sin(phase * 2));
      ctx.scale(size, size * (0.13 + 0.87 * Math.abs(Math.sin(phase * 1.5))));
      ctx.globalAlpha = Math.min(0.9, p * 8, (1 - p) * 8);
      ctx.fillStyle = f.tint;
      ctx.fill(petal);
      ctx.strokeStyle = '#b650432b';
      ctx.lineWidth = 0.68;
      ctx.stroke(petal);
      ctx.fillStyle = '#ffefe1a6';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.quadraticCurveTo(5, -8, 9, -1.5);
      ctx.lineTo(6.8, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // 最高约 30 帧，离开首屏即停止重绘。
  function loop(now: number) {
    if (now - prev > 32) {
      time += Math.min(68, now - prev) * 0.001;
      frame(time);
      prev = now;
    }
    raf = requestAnimationFrame(loop);
  }
  function resetMotion() {
    cancelAnimationFrame(raf);
    const enabled = running && inView && !document.hidden;
    if (enabled) {
      prev = performance.now();
      raf = requestAnimationFrame(loop);
    }
    const label = running ? '暂停动效' : '开启动效';
    motion.title = label;
    motion.setAttribute('aria-label', label);
    motion
      .querySelector('path')!
      .setAttribute('d', running ? 'M5 3H8V17H5ZM12 3H15V17H12Z' : 'M5 2L17 10L5 18Z');
  }
  motion.onclick = () => {
    running = !running;
    resetMotion();
  };
  preferStatic.addEventListener('change', () => {
    running = !preferStatic.matches;
    resetMotion();
  });
  document.addEventListener('visibilitychange', resetMotion);
  cover.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') wind = (e.clientX / innerWidth - 0.5) * 1.6;
  });
  cover.addEventListener('pointerleave', () => (wind = 0));
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    resetMotion();
  }).observe(cover);
  frame(0);
  resetMotion();
}
