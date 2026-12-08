import type { Stage, Track } from '../types';

export const overview = {
  lead: '月之都的机器出现在妖怪之山，所过之处寸草不留。月亮上的人想搬到幻想乡来住，因为他们自己的都城正被人围着。',
  intro: [
    '《东方绀珠传》是东方 Project 的第十五作，2015 年夏天发售。舞台从幻想乡一路延伸到月面，铃仙在这一作里成了自机。',
    '月之民住在月亮背面的都城里，不老不死。他们把生与死看作污秽，叫它「秽」，认为地上之所以有寿命，就是因为充满了秽。',
    '这一次月之都遇到了克星。一位叫纯狐的神灵把地狱妖精的生命力提纯，撒在月面上。纯粹的生命力对月之民来说就是纯粹的秽，他们碰不得，打不了，只好躲进梦里避难。留守的贤者做了两手准备：一面派机器去净化幻想乡，打算迁都；一面等着地上的人上来，替他们把敌人赶走。',
    '永远亭的药师把一颗药交给主角。吃了它，能把将要发生的事先经历一遍。',
  ],
  facts: [
    { dt: '发售', dd: '2015 年 8 月 14 日（Comic Market 88）' },
    { dt: '平台', dd: 'Windows' },
    { dt: '制作', dd: '上海爱丽丝幻乐团（ZUN）' },
    { dt: '关卡', dd: '6 面，另有 Extra' },
    { dt: '符卡', dd: '119 张（各难度分别编号）' },
  ],
  keyVisualAlt: '从月面的静海望出去，漆黑的天上悬着蓝色的地球',
  keyVisualEmblem: '绀',
  castLead: '四位自机，以及从妖怪之山到月面一路上会遇到的所有 Boss。',
  stagesLead: '从妖怪之山出发，穿过梦的世界，到月之都，再到月面的静海。',
  cardsLead: '游戏里的符卡编号到 119，同一张符卡的各个难度分开编号。这里并成 60 条，每一条都写了名字的意思。后半的符卡名里有不少阿波罗登月的典故。',
  teaser: ['6', '19', '38', '55', '65', '77', '95', '112'],
  groupNotes: {
    '1 面': '清兰的符卡是枪和子弹。名字里的「鹰」来自阿波罗 11 号。',
    '2 面': '铃瑚的符卡是团子和赏月。',
    '3 面': '哆来咪的符卡是各种颜色的梦：绯、蓝、刈安黄，最后是绀。',
    '4 面': '探女用的是阴阳玉。最后一张说的是她自己的单翼。',
    '5 面': '克劳恩皮丝的符卡是星条旗和登月阴谋论。',
    '6 面': '纯狐的符卡大多没有前缀，名字里只有「纯」和「秽」。',
    'Extra': '通关正篇后开放。先是哆来咪的三张，然后是赫卡提亚按异界、地球、月三个身体轮流出招，中间夹着纯狐的两张。',
  } as Record<string, string>,
  cardsNote: '自机的 Bomb 符卡还没有收录。',
  playerCardsNote: '本作的自机有 Bomb 符卡，本站还没有收录。',
  system: [
    { name: '完全无缺模式', text: '本作的主模式。没有残机，中弹后退回这一小节的开头重来，次数不限。故事里的说法是：主角吃了绀珠之药，中弹的那些都是药让她预先看到的未来。弹幕是照着可以无限重来设计的，密度远超以往。' },
    { name: '传统模式', text: '和历代一样有残机、能续关的模式，弹幕不变。' },
    { name: '章节与擦弹', text: '每一关分成若干小节。一小节里擦弹越多、打掉的敌人越多，结算的奖励越高。' },
    { name: '铃仙的屏障', text: '铃仙的 Bomb 不清屏，而是给自己套一层能挡三次弹的屏障。' },
  ],
  remake: undefined as undefined | { name: string; date: string; platform: string; text: string[]; link?: { href: string; text: string } },
};

