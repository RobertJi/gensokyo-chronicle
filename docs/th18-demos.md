# 《虹龙洞》弹道图解对照记录

[符卡目录](https://gensokyo.robertji.com/th18/spellcards/?demos=1)收录 52 组、97 档。表中日文名、难度、实机分集和起点可用于逐档复核。网页使用站内角色形象、场景和自行绘制的弹型。

## 时长

- 87 档展示 30 秒，27.5 秒时收取。实机片段结束后按同一套规律继续发射，进度条会显示「延伸模拟」。
- 10 档按整张符卡播放：「虹人環」四档 50 秒，「弾幕のアジール」四档 45 至 48 秒，「蠱毒のグルメ」80 秒，「蟲姫さまの輝かしく落ち着かない毎日」52 秒。「虹人環」和「蠱毒のグルメ」打不掉，按耐久处理。
- 「弾幕のアジール」和百百世末符的阶段由体力决定，图解用的是样本里的切换时刻，打法不同时刻也不同。

## 弹幕规律

97 档都由规律生成，不回放录像里的弹点。规律从半分辨率（192 × 224）逐帧画面量出，代码在 `src/lib/th18/cards/`，每个函数上方写有该符卡的做法。下面坐标以 192 × 224 场地为准，帧按 30 Hz 计，速度是每帧走的单位。

正篇录像为四档同屏的全程不射击样本，No.57–60、77–84 为击破样本；Extra 为不放符击破样本。

## 校准和复核

每组符卡都把实机画面和模拟画面按同一时刻并排查看，再用连续帧核对运动。弹形、颜色和大小按原片放大后重画。

- 带随机的弹只重现范围、密度和节奏，单颗弹的位置与原片不同。
- 瞄准自机的弹改为瞄准纸鹤常走的位置。No.53–56、61–64、69–72、81–84、94–96 的形状取决于自机走位，这些档从录像量出自机路线，纸鹤沿同一路线走。
- 天弓千亦在 No.61–64 的图解时间内、在 No.73–76 全程停在场外，图解不显示她，也不画射击。
- 推测或证据较弱的部分：No.49–52、57–60 激光各波的颜色顺序，No.73–80 弹的七色顺序，No.86 光针第一次反弹后的位置，No.78 第三轮以后的重叠，No.88–95 在收取之后的延续。
- 站内演算的纸鹤路线、瞄准和判定均为近似。路线按 120 Hz 逐帧核对，97 档均无碰撞，这只针对站内判定模型。

## 一面 · 豪德寺三花

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/1)

- 「弾幕万来」每 82.5 帧一轮，隔 2.5 帧放出一层扇形弹，共 21 层七色，每层 2、5、10、16 发，间隔 10.2°，初速 3。第一轮朝下，之后各轮朝上，飞出 5 帧后在 28.5 帧内被整体推向反侧，推力每帧 0.105 至 0.23。
- 「弾災招福」每轮（147、137、134、148 帧）隔 9 帧开出 3、3、6、8 圈弹环，每圈 12 或 16 条，每条 7 发，先一起停住，再以 1.17 至 4.11 的七档速度拉成彩线。Normal 起另有 3、5、7 枚金币弹以 0.54 的速度压下。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 1 | 招符「弾幕万来」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=3&t=3) | 824 | 30 s |
| 2 | 招符「弾幕万来」 | Normal | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=3&t=3) | 824 | 30 s |
| 3 | 招符「弾幕万来」 | Hard | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=3&t=3) | 824 | 30 s |
| 4 | 招符「弾幕万来」 | Lunatic | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=3&t=3) | 824 | 30 s |
| 5 | 招符「弾災招福」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=5&t=3) | 824 | 30 s |
| 6 | 招符「弾災招福」 | Normal | [3.967 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=5&t=3) | 824 | 30 s |
| 7 | 招符「弾災招福」 | Hard | [3.967 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=5&t=3) | 824 | 30 s |
| 8 | 招符「弾災招福」 | Lunatic | [3.967 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=5&t=3) | 824 | 30 s |

## 二面 · 山城高岭

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/2)

