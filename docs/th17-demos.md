# 《鬼形兽》弹道图解对照记录

[符卡目录](https://gensokyo.robertji.com/th17/spellcards/?demos=1)收录 55 组、101 档。表中日文名、难度、实机分集和起点可用于逐档复核。网页使用站内角色形象、场景和自行绘制的弹型。站内演算的纸鹤路线、瞄准和判定均为近似。

## 时长

- 77 档展示 30 秒，27.5 秒时收取。实机片段结束后按同一套规律继续发射，进度条会显示「延伸模拟」。
- 24 档按对应录像单次播放，表中带「定」的时长包含 2.2 秒以上的收束。超过常规演示攻击时间的片段完整保留。四档线形造形术、两组六面末段符卡、五次冲刺和巨型红玉的发射序列也各自定长。
- [六面终符 Lunatic](https://gensokyo.robertji.com/th17/spellcards/?demos=1#th17-85-lunatic)展示 90 秒。[「鬼形のホイポロイ」](https://gensokyo.robertji.com/th17/spellcards/?demos=1#th17-100)展示 100 秒，按耐久处理。[「鬼畜生の所業」](https://gensokyo.robertji.com/th17/spellcards/?demos=1#th17-101)展示 48 秒。实际收取时间随打法变化。

## 弹幕规律

101 档都由规律生成，不回放录像里的弹点。规律从 384 × 448 场地的半分辨率逐帧画面量出，共 65,458 帧，代码在 `src/lib/th17/cards/`，每个函数上方写有该符卡的做法。下面坐标以 192 × 224 场地为准，帧按 30 Hz 计。

- 一面：石头左右轮流砸向河岸，落地后虚影上升，留下 8 至 46 颗弹的弹柱，随后散开。「チルドレンズリンボ」每波四环，弹越过高度线时留下一颗停住的副本，过 68 或 99 帧落下。
- 二面：大石每波七环，每环 5、10、14、16 颗，31 帧内从速度 3 减到 1，然后变大。溺符每 30 至 49 帧朝自机扔石头，Hard 起三路。「デーモンシージ」的扇面每帧转 1.35°，米弹碰到侧壁和顶边后以 2.0 弹回。
- 三面：蓝水晶停在半径 20 至 60 的云里，30 至 46 帧后变黄飞出。光束每 60 帧打向下方角落，炸开半圆米弹。魂每走约 9 个单位留一颗紫玉，停 78 帧后散开。
- 四面：龟甲的激光每 30.5 帧走一条 45 单位的边，在节点向 ±120° 分两支，长成六角网，每 176.5 帧一轮。搦手的红玉连成一串，发射方向每帧转 1.35°，碰到场边后追向自机。龙纹弹在平移的同时每帧转 3°，圆环张开后每 120 帧重新聚成一点。
- 五面：弓兵每 20 帧换一对放箭，四拍一轮。剑士每 39 帧换一个动作，先刺出长剑，再转一圈小刀。骑马兵依次下冲，每 37 帧向身后撒倒刺。无尽兵团每 343 帧重来。
- 六面：方形先放两个大方框，再放 20 个每次多转 8° 的小方框。円形的弹从半径 32 的一圈分到五个大圆上。線形的弹在碰墙处拉出反射细线，约 35 帧后变粗成激光。「鬼形造形術」四个光点绕着与袿姬相切的圆放花瓣排。「ジオメトリッククリーチャー」的同心正方形约 85 帧后一起穿过中心，从另一侧散开。终符的四个光点按血量依次加入，各难度的加入时刻分别量取。
- Extra 道中：「血の分水嶺」三个光点每 92 帧留下 400 颗水晶。「獄界視線」每 56 帧射出四道光，落点各开一圈 36 枚鳞弹。「全霊鬼渡り」每 82 帧放出六个灵追自机。
- Extra：「スリリングショット」先放约 400 颗红球，停住后沿 40 个方向射出 27 圈鳞弹。「ライトニングネイ」的光针停约 33 帧后射出。「デンスクラウド」的红球渗入中心后变成黄鳞弹。「トライアングルチェイス」九趟冲刺留下的鳞弹在第 436 帧一起出发。「フォロミーアンアフライド」放出七颗大红玉。「鬼形のホイポロイ」共九波，魂从 10 个增到 45 个，螺旋收向中心。「鬼畜生の所業」按黄金角 137.5° 播撒米弹，之后逐层加入蓝鳞弹、红臂和黄米弹。

## 校准和复核

每组符卡都把实机画面和模拟画面按同一时刻并排查看，变化快的另查连续帧。弹形、颜色和大小也按原片修正。

弹的朝向和落点带随机时，图解只重现范围、密度和节奏，单颗弹的位置与原片不同。瞄准自机的弹改为瞄准纸鹤常走的位置，所以方向与录像不同。Hard 录像多次使用炸弹，图解按完整弹列画，被遮住的部分参照同组其他难度补全。No. 63、67、71 的 Hard 录像掉速，时刻已折算成游戏时间，按录像秒数对照时图解会偏快。水符的水晶、鬼渡的魂、六面终符的花瓣、搦手碰边后的走向、No. 94 的黄鳞弹和 No. 96 收尾的卷曲为近似。未模拟炸弹、灵击或破盾时的清屏。

纸鹤路线单独演算，按 120 Hz 逐帧核对，101 档均无碰撞。这只针对站内判定模型。

## 一面 · 戎璎花

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/1)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 1 | 石符「ストーンウッズ」 | Easy | [133.233 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=133) | 331 | 30 s |
| 2 | 石符「ストーンウッズ」 | Normal | [1.233 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=4&t=1) | 428 | 30 s |
| 3 | 石符「ストーンコニファー」 | Hard | [169.600 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=169) | 385 | 30 s |
| 4 | 石符「ストーンコニファー」 | Lunatic | [158.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=158) | 517 | 30 s |
| 5 | 石符「チルドレンズリンボ」 | Easy | [156.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=156) | 437 | 30 s |
| 6 | 石符「チルドレンズリンボ」 | Normal | [2.300 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=5&t=2) | 436 | 30 s |
| 7 | 石符「アダルトチルドレンズリンボ」 | Hard | [202.467 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=202) | 666 | 30 s |
| 8 | 石符「アダルトチルドレンズリンボ」 | Lunatic | [189.833 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=189) | 578 | 30 s |

## 二面 · 牛崎润美

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/2)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 9 | 石符「ストーンベイビー」 | Easy | [314.667 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=314) | 312 | 30 s |
| 10 | 石符「ストーンベイビー」 | Normal | [1.167 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=6&t=1) | 404 | 30 s |
| 11 | 石符「ヘビーストーンベイビー」 | Hard | [433.967 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=433) | 365 | 30 s |
| 12 | 石符「ヘビーストーンベイビー」 | Lunatic | [357.200 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=357) | 325 | 30 s |
| 13 | 溺符「三途の淪溺」 | Easy | [337.233 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=337) | 346 | 30 s |
| 14 | 溺符「三途の淪溺」 | Normal | [2.133 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=7&t=2) | 626 | 30 s |
| 15 | 溺符「三途の淪溺」 | Hard | [470.700 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=470) | 454 | 30 s |
| 16 | 溺符「三途の淪溺」 | Lunatic | [381.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=381) | 356 | 30 s |
| 17 | 鬼符「デーモンシージ」 | Easy | [351.267 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=351) | 517 | 30 s |
| 18 | 鬼符「デーモンシージ」 | Normal | [2.633 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=8&t=2) | 605 | 30 s |
| 19 | 鬼符「ハングリーデーモンシージ」 | Hard | [490.367 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=490) | 621 | 30 s |
| 20 | 鬼符「ハングリーデーモンシージ」 | Lunatic | [396.400 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=396) | 475 | 30 s |

