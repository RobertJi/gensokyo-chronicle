# 《地灵殿》弹幕演示对照表

演示时长为 30 秒，收取从第 27.5 秒开始。弹道按连续时间计算。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高。表中覆盖按每帧候选亮点计算。若距模拟中心或光线不超过 6 个场地像素，记一次覆盖。错时对照取前后各 21 帧时的较高值。该指标可重复命中同一个模拟点，受实机自机弹、光效、同色重叠和密度影响，并非逐颗配对率。轨迹拟合和覆盖测试使用相同的观测片段，不能解释为对另一局的预测精度。

## 弹幕规律

以下编号由出弹规律直接生成，或只保留了怪物、雾团这类位置数据。表中这些编号的覆盖率来自改写前的版本。

- No.3–6：蛛丝为 6、8、12、16 根，相邻弹距 3.85。铺开后停住，再以每帧 3.7 整根收回，从中心旁擦过，随后各弹转一个角度匀速飞散。
- No.7–10：六成的弹飞出四十多个单位后停下，约 35 帧后掉头以每帧 3 冲过涡心，从另一侧穿出。
- No.23–26：钉子对准自机，每 5、2.5、5、2.5 帧一组，Hard 起为七向。每根撞边后弹回一团蓝火，方向在来路左右 30° 内。
- No.27–30：发射点匀速前进，同时匀速转圈，每 60 个单位绕出一个结。奇数轮左右翻转，从结的位置起步。弹先停在原地，变红后加速飞散，朝向每绕一个结转一整圈。
- No.67–70：雾团每两帧留下一颗米弹，漂移速度为 0.05、0.05、0.2、0.2。
- No.87–90：觉向左右交替撒出人偶。人偶散成弧形后同时冲向自机，身后留下弹串。弹串停 21 帧，再沿原路加速追上。
- No.103–106：土的大弹每次两颗，分在自机两侧约 42°，减速停下后慢慢朝自机落去。木的绿叶按八个方向成排放出。
- No.107–110：Easy 的机械臂每 10 帧一对，转满一圈。其余难度每对差 11.25°，只转半圈。
- No.135–138：十四只妖精从两侧追向自机，每 46 帧各放一颗弹。弹停 37 帧后裂成 1、2、3、4 颗。
- No.165：红弹撞上左、右、上边各溅出一粒米，向场内弹起后受重力落下。五路中有一路指着自机。
- 瞄准：No.11–14、23–26、67–70、87–90、103–106、135–138、165 的路线会经过弹幕取准的位置，再躲开。

## 复核

- `node scripts/th11/check.mjs` 用发布文件检查路线、弹体编号、运动、出入场和透明度。测试包含延伸段。可在目录参数后指定编号，未提供原始观测时目录参数填 `-`。
- `python scripts/th11/check-render.py --site https://gensokyo.robertji.com` 检查各档弹道文件摘要、实机链接、演示控件、敌机、步进及延伸标识。需要 Chrome 和 Playwright。
- 本地复核目录按编号保留 `fieldN.npy`、`tsN.npy` 和 `N.json`。分别为 192 × 224 的场地 BGR 数组、解码时间戳（秒）和选段参数（video、part、times、fit）。不向网站上传录像。选段表给出首帧时间和帧数，遇到视频重新编码须重新核验。使用 Python 的 NumPy、SciPy、OpenCV，先运行 `calibrate.py`，再用 Node 24 运行 `build.mjs`、`check.mjs`，最后以 `measure.py` 计算覆盖。命令参数均为目录和编号列表。浏览器复看用 `check-render.py --frames 目录 --sample .2,.4,.6,.8 编号`。

## 一面 · 琪斯美、黑谷山女

