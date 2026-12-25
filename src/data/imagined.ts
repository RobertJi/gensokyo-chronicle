// 栏目独立于原作编号表，按演示 ID 挂回符卡和人物页。
export const orleans = {
  game: 'th07',
  preview: 'th07-32',
  rank: 'Moonfall',
  baseRank: 'Lunatic', // 原符卡的弹道参数，独立于想象版难度。
  href: '/imagined/orleans-split/',
  question: '如果绿鳞弹再分裂一次？',
} as const;

// 本站原创的人物，资料在 src/data/orig/，弹幕在 src/lib/orig/。
export const ichika = {
  href: '/imagined/ichika/',
  rank: 'Lunatic',
  question: '如果畜生界有一位不肯化龙的蛟？',
} as const;

export const imaginedCards = [orleans];