## 三面 · 庭渡久侘歌

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/3)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 21 | 水符「水配りの試練」 | Easy | [561.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=561) | 384 | 30 s |
| 22 | 水符「水配りの試練」 | Normal | [2.467 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=9&t=2) | 488 | 30 s |
| 23 | 水符「水配りの上級試煉」 | Hard | [775.533 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=775) | 410 | 30 s |
| 24 | 水符「水配りの極級試煉」 | Lunatic | [605.233 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=605) | 500 | 30 s |
| 25 | 光符「見渡しの試練」 | Easy | [588.667 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=588) | 438 | 30 s |
| 26 | 光符「見渡しの試練」 | Normal | [2.067 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=10&t=2) | 475 | 30 s |
| 27 | 光符「見渡しの上級試煉」 | Hard | [807.000 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=807) | 414 | 30 s |
| 28 | 光符「見渡しの極級試煉」 | Lunatic | [636.433 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=636) | 382 | 30 s |
| 29 | 鬼符「鬼渡の試練」 | Easy | [617.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=617) | 665 | 30 s |
| 30 | 鬼符「鬼渡の試練」 | Normal | [2.600 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=11&t=2) | 1027 | 定 37 s |
| 31 | 鬼符「鬼渡の上級試煉」 | Hard | [842.000 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=842) | 1038 | 定 37 s |
| 32 | 鬼符「鬼渡の獄級試煉」 | Lunatic | [663.133 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=663) | 1229 | 定 44 s |

