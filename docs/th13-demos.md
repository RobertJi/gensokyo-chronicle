# 《神灵庙》弹幕演示对照表

演示时长为 30 秒，普通演示从第 27.5 秒开始收取，118 号在此时结束耐久节选。通关与观察共用一个连续时间函数。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高。表中覆盖按每帧候选亮点计算。若距模拟中心或光线不超过 6 个场地像素，记一次覆盖。错时对照取前后各 21 帧时的较高值。该指标可重复命中同一个模拟点，受实机自机弹、光效、同色重叠和密度影响，并非逐颗配对率。轨迹拟合和覆盖测试使用相同的观测片段，不能解释为对另一局的预测精度。

共 127 档，含 106 档本篇、13 档 Extra 和 8 档 OverDrive。对照窗口合计 53,017 帧。按每档等权计算，候选点平均覆盖为 82.7%，错时对照为 13.6%。19、20、27、28 的多次反射和 41 的交叠区偏差较大。各档逐一列出实机链接与误差来源。

## 复核

- `node scripts/th13/check.mjs` 用发布文件检查路线、弹体编号、运动、出入场和透明度。测试包含延伸段。可在目录参数后指定编号，未提供原始观测时目录参数填 `-`。
- `python scripts/th13/check-render.py --site https://gensokyo.robertji.com` 检查各档弹道文件摘要、实机链接、两种模式、敌机、步进及延伸标识。需要 Chrome 和 Playwright。
- 本地复核目录按编号保留 `fieldN.npy`、`tsN.npy` 和 `N.json`。分别为 192 × 224 的场地 BGR 数组、解码时间戳（秒）和选段参数（video、part、times、fit）。不向网站上传录像。选段表给出首帧时间和帧数，遇到视频重新编码须重新核验。使用 Python 的 NumPy、SciPy、OpenCV，先运行 `calibrate.py`，再用 Node 24 运行 `build.mjs`、`check.mjs`，最后以 `measure.py` 计算覆盖。命令参数均为目录和编号列表。浏览器复看用 `check-render.py --frames 目录 --sample .2,.4,.6,.8 编号`。

## 1 面 · 西行寺幽幽子

参照[一面攻略](https://wikiwiki.jp/thk/%E7%A5%9E/1)和各档实机。蓝环、红环和紫环分别用弹心定位，错时对照相隔 21 个解码帧。触边弹和樱吹雪还会检出光效、装饰和自机火力，尤其在宣言期间。

- 死蝶之舞的蓝环一轮四圈，交替旋转。对照两次出弹和第一次完整转向。红弹三股的方向根据转向后的直线反推，纸鹤在转向前后尽量靠近参考自机位置。后续落点和路线由图解设定。
- 灵异地点的红弹按成对的半径和方位变化拟合。五个紫环依次展开，从内圈分出的短列先重合后拉长。二次检查修正长列末端消失、转向速度突变和紫环的轮廓。Lunatic 的参照止于第一轮尾段。
- 常夜樱按每圈穿过同一半径的时间拟合发射频率。每束的层数、角度和加速度分开计算。回弹在边缘减速换型，随后逐渐加速。二次检查剔除重合的回弹拟合。无法区分飞出场外和被遮挡的弹体，末段没有足够观测时采用估计。实机随时间加密，后段延伸的间隔设有下限。
- 西行樱吹雪每圈十二路，出弹间隔约为 Hard 10 帧和 Lunatic 7 帧（以 30 Hz 计）。对照转弯后穿过下半场的时刻，修正弧线末端速度和米弹大小。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=146) | 146.900 | 350 | 94.0% | 14.7% |
| 2 | Normal | [BV17x411z7on · P1](https://www.bilibili.com/video/BV17x411z7on/?p=1&t=270) | 270.757 | 352 | 90.2% | 33.0% |
| 3 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=114) | 114.300 | 351 | 88.0% | 33.6% |
| 4 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=2) | 2.100 | 258 | 83.9% | 45.0% |
| 5 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=221) | 221.367 | 260 | 78.7% | 3.1% |
| 6 | Normal | [BV17x411z7on · P1](https://www.bilibili.com/video/BV17x411z7on/?p=1&t=303) | 303.657 | 260 | 75.2% | 5.7% |
| 7 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=148) | 148.433 | 260 | 78.6% | 8.5% |
| 8 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=14) | 14.433 | 241 | 85.4% | 11.6% |
| 9 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=263) | 263.333 | 684 | 81.5% | 3.4% |
| 10 | Normal | [BV17x411z7on · P1](https://www.bilibili.com/video/BV17x411z7on/?p=1&t=319) | 319.257 | 628 | 83.9% | 6.1% |
| 11 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=164) | 164.000 | 514 | 83.3% | 8.9% |
| 12 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=26) | 26.300 | 451 | 83.5% | 15.5% |
| 13 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=187) | 187.266 | 626 | 64.2% | 17.9% |
| 14 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=44) | 44.967 | 423 | 72.8% | 15.5% |

