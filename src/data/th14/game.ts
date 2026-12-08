import type { Stage, Track } from '../types';

export const overview = {
  lead: '夏天，一向老实的妖怪闹了起来，连巫女手里的御祓棒也开始自己乱动。有人想把幻想乡的强弱倒过来。',
  intro: [
    '《东方辉针城》是东方 Project 的第十四作，2013 年夏天发售。咲夜在这一作里回到了自机的位置。',
    '事情有两头。一头是妖怪：人鱼、辘轳首、狼人，这些平时躲着人的弱小妖怪突然变得好斗。另一头是道具：三位主角用惯了的武器各自有了意志，放着不管也会自己动。',
    '两件事的源头是同一样东西：童话《一寸法师》里那把能实现愿望的万宝槌。一个天邪鬼骗了小人族的末裔，让她挥动槌子，许下「让弱者翻身」的愿望。槌子的魔力洒遍幻想乡，弱小的妖怪得了力量，不会说话的道具成了付丧神。',
    '主角一路往上，穿过风暴，在云层上面看见一座倒悬的城。城的名字叫辉针城。',
  ],
  facts: [
    { dt: '发售', dd: '2013 年 8 月 12 日（Comic Market 84）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '120 张（各难度分别编号）' },
  ],
  keyVisualAlt: '风暴的云层上方，一座日本式的城倒悬在夜空里',
  keyVisualEmblem: '针',
  castLead: '三位自机，以及从雾之湖到天上的城一路上会遇到的所有 Boss。',
  stagesLead: '从雾之湖出发，经过村外的运河和满月的竹林，穿过风暴，进入倒悬在天上的城。',
  cardsLead: '游戏里的符卡编号到 120，同一张符卡的各个难度分开编号。这里并成 61 条，每一条都写了名字的意思。4 面按有没有使用妖器分成两组，一局只会遇到其中一组。',
  teaser: ['23', '45', '61', '73', '77', '97', '105', '112'],
  groupNotes: {
    '1 面': '先是琪露诺的一张，然后是若鹭姬。人鱼的符卡是尾鳍、鳞片和浪。',
    '2 面': '赤蛮奇的符卡只有一个主题：头。飞出去，变多，再变多。',
    '3 面': '影狼的符卡是狼的牙、狼的嚎叫和狼的扑击。',
    '4 面 · 使用妖器': '选了 A 装备、带着妖器的时候，关底 Boss 是姐姐弁弁。琵琶的符卡讲的是《平家物语》。',
    '4 面 · 不用妖器': '选了 B 装备、不带妖器的时候，关底 Boss 是妹妹八桥。筝的符卡里写着这次事件的口号：下克上。',
    '5 面': '正邪的符卡全是「反过来」：画面左右翻、上下翻、整个转过来。符名也多半是把现成的词改掉一个字。',
    '6 面': '针妙丸的符卡出自《一寸法师》：小人、针做的剑、让东西变大的小槌。',
    'Extra': '通关正篇后开放。先是九十九姐妹合用的两张，然后是雷鼓。雷鼓的符卡按一鼓、二鼓编号，一直数到八鼓。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '妖器', text: '三位自机各有 A、B 两种装备。A 是使用那件有了意志的武器，B 是不用。两种选法的剧情不同：用妖器的时候，主角多少是被武器牵着走的。4 面的关底 Boss 也因此不同。' },
    { name: '一次收得越多越好', text: '飞到画面上方可以把道具一次全部收回。一次收到的道具越多，得分倍率越高，最高 2.0 倍；收得够多，还会多给一块残机或 Bomb 的碎片。什么时候上去收，是这一作打法的核心。' },
    { name: '翻转', text: '5 面 Boss 的符卡会把画面左右翻转、上下颠倒，或者整个转一百八十度。操作没变，眼睛看到的方向变了。' },
    { name: '符卡练习', text: '和上一作一样，见过的符卡可以单独拿出来练。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleZh: '起雾的湖',
    place: '雾之湖',
    text: '夏天的湖上起着雾。妖精比平时凶，湖里有人探出头来。',
    midboss: ['cirno'], boss: ['wakasagihime'], scene: 'misty-lake-summer',
    tracks: [
      { ja: 'ミストレイク', zh: 'Mist Lake', use: '道中' },
      { ja: '秘境のマーメイド', zh: '秘境的人鱼', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleZh: '柳树下的运河',
    place: '村外的运河',
    text: '人类村落边上的运河，两岸种着柳树。柳树下站着一个人。',
    midboss: ['sekibanki'], boss: ['sekibanki'], scene: 'willow-canal',
    tracks: [
      { ja: '運河を行き交う人妖', zh: '往来于运河的人与妖', use: '道中' },
      { ja: '柳の下のデュラハン', zh: '柳树下的无头骑士', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleZh: '满月的竹林',
    place: '迷途竹林',
    text: '满月的夜里，竹林里有东西在嚎叫。',
    midboss: ['kagerou'], boss: ['kagerou'], scene: 'bamboo-full-moon',
    tracks: [
      { ja: '満月の竹林', zh: '满月的竹林', use: '道中' },
      { ja: '孤独なウェアウルフ', zh: '孤独的狼人', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleZh: '风暴里的合奏',
    place: '风暴的云中',
    text: '魔力的来处在天上。云层里刮着风暴，雷声当中夹着琵琶和筝的声音。带着妖器时，道中是八桥，关底是弁弁；不带时两人对调。',
    boss: ['benben', 'yatsuhashi'], bossLabel: '道中与关底', scene: 'storm-clouds',
    tracks: [
      { ja: 'マジカルストーム', zh: 'Magical Storm', use: '道中' },
      { ja: '幻想浄瑠璃', zh: '幻想净琉璃', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleZh: '倒悬的城',
    place: '辉针城',
    text: '穿出云层，一座城倒挂在天上。城里上下是反的。',
    midboss: ['seija'], boss: ['seija'], scene: 'upside-down-castle',
    tracks: [
      { ja: '空中に沈む輝針城', zh: '沉入空中的辉针城', use: '道中' },
      { ja: 'リバースイデオロギー', zh: 'Reverse Ideology', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleZh: '小人的天守阁',
    place: '辉针城天守阁',
    text: '城是倒的，天守阁在最下面。拿着小槌的公主在这里。',
    midboss: ['seija'], boss: ['shinmyoumaru'], scene: 'castle-keep',
    tracks: [
      { ja: '針小棒大の天守閣', zh: '针小棒大的天守阁', use: '道中' },
      { ja: '輝く針の小人族　～ Little Princess', zh: '辉煌的针之小人族 ~ Little Princess', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleZh: '雷云里的鼓声',
    place: '雷云之中',
    text: '事情了结之后，天上的雷云里还留着一股魔力。云里传出鼓声。',
    midboss: ['benben', 'yatsuhashi'], boss: ['raiko'], scene: 'thunderclouds',
    tracks: [
      { ja: '魔力の雷雲', zh: '魔力的雷云', use: '道中' },
      { ja: '始原のビート　～ Pristine Beat', zh: '始原的节拍 ~ Pristine Beat', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '不思議なお祓い棒', zh: '不可思议的御祓棒', use: '标题画面' },
  { ja: '小槌の魔力', zh: '小槌的魔力', use: '结局' },
  { ja: '不思議な不思議な道具達', zh: '不可思议的道具们', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'sakuya', 'cirno', 'wakasagihime', 'sekibanki', 'kagerou', 'benben', 'yatsuhashi', 'seija', 'shinmyoumaru', 'raiko',
];
