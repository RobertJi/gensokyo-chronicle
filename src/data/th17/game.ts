import type { Stage, Track } from '../types';

export const overview = {
  lead: '地狱里的动物灵来到地上报信：畜生界要侵略人间。它们愿意附在人身上，带路去阻止。这话只有一半是真的。',
  intro: [
    '《东方鬼形兽》是东方 Project 的第十七作，2019 年夏天发售。舞台是地狱的一角：生前作恶的动物死后去的「畜生界」。',
    '畜生界里弱肉强食，动物的灵拉帮结派，最大的三家是狼的劲牙组、水獭的鬼杰组、鹰的刚欲同盟。地位最低的是人类的灵，给各家当奴隶。',
    '人类灵求来了一位神。这位神造出一支泥偶的军队，把人类灵住的灵长园整个占了下来。泥偶没有魂，动物灵打不动它们。于是帮派想了个办法：到地上去骗一个活人下来。',
    '主角被动物灵附了身，穿过赛之河原、三途河和地狱的关卡，一路打进灵长园。打完才发现，自己替黑帮除掉了他们的对头。',
  ],
  facts: [
    { dt: '发售', dd: '2019 年 8 月 12 日（Comic Market 96）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '101 张（各难度分别编号）' },
  ],
  keyVisualAlt: '地狱深处一座霓虹闪烁的都市，上空盘旋着狼、水獭和鹰的灵',
  keyVisualEmblem: '兽',
  castLead: '三位自机，以及从赛之河原到畜生界一路上会遇到的所有 Boss。',
  stagesLead: '从此岸到彼岸，再从地狱的关卡下到畜生界。',
  cardsLead: '游戏里的符卡编号到 101，同一张符卡的各个难度分开编号。这里并成 55 条，每一条都写了名字的意思。',
  teaser: ['5', '9', '29', '37', '57', '77', '85', '97'],
  groupNotes: {
    '1 面': '璎花的符卡全是石头：堆成树，堆成林。',
    '2 面': '润美的符卡是变重的石婴、淹人的三途河，和围上来的鬼。',
    '3 面': '久侘歌出了三道试炼，名字都出自庭渡神。',
    '4 面': '八千慧的符卡一张说龟，一张说龙，中间一张说的是她的手段。',
    '5 面': '磨弓指挥埴轮兵：弓兵、剑士、骑兵，最后全军出动。',
    '6 面': '袿姬的符卡是一堂造形课：方、圆、线、像，最后是鬼形。',
    'Extra': '通关正篇后开放。先是润美和久侘歌的三张，然后是早鬼的十张。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '三种动物灵', text: '三位自机各自要选一种附身的动物灵：狼、水獭或鹰，一共九种组合。选哪一种决定射击方式，也决定剧情里是哪一家帮派在背后。' },
    { name: '咆哮模式', text: '敌人会掉出动物灵的道具，收满五个就进入咆哮模式：一段时间内火力增强，还多一层能挡一次弹的保护。五个里有三个以上是同一种动物，效果更强，三种动物各不相同。' },
    { name: '灵的取舍', text: '飘在场上的灵会不停变换种类，放着不收过一会儿就消失。凑哪一种、什么时候收满，是这一作打法的核心。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleZh: '只有地藏知道的哀叹', place: '赛之河原',
    text: '三途河的此岸，满地是孩子们堆的石塔。',
    midboss: ['eika'], boss: ['eika'], scene: 'sai-no-kawara',
    tracks: [{ ja: '地蔵だけが知る哀嘆', zh: '只有地藏知道的哀叹', use: '道中' }, { ja: 'ジェリーストーン', zh: 'Jelly Stone', use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleZh: '渡河', place: '三途河',
    text: '宽得看不见对岸的河，水里游着古怪的大鱼。',
    midboss: ['urumi'], boss: ['urumi'], scene: 'sanzu-river-fish',
    tracks: [{ ja: 'ロストリバー', zh: 'Lost River', use: '道中' }, { ja: '石の赤子と水中の牛', zh: '石头婴儿与水中的牛', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleZh: '彼岸的关卡', place: '地狱的关卡',
    text: '河对岸开满了彼岸花。再往前是通往各个地狱的关口。',
    midboss: ['kutaka'], boss: ['kutaka'], scene: 'hell-checkpoint',
    tracks: [{ ja: '不朽の曼珠沙華', zh: '不朽的曼珠沙华', use: '道中' }, { ja: 'セラフィックチキン', zh: 'Seraphic Chicken', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleZh: '没有地址的地狱', place: '畜生界',
    text: '地狱的深处，一片荒凉的旷野。请主角来的那一家出来接人了。',
    midboss: ['yachie'], boss: ['yachie'], scene: 'beast-realm-wasteland',
    tracks: [{ ja: 'アンロケイテッドヘル', zh: 'Unlocated Hell', use: '道中' }, { ja: 'トータスドラゴン　～ 幸運と不運', zh: 'Tortoise Dragon ~ 幸运与不幸', use: 'Boss' }] },
  { id: 'st5', label: '5 面', titleZh: '野兽的都市', place: '畜生界 · 灵长园',
    text: '畜生界的中心是一座高楼林立的都市。城中央的灵长园被泥偶的军队守着。',
    midboss: ['mayumi'], boss: ['mayumi'], scene: 'beast-metropolis',
    tracks: [{ ja: 'ビーストメトロポリス', zh: 'Beast Metropolis', use: '道中' }, { ja: 'セラミックスの杖刀人', zh: '陶瓷的杖刀人', use: 'Boss' }] },
  { id: 'st6', label: '6 面', titleZh: '偶像的庭园', place: '灵长园深处',
    text: '形状像前方后圆坟的园子深处，造物的神在等着。',
    midboss: ['mayumi'], boss: ['keiki'], scene: 'primate-spirit-garden',
    tracks: [{ ja: 'エレクトリックヘリテージ', zh: 'Electric Heritage', use: '道中' }, { ja: '偶像に世界を委ねて　～ Idoratrize World', zh: '把世界交给偶像 ~ Idoratrize World', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleZh: '弱肉强食的法则', place: '畜生界',
    text: '这一次动物灵真的打算侵略地上了。主角又下了一趟地狱。',
    midboss: ['urumi', 'kutaka'], boss: ['saki'], scene: 'beast-realm-sky',
    tracks: [{ ja: '輝かしき弱肉強食の掟', zh: '光辉的弱肉强食法则', use: '道中' }, { ja: '聖徳太子のペガサス　～ Dark Pegasus', zh: '圣德太子的天马 ~ Dark Pegasus', use: 'Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: '物言わぬ獣の霊', zh: '不会说话的野兽之灵', use: '标题画面' },
  { ja: '畜生達の休息', zh: '畜生们的休息', use: '结局' },
  { ja: '地下からの帰還', zh: '从地下归来', use: '制作人员名单' },
];

export const cast = ['reimu', 'marisa', 'youmu', 'eika', 'urumi', 'kutaka', 'yachie', 'mayumi', 'keiki', 'saki'];