## OverDrive · 幽幽子

[练习模式攻略](https://wikiwiki.jp/thk/%E7%A5%9E/OD)。樱吹雪地狱两路同时起转。一侧每 4 帧发一圈，另一侧每 11 帧发一圈，起始方位根据可见弹心拟合。后段沿用观测到的角度序列。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 120 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=5) | 5.179 | 478 | 77.0% | 18.4% |

## 2 面 · 幽谷响子

参考[二面攻略](https://wikiwiki.jp/thk/%E7%A5%9E/2)的路数、反射和引导说明。按实机出场次序分别测量四组。

- 15–18 先追踪鳞弹射线，再测折返位置和速度。二次调大长弹，按 Normal 的实际解码时间调整后一扇。
- 19–22 上下边和左右边以不同速度收拢。以出框后的观测补偿碰撞时差，转向处做短时平滑。
- 23–26 按停留位置计算离屏路径。上方和左右两侧回场不是同一时刻。复看后加大中玉和小玉，调整浅紫色边缘。
- 27–30 从录像估测移动圆的方向和收缩曲线，持续计算跨轮反射。复看调了反射半径、放开时刻与 Normal 第二圈的发射角。再对 Easy 和 Normal 的前两圈分别搜索入射角、接触圆周的距离偏移，微调后沿用同一套反射计算。图中蓝圈沿参考局的引导方向，本站纸鹤独立规划。反复碰撞、遮挡和随机方向会带来累计偏差，尤其是破圈后的散弹。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 15 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=452) | 452.667 | 278 | 96.9% | 0.5% |
| 16 | Normal | [BV1us411P7sY · P52](https://www.bilibili.com/video/BV1us411P7sY/?p=52&t=22) | 22.523 | 256 | 90.3% | 1.2% |
| 17 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=313) | 313.966 | 283 | 93.0% | 1.2% |
| 18 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=63) | 63.533 | 226 | 96.3% | 44.9% |
| 19 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=573) | 573.300 | 417 | 59.8% | 5.9% |
| 20 | Normal | [BV1us411P7sY · P52](https://www.bilibili.com/video/BV1us411P7sY/?p=52&t=52) | 52.963 | 371 | 57.0% | 7.5% |
| 21 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=387) | 387.733 | 422 | 72.6% | 17.8% |
| 22 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=75) | 75.400 | 413 | 85.9% | 21.5% |
| 23 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=658) | 658.133 | 456 | 64.9% | 1.1% |
| 24 | Normal | [BV1us411P7sY · P52](https://www.bilibili.com/video/BV1us411P7sY/?p=52&t=89) | 89.243 | 362 | 66.8% | 1.8% |
| 25 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=431) | 431.633 | 445 | 69.9% | 2.7% |
| 26 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=94) | 94.167 | 313 | 91.4% | 2.9% |
| 27 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=704) | 704.433 | 380 | 61.2% | 2.1% |
| 28 | Normal | [BV1us411P7sY · P52](https://www.bilibili.com/video/BV1us411P7sY/?p=52&t=107) | 107.763 | 314 | 57.8% | 6.6% |
| 29 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=453) | 453.433 | 374 | 63.9% | 16.2% |
| 30 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=108) | 108.267 | 365 | 61.9% | 27.8% |

