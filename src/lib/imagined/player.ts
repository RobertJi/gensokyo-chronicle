import { clamp, tau, type Hue, type Script } from '../th06/chart';
import { marionette, paintBullet } from '../th07/paint';
import { visitDolls } from '../th07/puppetry';
import { fps, openingFrame, orleansScene, period } from './orleans';

// 背景纹样跟随同一个阵心，避免把第一波的线条看成下一波的弹道。
function seal(ctx: CanvasRenderingContext2D, scene: Script, t: number) {
  const { x, y } = scene.boss(t);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * .17);
  ctx.beginPath();
  for (const r of [37, 43, 90, 93, 113]) {
    ctx.moveTo(r, 0);
    ctx.arc(0, 0, r, 0, tau);
  }
  for (let i = 0; i < 8; i++) {
    ctx.rotate(tau / 8);
    ctx.moveTo(0, -113);
    ctx.lineTo(90, 0);
    ctx.lineTo(-90, 0);
    ctx.closePath();
    ctx.moveTo(0, -113);
    ctx.quadraticCurveTo(44, -57, 0, -18);
    ctx.quadraticCurveTo(-44, -57, 0, -113);
  }
  ctx.strokeStyle = '#bed3ff50';
  ctx.stroke();
  ctx.restore();
}

const trails: Partial<Record<Hue, string>> = {
  silver: '#e2defb', red: '#ff8099', green: '#43efbe', gold: '#ffe463',
};

function draw(ctx: CanvasRenderingContext2D, scene: Script, single: boolean, t: number) {
  ctx.setTransform(ctx.canvas.width / 432, 0, 0, ctx.canvas.height / 504, 0, 0);
  ctx.clearRect(0, 0, 432, 504);
  seal(ctx, scene, t);
  visitDolls(scene, t, (p, hue, age, fade) => marionette(ctx, hue, age, p.x, p.y, fade));
  if (single) {
    // 只给刚分裂的子弹画出短暂的来路，整屏模式保留干净的弹形。
    scene.visit(t, (_, hue, _r, x, y, a, speed, _length, _scale, age) => {
      const color = trails[hue];
      if (age === undefined || age > .77 || !color) return;
      ctx.globalAlpha = .55 * clamp((.77 - age) / .46);
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * speed * age, y - Math.sin(a) * speed * age);
      ctx.lineTo(x, y);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
  let count = 0;
  scene.visit(t, (shape, hue, r, x, y, angle) => {
    if (x >= 0 && x < 432 && y >= 0 && y < 504) count++;
    const scale = hue === 'gold' ? (single ? 1 : .62) : (single ? 1.13 : .88);
    paintBullet(ctx, shape, hue, r, x, y, angle, scale);
  });
  return count;
}

export function mountOrleans(root: HTMLElement) {
  const original = root.querySelector<HTMLCanvasElement>('[data-field="original"] canvas')!.getContext('2d');
  const imagined = root.querySelector<HTMLCanvasElement>('[data-field="imagined"] canvas')!.getContext('2d');
  if (!original || !imagined) return;
  const counts = root.querySelectorAll('figcaption strong');
  const scopes = root.querySelectorAll<HTMLButtonElement>('[data-scope]');
  const modes = root.querySelectorAll<HTMLButtonElement>('[data-mode]');
  const cues = root.querySelectorAll<HTMLButtonElement>('[data-frame]');
  const play = root.querySelector<HTMLButtonElement>('.play')!;
  const speed = root.querySelector<HTMLButtonElement>('.speed')!;
  const progress = root.querySelector<HTMLInputElement>('input')!;
  const clock = root.querySelector<HTMLElement>('.time span')!;
  const announcement = root.querySelector<HTMLElement>('.announcement')!;
  const last = Math.round(period * fps);
  const pair = (single: boolean) => [orleansScene('original', single), orleansScene('imagined', single)];
  const branch = pair(true);
  let full: Script[] | undefined;
  let single = true;
  let frame = openingFrame, rate = 1, stopAt = last;
  let playing = false, request = 0, startedAt = 0, firstFrame = 0;

  function render() {
    const scenes = single ? branch : (full ??= pair(false));
    // 发射时刻由多个小数相加，恰逢整帧时要取分裂后的状态。
    const t = frame / fps + 1e-9;
    const before = draw(original!, scenes[0], single, t);
    const after = draw(imagined!, scenes[1], single, t);
    counts[0].textContent = String(before);
    counts[1].textContent = String(after);
    const time = (frame / fps).toFixed(2);
    clock.textContent = time;
    progress.value = String(frame);
    progress.setAttribute('aria-valuetext', time + ' 秒');
    for (const cue of cues) {
      if (Number(cue.dataset.frame) === frame) cue.setAttribute('aria-current', 'time');
      else cue.removeAttribute('aria-current');
    }
    if (!playing) announcement.textContent = time + ' 秒，原版 ' + before + ' 发，想象版 ' + after + ' 发。';
  }

  function setPlaying(value: boolean) {
    playing = value;
    play.classList.toggle('playing', value);
    play.ariaLabel = play.title = value ? '暂停' : '播放';
    cancelAnimationFrame(request);
    if (playing) {
      startedAt = performance.now();
      firstFrame = frame;
      request = requestAnimationFrame(tick);
    }
    render();
  }

  function tick(now: number) {
    const passed = Math.floor(Math.max(0, now - startedAt) * rate * fps / 1000);
    const next = Math.min(stopAt, firstFrame + passed);
    if (next !== frame) {
      frame = next;
      if (frame === stopAt) {
        stopAt = last;
        setPlaying(false);
        return;
      }
      render();
    }
    request = requestAnimationFrame(tick);
  }

  function setRate(value: number) {
    rate = value;
    speed.textContent = value + '×';
    speed.ariaLabel = speed.title = value === 1 ? '切换到半速' : '切换到原速';
  }
  function seek(to: number, start = false, end = last) {
    frame = to;
    stopAt = end;
    setPlaying(start);
  }
  play.onclick = () => {
    if (frame === last) frame = 0;
    setPlaying(!playing);
  };
  root.querySelector<HTMLButtonElement>('.replay')!.onclick = () => seek(0, true);
  speed.onclick = () => {
    setRate(rate === 1 ? .5 : 1);
    if (playing) setPlaying(true);
  };
  progress.oninput = () => seek(progress.valueAsNumber);
  for (const cue of cues) cue.onclick = () => seek(Number(cue.dataset.frame));
  for (const scope of scopes) scope.onclick = () => {
    single = scope.dataset.scope === 'single';
    for (const button of scopes) button.ariaPressed = String(button === scope);
    render();
  };
  function showVersion(version: string) {
    root.dataset.version = version;
    for (const button of modes) button.ariaPressed = String(button.dataset.mode === version);
  }
  for (const mode of modes) mode.onclick = () => showVersion(mode.dataset.mode!);
  root.querySelector<HTMLButtonElement>('.slow')!.onclick = () => {
    showVersion('imagined');
    setRate(.5);
    seek(fps, true, 5.5 * fps);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) setPlaying(false);
  });
  render();
  root.classList.add('ready');
  root.querySelectorAll<HTMLElement>('.poster').forEach(p => p.hidden = true);
  root.querySelectorAll<HTMLElement>('.views,.switch,.controls,canvas,figcaption span').forEach(el => el.hidden = false);
}
