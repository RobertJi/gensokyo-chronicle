# 《风神录》弹道图解对照记录

[站内目录](https://gensokyo.robertji.com/th10/spellcards/?demos=1)按日文符名合并为 71 组，含一面至六面及 Extra 的 110 个编号。每档对应独立的原片时间窗、发射规律和纸鹤路线。网页绘制使用站内场景和角色形象。表中的实机链接可以直接跳到对应片段的起始秒，精确时间以起点列为准。

## 播放时长

- 93 档展示 30 秒。27.5 秒时收取。原片窗口结束后按同一套规律继续发射，进度条会显示「延伸模拟」。
- 17 档只演示一次，表中用「定」标记。片段从宣言附近起算，收取后预留至少 2.2 秒。四面的三档耐久、六面最后两组和 Extra 的铁轮及最后三张均单独定长。另有两段 Hard 录像超过常规演示的攻击时间，也保留到收取。
- [「無双風神」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-53)、[「宝永四年の赤蛙」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-108)和[「諏訪大戦」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-109)按耐久处理。计时按录像实际经过的时间，包含场面切换，可能与游戏倒计时有出入。参见[四面攻略](https://wikiwiki.jp/thk/%E9%A2%A8/4)和[Extra 攻略](https://wikiwiki.jp/thk/%E9%A2%A8/EX)。
- [「風神様の神徳」Hard](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96)和[Lunatic](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96-lunatic)分别为 93 秒、61 秒。打法会影响收取时间。最后的[「ミシャグジさま」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-110)保留从约 50 帧到约 20 帧一波的加速段。

## 弹幕规律

110 档都由规律生成，不回放录像里的弹点。规律从 384 × 448 场地的半分辨率逐帧画面量出，共 65,170 帧，代码在 `src/lib/th10/cards/`，每个函数上方写有该符卡的做法。下面坐标以 192 × 224 场地为准，帧按 30 Hz 计。

- 一面：落叶上抛后受重力下落，黄叶再向内摆。「秋の空」的圆环每弹成对，三次停下再转向。丰收的光点围成一圈放光，转动的亮点撒米弹。
- 二面：厄运球绕雏一圈后飞出，沿途留下的米弹每帧转 3.63°，两圈一组，每 111 帧重复。护身符每条射线 11 组五向米弹。命运之轮的弹先停在轨迹上，再朝同一侧飘走。「ペインフロー」相邻两列差 22.5°，每帧退 7.5°。
- 三面：光学迷彩的弹串向上射出后左右各转半圈再直落。洪水从两侧逐行涌入，Hard 起沿波形前进。瀑布的倾角往复摆动。黄瓜与伸长手臂由两个对置光点按固定角速度放光。
- 四面：岐符六层弧线停住后落下，Hard 起外层先撞墙折回。风神成对弹沿镜像曲线转满一圈。塞符的双发弹逐轮张开。
- 五面：早苗用一笔画出五角星，复制、分开、停住，再沿笔画方向依次散开。客星每 2 帧一针，每针转 11.25° 或 6.12°。开海两侧光墙留出向下滚动的弯道。神风是向日葵排布，相邻两弹差 137.5°。
- 六面：御柱十对，由外向内落下，越靠内越慢。神之粥两只碗中心相距 32，落到外圈后每粒分出一颗慢弹。御射山的五条螺旋先放白球，再放小刀。天水的水珠在 148.5 的高度停下并溅开。信仰之山每轮画三层五瓣花环。
- Extra：铁轮每 20.6 帧一组，三个 42 弹的圆环半径为 24、32 和 40，整体滚向自机，最内圈出界后变白折回。赤蛙每次跳跃留下一串珠子，176 帧后变白，再过 20 帧散开。「ミシャグジさま」每波 60 弹，间隔从 50 帧缩到 20 帧。

## 校准和复核

每档取 3、6、11 和 18 秒，把实机画面和浏览器画面并排查看，变化快的符卡另查连续帧。弹形、颜色和大小也按原片修正。

弹的朝向和落点带随机时，图解只重现范围、密度和节奏，单颗弹的位置与原片不同。瞄准自机的弹改为瞄准纸鹤常走的位置，所以方向与录像不同。「御射山御狩神事」「お天水の奇跡」「雨の源泉」和 Extra 的部分散弹为近似。未复现灵击和收取时的消弹。

纸鹤路线单独演算，按 120 Hz 逐帧核对，110 档均无碰撞。这只针对站内判定模型。

## 一面道中 · 秋静叶

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 1 | [葉符「狂いの落葉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-1) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=52) | 52.767 | 362 | 30 |
| 2 | [葉符「狂いの落葉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-1-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=52) | 52.000 | 374 | 30 |

## 一面 · 秋穰子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 3 | [秋符「オータムスカイ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-3-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=122) | 122.500 | 385 | 30 |
| 4 | [秋符「オータムスカイ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-3) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=101) | 101.323 | 507 | 30 |
| 5 | [秋符「秋の空と乙女の心」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-5) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=97) | 97.533 | 287 | 30 |
| 6 | [秋符「秋の空と乙女の心」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-5-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=94) | 94.433 | 391 | 30 |
| 7 | [豊符「オヲトシハーベスター」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-7-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=165) | 165.733 | 512 | 30 |
| 8 | [豊符「オヲトシハーベスター」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-7) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=129) | 129.156 | 508 | 30 |
| 9 | [豊作「穀物神の約束」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-9) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=121) | 121.933 | 434 | 30 |
| 10 | [豊作「穀物神の約束」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-9-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=114) | 114.100 | 375 | 30 |

