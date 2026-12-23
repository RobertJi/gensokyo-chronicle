# 《风神录》弹道图解对照记录

[站内目录](https://gensokyo.robertji.com/th10/spellcards/?demos=1)按日文符名合并为 71 组，含一面至六面及 Extra 的 110 个编号。每档对应独立的原片时间窗、轨迹或发射参数和纸鹤路线。网页绘制使用站内场景和角色形象。表中的实机链接可以直接跳到对应片段的起始秒，精确时间以起点列为准。

## 播放时长

- 93 档展示 30 秒。27.5 秒时收取。实测片段结束前接入下一轮发射，让已经离开发射点的弹列飞完。进度条会显示「延伸模拟」。
- 17 档只演示一次，表中用「定」标记。片段从宣言附近起算，收取后预留至少 2.2 秒。四面的三档耐久、六面最后两组和 Extra 的铁轮及最后三张均单独定长。另有两段 Hard 录像超过常规演示的攻击时间，也保留到收取。
- [「無双風神」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-53)、[「宝永四年の赤蛙」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-108)和[「諏訪大戦」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-109)按耐久处理。计时按录像实际经过的时间，包含场面切换，可能与游戏倒计时有出入。参见[四面攻略](https://wikiwiki.jp/thk/%E9%A2%A8/4)和[Extra 攻略](https://wikiwiki.jp/thk/%E9%A2%A8/EX)。
- [「風神様の神徳」Hard](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96)和[Lunatic](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96-lunatic)分别为 93 秒、61 秒。打法会影响收取时间。最后的[「ミシャグジさま」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-110)保留从约 50 帧到约 20 帧一波的加速段。

## 校准和复核

以 384 × 448 场地的半分辨率按解码时间戳量取 65,170 帧。对 100 档拟合弹心或环心的连续轨迹，其余 10 档拟合发射位置与角度、光线方向、扇面相位或绿环半径等参数。按整段录像逐帧比较，在各档实测时间的 27%、47%、65% 和 85% 处并排复看浏览器画面，另查关键变化。自动检查覆盖每个时码，人工检查针对选帧。No. 11 的第一份录像在出弹后很快清屏，改用了表中另一份 Easy 录像。

「同帧」为录像候选点中，距模拟弹心或光线采样点小于 6 个场地像素的比例。「错时」为相差前后 21 帧两次比较中较高的比例。各档等权平均为 70.0% 和 28.5%。多个候选点可能匹配同一颗弹。光墙和密集弹列会提高重合率，尤其是 No. 66–69。No. 82–84 的双环和 No. 95 的多层御札较易互相遮蔽，需结合实机画面判断。这些数值不能当作还原度。

No. 17、18「壊されたお守り」按 30 Hz 对照 Hard 的 477 帧和 Lunatic 的 415 帧。将首轮米弹按雏的位置折叠到同一扇区，Hard 每隔 36° 重复，Lunatic 每隔 30° 重复。每条射线上有 11 组五向米弹，间隔约 5 帧。米弹先快速散开，减速后分组向左右折转或直行。约 180 帧后，雏已换位，旧弹继续飞行。两档另查发射红光、蓝紫色拖尾和交叉处，表中的同帧数据只统计弹心。Hard 第二轮录像有灵击，图解保留未被消除的完整弹列。原片结束后沿用测得的位置，改变每轮的起始角度。角度变化也可参照[二面攻略](https://wikiwiki.jp/thk/%E9%A2%A8/2#k691c1d0)。

纸鹤使用单独演算的路线，瞄准方向沿用实机样本。未复现玩家使用灵击、失误或收取时的全部消弹效果，相关时段、快速冲刺、分身和重叠弹列为近似。120 Hz 的路线复核仅针对站内判定模型。

## 一面道中 · 秋静叶

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 1 | [葉符「狂いの落葉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-1) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=52) | 52.767 | 362 | 70.9% | 17.3% | 30 |
| 2 | [葉符「狂いの落葉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-1-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=52) | 52.000 | 374 | 74.1% | 19.6% | 30 |

## 一面 · 秋穰子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 3 | [秋符「オータムスカイ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-3-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=122) | 122.500 | 385 | 59.9% | 8.8% | 30 |
| 4 | [秋符「オータムスカイ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-3) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=101) | 101.323 | 507 | 68.4% | 5.6% | 30 |
| 5 | [秋符「秋の空と乙女の心」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-5) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=97) | 97.533 | 287 | 51.5% | 9.5% | 30 |
| 6 | [秋符「秋の空と乙女の心」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-5-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=94) | 94.433 | 391 | 55.8% | 8.3% | 30 |
| 7 | [豊符「オヲトシハーベスター」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-7-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=165) | 165.733 | 512 | 47.5% | 29.6% | 30 |
| 8 | [豊符「オヲトシハーベスター」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-7) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=129) | 129.156 | 508 | 65.2% | 51.7% | 30 |
| 9 | [豊作「穀物神の約束」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-9) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=121) | 121.933 | 434 | 60.3% | 39.7% | 30 |
| 10 | [豊作「穀物神の約束」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-9-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=114) | 114.100 | 375 | 55.6% | 37.8% | 30 |

