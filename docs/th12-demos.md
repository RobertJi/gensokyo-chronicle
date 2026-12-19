# 《星莲船》弹幕演示对照表

演示时长为 30 秒，收取从第 27.5 秒开始。通关与观察共用一个连续时间函数。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高。表中覆盖按每帧候选亮点计算。若距模拟中心或光线不超过 6 个场地像素，记一次覆盖。错时对照取前后各 21 帧时的较高值。该指标可重复命中同一个模拟点，受实机自机弹、光效、同色重叠和密度影响，并非逐颗配对率。轨迹拟合和覆盖测试使用相同的观测片段，不能解释为对另一局的预测精度。

## 复核

- `node scripts/th12/check.mjs` 用发布文件检查路线、弹体编号、运动、出入场和透明度。测试包含延伸段。可在目录参数后指定编号，未提供原始观测时目录参数填 `-`。
- `python scripts/th12/check-render.py --site https://gensokyo.robertji.com` 检查各档弹道文件摘要、实机链接、两种模式、敌机、步进及延伸标识。需要 Chrome 和 Playwright。
- 本地复核目录按编号保留 `fieldN.npy`、`tsN.npy` 和 `N.json`。分别为 192 × 224 的场地 BGR 数组、解码时间戳（秒）和选段参数（video、part、times、fit）。不向网站上传录像。选段表给出首帧时间和帧数，遇到视频重新编码须重新核验。使用 Python 的 NumPy、SciPy、OpenCV，先运行 `calibrate.py`，再用 Node 24 运行 `build.mjs`、`check.mjs`，最后以 `measure.py` 计算覆盖。命令参数均为目录和编号列表。浏览器复看用 `check-render.py --frames 目录 --sample .2,.4,.6,.8 编号`。

## 一面 · 娜兹玲

[一面攻略](https://wikiwiki.jp/thk/%E6%98%9F/1)用于核对探测器弹的重力、灵摆运动及高难度的差别。No.1–2 由两根转动的光线和独立弹雨组成。No.3–6 实测场边弹的纵向二次项约为每帧平方 0.009 个分析像素，发光点和边缘的散射分开计算。No.7–10 水晶围绕 (96,96) 展开。初版的蓝色针弹扩张过快，复测后改为每帧约一个分析像素，弹列交叉时保留独立轨迹。

No.9 片段在首次展开后受到 Bomb 遮挡，收拢和后续红色大玉由模拟补足。No.3–6 后续光线扫过的方位、随机散射和 No.10 重叠处的针弹数量仍为近似。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=76) | 76.489 | 352 | 50.4% | 9.0% |
| 2 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=65) | 65.700 | 247 | 47.1% | 7.1% |
| 3 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=126) | 126.600 | 390 | 39.2% | 6.5% |
| 4 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=305) | 305.700 | 269 | 41.4% | 10.6% |
| 5 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=145) | 145.860 | 374 | 23.5% | 10.4% |
| 6 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=119) | 119.567 | 280 | 33.2% | 16.6% |
| 7 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=168) | 168.267 | 666 | 80.4% | 4.1% |
| 8 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=335) | 335.200 | 524 | 71.9% | 5.7% |
| 9 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=178) | 178.474 | 99 | 35.5% | 3.6% |
| 10 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=145) | 145.267 | 669 | 66.6% | 20.1% |

## 二面 · 多多良小伞

[二面攻略](https://wikiwiki.jp/thk/%E6%98%9F/2)用于核对旋臂数、回击弹、雨圈与列车的难度变化。首版叠加了内圈追踪点，复看后剔除重复点。No.15–18 在每轮分别估计伞心，将粉色弹投到发射时间和角度平面，合并多个时刻的观测再计算连续飞行。No.20 的雨圈跟随小伞侧移。列车与红色楔弹分别计时，两侧先后向下走，再从场底折返，下一轮左右换位。Hard 和 Lunatic 另带向对侧发出的蓝札。

No.13 与 No.21 在首轮后半段受 Bomb 影响，后续攻击只能参考已看到的动作和其他难度推算。No.11–14 的变色轨迹、伞的击破和回击时机、No.24–26 的随机札弹仍有偏差，尤以 No.24 的错时差距很小，不能据此验证每列的时序。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 11 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=271) | 271.567 | 385 | 10.4% | 4.9% |
| 12 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=429) | 429.733 | 417 | 20.2% | 8.6% |
| 13 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=263) | 263.751 | 126 | 31.6% | 15.8% |
| 14 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=242) | 242.100 | 274 | 30.5% | 25.0% |
| 15 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=343) | 343.300 | 465 | 46.2% | 14.6% |
| 16 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=527) | 527.133 | 244 | 43.3% | 15.6% |
| 17 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=336) | 336.630 | 407 | 47.0% | 11.0% |
| 18 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=303) | 303.633 | 158 | 68.0% | 18.5% |
| 19 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=382) | 382.267 | 744 | 70.4% | 5.6% |
| 20 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=550) | 550.500 | 780 | 54.5% | 7.4% |
| 21 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=365) | 365.802 | 82 | 78.6% | 17.4% |
| 22 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=324) | 324.567 | 297 | 56.0% | 18.0% |
| 23 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=411) | 411.833 | 242 | 45.0% | 22.2% |
| 24 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=590) | 590.366 | 780 | 34.0% | 32.7% |
| 25 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=377) | 377.364 | 151 | 35.7% | 23.6% |
| 26 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=339) | 339.500 | 421 | 49.3% | 40.1% |
