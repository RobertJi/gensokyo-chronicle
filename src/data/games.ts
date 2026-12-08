// 作品总表：每一作一套主题色。ready=true 的作品才会生成详情页。

export interface Theme {
  mode: 'dark' | 'light';
  bg: string;
  bgDeep: string;
  surface: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accent2: string;
  glow: string;
  /** 压在主色上的文字颜色，缺省白色 */
  onAccent?: string;
  /** 英文副标题用的拉丁字体 */
  latin: string;
  /** 作品页头图的装饰 */
  hero: 'scarlet-moon' | 'blossom' | 'full-moon' | 'autumn' | 'ember' | 'sky' | 'spirits' | 'needle' | 'rainbow' | 'pyramid' | 'none';
}

export interface Game {
  id: string; // th06
  no: number;
  year: number;
  name: string;
  /** 简称：红魔乡、妖妖梦 */
  short: string;
  nameJa: string;
  subtitle: string;
  /** 一句话交代这一作的异变 */
  incident?: string;
  /** 作品列表里的色块：[底色, 主色] */
  swatch: [string, string];
  ready: boolean;
  theme?: Theme;
}

export const games: Game[] = [
  {
    id: 'th06',
    no: 6,
    year: 2002,
    name: '东方红魔乡',
    short: '红魔乡',
    nameJa: '東方紅魔郷',
    subtitle: 'the Embodiment of Scarlet Devil',
    incident: '盛夏，红雾遮住了幻想乡的太阳。',
    swatch: ['#1a0710', '#e0193b'],
    ready: true,
    theme: {
      mode: 'dark',
      bg: '#1a0710',
      bgDeep: '#0e0308',
      surface: '#2a0d18',
      ink: '#f4e9e1',
      inkSoft: '#cdb0ac',
      accent: '#e0193b',
      accent2: '#d9b26a',
      glow: '#ff4d6d',
      latin: "'Pirata One', 'Cormorant Garamond', serif",
      hero: 'scarlet-moon',
    },
  },
  {
    id: 'th07', no: 7, year: 2003, name: '东方妖妖梦', short: '妖妖梦', nameJa: '東方妖々夢',
    subtitle: 'Perfect Cherry Blossom',
    incident: '五月了，雪还在下，春天迟迟不来。',
    swatch: ['#f6e6ec', '#d86a94'], ready: true,
    theme: {
      mode: 'light',
      bg: '#fbf2f5',
      bgDeep: '#f3dde5',
      surface: '#fffafb',
      ink: '#3b1f2c',
      inkSoft: '#7d5b69',
      accent: '#cf3f7a',
      accent2: '#6a4f9a',
      glow: '#f6a5c2',
      latin: "'Cormorant Garamond', serif",
      hero: 'blossom',
    },
  },
  {
    id: 'th08', no: 8, year: 2004, name: '东方永夜抄', short: '永夜抄', nameJa: '東方永夜抄',
    subtitle: 'Imperishable Night',
    incident: '满月被换成了假货，夜晚不再结束。',
    swatch: ['#101a3d', '#e8d27a'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#0c1330',
      bgDeep: '#070b1f',
      surface: '#151f47',
      ink: '#eef0f7',
      inkSoft: '#a9b2d0',
      accent: '#e8c85a',
      onAccent: '#0c1330',
      accent2: '#8fb6ff',
      glow: '#fff3c2',
      latin: "'Cormorant Garamond', serif",
      hero: 'full-moon',
    },
  },
  {
    id: 'th09', no: 9, year: 2005, name: '东方花映塚', short: '花映塚', nameJa: '東方花映塚',
    subtitle: 'Phantasmagoria of Flower View',
    incident: '四季的花不分时节，一齐开了。',
    swatch: ['#fbf3d0', '#c9730a'], ready: true,
    theme: {
      mode: 'light',
      bg: '#fdf8e1',
      bgDeep: '#f5e9b8',
      surface: '#fffdf0',
      ink: '#33260f',
      inkSoft: '#756238',
      accent: '#c2670c',
      accent2: '#3f7d3a',
      glow: '#ffd54a',
      latin: "'Cormorant Garamond', serif",
      hero: 'blossom',
    },
  },
  {
    id: 'th10', no: 10, year: 2007, name: '东方风神录', short: '风神录', nameJa: '東方風神録',
    subtitle: 'Mountain of Faith',
    incident: '妖怪之山上来了新的神社，要博丽神社停业。',
    swatch: ['#2b1a12', '#d2551f'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#241510',
      bgDeep: '#150c08',
      surface: '#37221a',
      ink: '#f6ead9',
      inkSoft: '#cdb39a',
      accent: '#e0582a',
      accent2: '#e3b341',
      glow: '#ff9a4d',
      latin: "'Cormorant Garamond', serif",
      hero: 'autumn',
    },
  },
  {
    id: 'th11', no: 11, year: 2008, name: '东方地灵殿', short: '地灵殿', nameJa: '東方地霊殿',
    subtitle: 'Subterranean Animism',
    incident: '间歇泉喷发，地底的怨灵跟着涌了出来。',
    swatch: ['#14110f', '#e07a2a'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#15100d',
      bgDeep: '#0a0706',
      surface: '#251a14',
      ink: '#f4e8da',
      inkSoft: '#c2aa94',
      accent: '#ea7426',
      accent2: '#8fcf7c',
      glow: '#ffbe55',
      latin: "'Cormorant Garamond', serif",
      hero: 'ember',
    },
  },
  {
    id: 'th12', no: 12, year: 2009, name: '东方星莲船', short: '星莲船', nameJa: '東方星蓮船',
    subtitle: 'Undefined Fantastic Object',
    incident: '春天的天空里，飞着一艘宝船。',
    swatch: ['#dff1fa', '#2f8fc4'], ready: true,
    theme: {
      mode: 'light',
      bg: '#eff8fd',
      bgDeep: '#cfe8f6',
      surface: '#fbfeff',
      ink: '#12283a',
      inkSoft: '#4d6577',
      accent: '#176fa8',
      accent2: '#8a3f9e',
      glow: '#fff0b8',
      latin: "'Cormorant Garamond', serif",
      hero: 'sky',
    },
  },
  {
    id: 'th13', no: 13, year: 2011, name: '东方神灵庙', short: '神灵庙', nameJa: '東方神霊廟',
    subtitle: 'Ten Desires',
    incident: '神灵大量涌现，都朝着同一个地方聚去。',
    swatch: ['#0f2a2b', '#59c9b0'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#0c1f21',
      bgDeep: '#061213',
      surface: '#143031',
      ink: '#e8f4ef',
      inkSoft: '#9dbdb4',
      accent: '#5fd0b4',
      accent2: '#e3b85a',
      glow: '#c4f7e8',
      latin: "'Cormorant Garamond', serif",
      hero: 'spirits',
    },
  },
  {
    id: 'th14', no: 14, year: 2013, name: '东方辉针城', short: '辉针城', nameJa: '東方輝針城',
    subtitle: 'Double Dealing Character',
    incident: '道具自己动了起来，弱小的妖怪开始造反。',
    swatch: ['#2a1640', '#e3b341'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#1a0f2a',
      bgDeep: '#0f081a',
      surface: '#2a1a40',
      ink: '#f4edf9',
      inkSoft: '#b9a8cb',
      accent: '#e8b93f',
      accent2: '#e86a8f',
      glow: '#ffe394',
      latin: "'Cormorant Garamond', serif",
      hero: 'needle',
    },
  },
  {
    id: 'th15', no: 15, year: 2015, name: '东方绀珠传', short: '绀珠传', nameJa: '東方紺珠伝',
    subtitle: 'Legacy of Lunatic Kingdom',
    incident: '月之都的势力出现在幻想乡。',
    swatch: ['#0c1440', '#8fa8ff'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#0a1030',
      bgDeep: '#05081c',
      surface: '#141c48',
      ink: '#edf0ff',
      inkSoft: '#a6aed6',
      accent: '#8fa8ff',
      accent2: '#f0c95a',
      glow: '#dfe6ff',
      latin: "'Cormorant Garamond', serif",
      hero: 'full-moon',
    },
  },
  {
    id: 'th16', no: 16, year: 2017, name: '东方天空璋', short: '天空璋', nameJa: '東方天空璋',
    subtitle: 'Hidden Star in Four Seasons',
    incident: '樱花、盛夏、红叶、大雪，四个季节同时出现。',
    swatch: ['#eef6e4', '#4f9a57'], ready: true,
    theme: {
      mode: 'light',
      bg: '#f3f8ea',
      bgDeep: '#deecd0',
      surface: '#fcfef8',
      ink: '#1f2f1c',
      inkSoft: '#5b6d55',
      accent: '#2f7d3a',
      accent2: '#c2477a',
      glow: '#f7b6cf',
      latin: "'Cormorant Garamond', serif",
      hero: 'blossom',
    },
  },
  {
    id: 'th17', no: 17, year: 2019, name: '东方鬼形兽', short: '鬼形兽', nameJa: '東方鬼形獣',
    subtitle: 'Wily Beast and Weakest Creature',
    incident: '动物灵从地狱涌向地上。',
    swatch: ['#2a1210', '#c9623a'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#1f0f0e',
      bgDeep: '#120807',
      surface: '#32191a',
      ink: '#f6e9e2',
      inkSoft: '#c4a79c',
      accent: '#e0683c',
      accent2: '#5fc9c0',
      glow: '#ffb27a',
      latin: "'Cormorant Garamond', serif",
      hero: 'ember',
    },
  },
  {
    id: 'th18', no: 18, year: 2021, name: '东方虹龙洞', short: '虹龙洞', nameJa: '東方虹龍洞',
    subtitle: 'Unconnected Marketeers',
    incident: '封存着能力的卡牌在幻想乡里流通起来。',
    swatch: ['#f1eefc', '#7b6cf6'], ready: true,
    theme: {
      mode: 'light',
      bg: '#f4f1fd',
      bgDeep: '#e1dbf8',
      surface: '#fdfcff',
      ink: '#1e1a3a',
      inkSoft: '#5e5880',
      accent: '#5a48e0',
      accent2: '#c2477a',
      glow: '#ffe9a8',
      latin: "'Cormorant Garamond', serif",
      hero: 'rainbow',
    },
  },
  {
    id: 'th19', no: 19, year: 2023, name: '东方兽王园', short: '兽王园', nameJa: '東方獣王園',
    subtitle: 'Unfinished Dream of All Living Ghost',
    incident: '土地没有了主人，畜生界的动物灵上来圈地。',
    swatch: ['#16150d', '#d4b24a'], ready: true,
    theme: {
      mode: 'dark',
      bg: '#15140d',
      bgDeep: '#0b0a06',
      surface: '#211f15',
      ink: '#f0e9d3',
      inkSoft: '#aca58a',
      accent: '#d4b24a',
      accent2: '#d0764e',
      glow: '#f4dc8e',
      latin: "'Cormorant Garamond', serif",
      hero: 'spirits',
    },
  },
  {
    id: 'th20', no: 20, year: 2025, name: '东方锦上京', short: '锦上京', nameJa: '東方錦上京',
    subtitle: 'Fossilized Wonders',
    incident: '幻想乡悄悄地不对劲起来，异常集中在山脚的圣域。',
    swatch: ['#e6eae4', '#8f2d4a'], ready: true,
    theme: {
      mode: 'light',
      bg: '#eceee8',
      bgDeep: '#d5dad2',
      surface: '#f8f9f5',
      ink: '#1d2729',
      inkSoft: '#56646a',
      accent: '#8f2d4a',
      accent2: '#2c6d68',
      glow: '#e6c76a',
      latin: "'Cormorant Garamond', serif",
      hero: 'pyramid',
    },
  },
];

export const homeTheme: Theme = {
  mode: 'light',
  bg: '#e9eeec',
  bgDeep: '#dbe3e0',
  surface: '#f6f8f6',
  ink: '#18262b',
  inkSoft: '#506268',
  accent: '#c3272b',
  accent2: '#2e6f6a',
  glow: '#e2574f',
  latin: "'Cormorant Garamond', serif",
  hero: 'none',
};

export const getGame = (id: string) => games.find((g) => g.id === id);