## 四面 · 吉吊八千慧

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/4)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 33 | 亀符「亀甲地獄」 | Easy | [849.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=849) | 327 | 30 s |
| 34 | 亀符「亀甲地獄」 | Normal | [1.167 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=12&t=1) | 467 | 30 s |
| 35 | 亀符「亀甲地獄」 | Hard | [1145.167 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1145) | 458 | 30 s |
| 36 | 亀符「亀甲地獄」 | Lunatic | [922.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=922) | 438 | 30 s |
| 37 | 鬼符「搦手の畜生」 | Easy | [870.533 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=870) | 512 | 30 s |
| 38 | 鬼符「搦手の畜生」 | Normal | [0.000 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=14&t=0) | 619 | 30 s |
| 39 | 鬼符「搦手の犬畜生」 | Hard | [1181.733 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1181) | 536 | 30 s |
| 40 | 鬼符「搦手の鬼畜生」 | Lunatic | [949.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=949) | 581 | 30 s |
| 41 | 龍符「龍紋弾」 | Easy | [898.900 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=898) | 705 | 30 s |
| 42 | 龍符「龍紋弾」 | Normal | [0.733 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=15&t=0) | 764 | 30 s |
| 43 | 龍符「龍紋弾」 | Hard | [1214.767 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1214) | 718 | 30 s |
| 44 | 龍符「龍紋弾」 | Lunatic | [985.600 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=985) | 723 | 30 s |

## 五面 · 杖刀偶磨弓

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/5)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 45 | 埴輪「弓兵埴輪」 | Easy | [1107.533 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1107) | 431 | 30 s |
| 46 | 埴輪「弓兵埴輪」 | Normal | [3.100 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=16&t=3) | 777 | 30 s |
| 47 | 埴輪「熟練弓兵埴輪」 | Hard | [1491.833 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1491) | 450 | 30 s |
| 48 | 埴輪「熟練弓兵埴輪」 | Lunatic | [1196.467 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1196) | 342 | 30 s |
| 49 | 埴輪「剣士埴輪」 | Easy | [1135.566 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1135) | 700 | 30 s |
| 50 | 埴輪「剣士埴輪」 | Normal | [1.867 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=17&t=1) | 580 | 30 s |
| 51 | 埴輪「熟練剣士埴輪」 | Hard | [1531.167 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1531) | 879 | 定 32 s |
| 52 | 埴輪「熟練剣士埴輪」 | Lunatic | [1220.700 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1220) | 581 | 30 s |
| 53 | 埴輪「騎馬兵埴輪」 | Easy | [1176.266 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1176) | 390 | 30 s |
| 54 | 埴輪「騎馬兵埴輪」 | Normal | [2.567 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=18&t=2) | 410 | 30 s |
| 55 | 埴輪「熟練騎馬兵埴輪」 | Hard | [1577.733 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1577) | 482 | 30 s |
| 56 | 埴輪「熟練騎馬兵埴輪」 | Lunatic | [1258.900 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1258) | 422 | 30 s |
| 57 | 埴輪「がらんどうの無尽兵団」 | Easy | [1192.000 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1192) | 499 | 30 s |
| 58 | 埴輪「がらんどうの無尽兵団」 | Normal | [1.033 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=19&t=1) | 566 | 30 s |
| 59 | 埴輪「不敗の無尽兵団」 | Hard | [1599.000 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1599) | 666 | 30 s |
| 60 | 埴輪「不敗の無尽兵団」 | Lunatic | [1275.700 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1275) | 620 | 30 s |

