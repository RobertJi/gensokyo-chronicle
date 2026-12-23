# 《鬼形兽》弹道图解对照记录

[符卡目录](https://gensokyo.robertji.com/th17/spellcards/?demos=1)收录 55 组、101 档。表中日文名、难度、实机分集和起点可用于逐档复核。网页使用站内角色形象、场景和自行绘制的弹型。站内演算的纸鹤路线、瞄准和判定均为近似。

## 时长

- 77 档展示 30 秒，27.5 秒时收取。实机片段结束后沿用弹道模型和拟合轨迹，衔接上一轮还在飞行的弹列。
- 24 档按对应录像单次播放，表中带「定」的时长包含 2.2 秒以上的收束。超过常规演示攻击时间的片段完整保留。四档线形造形术、两组六面末段符卡、五次冲刺和巨型红玉的发射序列也各自定长。
- [六面终符 Lunatic](https://gensokyo.robertji.com/th17/spellcards/?demos=1#th17-85-lunatic)展示 90 秒。[「鬼形のホイポロイ」](https://gensokyo.robertji.com/th17/spellcards/?demos=1#th17-100)展示 100 秒，按耐久处理。[「鬼畜生の所業」](https://gensokyo.robertji.com/th17/spellcards/?demos=1#th17-101)展示 48 秒。实际收取时间随打法变化。

## 怎样复核

在 384 × 448 场地的半分辨率上，按解码时间戳逐帧量取 65,458 帧。91 档含弹心轨迹、反射点或环形波的拟合数据。其余 10 档用测定的发射时间、折返点、边长、角度和速度等参数演算。程序逐帧比较，每档另取 27%、47%、65%、85% 四处并排查看原片和网页画面，修订后复看。人工复核针对选帧和关键转折。

表中的「同帧」是录像候选点附近 6 个场地像素内存在模拟弹心或光束采样点的比例。「错时」是前移和后移 21 帧后两次比较中较高的值。101 档等权平均分别为 59.9% 和 16.9%。这是检查弹型和时序的辅助量，一个弹心可以对应多个候选点。压缩伪影、自机火力、动物灵、消弹及慢速录像会影响结果。密集光网、长时间固定的鳞弹即使错时也可能重叠。No. 35、71、93、96 的两列差距小于 5 个百分点，应结合画面判断。统计不能证明每颗弹都与实机一致。

Hard 录像多次使用炸弹。表中「续」为播放器切换到延伸模拟的时间，之前的弹列继续按观测速度演算。表中帧数仍包含清屏时段，供追溯对比。其余受遮挡的局部按相邻轨迹或图形规律补足，尤其是 No. 35、43、51、63、71、75、79 和 87。未模拟玩家使用炸弹、灵击或破盾时的清屏效果。


## 一面 · 戎璎花

先量取落石触底和上升的时间，再拟合从下方散出的弹列。Easy 最外侧的细弹容易被边缘裁掉。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/1)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 1 | 石符「ストーンウッズ」 | Easy | [133.233 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=133) | 331 | 42.0% | 10.3% | 30 s |
| 2 | 石符「ストーンウッズ」 | Normal | [1.233 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=4&t=1) | 428 | 88.4% | 11.5% | 30 s |
| 3 | 石符「ストーンコニファー」 | Hard | [169.600 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=169) | 385 | 63.1% | 11.9% | 30 s |
| 4 | 石符「ストーンコニファー」 | Lunatic | [158.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=158) | 517 | 68.9% | 16.0% | 30 s |
| 5 | 石符「チルドレンズリンボ」 | Easy | [156.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=156) | 437 | 62.0% | 7.0% | 30 s |
| 6 | 石符「チルドレンズリンボ」 | Normal | [2.300 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=5&t=2) | 436 | 64.6% | 8.1% | 30 s |
| 7 | 石符「アダルトチルドレンズリンボ」 | Hard | [202.467 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=202) | 666 | 76.9% | 20.9% | 30 s |
| 8 | 石符「アダルトチルドレンズリンボ」 | Lunatic | [189.833 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=189) | 578 | 82.8% | 22.7% | 30 s |

## 二面 · 牛崎润美

白芯直径和圆心分开测量，保留大玉在飞行中变大的过程。溺符另分离小粒雨弹。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/2)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 9 | 石符「ストーンベイビー」 | Easy | [314.667 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=314) | 312 | 88.4% | 0.7% | 30 s |
| 10 | 石符「ストーンベイビー」 | Normal | [1.167 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=6&t=1) | 404 | 89.7% | 0.7% | 30 s |
| 11 | 石符「ヘビーストーンベイビー」 | Hard | [433.967 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=433) | 365 | 81.3% | 7.8% | 30 s，9.4 s 续 |
| 12 | 石符「ヘビーストーンベイビー」 | Lunatic | [357.200 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=357) | 325 | 94.1% | 5.6% | 30 s |
| 13 | 溺符「三途の淪溺」 | Easy | [337.233 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=337) | 346 | 35.2% | 2.1% | 30 s |
| 14 | 溺符「三途の淪溺」 | Normal | [2.133 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=7&t=2) | 626 | 36.8% | 2.6% | 30 s |
| 15 | 溺符「三途の淪溺」 | Hard | [470.700 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=470) | 454 | 39.8% | 3.5% | 30 s，12.7 s 续 |
| 16 | 溺符「三途の淪溺」 | Lunatic | [381.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=381) | 356 | 51.9% | 3.9% | 30 s |
| 17 | 鬼符「デーモンシージ」 | Easy | [351.267 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=351) | 517 | 51.2% | 5.3% | 30 s |
| 18 | 鬼符「デーモンシージ」 | Normal | [2.633 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=8&t=2) | 605 | 62.4% | 7.9% | 30 s |
| 19 | 鬼符「ハングリーデーモンシージ」 | Hard | [490.367 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=490) | 621 | 69.4% | 12.0% | 30 s，17.35 s 续 |
| 20 | 鬼符「ハングリーデーモンシージ」 | Lunatic | [396.400 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=396) | 475 | 69.9% | 10.9% | 30 s |