## 二面 · 键山雏

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 11 | [厄符「バッドフォーチュン」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-11-easy) | Easy | [BV1nG411P77G P1](https://www.bilibili.com/video/BV1nG411P77G/?p=1&t=186) | 186.985 | 400 | 67.6% | 6.6% | 30 |
| 12 | [厄符「バッドフォーチュン」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-11) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=209) | 209.723 | 520 | 85.0% | 10.7% | 30 |
| 13 | [厄符「厄神様のバイオリズム」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-13) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=182) | 182.700 | 276 | 80.1% | 20.5% | 30 |
| 14 | [厄符「厄神様のバイオリズム」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-13-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=172) | 172.366 | 336 | 78.9% | 18.9% | 30 |
| 15 | [疵符「ブロークンアミュレット」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-15-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=293) | 293.633 | 482 | 74.5% | 14.9% | 30 |
| 16 | [疵符「ブロークンアミュレット」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-15) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=284) | 284.590 | 689 | 84.5% | 18.4% | 30 |
| 17 | [疵痕「壊されたお守り」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-17) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=251) | 251.700 | 477 | 82.2% | 23.0% | 30 |
| 18 | [疵痕「壊されたお守り」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-17-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=237) | 237.600 | 415 | 82.8% | 24.9% | 30 |
| 19 | [悪霊「ミスフォーチュンズホイール」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-19-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=337) | 337.033 | 427 | 70.4% | 8.9% | 30 |
| 20 | [悪霊「ミスフォーチュンズホイール」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-19) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=320) | 320.656 | 624 | 87.1% | 16.6% | 30 |
| 21 | [悲運「大鐘婆の火」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-21) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=276) | 276.833 | 446 | 64.0% | 8.5% | 30 |
| 22 | [悲運「大鐘婆の火」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-21-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=260) | 260.933 | 492 | 59.2% | 9.2% | 30 |
| 23 | [創符「ペインフロー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-23-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=351) | 351.667 | 414 | 72.9% | 10.3% | 30 |
| 24 | [創符「ペインフロー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-23) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=341) | 341.823 | 587 | 82.2% | 3.0% | 30 |
| 25 | [創符「流刑人形」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-25) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=292) | 292.167 | 426 | 73.2% | 8.3% | 30 |
| 26 | [創符「流刑人形」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-25-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=277) | 277.700 | 448 | 79.2% | 18.9% | 30 |