## 六面 · 埴安神袿姬

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/6)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 61 | 方形「方形造形術」 | Easy | [1345.766 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1345) | 360 | 30 s |
| 62 | 方形「方形造形術」 | Normal | [0.100 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=20&t=0) | 738 | 30 s |
| 63 | 方形「スクエアクリーチャー」 | Hard | [1801.700 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1801) | 743 | 30 s |
| 64 | 方形「スクエアクリーチャー」 | Lunatic | [1425.467 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1425) | 411 | 30 s |
| 65 | 円形「真円造形術」 | Easy | [1370.100 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1370) | 858 | 定 31 s |
| 66 | 円形「真円造形術」 | Normal | [0.500 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=21&t=0) | 1018 | 定 37 s |
| 67 | 円形「サークルクリーチャー」 | Hard | [1846.233 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1846) | 694 | 30 s |
| 68 | 円形「サークルクリーチャー」 | Lunatic | [1475.467 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1475) | 805 | 30 s |
| 69 | 線形「線形造形術」 | Easy | [1412.000 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1412) | 467 | 定 18 s |
| 70 | 線形「線形造形術」 | Normal | [2.633 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=22&t=2) | 644 | 定 24 s |
| 71 | 線形「リニアクリーチャー」 | Hard | [1896.167 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1896) | 817 | 定 30 s |
| 72 | 線形「リニアクリーチャー」 | Lunatic | [1521.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1521) | 793 | 定 29 s |
| 73 | 埴輪「偶像人馬造形術」 | Easy | [1454.533 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1454) | 483 | 30 s |
| 74 | 埴輪「偶像人馬造形術」 | Normal | [0.833 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=23&t=0) | 963 | 定 35 s |
| 75 | 埴輪「アイドルクリーチャー」 | Hard | [1942.500 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1942) | 645 | 30 s |
| 76 | 埴輪「アイドルクリーチャー」 | Lunatic | [1566.233 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1566) | 519 | 30 s |
| 77 | 「鬼形造形術」 | Easy | [1473.399 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1473) | 457 | 30 s |
| 78 | 「鬼形造形術」 | Normal | [2.000 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=24&t=2) | 708 | 30 s |
| 79 | 「鬼形造形術」 | Hard | [1969.267 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1969) | 904 | 定 33 s |
| 80 | 「鬼形造形術」 | Lunatic | [1586.267 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1586) | 589 | 30 s |
| 81 | 「ジオメトリッククリーチャー」 | Easy | [1497.466 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1497) | 605 | 定 23 s |
| 82 | 「ジオメトリッククリーチャー」 | Normal | [3.300 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=25&t=3) | 876 | 定 32 s |
| 83 | 「ジオメトリッククリーチャー」 | Hard | [2005.667 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=2005) | 1060 | 定 38 s |
| 84 | 「ジオメトリッククリーチャー」 | Lunatic | [1612.733 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1612) | 660 | 定 25 s |
| 85 | 「イドラディアボルス」 | Easy | [1520.733 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1520) | 1306 | 定 46 s |
| 86 | 「イドラディアボルス」 | Normal | [0.067 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=26&t=0) | 1397 | 定 49 s |
| 87 | 「イドラディアボルス」 | Hard | [2047.200 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=2047) | 1834 | 定 64 s |
| 88 | 「イドラディアボルス」 | Lunatic | [1637.767 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1637) | 2614 | 定 90 s |

## Extra 道中 · 庭渡久侘歌

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/EX)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 89 | 血戦「血の分水嶺」 | Extra | [74.467 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=74) | 308 | 30 s |
| 90 | 血戦「獄界視線」 | Extra | [87.533 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=87) | 248 | 30 s |
| 91 | 血戦「全霊鬼渡り」 | Extra | [98.433 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=98) | 556 | 30 s |

## Extra · 骊驹早鬼

[本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/EX)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 92 | 勁疾技「スリリングショット」 | Extra | [239.462 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=239) | 391 | 30 s |
| 93 | 勁疾技「ライトニングネイ」 | Extra | [264.357 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=264) | 413 | 30 s |
| 94 | 勁疾技「デンスクラウド」 | Extra | [290.157 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=290) | 528 | 30 s |
| 95 | 勁疾技「ビーストエピデミシティ」 | Extra | [318.357 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=318) | 493 | 30 s |
| 96 | 勁疾技「トライアングルチェイス」 | Extra | [349.157 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=349) | 503 | 定 19 s |
| 97 | 勁疾技「ブラックペガサス流星弾」 | Extra | [378.818 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=378) | 397 | 30 s |
| 98 | 勁疾技「マッスルエクスプロージョン」 | Extra | [402.518 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=402) | 455 | 30 s |
| 99 | 「フォロミーアンアフライド」 | Extra | [433.518 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=433) | 643 | 定 24 s |
| 100 | 「鬼形のホイポロイ」 | Extra | [458.185 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=458) | 2913 | 定 100 s |
| 101 | 「鬼畜生の所業」 | Extra | [558.280 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=558) | 1365 | 定 48 s |

## 本地复测

用 Node 24 运行 `node scripts/th17/check.mjs`，检查摘要、时间戳、演示时长、画面连续性、量得的规律和纸鹤路线。每秒检查 120 次净空。用 `python scripts/th17/check-render.py --site https://gensokyo.robertji.com` 检查线上标题、角色绘制、实机分集、切换、逐帧、收取、文件摘要和 31 个手机直达链接。

改动某张符卡后重算路线，再更新索引：

```sh
node scripts/th17/build.mjs 61
node scripts/th17/build.mjs index
```

`public/danmaku/th17/` 的文件只存路线和原片时码，弹幕由代码生成。`scripts/th17/posters.json` 可按编号指定封面时刻，单位为秒，未列出的自动选取。

录像和截图留在本地。对照原片需要本地目录 DIR，每档一份 `field编号.npy` 和 `ts编号.npy`，分别为 224 × 192 的 BGR 帧序列和对应的原片秒数，取样窗口见 `scripts/th17/windows.json`。以 4321 端口提供本地构建后，运行 `python scripts/th17/check-render.py --frames DIR --sample .27,.47,.65,.85`，会输出实机与演示的同刻对照图。