## OverDrive · 响子

录像中三圈鳞弹从上下左右返回，区别于本篇。初版底排大玉到场偏晚，复看后把下反射面从 384 调到 368（半尺寸网格），并重新求解路线。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 121 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=33) | 33.546 | 436 | 86.8% | 2.7% |

## 3 面 · 多多良小伞与宫古芳香

[三面攻略](https://wikiwiki.jp/thk/%E7%A5%9E/3)用于核对出招顺序。小伞按双臂和三臂生成，分开量了三档速度。芳香的四向弹用轨迹交点反推发射位置，遮挡处沿同一运动模型推算。爪痕按弧长排布，转向后分出快慢层。神灵的聚集与吸收只画示意光效，未模拟回复判定。

最后一组沿同一条曲线画出光束头尾和计算避让。第二轮分束数增加，Hard 与 Lunatic 从 32 增至 34。复看修正了两档各自偏转约 6° 的红弹副层。仅看首轮第 50 至 74 个采样帧（从 0 计），两档红色候选点覆盖约 97% 和 98%。表中统计的是整段，包含粉色光束亮点，也会混入自机光效和背景。后两轮的发射角与中心移动按前两轮推演。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 31 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=576) | 576.966 | 262 | 90.9% | 15.4% |
| 32 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=134) | 134.967 | 292 | 95.6% | 21.6% |
| 33 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1026) | 1026.800 | 512 | 97.5% | 6.9% |
| 34 | Normal | [BV1us411P7sY · P53](https://www.bilibili.com/video/BV1us411P7sY/?p=53&t=20) | 20.923 | 415 | 94.5% | 9.7% |
| 35 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=660) | 660.966 | 558 | 87.3% | 18.3% |
| 36 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=150) | 150.700 | 467 | 89.7% | 18.3% |
| 37 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1102) | 1102.333 | 296 | 84.2% | 10.6% |
| 38 | Normal | [BV1us411P7sY · P53](https://www.bilibili.com/video/BV1us411P7sY/?p=53&t=59) | 59.363 | 249 | 86.8% | 11.2% |
| 39 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=708) | 708.600 | 302 | 92.6% | 27.7% |
| 40 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=173) | 173.333 | 304 | 95.2% | 44.4% |
| 41 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1200) | 1200.667 | 383 | 56.5% | 17.1% |
| 42 | Normal | [BV1us411P7sY · P53](https://www.bilibili.com/video/BV1us411P7sY/?p=53&t=99) | 99.723 | 327 | 66.9% | 19.9% |
| 43 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=754) | 754.966 | 389 | 73.9% | 28.5% |
| 44 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=191) | 191.333 | 347 | 76.8% | 31.0% |

## OverDrive · 芳香

另量了苦无交错的位置。慢速副列隔点出现，释放之后保留到离场。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 122 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=63) | 63.579 | 304 | 95.7% | 47.9% |

## 4 面 · 霍青娥与宫古芳香