## 三面 · 河城荷取

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 27 | [光学「オプティカルカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-27-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=443) | 443.367 | 351 | 81.9% | 38.9% | 30 |
| 28 | [光学「オプティカルカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-27) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=440) | 440.090 | 451 | 87.2% | 40.8% | 30 |
| 29 | [光学「ハイドロカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-29) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=385) | 385.000 | 396 | 79.8% | 40.5% | 30 |
| 30 | [光学「ハイドロカモフラージュ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-29-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=370) | 370.266 | 489 | 87.8% | 47.1% | 30 |
| 31 | [洪水「ウーズフラッディング」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-31-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=520) | 520.967 | 345 | 83.2% | 68.7% | 30 |
| 32 | [洪水「ウーズフラッディング」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-31) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=515) | 515.990 | 598 | 83.0% | 68.0% | 30 |
| 33 | [洪水「デリューヴィアルメア」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-33) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=456) | 456.833 | 264 | 73.3% | 57.1% | 30 |
| 34 | [漂溺「光り輝く水底のトラウマ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-34) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=444) | 444.700 | 456 | 76.8% | 60.1% | 30 |
| 35 | [水符「河童のポロロッカ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-35-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=548) | 548.367 | 307 | 65.3% | 4.8% | 30 |
| 36 | [水符「河童のポロロッカ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-35) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=543) | 543.990 | 492 | 77.7% | 8.1% | 30 |
| 37 | [水符「河童のフラッシュフラッド」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-37) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=473) | 473.900 | 295 | 53.1% | 6.5% | 30 |
| 38 | [水符「河童の幻想大瀑布」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-38) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=467) | 467.566 | 351 | 60.6% | 7.6% | 30 |
| 39 | [河童「お化けキューカンバー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-39-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=611) | 611.500 | 464 | 57.9% | 24.3% | 30 |
| 40 | [河童「お化けキューカンバー」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-39) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=568) | 568.590 | 509 | 73.4% | 39.0% | 30 |
| 41 | [河童「のびーるアーム」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-41) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=492) | 492.633 | 528 | 78.7% | 67.9% | 30 |
| 42 | [河童「スピン・ザ・セファリックプレート」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-42) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=487) | 487.100 | 598 | 77.4% | 33.6% | 30 |

## 四面 · 射命丸文

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 43 | [岐符「天の八衢」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-43-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=796) | 796.733 | 358 | 76.7% | 8.3% | 30 |
| 44 | [岐符「天の八衢」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-43) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=750) | 750.590 | 411 | 86.4% | 13.7% | 30 |
| 45 | [岐符「サルタクロス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-45) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=677) | 677.533 | 428 | 79.2% | 14.7% | 30 |
| 46 | [岐符「サルタクロス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-45-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=668) | 668.066 | 362 | 82.9% | 19.0% | 30 |
| 47 | [風神「風神木の葉隠れ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-47-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=847) | 847.733 | 592 | 56.9% | 28.6% | 30 |
| 48 | [風神「風神木の葉隠れ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-47) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=772) | 772.723 | 494 | 52.5% | 28.8% | 30 |
| 49 | [風神「天狗颪」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-49) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=712) | 712.933 | 621 | 57.5% | 32.5% | 30 |
| 50 | [風神「二百十日」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-50) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=688) | 688.600 | 564 | 48.3% | 25.3% | 30 |
| 51 | [「幻想風靡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-51) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=801) | 801.756 | 523 | 92.3% | 19.3% | 定 20 |
| 52 | [「幻想風靡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-51-hard) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=748) | 748.300 | 530 | 94.6% | 18.5% | 定 20 |
| 53 | [「無双風神」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-53) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=718) | 718.100 | 530 | 95.6% | 23.1% | 定 20 |
| 54 | [塞符「山神渡御」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-54-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=906) | 906.400 | 479 | 62.4% | 13.9% | 30 |
| 55 | [塞符「山神渡御」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-54) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=821) | 821.023 | 497 | 86.9% | 13.3% | 30 |
| 56 | [塞符「天孫降臨」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-56) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=767) | 767.967 | 514 | 76.2% | 12.3% | 30 |
| 57 | [塞符「天上天下の照國」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-57) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=737) | 737.600 | 541 | 74.6% | 18.9% | 30 |

