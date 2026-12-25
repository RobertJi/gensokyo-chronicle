import type { SpellCard } from '../data/types';
export const isChart = (id?: string) => !!id && (id.startsWith('th06-') || id.startsWith('th07-') || id.startsWith('th08-') || id.startsWith('th09-') || id.startsWith('th10-') || id.startsWith('th17-') || id.startsWith('th18-') || id.startsWith('th19-') || id.startsWith('th16-') || id.startsWith('th14-') || id.startsWith('th13-') || id.startsWith('th15-') || id.startsWith('th11-') || id.startsWith('th12-') || id.startsWith('th20-') || id.startsWith('orig-'));
export const hasPreview = (card: SpellCard) => isChart(card.preview);

/** 自创作品借用旧都和畜生界的场景图，按符卡的首个编号 */
const borrowed: Record<string, string> = {
  1: 'th11/scenes/former-capital', 5: 'th11/scenes/former-capital', 9: 'th17/scenes/beast-metropolis', 13: 'th17/scenes/beast-metropolis',
  17: 'th17/scenes/hell-checkpoint', 21: 'th17/scenes/hell-checkpoint', 25: 'th11/scenes/former-capital', 29: 'th17/scenes/beast-realm-sky', 33: 'th17/scenes/beast-realm-sky',
};
/** 场景图在 public/images 下的路径，不含扩展名 */
export const sceneStem = (gameId: string, card: SpellCard) =>
  card.preview?.startsWith('orig-') ? borrowed[card.preview.slice(5)] : gameId + '/scenes/' + backdrop(card);

export function backdrop(card: SpellCard) {
  if (card.preview?.startsWith('th09-')) return ({ komachi: 'sanzu-river', eiki: 'muenzuka', yuuka: 'sunflower-field' } as Record<string, string>)[card.owner] ?? 'flower-field';
  if (card.preview?.startsWith('th10-')) {
    if (card.stage.startsWith('Extra')) return 'moriya-shrine-night';
    return ['autumn-foothills','sea-of-trees','ravine','waterfall','moriya-shrine','wind-god-lake'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th20-')) {
    if (card.stage.startsWith('Extra')) return 'mirage-city';
    return ['sanctuary-forest','sanctuary-stream','underground-altar','great-pyramid','pyramid-interior','sealed-shrine'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th17-')) {
    if (card.stage.startsWith('Extra')) return 'beast-realm-wasteland';
    return ['sai-no-kawara','sanzu-river-fish','hell-checkpoint','beast-realm-sky','beast-metropolis','primate-spirit-garden'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th18-')) {
    if (card.stage.startsWith('Extra')) return 'mine-tunnels';
    return ['mountain-foot-rain','forest-cliff','alpine-snowfield','rainbow-dragon-cave','summit-dusk','lunar-rainbow-market'][Number(card.stage[0])-1];
  }
  if (card.preview?.startsWith('th19-'))
    return ({鬼杰组:'sanctuary-monkeys',劲牙组:'forest-traps',刚欲同盟:'blood-pool-hell',幕后:'yomi-road'} as Record<string,string>)[card.stage] ?? 'ownerless-land';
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
  if ((card.owner === 'ran' || card.owner === 'yukari' || card.stage.startsWith('Extra')) && card.preview?.startsWith('th07-')) return 'night-sakura';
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