参照[四面攻略](https://wikiwiki.jp/thk/%E7%A5%9E/4)核对出招次序和追踪机制。道中结晶列用各半径上的角度分布拟合曲率，按 19、25、35 列调整持续时间。黑珠沿示意路线追踪，纸鹤实际路线会因避让略有偏差。表中这组按水色亮点与黑珠统计，深色背景和自机光效对黑珠识别有影响。

「入魔」用十一边形顶点反推青娥的位置，另将两列苦无沿弹道反投影到芳香的位置。两人分别移动。Lunatic 换用较长的通关片段。降灵与通灵按五路飞刀的交点和两段光弧分开测量，第二段释放时芳香可能已经位移。复核时蓝色刀尖要求在连续九帧的窗口里有同向运动支持，以排除静止的背景蓝斑。以两人仍在共同出招的阶段作延伸，没有模拟击倒芳香及复活分支。

「道符」两组光弧反向弯曲。黑珠扩张、减速后再出发，中央珠数每两轮增加一颗。用前四轮的出射方位延伸，方向取自选段，遮挡处取附近方向推算。光弧的中心线同时用于绘制、位置比较与纸鹤路线检查。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 45 | Normal | [BV1us411P7sY · P54](https://www.bilibili.com/video/BV1us411P7sY/?p=54&t=21) | 21.203 | 381 | 75.4% | 18.7% |
| 46 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=878) | 878.500 | 562 | 80.7% | 25.6% |
| 47 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=231) | 231.600 | 637 | 78.2% | 22.0% |
| 48 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1465) | 1465.767 | 361 | 96.7% | 6.0% |
| 49 | Normal | [BV1us411P7sY · P54](https://www.bilibili.com/video/BV1us411P7sY/?p=54&t=57) | 57.083 | 302 | 97.7% | 10.9% |
| 50 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=971) | 971.200 | 487 | 97.8% | 8.7% |
| 51 | Lunatic | [BV1R7411o78H · P1](https://www.bilibili.com/video/BV1R7411o78H/?p=1&t=998) | 998.233 | 468 | 97.5% | 8.5% |
| 52 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1565) | 1565.933 | 475 | 94.5% | 1.8% |
| 53 | Normal | [BV1us411P7sY · P54](https://www.bilibili.com/video/BV1us411P7sY/?p=54&t=108) | 108.563 | 330 | 94.2% | 2.8% |
| 54 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1038) | 1038.966 | 183 | 92.7% | 2.8% |
| 55 | Lunatic | [BV1R7411o78H · P1](https://www.bilibili.com/video/BV1R7411o78H/?p=1&t=1068) | 1068.567 | 178 | 95.2% | 4.1% |
| 56 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1665) | 1665.967 | 425 | 82.8% | 3.0% |
| 57 | Normal | [BV1us411P7sY · P54](https://www.bilibili.com/video/BV1us411P7sY/?p=54&t=161) | 161.643 | 351 | 87.3% | 3.1% |
| 58 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1092) | 1092.766 | 423 | 85.5% | 5.3% |
| 59 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=287) | 287.267 | 425 | 85.4% | 5.9% |

## OverDrive · 青娥

出招间隔缩至约 70 个 30 Hz 刻度，黑珠在第一次追击后减速并再次转向。资料片段中的自机斩击和芳香倒下会遮住后续出射位置，保留前两组发射参数，第二次转向的可见时段有限。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 123 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=265) | 265.113 | 173 | 83.5% | 6.5% |

## 5 面道中 · 苏我屠自古

[五面攻略](https://wikiwiki.jp/thk/%E7%A5%9E/5)的路数作为初值。沿最早到达的波头逐段测得黄箭首段约 47.5，横折后每段约 38.75。Lunatic 的红箭首段约 28.5，后几段转向依次约 +45°、−60°、+45°、−60°。转角用短时间的速度过渡。另从十六路圆弹反推屠自古移动的起止点。二次修正了发射时差、白心黄玉大小和箭弹尾光。后续用同一算法延伸，重复使用前四轮的参数。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 60 | Normal | [BV1us411P7sY · P55](https://www.bilibili.com/video/BV1us411P7sY/?p=55&t=24) | 24.963 | 365 | 93.8% | 18.6% |
| 61 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1220) | 1220.833 | 424 | 92.2% | 23.8% |
| 62 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=310) | 310.400 | 418 | 95.2% | 34.2% |

## OverDrive · 屠自古

每组二十次黄箭发射，相邻发射方位相差约一度，下一组偏转方向相反。红箭与黄玉分别量测。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 124 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=239) | 239.813 | 415 | 92.3% | 30.8% |

## 5 面 · 物部布都

