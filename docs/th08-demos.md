# 《永夜抄》弹幕演示对照表

图鉴位于 `/th08/spellcards/?demos=1`。全作 222 个敌方编号合并为 118 个同名条目，另有 16 个自机条目。每个编号各用一份轨迹。辉夜的「永夜返」按五个时段拆分，每个时段四档，难度按钮上显示副题。

## 如何核对

用「弹幕观察」看运动方向，用「通关演示」看纸鹤。两种视图在同一时间求值。暂停时显示对照片段的原片时间，下一帧沿原始显示时间戳前进。链接跳到所在整秒，可按下表的小数时间定位。每个敌方演示总长 30 秒，27.5 秒后进入收取或节选结束画面。超出实机取样窗口时显示「延伸模拟」。

- 正篇 1–191 使用 [同屏分档录像](https://www.bilibili.com/video/BV1QGbz6BEVz/)。四画面依次为左上 Easy、右上 Normal、左下 Hard、右下 Lunatic。三画面上方为 Normal，左下和右下为 Hard 与 Lunatic。首张上下分别为 Hard 和 Lunatic。
- Extra 192–205 和 Last Word 206–222 使用 [单画幅录像的第 51–81 集](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=51)。单画幅及分屏都换算到 384×448 场地。
- 自机按 [发动录像](https://www.bilibili.com/video/BV1bA411N7YE/?t=118) 测起止、闪光和亮度变化。发动招式为独立几何示意。招式名称另见[自机资料](https://wikiwiki.jp/thk/%E6%B0%B8/Player)。

## 范围与误差

敌方取样共 98,962 个分档画面。同屏录像中同一时刻的不同难度分开计数。片段持续 10.7–22.9 秒，按时间戳逐帧测量。弹心按颜色、局部明暗和速度关联，保留转折点，按时间插值。开头和延伸段共用这套轨迹，延伸时复用取样序列，交接时上一轮的残弹沿末速度淡出。原片时长、片段时长、演示时长和实际出弹周期是四个不同的量。尚未逐档证明片段恰好覆盖一个完整循环。多阶段耐久只代表所选片段，后续换阵请看原片。

- 场中小印记表示发射位置。横坐标取自底部敌机指示，纵坐标由倒计时圆环估计。遮挡严重时用插值或固定位置。纸鹤、射击和收取时间由演示生成。程序在本模型内按每秒 120 次检查 222 条路线。碰撞半径、淡入阈值以及激光起效时间均为演示参数。
- 「密度」是原片候选点与拟合点逐帧计数的皮尔逊相关系数，分别统计全场和下方四分之三。表中「配对」是候选点中能在 4 场地像素内与计算点一对一配上的比例。「误差」是这些配对点的均方根距离，单位为场地像素。
- 这些指标用于检查取样、轨迹压缩和回放造成的偏差。测量和拟合使用同一批片段，候选点包含背景高光，也会漏掉遮挡、重叠和低对比度的弹。统计只覆盖有逐帧弹心观测的轨迹，另行拟合的光柱、环、暗弹补层和特效不计入配对结果。相关性和位置误差均不能证明弹数、外形、颜色或机制完全相同。
- 「天文密葬法」分开测量停驻的白色光团与暗心米弹。「徐福时空」用空心方札的内外亮差识别方框，另按相邻亮环半径拟合扩张速度。「正直者之死」的三次扫线与「极限火花」系列的换位、角度和宽度按片段补绘。可参阅[六面 A 资料](https://wikiwiki.jp/thk/%E6%B0%B8/6A)与[Extra 资料](https://wikiwiki.jp/thk/%E6%B0%B8/EX)。


## 一面 · 莉格露

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 萤符「地上的流星」 | [Hard · P1](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=1&t=5) | 5.167 | 12.00 | 360 | 0.993 / 0.996 | 90.3% | 1.00 |
| 2 | 萤符「地上的彗星」 | [Lunatic · P1](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=1&t=5) | 5.167 | 12.00 | 360 | 0.996 / 0.997 | 90.4% | 1.03 |
| 3 | 灯符「萤光现象」 | [Easy · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.988 / 0.989 | 89.8% | 1.01 |
| 4 | 灯符「萤光现象」 | [Normal · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.993 / 0.995 | 87.5% | 1.02 |
| 5 | 灯符「萤光现象」 | [Hard · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.995 / 0.995 | 91.9% | 1.04 |
| 6 | 灯符「萤光现象」 | [Lunatic · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.994 / 0.994 | 91.5% | 1.07 |
| 7 | 蠢符「小虫」 | [Easy · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.986 / 0.983 | 93.3% | 0.91 |
| 8 | 蠢符「小虫风暴」 | [Normal · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.979 / 0.993 | 83.8% | 0.85 |
| 9 | 蠢符「夜虫风暴」 | [Hard · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.995 / 0.995 | 95.8% | 0.88 |
| 10 | 蠢符「夜虫龙卷」 | [Lunatic · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.997 / 0.997 | 95.4% | 0.93 |
| 11 | 隐虫「永夜蛰居」 | [Normal · P4](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=4&t=4) | 4.167 | 11.20 | 336 | 0.996 / 0.995 | 96.1% | 0.94 |
| 12 | 隐虫「永夜蛰居」 | [Hard · P4](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=4&t=4) | 4.167 | 11.20 | 336 | 0.990 / 0.991 | 96.0% | 0.94 |
| 13 | 隐虫「永夜蛰居」 | [Lunatic · P4](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=4&t=4) | 4.167 | 11.20 | 336 | 0.996 / 0.995 | 94.5% | 1.02 |

## 二面 · 米斯蒂娅

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 | 声符「枭的夜鸣声」 | [Easy · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.821 / 0.793 | 72.0% | 0.97 |
| 15 | 声符「枭的夜鸣声」 | [Normal · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.908 / 0.903 | 65.7% | 0.98 |
| 16 | 声符「木菟咆哮」 | [Hard · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.945 / 0.951 | 72.2% | 0.95 |
| 17 | 声符「木菟咆哮」 | [Lunatic · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.942 / 0.948 | 71.8% | 0.96 |
| 18 | 蛾符「天蛾的蛊道」 | [Easy · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.968 / 0.969 | 82.9% | 0.96 |
| 19 | 蛾符「天蛾的蛊道」 | [Normal · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.968 / 0.984 | 59.3% | 0.89 |
| 20 | 毒符「毒蛾的鳞粉」 | [Hard · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.981 / 0.976 | 90.7% | 0.98 |
| 21 | 猛毒「毒蛾的黑暗演舞」 | [Lunatic · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.981 / 0.977 | 89.6% | 1.01 |
| 22 | 鹰符「祸延疾冲」 | [Easy · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.919 / 0.918 | 75.7% | 0.93 |
| 23 | 鹰符「祸延疾冲」 | [Normal · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.902 / 0.919 | 78.1% | 0.82 |
| 24 | 鹰符「祸延疾冲」 | [Hard · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.898 / 0.911 | 81.2% | 0.86 |
| 25 | 鹰符「祸延疾冲」 | [Lunatic · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.922 / 0.932 | 83.0% | 0.89 |
| 26 | 夜盲「夜雀之歌」 | [Easy · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | 0.978 / 0.976 | 73.7% | 0.90 |
| 27 | 夜盲「夜雀之歌」 | [Normal · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | 0.980 / 0.978 | 74.5% | 0.87 |
| 28 | 夜盲「夜雀之歌」 | [Hard · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | 0.980 / 0.980 | 79.2% | 0.86 |
| 29 | 夜盲「夜雀之歌」 | [Lunatic · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | 0.989 / 0.988 | 78.6% | 0.89 |
| 30 | 夜雀「午夜中的合唱指挥」 | [Normal · P9](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=9&t=4) | 4.867 | 13.50 | 405 | 0.956 / 0.955 | 80.2% | 0.99 |
| 31 | 夜雀「午夜中的合唱指挥」 | [Hard · P9](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=9&t=4) | 4.867 | 13.50 | 405 | 0.942 / 0.950 | 75.6% | 1.00 |
| 32 | 夜雀「午夜中的合唱指挥」 | [Lunatic · P9](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=9&t=4) | 4.867 | 13.50 | 405 | 0.913 / 0.947 | 72.9% | 1.05 |

## 三面 · 慧音

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 33 | 产灵「最初的金字塔」 | [Easy · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.986 / 0.982 | 86.6% | 1.09 |
| 34 | 产灵「最初的金字塔」 | [Normal · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.979 / 0.984 | 75.0% | 1.10 |
| 35 | 产灵「最初的金字塔」 | [Hard · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.986 / 0.984 | 90.5% | 1.15 |
| 36 | 产灵「最初的金字塔」 | [Lunatic · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.984 / 0.981 | 90.7% | 1.17 |
| 37 | 始符「短命的 137」 | [Normal · P11](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=11&t=3) | 3.967 | 14.80 | 444 | 0.984 / 0.981 | 87.6% | 1.04 |
| 38 | 始符「短命的 137」 | [Hard · P11](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=11&t=3) | 3.967 | 14.80 | 444 | 0.984 / 0.981 | 88.4% | 1.07 |
| 39 | 始符「短命的 137」 | [Lunatic · P11](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=11&t=3) | 3.967 | 14.80 | 444 | 0.982 / 0.984 | 89.0% | 1.07 |
| 40 | 野符「武烈的危机」 | [Easy · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.926 / 0.914 | 79.1% | 1.01 |
| 41 | 野符「将门的危机」 | [Normal · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.986 / 0.986 | 80.1% | 0.98 |
| 42 | 野符「义满的危机」 | [Hard · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.834 / 0.829 | 79.4% | 1.04 |
| 43 | 野符「GHQ 的危机」 | [Lunatic · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.951 / 0.946 | 85.1% | 1.13 |
| 44 | 国符「三种神器 剑」 | [Easy · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.864 / 0.841 | 77.8% | 0.99 |
| 45 | 国符「三种神器 玉」 | [Normal · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.979 / 0.990 | 72.0% | 0.95 |
| 46 | 国符「三种神器 镜」 | [Hard · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.971 / 0.972 | 83.9% | 1.03 |
| 47 | 国体「三种神器 乡」 | [Lunatic · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.984 / 0.990 | 91.6% | 1.00 |
| 48 | 终符「幻想天皇」 | [Easy · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.935 / 0.940 | 66.1% | 0.99 |
| 49 | 终符「幻想天皇」 | [Normal · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.983 / 0.982 | 72.6% | 1.03 |
| 50 | 虚史「幻想乡传说」 | [Hard · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.962 / 0.952 | 78.1% | 1.02 |
| 51 | 虚史「幻想乡传说」 | [Lunatic · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.961 / 0.950 | 73.1% | 1.02 |
| 52 | 未来「高天原」 | [Normal · P15](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=15&t=4) | 4.667 | 12.00 | 360 | 0.990 / 0.988 | 86.4% | 1.07 |
| 53 | 未来「高天原」 | [Hard · P15](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=15&t=4) | 4.667 | 12.00 | 360 | 0.993 / 0.991 | 86.0% | 1.07 |
| 54 | 未来「高天原」 | [Lunatic · P15](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=15&t=4) | 4.667 | 12.00 | 360 | 0.987 / 0.985 | 87.5% | 1.09 |

## 四面 A · 灵梦

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 55 | 梦符「二重结界」 | [Easy · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.961 / 0.964 | 74.5% | 1.13 |
| 56 | 梦符「二重结界」 | [Normal · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.961 / 0.966 | 67.8% | 1.11 |
| 57 | 梦境「二重大结界」 | [Hard · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.966 / 0.964 | 76.0% | 1.14 |
| 58 | 梦境「二重大结界」 | [Lunatic · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.968 / 0.964 | 77.0% | 1.13 |
| 59 | 灵符「梦想封印 散」 | [Easy · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.974 / 0.980 | 82.1% | 1.07 |
| 60 | 灵符「梦想封印 散」 | [Normal · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.975 / 0.982 | 80.4% | 1.05 |
| 61 | 散灵「梦想封印 寂」 | [Hard · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.976 / 0.979 | 83.9% | 1.06 |
| 62 | 散灵「梦想封印 寂」 | [Lunatic · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.977 / 0.981 | 84.0% | 1.05 |
| 63 | 梦符「封魔阵」 | [Easy · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.956 / 0.955 | 82.6% | 1.15 |
| 64 | 梦符「封魔阵」 | [Normal · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.950 / 0.957 | 81.7% | 1.07 |
| 65 | 神技「八方鬼缚阵」 | [Hard · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.926 / 0.931 | 76.0% | 1.05 |
| 66 | 神技「八方龙杀阵」 | [Lunatic · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.873 / 0.896 | 76.4% | 1.05 |
| 67 | 灵符「梦想封印 集」 | [Easy · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.986 / 0.989 | 80.7% | 1.02 |
| 68 | 灵符「梦想封印 集」 | [Normal · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.986 / 0.992 | 77.7% | 1.07 |
| 69 | 回灵「梦想封印 侘」 | [Hard · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.988 / 0.990 | 84.4% | 1.08 |
| 70 | 回灵「梦想封印 侘」 | [Lunatic · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.988 / 0.989 | 83.7% | 1.07 |
| 71 | 境界「二重弹幕结界」 | [Easy · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.979 / 0.979 | 77.7% | 1.04 |
| 72 | 境界「二重弹幕结界」 | [Normal · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.985 / 0.985 | 61.9% | 0.98 |
| 73 | 大结界「博丽弹幕结界」 | [Hard · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.989 / 0.989 | 82.8% | 1.05 |
| 74 | 大结界「博丽弹幕结界」 | [Lunatic · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.988 / 0.986 | 83.8% | 1.04 |
| 75 | 神灵「梦想封印 瞬」 | [Normal · P21](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=21&t=3) | 3.133 | 16.30 | 489 | 0.970 / 0.969 | 75.0% | 0.94 |
| 76 | 神灵「梦想封印 瞬」 | [Hard · P21](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=21&t=3) | 3.133 | 16.30 | 489 | 0.970 / 0.969 | 76.4% | 0.91 |
| 77 | 神灵「梦想封印 瞬」 | [Lunatic · P21](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=21&t=3) | 3.133 | 16.30 | 489 | 0.979 / 0.978 | 75.1% | 0.88 |

## 四面 B · 魔理沙

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 78 | 魔符「银河」 | [Easy · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.899 / 0.898 | 81.4% | 1.03 |
| 79 | 魔符「银河」 | [Normal · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.924 / 0.955 | 70.8% | 1.01 |
| 80 | 魔空「小行星带」 | [Hard · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.952 / 0.953 | 86.8% | 1.05 |
| 81 | 魔空「小行星带」 | [Lunatic · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.950 / 0.947 | 87.4% | 1.04 |
| 82 | 魔符「星尘幻想」 | [Easy · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.984 / 0.980 | 86.7% | 0.84 |
| 83 | 魔符「星尘幻想」 | [Normal · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.988 / 0.990 | 78.3% | 0.86 |
| 84 | 黑魔「事件视界」 | [Hard · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.992 / 0.990 | 90.5% | 0.86 |
| 85 | 黑魔「事件视界」 | [Lunatic · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.995 / 0.994 | 91.1% | 0.85 |
| 86 | 恋符「非定向光线」 | [Easy · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.925 / 0.917 | 76.3% | 1.08 |
| 87 | 恋符「非定向光线」 | [Normal · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.820 / 0.925 | 64.7% | 1.00 |
| 88 | 恋风「星光台风」 | [Hard · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.936 / 0.922 | 77.7% | 0.98 |
| 89 | 恋风「星光台风」 | [Lunatic · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.937 / 0.924 | 77.6% | 1.00 |
| 90 | 恋符「极限火花」 | [Easy · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.844 / 0.821 | 71.9% | 0.91 |
| 91 | 恋符「极限火花」 | [Normal · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.860 / 0.897 | 72.3% | 0.95 |
| 92 | 恋心「二重火花」 | [Hard · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.923 / 0.909 | 79.1% | 0.94 |
| 93 | 恋心「二重火花」 | [Lunatic · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.929 / 0.913 | 79.8% | 0.97 |
| 94 | 光符「地球光」 | [Easy · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.990 / 0.985 | 84.8% | 0.92 |
| 95 | 光符「地球光」 | [Normal · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.980 / 0.987 | 71.6% | 0.87 |
| 96 | 光击「击月」 | [Hard · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.991 / 0.989 | 85.8% | 0.94 |
| 97 | 光击「击月」 | [Lunatic · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.992 / 0.990 | 84.0% | 0.96 |
| 98 | 魔炮「Final Spark」 | [Normal · P27](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=27&t=4) | 4.367 | 21.00 | 630 | 0.963 / 0.962 | 83.8% | 1.02 |
| 99 | 魔炮「Final Spark」 | [Hard · P27](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=27&t=4) | 4.367 | 21.00 | 630 | 0.966 / 0.965 | 84.4% | 1.03 |
| 100 | 魔炮「Final Master Spark」 | [Lunatic · P27](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=27&t=4) | 4.367 | 21.00 | 630 | 0.963 / 0.961 | 83.9% | 1.03 |

## 五面 · 铃仙

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 101 | 波符「赤眼催眠（Mind Shaker）」 | [Easy · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.972 / 0.968 | 79.7% | 0.99 |
| 102 | 波符「赤眼催眠（Mind Shaker）」 | [Normal · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.985 / 0.987 | 74.3% | 0.96 |
| 103 | 幻波「赤眼催眠（Mind Blowing）」 | [Hard · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.990 / 0.988 | 86.1% | 0.98 |
| 104 | 幻波「赤眼催眠（Mind Blowing）」 | [Lunatic · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.983 / 0.979 | 86.2% | 0.98 |
| 105 | 狂符「幻视调律（Visionary Tuning）」 | [Easy · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.988 / 0.985 | 79.8% | 0.86 |
| 106 | 狂符「幻视调律（Visionary Tuning）」 | [Normal · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.990 / 0.991 | 74.3% | 0.86 |
| 107 | 狂视「狂视调律（Illusion Seeker）」 | [Hard · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.994 / 0.992 | 87.4% | 0.84 |
| 108 | 狂视「狂视调律（Illusion Seeker）」 | [Lunatic · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.993 / 0.992 | 86.5% | 0.85 |
| 109 | 懒符「生神停止（Idling Wave）」 | [Easy · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.955 / 0.929 | 71.9% | 1.00 |
| 110 | 懒符「生神停止（Idling Wave）」 | [Normal · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.977 / 0.976 | 71.0% | 0.99 |
| 111 | 懒惰「生神停止（Mind Stopper）」 | [Hard · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.982 / 0.976 | 82.9% | 1.03 |
| 112 | 懒惰「生神停止（Mind Stopper）」 | [Lunatic · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.982 / 0.977 | 84.0% | 1.02 |
| 113 | 散符「真实之月（Invisible Full Moon）」 | [Easy · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.997 / 0.997 | 89.8% | 0.92 |
| 114 | 散符「真实之月（Invisible Full Moon）」 | [Normal · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.996 / 0.996 | 82.4% | 0.91 |
| 115 | 散符「真实之月（Invisible Full Moon）」 | [Hard · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.997 / 0.997 | 91.7% | 0.92 |
| 116 | 散符「真实之月（Invisible Full Moon）」 | [Lunatic · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.997 / 0.997 | 91.5% | 0.93 |
| 117 | 月眼「月兔远隔催眠术（Tele-Mesmerism）」 | [Normal · P32](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=32&t=3) | 3.633 | 10.70 | 321 | 0.985 / 0.981 | 82.9% | 0.98 |
| 118 | 月眼「月兔远隔催眠术（Tele-Mesmerism）」 | [Hard · P32](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=32&t=3) | 3.633 | 10.70 | 321 | 0.992 / 0.990 | 84.3% | 0.99 |
| 119 | 月眼「月兔远隔催眠术（Tele-Mesmerism）」 | [Lunatic · P32](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=32&t=3) | 3.633 | 10.70 | 321 | 0.991 / 0.988 | 83.9% | 1.04 |

## 六面 A · 永琳

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 120 | 天丸「壶中的天地」 | [Easy · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.995 / 0.994 | 89.8% | 1.04 |
| 121 | 天丸「壶中的天地」 | [Normal · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.992 / 0.993 | 78.4% | 1.03 |
| 122 | 天丸「壶中的天地」 | [Hard · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.994 / 0.993 | 89.8% | 1.02 |
| 123 | 天丸「壶中的天地」 | [Lunatic · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.995 / 0.995 | 90.0% | 1.03 |
| 124 | 觉神「神代的记忆」 | [Easy · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.986 / 0.987 | 84.0% | 0.97 |
| 125 | 觉神「神代的记忆」 | [Normal · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.967 / 0.980 | 85.2% | 0.96 |
| 126 | 神符「天人的族谱」 | [Hard · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.982 / 0.983 | 86.2% | 1.00 |
| 127 | 神符「天人的族谱」 | [Lunatic · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.978 / 0.978 | 87.3% | 0.98 |
| 128 | 苏活「生命游戏 -Life Game-」 | [Easy · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.984 / 0.984 | 85.3% | 0.89 |
| 129 | 苏活「生命游戏 -Life Game-」 | [Normal · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.979 / 0.986 | 84.8% | 0.93 |
| 130 | 苏生「Rising Game」 | [Hard · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.982 / 0.983 | 83.9% | 0.97 |
| 131 | 苏生「Rising Game」 | [Lunatic · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.988 / 0.988 | 86.8% | 0.98 |
| 132 | 操神「思兼装置」 | [Easy · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.993 / 0.990 | 77.3% | 0.92 |
| 133 | 操神「思兼装置」 | [Normal · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.995 / 0.995 | 69.5% | 0.91 |
| 134 | 神脑「思兼脑」 | [Hard · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.990 / 0.985 | 80.4% | 1.01 |
| 135 | 神脑「思兼脑」 | [Lunatic · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.993 / 0.992 | 84.9% | 0.97 |
| 136 | 天咒「阿波罗 13」 | [Easy · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.963 / 0.948 | 77.3% | 0.98 |
| 137 | 天咒「阿波罗 13」 | [Normal · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.957 / 0.940 | 70.8% | 1.02 |
| 138 | 天咒「阿波罗 13」 | [Hard · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.939 / 0.907 | 75.1% | 1.02 |
| 139 | 天咒「阿波罗 13」 | [Lunatic · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.938 / 0.923 | 74.1% | 1.03 |
| 140 | 秘术「天文密葬法」 | [Easy · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.934 / 0.915 | 64.6% | 1.07 |
| 141 | 秘术「天文密葬法」 | [Normal · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.951 / 0.938 | 68.0% | 1.08 |
| 142 | 秘术「天文密葬法」 | [Hard · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.938 / 0.926 | 72.7% | 1.10 |
| 143 | 秘术「天文密葬法」 | [Lunatic · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.924 / 0.916 | 69.7% | 1.06 |
| 144 | 禁药「蓬莱之药」 | [Easy · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.994 / 0.995 | 83.1% | 0.97 |
| 145 | 禁药「蓬莱之药」 | [Normal · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.991 / 0.993 | 76.2% | 0.98 |
| 146 | 禁药「蓬莱之药」 | [Hard · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.993 / 0.994 | 85.4% | 0.98 |
| 147 | 禁药「蓬莱之药」 | [Lunatic · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.988 / 0.989 | 83.8% | 1.00 |

## 六面 B 道中 · 永琳

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 148 | 药符「壶中的大银河」 | [Easy · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.993 / 0.991 | 85.0% | 1.00 |
| 149 | 药符「壶中的大银河」 | [Normal · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.989 / 0.991 | 67.3% | 0.99 |
| 150 | 药符「壶中的大银河」 | [Hard · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.994 / 0.992 | 85.2% | 1.08 |
| 151 | 药符「壶中的大银河」 | [Lunatic · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.994 / 0.992 | 86.0% | 0.98 |

## 六面 B · 辉夜

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 152 | 难题「龙颈之玉 -五色的弹丸-」 | [Easy · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.964 / 0.973 | 73.5% | 1.02 |
| 153 | 难题「龙颈之玉 -五色的弹丸-」 | [Normal · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.966 / 0.983 | 69.2% | 0.95 |
| 154 | 神宝「Brilliant Dragon Bullet」 | [Hard · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.957 / 0.980 | 79.4% | 0.97 |
| 155 | 神宝「Brilliant Dragon Bullet」 | [Lunatic · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.976 / 0.987 | 79.2% | 0.97 |
| 156 | 难题「佛的御石之钵 -不碎的意志-」 | [Easy · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.975 / 0.975 | 78.9% | 0.89 |
| 157 | 难题「佛的御石之钵 -不碎的意志-」 | [Normal · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.955 / 0.957 | 73.4% | 0.91 |
| 158 | 神宝「Buddhist Diamond」 | [Hard · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.956 / 0.949 | 81.2% | 0.93 |
| 159 | 神宝「Buddhist Diamond」 | [Lunatic · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.967 / 0.962 | 82.5% | 0.92 |
| 160 | 难题「火鼠的皮衣 -不焦躁的内心-」 | [Easy · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.976 / 0.968 | 80.4% | 1.03 |
| 161 | 难题「火鼠的皮衣 -不焦躁的内心-」 | [Normal · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.972 / 0.962 | 76.6% | 1.02 |
| 162 | 神宝「Salamander Shield」 | [Hard · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.969 / 0.962 | 76.7% | 1.03 |
| 163 | 神宝「Salamander Shield」 | [Lunatic · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.975 / 0.971 | 76.0% | 1.08 |
| 164 | 难题「燕的子安贝 -永命线-」 | [Easy · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.997 / 0.996 | 80.4% | 0.83 |
| 165 | 难题「燕的子安贝 -永命线-」 | [Normal · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.994 / 0.995 | 82.7% | 0.91 |
| 166 | 神宝「Life Spring Infinity」 | [Hard · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.993 / 0.993 | 82.3% | 0.86 |
| 167 | 神宝「Life Spring Infinity」 | [Lunatic · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.994 / 0.994 | 83.0% | 0.86 |
| 168 | 难题「蓬莱的弹枝 -虹色的弹幕-」 | [Easy · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.966 / 0.955 | 78.9% | 0.97 |
| 169 | 难题「蓬莱的弹枝 -虹色的弹幕-」 | [Normal · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.967 / 0.980 | 73.6% | 0.94 |
| 170 | 神宝「蓬莱的玉枝 -梦色之乡-」 | [Hard · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.993 / 0.989 | 88.8% | 0.97 |
| 171 | 神宝「蓬莱的玉枝 -梦色之乡-」 | [Lunatic · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.994 / 0.990 | 88.7% | 0.99 |

## 永夜返 · 五个时段

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 172 | 「永夜返」· 月相 初月 | [Easy · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 97.0% | 0.84 |
| 173 | 「永夜返」· 月相 三日月 | [Normal · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 94.3% | 0.85 |
| 174 | 「永夜返」· 月相 上つ弓張 | [Hard · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 96.7% | 0.84 |
| 175 | 「永夜返」· 月相 待宵 | [Lunatic · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 96.7% | 0.85 |
| 176 | 「永夜返」· 子时 子の刻 | [Easy · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.995 / 0.994 | 95.5% | 0.94 |
| 177 | 「永夜返」· 子时 子の二つ | [Normal · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.998 / 0.997 | 94.7% | 0.93 |
| 178 | 「永夜返」· 子时 子の三つ | [Hard · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.996 / 0.996 | 95.8% | 0.96 |
| 179 | 「永夜返」· 子时 子の四つ | [Lunatic · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.995 / 0.995 | 95.3% | 0.96 |
| 180 | 「永夜返」· 丑时 丑の刻 | [Easy · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.930 / 0.913 | 81.0% | 1.12 |
| 181 | 「永夜返」· 丑时 丑の二つ | [Normal · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.899 / 0.901 | 76.9% | 1.07 |
| 182 | 「永夜返」· 丑时 丑三つ時 | [Hard · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.922 / 0.903 | 89.0% | 1.08 |
| 183 | 「永夜返」· 丑时 丑の四つ | [Lunatic · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.913 / 0.900 | 90.0% | 1.08 |
| 184 | 「永夜返」· 寅时 寅の刻 | [Easy · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.988 / 0.984 | 91.1% | 0.94 |
| 185 | 「永夜返」· 寅时 寅の二つ | [Normal · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.987 / 0.983 | 85.9% | 0.96 |
| 186 | 「永夜返」· 寅时 寅の三つ | [Hard · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.990 / 0.987 | 88.3% | 0.99 |
| 187 | 「永夜返」· 寅时 寅の四つ | [Lunatic · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.993 / 0.990 | 89.9% | 0.95 |
| 188 | 「永夜返」· 天明 朝靄 | [Easy · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.864 / 0.853 | 81.7% | 1.01 |
| 189 | 「永夜返」· 天明 夜明け | [Normal · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.821 / 0.865 | 78.8% | 1.00 |
| 190 | 「永夜返」· 天明 明けの明星 | [Hard · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.870 / 0.865 | 82.7% | 1.01 |
| 191 | 「永夜返」· 天明 世明け | [Lunatic · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.852 / 0.858 | 82.4% | 1.01 |

## Extra 道中 · 慧音

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 192 | 旧史「旧秘境史 -Old History-」 | [Extra · P51](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=51&t=4) | 4.304 | 11.50 | 345 | 0.994 / 0.990 | 93.5% | 0.88 |
| 193 | 转世「一条戾桥」 | [Extra · P52](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=52&t=3) | 3.370 | 14.90 | 447 | 0.989 / 0.984 | 92.0% | 1.00 |
| 194 | 新史「新幻想史 -Next History-」 | [Extra · P53](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=53&t=4) | 4.505 | 12.00 | 360 | 0.992 / 0.982 | 86.8% | 0.95 |

## Extra · 妹红

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 195 | 时效「月岩笠的诅咒」 | [Extra · P54](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=54&t=3) | 3.203 | 13.65 | 409 | 0.989 / 0.988 | 88.8% | 0.89 |
| 196 | 不死「火鸟 -凤翼天翔-」 | [Extra · P55](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=55&t=4) | 4.137 | 14.15 | 424 | 0.993 / 0.992 | 83.9% | 0.90 |
| 197 | 藤原「灭罪寺院伤」 | [Extra · P56](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=56&t=4) | 4.238 | 13.30 | 398 | 0.984 / 0.983 | 81.6% | 1.05 |
| 198 | 不死「徐福时空」 | [Extra · P57](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=57&t=4) | 4.605 | 16.50 | 495 | 0.995 / 0.994 | 83.8% | 0.88 |
| 199 | 灭罪「正直者之死」 | [Extra · P58](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=58&t=4) | 4.004 | 13.45 | 403 | 0.970 / 0.966 | 89.8% | 1.07 |
| 200 | 虚人「无」 | [Extra · P59](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=59&t=5) | 5.205 | 17.00 | 510 | 0.992 / 0.980 | 87.6% | 0.87 |
| 201 | 不灭「不死鸟之尾」 | [Extra · P60](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=60&t=5) | 5.939 | 14.50 | 434 | 0.985 / 0.976 | 88.5% | 0.97 |
| 202 | 蓬莱「凯风快晴 -Fujiyama Volcano-」 | [Extra · P61](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=61&t=4) | 4.705 | 17.00 | 509 | 0.980 / 0.971 | 87.2% | 0.88 |
| 203 | 「不死鸟附体」 | [Extra · P62](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=62&t=5) | 5.005 | 22.50 | 675 | 0.991 / 0.992 | 85.5% | 0.87 |
| 204 | 「蓬莱人形」 | [Extra · P63](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=63&t=5) | 5.472 | 21.00 | 629 | 0.972 / 0.961 | 85.7% | 0.99 |
| 205 | 「Imperishable Shooting」 | [Extra · P64](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=64&t=4) | 4.671 | 21.50 | 645 | 0.985 / 0.987 | 85.3% | 0.81 |

## Last Word

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 206 | 莉格露·奈特巴格 · 「不合季节的蝴蝶风暴」 | [LastWord · P65](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=65&t=3) | 3.303 | 15.04 | 451 | 0.978 / 0.978 | 85.7% | 0.92 |
| 207 | 米斯蒂娅·萝蕾拉 · 「盲目的夜雀」 | [LastWord · P66](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=66&t=3) | 3.904 | 13.60 | 408 | 0.983 / 0.984 | 86.0% | 0.93 |
| 208 | 上白泽慧音 · 「日出国之天子」 | [LastWord · P67](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=67&t=4) | 4.371 | 16.00 | 480 | 0.997 / 0.998 | 82.0% | 0.95 |
| 209 | 铃仙·优昙华院·因幡 · 「幻胧月睨（Lunatic Red Eyes）」 | [LastWord · P68](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=68&t=5) | 5.205 | 15.80 | 474 | 0.847 / 0.813 | 77.5% | 0.87 |
| 210 | 八意永琳 · 「天网蛛网捕蝶之法」 | [LastWord · P69](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=69&t=3) | 3.103 | 12.60 | 378 | 0.990 / 0.990 | 80.1% | 0.88 |
| 211 | 蓬莱山辉夜 · 「蓬莱的树海」 | [LastWord · P70](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=70&t=5) | 5.172 | 15.25 | 457 | 0.992 / 0.992 | 84.1% | 1.15 |
| 212 | 藤原妹红 · 「不死鸟重生」 | [LastWord · P71](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=71&t=4) | 4.171 | 14.60 | 438 | 0.996 / 0.993 | 78.1% | 1.03 |
| 213 | 因幡帝 · 「远古的骗术」 | [LastWord · P72](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=72&t=3) | 3.270 | 14.10 | 423 | 0.996 / 0.996 | 88.4% | 0.88 |
| 214 | 上白泽慧音 · 「无何有净化」 | [LastWord · P73](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=73&t=3) | 3.570 | 16.00 | 480 | 0.993 / 0.991 | 94.5% | 1.06 |
| 215 | 博丽灵梦 · 「梦想天生」 | [LastWord · P74](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=74&t=4) | 4.371 | 15.40 | 462 | 0.905 / 0.893 | 72.1% | 1.00 |
| 216 | 雾雨魔理沙 · 「Blazing Star」 | [LastWord · P75](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=75&t=3) | 3.670 | 17.70 | 531 | 0.978 / 0.968 | 77.2% | 0.97 |
| 217 | 十六夜咲夜 · 「Deflation World」 | [LastWord · P76](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=76&t=4) | 4.638 | 15.80 | 473 | 0.985 / 0.983 | 77.1% | 0.82 |
| 218 | 魂魄妖梦 · 「待宵反射卫星斩」 | [LastWord · P77](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=77&t=5) | 5.272 | 15.10 | 453 | 0.988 / 0.988 | 93.4% | 0.62 |
| 219 | 爱丽丝·玛格特洛依德 · 「Grand Guignol 座的怪人」 | [LastWord · P78](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=78&t=4) | 4.471 | 13.20 | 396 | 0.972 / 0.975 | 85.7% | 1.02 |
| 220 | 蕾米莉亚·斯卡蕾特 · 「Scarlet Destiny」 | [LastWord · P79](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=79&t=3) | 3.003 | 13.50 | 405 | 0.959 / 0.960 | 81.0% | 1.14 |
| 221 | 西行寺幽幽子 · 「西行寺无余涅槃」 | [LastWord · P80](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=80&t=4) | 4.004 | 14.80 | 444 | 0.986 / 0.985 | 84.8% | 0.78 |
| 222 | 八云紫 · 「深弹幕结界 -梦幻泡影-」 | [LastWord · P81](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=81&t=3) | 3.804 | 22.90 | 687 | 0.954 / 0.947 | 66.7% | 0.85 |

## 自机符卡与 Last Spell

16 段共 1,883 帧，时间范围列到最后一个采样画面。

| 编号 | 角色 | 名称与实机 | 原片秒数 | 帧数 |
| --- | --- | --- | ---: | ---: |
| P1 | 博丽灵梦 | [灵符「梦想妙珠」](https://www.bilibili.com/video/BV1bA411N7YE/?t=118) | 118.600–121.567 | 90 |
| P2 | 博丽灵梦 | [神灵「梦想封印 瞬」](https://www.bilibili.com/video/BV1bA411N7YE/?t=123) | 123.700–127.467 | 114 |
| P3 | 八云紫 | [境符「四重结界」](https://www.bilibili.com/video/BV1bA411N7YE/?t=129) | 129.467–133.967 | 136 |
| P4 | 八云紫 | [境界「永夜四重结界」](https://www.bilibili.com/video/BV1bA411N7YE/?t=136) | 136.433–140.367 | 119 |
| P5 | 雾雨魔理沙 | [恋符「极限火花」](https://www.bilibili.com/video/BV1bA411N7YE/?t=142) | 142.700–146.867 | 126 |
| P6 | 雾雨魔理沙 | [魔炮「Final Spark」](https://www.bilibili.com/video/BV1bA411N7YE/?t=149) | 149.400–154.767 | 162 |
| P7 | 爱丽丝·玛格特洛依德 | [魔符「Artful Sacrifice」](https://www.bilibili.com/video/BV1bA411N7YE/?t=157) | 157.533–161.567 | 122 |
| P8 | 爱丽丝·玛格特洛依德 | [魔操「Return Inanimateness」](https://www.bilibili.com/video/BV1bA411N7YE/?t=164) | 164.500–168.267 | 114 |
| P9 | 十六夜咲夜 | [幻符「杀人人偶」](https://www.bilibili.com/video/BV1bA411N7YE/?t=170) | 170.800–174.767 | 120 |
| P10 | 十六夜咲夜 | [幻葬「夜雾的幻影杀人鬼」](https://www.bilibili.com/video/BV1bA411N7YE/?t=178) | 178.167–181.967 | 115 |
| P11 | 蕾米莉亚·斯卡蕾特 | [红符「不夜城 Red」](https://www.bilibili.com/video/BV1bA411N7YE/?t=185) | 185.600–189.767 | 126 |
| P12 | 蕾米莉亚·斯卡蕾特 | [红魔「Scarlet Devil」](https://www.bilibili.com/video/BV1bA411N7YE/?t=192) | 192.533–197.267 | 143 |
| P13 | 魂魄妖梦 | [人符「现世斩」](https://www.bilibili.com/video/BV1bA411N7YE/?t=199) | 199.600–202.567 | 90 |
| P14 | 魂魄妖梦 | [人鬼「未来永劫斩」](https://www.bilibili.com/video/BV1bA411N7YE/?t=205) | 205.367–207.867 | 76 |
| P15 | 西行寺幽幽子 | [死符「Ghastly Dream」](https://www.bilibili.com/video/BV1bA411N7YE/?t=209) | 209.767–213.367 | 109 |
| P16 | 西行寺幽幽子 | [死蝶「华胥的永眠」](https://www.bilibili.com/video/BV1bA411N7YE/?t=216) | 216.567–220.567 | 121 |

## 复查与重建

在仓库根目录运行。Node 需支持直接导入 TypeScript。离线检查使用项目内的数值样本。网页检查需要 Python Playwright、Chrome 和正在提供本地页面的服务。

```powershell
node scripts/th08/check.mjs
npm run build
python scripts/th08/check-render.py http://127.0.0.1:4321
node scripts/check-th07.mjs
node scripts/check-th06.mjs --th07
node scripts/check-th06.mjs
```

重新测量时把对应分集的本地源片放在项目外的同一目录，以 1.mp4 至 81.mp4 命名。保留源片的时间戳与 640×480 分屏或 720×480 单画幅尺寸。自机另传合集路径。Python 测量依赖 PyAV、NumPy、OpenCV。以下命令从源片重新生成全部中间记录和数值轨迹，网页仅按需读取当前编号的二进制文件。

```powershell
$ref = 'D:\references\th08'
python scripts/th08/measure.py $ref
python -B scripts/th08/emitters.py $ref
$numbers = 1..222
node scripts/th08/track.mjs $ref @numbers
node scripts/th08/pack.mjs $ref @numbers
node scripts/th08/route.mjs $ref @numbers
node scripts/th08/archive.mjs $ref
node scripts/th08/compare.mjs $ref
python scripts/th08/activation.py "$ref\players.mp4"
node scripts/th08/check.mjs
```

单独重做某一角色时，前两个 Python 脚本接受分集号列表，后续 track、pack、route 接受原始符卡编号列表。archive 合并全部编号，需要同一目录里保留其他编号的中间结果。compare 从源观测点和打包后的实际轨迹重新配对。未在网站中嵌入源视频、原始帧或游戏贴图。
