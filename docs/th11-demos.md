# 《地灵殿》弹幕演示对照表

演示时长为 30 秒，收取从第 27.5 秒开始。通关与观察共用一个连续时间函数。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高。表中覆盖按每帧候选亮点计算。若距模拟中心或光线不超过 6 个场地像素，记一次覆盖。错时对照取前后各 21 帧时的较高值。该指标可重复命中同一个模拟点，受实机自机弹、光效、同色重叠和密度影响，并非逐颗配对率。轨迹拟合和覆盖测试使用相同的观测片段，不能解释为对另一局的预测精度。

## 复核

- `node scripts/th11/check.mjs` 用发布文件检查路线、弹体编号、运动、出入场和透明度。测试包含延伸段。可在目录参数后指定编号，未提供原始观测时目录参数填 `-`。
- `python scripts/th11/check-render.py --site https://gensokyo.robertji.com` 检查各档弹道文件摘要、实机链接、两种模式、敌机、步进及延伸标识。需要 Chrome 和 Playwright。
- 本地复核目录按编号保留 `fieldN.npy`、`tsN.npy` 和 `N.json`。分别为 192 × 224 的场地 BGR 数组、解码时间戳（秒）和选段参数（video、part、times、fit）。不向网站上传录像。选段表给出首帧时间和帧数，遇到视频重新编码须重新核验。使用 Python 的 NumPy、SciPy、OpenCV，先运行 `calibrate.py`，再用 Node 24 运行 `build.mjs`、`check.mjs`，最后以 `measure.py` 计算覆盖。命令参数均为目录和编号列表。浏览器复看用 `check-render.py --frames 目录 --sample .2,.4,.6,.8 编号`。

## 一面 · 琪斯美、黑谷山女