## 二面 · 键山雏

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 11 | [厄符「バッドフォーチュン」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-11-easy) | Easy | [BV1nG411P77G P1](https://www.bilibili.com/video/BV1nG411P77G/?p=1&t=186) | 186.985 | 400 | 30 |
| 12 | [厄符「バッドフォーチュン」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-11) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=209) | 209.723 | 520 | 30 |
| 13 | [厄符「厄神様のバイオリズム」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-13) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=182) | 182.700 | 276 | 30 |
| 14 | [厄符「厄神様のバイオリズム」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-13-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=172) | 172.366 | 336 | 30 |
| 15 | [疵符「ブロークンアミュレット」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-15-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=293) | 293.633 | 482 | 30 |
| 16 | [疵符「ブロークンアミュレット」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-15) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=284) | 284.590 | 689 | 30 |
| 17 | [疵痕「壊されたお守り」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-17) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=251) | 251.700 | 477 | 30 |
| 18 | [疵痕「壊されたお守り」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-17-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=237) | 237.600 | 415 | 30 |
| 19 | [悪霊「ミスフォーチュンズホイール」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-19-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=337) | 337.033 | 427 | 30 |
| 20 | [悪霊「ミスフォーチュンズホイール」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-19) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=320) | 320.656 | 624 | 30 |
| 21 | [悲運「大鐘婆の火」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-21) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=276) | 276.833 | 446 | 30 |
| 22 | [悲運「大鐘婆の火」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-21-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=260) | 260.933 | 492 | 30 |
| 23 | [創符「ペインフロー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-23-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=351) | 351.667 | 414 | 30 |
| 24 | [創符「ペインフロー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-23) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=341) | 341.823 | 587 | 30 |
| 25 | [創符「流刑人形」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-25) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=292) | 292.167 | 426 | 30 |
| 26 | [創符「流刑人形」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-25-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=277) | 277.700 | 448 | 30 |

## 三面 · 河城荷取

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 27 | [光学「オプティカルカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-27-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=443) | 443.367 | 351 | 30 |
| 28 | [光学「オプティカルカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-27) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=440) | 440.090 | 451 | 30 |
| 29 | [光学「ハイドロカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-29) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=385) | 385.000 | 396 | 30 |
| 30 | [光学「ハイドロカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-29-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=370) | 370.266 | 489 | 30 |
| 31 | [洪水「ウーズフラッディング」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-31-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=520) | 520.967 | 345 | 30 |
| 32 | [洪水「ウーズフラッディング」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-31) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=515) | 515.990 | 598 | 30 |
| 33 | [洪水「デリューヴィアルメア」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-33) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=456) | 456.833 | 264 | 30 |
| 34 | [漂溺「光り輝く水底のトラウマ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-34) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=444) | 444.700 | 456 | 30 |
| 35 | [水符「河童のポロロッカ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-35-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=548) | 548.367 | 307 | 30 |
| 36 | [水符「河童のポロロッカ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-35) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=543) | 543.990 | 492 | 30 |
| 37 | [水符「河童のフラッシュフラッド」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-37) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=473) | 473.900 | 295 | 30 |
| 38 | [水符「河童の幻想大瀑布」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-38) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=467) | 467.566 | 351 | 30 |
| 39 | [河童「お化けキューカンバー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-39-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=611) | 611.500 | 464 | 30 |
| 40 | [河童「お化けキューカンバー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-39) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=568) | 568.590 | 509 | 30 |
| 41 | [河童「のびーるアーム」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-41) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=492) | 492.633 | 528 | 30 |
| 42 | [河童「スピン・ザ・セファリックプレート」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-42) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=487) | 487.100 | 598 | 30 |