按[五面攻略](https://wikiwiki.jp/thk/%E7%A5%9E/5)分解发射与转向顺序，再逐档量测。磐舟用船头跟踪得到的起点拟合米弹前 60 刻的加速度及之后的直线运动，一刻为 1/30 秒。金箭按移动的发射点展开，出界折返时允许布都离场。投皿测量每串起点、方向和由慢到快的速度分布，碎片有减速和重新加速两段。二次复看后合并交叉时重复识别的碎片，并用后半段补拟下落方向。投皿 Lunatic 截至前两次相反方向的投掷，边缘碎片和重叠区误差较大。炎符根据点燃先后分组，从每颗火焰的白芯拟合离开原位的方向。

大物忌正餐的中心约在 (96,152)，稳定段每刻约转 +1.2°、+1.2°、−1.8°、−2.1°。按各颗经过中心附近的时刻分别计算切线。修正展开段的瓣序、白芯叠色及外层加速。对照时合并红白亮带上的采样点与蓝札中心。Lunatic 后段按这次收取的时序让外列换成蓝札，进入内圈的方位按观测到的角差外推。血量变化可改变实际换弹时机。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 63 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=1937) | 1937.400 | 360 | 81.6% | 6.3% |
| 64 | Normal | [BV1us411P7sY · P56](https://www.bilibili.com/video/BV1us411P7sY/?p=56&t=24) | 24.763 | 301 | 85.7% | 10.8% |
| 65 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1318) | 1318.200 | 362 | 80.6% | 17.0% |
| 66 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=330) | 330.433 | 360 | 82.0% | 18.0% |
| 67 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2037) | 2037.467 | 384 | 79.5% | 11.2% |
| 68 | Normal | [BV1us411P7sY · P56](https://www.bilibili.com/video/BV1us411P7sY/?p=56&t=61) | 61.603 | 342 | 79.2% | 10.7% |
| 69 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1359) | 1359.733 | 411 | 78.5% | 14.2% |
| 70 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=348) | 348.900 | 274 | 71.7% | 14.8% |
| 71 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2137) | 2137.600 | 360 | 86.1% | 22.4% |
| 72 | Normal | [BV1us411P7sY · P56](https://www.bilibili.com/video/BV1us411P7sY/?p=56&t=96) | 96.163 | 300 | 84.9% | 20.3% |
| 73 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1395) | 1395.000 | 362 | 85.5% | 27.1% |
| 74 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=364) | 364.133 | 316 | 85.2% | 29.8% |
| 75 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2190) | 2190.000 | 750 | 88.7% | 18.2% |
| 76 | Normal | [BV1us411P7sY · P56](https://www.bilibili.com/video/BV1us411P7sY/?p=56&t=118) | 118.523 | 628 | 78.2% | 18.4% |
| 77 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1418) | 1418.333 | 740 | 77.5% | 18.7% |
| 78 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=379) | 379.600 | 798 | 85.1% | 19.4% |

## OverDrive · 布都