## 三面 · 庭渡久侘歌

分离菱形弹、向上折回的小玉和光束。定长档保留鬼火向下经过不同高度的过程。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/3)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 21 | 水符「水配りの試練」 | Easy | [561.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=561) | 384 | 34.8% | 6.9% | 30 s |
| 22 | 水符「水配りの試練」 | Normal | [2.467 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=9&t=2) | 488 | 48.7% | 14.8% | 30 s |
| 23 | 水符「水配りの上級試煉」 | Hard | [775.533 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=775) | 410 | 33.5% | 10.5% | 30 s，8.25 s 续 |
| 24 | 水符「水配りの極級試煉」 | Lunatic | [605.233 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=605) | 500 | 44.3% | 13.7% | 30 s |
| 25 | 光符「見渡しの試練」 | Easy | [588.667 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=588) | 438 | 90.8% | 11.6% | 30 s |
| 26 | 光符「見渡しの試練」 | Normal | [2.067 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=10&t=2) | 475 | 96.5% | 8.0% | 30 s |
| 27 | 光符「見渡しの上級試煉」 | Hard | [807.000 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=807) | 414 | 50.0% | 8.9% | 30 s |
| 28 | 光符「見渡しの極級試煉」 | Lunatic | [636.433 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=636) | 382 | 61.9% | 10.4% | 30 s |
| 29 | 鬼符「鬼渡の試練」 | Easy | [617.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=617) | 665 | 27.4% | 4.6% | 30 s |
| 30 | 鬼符「鬼渡の試練」 | Normal | [2.600 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=11&t=2) | 1027 | 49.1% | 18.3% | 定 37 s |
| 31 | 鬼符「鬼渡の上級試煉」 | Hard | [842.000 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=842) | 1038 | 51.7% | 19.0% | 定 37 s |
| 32 | 鬼符「鬼渡の獄級試煉」 | Lunatic | [663.133 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=663) | 1229 | 57.6% | 15.2% | 定 44 s |

## 四面 · 吉吊八千慧