## 四面 · 射命丸文

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 43 | [岐符「天の八衢」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-43-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=796) | 796.733 | 358 | 30 |
| 44 | [岐符「天の八衢」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-43) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=750) | 750.590 | 411 | 30 |
| 45 | [岐符「サルタクロス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-45) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=677) | 677.533 | 428 | 30 |
| 46 | [岐符「サルタクロス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-45-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=668) | 668.066 | 362 | 30 |
| 47 | [風神「風神木の葉隠れ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-47-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=847) | 847.733 | 592 | 30 |
| 48 | [風神「風神木の葉隠れ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-47) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=772) | 772.723 | 494 | 30 |
| 49 | [風神「天狗颪」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-49) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=712) | 712.933 | 621 | 30 |
| 50 | [風神「二百十日」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-50) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=688) | 688.600 | 564 | 30 |
| 51 | [「幻想風靡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-51) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=801) | 801.756 | 523 | 定 20 |
| 52 | [「幻想風靡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-51-hard) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=748) | 748.300 | 530 | 定 20 |
| 53 | [「無双風神」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-53) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=718) | 718.100 | 530 | 定 20 |
| 54 | [塞符「山神渡御」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-54-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=906) | 906.400 | 479 | 30 |
| 55 | [塞符「山神渡御」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-54) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=821) | 821.023 | 497 | 30 |
| 56 | [塞符「天孫降臨」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-56) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=767) | 767.967 | 514 | 30 |
| 57 | [塞符「天上天下の照國」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-57) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=737) | 737.600 | 541 | 30 |

## 五面 · 东风谷早苗

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 58 | [秘術「グレイソーマタージ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-58-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1027) | 1027.800 | 513 | 30 |
| 59 | [秘術「グレイソーマタージ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-58) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=929) | 929.756 | 641 | 30 |
| 60 | [秘術「忘却の祭儀」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-60) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=876) | 876.267 | 850 | 定 31 |
| 61 | [秘術「一子相伝の弾幕」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-61) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=836) | 836.533 | 527 | 30 |
| 62 | [奇跡「白昼の客星」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-62-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1101) | 1101.767 | 338 | 30 |
| 63 | [奇跡「白昼の客星」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-62) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1008) | 1008.823 | 578 | 30 |
| 64 | [奇跡「客星の明るい夜」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-64) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=973) | 973.833 | 459 | 30 |
| 65 | [奇跡「客星の明るすぎる夜」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-65) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=913) | 913.233 | 384 | 30 |
| 66 | [開海「海が割れる日」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-66-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1131) | 1131.333 | 382 | 30 |
| 67 | [開海「海が割れる日」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-66) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1039) | 1039.123 | 795 | 30 |
| 68 | [開海「モーゼの奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-68) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=997) | 997.167 | 846 | 定 31 |
| 69 | [開海「モーゼの奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-68-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=937) | 937.833 | 619 | 30 |
| 70 | [準備「神風を喚ぶ星の儀式」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-70-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1156) | 1156.233 | 346 | 30 |
| 71 | [準備「神風を喚ぶ星の儀式」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-70) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1077) | 1077.023 | 547 | 30 |
| 72 | [準備「サモンタケミナカタ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-72) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1037) | 1037.800 | 353 | 30 |
| 73 | [準備「サモンタケミナカタ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-72-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=968) | 968.933 | 402 | 30 |
| 74 | [奇跡「神の風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-74-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1169) | 1169.700 | 454 | 30 |
| 75 | [奇跡「神の風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-74) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1097) | 1097.056 | 685 | 30 |
| 76 | [大奇跡「八坂の神風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-76) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1051) | 1051.600 | 578 | 30 |
| 77 | [大奇跡「八坂の神風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-76-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=984) | 984.166 | 581 | 30 |