[同屏全避录像](https://www.bilibili.com/video/BV1HYp16oErZ/) 第 1 段上为 H，下为 L。第 2 至 41 段按左上、右上、左下、右下依次放 E、N、H、L。时间戳从同一段的开头计算。[一面攻略](https://wikiwiki.jp/thk/%E5%9C%B0/1) 可交叉检查蛛丝路数、颜色及难度差别。

- 1、2 用圆形模板找出停在上方的弹心，再用加速下落段纠正发射时刻。粉色光束以每轮桶的位置为准。覆盖只统计圆弹候选点，包含部分光效。桶在两次发射间的移动为拟合。
- 3 至 6 对照四轮换网，测量蛛丝铺开时的偏角以及回卷后自由飞行的速度。以一对一分配把两端接成连续曲线。重叠区域可能少弹或分配到相邻的丝，收拢过程和网边有近似。
- 7 至 10 对照红、紫、红三轮。根据极坐标下的明暗变化校准螺距和旋向。第二次减速后再放出的快针使用固定的模拟扰动，侧涡和中央重叠区域无法逐颗确认。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Hard | [BV1HYp16oErZ · P1](https://www.bilibili.com/video/BV1HYp16oErZ/?p=1&t=4) | 4.267 | 600 | 58.0% | 35.9% |
| 2 | Lunatic | [BV1HYp16oErZ · P1](https://www.bilibili.com/video/BV1HYp16oErZ/?p=1&t=4) | 4.267 | 600 | 57.4% | 34.7% |
| 3 | Easy | [BV1HYp16oErZ · P2](https://www.bilibili.com/video/BV1HYp16oErZ/?p=2&t=5) | 5.000 | 480 | 58.7% | 21.6% |
| 4 | Normal | [BV1HYp16oErZ · P2](https://www.bilibili.com/video/BV1HYp16oErZ/?p=2&t=5) | 5.000 | 480 | 58.3% | 25.4% |
| 5 | Hard | [BV1HYp16oErZ · P2](https://www.bilibili.com/video/BV1HYp16oErZ/?p=2&t=5) | 5.000 | 480 | 62.4% | 31.2% |
| 6 | Lunatic | [BV1HYp16oErZ · P2](https://www.bilibili.com/video/BV1HYp16oErZ/?p=2&t=5) | 5.000 | 480 | 53.6% | 30.6% |
| 7 | Easy | [BV1HYp16oErZ · P3](https://www.bilibili.com/video/BV1HYp16oErZ/?p=3&t=5) | 5.000 | 570 | 46.2% | 19.6% |
| 8 | Normal | [BV1HYp16oErZ · P3](https://www.bilibili.com/video/BV1HYp16oErZ/?p=3&t=5) | 5.000 | 570 | 50.1% | 30.4% |
| 9 | Hard | [BV1HYp16oErZ · P3](https://www.bilibili.com/video/BV1HYp16oErZ/?p=3&t=5) | 5.000 | 570 | 52.4% | 39.4% |
| 10 | Lunatic | [BV1HYp16oErZ · P3](https://www.bilibili.com/video/BV1HYp16oErZ/?p=3&t=5) | 5.000 | 570 | 50.1% | 40.8% |

## 二面 · 水桥帕露西

[二面攻略](https://wikiwiki.jp/thk/%E5%9C%B0/2) 和第 4 至 7 段四分屏。核对 3 次绿光换边、12 组花枝、分身交换和针列回弹。分身采用未触发额外反击的参考路线。

- 11 至 14 以静止圆弹的中心和发光先后重建路径，交叠部分根据持续可见的白色区域补点。纸鹤不会改变已拟合的路径。延伸段复用前三轮观测。
- 15 至 18 测大玉速度、方向和五瓣花布局。瓣心长期重叠时会缺花，变红、消散和环状弹时机是估计。静止弹的错时覆盖本身偏高。
- 19 至 22 按小粒弹的位置测角相，分别估计双侧轮换间隔、弹数及速度。大玉以六向发射，角度为近似。亮点检测会混入大玉边缘及分身特效，低难度尤为明显。
- 23 至 26 由蓝白光点的局部运动估计来向，逐步延长拟合区间到场地边缘。红针按瞄准方向抽样并插值。亮点覆盖只计算蓝白光点候选。速度和数量受高密度重叠影响。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 11 | Easy | [BV1HYp16oErZ · P4](https://www.bilibili.com/video/BV1HYp16oErZ/?p=4&t=4) | 4.167 | 720 | 96.7% | 84.0% |
| 12 | Normal | [BV1HYp16oErZ · P4](https://www.bilibili.com/video/BV1HYp16oErZ/?p=4&t=4) | 4.167 | 720 | 96.5% | 83.6% |
| 13 | Hard | [BV1HYp16oErZ · P4](https://www.bilibili.com/video/BV1HYp16oErZ/?p=4&t=4) | 4.167 | 720 | 96.1% | 83.4% |
| 14 | Lunatic | [BV1HYp16oErZ · P4](https://www.bilibili.com/video/BV1HYp16oErZ/?p=4&t=4) | 4.167 | 720 | 96.8% | 83.4% |
| 15 | Easy | [BV1HYp16oErZ · P5](https://www.bilibili.com/video/BV1HYp16oErZ/?p=5&t=5) | 5.333 | 540 | 66.9% | 64.3% |
| 16 | Normal | [BV1HYp16oErZ · P5](https://www.bilibili.com/video/BV1HYp16oErZ/?p=5&t=5) | 5.333 | 540 | 58.0% | 56.8% |
| 17 | Hard | [BV1HYp16oErZ · P5](https://www.bilibili.com/video/BV1HYp16oErZ/?p=5&t=5) | 5.333 | 540 | 65.3% | 62.7% |
| 18 | Lunatic | [BV1HYp16oErZ · P5](https://www.bilibili.com/video/BV1HYp16oErZ/?p=5&t=5) | 5.333 | 540 | 68.9% | 66.2% |
| 19 | Easy | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 24.2% | 2.1% |
| 20 | Normal | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 36.2% | 17.7% |
| 21 | Hard | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 64.3% | 32.4% |
| 22 | Lunatic | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 71.2% | 24.7% |
| 23 | Easy | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 93.0% | 11.4% |
| 24 | Normal | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 91.1% | 10.9% |
| 25 | Hard | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 88.0% | 26.1% |
| 26 | Lunatic | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 76.8% | 23.3% |
