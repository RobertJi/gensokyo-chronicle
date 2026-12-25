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

// 自创作品：不属于东方 Project，首页上和正传分开列。
export const ownWorks = [
  {
    id: 'orig', year: 2026, name: '东方任侠传', short: '任侠传', nameJa: '東方任侠伝',
    subtitle: 'Ten Silent Years',
    incident: '替人顶罪十年的蛟，在旧都养着一院子孩子。',
    tone: '#8f2f3a', href: ichika.href, people: 1,
  },
] as const;

export const imaginedCards = [orleans];
