import type { Character } from '../types';
import { getCharacter as from01 } from '../th01/characters';

export const characters: Character[] = [
  {
    ...from01('reimu')!,
    image: 'th01/characters/reimu',
    summary: '在山里修行回来，神社已经被妖怪占了。她骑上乌龟，头一回飞到天上去打。',
    story: [
      '灵梦进山修行，回来一看，神社里挤满了妖怪和幽灵。她正想试试修行的成果。',
      '她自己不会飞，骑的是老乌龟玄爷。出发前可以在三种装备里选一种：机动型、防御型、攻击型。',
    ],
    themes: [{ ja: '博麗　～ Eastern Wind', zh: '博丽 ~ Eastern Wind', use: '1 面' }],
  },
  {
    id: 'genjii', name: '玄爷', nameJa: '玄爺', nameEn: 'Genjii',
    title: '',
    species: '乌龟',
    residence: '博丽神社',
    role: '灵梦的坐骑', roleKind: 'player',
    color: '#5a8f6a', emblem: '龟',
    summary: '一只会飞、会说话的老乌龟。旧作里灵梦不会飞，上天全靠它。',
    profile: [
      '玄爷是住在博丽神社的老乌龟，年纪很大，说话像个老管家。',
      '从这一作到《怪绮谈》，灵梦出门都骑着它。到了《红魔乡》，灵梦自己会飞了，它就不再出场。',
    ],
    story: [
      '它驮着灵梦一路打到灵魔殿。去灵魔殿要穿过幻梦界，这是它告诉灵梦的。',
    ],
    look: '一只背壳宽大的老乌龟，下巴上垂着长长的白胡须，四肢像划水一样在半空中飞，背上能坐一个人。',
  },
  {
    id: 'rika', name: '里香', nameJa: '里香', nameEn: 'Rika',
    title: '',
    species: '人类',
    role: '1 面 Boss、Extra Boss', roleKind: 'boss',
    color: '#c98a4a', emblem: '战',
    summary: '造战车的女孩。正篇开着「花战车」，Extra 换了一辆更狠的。',
    profile: [
      '里香是个工程师，自己造战车，自己开。',
      '1 面她开的是「ふらわー戦車」，花战车。Extra 里她又来了，这次是会飞的「イビルアイΣ」，Evil Eye Sigma。',
    ],
    story: [
      '神社门口第一个拦路的是她。',
    ],
    themes: [
      { ja: "She's in a temper!!", zh: "She's in a temper!!", use: '1 面 Boss' },
      { ja: '戦車むすめのみるゆめ', zh: '战车少女做的梦', use: 'Extra Boss' },
    ],
    look: '茶色的头发编成两条麻花辫，身穿沾着机油的工装，脸上带着得意的笑，坐在一辆炮塔上画着花朵的小型战车顶上。',
  },
  {
    id: 'meira', name: '明罗', nameJa: '明羅', nameEn: 'Meira',
    title: '',
    species: '人类',
    role: '2 面 Boss', roleKind: 'boss',
    color: '#8a5ac9', emblem: '侍',
    summary: '一位使刀的武士，冲着博丽的力量来的。',
    profile: [
      '明罗是个武士打扮的人，想要得到博丽一脉的力量。',
    ],
    story: [
      '2 面的 Boss。',
    ],
    themes: [{ ja: 'やみのちから', zh: '暗之力', use: '2 面 Boss' }],
    look: '紫色的长发高高束成马尾，身穿红色的武士装束，腰间挂着刀鞘，双手握着一柄长刀，站在夜雨里的红树林中。',
  },
  {
    id: 'marisa', name: '雾雨魔理沙', nameJa: '霧雨魔理沙', nameEn: 'Kirisame Marisa',
    title: '',
    species: '人类',
    role: '4 面 Boss', roleKind: 'boss',
    color: '#8a4fc9', emblem: '魔',
    summary: '魔理沙头一回登场。这时候她是敌人，魅魔的手下。',
    profile: [
      '后来和灵梦并列的另一位主角，最早是以 Boss 的身份出场的。这一作里她跟着魅魔，守在灵魔殿里。',
      '4 面的画面上，她的名字写作「魔梨沙」，只有这一处。',
      '她的主题曲《恋色魔法》后来改编成了《永夜抄》里的《恋色 Master Spark》。',
    ],
    story: [
      '灵梦打进灵魔殿，4 面的 Boss 是她。',
    ],
    themes: [{ ja: '恋色マジック', zh: '恋色魔法', use: '4 面 Boss' }],
    look: '红色的长发，头戴一顶紫色的宽檐尖顶魔女帽，身穿紫色的魔女裙，骑着一把扫帚，身边绕着几颗发光的小球。',
  },
  {
    ...from01('mima')!,
    image: 'th01/characters/mima',
    title: '',
    role: '5 面 Boss（最终 Boss）', roleKind: 'final',
    summary: '上一作只是路上的 Boss，这一作她是最后一个。魔理沙是她的手下。',
    story: [
      '最后一面的 Boss。她在战斗里一共现出三种样子。',
    ],
    themes: [{ ja: 'Complete Darkness', zh: 'Complete Darkness', use: '最终 Boss' }],
  },
];

export const getCharacter = (id: string) => characters.find((c) => c.id === id);
