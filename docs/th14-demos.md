# 《辉针城》弹道图解对照记录

每段 30 秒，弹道按连续时间计算。纸鹤路线、判定范围、延伸段的瞄准和收取时刻由本站设定。原片取样区间按解码时间戳标注，可以在页面上逐帧前进或跳转至对应难度的实机。人物按站内立绘绘制，场景使用站内关卡背景。

在 384 × 448 场地上，以半分辨率定位鳞片、光点与线段。表中「同帧」为距模拟弹心或光束采样点 6 个场地像素以内的实机候选点占比。「错时」取前移、后移各 21 个解码帧后较高的占比。光效、重叠、实机自机火力及录像压缩都会影响定位，尤其是光柱交叉和敌机附近。同一个模拟点可以匹配多个候选，取样和拟合使用同一段资料。该值只反映局部对齐程度，不能换算成还原度。

## 复核方法

- `node scripts/th14/check.mjs` 从站点发布的二进制文件复查摘要、帧序、运动连续性及纸鹤路线。运动采样为 120 Hz，覆盖收取前的延伸段。
- `python scripts/th14/check-render.py --site https://gensokyo.robertji.com` 在桌面浏览器逐档检查卡片、精灵、演示控件、来源、逐帧步进和文件摘要，在手机尺寸下抽查分享链接和画幅。
- 本地校准依赖 Python、NumPy、SciPy、OpenCV、Playwright 和 Node 24。按 `windows.py` 准备含指定时间段的 `field编号.npy` 与 `ts编号.npy`，前者为 192 × 224 的 BGR 数组，后者为实机秒数。依次运行 `scripts/th14/` 中的 `calibrate.py`、`build.mjs`、`check.mjs` 和 `score.py`，参数均为观测目录和编号列表。`check-render.py --frames 目录 --sample .2,.4,.6,.8 编号` 并排检查实机和网站绘图。网站只含几何系数、路线、时间戳及外链。

当前共 120 档、43277 帧。各档等权的同帧候选点覆盖为 71.7%，错时对照为 15.8%。

## 弹幕规律

以下编号按出弹规律修正过。表中这些编号的覆盖率来自修正前的版本。

- No.19–22：红针每 50.5 帧一轮，蓝弹每 177 帧洒一次，两者不同拍。红针瞄准的位置由各个头射出的方向交汇反推，路线会经过那里。漏数的蓝弹取两颗已测弹的中间方向补足。
- No.23–26：光线长 60 个单位，沿抛物线轻微弯曲。红针落点由录像读出。
- No.27–28：每颗红牙飞出时甩下两粒米弹，方向随机，速度为 2。
- No.29–32：两轮一组，左右各一次。Triangle 每组 275 帧，Star 每组 315 帧。Star 的白弹重叠，另补一批方向随机的红弹。
- No.33–36：白弹停住约 45 帧后转红散开。
- No.37–40：第一轮从右上角起步，之后每轮从场地中间起步，左右逐轮对调。回到中间后每 5 帧放一波环弹，共 6、6、8、9 波，每波快慢两圈，为 8、12、16、16 路。
- No.56：扇面先朝下停一秒，之后匀速逆时针转，约 86 帧一圈。
- No.65–68：散弹在重叠处漏数，按同一段时间和同一张角随机补足。

## 一面 · 琪露诺与若鹭姬

