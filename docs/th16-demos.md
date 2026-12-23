# 《天空璋》弹道图解对照记录

[站内共 57 组、119 档](https://gensokyo.robertji.com/th16/spellcards/?demos=1)。每段 30 秒，含末尾 2.5 秒收束。弹道按连续时间计算。纸鹤路线、近似判定、延伸段的瞄准与结束时刻由本站设定。使用站内角色立绘和场景，实机只用作观测依据。表格链接定位到实机录像的取样起点。大部分取样针对一轮主要出弹及其转折。提前击破、消弹、与伤害相关的多阶段及耐久符，按下面各节注明的范围对照。

## 复核方法

- 按录像时间戳逐帧测量，在 384 × 448 场地的半分辨率上寻找弹心或光束。根据首轮节奏、轨迹和发射位置设置模型。录像中的消弹、遮挡和自机火力会干扰检测。图解连续演算弹道，保留实机中可能被消去的子弹。
- 表中「同帧」统计实机候选点落在模拟弹心或光束采样点 6 个场地像素内的比例。「错时」将比较帧前后各错开 21 帧，取较高值。两者均在取样区间上计算。同一点允许重复匹配。这个值便于检查时间和空间错位，不能当作还原度。
- `node scripts/th16/check.mjs` 检查发布数据、时间戳和纸鹤净空，以 120 Hz 采样收取前的全部运动，包括延伸段。另用 `python scripts/th16/check-render.py --site https://gensokyo.robertji.com` 检查线上演示控件、逐帧、图像、链接、数据摘要，并抽查 31 个手机入口和画幅。
- 本地工具依赖 Python、NumPy、SciPy、OpenCV、Playwright 和 Node 24。按 `scripts/th16/windows.py` 准备覆盖取样时段的 `field编号.npy` 与 `ts编号.npy`，分别存 192 × 224 的 BGR 数组和原片秒数。依次执行同目录下的 `calibrate.py`、`build.mjs`、`check.mjs` 和 `score.py`，参数均为观测目录和编号列表。

目前共 119 档、34203 帧。各档等权的同帧覆盖为 78.5%，错时对照为 16.1%。

## 弹幕规律

以下编号按出弹规律修正过。表中这些编号的覆盖率来自修正前的版本。

- No.27–28：曲线激光晚出 2.5 帧，离开本体的时间也相应推后。
- No.35–38：最外圈的符札等得最久，要等内圈追上才起步。追踪会漏掉它们，按密度补齐，方位为近似。
- No.39–42：大弹甩出的小弹停下后再留约 1 秒。
- No.47–54、67–74：激光按梭形画，两头收尖。
- No.89–90、117：重叠处漏数的弹按差额补足，位置为近似。
- No.91–106：每打空一管血清一次场，立刻换下一种弹。清场时刻由录像里消弹的闪光逐张量出，和原有弹幕的节拍无关。No.100 第一次换弹时录像里没有清场，照此处理。
- No.103–106：第二次清场后出现的是整圈水滴，Easy 12 发，其余 32 发。

## 一面 · 爱塔妮缇拉尔瓦

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/1) · 鳞粉按六向三速拟合，另测蓝玉落点和快慢层。黄米弹以同一条转弯轨迹为基准，左右镜像，按拍错开发射。复查后调整两处转弯、末拍的移动弹源和 Hard 开场的节奏。Lunatic 第二张开场部分米弹向上。随机落点和延伸段的红弹瞄准为近似。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 1 | Easy | [470.288 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=470) | 206 | 87.6% | 9.3% |
| 2 | Normal | [137.290 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=73&t=137) | 217 | 88.1% | 7.3% |
| 3 | Hard | [135.300 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=135) | 100 | 74.9% | 5.6% |
| 4 | Lunatic | [133.759 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=133) | 208 | 76.4% | 8.6% |
| 5 | Easy | [499.184 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=499) | 222 | 81.9% | 5.1% |
| 6 | Normal | [54.760 s](https://www.bilibili.com/video/BV1us411P7sY/?p=71&t=54) | 183 | 80.4% | 3.4% |
| 7 | Hard | [167.400 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=167) | 209 | 77.6% | 16.2% |
| 8 | Lunatic | [157.426 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=157) | 224 | 91.4% | 8.8% |

## 二面 · 坂田合欢乃

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/2) · 秋雨按碰壁前的速度、碰壁后的重力和末段匀速拟合，折返处平滑衔接。磨刀的黄粒弹从运动中的弹列离开，重叠区域和消弹遮挡处用相近密度补点。Hard 换用琪露诺夏季录像中较清晰的后续一轮。尽符复查调整了刀列的发散角、减速和白玉弹源在停刀时的移动。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 9 | Easy | [769.720 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=769) | 290 | 90.1% | 3.2% |
| 10 | Normal | [47.920 s](https://www.bilibili.com/video/BV1us411P7sY/?p=72&t=47) | 244 | 78.4% | 10.9% |
| 11 | Hard | [367.967 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=367) | 161 | 90.8% | 4.3% |
| 12 | Lunatic | [320.892 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=320) | 304 | 95.3% | 16.5% |
| 13 | Easy | [807.591 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=807) | 263 | 73.6% | 7.1% |
| 14 | Normal | [90.960 s](https://www.bilibili.com/video/BV1us411P7sY/?p=72&t=90) | 237 | 69.8% | 8.4% |
| 15 | Hard | [340.007 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=340) | 247 | 62.6% | 9.4% |
| 16 | Lunatic | [353.292 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=353) | 282 | 80.3% | 12.8% |
| 17 | Easy | [835.653 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=835) | 244 | 73.4% | 1.8% |
| 18 | Normal | [395.856 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=73&t=395) | 244 | 90.9% | 9.2% |
| 19 | Hard | [442.500 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=442) | 282 | 76.2% | 5.2% |
| 20 | Lunatic | [378.559 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=378) | 244 | 96.7% | 11.4% |

## 三面 · 莉莉白与高丽野阿吽

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/3) · 莉莉白按各层起点、扇角、转速和移动发射点拟合，Lunatic 用较长的第二份录像复核。阿吽的散步按分段减速、2／3／4／4 次转向与转色加速演算。红光由恒角速圆弧和直线连接，复查后调整了光头、光尾时刻和光晕，Lunatic 独立计算闭合小环。分身在 Normal、Lunatic 的原片中提前被击破，Easy、Hard 退场放红弹。复核后用能连续追踪的白色中玉回程校正瞄准角。分身、追踪、后程加密和激光中心的后续变化是脚本近似。Hard 光束后段有消弹。首轮取各主要层的发射及转向，未覆盖所有层重新同步或整次超时。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 21 | Hard | [476.043 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=476) | 362 | 87.5% | 15.4% |
| 22 | Lunatic | [511.000 s](https://www.bilibili.com/video/BV16JcLeuEkD/?p=1&t=511) | 366 | 95.5% | 16.3% |
| 23 | Easy | [1186.703 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=1186) | 548 | 64.1% | 5.9% |
| 24 | Normal | [21.760 s](https://www.bilibili.com/video/BV1us411P7sY/?p=73&t=21) | 271 | 87.7% | 4.3% |
| 25 | Hard | [547.130 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=547) | 380 | 78.2% | 6.7% |
| 26 | Lunatic | [544.293 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=544) | 422 | 65.9% | 8.5% |
| 27 | Easy | [1227.477 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=1227) | 304 | 79.8% | 25.3% |
| 28 | Normal | [52.800 s](https://www.bilibili.com/video/BV1us411P7sY/?p=73&t=52) | 265 | 72.0% | 18.5% |
| 29 | Hard | [673.900 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=673) | 165 | 93.1% | 34.1% |
| 30 | Lunatic | [576.893 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=576) | 230 | 91.6% | 47.9% |
| 31 | Easy | [1259.009 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=1259) | 448 | 91.5% | 6.1% |
| 32 | Normal | [82.280 s](https://www.bilibili.com/video/BV1us411P7sY/?p=73&t=82) | 380 | 79.9% | 6.1% |
| 33 | Hard | [624.939 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=624) | 386 | 85.2% | 12.7% |
| 34 | Lunatic | [610.593 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=610) | 433 | 79.9% | 8.9% |

## 四面 · 矢田寺成美

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/4) · 成美的菩提按层测起角、旋向和方弹数，复查后用连续亮度筛除同列重复点。重叠方弹的个数和转向有推算。巨大弹跟随实机这一路走位。用小玉的减速段反推每次发射点，再从回程分离紫色弹列，Easy 没有这层。Easy、Hard 换成能看到折返全程的四档收取录像。另参考[另一段文秋 Hard](https://www.bilibili.com/video/BV1x7411w7Rn/?p=1&t=1847)。图解保留被消去的部分。地藏按底边两两一组拟合火焰升空、重力转向、滑行和落下。复查后改为独立估计每组高处滑行时长，开场被消弹的部分补足相同路数。延伸段沿用首轮参数，巨大弹隔轮镜像。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 35 | Easy | [1684.366 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=1684) | 227 | 65.6% | 35.7% |
| 36 | Normal | [29.400 s](https://www.bilibili.com/video/BV1us411P7sY/?p=74&t=29) | 186 | 63.4% | 30.4% |
| 37 | Hard | [840.211 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=840) | 242 | 71.8% | 43.3% |
| 38 | Lunatic | [824.359 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=824) | 236 | 63.4% | 42.6% |
| 39 | Easy | [26.967 s](https://www.bilibili.com/video/BV1jJ411J73u/?p=1&t=26) | 301 | 64.6% | 1.3% |
| 40 | Normal | [66.680 s](https://www.bilibili.com/video/BV1us411P7sY/?p=74&t=66) | 245 | 62.4% | 2.9% |
| 41 | Hard | [94.967 s](https://www.bilibili.com/video/BV1jJ411J73u/?p=1&t=94) | 304 | 66.3% | 4.9% |
| 42 | Lunatic | [951.533 s](https://www.bilibili.com/video/BV16JcLeuEkD/?p=1&t=951) | 309 | 57.9% | 4.2% |
| 43 | Easy | [1031.000 s](https://www.bilibili.com/video/BV1jx411b7fj/?p=1&t=1031) | 411 | 76.2% | 2.7% |
| 44 | Normal | [106.000 s](https://www.bilibili.com/video/BV1us411P7sY/?p=74&t=106) | 429 | 73.8% | 2.4% |
| 45 | Hard | [906.021 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=906) | 493 | 72.3% | 7.2% |
| 46 | Lunatic | [904.026 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=904) | 457 | 86.4% | 5.0% |

## 五面 · 丁礼田舞与尔子田里乃

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/5) · 舞的紫札用两段减速、一次出射拟合，里乃的绿札按持续变化的极角拟合。每八圈换向，直光另算停留，弯光按不同半径的亮度峰值测曲率。复核改了光尾退场、亮度、弧度和弹源移动。里乃 Lunatic 改用单五面录像，Hard 开头有消弹。这两组取连续正反向与首次激光出现，直光离开屏幕和后程的换位、随机起角按观察到的规律推演。 七夕星弹按同色亮点跟踪，把遮挡前后的轨迹按速度与方向拼接，复核后改了初入场的停顿。冥加的快慢楔弹按同列的高度分别拟合，紫札从下边界反推方向。第 62 号只观测到慢列回射。第 61 号校正了录像变速，后半局部消弹。祭典另加蓝星，Hard 在首轮回射末遇到消弹。星弹和随机落点取一组完整下落或落地回射，交错处的星弹配对、遮挡段与后续瞄向为估计，纸鹤路线独立。 天狗吓取成对激光到下一组之前，分别拟合两位舞者的第二个弹源、弯光换向、直光驻留和 10 圈绿札、11 圈紫札。对照后修正了光束根部空心的大小、光晕和第二组出现的时间。后续换位和两边不同步的程度是近似。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 47 | Easy | [2816.559 s](https://www.bilibili.com/video/BV1wh411Y7MM/?p=1&t=2816) | 188 | 75.3% | 47.5% |
| 48 | Normal | [1242.590 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=76&t=1242) | 181 | 71.4% | 41.8% |
| 49 | Hard | [1114.289 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=1114) | 184 | 55.7% | 31.3% |
| 50 | Lunatic | [1215.567 s](https://www.bilibili.com/video/BV16JcLeuEkD/?p=1&t=1215) | 199 | 77.1% | 36.8% |
| 51 | Easy | [2217.065 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=2217) | 181 | 72.9% | 41.6% |
| 52 | Normal | [43.200 s](https://www.bilibili.com/video/BV1us411P7sY/?p=75&t=43) | 156 | 82.3% | 36.4% |
| 53 | Hard | [2382.133 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=1&t=2382) | 180 | 83.5% | 49.7% |
| 54 | Lunatic | [183.300 s](https://www.bilibili.com/video/BV1gx411H7wj/?p=1&t=183) | 193 | 83.9% | 52.0% |
| 55 | Easy | [2864.492 s](https://www.bilibili.com/video/BV1wh411Y7MM/?p=1&t=2864) | 283 | 81.1% | 4.1% |
| 56 | Normal | [1289.456 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=74&t=1289) | 252 | 82.8% | 5.0% |
| 57 | Hard | [1139.632 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=1139) | 244 | 82.9% | 8.5% |
| 58 | Lunatic | [1112.100 s](https://www.bilibili.com/video/BV13b411G7Wj/?p=1&t=1112) | 187 | 91.5% | 8.2% |
| 59 | Easy | [2258.640 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=2258) | 312 | 56.0% | 1.9% |
| 60 | Normal | [92.600 s](https://www.bilibili.com/video/BV1us411P7sY/?p=75&t=92) | 251 | 61.8% | 3.4% |
| 61 | Hard | [1235.500 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=1235) | 308 | 73.4% | 11.8% |
| 62 | Lunatic | [1140.626 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=1140) | 295 | 70.5% | 5.3% |
| 63 | Easy | [2302.951 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=2302) | 256 | 53.9% | 3.5% |
| 64 | Normal | [130.000 s](https://www.bilibili.com/video/BV1us411P7sY/?p=75&t=130) | 232 | 56.3% | 3.7% |
| 65 | Hard | [1178.822 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=1178) | 172 | 57.6% | 5.8% |
| 66 | Lunatic | [1292.733 s](https://www.bilibili.com/video/BV16JcLeuEkD/?p=1&t=1292) | 290 | 77.5% | 6.7% |
| 67 | Easy | [2320.101 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=3&t=2320) | 281 | 80.5% | 47.9% |
| 68 | Normal | [149.720 s](https://www.bilibili.com/video/BV1us411P7sY/?p=75&t=149) | 251 | 83.9% | 44.8% |
| 69 | Hard | [1195.930 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=1195) | 261 | 84.2% | 55.1% |
| 70 | Lunatic | [1316.100 s](https://www.bilibili.com/video/BV16JcLeuEkD/?p=1&t=1316) | 221 | 85.2% | 58.1% |

## 六面 · 摩多罗隐岐奈

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/6) · 后光测量首圈小玉的角间距与碰边后光束方向，四边按镜面反射，复核调整相邻发射角、移动与光头的加速。底边反射在部分档位要等首圈发完才看得清。里夏按边框发射点联合搜索延时、方向和加速长度，Hard 和 Lunatic 约束同源双发。Normal 改用无大面积消弹的另一段，修正多条轨迹命中同一个亮点的问题。合围处重叠的火弹、后续随机散角和隐岐奈的移动取近似。 里秋按金色上升、弯折下坠和转红加速三段计算，复查时补偿 Easy 后段的录像减速，Hard 释放季节后部分轨迹为推算。里冬先沿白弹反向寻找黑弹，再按剪影补充被遮挡的内圈。暗部与背景重合，无法逐颗分辨，表内统计会混入大片背景。另按半分辨率 3.5 像素半径抽查白弹，四档约有 73%–87% 的候选点在图解中有邻近弹心。亮起时机沿用原片估计，与本站纸鹤位置无联动。里春按上方扇面角度、两侧米弹下落速度和弹起高度拟合。复核去除 Lunatic 交叉处重复轨迹。Easy 以第一批落花反弹为止，Hard 后段及密集重叠部分受消弹和录像减速影响。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 71 | Easy | [1608.000 s](https://www.bilibili.com/video/BV1jx411b7fj/?p=1&t=1608) | 169 | 71.7% | 12.2% |
| 72 | Normal | [1555.990 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=73&t=1555) | 193 | 88.2% | 23.6% |
| 73 | Hard | [1430.533 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=1430) | 185 | 80.0% | 24.8% |
| 74 | Lunatic | [1342.560 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=1342) | 206 | 84.8% | 28.8% |
| 75 | Easy | [1638.680 s](https://www.bilibili.com/video/BV1jx411b7fj/?p=1&t=1638) | 194 | 86.9% | 2.4% |
| 76 | Normal | [1554.856 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=76&t=1554) | 228 | 91.5% | 6.4% |
| 77 | Hard | [1461.733 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=1461) | 230 | 86.5% | 8.5% |
| 78 | Lunatic | [1383.293 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=1383) | 226 | 85.2% | 8.8% |
| 79 | Easy | [1680.800 s](https://www.bilibili.com/video/BV1jx411b7fj/?p=1&t=1680) | 317 | 61.0% | 2.8% |
| 80 | Normal | [1588.856 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=76&t=1588) | 372 | 83.5% | 8.0% |
| 81 | Hard | [1393.058 s](https://www.bilibili.com/video/BV1pZ14z7EBW/?p=1&t=1393) | 336 | 80.9% | 8.2% |
| 82 | Lunatic | [1421.626 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=1421) | 306 | 79.9% | 7.0% |
| 83 | Easy | [1669.080 s](https://www.bilibili.com/video/BV1tx411H7Vx/?p=1&t=1669) | 249 | 45.6% | 5.0% |
| 84 | Normal | [1620.623 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=76&t=1620) | 294 | 43.3% | 7.4% |
| 85 | Hard | [3046.333 s](https://www.bilibili.com/video/BV1x7411w7Rn/?p=1&t=3046) | 289 | 42.4% | 6.9% |
| 86 | Lunatic | [1581.800 s](https://www.bilibili.com/video/BV16JcLeuEkD/?p=1&t=1581) | 258 | 45.6% | 6.2% |
| 87 | Easy | [1758.840 s](https://www.bilibili.com/video/BV1jx411b7fj/?p=1&t=1758) | 276 | 83.7% | 6.4% |
| 88 | Normal | [1706.290 s](https://www.bilibili.com/video/BV1oZ4y1e71E/?p=73&t=1706) | 366 | 91.1% | 6.4% |
| 89 | Hard | [1572.767 s](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=11&t=1572) | 349 | 85.9% | 14.8% |
| 90 | Lunatic | [1512.893 s](https://www.bilibili.com/video/BV1w7411c7yo/?p=1&t=1512) | 316 | 77.8% | 14.6% |

## 六面终符 · 四种副季节

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/6) · 终符随副季节分支。原作可以持续 120 秒，也可因伤害提前换段。图解保留开场发射节奏，在 30 秒内提前展示后三段。表内逐帧统计只覆盖开场，另对照中后段的弹种、运动和层次。春季测量七组错开角度的米弹排成二十一臂、内圈先行和下一轮反向的过程。复核后把后段八向中玉改为先弧行再沿切线散开。夏季拟合每圈起点和角度，区分五向、十一向以及四档间隔，复查调整蓝色大针的边缘和加速起点。后段交叉细针、重新瞄准的中玉、固定弹圈按分段抽样近似。 秋季量取两侧红鳞弹的出发位置、停顿和交替节奏，复查调整白芯及双翼。冬季复查后分开拟合发射点的横移与高度起伏，首圈为 32、64、70、80 发，预告线与四束光柱连续移动。后段叠加的角度和间隔为抽样近似。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 91 | Easy | [25.367 s](https://www.bilibili.com/video/BV1dE411j7qk/?p=1&t=25) | 220 | 89.8% | 63.5% |
| 92 | Normal | [89.767 s](https://www.bilibili.com/video/BV1dE411j7qk/?p=1&t=89) | 220 | 94.5% | 66.6% |
| 93 | Hard | [151.033 s](https://www.bilibili.com/video/BV1dE411j7qk/?p=1&t=151) | 230 | 93.4% | 65.2% |
| 94 | Lunatic | [216.967 s](https://www.bilibili.com/video/BV1dE411j7qk/?p=1&t=216) | 240 | 95.3% | 67.0% |
| 95 | Easy | [28.000 s](https://www.bilibili.com/video/BV1AE411x79J/?p=1&t=28) | 221 | 79.2% | 4.8% |
| 96 | Normal | [88.500 s](https://www.bilibili.com/video/BV1AE411x79J/?p=1&t=88) | 234 | 82.7% | 9.6% |
| 97 | Hard | [159.600 s](https://www.bilibili.com/video/BV1AE411x79J/?p=1&t=159) | 359 | 81.0% | 10.0% |
| 98 | Lunatic | [225.533 s](https://www.bilibili.com/video/BV1AE411x79J/?p=1&t=225) | 336 | 81.4% | 10.4% |
| 99 | Easy | [27.000 s](https://www.bilibili.com/video/BV1qQ4y1K7oy/?p=1&t=27) | 200 | 76.2% | 2.5% |
| 100 | Normal | [15.732 s](https://www.bilibili.com/video/BV1DW411f7st/?p=3&t=15) | 200 | 87.8% | 5.9% |
| 101 | Hard | [155.233 s](https://www.bilibili.com/video/BV1qQ4y1K7oy/?p=1&t=155) | 200 | 85.1% | 3.6% |
| 102 | Lunatic | [223.500 s](https://www.bilibili.com/video/BV1qQ4y1K7oy/?p=1&t=223) | 200 | 92.7% | 6.4% |
| 103 | Easy | [24.433 s](https://www.bilibili.com/video/BV1ia4y1t7WW/?p=1&t=24) | 216 | 94.2% | 6.8% |
| 104 | Normal | [89.367 s](https://www.bilibili.com/video/BV1ia4y1t7WW/?p=1&t=89) | 216 | 85.0% | 6.2% |
| 105 | Hard | [156.533 s](https://www.bilibili.com/video/BV1ia4y1t7WW/?p=1&t=156) | 216 | 92.3% | 6.5% |
| 106 | Lunatic | [226.200 s](https://www.bilibili.com/video/BV1ia4y1t7WW/?p=1&t=226) | 216 | 94.4% | 6.0% |

## Extra · 后户之国

[本关攻略](https://wikiwiki.jp/thk/%E5%A4%A9/EX) · 鼓舞和狂舞从两轮出弹观测红蓝弹起点与速度，修正首轮边界附近的断流。阴阳玉升降、转弯和被击破的时机按录像近似，瞄准方向沿用片中的自机位置，不随纸鹤重新瞄准。二者的台风按颜色分别拟合八轮二十四向的出弹、停顿和转角，复查修正绿札的圈间相位，每 125 帧反转一次。 #110 逐组拟合四边反射与减速，仅蓝弹参与避让。#111 练习录像在约 11 秒击破，回转的阴阳玉及米弹取自这段。另从[射命丸文通关录像](https://www.bilibili.com/video/BV1AKuDz9Ek3/?t=289)测量第一圈六十四向粉紫星弹。`rear_rings.py` 以 290.2 至 293.3 秒的轨迹拟合起点、方位与扩散半径。星弹从每拍 0.86 加速至 2.0，每秒 30 拍，距离单位为半分辨率像素。该片中途消弹，图解保留第一段的米弹，第二轮星弹间隔和瞄准为推算。#112 按每帧两度反向对齐两串绿弹，追踪独立黄玉。#113 分开拟合抛物线与竖直或瞄准的上升段，复查修正二次加速时间。#114 由黄金角展开各弹的往返路径，采到换向后两层米弹交叠。 #115 拟合从场外转动发射的结晶弹，保留每条直线的角度和速度差。#116 分开测量七个发射点的三十二向星弹，复核四次预告与激光角度。#117 区分预置水滴、绿色阴阳玉与击破蓝玉，按去程和返程分别拟合四向夹角。阴阳玉大量重叠，自机子弹和掉落物容易误检，击破点和反击数量仍是估计。 #118 为[耐久节选](https://gensokyo.robertji.com/th16/spellcards/?demos=1#th16-118)。按成对蓝米弹修正弧顶与离场切线，底部光柱两次反向扫动分别拟合，28 秒样本的末半秒在站内已经进入收束。#119 [终符](https://gensokyo.robertji.com/th16/spellcards/?demos=1#th16-119) 取隐岐奈绕场一整圈以上，表中只计紫楔。白环按空心区域追踪，保留停顿和加速，中弹相互覆盖，单环内的颗数是估计。另对照[三十二向红光弹](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=13&t=40)和[四枚一束的红楔](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=13&t=80)，复查后修正换段时的起拍、白环接缝和纸鹤绕行。为控制总时长，后两段分别比原片提前一个和四个完整匀速绕场周期，弹速不变。

| 编号 | 难度 | 实机起点 | 帧 | 同帧 | 错时 |
| ---: | --- | --- | ---: | ---: | ---: |
| 107 | Extra | [9.400 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=1&t=9) | 315 | 73.3% | 13.1% |
| 108 | Extra | [9.700 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=2&t=9) | 355 | 79.4% | 7.4% |
| 109 | Extra | [7.833 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=3&t=7) | 250 | 66.8% | 13.6% |
| 110 | Extra | [9.400 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=4&t=9) | 255 | 97.8% | 8.1% |
| 111 | Extra | [9.333 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=5&t=9) | 331 | 75.6% | 27.7% |
| 112 | Extra | [8.667 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=6&t=8) | 366 | 95.8% | 21.1% |
| 113 | Extra | [9.800 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=7&t=9) | 448 | 82.4% | 12.3% |
| 114 | Extra | [8.100 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=8&t=8) | 697 | 92.0% | 17.1% |
| 115 | Extra | [9.000 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=9&t=9) | 458 | 84.2% | 13.0% |
| 116 | Extra | [8.800 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=10&t=8) | 644 | 97.3% | 37.6% |
| 117 | Extra | [9.000 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=11&t=9) | 608 | 50.5% | 18.5% |
| 118 | Extra | [8.500 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=12&t=8) | 840 | 83.9% | 2.2% |
| 119 | Extra | [8.700 s](https://www.bilibili.com/video/BV1hP4y1E7hR/?p=13&t=8) | 584 | 71.4% | 4.3% |
