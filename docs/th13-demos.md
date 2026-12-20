# 《神灵庙》弹幕演示对照表

演示时长为 30 秒，收取从第 27.5 秒开始。通关与观察共用一个连续时间函数。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高。表中覆盖按每帧候选亮点计算。若距模拟中心或光线不超过 6 个场地像素，记一次覆盖。错时对照取前后各 21 帧时的较高值。该指标可重复命中同一个模拟点，受实机自机弹、光效、同色重叠和密度影响，并非逐颗配对率。轨迹拟合和覆盖测试使用相同的观测片段，不能解释为对另一局的预测精度。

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
