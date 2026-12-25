export type Difficulty = 'E' | 'N' | 'H' | 'L' | 'EX' | 'PH' | 'LW' | 'OD' | 'Lv2' | 'Lv3' | 'Boss';

export interface Track {
  ja: string;
  zh: string;
  use: string;
}

export interface Character {
  id: string;
  name: string;
  nameJa: string;
  nameEn: string;
  /** 本作中的称号（二つ名） */
  title: string;
  titleJa?: string;
  species: string;
  ability?: string;
  abilityJa?: string;
  residence?: string;
  /** 在本作中的位置，如「1 面关底 Boss」 */
  role: string;
  roleKind: 'player' | 'midboss' | 'boss' | 'final' | 'extra';
  /** 角色代表色 */
  color: string;
  /** 占位图上的一个字 */
  emblem: string;
  /** 一句话 */
  summary: string;
  /** 人物介绍 */
  profile: string[];
  /** 在本作中的故事 */
  story: string[];
  /** 小知识 */
  trivia?: string[];
  themes?: Track[];
  /** 外貌的文字描述，同时用作图片 alt */
  look: string;
  /** 站内人物图和 look 对不上时，图片 alt 改用这一段 */
  portraitAlt?: string;
  /** 本作没有单独立绘时，沿用哪一张图（public/images 下的路径，不含扩展名） */
  image?: string;
}

export type Motif =
  | 'ring' | 'spiral' | 'fan' | 'rain' | 'star' | 'cage'
  | 'cross' | 'burst' | 'wave' | 'knives' | 'beam' | 'maze';

/** 符卡的解说，按日文符名登记 */
export interface CardNote {
  zh: string;
  /** 英文/外来语原词 */
  origin?: string;
  /** 名字是什么意思 */
  meaning: string;
  /** 弹幕是什么样（有把握才写） */
  pattern?: string;
  /** 有独立演示的符卡才显示播放入口 */
  preview?: `${'th06' | 'th07' | 'th08' | 'th09' | 'th10' | 'th11' | 'th12' | 'th13' | 'th14' | 'th15' | 'th16' | 'th17' | 'th18' | 'th19' | 'th20' | 'orig'}-${string}`;
  motif: Motif;
  /** 图案主色，缺省用角色色 */
  hue?: string;
}

/** src/data/cards/*.json 里的一行：游戏内编号、原名、关卡、难度 */
export interface RawCard {
  no: number;
  ja: string;
  stage: string;
  lv: string[];
}

/** 一段编号归谁用、显示在哪一组 */
export interface OwnerRange {
  from: number;
  to: number;
  owner: string;
  /** 卡片上显示的位置，如「3 面道中」 */
  stage: string;
  /** 符卡页的分组标题，缺省取 stage 去掉「道中」 */
  group?: string;
}

/** 不在游戏编号里的符卡：自机 Bomb、重制版追加等 */
export interface ExtraCard extends CardNote {
  no: string;
  owner: string;
  ja: string;
  stage: string;
  group: string;
  diffs?: Difficulty[];
  /** 排在编号符卡之前还是之后 */
  place: 'before' | 'after';
  /** 卡片左上角的小字，缺省按 no 推断（自机 / 新典） */
  label?: string;
}

export interface SpellCard extends CardNote {
  /** 锚点用：首个编号，或 P1 / EX1 */
  id: string;
  /** 显示用：No. 3–6 / 自机 / 新典 EX1 */
  label: string;
  owner: string;
  ja: string;
  stage: string;
  group: string;
  diffs: Difficulty[];
}

export interface Stage {
  id: string;
  label: string;
  /** 没有正式关卡标题的作品（如对战作）可以不填，只写 titleZh */
  titleJa?: string;
  titleZh: string;
  titleEn?: string;
  place: string;
  text: string;
  midboss?: string[];
  boss: string[];
  /** boss 一栏的小标题，缺省「关底」 */
  bossLabel?: string;
  tracks: Track[];
  scene?: string; // 场景图文件名（不含扩展名）
}