## 六面 · 八坂神奈子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 78 | [神祭「エクスパンデッド・オンバシラ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-78-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1269) | 1269.767 | 510 | 30 |
| 79 | [神祭「エクスパンデッド・オンバシラ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-78) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1212) | 1212.690 | 529 | 30 |
| 80 | [奇祭「目処梃子乱舞」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-80) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1154) | 1154.767 | 569 | 30 |
| 81 | [奇祭「目処梃子乱舞」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-80-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1085) | 1085.566 | 605 | 30 |
| 82 | [筒粥「神の粥」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-82-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1298) | 1298.500 | 371 | 30 |
| 83 | [筒粥「神の粥」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-82) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1241) | 1241.890 | 379 | 30 |
| 84 | [忘穀「アンリメンバードクロップ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-84) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1205) | 1205.267 | 451 | 30 |
| 85 | [神穀「ディバイニングクロップ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-85) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1119) | 1119.700 | 370 | 30 |
| 86 | [贄符「御射山御狩神事」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-86-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1322) | 1322.867 | 634 | 30 |
| 87 | [贄符「御射山御狩神事」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-86) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1266) | 1266.023 | 568 | 30 |
| 88 | [神秘「葛井の清水」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-88) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1229) | 1229.900 | 541 | 30 |
| 89 | [神秘「ヤマトトーラス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-89) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1143) | 1143.500 | 470 | 30 |
| 90 | [天流「お天水の奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-90-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1373) | 1373.633 | 670 | 定 25 |
| 91 | [天流「お天水の奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-90) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1326) | 1326.656 | 841 | 定 31 |
| 92 | [天竜「雨の源泉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-92) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1295) | 1295.933 | 790 | 定 29 |
| 93 | [天竜「雨の源泉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-92-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1207) | 1207.733 | 1134 | 定 40 |
| 94 | [「マウンテン・オブ・フェイス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-94-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1397) | 1397.800 | 1558 | 定 55 |
| 95 | [「マウンテン・オブ・フェイス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-94) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1356) | 1356.523 | 1705 | 定 59 |
| 96 | [「風神様の神徳」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1324) | 1324.133 | 2715 | 定 93 |
| 97 | [「風神様の神徳」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1247) | 1247.333 | 1736 | 定 61 |

## Extra 道中 · 八坂神奈子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 98 | [神符「水眼の如き美しき源泉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-98) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=104) | 104.292 | 407 | 30 |
| 99 | [神符「杉で結ぶ古き縁」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-99) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=120) | 120.192 | 420 | 30 |
| 100 | [神符「神が歩かれた御神渡り」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-100) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=136) | 136.059 | 487 | 30 |

## Extra · 洩矢诹访子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|
| 101 | [開宴「二拝二拍一拝」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-101) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=224) | 224.992 | 593 | 30 |
| 102 | [土着神「手長足長さま」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-102) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=254) | 254.592 | 518 | 30 |
| 103 | [神具「洩矢の鉄の輪」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-103) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=281) | 281.192 | 1127 | 定 40 |
| 104 | [源符「厭い川の翡翠」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-104) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=327) | 327.959 | 586 | 30 |
| 105 | [蛙狩「蛙は口ゆえ蛇に呑まるる」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-105) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=356) | 356.692 | 657 | 30 |
| 106 | [土着神「七つの石と七つの木」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-106) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=387) | 387.526 | 642 | 30 |
| 107 | [土着神「ケロちゃん風雨に負けず」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-107) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=422) | 422.192 | 728 | 30 |
| 108 | [土着神「宝永四年の赤蛙」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-108) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=456) | 456.259 | 1192 | 定 42 |
| 109 | [「諏訪大戦　～ 土着神話 vs 中央神話」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-109) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=497) | 497.559 | 2477 | 定 85 |
| 110 | [祟符「ミシャグジさま」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-110) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=581) | 581.892 | 1380 | 定 49 |

## 本地复核

用 Node 24 运行 `node scripts/th10/check.mjs`，检查摘要、时间戳、演示时长、画面连续性、量得的规律和纸鹤路线。另用 `npm run build` 构建站点，启动静态服务后运行 `python scripts/th10/check-render.py --site http://127.0.0.1:4321`。后者需要 Playwright 和 Chrome。

改动某张符卡后重算路线，再更新索引：

```sh
node scripts/th10/build.mjs 103
node scripts/th10/build.mjs index
```

`public/danmaku/th10/` 的文件只存路线和原片时码，弹幕由代码生成。`scripts/th10/posters.json` 可按编号指定封面时刻，单位为秒，未列出的自动选取。

原始媒体不随站点发布。对照原片需要本地样本目录 DIR，其中 `field{n}.npy` 是形状为 N × 224 × 192 的 BGR 图像，`ts{n}.npy` 是原片秒数。运行 `python scripts/th10/check-render.py --frames DIR --sample .27,.47,.65,.85`，会输出实机与演示的同刻对照图。
