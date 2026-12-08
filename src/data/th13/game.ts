import type { Stage, Track } from '../types';

export const overview = {
  lead: '春天，幻想乡到处飘着一种没见过的小灵。它们从人的欲望里生出来，都朝着同一个地方聚去。',
  intro: [
    '《东方神灵庙》是东方 Project 的第十三作，2011 年夏天发售。妖梦时隔多年再次成为自机，自机有四位。',
    '事情的起因是一种叫「神灵」的小灵。它们和幽灵不同，是人心里一个个小小的欲望变的：想吃饱，想发财，想被人夸。平时生出来就散，这个春天却越聚越多，全往命莲寺后面的墓地飘。',
    '墓地底下有一座灵庙，里面睡着一位一千四百年前的人物：圣德太子。她生前暗中修道，假死成仙，等的就是复活的这一天。神灵感觉到这位能听懂一切欲望的圣人快醒了，才涌了过来。',
    '上一作的命莲寺是佛门，这一作登场的是道教的仙人。佛与道、妖怪与圣人，从这里开始成了幻想乡里并立的几家。',
  ],
  facts: [
    { dt: '发售', dd: '2011 年 8 月 13 日（Comic Market 80）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '127 张（各难度分别编号，含 8 张 Overdrive）' },
  ],
  keyVisualAlt: '夜里的墓地上空，无数发光的小灵汇成一条河，流向地下的灵庙',
  keyVisualEmblem: '庙',
  castLead: '四位自机，以及从冥界到灵庙深处一路上会遇到的所有 Boss。',
  stagesLead: '先去冥界问路，再到命莲寺，穿过墓地，钻进地下的灵庙。',
  cardsLead: '游戏里的符卡编号到 127，同一张符卡的各个难度分开编号。这里并成 65 条，每一条都写了名字的意思。后半的符卡名里全是飞鸟时代的历史：物部氏、苏我氏和圣德太子。',
  teaser: ['29', '48', '60', '67', '83', '99', '114', '119'],
  groupNotes: {
    '1 面': '幽幽子的符卡还是蝴蝶和樱花。',
    '2 面': '响子的符卡全是回声：弹会在画面边缘弹回来。',
    '3 面': '先是小伞的一张，然后是芳香。芳香的符卡讲的是僵尸的毒爪，和她吃神灵回血的本事。',
    '4 面': '青娥的符卡名是中文的音译，说的全是和鬼、和附身有关的旁门左道。',
    '5 面': '先是屠自古的雷，然后是布都。布都的符卡是物部氏的家史：石船、祭器、烧佛寺。',
    '6 面': '神子的符卡是圣德太子的生平：冠位十二阶、致隋国书、十七条宪法，以及后世附会在她身上的秘宝。',
    'Extra': '通关正篇后开放。先是鵺的三张，然后是猯藏。猯藏按「第几场比试」来给符卡编号。',
    'Overdrive': '只在符卡练习模式里出现的八张，每位 Boss 一张，比 Lunatic 更难。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '神灵', text: '打倒敌人会冒出神灵，要靠近去收。蓝色的提高得分，灰色的攒灵界槽，紫色的是残机碎片，绿色的是 Bomb 碎片。放着不管，它们过一会儿就散了。' },
    { name: '灵界 Trance', text: '灵界槽攒满三格后按 C 键，自机会进入灵界：一段时间内无敌，火力增强，收到的神灵效果翻倍。槽里有存量的时候中弹，会先被强制拉进灵界，结束后才损失残机。' },
    { name: '符卡练习', text: '见过的符卡可以单独拿出来练，这是《永夜抄》之后正作里头一回。只有在这个模式里才能打到的八张 Overdrive 也在这里。' },
    { name: '四位自机', text: '灵梦、魔理沙、早苗、妖梦各一种装备。妖梦的射击要蓄力：按住不放，松开时挥刀。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  {
    id: 'st1', label: '1 面',
    titleZh: '夜樱下的冥界',
    place: '冥界 · 白玉楼',
    text: '夜里的冥界，樱花开得正盛。小灵在花间飘来飘去，主角以为它们是从这里出去的。',
    midboss: ['yuyuko'], boss: ['yuyuko'], scene: 'netherworld-night-cherry',
    tracks: [
      { ja: '死霊の夜桜', zh: '死灵的夜樱', use: '道中' },
      { ja: 'ゴーストリード', zh: 'Ghost Lead', use: 'Boss' },
    ],
  },
  {
    id: 'st2', label: '2 面',
    titleZh: '命莲寺的门前',
    place: '命莲寺的参道',
    text: '清早，通往寺门的路上。有人在扫地，嗓门很大。',
    midboss: ['kyouko'], boss: ['kyouko'], scene: 'temple-approach',
    tracks: [
      { ja: '妖怪寺へようこそ', zh: '欢迎来到妖怪寺', use: '道中' },
      { ja: '門前の妖怪小娘', zh: '门前的妖怪小姑娘', use: 'Boss' },
    ],
  },
  {
    id: 'st3', label: '3 面',
    titleZh: '寺院后面的墓地',
    place: '命莲寺的墓地',
    text: '夜里的墓地，神灵比别处都多。深处站着一个两臂平伸的人影。',
    midboss: ['kogasa'], boss: ['yoshika'], scene: 'temple-graveyard',
    tracks: [
      { ja: '素敵な墓場で暮しましょ', zh: '在美妙的墓场里住下吧', use: '道中' },
      { ja: 'リジッドパラダイス', zh: 'Rigid Paradise', use: 'Boss' },
    ],
  },
  {
    id: 'st4', label: '4 面',
    titleZh: '墓地底下的洞窟',
    place: '通往灵庙的洞窟',
    text: '墓地下面有一条向下的洞窟，神灵汇成一股往里流。',
    midboss: ['seiga'], boss: ['seiga', 'yoshika'], scene: 'cave-to-mausoleum',
    tracks: [
      { ja: 'デザイアドライブ', zh: 'Desire Drive', use: '道中' },
      { ja: '古きユアンシェン', zh: '古老的元神', use: 'Boss' },
    ],
  },
  {
    id: 'st5', label: '5 面',
    titleZh: '地下的大祀庙',
    place: '梦殿大祀庙',
    text: '洞窟尽头是一座宏大的殿堂。里面有人刚刚醒来。',
    midboss: ['tojiko'], boss: ['futo'], scene: 'hall-of-dreams',
    tracks: [
      { ja: '夢殿大祀廟', zh: '梦殿大祀庙', use: '道中' },
      { ja: '大神神話伝', zh: '大神神话传', use: 'Boss' },
    ],
  },
  {
    id: 'st6', label: '6 面',
    titleZh: '神灵汇聚之处',
    place: '神灵庙',
    text: '大祀庙的最深处。神灵聚成了一片星空，星空中间的人睁开了眼睛。',
    boss: ['miko'], scene: 'divine-spirit-mausoleum',
    tracks: [
      { ja: '小さな欲望の星空', zh: '小小欲望的星空', use: '道中' },
      { ja: '聖徳伝説　～ True Administrator', zh: '圣德传说 ~ True Administrator', use: 'Boss' },
    ],
  },
  {
    id: 'ex', label: 'Extra',
    titleZh: '外来的妖怪',
    place: '命莲寺上空的夜',
    text: '圣人复活之后的一个夜晚。听说有妖怪从外面的世界进了幻想乡，落脚在命莲寺。',
    midboss: ['nue'], boss: ['mamizou'], scene: 'temple-night-sky',
    tracks: [
      { ja: '妖怪裏参道', zh: '妖怪里参道', use: '道中' },
      { ja: '佐渡の二ッ岩', zh: '佐渡的二岩', use: 'Boss' },
    ],
  },
];

export const otherTracks: Track[] = [
  { ja: '欲深き霊魂', zh: '欲望深重的灵魂', use: '标题画面' },
  { ja: '神社の新しい風', zh: '神社的新风', use: '结局' },
  { ja: 'デザイアドリーム', zh: 'Desire Dream', use: '制作人员名单' },
];

export const cast = [
  'reimu', 'marisa', 'sanae', 'youmu', 'yuyuko', 'kyouko', 'kogasa', 'yoshika', 'seiga', 'tojiko', 'futo', 'miko', 'nue', 'mamizou',
];