## 五面 · 东风谷早苗

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 58 | [秘術「グレイソーマタージ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-58-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1027) | 1027.800 | 513 | 78.4% | 27.6% | 30 |
| 59 | [秘術「グレイソーマタージ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-58) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=929) | 929.756 | 641 | 85.5% | 36.3% | 30 |
| 60 | [秘術「忘却の祭儀」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-60) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=876) | 876.267 | 850 | 82.2% | 36.2% | 定 31 |
| 61 | [秘術「一子相伝の弾幕」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-61) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=836) | 836.533 | 527 | 83.2% | 41.6% | 30 |
| 62 | [奇跡「白昼の客星」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-62-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1101) | 1101.767 | 338 | 76.1% | 42.2% | 30 |
| 63 | [奇跡「白昼の客星」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-62) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1008) | 1008.823 | 578 | 74.7% | 42.4% | 30 |
| 64 | [奇跡「客星の明るい夜」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-64) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=973) | 973.833 | 459 | 50.0% | 34.5% | 30 |
| 65 | [奇跡「客星の明るすぎる夜」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-65) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=913) | 913.233 | 384 | 48.6% | 34.9% | 30 |
| 66 | [開海「海が割れる日」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-66-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1131) | 1131.333 | 382 | 94.9% | 87.3% | 30 |
| 67 | [開海「海が割れる日」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-66) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1039) | 1039.123 | 795 | 97.0% | 91.1% | 30 |
| 68 | [開海「モーゼの奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-68) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=997) | 997.167 | 846 | 95.0% | 88.3% | 定 31 |
| 69 | [開海「モーゼの奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-68-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=937) | 937.833 | 619 | 90.8% | 84.2% | 30 |
| 70 | [準備「神風を喚ぶ星の儀式」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-70-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1156) | 1156.233 | 346 | 71.1% | 18.3% | 30 |
| 71 | [準備「神風を喚ぶ星の儀式」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-70) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1077) | 1077.023 | 547 | 81.6% | 30.8% | 30 |
| 72 | [準備「サモンタケミナカタ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-72) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1037) | 1037.800 | 353 | 71.1% | 29.5% | 30 |
| 73 | [準備「サモンタケミナカタ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-72-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=968) | 968.933 | 402 | 79.7% | 39.4% | 30 |
| 74 | [奇跡「神の風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-74-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1169) | 1169.700 | 454 | 77.0% | 42.9% | 30 |
| 75 | [奇跡「神の風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-74) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1097) | 1097.056 | 685 | 78.2% | 44.3% | 30 |
| 76 | [大奇跡「八坂の神風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-76) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1051) | 1051.600 | 578 | 74.9% | 47.3% | 30 |
| 77 | [大奇跡「八坂の神風」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-76-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=984) | 984.166 | 581 | 81.6% | 56.7% | 30 |

