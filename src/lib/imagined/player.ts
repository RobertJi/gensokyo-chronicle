import { orleans } from '../../data/imagined';
import { studyChart } from '../th06/study';
import { orleansScene } from './orleans';
import routes from './routes.json';

export function mountOrleans(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const chart = orleansScene(routes[`${orleans.preview}-${orleans.rank}`]);
  // 给密集的弹列留出空隙。弹心、速度和判定半径仍由弹道脚本决定。
  const scene = studyChart(chart, 'alice', {
    rankLabel: orleans.rank,
    bulletScale: { green: .85, gold: .65 },
  });
  const play = root.querySelector<HTMLButtonElement>('.play')!;
  const speed = root.querySelector<HTMLButtonElement>('.speed')!;
  const progress = root.querySelector<HTMLInputElement>('input')!;
  const clock = root.querySelector<HTMLElement>('.time span')!;
  const announcement = root.querySelector<HTMLElement>('[role="status"]')!;
  const fps = 60;
  const last = scene.chart.duration * fps;
  progress.max = String(last);
  let frame = 0, rate = 1;
  let playing = false, request = 0, startedAt = 0, firstFrame = 0;

  function render() {
    // 恰逢分裂的整帧取子弹生成后的状态。
    scene.draw(ctx!, frame / fps + 1e-9, true);
    const time = (frame / fps).toFixed(2);
    clock.textContent = time;
    progress.value = String(frame);
    progress.setAttribute('aria-valuetext', time + ' 秒');
    announcement.textContent = frame === last ? orleans.rank + ' 符卡收取，纸鹤无伤通关。' : '';
  }

  function setPlaying(value: boolean) {
    playing = value;
    play.classList.toggle('playing', value);
    play.ariaLabel = play.title = value ? '暂停' : frame === last ? '重新播放' : '播放';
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
    const next = Math.min(last, firstFrame + passed);
    if (frame !== next) {
      frame = next;
      if (frame === last) return setPlaying(false);
      render();
    }
    request = requestAnimationFrame(tick);
  }

  play.onclick = () => {
    if (frame === last) frame = 0;
    setPlaying(!playing);
  };
  root.querySelector<HTMLButtonElement>('.replay')!.onclick = () => {
    frame = 0;
    setPlaying(true);
  };
  speed.onclick = () => {
    rate = rate === 1 ? .5 : 1;
    speed.textContent = rate + '×';
    speed.ariaLabel = speed.title = rate === 1 ? '切换到半速' : '切换到原速';
    if (playing) setPlaying(true);
  };
  progress.oninput = () => {
    frame = progress.valueAsNumber;
    setPlaying(false);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) setPlaying(false);
  });
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.querySelector<HTMLElement>('.poster')!.hidden = true;
  root.querySelector<HTMLElement>('.player')!.hidden = false;
  canvas.hidden = false;
}