龟甲从出弹点下方约一条边长处开始分叉，前一段仍在前进。龙纹弹用不同色组跟踪小环及转向。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/4)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 33 | 亀符「亀甲地獄」 | Easy | [849.033 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=849) | 327 | 51.7% | 31.8% | 30 s |
| 34 | 亀符「亀甲地獄」 | Normal | [1.167 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=12&t=1) | 467 | 45.1% | 30.9% | 30 s |
| 35 | 亀符「亀甲地獄」 | Hard | [1145.167 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1145) | 458 | 21.6% | 20.5% | 30 s |
| 36 | 亀符「亀甲地獄」 | Lunatic | [922.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=922) | 438 | 37.4% | 28.7% | 30 s |
| 37 | 鬼符「搦手の畜生」 | Easy | [870.533 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=870) | 512 | 31.2% | 3.2% | 30 s |
| 38 | 鬼符「搦手の畜生」 | Normal | [0.000 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=14&t=0) | 619 | 52.0% | 8.8% | 30 s |
| 39 | 鬼符「搦手の犬畜生」 | Hard | [1181.733 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1181) | 536 | 40.0% | 6.6% | 30 s，10.6 s 续 |
| 40 | 鬼符「搦手の鬼畜生」 | Lunatic | [949.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=949) | 581 | 74.6% | 9.8% | 30 s |
| 41 | 龍符「龍紋弾」 | Easy | [898.900 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=898) | 705 | 57.0% | 13.2% | 30 s |
| 42 | 龍符「龍紋弾」 | Normal | [0.733 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=15&t=0) | 764 | 60.4% | 19.1% | 30 s |
| 43 | 龍符「龍紋弾」 | Hard | [1214.767 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1214) | 718 | 51.3% | 20.7% | 30 s |
| 44 | 龍符「龍紋弾」 | Lunatic | [985.600 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=985) | 723 | 71.6% | 31.8% | 30 s |

## 五面 · 杖刀偶磨弓

先在随弹列下移的坐标系里连接相邻帧，再还原每支箭的落速。用独立的时间控制埴轮、刀片和黄箭。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/5)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 45 | 埴輪「弓兵埴輪」 | Easy | [1107.533 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1107) | 431 | 47.4% | 5.4% | 30 s |
| 46 | 埴輪「弓兵埴輪」 | Normal | [3.100 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=16&t=3) | 777 | 56.2% | 10.9% | 30 s |
| 47 | 埴輪「熟練弓兵埴輪」 | Hard | [1491.833 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1491) | 450 | 35.0% | 15.0% | 30 s，7.72 s 续 |
| 48 | 埴輪「熟練弓兵埴輪」 | Lunatic | [1196.467 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1196) | 342 | 54.0% | 10.3% | 30 s |
| 49 | 埴輪「剣士埴輪」 | Easy | [1135.566 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1135) | 700 | 33.1% | 4.4% | 30 s |
| 50 | 埴輪「剣士埴輪」 | Normal | [1.867 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=17&t=1) | 580 | 43.9% | 5.8% | 30 s |
| 51 | 埴輪「熟練剣士埴輪」 | Hard | [1531.167 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1531) | 879 | 41.3% | 6.8% | 定 32 s |
| 52 | 埴輪「熟練剣士埴輪」 | Lunatic | [1220.700 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1220) | 581 | 35.7% | 5.5% | 30 s |
| 53 | 埴輪「騎馬兵埴輪」 | Easy | [1176.266 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1176) | 390 | 62.6% | 7.5% | 30 s |
| 54 | 埴輪「騎馬兵埴輪」 | Normal | [2.567 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=18&t=2) | 410 | 77.4% | 16.9% | 30 s |
| 55 | 埴輪「熟練騎馬兵埴輪」 | Hard | [1577.733 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1577) | 482 | 72.7% | 18.6% | 30 s |
| 56 | 埴輪「熟練騎馬兵埴輪」 | Lunatic | [1258.900 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1258) | 422 | 72.8% | 19.9% | 30 s |
| 57 | 埴輪「がらんどうの無尽兵団」 | Easy | [1192.000 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1192) | 499 | 50.3% | 7.5% | 30 s |
| 58 | 埴輪「がらんどうの無尽兵団」 | Normal | [1.033 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=19&t=1) | 566 | 60.4% | 12.5% | 30 s |
| 59 | 埴輪「不敗の無尽兵団」 | Hard | [1599.000 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1599) | 666 | 23.3% | 8.5% | 30 s，10.12 s 续 |
| 60 | 埴輪「不敗の無尽兵団」 | Lunatic | [1275.700 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1275) | 620 | 52.1% | 12.3% | 30 s |

## 六面 · 埴安神袿姬