- 「木隠れの技術」每轮 67.6、52.6、45、37.6 帧，左右各甩一圈，每次放出 16 或 14 束叶弹，每束 3、3、5、5 发。叶弹先直飞约 25 帧，再以每帧约 1.97° 转弯并加速。约第 400 至 600 帧起每束多一发。
- 「最奥の森域」每轮放出 3、7、12、16 圈，每圈 30 发，左右弯各半，沿同宽弧线堆成边界，100 至 116 帧后以 1.23 至 1.36 的速度沿切线散开。第 8 圈起改为方形弹。
- 「グリーンスパイラル」每 20 或 10 帧射出一颗白色大弹，依次转 45°，速度 0.99。每颗配 3、3、4、5 串叶弹，每串 7 发，每 45 帧绕一圈，相邻两颗旋向相反。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 9 | 森符「木隠れの技術」 | Easy | [4.267 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=8&t=4) | 824 | 30 s |
| 10 | 森符「木隠れの技術」 | Normal | [4.267 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=8&t=4) | 824 | 30 s |
| 11 | 森符「極・木隠れの技術」 | Hard | [4.267 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=8&t=4) | 824 | 30 s |
| 12 | 森符「真・木隠れの技術」 | Lunatic | [4.267 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=8&t=4) | 824 | 30 s |
| 13 | 森符「最奥の森域」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=10&t=3) | 824 | 30 s |
| 14 | 森符「最奥の森域」 | Normal | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=10&t=3) | 824 | 30 s |
| 15 | 森符「極・最奥の森域」 | Hard | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=10&t=3) | 824 | 30 s |
| 16 | 森符「真・最奥の森域」 | Lunatic | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=10&t=3) | 824 | 30 s |
| 17 | 葉技「グリーンスパイラル」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=11&t=3) | 824 | 30 s |
| 18 | 葉技「グリーンスパイラル」 | Normal | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=11&t=3) | 824 | 30 s |
| 19 | 葉技「グリーンサイクロン」 | Hard | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=11&t=3) | 824 | 30 s |
| 20 | 葉技「グリーントルネード」 | Lunatic | [3.967 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=11&t=3) | 824 | 30 s |

## 三面 · 驹草山如

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/3)

- 「雲間草」每 120 帧放出一朵花：七段弧拼成一圈，每段 21、60、46、56 粒，Hard 和 Lunatic 晚 9 帧再加一圈。初速 1.48，第 17 帧起推出六瓣，第 31 帧起减速，第 47 帧按各自到自机的方向再推一次。
- 「薄雪草」五道激光相隔 72°，空隙正对自机，每组三次，组周期 235 帧。光头沿途撒下小光弹，45 帧内减到 0.4。Hard 每 60 帧加 80 发米弹圈，Lunatic 每 45 帧加 96 发。
- 「殺戮の駒草」每 15 帧放出一颗白球，方向逐颗转 36°，停在离她 48 处，随后射出 4 或 6 道激光并炸成 28 发的圈。Easy 一圈，其余三圈。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 21 | 山符「動天の雲間草」 | Easy | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=14&t=3) | 824 | 30 s |
| 22 | 山符「動天の雲間草」 | Normal | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=14&t=3) | 824 | 30 s |
| 23 | 山怪「驚愕の雲間草」 | Hard | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=14&t=3) | 824 | 30 s |
| 24 | 山怪「驚愕の雲間草」 | Lunatic | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=14&t=3) | 824 | 30 s |
| 25 | 山符「妖光輝く薄雪草」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=16&t=3) | 824 | 30 s |
| 26 | 山符「妖光輝く薄雪草」 | Normal | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=16&t=3) | 824 | 30 s |
| 27 | 山怪「妖魔犇めく薄雪草」 | Hard | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=16&t=3) | 824 | 30 s |
| 28 | 山怪「妖魔犇めく薄雪草」 | Lunatic | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=16&t=3) | 824 | 30 s |
| 29 | 山花「殺戮の駒草」 | Easy | [3.800 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=18&t=3) | 824 | 30 s |
| 30 | 山花「殺戮の駒草」 | Normal | [3.800 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=18&t=3) | 824 | 30 s |
| 31 | 山花「殺戮の山の女王」 | Hard | [3.800 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=18&t=3) | 824 | 30 s |
| 32 | 山花「殺戮の山の女王」 | Lunatic | [3.800 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=18&t=3) | 824 | 30 s |

## 四面 · 玉造魅须丸

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/4)