## 六面 · 八坂神奈子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 78 | [神祭「エクスパンデッド・オンバシラ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-78-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1269) | 1269.767 | 510 | 50.1% | 10.6% | 30 |
| 79 | [神祭「エクスパンデッド・オンバシラ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-78) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1212) | 1212.690 | 529 | 60.4% | 18.3% | 30 |
| 80 | [奇祭「目処梃子乱舞」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-80) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1154) | 1154.767 | 569 | 59.2% | 17.3% | 30 |
| 81 | [奇祭「目処梃子乱舞」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-80-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1085) | 1085.566 | 605 | 70.8% | 40.5% | 30 |
| 82 | [筒粥「神の粥」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-82-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1298) | 1298.500 | 371 | 39.1% | 8.4% | 30 |
| 83 | [筒粥「神の粥」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-82) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1241) | 1241.890 | 379 | 45.0% | 11.2% | 30 |
| 84 | [忘穀「アンリメンバードクロップ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-84) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1205) | 1205.267 | 451 | 43.8% | 13.9% | 30 |
| 85 | [神穀「ディバイニングクロップ」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-85) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1119) | 1119.700 | 370 | 46.0% | 13.8% | 30 |
| 86 | [贄符「御射山御狩神事」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-86-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1322) | 1322.867 | 634 | 48.6% | 22.1% | 30 |
| 87 | [贄符「御射山御狩神事」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-86) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1266) | 1266.023 | 568 | 48.0% | 21.3% | 30 |
| 88 | [神秘「葛井の清水」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-88) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1229) | 1229.900 | 541 | 52.6% | 0.9% | 30 |
| 89 | [神秘「ヤマトトーラス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-89) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1143) | 1143.500 | 470 | 55.5% | 1.7% | 30 |
| 90 | [天流「お天水の奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-90-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1373) | 1373.633 | 670 | 60.9% | 22.7% | 定 25 |
| 91 | [天流「お天水の奇跡」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-90) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1326) | 1326.656 | 841 | 61.3% | 17.5% | 定 31 |
| 92 | [天竜「雨の源泉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-92) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1295) | 1295.933 | 790 | 52.2% | 11.6% | 定 29 |
| 93 | [天竜「雨の源泉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-92-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1207) | 1207.733 | 1134 | 54.9% | 11.4% | 定 40 |
| 94 | [「マウンテン・オブ・フェイス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-94-easy) | Easy | [BV1D64y1d7Dm P1](https://www.bilibili.com/video/BV1D64y1d7Dm/?p=1&t=1397) | 1397.800 | 1558 | 52.6% | 36.5% | 定 55 |
| 95 | [「マウンテン・オブ・フェイス」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-94) | Normal | [BV1bG4y1g7L1 P1](https://www.bilibili.com/video/BV1bG4y1g7L1/?p=1&t=1356) | 1356.523 | 1705 | 42.5% | 30.6% | 定 59 |
| 96 | [「風神様の神徳」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96) | Hard | [BV1qo4y1U7Nd P4](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=4&t=1324) | 1324.133 | 2715 | 48.3% | 36.5% | 定 93 |
| 97 | [「風神様の神徳」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-96-lunatic) | Lunatic | [BV16q4y1o7KW P1](https://www.bilibili.com/video/BV16q4y1o7KW/?p=1&t=1247) | 1247.333 | 1736 | 47.9% | 37.0% | 定 61 |

## Extra 道中 · 八坂神奈子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 98 | [神符「水眼の如き美しき源泉」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-98) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=104) | 104.292 | 407 | 64.3% | 26.3% | 30 |
| 99 | [神符「杉で結ぶ古き縁」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-99) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=120) | 120.192 | 420 | 60.8% | 23.5% | 30 |
| 100 | [神符「神が歩かれた御神渡り」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-100) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=136) | 136.059 | 487 | 69.7% | 28.3% | 30 |

## Extra · 洩矢诹访子

| 编号 | 符名 | 难度 | 实机 | 起点（秒） | 帧数 | 同帧 | 错时 | 演示（秒） |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 101 | [開宴「二拝二拍一拝」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-101) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=224) | 224.992 | 593 | 55.1% | 24.6% | 30 |
| 102 | [土着神「手長足長さま」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-102) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=254) | 254.592 | 518 | 81.5% | 35.0% | 30 |
| 103 | [神具「洩矢の鉄の輪」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-103) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=281) | 281.192 | 1127 | 71.7% | 59.5% | 定 40 |
| 104 | [源符「厭い川の翡翠」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-104) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=327) | 327.959 | 586 | 66.7% | 33.0% | 30 |
| 105 | [蛙狩「蛙は口ゆえ蛇に呑まるる」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-105) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=356) | 356.692 | 657 | 81.9% | 42.5% | 30 |
| 106 | [土着神「七つの石と七つの木」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-106) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=387) | 387.526 | 642 | 82.6% | 38.2% | 30 |
| 107 | [土着神「ケロちゃん風雨に負けず」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-107) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=422) | 422.192 | 728 | 85.9% | 30.0% | 30 |
| 108 | [土着神「宝永四年の赤蛙」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-108) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=456) | 456.259 | 1192 | 68.0% | 52.8% | 定 42 |
| 109 | [「諏訪大戦　～ 土着神話 vs 中央神話」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-109) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=497) | 497.559 | 2477 | 93.5% | 38.1% | 定 85 |
| 110 | [祟符「ミシャグジさま」](https://gensokyo.robertji.com/th10/spellcards/?demos=1#th10-110) | Extra | [BV14b421B7Em P1](https://www.bilibili.com/video/BV14b421B7Em/?p=1&t=581) | 581.892 | 1380 | 57.5% | 14.1% | 定 49 |

## 本地复核

已提交的 110 份二进制文件可以独立验证。用 Node 24 运行 `node scripts/th10/check.mjs`，检查摘要、帧数、时间戳、覆盖时长、画面连续性及纸鹤路线。另用 `npm run build` 构建站点，启动静态服务后运行 `python scripts/th10/check-render.py --site http://127.0.0.1:4321`。后者需要 Playwright 和 Chrome。

原始媒体不随站点发布。重新测量需要 NumPy、SciPy、OpenCV 及本地样本目录。每个编号 n 的 `field{n}.npy` 存放形状为 N × 224 × 192 的 BGR 图像，`ts{n}.npy` 存放原片秒数。`scripts/th10/windows.json` 的 window 采用左闭右开帧号区间，start 是第一帧的原片时间。若另行裁剪，请按时间戳更新帧号。

```sh
python scripts/th10/measure.py DIR
python scripts/th10/tracks.py DIR
python scripts/th10/calibrate.py DIR prepare
python scripts/th10/run.py DIR build
python scripts/th10/calibrate.py DIR score
node scripts/th10/build.mjs DIR index
```

重建并启动静态服务后运行 `python scripts/th10/check-render.py --frames DIR --sample .27,.47,.65,.85`，逐档输出实机与演示的同刻对照图。