[一面攻略](https://wikiwiki.jp/thk/%E8%BC%9D/1)和逐档实机用于核对各层出弹。冰符按八向、分层减速、半轮移动与反向旋转拟合。第二轮复查调整了水色扇列的起步与转折，转弯后的散布仍为近似。

「尾鳍拍击」取正反两次螺线，分别拟合外散角和速度。复查补上反卷时快鳞的滞后。「鳞波」各色从移动源依次留下，在加速前保持微小漂移。复查重新拟合了高难度多层相交的位置，颜色检测排除了未出现的弹层和背景蓝光。延伸时的换位、随机发射方向和间隔为示意。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 1 | Hard | [0:53.000](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=9&t=53) | 10.00 | 300 | 63274 | 91.0% | 10.1% |
| 2 | Lunatic | [0:58.933](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=58) | 9.40 | 282 | 61113 | 83.6% | 12.4% |
| 3 | Easy | [1:54.091](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=114) | 10.37 | 311 | 17738 | 63.7% | 2.2% |
| 4 | Normal | [0:17.523](https://www.bilibili.com/video/BV1us411P7sY/?p=58&t=17) | 11.00 | 275 | 17553 | 72.3% | 3.0% |
| 5 | Hard | [1:50.100](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=9&t=110) | 10.80 | 324 | 27283 | 73.0% | 4.9% |
| 6 | Lunatic | [2:02.967](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=122) | 10.63 | 319 | 31707 | 70.1% | 8.1% |
| 7 | Easy | [2:25.024](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=145) | 7.27 | 218 | 8206 | 99.5% | 16.9% |
| 8 | Normal | [0:42.723](https://www.bilibili.com/video/BV1us411P7sY/?p=58&t=42) | 7.32 | 183 | 11710 | 96.6% | 15.1% |
| 9 | Hard | [2:22.500](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=9&t=142) | 7.03 | 211 | 16360 | 85.0% | 19.1% |
| 10 | Lunatic | [2:46.367](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=166) | 6.13 | 184 | 14465 | 72.4% | 23.9% |

## 二面 · 赤蛮奇

[二面攻略](https://wikiwiki.jp/thk/%E8%BC%9D/2)用于确认飞头数、光线方向数和移动方式。11–14 在蓝鳞停顿时回推圆心与相位，复看调整了最高难度的半径和加速段。15–18 分开测量围绕本体的放射光线和追击飞头，调整了光带接缝以及本体与飞头的遮挡顺序。实机中追击轨迹会随自机改变。

19–22 按每个飞头分别估计两束平行光的瞄准角，以及蓝玉从上扬转为下落的加速度。20 的实机有部分飞头被击破，图解保留五个发射点，被遮挡的方向用邻近光线的交点估计。19 在第四次齐射附近收取，最后一次瞄准用前三次位置推算。23–26 分开拟合本体位移、各方向光带的弯曲与飞头三角路线。复查调整了 Normal 换位间距、光带末端和加速换向。高密度时相邻轨迹接近，斜射角、远端曲率与收尾转向是近似值。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 11 | Easy | [3:48.357](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=228) | 10.07 | 302 | 29374 | 52.1% | 33.0% |
| 12 | Normal | [3:55.023](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=57&t=235) | 10.03 | 301 | 35610 | 70.4% | 41.7% |
| 13 | Hard | [3:45.167](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=9&t=225) | 9.40 | 282 | 38490 | 79.5% | 43.2% |
| 14 | Lunatic | [4:14.500](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=254) | 8.27 | 248 | 39763 | 83.8% | 37.8% |
| 15 | Easy | [5:08.624](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=308) | 10.37 | 311 | 52521 | 57.1% | 14.3% |
| 16 | Normal | [5:26.023](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=57&t=326) | 8.27 | 248 | 49770 | 62.1% | 14.2% |
| 17 | Hard | [5:04.633](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=9&t=304) | 9.20 | 276 | 89653 | 79.0% | 25.8% |
| 18 | Lunatic | [5:25.967](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=325) | 9.13 | 274 | 86607 | 94.0% | 17.8% |
| 19 | Easy | [5:55.600](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=355) | 6.20 | 186 | 10718 | 80.9% | 14.0% |
| 20 | Normal | [1:16.363](https://www.bilibili.com/video/BV1us411P7sY/?p=59&t=76) | 7.04 | 176 | 16193 | 74.0% | 17.0% |
| 21 | Hard | [5:41.200](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=9&t=341) | 7.60 | 228 | 35300 | 70.9% | 17.3% |
| 22 | Lunatic | [5:53.633](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=353) | 7.53 | 226 | 34712 | 77.8% | 20.6% |
| 23 | Easy | [5:54.657](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=354) | 9.80 | 294 | 78527 | 79.8% | 53.7% |
| 24 | Normal | [1:49.843](https://www.bilibili.com/video/BV1us411P7sY/?p=59&t=109) | 9.64 | 241 | 78762 | 68.4% | 52.4% |
| 25 | Hard | [5:39.200](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=339) | 9.73 | 292 | 156222 | 82.3% | 64.4% |
| 26 | Lunatic | [6:13.400](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=373) | 9.80 | 294 | 157903 | 84.4% | 76.3% |

## 三面 · 今泉影狼

[三面攻略](https://wikiwiki.jp/thk/%E8%BC%9D/3)用于核对三角形、星形的折返方式、交替转向和两角出弹。27–28 分开测量预告扇面、红色快弹和滞后的细针，细针从观测直线反推至散射区。29–32 分别对照白玉回退、停顿、偏转与红弹离开时的速度，复看增加了转红前的独立弧段。白玉重叠区、变身闪光遮挡区用相邻弹列估计，红玉散布无法唯一确定。

33–36 对照正反两轮。第一版出现多条轨迹跟踪同一个红点，复查增加了同帧候选的排重，合并成白光的中央区域按亮区密度估计。37–40 用两圈大玉及其炸开位置拟合红弹，另取左、右下角弧线和中央散射。Easy 的角落弹被消去，辅以[另一段 Easy 实机](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=647)。影狼经过时用短距离近似消弹。图解延伸段沿用同一组运动方程，换位、长时间保留的弹量和随机方向会有差别。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 27 | Hard | [7:05.934](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=425) | 8.47 | 254 | 16912 | 63.7% | 9.3% |
| 28 | Lunatic | [7:41.800](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=461) | 8.37 | 251 | 24516 | 65.8% | 13.6% |
| 29 | Easy | [9:31.867](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=571) | 6.07 | 182 | 4767 | 52.4% | 6.6% |
| 30 | Normal | [9:47.990](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=57&t=587) | 6.07 | 182 | 10366 | 63.8% | 7.5% |
| 31 | Hard | [8:31.667](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=511) | 6.73 | 202 | 16161 | 52.7% | 9.0% |
| 32 | Lunatic | [9:09.000](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=549) | 6.73 | 202 | 18001 | 59.1% | 12.5% |
| 33 | Easy | [9:19.624](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=559) | 10.80 | 324 | 15247 | 65.9% | 9.2% |
| 34 | Normal | [1:29.363](https://www.bilibili.com/video/BV1us411P7sY/?p=60&t=89) | 11.28 | 282 | 18636 | 68.1% | 10.7% |
| 35 | Hard | [9:02.267](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=542) | 11.20 | 336 | 18141 | 62.7% | 9.8% |
| 36 | Lunatic | [9:49.167](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=589) | 11.00 | 330 | 15810 | 65.9% | 10.0% |
| 37 | Easy | [9:47.424](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=587) | 13.70 | 411 | 12768 | 57.9% | 6.3% |
| 38 | Normal | [2:00.163](https://www.bilibili.com/video/BV1us411P7sY/?p=60&t=120) | 14.20 | 355 | 16969 | 75.0% | 6.8% |
| 39 | Hard | [9:31.067](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=571) | 11.23 | 337 | 22771 | 71.9% | 7.3% |
| 40 | Lunatic | [10:17.267](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=617) | 9.83 | 295 | 19440 | 74.4% | 8.0% |

## 四面 A 线 · 九十九弁弁

[四面 A 线攻略](https://wikiwiki.jp/thk/%E8%BC%9D/4A)用于核对怨灵的变色、折返及双向谱线。41–44 取黄、蓝两轮音符，按停顿半径、每列的延时、角度和速度回归。复看调整符头大小及重叠亮度。45–48 取布阵、触发、前冲、变蓝回程和下一次触发。分别按 3、6、6、10 臂布阵，用亮斑检测哪几只怨灵被唤醒。返程慢于触发间隔，延伸至下一轮时仍在回程的轨迹保持连续。静止阵列也会提高错时覆盖率。

49–52 分开测量出射与折回的五条弧线，Lunatic 左右分别拟合。第一版中多条近似轨迹挤在一起，复查增加了出射分区与直落段排重。实机的随机散布、集中火力附近的休止符及离屏曲线无法精确反推。延伸段的瞄准和弧线偏转为示意。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 41 | Easy | [13:37.024](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=817) | 8.83 | 265 | 26069 | 57.5% | 7.0% |
| 42 | Normal | [0:57.843](https://www.bilibili.com/video/BV1us411P7sY/?p=62&t=57) | 8.40 | 210 | 28084 | 72.5% | 16.8% |
| 43 | Hard | [13:26.500](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=806) | 7.43 | 223 | 32050 | 75.4% | 17.9% |
| 44 | Lunatic | [12:02.500](https://www.bilibili.com/video/BV1UpaDzHEMX/?p=1&t=722) | 7.40 | 222 | 33126 | 74.1% | 19.2% |
| 45 | Easy | [16:59.211](https://www.bilibili.com/video/BV1ts41187rR/?p=1&t=1019) | 7.93 | 238 | 5591 | 71.2% | 59.3% |
| 46 | Normal | [1:26.203](https://www.bilibili.com/video/BV1us411P7sY/?p=62&t=86) | 8.08 | 202 | 8397 | 81.9% | 68.4% |
| 47 | Hard | [14:01.500](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=841) | 7.83 | 235 | 10047 | 81.3% | 63.8% |
| 48 | Lunatic | [12:21.533](https://www.bilibili.com/video/BV1UpaDzHEMX/?p=1&t=741) | 7.83 | 235 | 15632 | 84.1% | 68.2% |
| 49 | Easy | [14:41.657](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=881) | 5.33 | 160 | 88024 | 49.4% | 28.8% |
| 50 | Normal | [2:00.923](https://www.bilibili.com/video/BV1us411P7sY/?p=62&t=120) | 5.56 | 139 | 85294 | 54.4% | 30.7% |
| 51 | Hard | [14:36.467](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=876) | 5.50 | 165 | 89071 | 51.8% | 27.7% |
| 52 | Lunatic | [12:44.800](https://www.bilibili.com/video/BV1UpaDzHEMX/?p=1&t=764) | 5.50 | 165 | 126985 | 52.2% | 36.9% |

## 四面 B 线 · 九十九八桥

[四面 B 线攻略](https://wikiwiki.jp/thk/%E8%BC%9D/4B)用于核对各档扇面列数及反射边界。53–56 每一排从 3、6、8、12 个方向联合反推发射点和转向曲线。复看补上八桥的短距离位移和 Easy 扇面继续旋转的方向。57–60 将上边和左右边在几何上展开，利用直射和反射的音符一起拟合。反射点作短距离圆滑处理。近水平音符会多次折返。

61–64 分开拟合上升、绕行、沿切线离开和两端的六向白玉。复看修正离场后重新入场的多余音符，对重复匹配的曲线降低权重。Hard 使用同一段魔理沙 B 线实机，55 起手、59 尾部以及 63 多处受炸弹影响。取样保留遮挡帧，按其前后轨迹、邻列的旋转对称和同一发射规律估计缺失部分。图解不演示炸弹消弹，63 遮挡期间局部密度与画面差异较大。延伸段的转向与随机偏移为示意。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 53 | Easy | [15:23.800](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=923) | 8.17 | 245 | 15054 | 59.6% | 2.5% |
| 54 | Normal | [0:48.283](https://www.bilibili.com/video/BV1us411P7sY/?p=61&t=48) | 9.08 | 227 | 24075 | 78.1% | 17.5% |
| 55 | Hard | [14:40.233](https://www.bilibili.com/video/BV1Pkgn6hEfT/?p=1&t=880) | 4.83 | 145 | 13704 | 74.0% | 21.8% |
| 56 | Lunatic | [14:25.000](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=865) | 7.67 | 230 | 42892 | 87.4% | 23.6% |
| 57 | Easy | [16:15.600](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=975) | 9.30 | 279 | 5986 | 90.8% | 1.7% |
| 58 | Normal | [1:29.043](https://www.bilibili.com/video/BV1us411P7sY/?p=61&t=89) | 9.00 | 225 | 8429 | 76.5% | 3.5% |
| 59 | Hard | [15:05.933](https://www.bilibili.com/video/BV1Pkgn6hEfT/?p=1&t=905) | 5.47 | 164 | 6380 | 94.1% | 3.1% |
| 60 | Lunatic | [15:14.000](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=914) | 7.97 | 239 | 17135 | 81.9% | 5.5% |
| 61 | Easy | [16:49.500](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=1009) | 18.50 | 555 | 21411 | 49.7% | 3.1% |
| 62 | Normal | [2:00.443](https://www.bilibili.com/video/BV1us411P7sY/?p=61&t=120) | 18.08 | 452 | 20748 | 56.4% | 4.5% |
| 63 | Hard | [15:35.533](https://www.bilibili.com/video/BV1Pkgn6hEfT/?p=1&t=935) | 18.33 | 550 | 38261 | 55.8% | 11.5% |
| 64 | Lunatic | [15:46.000](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=946) | 18.37 | 551 | 63140 | 70.0% | 12.2% |

## 五面 · 鬼人正邪

[五面攻略](https://wikiwiki.jp/thk/%E8%BC%9D/5)辅助核对翻转类型、箭弹颜色和旋臂数。65–68 在边界外继续展开红色斜列，分别计算横向和纵向穿边次数。69–72 从多帧拟合落火和两侧斜列。73–76 沿边缘往返的光团散成三向，约 2.5 秒后各自改变方向。初稿的直线外推在后半场明显偏离，复看后另测每支的偏转角。77–80 按实机箭头方向和六档速度反推起点。Easy 改用能看见第二轮的片段，但中央自机火力、箭头重叠和出界遮挡仍影响检测。

81–84 从红列的极角估计每轮转向和半径曲线。计分对红列用隔像素采样的亮红区域，对白玉用中心，不能与孤立小弹的数值直接比较。复看补上两圈高亮并延长对角线方向的离场时间。镜面和半转时只变换场地，时间和进度保持正向。此类位置比较统一换算回翻转前的坐标系。67 后段及 83 约第 8 秒有遮挡，缺失处按同轮出弹规律和邻帧推定，瞄准角取自实机，纸鹤另行规划。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 65 | Easy | [20:09.477](https://www.bilibili.com/video/BV1ts41187rR/?p=1&t=1209) | 9.27 | 278 | 12662 | 76.1% | 17.9% |
| 66 | Normal | [0:25.083](https://www.bilibili.com/video/BV1us411P7sY/?p=63&t=25) | 9.52 | 238 | 16092 | 68.2% | 14.6% |
| 67 | Hard | [16:38.434](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=998) | 8.20 | 246 | 14411 | 66.0% | 20.5% |
| 68 | Lunatic | [18:01.233](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1081) | 9.50 | 285 | 18827 | 81.4% | 20.7% |
| 69 | Easy | [18:27.257](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=1107) | 12.83 | 385 | 10430 | 87.1% | 1.6% |
| 70 | Normal | [1:02.803](https://www.bilibili.com/video/BV1us411P7sY/?p=63&t=62) | 12.80 | 320 | 17299 | 90.2% | 4.2% |
| 71 | Hard | [18:17.800](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1097) | 12.83 | 385 | 27071 | 90.5% | 7.1% |
| 72 | Lunatic | [19:24.700](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1164) | 13.27 | 398 | 37418 | 86.1% | 7.9% |
| 73 | Easy | [23:07.677](https://www.bilibili.com/video/BV1ts41187rR/?p=1&t=1387) | 14.67 | 440 | 16449 | 75.8% | 4.9% |
| 74 | Normal | [1:37.683](https://www.bilibili.com/video/BV1us411P7sY/?p=63&t=97) | 14.16 | 354 | 22056 | 64.4% | 6.2% |
| 75 | Hard | [18:52.400](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1132) | 11.83 | 355 | 22302 | 78.7% | 6.8% |
| 76 | Lunatic | [20:05.700](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1205) | 12.07 | 362 | 25879 | 78.3% | 7.0% |
| 77 | Easy | [19:30.024](https://www.bilibili.com/video/BV1Ag411J7jj/?p=1&t=1170) | 18.33 | 550 | 28147 | 41.9% | 3.0% |
| 78 | Normal | [2:06.803](https://www.bilibili.com/video/BV1us411P7sY/?p=63&t=126) | 19.20 | 480 | 39012 | 67.6% | 8.0% |
| 79 | Hard | [19:19.334](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1159) | 20.83 | 625 | 51682 | 73.4% | 8.2% |
| 80 | Lunatic | [20:32.000](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1232) | 21.37 | 641 | 56569 | 71.1% | 7.2% |
| 81 | Easy | [23:06.000](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=1386) | 22.47 | 674 | 394449 | 56.7% | 9.0% |
| 82 | Normal | [2:31.883](https://www.bilibili.com/video/BV1us411P7sY/?p=63&t=151) | 22.60 | 565 | 457638 | 69.0% | 21.2% |
| 83 | Hard | [19:46.000](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1186) | 21.27 | 638 | 534809 | 74.7% | 23.3% |
| 84 | Lunatic | [20:57.667](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1257) | 22.93 | 688 | 622552 | 71.2% | 25.1% |

## 六面 · 少名针妙丸

[六面攻略](https://wikiwiki.jp/thk/%E8%BC%9D/6)辅助核对各阶段的触发条件。85–88 用每圈缺口和绿弹的停顿反推起点。88 后半程约每 10.5 个时间单位发一圈，错移 21 帧恰好又接近同相位。89–92 的两色大玉从不同时间起转，沿直线加速长大，辉光和心弹大小用画面对照调整。93–96 蓝刀扇面旋转，出射后保持直线。白刀逐对测角，剔除 96 收卡闪光。93 的录像有重复帧，实际可区分的画面少于解码帧数。

97–100 节选耐久前段，放大纸鹤并扩大路线检验半径。分别估计两侧刀列朝向、发射角及蓝色苦无缺口。判定圈是示意，未区分不同机体。101–104 用小弹的半径与角间距估计每道弹墙。追踪中玉按原片诱导位置设置转折点，重叠时依靠前后帧推断，后段按停顿和再次追踪的规律延伸。中玉不会根据本站纸鹤实时变色。

105–108 分开测七色苦无与两对中玉的时序和角度。因原片按血量推进，演示在 18.2 秒提前引入最后一对蓝玉分身。蓝玉另看了各档原片后段，分别每组 1、3、4、5 轮，未计入下表同帧统计。重叠高光、自机射击及分身遮挡都会增减候选点。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 85 | Easy | [28:35.976](https://www.bilibili.com/video/BV1ts41187rR/?p=1&t=1715) | 19.57 | 587 | 226041 | 59.7% | 2.4% |
| 86 | Normal | [26:43.690](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=58&t=1603) | 25.10 | 753 | 425562 | 62.8% | 7.1% |
| 87 | Hard | [22:12.867](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1332) | 18.43 | 553 | 282601 | 74.6% | 9.4% |
| 88 | Lunatic | [23:48.267](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1428) | 24.17 | 725 | 479518 | 69.7% | 55.4% |
| 89 | Easy | [27:41.767](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=1661) | 15.80 | 474 | 3913 | 82.6% | 1.1% |
| 90 | Normal | [1:06.563](https://www.bilibili.com/video/BV1us411P7sY/?p=64&t=66) | 17.48 | 437 | 6223 | 70.5% | 2.4% |
| 91 | Hard | [23:00.567](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1380) | 17.63 | 529 | 7192 | 71.1% | 3.0% |
| 92 | Lunatic | [25:07.467](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1507) | 19.50 | 585 | 11604 | 74.3% | 6.8% |
| 93 | Easy | [30:33.208](https://www.bilibili.com/video/BV1ts41187rR/?p=1&t=1833) | 8.37 | 251 | 10368 | 52.8% | 4.0% |
| 94 | Normal | [1:42.803](https://www.bilibili.com/video/BV1us411P7sY/?p=64&t=102) | 18.08 | 452 | 58172 | 77.3% | 9.5% |
| 95 | Hard | [23:35.934](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1415) | 17.07 | 512 | 74903 | 81.5% | 11.5% |
| 96 | Lunatic | [26:00.233](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1560) | 19.63 | 589 | 92614 | 86.8% | 10.4% |
| 97 | Easy | [29:07.767](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=1747) | 27.47 | 824 | 34561 | 52.9% | 1.3% |
| 98 | Normal | [2:29.243](https://www.bilibili.com/video/BV1us411P7sY/?p=64&t=149) | 27.48 | 687 | 35309 | 58.2% | 2.4% |
| 99 | Hard | [24:35.234](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1475) | 27.47 | 824 | 51450 | 63.1% | 3.2% |
| 100 | Lunatic | [26:48.800](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1608) | 27.47 | 824 | 58564 | 64.2% | 3.2% |
| 101 | Easy | [29:52.067](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=1792) | 14.20 | 426 | 70513 | 80.0% | 1.1% |
| 102 | Normal | [3:15.243](https://www.bilibili.com/video/BV1us411P7sY/?p=64&t=195) | 13.32 | 333 | 48125 | 84.2% | 1.3% |
| 103 | Hard | [25:19.800](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1519) | 14.33 | 430 | 69311 | 87.5% | 1.7% |
| 104 | Lunatic | [27:33.200](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1653) | 13.37 | 401 | 82389 | 85.7% | 1.4% |
| 105 | Easy | [30:25.600](https://www.bilibili.com/video/BV1ts41187rR/?p=2&t=1825) | 17.23 | 517 | 88629 | 47.1% | 3.1% |
| 106 | Normal | [3:42.803](https://www.bilibili.com/video/BV1us411P7sY/?p=64&t=222) | 17.52 | 438 | 78813 | 56.3% | 5.9% |
| 107 | Hard | [25:45.467](https://www.bilibili.com/video/BV19s411W7cD/?p=1&t=1545) | 17.33 | 520 | 93956 | 57.1% | 4.7% |
| 108 | Lunatic | [28:00.233](https://www.bilibili.com/video/BV1BmdSYJEmz/?p=3&t=1680) | 17.17 | 515 | 122031 | 50.8% | 5.1% |

## Extra · 九十九姐妹与堀川雷鼓

用[咲夜 B 线实机](https://www.bilibili.com/video/BV1m8phzkESF/)定位弹心，以[Extra 攻略](https://wikiwiki.jp/thk/%E8%BC%9D/EX)核对攻击顺序。109、110 分开测两色音符的旋转与反射。两人交换声部时保留场上旧音符。111 测了前两排的三个爆点，区分破鼓和骷髅鼓落底。112 测量四边的碰撞时间，两个上角受遮挡，用前后出射间距推定。箭头和两翼红玉分别拟合。

113 从三面鼓的九个完整拍间隔和下一拍起手估计可见白玉的出射速度，两侧转向和中间横移用不同周期。114 为每圈 140 个方向估计鼓点过后的径向速度，画布不跟随实机震动。角度受遮挡时依据同圈分布补全。115 和 118 以蓝光像素估计雷光的弯曲和轮次，对金玉单独拟合减速、转向和加速。复查修正了五鼓的弯折半径和后段密度。弧线末端、放电分叉和光玉重叠处有差异。116 区分隔行的横移和斜向加速。117 对照十鼓的发射次序、双鼓尾焰转成红玉的时刻和两次爆点。长尾焰与雷光均对亮部抽样。鼓被击中、下坠与后续轮次采用示意时序。

119 的 75 秒耐久在 30 秒内节选三段。表中为四个声部依次进入的第一段，另看了[换向后](https://www.bilibili.com/video/BV1m8phzkESF/?t=616)和[中央休止符](https://www.bilibili.com/video/BV1m8phzkESF/?t=648)。120 取开头两轮作同帧对照，另从[粉色](https://www.bilibili.com/video/BV1m8phzkESF/?t=682)、[红色](https://www.bilibili.com/video/BV1m8phzkESF/?t=694)、[黄色](https://www.bilibili.com/video/BV1m8phzkESF/?t=708)和[末段](https://www.bilibili.com/video/BV1m8phzkESF/?t=720)测量出弹位置和相位。按血量变化的段落提前进入，末尾蓝音符的角度、速度为估计值。复算 120 需要原片约 666.017–729 秒的观测文件，附加片段不计入下表。

| 编号 | 难度 | 实机起点 | 取样秒数 | 帧数 | 候选点 | 同帧 | 错时 |
|---:|---|---|---:|---:|---:|---:|---:|
| 109 | Extra | [1:57.167](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=117) | 11.57 | 347 | 31375 | 73.0% | 28.1% |
| 110 | Extra | [2:15.200](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=135) | 19.33 | 580 | 65307 | 59.0% | 9.3% |
| 111 | Extra | [4:22.767](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=262) | 8.87 | 266 | 17547 | 71.2% | 19.9% |
| 112 | Extra | [5:01.200](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=301) | 13.43 | 403 | 42033 | 78.0% | 13.3% |
| 113 | Extra | [5:36.967](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=336) | 15.10 | 453 | 20289 | 86.1% | 8.1% |
| 114 | Extra | [6:28.017](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=388) | 10.87 | 326 | 32330 | 79.5% | 6.4% |
| 115 | Extra | [7:13.683](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=433) | 7.70 | 231 | 10396 | 70.6% | 24.2% |
| 116 | Extra | [7:59.517](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=479) | 10.60 | 318 | 12893 | 80.9% | 10.0% |
| 117 | Extra | [8:40.883](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=520) | 12.50 | 375 | 48946 | 63.6% | 26.8% |
| 118 | Extra | [9:16.683](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=556) | 10.00 | 300 | 15392 | 79.1% | 16.5% |
| 119 | Extra | [9:53.517](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=593) | 11.83 | 355 | 12615 | 75.0% | 1.7% |
| 120 | Extra | [11:10.017](https://www.bilibili.com/video/BV1m8phzkESF/?p=1&t=670) | 6.00 | 180 | 11306 | 88.1% | 4.8% |