- 「虹龍陰陽玉」每 120 帧（Hard 105 帧）放出顺逆两圈，各 7、21、21、21 颗，每帧转约 4°，第 65 帧松开，速度 2.62 和 1.6，碰上边与左右边反弹。Lunatic 另有 12 颗大玉。
- 「クイーンオブインヤンスフィア」每 215 帧放出 6、14、20、27 颗大玉，速度 2.5，每 10 帧各留下一对小玉。小玉第 72 帧起偏 112.4° 加速到 0.99。
- 「陰陽サフォケイション」大玉每 22、15、12、8.5 帧落下一颗，横向位置每次右移 0.618 个版宽。另每 145 帧放出一圈小玉，左右交替绕 52 帧后直飞并反弹。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 33 | 玉符「虹龍陰陽玉」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=21&t=3) | 824 | 30 s |
| 34 | 玉符「虹龍陰陽玉」 | Normal | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=21&t=3) | 824 | 30 s |
| 35 | 玉符「虹龍陰陽玉」 | Hard | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=21&t=3) | 824 | 30 s |
| 36 | 玉符「陰陽神玉」 | Lunatic | [3.967 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=21&t=3) | 824 | 30 s |
| 37 | 玉将「クイーンオブインヤンスフィア」 | Easy | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=23&t=3) | 824 | 30 s |
| 38 | 玉将「クイーンオブインヤンスフィア」 | Normal | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=23&t=3) | 824 | 30 s |
| 39 | 女王珠「虹の扉の向こうに」 | Hard | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=23&t=3) | 824 | 30 s |
| 40 | 女王珠「虹の扉の向こうに」 | Lunatic | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=23&t=3) | 824 | 30 s |
| 41 | 「陰陽サフォケイション」 | Easy | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=25&t=3) | 824 | 30 s |
| 42 | 「陰陽サフォケイション」 | Normal | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=25&t=3) | 824 | 30 s |
| 43 | 「陰陽サフォケイション」 | Hard | [3.900 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=25&t=3) | 824 | 30 s |
| 44 | 「陰陽サフォケイション」 | Lunatic | [3.933 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=25&t=3) | 824 | 30 s |

## 五面 · 饭纲丸龙

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/5)

- 「星火燎原」彗首每 2.5 帧留下一颗停住的光珠，约第 53 帧反向，此后每 48 帧左右再反向一次。Easy 三条彗尾，其余五条。光珠停几秒后由内而外化作星弹，朝自机散开 ±12°。每波 331、280、230 至 280、230 帧。
- 「虹彩陸離」五色旋臂每 8、4.5、4、4 帧各放一颗光球，每球垂直于半径射出激光，预警 32、32、26、21 帧。每 130 帧一波，左右交替。
- 「天馬行空」五颗大玉以速度 4 冲出，约第 37 帧起折向自机，两段路上落下 6 颗和 8 颗光弹。每处落 1、3、4 颗，Lunatic 去程 4 颗、回程 5 颗。每 165 或 145 帧一波。
- 「光風霽月」光球螺旋远去，激光斜射回场内。第二波起先放一圈六色星，从 6、18、30、48 颗起，每波多 6 颗。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 45 | 禍星「星火燎原の舞」 | Easy | [4.500 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=28&t=4) | 824 | 30 s |
| 46 | 禍星「星火燎原の舞」 | Normal | [4.500 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=28&t=4) | 824 | 30 s |
| 47 | 禍星「星火燎原乱舞」 | Hard | [4.500 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=28&t=4) | 824 | 30 s |
| 48 | 禍星「星火燎原乱舞」 | Lunatic | [4.500 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=28&t=4) | 824 | 30 s |
| 49 | 星風「虹彩陸離の舞」 | Easy | [4.533 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=30&t=4) | 824 | 30 s |
| 50 | 星風「虹彩陸離の舞」 | Normal | [4.533 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=30&t=4) | 824 | 30 s |
| 51 | 星風「虹彩陸離乱舞」 | Hard | [4.533 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=30&t=4) | 824 | 30 s |
| 52 | 星風「虹彩陸離乱舞」 | Lunatic | [4.533 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=30&t=4) | 824 | 30 s |
| 53 | 光馬「天馬行空の舞」 | Easy | [4.433 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=32&t=4) | 824 | 30 s |
| 54 | 光馬「天馬行空の舞」 | Normal | [4.433 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=32&t=4) | 824 | 30 s |
| 55 | 光馬「天馬行空乱舞」 | Hard | [4.467 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=32&t=4) | 824 | 30 s |
| 56 | 光馬「天馬行空乱舞」 | Lunatic | [4.467 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=32&t=4) | 824 | 30 s |
| 57 | 虹光「光風霽月」 | Easy | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=33&t=1) | 770 | 30 s |
| 58 | 虹光「光風霽月」 | Normal | [1.733 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=33&t=1) | 824 | 30 s |
| 59 | 虹光「光風霽月」 | Hard | [1.700 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=33&t=1) | 776 | 30 s |
| 60 | 虹光「光風霽月」 | Lunatic | [1.733 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=33&t=1) | 824 | 30 s |