[太陽神の贄](https://wikiwiki.jp/thk/%E7%A5%9E/OD)的对称阶数改为五，开场黄弹崩解后，另用慢行、加速及匀速三段拟合可追踪的碎片。亮点密集时相邻黄弹难以区分，金色火花只表示崩解位置。后段和 Lunatic 一样复核红色弹列退场的顺序。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 125 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=96) | 96.613 | 818 | 77.2% | 29.8% |

## 6 面 · 丰聪耳神子

对照[六面攻略](https://wikiwiki.jp/thk/神/6)及下表各档实机。十二阶按白玉落点与光柱向上经过各层的时刻拟合，鳞弹以同层速度分组。日出组按每层 24、28、26、28 路测半径和转折，重叠处采用两条曲线拟合同一片亮斑。豪族乱舞从箭弹直线反推屠自古、布都各自的发射点，场外齐射不补进场内。两位援军的位移与瞄准来自选段，不追踪图解纸鹤。天球仪拟合两次方向相反的转动，Lunatic 另有 32 路蓝弹。光符按同色光玉分组拟合角度和加速。Hard 录像有重复帧，保留原始时间戳，模拟不随之卡顿。

十七条激光按扇面角度、持续时间和弧光抵达三个高度的时差复核，札弹从无遮挡的片段反推。重叠光柱内部和屏幕外生成的札弹可能缺失。终符选段包含两次全场停顿。光玉在落下后转白，瞄准实机位置再加速。轨迹不足时取下半场中央附近的目标。表中指标只统计前段。后段以原片约 3033.33、270.20、1851.67、592.33 秒附近的额外观测为依据，提前到演示约第 20 秒，衔接处会省略原片的中间波次。短时间内重叠的光玉可能合并。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 79 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2399) | 2399.800 | 273 | 90.1% | 11.1% |
| 80 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=19) | 19.723 | 229 | 90.0% | 18.8% |
| 81 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1574) | 1574.533 | 274 | 87.1% | 20.2% |
| 82 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=413) | 413.500 | 273 | 88.0% | 24.6% |
| 83 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2514) | 2514.533 | 420 | 72.5% | 0.0% |
| 84 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=54) | 54.363 | 350 | 66.7% | 8.1% |
| 85 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1608) | 1608.066 | 422 | 81.2% | 12.6% |
| 86 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=429) | 429.000 | 422 | 87.3% | 15.7% |
| 87 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2636) | 2636.667 | 451 | 91.7% | 2.1% |
| 88 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=95) | 95.603 | 380 | 96.0% | 2.2% |
| 89 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1668) | 1668.033 | 375 | 86.3% | 1.4% |
| 90 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=456) | 456.400 | 345 | 92.0% | 4.4% |
| 91 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2758) | 2758.867 | 304 | 80.9% | 1.8% |
| 92 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=138) | 138.643 | 252 | 81.5% | 1.2% |
| 93 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1719) | 1719.833 | 304 | 67.1% | 2.5% |
| 94 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=477) | 477.233 | 302 | 74.2% | 2.2% |
| 95 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2821) | 2821.767 | 393 | 96.5% | 1.6% |
| 96 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=171) | 171.163 | 364 | 95.1% | 0.0% |
| 97 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1745) | 1745.800 | 445 | 71.0% | 8.1% |
| 98 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=491) | 491.767 | 440 | 95.6% | 0.0% |
| 99 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2885) | 2885.600 | 556 | 84.6% | 20.8% |
| 100 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=198) | 198.163 | 471 | 64.2% | 23.9% |
| 101 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1774) | 1774.500 | 626 | 74.1% | 31.4% |
| 102 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=512) | 512.867 | 626 | 67.4% | 34.3% |
| 103 | Easy | [BV1cs411E7HX · P3](https://www.bilibili.com/video/BV1cs411E7HX/?p=3&t=2959) | 2959.167 | 593 | 94.3% | 10.2% |
| 104 | Normal | [BV1us411P7sY · P57](https://www.bilibili.com/video/BV1us411P7sY/?p=57&t=232) | 232.163 | 486 | 83.2% | 7.7% |
| 105 | Hard | [BV1ds411s7YH · P2](https://www.bilibili.com/video/BV1ds411s7YH/?p=2&t=1811) | 1811.900 | 614 | 84.3% | 7.8% |
| 106 | Lunatic | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=557) | 557.700 | 586 | 79.5% | 9.8% |

## OverDrive · 丰聪耳神子

按[加强版攻略](https://wikiwiki.jp/thk/神/OD)和两轮实机观测分别拟合内外多组光玉。快慢两组同时反向转动，下一轮两组均换向。只在足够多帧中辨认出轨迹的光玉参与拟合，预告期及交叠处仍有角度误差。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 126 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=137) | 137.479 | 304 | 81.9% | 1.1% |

## Extra 道中 · 封兽鵺

参照[Extra 攻略](https://wikiwiki.jp/thk/%E7%A5%9E/EX)及下表实机。鬼火由同一时刻发出的十二团火共同拟合一条弯曲路径，再按各自的角度转动。空鱼用十三路箭头的直线交点确定发射时刻和位置，出底边后从场外回到上边缘，逐次加速。两张卡每二十组有一次短暂停顿，分别测量前四轮。妖怪玉用二十四个方向及后续的成对补弹估算撞壁、停留、瞄准及反射。覆盖统计会漏记停在边界上的模拟中心。多次折返后位置误差增大，瞄准方向依选段而定。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 107 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=609) | 609.400 | 438 | 96.7% | 17.1% |
| 108 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=630) | 630.833 | 456 | 92.6% | 18.7% |
| 109 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=653) | 653.533 | 427 | 68.2% | 3.3% |

## Extra · 二岩猯藏的七番胜负

按[Extra 攻略](https://wikiwiki.jp/thk/%E7%A5%9E/EX)及实机区分四种变化弹。人形、犬、鸟、蛙用几何轮廓示意。第一张按人形逐次拟合黄弹方向，第二张将落点与横向加速度分开测量，第三张是两组同相位的十六向环，出界后是否返回按可见轨迹估计。第四张每组转过 20 度，七组放完后反向。第五张犬从两边来，鸟从上方来，中央四个固定落点沿用第四张的三档速度。红色法阵及自机火力干扰鸟群检测，稠密处会漏掉相邻的鸟。第六张测量人形横列每次齐射所指的交点。第七张先鸟后犬，分左右两侧拟合每条加速轨迹。重复段沿用观测到的方位与间隔，不能推断实机下一轮的随机变化。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 110 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=672) | 672.533 | 528 | 72.9% | 9.7% |
| 111 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=695) | 695.767 | 499 | 88.7% | 2.6% |
| 112 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=716) | 716.533 | 505 | 86.3% | 4.0% |
| 113 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=738) | 738.733 | 442 | 74.0% | 18.2% |
| 114 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=758) | 758.600 | 556 | 62.3% | 6.7% |
| 115 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=782) | 782.000 | 800 | 83.6% | 8.7% |
| 116 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=816) | 816.833 | 679 | 93.8% | 18.9% |

