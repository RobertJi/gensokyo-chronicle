import type { Stage, Track } from '../types';

export const overview = {
  lead: '盛夏，神社的樱花开了，山上红了叶，森林里下着雪。四个季节同时出现在幻想乡，妖精们的背上都开着一扇门。',
  intro: [
    '《东方天空璋》是东方 Project 的第十六作，2017 年夏天发售。琪露诺和文加入了自机的行列，四位自机各代表一个季节。',
    '事情看上去是季节乱了，其实乱的是妖精。妖精是自然的化身，它们的力量一涨，身边的自然也跟着变样：春之妖精多的地方成了春天，冬之妖精多的地方下起了雪。',
    '让妖精力量暴涨的，是它们背上那扇门。有人在门的另一边跳舞，把它们的生命力一股股引出来。主角顺着门找过去，到了一个叫「后户之国」的地方，见到了一位从没露过面的神：摩多罗隐岐奈，幻想乡的创立者之一。',
  ],
  facts: [
    { dt: '发售', dd: '2017 年 8 月 11 日（Comic Market 92）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '119 张（各难度分别编号）' },
  ],
  keyVisualAlt: '一片天空被分成四块：樱花、盛夏的积雨云、红叶、飞雪',
  keyVisualEmblem: '璋',
  castLead: '四位自机，以及从夏天的天空到后户之国一路上会遇到的所有 Boss。',
  stagesLead: '前四关各是一个季节：夏、秋、春、冬。第五关穿过背上的门，进入后户之国。',
  cardsLead: '游戏里的符卡编号到 119，同一张符卡的各个难度分开编号。这里并成 57 条，每一条都写了名字的意思。6 面最后一张符卡有四种，对应玩家选的副季节。',
  teaser: ['13', '27', '31', '43', '51', '67', '83', '114'],
  groupNotes: {
    '1 面': '拉尔瓦的符卡是蝴蝶的鳞粉和翅膀。',
    '2 面': '合欢的符卡是秋雨和山姥的菜刀。',
    '3 面': '先是莉莉白的一张，然后是阿吽。阿吽的符卡全在拿狗和狛犬做文章。',
    '4 面': '成美的符卡一半是魔法，一半是地藏菩萨。',
    '5 面': '舞和里乃轮流出招，舞的是竹，里乃的是茗荷，最后一张两人合用。',
    '6 面': '隐岐奈先放一张「后光」，然后是四张「里季节」：每个季节最坏的那一面。',
    '6 面 · 最后一张': '最后一张符卡随玩家选的副季节而变，一局只会遇到下面四张里的一张。这时她会把玩家身上的季节之力收走。',
    'Extra': '通关正篇后开放。先是两个童子的三张，然后是隐岐奈的十张「秘仪」，名字全出自摩多罗神的信仰。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '主季节与副季节', text: '四位自机各带一个季节：灵梦是春，琪露诺是夏，文是秋，魔理沙是冬。开局还要另选一个副季节，决定子机的射击方式。四乘四，一共十六种组合。' },
    { name: '季节解放', text: '打倒敌人会掉出季节道具，攒起来能增加副季节的子机。按 C 键把攒的季节之力放掉，能清掉身边的弹，放的时间长短看攒了多少。它不占 Bomb，是这一作保命和得分的主要手段。' },
    { name: '最后的符卡', text: '6 面 Boss 的最后一张符卡会按副季节换成四种之一，并且收走玩家的季节之力和子机。' },
    { name: 'Extra 的副季节', text: 'Extra 里副季节不能选，固定是第五个季节「土用」。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleZh: '夏', place: '盛夏的天空',
    text: '积雨云高高堆起的夏日晴空。妖精多得反常。',
    midboss: ['larva'], boss: ['larva'], scene: 'summer-sky',
    tracks: [{ ja: '希望の星は青霄に昇る', zh: '希望之星升上青霄', use: '道中' }, { ja: '真夏の妖精の夢', zh: '盛夏妖精之梦', use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleZh: '秋', place: '妖怪之山',
    text: '山上的叶子红透了。深处是山姥的地盘，外人不该进去。',
    midboss: ['nemuno'], boss: ['nemuno'], scene: 'autumn-mountain',
    tracks: [{ ja: '色無き風は妖怪の山に', zh: '无色之风吹向妖怪之山', use: '道中' }, { ja: '山奥のエンカウンター', zh: '深山里的遭遇', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleZh: '春', place: '博丽神社',
    text: '神社被樱花埋住了。门口的石狮子动了起来。',
    midboss: ['lily'], boss: ['aunn'], scene: 'shrine-cherry-sea',
    tracks: [{ ja: '桜色の海を泳いで', zh: '游过樱色的海', use: '道中' }, { ja: '一対の神獣', zh: '一对神兽', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleZh: '冬', place: '魔法森林',
    text: '森林里下着大雪。有个拿竹枝的人影一闪而过，雪地里立着一尊戴斗笠的地藏。',
    midboss: ['mai'], boss: ['narumi'], scene: 'snow-forest',
    tracks: [{ ja: '幻想のホワイトトラベラー', zh: '幻想的白色旅人', use: '道中' }, { ja: '魔法の笠地蔵', zh: '魔法的斗笠地藏', use: 'Boss' }] },
  { id: 'st5', label: '5 面', titleZh: '门的另一边', place: '后户之国',
    text: '背上的门把主角吸了进来。四面八方都是门，每一扇连着一个人的后背。',
    midboss: ['satono'], boss: ['mai', 'satono'], scene: 'land-of-back-doors',
    tracks: [{ ja: '禁断の扉の向こうは、この世かあの世か', zh: '禁忌之门的彼端，是此世还是彼世', use: '道中' }, { ja: 'クレイジーバックダンサーズ', zh: 'Crazy Backup Dancers', use: 'Boss' }] },
  { id: 'st6', label: '6 面', titleZh: '秘神', place: '后户之国深处',
    text: '门的尽头，一位神坐在椅子上等着。',
    boss: ['okina'], scene: 'okina-throne',
    tracks: [{ ja: 'イントゥ・バックドア', zh: 'Into Backdoor', use: '道中' }, { ja: '秘匿されたフォーシーズンズ', zh: '被隐匿的四季', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleZh: '再入后户', place: '后户之国',
    text: '上一次是被赶出来的。这一次主角换了办法，又进了门。',
    midboss: ['mai', 'satono'], boss: ['okina'], scene: 'back-doors-dark',
    tracks: [{ ja: 'もうドアには入れない', zh: '已经进不了门了', use: '道中' }, { ja: '秘神マターラ　～ Hidden Star in All Seasons.', zh: '秘神摩多罗 ~ Hidden Star in All Seasons.', use: 'Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: '桜舞い散る天空', zh: '樱花飞舞的天空', use: '标题画面' },
  { ja: '不自然な自然', zh: '不自然的自然', use: '结局' },
  { ja: '白い旅人', zh: '白色旅人', use: '制作人员名单' },
];

export const cast = ['reimu', 'cirno', 'aya', 'marisa', 'larva', 'nemuno', 'lily', 'aunn', 'narumi', 'mai', 'satono', 'okina'];