[同屏全避录像](https://www.bilibili.com/video/BV1HYp16oErZ/) 第 1 段上为 H，下为 L。第 2 至 41 段按左上、右上、左下、右下依次放 E、N、H、L。时间戳从同一段的开头计算。[一面攻略](https://wikiwiki.jp/thk/%E5%9C%B0/1) 可交叉检查蛛丝路数、颜色及难度差别。

- 1、2 的水泡在桶身周围半径 6–31 内随机冒出，每 2.4 帧一颗，停约 116 帧后逐颗加速落下。粉色光束以每轮桶的位置为准。
- 3 至 6 对照四轮换网。蛛丝每根都一样，只差一个旋转角。重叠区域的转角为拟合。
- 7 至 10 对照红、紫、红三轮，由半径随时间的变化核对速度。哪些弹会停下掉头由固定的随机数决定，比例与实机相同。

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

- 11 至 14 的停弹位置来自录像，大珠之间另补一颗小珠。路线安排在怪物前方约 20 格，演示里看得出它在追。延伸段复用前三轮观测。
- 15 至 18 测大玉速度、方向和五瓣花布局。瓣心长期重叠时会缺花，变红、消散和环状弹时机是估计。静止弹的错时覆盖本身偏高。
- 19 至 22 按小粒弹的位置测角相，分别估计双侧轮换间隔、弹数及速度。大玉以六向发射，复核时改为逐轮测角度和延迟，并补测 Lunatic 后两轮。亮点检测会混入大玉边缘及分身特效，低难度尤为明显。另按绿色中心单独核对，距模拟中心不超过 6 个场地像素的占比依次为 88.3%、87.8%、87.6%、86.5%。
- 23 至 26 每根钉子撞边后弹回一团蓝火。Easy 至 Hard 的数量与录像逐颗跟踪的结果相差不到 5%。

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
| 19 | Easy | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 23.9% | 2.1% |
| 20 | Normal | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 36.1% | 17.7% |
| 21 | Hard | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 64.2% | 32.3% |
| 22 | Lunatic | [BV1HYp16oErZ · P6](https://www.bilibili.com/video/BV1HYp16oErZ/?p=6&t=4) | 4.667 | 636 | 78.7% | 27.2% |
| 23 | Easy | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 93.0% | 11.4% |
| 24 | Normal | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 91.1% | 10.9% |
| 25 | Hard | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 88.0% | 26.1% |
| 26 | Lunatic | [BV1HYp16oErZ · P7](https://www.bilibili.com/video/BV1HYp16oErZ/?p=7&t=5) | 5.333 | 561 | 76.8% | 23.3% |

## 三面 · 星熊勇仪

[三面攻略](https://wikiwiki.jp/thk/%E5%9C%B0/3) 和第 8 至 11 段四分屏用于区分各档。对照时保留以下差异。

- 27–30 的链形取自 Easy 的一条链，同一形状旋转后与四档录像重合。奇数轮左右翻转。每颗弹的飞散方向按匀速旋转处理，结的内部有近似。
- 31–34 原片没有击破光环，按未击破处理。开场六环，随后约每 105 帧追加。白弹按 24 向圆环减速再下落，二次调整了勇仪移位和正下方的缺口。边界处近似。
- 35–38 以大玉的暗芯和白边定位，初版只取了两侧上角的高速列，复看后补入两档不同高度、不同斜率的侧向慢列。
- 39–42 前两档按 8 路和 16 路结晶布阵，后两档另取散点。两轮内外层分别放行。第二轮外圈在原片过曝，保留单颗大玉轮廓，散射角为近似。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 27 | Easy | [BV1HYp16oErZ · P8](https://www.bilibili.com/video/BV1HYp16oErZ/?p=8&t=5) | 5.233 | 672 | 51.4% | 31.9% |
| 28 | Normal | [BV1HYp16oErZ · P8](https://www.bilibili.com/video/BV1HYp16oErZ/?p=8&t=5) | 5.233 | 672 | 50.8% | 34.4% |
| 29 | Hard | [BV1HYp16oErZ · P8](https://www.bilibili.com/video/BV1HYp16oErZ/?p=8&t=5) | 5.233 | 672 | 54.4% | 36.9% |
| 30 | Lunatic | [BV1HYp16oErZ · P8](https://www.bilibili.com/video/BV1HYp16oErZ/?p=8&t=5) | 5.233 | 672 | 54.3% | 38.9% |
| 31 | Easy | [BV1HYp16oErZ · P9](https://www.bilibili.com/video/BV1HYp16oErZ/?p=9&t=4) | 4.233 | 672 | 51.2% | 17.5% |
| 32 | Normal | [BV1HYp16oErZ · P9](https://www.bilibili.com/video/BV1HYp16oErZ/?p=9&t=4) | 4.233 | 672 | 46.1% | 21.8% |
| 33 | Hard | [BV1HYp16oErZ · P9](https://www.bilibili.com/video/BV1HYp16oErZ/?p=9&t=4) | 4.233 | 672 | 57.6% | 29.7% |
| 34 | Lunatic | [BV1HYp16oErZ · P9](https://www.bilibili.com/video/BV1HYp16oErZ/?p=9&t=4) | 4.233 | 672 | 61.7% | 32.4% |
| 35 | Easy | [BV1HYp16oErZ · P10](https://www.bilibili.com/video/BV1HYp16oErZ/?p=10&t=4) | 4.667 | 600 | 88.5% | 3.6% |
| 36 | Normal | [BV1HYp16oErZ · P10](https://www.bilibili.com/video/BV1HYp16oErZ/?p=10&t=4) | 4.667 | 600 | 90.1% | 3.5% |
| 37 | Hard | [BV1HYp16oErZ · P10](https://www.bilibili.com/video/BV1HYp16oErZ/?p=10&t=4) | 4.667 | 600 | 92.5% | 4.0% |
| 38 | Lunatic | [BV1HYp16oErZ · P10](https://www.bilibili.com/video/BV1HYp16oErZ/?p=10&t=4) | 4.667 | 600 | 92.3% | 5.4% |
| 39 | Easy | [BV1HYp16oErZ · P11](https://www.bilibili.com/video/BV1HYp16oErZ/?p=11&t=4) | 4.633 | 636 | 51.8% | 43.9% |
| 40 | Normal | [BV1HYp16oErZ · P11](https://www.bilibili.com/video/BV1HYp16oErZ/?p=11&t=4) | 4.633 | 636 | 51.6% | 43.2% |
| 41 | Hard | [BV1HYp16oErZ · P11](https://www.bilibili.com/video/BV1HYp16oErZ/?p=11&t=4) | 4.633 | 636 | 57.6% | 51.3% |
| 42 | Lunatic | [BV1HYp16oErZ · P11](https://www.bilibili.com/video/BV1HYp16oErZ/?p=11&t=4) | 4.633 | 636 | 56.6% | 50.7% |

## 四面 · 古明地觉的开场及紫路线

[四面攻略](https://wikiwiki.jp/thk/%E5%9C%B0/4) 和第 12 至 15 段同屏。按原片自机走位拟合的狙击角，和演示路线有一定偏差。

- 43–46 激光从细线预告转为带白芯的红光。分开计算固定束和会聚束。每百帧轮换一次，黄弹分别按 8、8、12、20 路生成，Easy 只打一圈。高难度大玉在录像上叠白，按亮带半径和两侧边缘推算。Easy 黄弹少，计分混有红光亮点。
- 47–50 利用转动对称性与径向减速估计八轮蝶弹停驻位置。复看后从转向后的实测位移分别拟合径向及切向曲线。Lunatic 额外转过约 45°。受前后轮遮挡和开场立绘影响，部分重叠的蝶没有分开。
- 51–54 实测纵向细光束穿过同一水平线的时间，从八路蝶的展开反求每次位置和角度。返程以屏幕边界为折点，用加速后的亮点拟合角度，无法稳定定位时朝下方收束。首尾光束在倒推时会漏失。
- 55–58 以 2、5、8、8 路分别校准，按二次角度项连续出弹，以后段重新测得的间距修正变速段。实机图像中的细小色差、光雾及自机位置不参与运动计算。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 43 | Easy | [BV1HYp16oErZ · P12](https://www.bilibili.com/video/BV1HYp16oErZ/?p=12&t=5) | 5.333 | 700 | 56.6% | 34.8% |
| 44 | Normal | [BV1HYp16oErZ · P12](https://www.bilibili.com/video/BV1HYp16oErZ/?p=12&t=5) | 5.333 | 700 | 76.1% | 17.2% |
| 45 | Hard | [BV1HYp16oErZ · P12](https://www.bilibili.com/video/BV1HYp16oErZ/?p=12&t=5) | 5.333 | 700 | 91.1% | 27.2% |
| 46 | Lunatic | [BV1HYp16oErZ · P12](https://www.bilibili.com/video/BV1HYp16oErZ/?p=12&t=5) | 5.333 | 700 | 94.0% | 29.4% |
| 47 | Easy | [BV1HYp16oErZ · P13](https://www.bilibili.com/video/BV1HYp16oErZ/?p=13&t=4) | 4.267 | 720 | 68.2% | 19.1% |
| 48 | Normal | [BV1HYp16oErZ · P13](https://www.bilibili.com/video/BV1HYp16oErZ/?p=13&t=4) | 4.267 | 720 | 65.2% | 24.6% |
| 49 | Hard | [BV1HYp16oErZ · P13](https://www.bilibili.com/video/BV1HYp16oErZ/?p=13&t=4) | 4.267 | 720 | 68.3% | 28.0% |
| 50 | Lunatic | [BV1HYp16oErZ · P13](https://www.bilibili.com/video/BV1HYp16oErZ/?p=13&t=4) | 4.267 | 720 | 64.3% | 26.7% |
| 51 | Easy | [BV1HYp16oErZ · P14](https://www.bilibili.com/video/BV1HYp16oErZ/?p=14&t=4) | 4.667 | 660 | 65.4% | 3.5% |
| 52 | Normal | [BV1HYp16oErZ · P14](https://www.bilibili.com/video/BV1HYp16oErZ/?p=14&t=4) | 4.667 | 660 | 61.9% | 6.2% |
| 53 | Hard | [BV1HYp16oErZ · P14](https://www.bilibili.com/video/BV1HYp16oErZ/?p=14&t=4) | 4.667 | 660 | 68.6% | 11.6% |
| 54 | Lunatic | [BV1HYp16oErZ · P14](https://www.bilibili.com/video/BV1HYp16oErZ/?p=14&t=4) | 4.667 | 660 | 69.1% | 15.7% |
| 55 | Easy | [BV1HYp16oErZ · P15](https://www.bilibili.com/video/BV1HYp16oErZ/?p=15&t=5) | 5.533 | 720 | 84.0% | 5.7% |
| 56 | Normal | [BV1HYp16oErZ · P15](https://www.bilibili.com/video/BV1HYp16oErZ/?p=15&t=5) | 5.533 | 720 | 80.0% | 12.6% |
| 57 | Hard | [BV1HYp16oErZ · P15](https://www.bilibili.com/video/BV1HYp16oErZ/?p=15&t=5) | 5.533 | 720 | 93.3% | 21.0% |
| 58 | Lunatic | [BV1HYp16oErZ · P15](https://www.bilibili.com/video/BV1HYp16oErZ/?p=15&t=5) | 5.533 | 720 | 95.0% | 15.9% |

### 四面 · 萃香路线

- 59–62 从抛出后的中玉、大玉轨迹反推每次投掷的位置和时间。用间隔 7 帧的两点提出速度，再以沿途观测筛选，补测了青色小弹。收拢时原片有大面积闪白，按聚集半径和抛出位置生成，部分被挡住的弹用相近角度补齐。Hard 的投掷间隔逐渐缩短，Lunatic 约两秒一轮。
- 63–66 核对了两档弹速和三向旋转的白团。白团改画在弹环下面，与实机一致。
- 67–70 的雾团路径来自录像，米弹按固定间隔撒在途中。每颗的漂移方向是随机的。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 59 | Easy | [BV1HYp16oErZ · P16](https://www.bilibili.com/video/BV1HYp16oErZ/?p=16&t=4) | 4.733 | 652 | 58.7% | 12.8% |
| 60 | Normal | [BV1HYp16oErZ · P16](https://www.bilibili.com/video/BV1HYp16oErZ/?p=16&t=4) | 4.733 | 652 | 45.6% | 12.2% |
| 61 | Hard | [BV1HYp16oErZ · P16](https://www.bilibili.com/video/BV1HYp16oErZ/?p=16&t=4) | 4.733 | 652 | 51.9% | 10.4% |
| 62 | Lunatic | [BV1HYp16oErZ · P16](https://www.bilibili.com/video/BV1HYp16oErZ/?p=16&t=4) | 4.733 | 652 | 52.7% | 12.6% |
| 63 | Easy | [BV1HYp16oErZ · P17](https://www.bilibili.com/video/BV1HYp16oErZ/?p=17&t=4) | 4.133 | 660 | 37.1% | 11.7% |
| 64 | Normal | [BV1HYp16oErZ · P17](https://www.bilibili.com/video/BV1HYp16oErZ/?p=17&t=4) | 4.133 | 660 | 48.6% | 14.1% |
| 65 | Hard | [BV1HYp16oErZ · P17](https://www.bilibili.com/video/BV1HYp16oErZ/?p=17&t=4) | 4.133 | 660 | 73.6% | 36.0% |
| 66 | Lunatic | [BV1HYp16oErZ · P17](https://www.bilibili.com/video/BV1HYp16oErZ/?p=17&t=4) | 4.133 | 660 | 70.0% | 39.5% |
| 67 | Easy | [BV1HYp16oErZ · P18](https://www.bilibili.com/video/BV1HYp16oErZ/?p=18&t=5) | 5.000 | 660 | 87.4% | 76.4% |
| 68 | Normal | [BV1HYp16oErZ · P18](https://www.bilibili.com/video/BV1HYp16oErZ/?p=18&t=5) | 5.000 | 660 | 89.2% | 82.1% |
| 69 | Hard | [BV1HYp16oErZ · P18](https://www.bilibili.com/video/BV1HYp16oErZ/?p=18&t=5) | 5.000 | 660 | 86.2% | 7.1% |
| 70 | Lunatic | [BV1HYp16oErZ · P18](https://www.bilibili.com/video/BV1HYp16oErZ/?p=18&t=5) | 5.000 | 660 | 87.0% | 11.6% |

### 四面 · 文路线

- 木叶隐分离两股反向弧线。叠合各路亮点求初相，积分减速转向段，离开时保留切向速度。密集区有多颗重叠，出弹颗数为估计值。
- 天狗用两翼各八颗的弯曲队形估计顶点、方向、速度与颜色。侧墙反射在接触前后圆滑过渡，角落相叠的队形可能缺失。敌机浮动近似。
- 鸟居旋风拟合逐点不同转速和半径，再逐对量取横坐标、转角。复核将 Hard 下降速度从 1.5 修到 1.4，另调了楔弹白芯、外缘和木叶隐中心的发射光。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 71 | Easy | [BV1HYp16oErZ · P19](https://www.bilibili.com/video/BV1HYp16oErZ/?p=19&t=3) | 3.567 | 660 | 82.5% | 53.1% |
| 72 | Normal | [BV1HYp16oErZ · P19](https://www.bilibili.com/video/BV1HYp16oErZ/?p=19&t=3) | 3.567 | 660 | 82.4% | 56.5% |
| 73 | Hard | [BV1HYp16oErZ · P19](https://www.bilibili.com/video/BV1HYp16oErZ/?p=19&t=3) | 3.567 | 660 | 77.3% | 53.2% |
| 74 | Lunatic | [BV1HYp16oErZ · P19](https://www.bilibili.com/video/BV1HYp16oErZ/?p=19&t=3) | 3.567 | 660 | 82.3% | 56.7% |
| 75 | Easy | [BV1HYp16oErZ · P20](https://www.bilibili.com/video/BV1HYp16oErZ/?p=20&t=3) | 3.500 | 738 | 82.7% | 1.8% |
| 76 | Normal | [BV1HYp16oErZ · P20](https://www.bilibili.com/video/BV1HYp16oErZ/?p=20&t=3) | 3.500 | 738 | 88.7% | 5.5% |
| 77 | Hard | [BV1HYp16oErZ · P20](https://www.bilibili.com/video/BV1HYp16oErZ/?p=20&t=3) | 3.500 | 738 | 84.5% | 5.7% |
| 78 | Lunatic | [BV1HYp16oErZ · P20](https://www.bilibili.com/video/BV1HYp16oErZ/?p=20&t=3) | 3.500 | 738 | 85.0% | 6.2% |
| 79 | Easy | [BV1HYp16oErZ · P21](https://www.bilibili.com/video/BV1HYp16oErZ/?p=21&t=4) | 4.500 | 700 | 73.3% | 30.1% |
| 80 | Normal | [BV1HYp16oErZ · P21](https://www.bilibili.com/video/BV1HYp16oErZ/?p=21&t=4) | 4.500 | 700 | 70.0% | 29.6% |
| 81 | Hard | [BV1HYp16oErZ · P21](https://www.bilibili.com/video/BV1HYp16oErZ/?p=21&t=4) | 4.500 | 700 | 74.0% | 23.7% |
| 82 | Lunatic | [BV1HYp16oErZ · P21](https://www.bilibili.com/video/BV1HYp16oErZ/?p=21&t=4) | 4.500 | 700 | 73.5% | 33.3% |

### 四面 · 爱丽丝路线

- 京人偶逐档量首轮 20 次双向发射，轨道内收后外扩，半径、速差与偏角分别求取。首轮后沿用同一算法，中心参照后续团簇的位置，换相为推算。
- 87–90 的撒出时刻、落点弧线和飞行速度取自录像，人偶瞄准演示中的自机。弹串的左右晃动幅度为近似。
- 爆光按档位分四、六、七、八处。重看后调整白光遮挡、红玉轮廓与加速开始时间。白光边缘、画面外的碎弹只能部分配对，爆光是提示效果，路线只计入飞行弹体。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 83 | Easy | [BV1HYp16oErZ · P22](https://www.bilibili.com/video/BV1HYp16oErZ/?p=22&t=5) | 5.200 | 130 | 89.5% | 5.3% |
| 84 | Normal | [BV1HYp16oErZ · P22](https://www.bilibili.com/video/BV1HYp16oErZ/?p=22&t=5) | 5.200 | 130 | 92.0% | 16.5% |
| 85 | Hard | [BV1HYp16oErZ · P22](https://www.bilibili.com/video/BV1HYp16oErZ/?p=22&t=5) | 5.200 | 130 | 92.7% | 18.5% |
| 86 | Lunatic | [BV1HYp16oErZ · P22](https://www.bilibili.com/video/BV1HYp16oErZ/?p=22&t=5) | 5.200 | 130 | 91.7% | 18.2% |
| 87 | Easy | [BV1HYp16oErZ · P23](https://www.bilibili.com/video/BV1HYp16oErZ/?p=23&t=4) | 4.000 | 680 | 75.1% | 51.4% |
| 88 | Normal | [BV1HYp16oErZ · P23](https://www.bilibili.com/video/BV1HYp16oErZ/?p=23&t=4) | 4.000 | 680 | 74.7% | 51.9% |
| 89 | Hard | [BV1HYp16oErZ · P23](https://www.bilibili.com/video/BV1HYp16oErZ/?p=23&t=4) | 4.000 | 680 | 75.3% | 53.5% |
| 90 | Lunatic | [BV1HYp16oErZ · P23](https://www.bilibili.com/video/BV1HYp16oErZ/?p=23&t=4) | 4.000 | 680 | 70.2% | 48.7% |
| 91 | Easy | [BV1HYp16oErZ · P24](https://www.bilibili.com/video/BV1HYp16oErZ/?p=24&t=5) | 5.200 | 640 | 53.8% | 8.5% |
| 92 | Normal | [BV1HYp16oErZ · P24](https://www.bilibili.com/video/BV1HYp16oErZ/?p=24&t=5) | 5.200 | 640 | 47.2% | 10.0% |
| 93 | Hard | [BV1HYp16oErZ · P24](https://www.bilibili.com/video/BV1HYp16oErZ/?p=24&t=5) | 5.200 | 640 | 52.2% | 12.5% |
| 94 | Lunatic | [BV1HYp16oErZ · P24](https://www.bilibili.com/video/BV1HYp16oErZ/?p=24&t=5) | 5.200 | 640 | 52.4% | 13.2% |

### 四面 · 帕秋莉路线

- 水银用每圈角向峰值估计相位、圆心和层间速度。复看第二轮起的偏移，修正换位间隔为 185 帧。每轮加一路，后续复用前四轮的圆心。
- 水精公主分别量取固定方向小玉、移动发射的中玉、逐渐内收的光线，修正后半段时钟漂移。光线由移动短段组成，角度和长度在中玉遮蔽时按邻段推算。
- 贤者之石的火弹发射点在觉下方，为十向六连。水弹为十一向。金弹、绿叶改按规律生成，绿叶逐颗的速度为随机。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 95 | Easy | [BV1HYp16oErZ · P25](https://www.bilibili.com/video/BV1HYp16oErZ/?p=25&t=4) | 4.133 | 720 | 82.0% | 13.8% |
| 96 | Normal | [BV1HYp16oErZ · P25](https://www.bilibili.com/video/BV1HYp16oErZ/?p=25&t=4) | 4.133 | 720 | 90.3% | 27.8% |
| 97 | Hard | [BV1HYp16oErZ · P25](https://www.bilibili.com/video/BV1HYp16oErZ/?p=25&t=4) | 4.133 | 720 | 98.2% | 24.8% |
| 98 | Lunatic | [BV1HYp16oErZ · P25](https://www.bilibili.com/video/BV1HYp16oErZ/?p=25&t=4) | 4.133 | 720 | 97.2% | 35.6% |
| 99 | Easy | [BV1HYp16oErZ · P26](https://www.bilibili.com/video/BV1HYp16oErZ/?p=26&t=4) | 4.333 | 720 | 85.1% | 27.9% |
| 100 | Normal | [BV1HYp16oErZ · P26](https://www.bilibili.com/video/BV1HYp16oErZ/?p=26&t=4) | 4.333 | 720 | 89.1% | 37.6% |
| 101 | Hard | [BV1HYp16oErZ · P26](https://www.bilibili.com/video/BV1HYp16oErZ/?p=26&t=4) | 4.333 | 720 | 80.0% | 36.0% |
| 102 | Lunatic | [BV1HYp16oErZ · P26](https://www.bilibili.com/video/BV1HYp16oErZ/?p=26&t=4) | 4.333 | 720 | 78.1% | 34.8% |
| 103 | Easy | [BV1HYp16oErZ · P27](https://www.bilibili.com/video/BV1HYp16oErZ/?p=27&t=5) | 5.333 | 480 | 38.5% | 5.2% |
| 104 | Normal | [BV1HYp16oErZ · P27](https://www.bilibili.com/video/BV1HYp16oErZ/?p=27&t=5) | 5.333 | 480 | 35.2% | 6.7% |
| 105 | Hard | [BV1HYp16oErZ · P27](https://www.bilibili.com/video/BV1HYp16oErZ/?p=27&t=5) | 5.333 | 480 | 45.5% | 18.8% |
| 106 | Lunatic | [BV1HYp16oErZ · P27](https://www.bilibili.com/video/BV1HYp16oErZ/?p=27&t=5) | 5.333 | 480 | 44.4% | 9.2% |

### 四面 · 河城荷取路线

- 分别测量两侧光臂的公共法线、出射点、线头和线尾。沿每个方向把亮度按时间展开后，伸出的时长比初版长约六成。Lunatic 有三轮的起始时刻按前后轮推定。
- 冲潮取下半场的直线斜率，Hard 和 Lunatic 在放行前加入减速和停顿。上方堆叠中无法逐颗配对的发射位置及等候时间按分布估计。
- 水底的亮弹按高度折叠，二次修正上下两支的共同出射时刻和基线。Lunatic 的纵向重复间距从 48 减到 32，中央中玉单独拟合。波纹约每 10 帧重复，因此错时 21 帧也可能得高分。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 107 | Easy | [BV1HYp16oErZ · P28](https://www.bilibili.com/video/BV1HYp16oErZ/?p=28&t=5) | 5.833 | 600 | 54.4% | 32.3% |
| 108 | Normal | [BV1HYp16oErZ · P28](https://www.bilibili.com/video/BV1HYp16oErZ/?p=28&t=5) | 5.833 | 600 | 76.7% | 44.9% |
| 109 | Hard | [BV1HYp16oErZ · P28](https://www.bilibili.com/video/BV1HYp16oErZ/?p=28&t=5) | 5.833 | 600 | 81.2% | 62.1% |
| 110 | Lunatic | [BV1HYp16oErZ · P28](https://www.bilibili.com/video/BV1HYp16oErZ/?p=28&t=5) | 5.833 | 600 | 87.4% | 67.3% |
| 111 | Easy | [BV1HYp16oErZ · P29](https://www.bilibili.com/video/BV1HYp16oErZ/?p=29&t=4) | 4.500 | 660 | 93.4% | 4.3% |
| 112 | Normal | [BV1HYp16oErZ · P29](https://www.bilibili.com/video/BV1HYp16oErZ/?p=29&t=4) | 4.500 | 660 | 90.9% | 8.4% |
| 113 | Hard | [BV1HYp16oErZ · P29](https://www.bilibili.com/video/BV1HYp16oErZ/?p=29&t=4) | 4.500 | 660 | 67.6% | 11.8% |
| 114 | Lunatic | [BV1HYp16oErZ · P29](https://www.bilibili.com/video/BV1HYp16oErZ/?p=29&t=4) | 4.500 | 660 | 67.8% | 14.4% |
| 115 | Easy | [BV1HYp16oErZ · P30](https://www.bilibili.com/video/BV1HYp16oErZ/?p=30&t=4) | 4.600 | 660 | 93.8% | 88.4% |
| 116 | Normal | [BV1HYp16oErZ · P30](https://www.bilibili.com/video/BV1HYp16oErZ/?p=30&t=4) | 4.600 | 660 | 86.9% | 79.9% |
| 117 | Hard | [BV1HYp16oErZ · P30](https://www.bilibili.com/video/BV1HYp16oErZ/?p=30&t=4) | 4.600 | 660 | 88.8% | 79.7% |
| 118 | Lunatic | [BV1HYp16oErZ · P30](https://www.bilibili.com/video/BV1HYp16oErZ/?p=30&t=4) | 4.600 | 660 | 93.2% | 88.0% |

### 五面 · 阿燐的猫符、呪精与恨灵

- 用静止阶段的角向分量找出每个落点及各层米弹的相位。第二圈反向横移，Easy 与其余难度分别为 16 路两层和 24 路四层。以收束前后帧反查加速度，复看后增大米弹。
- 蓝弹独立拟合各方向及速度。二次检查补入较晚出现的白粒。妖精以示意图标表现，追逐路线按实机群心的平滑轨迹估算，不能对演示纸鹤实时反应，也不假定妖精被击破。
- 八条弧线按实机每轮的收束位置、旋角、放行时刻拟合，Easy 在中心收去，其他档穿出。复看后单独调整怨灵向内的速度和中心闪光时长。怨灵重叠时的转角和闪光范围为估计值。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 119 | Easy | [BV1HYp16oErZ · P31](https://www.bilibili.com/video/BV1HYp16oErZ/?p=31&t=4) | 4.300 | 735 | 91.7% | 58.4% |
| 120 | Normal | [BV1HYp16oErZ · P31](https://www.bilibili.com/video/BV1HYp16oErZ/?p=31&t=4) | 4.300 | 735 | 87.8% | 61.3% |
| 121 | Hard | [BV1HYp16oErZ · P31](https://www.bilibili.com/video/BV1HYp16oErZ/?p=31&t=4) | 4.300 | 735 | 97.3% | 69.2% |
| 122 | Lunatic | [BV1HYp16oErZ · P31](https://www.bilibili.com/video/BV1HYp16oErZ/?p=31&t=4) | 4.300 | 735 | 91.5% | 65.3% |
| 123 | Easy | [BV1HYp16oErZ · P32](https://www.bilibili.com/video/BV1HYp16oErZ/?p=32&t=5) | 5.267 | 725 | 74.9% | 4.3% |
| 124 | Normal | [BV1HYp16oErZ · P32](https://www.bilibili.com/video/BV1HYp16oErZ/?p=32&t=5) | 5.267 | 725 | 63.1% | 7.2% |
| 125 | Hard | [BV1HYp16oErZ · P32](https://www.bilibili.com/video/BV1HYp16oErZ/?p=32&t=5) | 5.267 | 725 | 70.6% | 7.5% |
| 126 | Lunatic | [BV1HYp16oErZ · P32](https://www.bilibili.com/video/BV1HYp16oErZ/?p=32&t=5) | 5.267 | 725 | 75.2% | 14.6% |
| 127 | Easy | [BV1HYp16oErZ · P33](https://www.bilibili.com/video/BV1HYp16oErZ/?p=33&t=4) | 4.133 | 695 | 84.1% | 46.9% |
| 128 | Normal | [BV1HYp16oErZ · P33](https://www.bilibili.com/video/BV1HYp16oErZ/?p=33&t=4) | 4.133 | 695 | 81.7% | 35.4% |
| 129 | Hard | [BV1HYp16oErZ · P33](https://www.bilibili.com/video/BV1HYp16oErZ/?p=33&t=4) | 4.133 | 695 | 86.5% | 42.7% |
| 130 | Lunatic | [BV1HYp16oErZ · P33](https://www.bilibili.com/video/BV1HYp16oErZ/?p=33&t=4) | 4.133 | 695 | 73.7% | 51.6% |

### 五面后段与六面道中 · 阿燐

- 针山按每层相位、等待和加速拟合，两组针列反向排列。另测得每个旋转组有五只怨灵，半径约 24，每帧转 22.5 度，相邻组反向。连续性测试按该圆周的弦长和二阶差分上限单独检查。
- 死灰复燃与小恶灵的红色大玉来自录像。小弹改由妖精的位置生成，后半段妖精被击落的次序未还原。
- 车轮按 12、24、26、28 路分开量取，以折弯处和两端插值。相邻波从 25 帧缩短到 15 帧。第二次修正了 Hard 的半个间隔偏角，将逐段叠色改成每根光带一笔描完。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 131 | Easy | [BV1HYp16oErZ · P34](https://www.bilibili.com/video/BV1HYp16oErZ/?p=34&t=4) | 4.633 | 690 | 88.6% | 38.4% |
| 132 | Normal | [BV1HYp16oErZ · P34](https://www.bilibili.com/video/BV1HYp16oErZ/?p=34&t=4) | 4.633 | 690 | 81.0% | 38.2% |
| 133 | Hard | [BV1HYp16oErZ · P34](https://www.bilibili.com/video/BV1HYp16oErZ/?p=34&t=4) | 4.633 | 690 | 83.8% | 44.4% |
| 134 | Lunatic | [BV1HYp16oErZ · P34](https://www.bilibili.com/video/BV1HYp16oErZ/?p=34&t=4) | 4.633 | 690 | 82.5% | 49.5% |
| 135 | Easy | [BV1HYp16oErZ · P35](https://www.bilibili.com/video/BV1HYp16oErZ/?p=35&t=4) | 4.933 | 709 | 37.5% | 4.8% |
| 136 | Normal | [BV1HYp16oErZ · P35](https://www.bilibili.com/video/BV1HYp16oErZ/?p=35&t=4) | 4.933 | 709 | 25.9% | 4.6% |
| 137 | Hard | [BV1HYp16oErZ · P35](https://www.bilibili.com/video/BV1HYp16oErZ/?p=35&t=4) | 4.933 | 709 | 41.5% | 7.3% |
| 138 | Lunatic | [BV1HYp16oErZ · P35](https://www.bilibili.com/video/BV1HYp16oErZ/?p=35&t=4) | 4.933 | 709 | 48.1% | 8.8% |
| 139 | Easy | [BV1HYp16oErZ · P36](https://www.bilibili.com/video/BV1HYp16oErZ/?p=36&t=4) | 4.800 | 680 | 51.7% | 3.9% |
| 140 | Normal | [BV1HYp16oErZ · P36](https://www.bilibili.com/video/BV1HYp16oErZ/?p=36&t=4) | 4.800 | 680 | 56.6% | 18.8% |
| 141 | Hard | [BV1HYp16oErZ · P36](https://www.bilibili.com/video/BV1HYp16oErZ/?p=36&t=4) | 4.800 | 680 | 67.0% | 24.5% |
| 142 | Lunatic | [BV1HYp16oErZ · P36](https://www.bilibili.com/video/BV1HYp16oErZ/?p=36&t=4) | 4.800 | 680 | 69.0% | 30.2% |

### 六面 · 核热与耀斑

- 143–146 用外缘沿径向的响应估计恒星的出射角、初速与第二波。小玉从连续可见的直线段反推发射时间，密集涡心有漏检。
- 147–150 将不同尺寸的圆弧按落速叠加定位，在每条下落轨迹附近搜索蓝弹放射角和起点。四档按 12、16、17、19 路计算，强光内的弹数与相位含推断。复看后修正屏幕下方的收缩曲线，蓝弹缩小并改用滤色。
- 这两组的覆盖主要衡量小玉，不衡量整片过曝区。恒星的视觉范围与路线避让半径分别计算。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 143 | Easy | [BV1HYp16oErZ · P37](https://www.bilibili.com/video/BV1HYp16oErZ/?p=37&t=5) | 5.867 | 735 | 82.0% | 17.2% |
| 144 | Normal | [BV1HYp16oErZ · P37](https://www.bilibili.com/video/BV1HYp16oErZ/?p=37&t=5) | 5.867 | 735 | 74.8% | 20.4% |
| 145 | Hard | [BV1HYp16oErZ · P37](https://www.bilibili.com/video/BV1HYp16oErZ/?p=37&t=5) | 5.867 | 735 | 68.4% | 21.6% |
| 146 | Lunatic | [BV1HYp16oErZ · P37](https://www.bilibili.com/video/BV1HYp16oErZ/?p=37&t=5) | 5.867 | 735 | 65.3% | 21.1% |
| 147 | Easy | [BV1HYp16oErZ · P38](https://www.bilibili.com/video/BV1HYp16oErZ/?p=38&t=4) | 4.467 | 704 | 60.9% | 5.9% |
| 148 | Normal | [BV1HYp16oErZ · P38](https://www.bilibili.com/video/BV1HYp16oErZ/?p=38&t=4) | 4.467 | 704 | 53.5% | 7.1% |
| 149 | Hard | [BV1HYp16oErZ · P38](https://www.bilibili.com/video/BV1HYp16oErZ/?p=38&t=4) | 4.467 | 704 | 69.1% | 6.5% |
| 150 | Lunatic | [BV1HYp16oErZ · P38](https://www.bilibili.com/video/BV1HYp16oErZ/?p=38&t=4) | 4.467 | 704 | 66.7% | 8.0% |

### 六面 · 焰星、熔毁与人工太阳

- 151–154 分别测量离上边 64 单位的公转中心和 48 单位的发射点。内外圈各有 3、4、4、5 颗恒星。小玉每 7.5 帧一组，沿弧线飞行。复看后延长了起手时两圈分开的过程。154 紫色描边间的空白也呈亮点，原筛选为 54.5%（错时 34.1%），表中另要求距峰值 3.2 单位的一圈绿通道平均小于 158。
- 155–158 分别测上下两组经过中线的时间与交角，主要核对远离发光中心的区域。Hard、Lunatic 加入切向发射前的转动，蓄力时长、内圈火光和被恒星遮住的敌机位置为近似。
- 159–162 按 8、16、18、20 路跟踪向内运动的红色小玉，白点用角度随时间与距离的变化估计。按片中进度重现布置、吸入、反向出弹和首次增强，30 秒演示不包含实机超长战斗里此后的全部血量阶段。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 151 | Easy | [BV1HYp16oErZ · P39](https://www.bilibili.com/video/BV1HYp16oErZ/?p=39&t=4) | 4.833 | 726 | 86.4% | 3.8% |
| 152 | Normal | [BV1HYp16oErZ · P39](https://www.bilibili.com/video/BV1HYp16oErZ/?p=39&t=4) | 4.833 | 726 | 86.5% | 19.7% |
| 153 | Hard | [BV1HYp16oErZ · P39](https://www.bilibili.com/video/BV1HYp16oErZ/?p=39&t=4) | 4.833 | 726 | 86.0% | 10.9% |
| 154 | Lunatic | [BV1HYp16oErZ · P39](https://www.bilibili.com/video/BV1HYp16oErZ/?p=39&t=4) | 4.833 | 726 | 86.8% | 53.7% |
| 155 | Easy | [BV1HYp16oErZ · P40](https://www.bilibili.com/video/BV1HYp16oErZ/?p=40&t=5) | 5.833 | 701 | 47.6% | 6.0% |
| 156 | Normal | [BV1HYp16oErZ · P40](https://www.bilibili.com/video/BV1HYp16oErZ/?p=40&t=5) | 5.833 | 701 | 69.8% | 9.5% |
| 157 | Hard | [BV1HYp16oErZ · P40](https://www.bilibili.com/video/BV1HYp16oErZ/?p=40&t=5) | 5.833 | 701 | 58.3% | 7.2% |
| 158 | Lunatic | [BV1HYp16oErZ · P40](https://www.bilibili.com/video/BV1HYp16oErZ/?p=40&t=5) | 5.833 | 701 | 48.9% | 9.8% |
| 159 | Easy | [BV1HYp16oErZ · P41](https://www.bilibili.com/video/BV1HYp16oErZ/?p=41&t=4) | 4.700 | 760 | 86.8% | 15.4% |
| 160 | Normal | [BV1HYp16oErZ · P41](https://www.bilibili.com/video/BV1HYp16oErZ/?p=41&t=4) | 4.700 | 760 | 89.8% | 18.6% |
| 161 | Hard | [BV1HYp16oErZ · P41](https://www.bilibili.com/video/BV1HYp16oErZ/?p=41&t=4) | 4.700 | 760 | 90.8% | 18.5% |
| 162 | Lunatic | [BV1HYp16oErZ · P41](https://www.bilibili.com/video/BV1HYp16oErZ/?p=41&t=4) | 4.700 | 760 | 88.5% | 17.9% |

### Extra · 东风谷早苗

- EX 改用 Mcrupo 这一局的单画面取样。实机的射击、自机和击破特效会遮住部分轨迹，网页纸鹤采用单独规划的路线。
- 163 斜扫的横纵光线与七重螺旋各自计时。蓝绿两批米弹先排开，再以连续加速过渡到直线。网格交点和两拨重叠处误差偏大。复看后将光束改为尖端收窄的连续光带。
- 164 由直线交点反推八个发射位置和每点 32 向的起始角，每列六颗。这次把放出时刻提前约 4 帧。
- 165 每 11 帧重新测五向红弹的发射角。米粒由撞边的红弹生成，初速为随机，颗数与实机相近。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 163 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=943) | 943.000 | 491 | 66.3% | 37.5% |
| 164 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=963) | 963.700 | 351 | 89.6% | 42.4% |
| 165 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=979) | 979.900 | 436 | 55.8% | 10.7% |

### Extra · 古明地恋的表象与心形弹

- 166 按光柱越过场地中线的位置、时间和倾角拆分上升与折返两程。另测 16 向的小玉环，从停顿后的中玉轨迹估算瞄准角。复看后加亮了光柱中线。覆盖含抽样光线、圆心与孤立高亮点，画面闪光会干扰测量。
- 167 反推蓝色扇形弹的出射时间和角度。每次在八路和九路之间切换，发射间隔从约 40 帧缩至 10 帧。
- 168–169 按两侧各 12 路分开估计每对弹环的相位。向外和向内两种心形弹的半径、转角和出弹间隔均单独拟合。169 另有开场分裂段，起手最内侧和边角的遮挡仍有误差。复看后给心形弹增加了内侧高光。表中以可辨认的亮心统计，不能排除两色重叠时的遗漏。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 166 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=998) | 998.700 | 678 | 75.0% | 13.9% |
| 167 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1025) | 1025.000 | 611 | 95.3% | 37.0% |
| 168 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1049) | 1049.400 | 570 | 97.6% | 2.5% |
| 169 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1072) | 1072.467 | 634 | 91.8% | 12.3% |

### Extra · 测谎仪、墨迹、埋火与基因

- 测谎仪按角速度变化重新计算消失间隙。每组米弹的距离绑定到当时的纸鹤位置，规划完再回写半径并重查碰撞。纸鹤和实机走位不同，固定米弹会停留多帧，因此这一档的错时对照也高。
- 对照成形和散开两段，墨迹分开拟合两笔的倾角和三层的中心，基因按反向旋转的两列反推移动中心。复看后加厚小玉的彩边和起笔处亮光。
- 埋火的弹头用连续镜面反射，第一版尾部过齐。改用运动中留下的发光粒子，逐粒保持散开方向，亮点覆盖从 48.3% 提高到 73.6%。心弹朝向、散开的颗粒及自机路线为近似。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 170 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1097) | 1097.800 | 780 | 69.5% | 64.1% |
| 171 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1147) | 1147.900 | 665 | 95.4% | 32.4% |
| 172 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1173) | 1173.800 | 779 | 73.6% | 37.0% |
| 173 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1204) | 1204.800 | 780 | 95.8% | 47.5% |

### Extra · 玫瑰

- [Extra 攻略](https://wikiwiki.jp/thk/%E5%9C%B0/EX) 与单画面录像交叉核对。174 为 60 秒耐久的节选，取开场大玉、第一段蓝色四连和第二段黄色交叉，未演示第三段。用亮区内白色弹心的变化反推移动路径，黄色起点按实机走位估计。复看后修正开场过早盛开的花和消散前的尺寸突变。
- 175 取第一段和切入第二段的过程，未演示之后的血量阶段。弹环由 64 路变为 48 路，间隔从约 50 帧缩短至 27.5 帧。复看后修正外圈过早收拢的问题。花色、花瓣和展开范围为程序绘制，覆盖指标只测亮点位置，不度量花瓣形状。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 174 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1265) | 1265.000 | 780 | 92.9% | 3.9% |
| 175 | Extra | [BV18b4y1Z7HZ · P1](https://www.bilibili.com/video/BV18b4y1Z7HZ/?p=1&t=1325) | 1325.000 | 780 | 96.6% | 0.9% |