旋转方阵按四边投影校准，前两框与后续二十框分开计数。光网按墙面交点、预告、发光及消退分段。重叠的方形核心使用几何模型，外圈使用轨迹拟合。终符取各档各自的换色进度。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/6)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 61 | 方形「方形造形術」 | Easy | [1345.766 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1345) | 360 | 77.5% | 13.1% | 30 s |
| 62 | 方形「方形造形術」 | Normal | [0.100 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=20&t=0) | 738 | 82.2% | 18.2% | 30 s |
| 63 | 方形「スクエアクリーチャー」 | Hard | [1801.700 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1801) | 743 | 43.2% | 26.9% | 30 s |
| 64 | 方形「スクエアクリーチャー」 | Lunatic | [1425.467 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1425) | 411 | 72.5% | 18.3% | 30 s |
| 65 | 円形「真円造形術」 | Easy | [1370.100 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1370) | 858 | 81.7% | 39.5% | 定 31 s |
| 66 | 円形「真円造形術」 | Normal | [0.500 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=21&t=0) | 1018 | 84.3% | 39.3% | 定 37 s |
| 67 | 円形「サークルクリーチャー」 | Hard | [1846.233 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1846) | 694 | 65.3% | 19.7% | 30 s |
| 68 | 円形「サークルクリーチャー」 | Lunatic | [1475.467 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1475) | 805 | 81.1% | 26.0% | 30 s |
| 69 | 線形「線形造形術」 | Easy | [1412.000 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1412) | 467 | 51.4% | 35.2% | 定 18 s |
| 70 | 線形「線形造形術」 | Normal | [2.633 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=22&t=2) | 644 | 60.6% | 44.6% | 定 24 s |
| 71 | 線形「リニアクリーチャー」 | Hard | [1896.167 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1896) | 817 | 52.8% | 49.1% | 定 30 s |
| 72 | 線形「リニアクリーチャー」 | Lunatic | [1521.933 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1521) | 793 | 67.7% | 53.3% | 定 29 s |
| 73 | 埴輪「偶像人馬造形術」 | Easy | [1454.533 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1454) | 483 | 47.8% | 7.4% | 30 s |
| 74 | 埴輪「偶像人馬造形術」 | Normal | [0.833 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=23&t=0) | 963 | 74.0% | 19.3% | 定 35 s |
| 75 | 埴輪「アイドルクリーチャー」 | Hard | [1942.500 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1942) | 645 | 38.1% | 21.8% | 30 s |
| 76 | 埴輪「アイドルクリーチャー」 | Lunatic | [1566.233 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1566) | 519 | 72.8% | 20.3% | 30 s |
| 77 | 「鬼形造形術」 | Easy | [1473.399 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1473) | 457 | 57.8% | 11.2% | 30 s |
| 78 | 「鬼形造形術」 | Normal | [2.000 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=24&t=2) | 708 | 71.7% | 18.8% | 30 s |
| 79 | 「鬼形造形術」 | Hard | [1969.267 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=1969) | 904 | 72.0% | 18.9% | 定 33 s |
| 80 | 「鬼形造形術」 | Lunatic | [1586.267 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1586) | 589 | 73.6% | 17.8% | 30 s |
| 81 | 「ジオメトリッククリーチャー」 | Easy | [1497.466 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1497) | 605 | 69.3% | 35.1% | 定 23 s |
| 82 | 「ジオメトリッククリーチャー」 | Normal | [3.300 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=25&t=3) | 876 | 80.2% | 45.6% | 定 32 s |
| 83 | 「ジオメトリッククリーチャー」 | Hard | [2005.667 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=2005) | 1060 | 76.3% | 43.4% | 定 38 s |
| 84 | 「ジオメトリッククリーチャー」 | Lunatic | [1612.733 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1612) | 660 | 70.9% | 38.4% | 定 25 s |
| 85 | 「イドラディアボルス」 | Easy | [1520.733 s](https://www.bilibili.com/video/BV1S4411L7Kk/?p=1&t=1520) | 1306 | 53.8% | 11.0% | 定 46 s |
| 86 | 「イドラディアボルス」 | Normal | [0.067 s](https://www.bilibili.com/video/BV1BE411D7Mb/?p=26&t=0) | 1397 | 61.5% | 14.2% | 定 49 s |
| 87 | 「イドラディアボルス」 | Hard | [2047.200 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=12&t=2047) | 1834 | 57.6% | 17.0% | 定 64 s |
| 88 | 「イドラディアボルス」 | Lunatic | [1637.767 s](https://www.bilibili.com/video/BV16Q4y1S7bv/?p=1&t=1637) | 2614 | 63.4% | 18.1% | 定 90 s |

## Extra 道中 · 庭渡久侘歌

三张血战符均按久侘歌处理。分别对照旋转、四向反射和鬼火穿行。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/EX)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 89 | 血戦「血の分水嶺」 | Extra | [74.467 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=74) | 308 | 78.8% | 34.2% | 30 s |
| 90 | 血戦「獄界視線」 | Extra | [87.533 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=87) | 248 | 65.8% | 8.9% | 30 s |
| 91 | 血戦「全霊鬼渡り」 | Extra | [98.433 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=98) | 556 | 52.5% | 13.6% | 30 s |

## Extra · 骊驹早鬼

冲刺轨迹包含折返和起手短线，纸鹤取引导路线。巨型红玉以六次落点为基准。耐久符按各圈的半径和相位重建，终符按颜色和速度分离弹层。 [本关攻略](https://wikiwiki.jp/thk/%E9%AC%BC/EX)

| 编号 | 符卡 | 难度 | 实机起点 | 帧 | 同帧 | 错时 | 演示 |
| ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| 92 | 勁疾技「スリリングショット」 | Extra | [239.462 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=239) | 391 | 72.7% | 19.3% | 30 s |
| 93 | 勁疾技「ライトニングネイ」 | Extra | [264.357 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=264) | 413 | 40.9% | 37.8% | 30 s |
| 94 | 勁疾技「デンスクラウド」 | Extra | [290.157 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=290) | 528 | 73.7% | 13.0% | 30 s |
| 95 | 勁疾技「ビーストエピデミシティ」 | Extra | [318.357 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=318) | 493 | 72.4% | 4.2% | 30 s |
| 96 | 勁疾技「トライアングルチェイス」 | Extra | [349.157 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=349) | 503 | 61.8% | 61.5% | 定 19 s |
| 97 | 勁疾技「ブラックペガサス流星弾」 | Extra | [378.818 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=378) | 397 | 55.0% | 26.0% | 30 s |
| 98 | 勁疾技「マッスルエクスプロージョン」 | Extra | [402.518 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=402) | 455 | 46.0% | 16.6% | 30 s |
| 99 | 「フォロミーアンアフライド」 | Extra | [433.518 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=433) | 643 | 27.2% | 0.8% | 定 24 s |
| 100 | 「鬼形のホイポロイ」 | Extra | [458.185 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=458) | 2913 | 87.9% | 8.7% | 定 100 s |
| 101 | 「鬼畜生の所業」 | Extra | [558.280 s](https://www.bilibili.com/video/BV1JkPyeoENj/?p=1&t=558) | 1365 | 78.2% | 17.9% | 定 48 s |

## 本地复测

用 Node 24 运行 `node scripts/th17/check.mjs` 可独立检查发布数据的摘要、时间戳、弹道有限性及纸鹤路线。每秒检查 120 次净空，共 359,757 次。用 `python scripts/th17/check-render.py --site https://gensokyo.robertji.com` 检查线上标题、角色绘制、实机分集、切换、逐帧、收取、文件摘要和 31 个手机直达链接。

重新拟合需要 Python、NumPy、SciPy、OpenCV、Playwright 及 Chrome。按 `scripts/th17/windows.json` 的取样窗口准备本地目录，每档一份 `field编号.npy` 和 `ts编号.npy`，分别为 224 × 192 的 BGR 帧序列和对应的原片秒数。窗口为左闭右开区间。录像、截图和中间测量结果留在本地。

```powershell
$dir = '.astro/th17-review'
python scripts/th17/measure.py $dir
python scripts/th17/tracks.py $dir
python scripts/th17/balls.py $dir
python scripts/th17/flights.py $dir
python scripts/th17/volleys.py $dir
python scripts/th17/crowd.py $dir
python scripts/th17/mesh.py $dir
python scripts/th17/squares.py $dir
python scripts/th17/calibrate.py $dir prepare
python scripts/th17/run.py $dir sample
python scripts/th17/calibrate.py $dir align
python scripts/th17/run.py $dir build
python scripts/th17/calibrate.py $dir score
node scripts/th17/build.mjs $dir index
node scripts/th17/check.mjs
npm.cmd run build
```

`squares.py` 输出的逐框投影用于复核 `idol.ts` 中的边长、转角、起点和间隔。以 4321 端口提供本地构建后，用 `python scripts/th17/check-render.py --frames .astro/th17-review --sample .27,.47,.65,.85` 生成并排复核图。
