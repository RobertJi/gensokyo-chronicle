import type { SpellCard } from '../data/types';
import { createIceFairy } from './iceFairy';
import { bossAt, patternAt, stage } from './iceTimeline';

type BossSprite = (ctx: CanvasRenderingContext2D) => (seconds: number) => void;

// 以符卡所属人物为准。没有对应精灵时保留普通纹样，不借用其他角色。
export const bossSprites = new Map<string, BossSprite>([['cirno', createIceFairy]]);
export const hasPreview = (card: SpellCard) => !!card.preview && bossSprites.has(card.owner);

export function drawPoster(
  canvas: HTMLCanvasElement,
  sprite: BossSprite,
  level: 'Normal' | 'Hard',
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const time = level === 'Normal' ? 3.4 : 1.55;
  const boss = bossAt(time, level);
  ctx.setTransform(canvas.width / stage.width, 0, 0, canvas.height / stage.height, 0, 0);
  ctx.clearRect(0, 0, stage.width, stage.height);
  const light = ctx.createRadialGradient(boss.x, boss.y, 0, boss.x, boss.y, 145);
  light.addColorStop(0, '#438cefaa');
  light.addColorStop(1, '#3762be00');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, stage.width, stage.height);
  patternAt(time, level, (kind, x, y, angle, scale) => {
    const gold = kind === 'gold';
    ctx.beginPath();
    ctx.ellipse(x, y, (gold ? 9 : 5.5) * scale, (gold ? 9 : 11) * scale, angle, 0, 2 * Math.PI);
    ctx.lineWidth = gold ? 5 : 3.5;
    ctx.fillStyle = gold ? '#ffffd6' : '#cff5ff';
    ctx.strokeStyle = gold ? '#ffbc28' : '#499aff';
    ctx.fill();
    ctx.stroke();
  });
  // 缩略图的精灵单独缩放，不影响弹幕和播放器。
  ctx.save();
  ctx.translate(boss.x, boss.y + 15);
  ctx.scale(0.975, 0.975);
  sprite(ctx)(time);
  ctx.restore();
}