## OverDrive · 二岩猯藏

[练习模式攻略](https://wikiwiki.jp/thk/%E7%A5%9E/OD)。同一段录像先展示了 Extra，再展示 OverDrive。取后者测量鸟与犬同时从相对的两边入场和换边，分别拟合前后轮横移与偏角。密集交叉和短暂出界处可能漏弹。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 127 | OverDrive | [BV1tS411w7NY · P1](https://www.bilibili.com/video/BV1tS411w7NY/?p=1&t=208) | 208.013 | 481 | 95.0% | 3.8% |

## Extra · 二岩猯藏的最后三张

- 117 以成对的蛙为锚点，求猯藏斜向折返的路径。逐次测量两侧蓝弹转成札弹后的去向，以及留在原地的蛙发射十字黄札的延迟。与自机火力重合、提前离场的札弹按相邻波次估计。精灵沿用猯藏的站内形象。
- 118 是耐久节选。实机的三段分别从 896.067、918.733、940.067 秒附近取样，共 240 + 240 + 210 帧，对应演示第 0、8、16 秒。暂停可看该段的原片时间，链接会跟着跳转。演示保留分身位置和各段开局，段尾淡出。末段人墙向内收紧的过程提前，最后数秒为延伸示意。表格只列第一段的起点。
- 119 先逐轮拟合发射圆心，再用亮带内外沿的角度变化分离两列反向的二十八路光玉。青蛙的两批黄弹另测汇聚点。密集光环中的白色亮点相互连成一片，覆盖统计使用亮带中线、可见蛙轮廓与黄弹，不能逐颗辨认亮带中的光玉。第五轮起提前进入加密阶段。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 117 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=846) | 846.300 | 818 | 76.7% | 32.2% |
| 118 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=896) | 896.067 | 690 | 68.8% | 5.3% |
| 119 | Extra | [BV1dM4y1u7HG · P1](https://www.bilibili.com/video/BV1dM4y1u7HG/?p=1&t=971) | 971.933 | 515 | 67.6% | 8.6% |
