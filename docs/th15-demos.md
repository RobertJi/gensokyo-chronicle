# 《绀珠传》弹幕演示对照表

演示时长为 30 秒，收取从第 27.5 秒开始。弹道按连续时间计算。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高。表中覆盖按每帧候选亮点计算。若距模拟中心或光线不超过 6 个场地像素，记一次覆盖。错时对照取前后各 21 帧时的较高值。该指标可重复命中同一个模拟点，受实机自机弹、光效、同色重叠和密度影响，并非逐颗配对率。轨迹拟合和覆盖测试使用相同的观测片段，不能解释为对另一局的预测精度。

## 复核

- `node scripts/th15/check.mjs` 用发布文件检查路线、弹体编号、运动、出入场和透明度。测试包含延伸段。可在目录参数后指定编号，未提供原始观测时目录参数填 `-`。
- `python scripts/th15/check-render.py --site https://gensokyo.robertji.com` 检查各档弹道文件摘要、实机链接、演示控件、敌机、步进及延伸标识。需要 Chrome 和 Playwright。
- 本地复核目录按编号保留 `fieldN.npy`、`tsN.npy` 和 `N.json`。分别为 192 × 224 的场地 BGR 数组、解码时间戳（秒）和选段参数（video、part、times、fit）。不向网站上传录像。选段表给出首帧时间和帧数，遇到视频重新编码须重新核验。使用 Python 的 NumPy、SciPy、OpenCV，先运行 `calibrate.py`，再用 Node 24 运行 `build.mjs`、`check.mjs`，最后以 `measure.py` 计算覆盖。命令参数均为目录和编号列表。浏览器复看用 `check-render.py --frames 目录 --sample .2,.4,.6,.8 编号`。

## 弹幕规律

以下编号按出弹规律修正过。表中这些编号的覆盖率来自修正前的版本。

- No.11–14：白弹一颗接一颗放满大半轮，出弹点每颗外移 0.75，出手后约 47 帧减到匀速。每 100 帧一轮，各轮方位相同。Boss 前八轮的落点由白弹弹道反推，之后为近似。
- No.23–26：花环以自机为圆心展开，每 76 帧一轮。Easy、Normal 前三轮取自录像，之后的位置跟随演示中的自机。
- No.43–46：札弹落下后停一下，再折向自机。折向的位置由录像里各张札的方向交汇反推，路线会经过那里。No.46 红蓝成对出现，每 222 帧一对，下一对左右镜像、颜色对调。
- No.55–58：光束长约 330，出手后指数加速，伸满之后尾端才离开源头。源头在光束离开前留有光团。
- No.65–66：星弹与激光重叠时会漏数，按差额补足，补上的弹横向位置为近似。
- No.87–90：四色的弹成簇出现，重叠处漏数，在已测弹旁边补上同色的弹。
- No.118：蓝阵共九轮，第五轮起三处一组，最后一轮为四个角。绿阵 41 次，每次落在自机刚待过的位置，间隔由 45 帧缩到 10 帧。红阵三处一组，每次转 15°，间隔由 60 帧缩到 10 帧。三段的起始时刻和位置均由录像逐次量出。

## 1 面 · 清兰