export const stages: Stage[] = [
  { id: 'st1', label: '1 面', titleZh: '山上的不速之客', place: '妖怪之山',
    text: '山上的草木枯了一片，几台金属的机器在林间爬行。带队的是一只月兔。',
    midboss: ['seiran'], boss: ['seiran'], scene: 'mountain-purified',
    tracks: [{ ja: '忘れがたき、よすがの緑', zh: '难以忘怀的故土之绿', use: '道中' }, { ja: '兎は舞い降りた', zh: '兔已着陆', use: 'Boss' }] },
  { id: 'st2', label: '2 面', titleZh: '映着月光的湖', place: '山中的湖',
    text: '夜里的湖面映着月亮。湖边有只兔子在吃团子。',
    midboss: ['ringo'], boss: ['ringo'], scene: 'mountain-lake-moonlight',
    tracks: [{ ja: '湖は浄めの月光を映して', zh: '湖面映着洁净的月光', use: '道中' }, { ja: '九月のパンプキン', zh: '九月的南瓜', use: 'Boss' }] },
  { id: 'st3', label: '3 面', titleZh: '梦里的通路', place: '梦的世界',
    text: '去月亮要从梦里走。主角醒着闯了进来，管梦的人不太高兴。',
    midboss: ['doremy'], boss: ['doremy'], scene: 'dream-world',
    tracks: [{ ja: '宇宙を飛ぶ不思議な巫女', zh: '在宇宙飞行的不可思议的巫女', use: '道中' }, { ja: '永遠の春夢', zh: '永远的春梦', use: 'Boss' }] },
  { id: 'st4', label: '4 面', titleZh: '冻结的都城', place: '月之都',
    text: '月之都的街上一个人也没有，整座城像被冻住了。只有一位贤者留着。',
    midboss: ['sagume'], boss: ['sagume'], scene: 'lunar-capital',
    tracks: [{ ja: '凍り付いた永遠の都', zh: '冻结的永远之都', use: '道中' }, { ja: '逆転するホイールオブフォーチュン', zh: '逆转的命运之轮', use: 'Boss' }] },
  { id: 'st5', label: '5 面', titleZh: '三十八万公里之外', place: '月面 · 静海',
    text: '出了都城就是荒凉的月面。满地是亢奋的妖精，领头的举着火把。',
    boss: ['clownpiece'], scene: 'sea-of-tranquility',
    tracks: [{ ja: '遥か38万キロのボヤージュ', zh: '遥远的 38 万公里航程', use: '道中' }, { ja: '星条旗のピエロ', zh: '星条旗的小丑', use: 'Boss' }] },
  { id: 'st6', label: '6 面', titleZh: '映着故乡的海', place: '月面 · 静海',
    text: '静海的尽头，地球挂在头顶。围困月之都的人在这里等着。',
    boss: ['junko'], scene: 'sea-earthrise',
    tracks: [{ ja: '故郷の星が映る海', zh: '映着故乡之星的海', use: '道中' }, { ja: 'ピュアヒューリーズ　～ 心の在処', zh: 'Pure Furies ~ 心之所在', use: 'Boss' }] },
  { id: 'ex', label: 'Extra', titleZh: '没见过的噩梦', place: '梦的世界',
    text: '月之民还睡在梦里。纯狐的朋友闯进梦的世界去找他们，主角又追了进去。',
    midboss: ['doremy'], boss: ['hecatia', 'junko'], scene: 'nightmare-world',
    tracks: [{ ja: '見た事も無い悪夢の世界', zh: '从未见过的噩梦世界', use: '道中' }, { ja: 'パンデモニックプラネット', zh: 'Pandemonic Planet', use: 'Boss' }] },
];

export const otherTracks: Track[] = [
  { ja: '宇宙巫女現る', zh: '宇宙巫女现身', use: '标题画面' },
  { ja: '神社から見える月', zh: '从神社看到的月亮', use: '结局' },
  { ja: '宇宙巫女帰還する', zh: '宇宙巫女归来', use: '制作人员名单' },
];

export const cast = ['reimu', 'marisa', 'sanae', 'reisen', 'seiran', 'ringo', 'doremy', 'sagume', 'clownpiece', 'junko', 'hecatia'];