## 六面 · 天弓千亦

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/6)

- 「無主への供物」自机周围现出五排卡牌弧阵，只在上方留口。首排 12、23、25、27 张，后四排每排为其两倍。先以 0.2 收缩 38 帧，再加速到 1。每 100、90、85、80 帧一波。
- 「弾幕狂蒐家の妄執」开场红牌圆环 20、50、55、70 张收向她并穿过。第 174 帧起，场外的发射点绕场转圈，每 300 或 400 帧一周，种子弹朝场内 ±50° 射来，每 90 帧换一色。
- 「バレットマーケット」每 90、90、85、80 帧同时张开两个半径 64 的弹环，一个以她为心，一个以自机为心，都以 0.2 收拢。36 帧后一个加速穿过她，另一个追踪自机。
- 「虹人環」她在场外每 360 帧绕一圈，再反向转回。每轮 7 发，方位相隔 40°，都穿过中心飞出。轮间隔从 20、15、7.5、5 帧逐步缩到 15、5、3.5、2.5 帧。
- 「バレットドミニオン」七个发射点沿 50 × 25 的椭圆绕她转，每 4、2、1、1 帧各放一粒，方向每次转 6°。每 330 帧开新一轮。
- 「弾幕のアジール」阴阳玉每 135、110、100、90 帧张开五重弹环，每环 12、32、42、52 发，停 60 帧后飞向自机。第三阶段左右两面弹墙合拢，靠近自机的弹变成碎片射来。第四阶段加上方弹墙，Hard 起再加下方弹墙。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 61 | 「無主への供物」 | Easy | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=36&t=4) | 824 | 30 s |
| 62 | 「無主への供物」 | Normal | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=36&t=4) | 824 | 30 s |
| 63 | 「無主への供物」 | Hard | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=36&t=4) | 824 | 30 s |
| 64 | 「無主への供物」 | Lunatic | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=36&t=4) | 824 | 30 s |
| 65 | 「弾幕狂蒐家の妄執」 | Easy | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=38&t=4) | 824 | 30 s |
| 66 | 「弾幕狂蒐家の妄執」 | Normal | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=38&t=4) | 824 | 30 s |
| 67 | 「弾幕狂蒐家の妄執」 | Hard | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=38&t=4) | 824 | 30 s |
| 68 | 「弾幕狂蒐家の妄執」 | Lunatic | [4.367 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=38&t=4) | 824 | 30 s |
| 69 | 「バレットマーケット」 | Easy | [4.433 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=40&t=4) | 824 | 30 s |
| 70 | 「バレットマーケット」 | Normal | [4.433 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=40&t=4) | 824 | 30 s |
| 71 | 「密度の高いバレットマーケット」 | Hard | [4.433 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=40&t=4) | 824 | 30 s |
| 72 | 「弾幕自由市場」 | Lunatic | [4.433 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=40&t=4) | 824 | 30 s |
| 73 | 「虹人環」 | Easy | [1.800 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=42&t=1) | 1499 | 定 53 s |
| 74 | 「虹人環」 | Normal | [1.833 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=42&t=1) | 1499 | 定 53 s |
| 75 | 「虹人環」 | Hard | [1.833 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=42&t=1) | 1499 | 定 53 s |
| 76 | 「虹人環」 | Lunatic | [1.833 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=42&t=1) | 1499 | 定 53 s |
| 77 | 「バレットドミニオン」 | Easy | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=43&t=1) | 570 | 30 s |
| 78 | 「バレットドミニオン」 | Normal | [1.733 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=43&t=1) | 719 | 30 s |
| 79 | 「暴虐のバレットドミニオン」 | Hard | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=43&t=1) | 619 | 30 s |
| 80 | 「無動のバレットドミニオン」 | Lunatic | [1.800 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=43&t=1) | 648 | 30 s |
| 81 | 「弾幕のアジール」 | Easy | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=44&t=1) | 1349 | 定 48 s |
| 82 | 「弾幕のアジール」 | Normal | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=44&t=1) | 1433 | 定 50 s |
| 83 | 「弾幕のアジール」 | Hard | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=44&t=1) | 1424 | 定 50 s |
| 84 | 「弾幕のアジール」 | Lunatic | [1.767 s](https://www.bilibili.com/video/BV1kr876AEL6/?p=44&t=1) | 1358 | 定 48 s |

## Extra 道中 · 菅牧典

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/EX)

