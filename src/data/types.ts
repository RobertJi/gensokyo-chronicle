export type Difficulty = 'E' | 'N' | 'H' | 'L' | 'EX' | 'PH';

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
}

export type Motif =
  | 'ring' | 'spiral' | 'fan' | 'rain' | 'star' | 'cage'
  | 'cross' | 'burst' | 'wave' | 'knives' | 'beam' | 'maze';

export interface SpellCard {
  /** 游戏内编号；自机符卡用 P1…，新典追加用 EX1… */
  no: string;
  owner: string; // character id
  ja: string;
  zh: string;
  /** 英文/外来语原词 */
  origin?: string;
  stage: string;
  diffs: Difficulty[];
  /** 名字是什么意思 */
  meaning: string;
  /** 弹幕是什么样 */
  pattern?: string;
  motif: Motif;
  /** 图案主色，缺省用角色色 */
  hue?: string;
}

export interface Stage {
  id: string;
  label: string;
  titleJa: string;
  titleZh: string;
  titleEn: string;
  place: string;
  text: string;
  midboss?: string[];
  boss: string[];
  tracks: Track[];
  scene?: string; // 场景图文件名（不含扩展名）
}
