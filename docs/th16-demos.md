# 《天空璋》弹道图解对照记录

每段 30 秒。通关与观察使用同一套连续运动方程。观察模式标出速度方向。纸鹤路线、近似判定、延伸段的瞄准与结束时刻由本站设定。使用站内角色立绘和场景，实机只用作观测依据。链接定位到对应分段的取样起点。

## 复核方法

- 按录像时间戳逐帧测量，在 384 × 448 场地的半分辨率上寻找弹心或光束。根据首轮节奏、轨迹和发射位置设置模型。录像中的消弹、遮挡和自机火力会干扰检测。图解连续演算弹道，保留实机中可能被消去的子弹。
- 表中「同帧」统计实机候选点落在模拟弹心或光束采样点 6 个场地像素内的比例。「错时」将比较帧前后各错开 21 帧，取较高值。两者均在取样区间上计算。同一点允许重复匹配。这个值便于检查时间和空间错位，不能当作还原度。
- `node scripts/th16/check.mjs` 检查发布数据、时间戳和纸鹤净空，以 120 Hz 采样收取前的全部运动，包括延伸段。另用 `python scripts/th16/check-render.py --site https://gensokyo.robertji.com` 检查线上两种播放模式、逐帧、图像、链接、数据摘要和手机画幅。
- 本地工具依赖 Python、NumPy、SciPy、OpenCV、Playwright 和 Node 24。按 `scripts/th16/windows.py` 准备覆盖取样时段的 `field编号.npy` 与 `ts编号.npy`，分别存 192 × 224 的 BGR 数组和原片秒数。依次执行同目录下的 `calibrate.py`、`build.mjs`、`check.mjs` 和 `score.py`，参数均为观测目录和编号列表。

目前共 8 档、1569 帧。各档等权的同帧覆盖为 82.3%，错时对照为 8.0%。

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