- 「フォックスワインダー」两团光各距她 36，每 5 帧各放 6 组苦无，每组 3 发，速度 3.2。每 160 帧一轮，后半程加速转约 64°。
- 「シリンダーフォックス」每 210 帧射出 12 根长约 79 的光针，初速 1.6，每帧加速约 0.139，碰边后从慢速重新反射。
- 「天狐龍星の舞」每 80 帧落下一颗大太阳，速度约 1.51。每 15 帧放出 12 发星弹，约 58 帧内由 0.45 加速到 2.67。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 85 | 狐符「フォックスワインダー」 | Extra | [118.833 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=118) | 453 | 30 s |
| 86 | 管狐「シリンダーフォックス」 | Extra | [137.367 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=137) | 520 | 30 s |
| 87 | 星狐「天狐龍星の舞」 | Extra | [157.767 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=157) | 589 | 30 s |

## Extra · 姬虫百百世

[本关攻略](https://wikiwiki.jp/thk/%E8%99%B9/EX)

- 「カニバリスティックインセクト」每 83 帧放出一圈虫，每只 15 节，首圈 20 只，每两圈多 2 只。虫螺旋爬出约 110，停住后回头穿过中心。
- 「ケイブスウォーマー」每 206 帧三股虫群，相隔 30°，沿途撒下以约 0.5 散开的弹。
- 「スカイペンドラ」上方每 4.5 帧亮起一个光点，落下长约 57 的弯激光，速度 2。每 107 帧另有 15 发大弹射向自机。
- 「積もり続けるマインダンプ」每帧一发从上缘落下，停住的高度每 32 帧上移 9，中间比两侧早 33 帧。每发停下后分成三发散开。
- 「マインブラスト」每 275 帧三排地雷，每排 5 枚，约 124 帧后爆炸，火球半径约 55，抛出速度 0.8 至 2.1 的白弹。
- 「妖怪達のシールドメソッド」五道激光相隔 72°，加速后每帧转 0.8°，打在场边的位置每 3 帧炸一次。五处一起的大爆炸间隔从 151 帧缩到 90 帧。
- 「スネークイーター」每 200 帧五条蜈蚣从场外爬来，身长约 375，速度 5。出发时开一圈 64 颗米弹。
- 「ドラゴンイーター」每 106 帧五条龙头成扇形飞出，相邻 32°，约 98 帧后绕回放出时自机所在的位置。撒下的鳞弹停 35 帧后加速到 3。
- 「蠱毒のグルメ」圆环每帧收半个单位，留下慢爬的虫弹，共五波，停下时的半径从 113 降到 78。第 256 帧起百百世约每 100 帧从四边轮流冲来，沿途 12 单位内的虫弹被她吃掉。
- 「蟲姫さまの輝かしく落ち着かない毎日」每次齐射三条弹臂加左右镜像，34 帧后一起转 75° 并减速。四段每臂 3、5、7、12 片，在 11.3、23.2、34.8 秒切换。

| 编号 | 符卡 | 难度 | 起点 | 帧 | 演示 |
| ---: | --- | --- | --- | ---: | --- |
| 88 | 蠱毒「カニバリスティックインセクト」 | Extra | [318.567 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=318) | 620 | 30 s |
| 89 | 蠱毒「ケイブスウォーマー」 | Extra | [352.900 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=352) | 672 | 30 s |
| 90 | 蠱毒「スカイペンドラ」 | Extra | [389.533 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=389) | 824 | 30 s |
| 91 | 採掘「積もり続けるマインダンプ」 | Extra | [442.800 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=442) | 663 | 30 s |
| 92 | 採掘「マインブラスト」 | Extra | [486.300 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=486) | 824 | 30 s |
| 93 | 採掘「妖怪達のシールドメソッド」 | Extra | [536.533 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=536) | 824 | 30 s |
| 94 | 大蜈蚣「スネークイーター」 | Extra | [585.567 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=585) | 717 | 30 s |
| 95 | 大蜈蚣「ドラゴンイーター」 | Extra | [626.933 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=626) | 763 | 30 s |
| 96 | 「蠱毒のグルメ」 | Extra | [655.400 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=655) | 2399 | 定 83 s |
| 97 | 「蟲姫さまの輝かしく落ち着かない毎日」 | Extra | [738.400 s](https://www.bilibili.com/video/BV1ef4y1h77c/?p=1&t=738) | 1562 | 定 55 s |