- [第一面攻略](https://wikiwiki.jp/thk/%E7%B4%BA/1) 和四难度分屏原片。P3 为上 Hard、下 Lunatic，其余为左上 Easy、右上 Normal、左下 Hard、右下 Lunatic。以下各面沿用这个顺序。页面按难度链接相应视频。
- 1–2 由出弹峰值间距、角分布和各层半径拟合。复看后分开设定两档的发射间隔，削弱初段叠光，补了 Lunatic 的内层。尾部偏转是平滑近似。
- 3–6 测白弹停下的半径和飞出红弹的切线方向。首版交叉点偏移，重估偏角、白弹显现和消退半径、后半段的密集弹间隔。Easy 的亮点较少，光环和自机特效干扰尤其明显。白弹叠在一起时只能看清外缘，分叉时序和第二轮起角仍有误差。
- 7–10 分开测锥形枪弹的逐排张角、十六向短列和两组五向旋臂。重看第二轮后修正弹簇开角、方向和蓝弹大小。朝向使用录像的近似角度，未与纸鹤路线重新联动。后续移动和瞄准变化是推演。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Hard | [BV1v88A65Eg6 · P3](https://www.bilibili.com/video/BV1v88A65Eg6/?p=3&t=4) | 4.833 | 172 | 66.0% | 28.6% |
| 2 | Lunatic | [BV1v88A65Eg6 · P3](https://www.bilibili.com/video/BV1v88A65Eg6/?p=3&t=4) | 4.833 | 172 | 65.7% | 34.0% |
| 3 | Easy | [BV1v88A65Eg6 · P5](https://www.bilibili.com/video/BV1v88A65Eg6/?p=5&t=5) | 5.567 | 223 | 35.6% | 2.4% |
| 4 | Normal | [BV1v88A65Eg6 · P5](https://www.bilibili.com/video/BV1v88A65Eg6/?p=5&t=5) | 5.567 | 191 | 70.2% | 22.4% |
| 5 | Hard | [BV1v88A65Eg6 · P5](https://www.bilibili.com/video/BV1v88A65Eg6/?p=5&t=5) | 5.567 | 167 | 69.8% | 26.6% |
| 6 | Lunatic | [BV1v88A65Eg6 · P5](https://www.bilibili.com/video/BV1v88A65Eg6/?p=5&t=5) | 5.567 | 216 | 63.2% | 40.3% |
| 7 | Easy | [BV1v88A65Eg6 · P7](https://www.bilibili.com/video/BV1v88A65Eg6/?p=7&t=6) | 6.033 | 212 | 56.9% | 11.2% |
| 8 | Normal | [BV1v88A65Eg6 · P7](https://www.bilibili.com/video/BV1v88A65Eg6/?p=7&t=6) | 6.033 | 180 | 62.5% | 22.8% |
| 9 | Hard | [BV1v88A65Eg6 · P7](https://www.bilibili.com/video/BV1v88A65Eg6/?p=7&t=6) | 6.033 | 194 | 72.0% | 24.5% |
| 10 | Lunatic | [BV1v88A65Eg6 · P7](https://www.bilibili.com/video/BV1v88A65Eg6/?p=7&t=6) | 6.033 | 194 | 86.1% | 55.3% |

## 2 面 · 铃瑚

- [第二面攻略](https://wikiwiki.jp/thk/%E7%B4%BA/2) 用于交叉核对各档弹种和走位特征。11–14 分别测量白色点弹的弯曲弹列和红色空心弹的下落。15–18 按中弹接触各圈的先后推开粒弹，沿场边反推散射。环上被中弹挡住的点位、撞击时的变形和极短轨迹为近似。
- 19–22 以九个花心、七个小环槽位拟合。散开后的方向是环上方位角的两倍，按各条射线采样估算速度。重叠或过早出界的点使用区间内的估计速度。Lunatic 的白光只作用于新一轮。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 11 | Easy | [BV1v88A65Eg6 · P10](https://www.bilibili.com/video/BV1v88A65Eg6/?p=10&t=5) | 5.700 | 132 | 50.8% | 5.6% |
| 12 | Normal | [BV1v88A65Eg6 · P10](https://www.bilibili.com/video/BV1v88A65Eg6/?p=10&t=5) | 5.700 | 132 | 43.6% | 10.7% |
| 13 | Hard | [BV1v88A65Eg6 · P10](https://www.bilibili.com/video/BV1v88A65Eg6/?p=10&t=5) | 5.700 | 132 | 65.1% | 14.5% |
| 14 | Lunatic | [BV1v88A65Eg6 · P10](https://www.bilibili.com/video/BV1v88A65Eg6/?p=10&t=5) | 5.700 | 132 | 66.2% | 18.8% |
| 15 | Easy | [BV1v88A65Eg6 · P12](https://www.bilibili.com/video/BV1v88A65Eg6/?p=12&t=5) | 5.167 | 249 | 83.3% | 2.1% |
| 16 | Normal | [BV1v88A65Eg6 · P12](https://www.bilibili.com/video/BV1v88A65Eg6/?p=12&t=5) | 5.167 | 252 | 84.9% | 40.8% |
| 17 | Hard | [BV1v88A65Eg6 · P12](https://www.bilibili.com/video/BV1v88A65Eg6/?p=12&t=5) | 5.167 | 279 | 83.1% | 45.1% |
| 18 | Lunatic | [BV1v88A65Eg6 · P12](https://www.bilibili.com/video/BV1v88A65Eg6/?p=12&t=5) | 5.300 | 280 | 78.6% | 48.3% |
| 19 | Easy | [BV1v88A65Eg6 · P14](https://www.bilibili.com/video/BV1v88A65Eg6/?p=14&t=5) | 5.933 | 219 | 91.7% | 25.2% |
| 20 | Normal | [BV1v88A65Eg6 · P14](https://www.bilibili.com/video/BV1v88A65Eg6/?p=14&t=5) | 5.933 | 219 | 87.9% | 38.2% |
| 21 | Hard | [BV1v88A65Eg6 · P14](https://www.bilibili.com/video/BV1v88A65Eg6/?p=14&t=5) | 5.933 | 219 | 94.1% | 44.0% |
| 22 | Lunatic | [BV1v88A65Eg6 · P14](https://www.bilibili.com/video/BV1v88A65Eg6/?p=14&t=5) | 5.933 | 238 | 90.7% | 37.6% |

## 3 面 · 哆来咪

- [第三面攻略](https://wikiwiki.jp/thk/%E7%B4%BA/3) 与四视窗实机对读。23–26 从红米弹的直线轨迹反推半圆和整圆上的出弹点。27–34 先拟合展开期，再量加速段。蓝弧左右独立偏转，黄圈用两组转向刻画内外层。遮挡处的数量和下一轮圆心是估计值。
- 35–38 按每束光线的方向、偏心距、前端与尾端经过边界的时刻拟合，底边与侧边分开处理。反射过渡、碰角、蓝弹被遮挡后的方向是近似。Hard 与 Lunatic 的返弹采用片中方位，纸鹤沿独立路线行进。
- 39–42 以暗心、两侧及两端轮廓作候选，生命环、文字、环与环之间的暗隙仍会干扰测量。复核不同弹龄的位移后，给 Hard 蓝弹与 Lunatic 蓝、紫两组补入约晚十帧的后列。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 23 | Easy | [BV1v88A65Eg6 · P16](https://www.bilibili.com/video/BV1v88A65Eg6/?p=16&t=6) | 6.067 | 184 | 74.1% | 5.2% |
| 24 | Normal | [BV1v88A65Eg6 · P16](https://www.bilibili.com/video/BV1v88A65Eg6/?p=16&t=6) | 6.067 | 184 | 83.7% | 10.5% |
| 25 | Hard | [BV1v88A65Eg6 · P16](https://www.bilibili.com/video/BV1v88A65Eg6/?p=16&t=6) | 6.067 | 184 | 85.9% | 15.4% |
| 26 | Lunatic | [BV1v88A65Eg6 · P16](https://www.bilibili.com/video/BV1v88A65Eg6/?p=16&t=6) | 6.067 | 184 | 90.6% | 17.1% |
| 27 | Easy | [BV1v88A65Eg6 · P18](https://www.bilibili.com/video/BV1v88A65Eg6/?p=18&t=6) | 6.267 | 171 | 84.2% | 4.3% |
| 28 | Normal | [BV1v88A65Eg6 · P18](https://www.bilibili.com/video/BV1v88A65Eg6/?p=18&t=6) | 6.267 | 171 | 88.9% | 18.6% |
| 29 | Hard | [BV1v88A65Eg6 · P18](https://www.bilibili.com/video/BV1v88A65Eg6/?p=18&t=6) | 6.267 | 186 | 92.8% | 34.4% |
| 30 | Lunatic | [BV1v88A65Eg6 · P18](https://www.bilibili.com/video/BV1v88A65Eg6/?p=18&t=6) | 6.267 | 186 | 94.8% | 52.8% |
| 31 | Easy | [BV1v88A65Eg6 · P20](https://www.bilibili.com/video/BV1v88A65Eg6/?p=20&t=6) | 6.267 | 158 | 99.5% | 27.1% |
| 32 | Normal | [BV1v88A65Eg6 · P20](https://www.bilibili.com/video/BV1v88A65Eg6/?p=20&t=6) | 6.267 | 158 | 99.7% | 36.3% |
| 33 | Hard | [BV1v88A65Eg6 · P20](https://www.bilibili.com/video/BV1v88A65Eg6/?p=20&t=6) | 6.267 | 158 | 99.6% | 52.6% |
| 34 | Lunatic | [BV1v88A65Eg6 · P20](https://www.bilibili.com/video/BV1v88A65Eg6/?p=20&t=6) | 6.267 | 158 | 99.0% | 67.0% |
| 35 | Easy | [BV1v88A65Eg6 · P22](https://www.bilibili.com/video/BV1v88A65Eg6/?p=22&t=6) | 6.100 | 274 | 91.2% | 30.5% |
| 36 | Normal | [BV1v88A65Eg6 · P22](https://www.bilibili.com/video/BV1v88A65Eg6/?p=22&t=6) | 6.100 | 274 | 90.7% | 38.5% |
| 37 | Hard | [BV1v88A65Eg6 · P22](https://www.bilibili.com/video/BV1v88A65Eg6/?p=22&t=6) | 6.100 | 274 | 93.5% | 35.1% |
| 38 | Lunatic | [BV1v88A65Eg6 · P22](https://www.bilibili.com/video/BV1v88A65Eg6/?p=22&t=6) | 6.100 | 305 | 93.9% | 35.0% |
| 39 | Easy | [BV1v88A65Eg6 · P23](https://www.bilibili.com/video/BV1v88A65Eg6/?p=23&t=6) | 6.267 | 264 | 66.0% | 14.6% |
| 40 | Normal | [BV1v88A65Eg6 · P23](https://www.bilibili.com/video/BV1v88A65Eg6/?p=23&t=6) | 6.267 | 264 | 65.3% | 19.7% |
| 41 | Hard | [BV1v88A65Eg6 · P23](https://www.bilibili.com/video/BV1v88A65Eg6/?p=23&t=6) | 6.267 | 264 | 67.7% | 26.8% |
| 42 | Lunatic | [BV1v88A65Eg6 · P23](https://www.bilibili.com/video/BV1v88A65Eg6/?p=23&t=6) | 6.267 | 264 | 67.9% | 30.6% |

## 4 面 · 稀神探女

- [第四面攻略](https://wikiwiki.jp/thk/%E7%B4%BA/4) 用于核对机雷、札弹及光线机制。乌合系列按列测量上抛、减速和转向，瞄准方向参考原片自机。双重咒后排和被前排遮挡的部分按相邻列推算。
- 机雷通过五个旋转亮点推算中心与航向，消失后的小弹方向在重叠处为估计。记录的是未主动击破的走法，未展示 Lunatic 主动击破时的五向反击。弹冠按约 137.5° 的相邻出射角、分段发射间隔和加速度展开，正面击破范围按原片估算。二次比对调整了金札的散开位置与角度，Lunatic 改为较宽的五向。
- 白鹭按每次发射时的敌机位置画平行光线和外侧斜束，第二程左右反转。复看后收窄了束尖。光束计数按高亮线体像素，重叠使错时对照偏高。敌机每次折返的横坐标和光尾脱离时间为拟合值。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 43 | Easy | [BV1v88A65Eg6 · P26](https://www.bilibili.com/video/BV1v88A65Eg6/?p=26&t=5) | 5.767 | 177 | 30.0% | 6.5% |
| 44 | Normal | [BV1v88A65Eg6 · P26](https://www.bilibili.com/video/BV1v88A65Eg6/?p=26&t=5) | 5.767 | 177 | 39.6% | 11.8% |
| 45 | Hard | [BV1v88A65Eg6 · P26](https://www.bilibili.com/video/BV1v88A65Eg6/?p=26&t=5) | 5.767 | 177 | 34.6% | 12.9% |
| 46 | Lunatic | [BV1v88A65Eg6 · P26](https://www.bilibili.com/video/BV1v88A65Eg6/?p=26&t=5) | 5.767 | 220 | 42.9% | 16.4% |
| 47 | Easy | [BV1v88A65Eg6 · P28](https://www.bilibili.com/video/BV1v88A65Eg6/?p=28&t=5) | 5.767 | 345 | 82.7% | 2.7% |
| 48 | Normal | [BV1v88A65Eg6 · P28](https://www.bilibili.com/video/BV1v88A65Eg6/?p=28&t=5) | 5.767 | 345 | 33.1% | 9.6% |
| 49 | Hard | [BV1v88A65Eg6 · P28](https://www.bilibili.com/video/BV1v88A65Eg6/?p=28&t=5) | 5.767 | 345 | 33.5% | 11.2% |
| 50 | Lunatic | [BV1v88A65Eg6 · P28](https://www.bilibili.com/video/BV1v88A65Eg6/?p=28&t=5) | 5.767 | 345 | 34.4% | 11.8% |
| 51 | Easy | [BV1v88A65Eg6 · P30](https://www.bilibili.com/video/BV1v88A65Eg6/?p=30&t=3) | 3.167 | 280 | 63.2% | 0.5% |
| 52 | Normal | [BV1v88A65Eg6 · P30](https://www.bilibili.com/video/BV1v88A65Eg6/?p=30&t=3) | 3.167 | 203 | 62.1% | 2.6% |
| 53 | Hard | [BV1v88A65Eg6 · P30](https://www.bilibili.com/video/BV1v88A65Eg6/?p=30&t=3) | 3.167 | 191 | 60.9% | 3.5% |
| 54 | Lunatic | [BV1v88A65Eg6 · P30](https://www.bilibili.com/video/BV1v88A65Eg6/?p=30&t=3) | 3.167 | 155 | 44.3% | 4.7% |
| 55 | Easy | [BV1v88A65Eg6 · P31](https://www.bilibili.com/video/BV1v88A65Eg6/?p=31&t=6) | 6.067 | 220 | 85.2% | 58.4% |
| 56 | Normal | [BV1v88A65Eg6 · P31](https://www.bilibili.com/video/BV1v88A65Eg6/?p=31&t=6) | 6.067 | 220 | 84.9% | 49.9% |
| 57 | Hard | [BV1v88A65Eg6 · P31](https://www.bilibili.com/video/BV1v88A65Eg6/?p=31&t=5) | 5.733 | 200 | 86.9% | 48.3% |
| 58 | Lunatic | [BV1v88A65Eg6 · P31](https://www.bilibili.com/video/BV1v88A65Eg6/?p=31&t=5) | 5.733 | 160 | 79.7% | 51.2% |

## 5 面 · 克劳恩皮丝

- [第五面攻略](https://wikiwiki.jp/thk/%E7%B4%BA/5) 用于核对转向、激光间距、擦弹及耐久机制。59–62、75–78 为耐久节选，显示本站演示的剩余秒数。月面在移动中拦截子弹，拦截时间沿单颗轨迹计算。开场分别是 4、8、10、12 列红玉，Hard 和 Lunatic 的白星改为 32 向，Hard 的红玉起始角另有偏移。低难度星雨按竖直轨迹测量，交叠时可能漏检或合并。
- 横向光束按中心高度、横移速度、长度和发射顺序拆分。63–66 的光头每帧横移 12 个观测单位，检查中单独核验这一速度。复看后延长了光尾，修正扫出的细星尺寸。71–74 另用左右交替的两组短束。光束覆盖包含沿线采样，不能代表星弹的命中率。
- 67–70 按六波测量亮环相位，Normal 以上另测底部擦弹后落后的小段，引导纸鹤交替从两侧穿过。减速取自原片局部观测，没有实时碰撞反馈。Easy 选段以直接穿隙为主。末组耐久按三月公转和绕场中心的双层轨迹，测量发射间隔和 18、23、23、26 向紫玉相位。后段间隔取近似下限，月亮越界时的发射角可靠性较低。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 59 | Easy | [BV1v88A65Eg6 · P33](https://www.bilibili.com/video/BV1v88A65Eg6/?p=33&t=4) | 4.533 | 520 | 54.3% | 6.8% |
| 60 | Normal | [BV1v88A65Eg6 · P33](https://www.bilibili.com/video/BV1v88A65Eg6/?p=33&t=4) | 4.567 | 520 | 58.7% | 10.4% |
| 61 | Hard | [BV1v88A65Eg6 · P33](https://www.bilibili.com/video/BV1v88A65Eg6/?p=33&t=4) | 4.533 | 520 | 68.8% | 13.2% |
| 62 | Lunatic | [BV1v88A65Eg6 · P33](https://www.bilibili.com/video/BV1v88A65Eg6/?p=33&t=4) | 4.567 | 520 | 72.8% | 14.4% |
| 63 | Easy | [BV1v88A65Eg6 · P35](https://www.bilibili.com/video/BV1v88A65Eg6/?p=35&t=5) | 5.633 | 375 | 96.0% | 4.3% |
| 64 | Normal | [BV1v88A65Eg6 · P35](https://www.bilibili.com/video/BV1v88A65Eg6/?p=35&t=5) | 5.633 | 375 | 93.4% | 7.0% |
| 65 | Hard | [BV1v88A65Eg6 · P35](https://www.bilibili.com/video/BV1v88A65Eg6/?p=35&t=5) | 5.633 | 375 | 95.0% | 38.1% |
| 66 | Lunatic | [BV1v88A65Eg6 · P35](https://www.bilibili.com/video/BV1v88A65Eg6/?p=35&t=5) | 5.633 | 375 | 93.9% | 38.2% |
| 67 | Easy | [BV1v88A65Eg6 · P37](https://www.bilibili.com/video/BV1v88A65Eg6/?p=37&t=5) | 5.367 | 440 | 65.6% | 0.6% |
| 68 | Normal | [BV1v88A65Eg6 · P37](https://www.bilibili.com/video/BV1v88A65Eg6/?p=37&t=5) | 5.367 | 440 | 60.6% | 1.1% |
| 69 | Hard | [BV1v88A65Eg6 · P37](https://www.bilibili.com/video/BV1v88A65Eg6/?p=37&t=5) | 5.367 | 440 | 66.7% | 0.8% |
| 70 | Lunatic | [BV1v88A65Eg6 · P37](https://www.bilibili.com/video/BV1v88A65Eg6/?p=37&t=5) | 5.367 | 440 | 65.2% | 1.5% |
| 71 | Easy | [BV1v88A65Eg6 · P38](https://www.bilibili.com/video/BV1v88A65Eg6/?p=38&t=5) | 5.633 | 495 | 96.8% | 1.2% |
| 72 | Normal | [BV1v88A65Eg6 · P38](https://www.bilibili.com/video/BV1v88A65Eg6/?p=38&t=5) | 5.633 | 495 | 97.5% | 12.7% |
| 73 | Hard | [BV1v88A65Eg6 · P38](https://www.bilibili.com/video/BV1v88A65Eg6/?p=38&t=5) | 5.633 | 495 | 97.7% | 13.1% |
| 74 | Lunatic | [BV1v88A65Eg6 · P38](https://www.bilibili.com/video/BV1v88A65Eg6/?p=38&t=5) | 5.633 | 495 | 97.6% | 15.9% |
| 75 | Easy | [BV1v88A65Eg6 · P39](https://www.bilibili.com/video/BV1v88A65Eg6/?p=39&t=3) | 3.667 | 650 | 72.9% | 0.9% |
| 76 | Normal | [BV1v88A65Eg6 · P39](https://www.bilibili.com/video/BV1v88A65Eg6/?p=39&t=3) | 3.667 | 650 | 65.5% | 1.8% |
| 77 | Hard | [BV1v88A65Eg6 · P39](https://www.bilibili.com/video/BV1v88A65Eg6/?p=39&t=3) | 3.633 | 650 | 73.1% | 1.9% |
| 78 | Lunatic | [BV1v88A65Eg6 · P39](https://www.bilibili.com/video/BV1v88A65Eg6/?p=39&t=3) | 3.700 | 650 | 78.0% | 3.6% |

## 6 面 · 纯狐

- [第六面攻略](https://wikiwiki.jp/thk/%E7%B4%BA/6)和 P41–P50 的四难度分屏。79–82 按两轮展开测光玉和光束的相位差，蓝色组每排分别为 48、96、108、112 路。复看后补了光束两端的亮晕。
- 83–86 以录像落点为准，对照下壁、上壁和两侧开花的时序，分开绘制预警、内弧、外弧和直束。复看后消除弧光接头处的亮点。散弹以可追踪的弹心拟合，闪光、遮挡、压缩和出界会造成漏测，后续重复首轮落点。
- 87–90 追踪两轮独立光玉，按颜色和位置连接遮挡前后的观测点。控制点间用三次曲线。二次复核时调整了用于对照的拖尾比例。较长遮挡会留下短轨迹或缺弹，延伸段沿用前面测到的分布。
- 91–94 分别测同心环的起角与密度。前两档每包五圈，后两档七圈，连续两圈错开半格。95–98 按一束卷曲光线的半径和角度拟合，逐波反转，再叠加与中心相距约 45 个测量单位的收束直线。高难度外放段另测曲线。复核后调了重叠亮度和消退时间。光束边沿、急弯和亮度变化为近似。
- 99–102 为耐久节选。红圈每组 10、22、26、22 发。Lunatic 追加 11 枚蓝玉，晚约半秒转向，加速度约为红玉的两倍。按每轮中心和弹道会聚点规划纸鹤路径，不与原片自机逐帧等同。第 19、20 组末段转向用相邻圆心估计。
- 103–106 原片接近一分钟，前 200 帧为连续首段。后续三层在演示第 200、410、620 帧左右提前加入，不加速弹体。紫玉在原片第 489、493、505、504 帧，蓝玉在第 858、872、871、872 帧，固定 24 路长粒弹在第 1281、1294、1300、1312 帧附近出现。按各层时间偏移另作亮度抽检和并排复看，重调了玉弹和长粒弹。随机出弹源以同局观测拟合，少数缺测波沿用较早波次，四层同时出现的组合与原片有差别。用 `--sample .6,940@478,1394@720 104` 可复查第二档开场、蓝玉和长粒弹。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 79 | Easy | [BV1v88A65Eg6 · P41](https://www.bilibili.com/video/BV1v88A65Eg6/?p=41&t=6) | 6.667 | 580 | 70.6% | 20.3% |
| 80 | Normal | [BV1v88A65Eg6 · P41](https://www.bilibili.com/video/BV1v88A65Eg6/?p=41&t=6) | 6.667 | 580 | 75.7% | 27.4% |
| 81 | Hard | [BV1v88A65Eg6 · P41](https://www.bilibili.com/video/BV1v88A65Eg6/?p=41&t=6) | 6.667 | 580 | 80.6% | 29.0% |
| 82 | Lunatic | [BV1v88A65Eg6 · P41](https://www.bilibili.com/video/BV1v88A65Eg6/?p=41&t=6) | 6.667 | 580 | 79.7% | 28.4% |
| 83 | Easy | [BV1v88A65Eg6 · P43](https://www.bilibili.com/video/BV1v88A65Eg6/?p=43&t=5) | 5.833 | 350 | 57.5% | 28.6% |
| 84 | Normal | [BV1v88A65Eg6 · P43](https://www.bilibili.com/video/BV1v88A65Eg6/?p=43&t=5) | 5.833 | 350 | 59.5% | 30.1% |
| 85 | Hard | [BV1v88A65Eg6 · P43](https://www.bilibili.com/video/BV1v88A65Eg6/?p=43&t=5) | 5.833 | 350 | 65.2% | 35.0% |
| 86 | Lunatic | [BV1v88A65Eg6 · P43](https://www.bilibili.com/video/BV1v88A65Eg6/?p=43&t=5) | 5.833 | 350 | 68.2% | 36.7% |
| 87 | Easy | [BV1v88A65Eg6 · P45](https://www.bilibili.com/video/BV1v88A65Eg6/?p=45&t=6) | 6.433 | 650 | 95.8% | 5.9% |
| 88 | Normal | [BV1v88A65Eg6 · P45](https://www.bilibili.com/video/BV1v88A65Eg6/?p=45&t=6) | 6.433 | 650 | 94.7% | 8.3% |
| 89 | Hard | [BV1v88A65Eg6 · P45](https://www.bilibili.com/video/BV1v88A65Eg6/?p=45&t=6) | 6.533 | 690 | 88.1% | 4.4% |
| 90 | Lunatic | [BV1v88A65Eg6 · P45](https://www.bilibili.com/video/BV1v88A65Eg6/?p=45&t=6) | 6.533 | 690 | 88.4% | 5.2% |
| 91 | Easy | [BV1v88A65Eg6 · P47](https://www.bilibili.com/video/BV1v88A65Eg6/?p=47&t=6) | 6.033 | 735 | 95.0% | 25.9% |
| 92 | Normal | [BV1v88A65Eg6 · P47](https://www.bilibili.com/video/BV1v88A65Eg6/?p=47&t=6) | 6.033 | 735 | 94.5% | 31.8% |
| 93 | Hard | [BV1v88A65Eg6 · P47](https://www.bilibili.com/video/BV1v88A65Eg6/?p=47&t=6) | 6.033 | 735 | 95.7% | 39.1% |
| 94 | Lunatic | [BV1v88A65Eg6 · P47](https://www.bilibili.com/video/BV1v88A65Eg6/?p=47&t=6) | 6.033 | 735 | 95.7% | 40.4% |
| 95 | Easy | [BV1v88A65Eg6 · P48](https://www.bilibili.com/video/BV1v88A65Eg6/?p=48&t=5) | 5.667 | 660 | 90.8% | 69.9% |
| 96 | Normal | [BV1v88A65Eg6 · P48](https://www.bilibili.com/video/BV1v88A65Eg6/?p=48&t=5) | 5.667 | 660 | 93.6% | 74.2% |
| 97 | Hard | [BV1v88A65Eg6 · P48](https://www.bilibili.com/video/BV1v88A65Eg6/?p=48&t=5) | 5.667 | 660 | 95.1% | 76.2% |
| 98 | Lunatic | [BV1v88A65Eg6 · P48](https://www.bilibili.com/video/BV1v88A65Eg6/?p=48&t=5) | 5.667 | 660 | 88.5% | 70.8% |
| 99 | Easy | [BV1v88A65Eg6 · P49](https://www.bilibili.com/video/BV1v88A65Eg6/?p=49&t=3) | 3.267 | 796 | 56.1% | 3.9% |
| 100 | Normal | [BV1v88A65Eg6 · P49](https://www.bilibili.com/video/BV1v88A65Eg6/?p=49&t=3) | 3.267 | 796 | 56.1% | 6.1% |
| 101 | Hard | [BV1v88A65Eg6 · P49](https://www.bilibili.com/video/BV1v88A65Eg6/?p=49&t=3) | 3.267 | 796 | 76.8% | 8.7% |
| 102 | Lunatic | [BV1v88A65Eg6 · P49](https://www.bilibili.com/video/BV1v88A65Eg6/?p=49&t=3) | 3.267 | 796 | 75.4% | 9.8% |
| 103 | Easy | [BV1v88A65Eg6 · P50](https://www.bilibili.com/video/BV1v88A65Eg6/?p=50&t=3) | 3.067 | 200 | 55.1% | 2.7% |
| 104 | Normal | [BV1v88A65Eg6 · P50](https://www.bilibili.com/video/BV1v88A65Eg6/?p=50&t=3) | 3.067 | 200 | 47.1% | 4.6% |
| 105 | Hard | [BV1v88A65Eg6 · P50](https://www.bilibili.com/video/BV1v88A65Eg6/?p=50&t=3) | 3.067 | 200 | 66.2% | 4.8% |
| 106 | Lunatic | [BV1v88A65Eg6 · P50](https://www.bilibili.com/video/BV1v88A65Eg6/?p=50&t=3) | 3.067 | 200 | 78.3% | 18.1% |

## Extra 道中 · 哆来咪

- [Extra 攻略](https://wikiwiki.jp/thk/%E7%B4%BA/EX) 和 [菅牧典- 的全符卡录像](https://www.bilibili.com/video/BV1vv411h7r5/)。Extra 为单画面，按实际解码时间戳定位。各卡独立选取可见的施放段，切入、击破和遮挡处不做完整性承诺。
- 107 通过红心跟踪蝶弹，按速度和拟合误差剔除自机火力，近似为同一列平行的直线。补浅色蝶翼，二次检查修补延伸时两轮之间的断档。画外起点和重叠较多的中部会有缺弹。
- 108 拟合 32 路中玉的收紧节奏和出场角度。彩色心弹用九列 V 形队列和独立加速时钟。二次检查调小心弹，补齐延伸末尾的白玉。心弹最末段速度取平滑上限，白玉脱离中心前的转角为估算。
- 109 追踪红光弹源，测得在约六秒内沿圆周顺时针移动一圈。综合沿途亮度估计每组三发的朝向。复查后调米粒边色。严重遮挡处角度有误差。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 107 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=737) | 737.767 | 474 | 63.5% | 4.1% |
| 108 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=759) | 759.767 | 541 | 60.7% | 12.6% |
| 109 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=785) | 785.300 | 545 | 87.0% | 32.7% |

## Extra 关底 · 赫卡提亚和纯狐

- 同一份 [Extra 录像](https://www.bilibili.com/video/BV1vv411h7r5/) 和 [攻略](https://wikiwiki.jp/thk/%E7%B4%BA/EX)。编号按站内关底分组。113、117 由纯狐出场，119 在左右两个位置分别画赫卡提亚和纯狐。异界、地球、月亮的造型按本站角色图配色区分。
- 110 把场地转成极坐标，分别测去程、折返和第二次向外展开。首版八条臂的缺口同时出现，复核后改为相邻错开约三帧。111 测左右上升的火焰及转向点，第三对光束交叠处手动校正。112 逐圈估计 48 路星弹的发射位置和相位，再按触壁位置切换成反射光束，调弱过亮的尖端。底边不反射。
- 113 追踪同一束中不同速度的长弹。最慢两列穿过圆心反向运动。纸鹤尽量跟随各次发射对应的位置，后段沿用测得的发射间隔变化，转角为估算。
- 114 由相隔 690 帧的两次起手确认一轮约 23 秒。八臂顺转和十六列逆转单独测量。放大后把外圈短线改为并排三颗火焰，重排四排和两排之间的断口。中心强光、外圈短线宽度和切换处的曲率有误差。115 上升的火焰按镜像对拟合，下降光束和星环分开测量。中央重叠处的部分高度和速度为估算。
- 116 独立设置三轮月亮的碰壁点和释放时刻，停止前后做短暂缓动。表中只计算下落的星弹，月面轮廓另作对照。画面遮挡会漏测星弹和个别月亮的折点。117 从中玉清晰的时段反推十圈的圆心、起角和起始时刻。六十一颗重叠时显示强光，再逐渐露出蓝边。
- 118 为三色耐久节选。蓝色段的连续对照片段在下表。绿、红两段分别用本地场地序列第 856、1838 帧作为演示时钟的零点，按原速提前引入。绿色三角根据录像位置出现，纸鹤在预告时绕行，红色段回到中间。心弹破碎的亮度和形状为近似。蓝色预告、心弹碎光、背景会干扰候选亮点检测。复看可用 `--sample .2,.7,1259@403,1345@489,2517@679,2623@785 118`。
- 119 选取后一次尝试中瞄准纯狐的路线。左侧五路苦无每轮偏转约四度。右侧每圈九十发，逐圈测起角。首版匀速在圆心和场边有偏差，改为按三段的半径变化分别拟合减速曲线。延伸段略过中间七个间隔共 315 帧，保留左侧苦无的相位，右侧后期的间隔由 45 帧缩为 30 帧。未模拟另一种集火目标。复看用 `--sample .1,.37,.67,2010@683,2057@730,2140@813 119`。
- 用 `python scripts/th15/measure-extra.py 目录` 单独检查后移时钟的区间。这里从**模拟中心向录像亮点**查询，和下表的统计方向相反。118 的绿色段、红色段和 119 加快后，附近 6 像素内有亮点的比例依次为 65.4%、55.7%、70.0%，错开 21 帧取较高值为 6.9%、14.4%、13.5%。未区分特效，不能作为逐弹正确率。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 110 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=816) | 816.433 | 604 | 65.3% | 22.4% |
| 111 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=846) | 846.500 | 539 | 66.9% | 22.2% |
| 112 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=869) | 869.533 | 552 | 92.8% | 19.2% |
| 113 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=892) | 892.833 | 677 | 90.2% | 25.8% |
| 114 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=921) | 921.200 | 750 | 62.2% | 18.8% |
| 115 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=971) | 971.233 | 798 | 67.3% | 14.1% |
| 116 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=1016) | 1016.033 | 808 | 91.1% | 3.9% |
| 117 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=1056) | 1056.133 | 811 | 69.6% | 0.9% |
| 118 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=1090) | 1090.300 | 250 | 31.5% | 2.0% |
| 119 | Extra | [BV1vv411h7r5 · P1](https://www.bilibili.com/video/BV1vv411h7r5/?p=1&t=1212) | 1212.733 | 584 | 69.5% | 9.4% |
