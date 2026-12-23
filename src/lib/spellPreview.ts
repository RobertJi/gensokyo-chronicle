import type { SpellCard } from '../data/types';
import { createIceFairy } from './iceFairy';
import { bossAt, isHail, patternAt, stage, type IceLevel, type Section } from './iceTimeline';
import { orbColors } from './iceField';

type BossSprite = (ctx: CanvasRenderingContext2D) => (seconds: number, section: Section, level: IceLevel) => void;
export type Preview = Exclude<NonNullable<SpellCard['preview']>, `th${string}-${string}`>;
export const isChart = (id?: string) => !!id && (id.startsWith('th06-') || id.startsWith('th07-') || id.startsWith('th08-') || id.startsWith('th10-') || id.startsWith('th17-') || id.startsWith('th16-') || id.startsWith('th14-') || id.startsWith('th13-') || id.startsWith('th15-') || id.startsWith('th11-') || id.startsWith('th12-'));
export const previews = {
  'icicle-fall': { section: 'opening', level: 'Normal', time: 3.4 },
  hailstorm: { section: 'opening', level: 'Hard', time: 1.55 },
  'perfect-freeze': { section: 'freeze', level: 'Normal', time: 2.55 },
  'diamond-blizzard': { section: 'blizzard', level: 'Normal', time: 4.6 },
} as const satisfies Record<Preview, { section: Section, level: IceLevel, time: number }>;

export function previewFor(section: Section, level: IceLevel): Preview | undefined {
  if (section === 'freeze') return 'perfect-freeze';
  if (section === 'blizzard') return level === 'Easy' ? undefined : 'diamond-blizzard';
  return isHail(level) ? 'hailstorm' : 'icicle-fall';
}

// 以符卡所属人物为准。没有对应精灵时保留普通纹样，不借用其他角色。
export const bossSprites = new Map<string, BossSprite>([['cirno', createIceFairy]]);
export const hasPreview = (card: SpellCard) => !!card.preview && (isChart(card.preview) || bossSprites.has(card.owner));

export function backdrop(card: SpellCard) {
  if (card.preview?.startsWith('th10-')) {
    if (card.stage.startsWith('Extra')) return 'moriya-shrine-night';
    return ['autumn-foothills','sea-of-trees','ravine','waterfall','moriya-shrine','wind-god-lake'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th17-')) {
    if (card.stage.startsWith('Extra')) return 'beast-realm-wasteland';
    return ['sai-no-kawara','sanzu-river-fish','hell-checkpoint','beast-realm-sky','beast-metropolis','primate-spirit-garden'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th16-')) {
    if (card.stage.startsWith('Extra')) return 'back-doors-dark';
    return ['summer-sky','autumn-mountain','shrine-cherry-sea','snow-forest','land-of-back-doors','okina-throne'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th14-')) {
    if (card.stage.startsWith('Extra')) return 'thunderclouds';
    return ['misty-lake-summer','willow-canal','bamboo-full-moon','storm-clouds','upside-down-castle','castle-keep'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th13-')) {
    const stage=card.stage==='Overdrive'?[1,2,3,4,5,5,6,7][Number(card.id)-120]:
      card.stage.startsWith('Extra')?7:Number(card.stage[0]);
    return ['netherworld-night-cherry','temple-approach','temple-graveyard','cave-to-mausoleum',
      'hall-of-dreams','divine-spirit-mausoleum','temple-night-sky'][stage-1];
  }
  if (card.preview?.startsWith('th15-')) {
    if (card.stage.startsWith('Extra')) return 'nightmare-world';
    return ['mountain-purified','mountain-lake-moonlight','dream-world','lunar-capital','sea-of-tranquility','sea-earthrise'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th11-')) {
    if (card.stage.startsWith('Extra')) return 'moriya-shrine-winter';
    return ['wind-cave','deep-road-bridge','former-capital','palace-of-earth-spirits','blazing-hell','underground-sun'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th12-')) {
    if (card.stage.startsWith('Extra')) return 'night-sky-ufo';
    return ['spring-path','spring-clouds','ship-exterior','ship-interior','makai','hokkai'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th08-')) {
    if (card.stage.startsWith('Extra')) return 'bamboo-fire';
    return ({wriggle:'firefly-forest',mystia:'night-road',keine:'human-village',reisen:'eientei-corridor',
      eirin:'false-passage',kaguya:'true-moon',mokou:'bamboo-fire'} as Record<string,string>)[card.owner] ?? 'bamboo-forest';
  }
  if ((card.owner === 'ran' || card.owner === 'yukari') && card.preview?.startsWith('th07-')) return 'night-sakura';
  if (card.preview?.startsWith('th07-') && card.stage.startsWith('6'))
    return card.owner === 'youmu' ? 'stairway' : Number(card.preview.slice(5)) >= 109 ? 'saigyou-ayakashi' : 'night-sakura';
  if (card.preview?.startsWith('th07-')) return card.stage.startsWith('5') ? 'stairway' : card.stage.startsWith('4') ? 'above-clouds' : card.owner === 'alice' ? 'snowy-forest' : card.owner === 'chen' ? 'mayohiga' : 'snowfield';
  if (card.stage.startsWith('Extra')) return 'basement';
  if (card.stage.startsWith('6')) return 'clock-tower';
  return ({
    rumia: 'forest-night', meiling: 'mansion-gate', patchouli: 'library', sakuya: 'corridor',
    reimu: 'forest-night', marisa: 'mansion-gate',
  } as Record<string, string>)[card.owner] ?? 'misty-lake';
}

export function drawPoster(
  canvas: HTMLCanvasElement,
  sprite: BossSprite,
  id: Preview,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { section, level, time } = previews[id];
  const boss = bossAt(time, level, section);
  ctx.setTransform(canvas.width / stage.width, 0, 0, canvas.height / stage.height, 0, 0);
  ctx.clearRect(0, 0, stage.width, stage.height);
  const light = ctx.createRadialGradient(boss.x, boss.y, 0, boss.x, boss.y, 145);
  light.addColorStop(0, '#438cefaa');
  light.addColorStop(1, '#3762be00');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, stage.width, stage.height);
  patternAt(time, level, (kind, x, y, angle, scale) => {
    const orb = kind === 'gold' ? '#ffbc28' : Object.hasOwn(orbColors, kind) ? orbColors[kind as keyof typeof orbColors] : null;
    ctx.beginPath();
    ctx.ellipse(x, y, (orb ? 9 : 5.5) * scale, (orb ? 9 : 11) * scale, angle, 0, 2 * Math.PI);
    ctx.lineWidth = orb ? 5 : 3.5;
    ctx.fillStyle = orb ? '#fffff4' : '#cff5ff';
    ctx.strokeStyle = orb ?? '#499aff';
    ctx.fill();
    ctx.stroke();
  }, section);
  // 缩略图的精灵单独缩放，不影响弹幕和播放器。
  ctx.save();
  ctx.translate(boss.x, boss.y + 15);
  ctx.scale(0.975, 0.975);
  sprite(ctx)(time, section, level);
  ctx.restore();
}
