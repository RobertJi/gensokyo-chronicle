# 《星莲船》弹幕演示对照表

基础演示时长为 30 秒，收取从第 27.5 秒开始。另有全程演示的符卡按 [全程选段表](longplay.csv) 的收取时间播放。弹道按连续时间计算。纸鹤的路线、收取时刻和碰撞范围为本站演示参数。敌机根据站内立绘用 Canvas 绘制。各档参考时间由解码时间戳取得，页面标出可对照区间和延伸模拟。不同难度独立选段。实机过早击破、遮挡或使用 Bomb 时，只能验证看得清的部分，不据此断言已覆盖完整周期。

场地为 384 × 448，离线测量使用一半宽高，下文坐标以 192 × 224 为准，帧按 30 Hz 计。

弹幕全部由规律生成。此前 No.15–38、41、47–54、58–69、74–81、97–101、104、105、109–111 在规则之外还叠着一层从录像追踪来的弹点，会造成重影、断列和中途淡出，现已撤掉，弹数和间隔按实机重定。No.55–57 的村纱会隐身瞬移，渲染检查不要求每帧都看得到她。No.1–10、15–18、86–93、102、107、113 只保存实机量出的发射时刻、方位或高度，弹道仍由规则计算。

表中覆盖是旧版按候选亮点计算的参考值。标「重做」的编号改版后以同一时刻的实机截图并排复看，没有重算这项指标。

## 弹幕规律

- No.78–81：每 1.16 帧射出一根辐条，相邻两根差 8°。粉色大玉从左侧起扫，白色小弹从下方起扫，两者旋向相反。Hard 起各有两臂，在对侧交错穿过。每轮扫 107 根，150 帧重来。每根辐条的大玉为 2、4、4、4 颗，小弹为 2、3、3、4 颗。
- No.86–89：左右两侧沿半径 126 的圆弧交替送入光刃，每侧间隔为 7.08、7.08、6.05、4.98 帧，四道一组由上往下换位。四朵花同时朝自机射出星弹，间隔从 96、72、50、50 帧逐轮缩短。Normal 的星弹间隔取相邻难度的中间值，未能从录像确认。
- No.97–100：四朵花各放出一个完整的札弹圆环。半径起初每帧增 1.85，30 帧内降到 0.8。圆环整体以每帧约 0.6 下沉，每四轮中有两轮改为瞄准。弹沿环切向每帧走约 1.04，上下两排旋向相反，逐轮互换。同环的弹由蓝线相连。颜色、颗数和间隔一起换挡：紫 5 秒，水色 4.2 秒，黄 3.8 秒，粉紫 3.3 秒，桃红 2.5 秒。Lunatic 的颗数依次为 24、24、26、28、30。Easy 水色以后的颗数受灵击遮挡，为近似。
- No.101：二十臂每 2.1 帧推进一排，相邻两排差 5.1°。边界由外向内收，碰到的光弹变成大雨滴并减速。每轮 123 帧。
- No.66–69：金色弹列每隔 84、58、41、29 帧从场地中线分成上下两列，中间密，两侧成簇。
- No.74–77：光柱从一侧逐行亮起，熄灭处留下一排弹，相邻间隔 7.97。每颗先瞄准自机，再逐颗多转 36°，因此整排先起伏成波浪再卷开。出生后每帧走 0.235，33 帧起在 19 帧内加速到 0.86。四档行数为 5、8、9、12。拟合误差在 1 个单位内，各行的起始相位取随机值。
- No.27–30：开场两拳直落。此后每拳出现时记下自机的位置，停顿约 33 帧，再以每帧 5.2 砸下。Easy、Normal 每 60 帧一拳，从自机正上方直落。Hard 每 62 帧两拳，从左右同时砸向同一点。Lunatic 每 66 帧两拳，前后相隔 15 帧。拳头带出的光弹方向为随机。
- No.43–46：锚成形时锁定自机方向，蓄力约 0.8 秒后沿这条线抛出，途中不再转向。
- No.55–57：村纱移到自机刚停留过的位置再放出弹圈。全程演示不再使用追踪弹点，后半段的位置由追踪数据反推圆心。No.55 的一处和 No.56 的两处被遮挡，位置为估计。
- 瞄准：No.27–30、43–46、55–57、74–77、86–89、97–100 的路线会在弹幕取准的时刻经过被瞄准的位置，之后再躲开。求解器在 `sight` 中取得这些位置，偏差中位数为 0.7–6.3 个单位。
- No.104、106、107、113 的针和蛇形弹两端收尖。

## 复核

- `node scripts/th12/check.mjs` 用发布文件检查路线、弹体编号、运动、出入场和透明度。测试包含延伸段。可在目录参数后指定编号，未提供原始观测时目录参数填 `-`。
- `python scripts/th12/check-render.py --site https://gensokyo.robertji.com` 检查各档弹道文件摘要、实机链接、演示控件、敌机、步进及延伸标识。另外以 390 × 844 视口抽查 9 个直达链接对应的难度和画面比例。需要 Chrome 和 Playwright。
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

[二面攻略](https://wikiwiki.jp/thk/%E6%98%9F/2)用于核对旋臂数、回击弹、雨圈与列车的难度变化。No.11–14 初版叠加了内圈追踪点。第二次复核又发现变成米弹时漏掉约一半弹列。现按每轮实际中心、角度和转向单独拟合。光点和米弹共享一条径向速度曲线，过渡时只改变形状与颜色。No.15–18 在每轮分别估计伞心，将粉色弹投到发射时间和角度平面，合并多个时刻的观测再计算连续飞行。No.20 的雨圈跟随小伞侧移。列车与红色楔弹分别计时，两侧先后向下走，再从场底折返，下一轮左右换位。按实机红色楔弹的角度和半径差，将每轮改为两组 16 路、每路 8 发。回程札弹向上加速，校正原先滞留在上方的问题。Hard 和 Lunatic 另带向对侧发出的蓝札。

No.13 与 No.21 在首轮后半段受 Bomb 影响，后续攻击只能参考已看到的动作和其他难度推算。No.11–14 的变色轨迹、伞的击破和回击时机、No.24–26 的随机札弹仍有偏差，No.24、26 的总覆盖率比前一版低，错时对照也随错误滞留和过密的楔弹一起下降。调整后同帧与错时的差距分别为 5.9 和 11.1 个百分点，仍无法据此验证每列的时序。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 11 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=271) | 271.567 | 385 | 60.6% | 4.4% |
| 12 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=429) | 429.733 | 417 | 49.6% | 7.5% |
| 13 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=263) | 263.751 | 126 | 35.3% | 17.3% |
| 14 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=242) | 242.100 | 274 | 88.1% | 17.3% |
| 15 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=343) | 343.300 | 465 | 重做 | — |
| 16 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=527) | 527.133 | 244 | 重做 | — |
| 17 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=336) | 336.630 | 407 | 重做 | — |
| 18 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=303) | 303.633 | 158 | 重做 | — |
| 19 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=382) | 382.267 | 744 | 重做 | — |
| 20 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=550) | 550.500 | 780 | 重做 | — |
| 21 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=365) | 365.802 | 82 | 重做 | — |
| 22 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=324) | 324.567 | 297 | 重做 | — |
| 23 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=411) | 411.833 | 242 | 重做 | — |
| 24 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=590) | 590.366 | 780 | 重做 | — |
| 25 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=377) | 377.364 | 151 | 重做 | — |
| 26 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=339) | 339.500 | 421 | 重做 | — |

## 三面 · 云居一轮与云山

参考[三面攻略](https://wikiwiki.jp/thk/%E6%98%9F/3)，将蓄势、加速、拳路和脱离拳头的小玉分别计时。No.31–34 为二、三、五、七连拳。No.35–36 为两侧合拢的四层拳击，复看后缩小了合拢时留下的缝隙。No.37–38 分为上下交替和四层齐发两段。拳头和云山形象据站内立绘重绘，瞄准方向由演示预设，无法对应其他走位下的所有拳路。

No.39–42 首版的随机光线压在白色云雾上时很难分辨。改为渐变尖头光束，在场地下方测量每束相对于眼睛的角度，按 22.5 度折叠后分别取四组峰值。图像候选限定在分析坐标 y ≥ 158，避开脸部亮点。四档的实测角度分别保留六、二、四、六轮可辨弹扇，后续角度用确定性模拟延伸。No.40 的 Normal 片段被提前打断，第二轮以上的遮挡、侧拳时机和后续动作只能估算。光束端点在 120 Hz 下的移动上限另行检查。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 27 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=510) | 510.133 | 765 | 重做 | — |
| 28 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=711) | 711.333 | 173 | 重做 | — |
| 29 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=456) | 456.960 | 359 | 重做 | — |
| 30 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=420) | 420.267 | 435 | 重做 | — |
| 31 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=635) | 635.767 | 763 | 重做 | — |
| 32 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=822) | 822.799 | 239 | 重做 | — |
| 33 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=546) | 546.949 | 262 | 重做 | — |
| 34 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=509) | 509.133 | 256 | 重做 | — |
| 35 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=683) | 683.933 | 775 | 重做 | — |
| 36 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=851) | 851.099 | 279 | 重做 | — |
| 37 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=577) | 577.424 | 209 | 重做 | — |
| 38 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=537) | 537.100 | 386 | 重做 | — |
| 39 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=730) | 730.000 | 672 | 52.9% | 19.2% |
| 40 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=880) | 880.265 | 168 | 61.4% | 26.1% |
| 41 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=601) | 601.851 | 308 | 重做 | — |
| 42 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=564) | 564.267 | 405 | 48.1% | 27.9% |

## 四面 · 村纱水蜜

按[四面攻略](https://wikiwiki.jp/thk/%E6%98%9F/4)区分抛锚、回收、撞边和弹列分离。实机观察后调整了锚尖停靠位置和收锚节奏，水滴亮点的识别也考虑了接近白色的弹芯。No.43–46 再次回看时发现抛锚后两侧的水弹在网页上呈直线。改按每次抛出的轴线测量横向距离，弹列每两个分析帧改变出射角。分难度记录逐层加速曲线，去除重复追踪的亮点。四档修正前的亮点覆盖为 7.5%、23.2%、22.4%、26.3%。撞边后滞留的水弹和后几轮抛锚方向仍有偏差。No.47–50 的水滴先成簇停留再加速，瞄准方向为演示预设。No.51–54 各有 8、10、10、12 枚船锚。No.52、53 在后续展开时受到特效影响，观测以首轮为主，细碎的水花未逐颗对应。

No.55–57 采用 40 方向的多层同心环。从米弹中心拟合每次换位的时间、位置、角度及半径随时间的变化。首圈半径约为 14.1 + 0.00545 t²（t 为换位后的分析帧数）。演示里用连续移位表示实机的隐现。No.56 中途受 Bomb 遮挡，临近时刻的落点和后续追踪按既有路线推算。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 43 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=930) | 930.733 | 563 | 26.1% | 6.3% |
| 44 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1124) | 1124.231 | 511 | 34.7% | 6.8% |
| 45 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=806) | 806.857 | 775 | 29.6% | 13.7% |
| 46 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=742) | 742.600 | 428 | 42.6% | 17.5% |
| 47 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=965) | 965.467 | 721 | 重做 | — |
| 48 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1164) | 1164.765 | 424 | 重做 | — |
| 49 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=853) | 853.906 | 290 | 重做 | — |
| 50 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=770) | 770.600 | 350 | 重做 | — |
| 51 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1007) | 1007.367 | 627 | 重做 | — |
| 52 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1202) | 1202.998 | 292 | 重做 | — |
| 53 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=879) | 879.770 | 201 | 重做 | — |
| 54 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=799) | 799.733 | 509 | 重做 | — |
| 55 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1219) | 1219.931 | 778 | 73.2% | 20.0% |
| 56 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=897) | 897.881 | 720 | 68.1% | 33.7% |
| 57 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=822) | 822.833 | 717 | 60.1% | 43.5% |

## 五面 · 娜兹玲与寅丸星

结合[五面攻略](https://wikiwiki.jp/thk/%E6%98%9F/5)区分直线宝塔、分叉宝塔、竖直光柱、旋转绿光和横向光柱。No.62–65 的弧形分支使用同一个横向偏移函数绘制和验路，表中亮点距离只按主轴计算。No.66–69 确认六列纵向光柱，场地边缘的光柱比中间先消退。No.74–77 先从上到下展开，再形成波浪状蓝、红弹列，复核后调整到五、八、九、十二行，光弹离开光柱以后逐渐加速。

No.70–73 表中按红弹候选亮点计算，魔法阵也可能进入候选。绿光另用 `green.py` 在每帧量取，以下是绿色像素中距离光轴不超过 10 个分析像素的比例。Easy 58.1%、Normal 61.5%、Hard 58.6%、Lunatic 61.0%，对应错时基准 21.3%、19.8%、25.9%、25.6%。Hard 与 Lunatic 的两路椭圆弹每次旋转约 13.9 度。Hard 后半段原片时间间隔有变化，按测出的时刻插值。

No.59、60、63、64、71、75 的可见片段较短，后续变色、移位和散射沿用前段规律推演。No.71 无法单凭原片确认完整的双轴追踪。No.72 红弹、No.76 光柱变弹的个体位置仍有偏差。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 58 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1125) | 1125.467 | 588 | 重做 | — |
| 59 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1391) | 1391.098 | 233 | 重做 | — |
| 60 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1038) | 1038.127 | 262 | 重做 | — |
| 61 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=960) | 960.467 | 776 | 重做 | — |
| 62 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1204) | 1204.033 | 662 | 重做 | — |
| 63 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1526) | 1526.164 | 241 | 重做 | — |
| 64 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1126) | 1126.044 | 224 | 重做 | — |
| 65 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1055) | 1055.433 | 658 | 重做 | — |
| 66 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1249) | 1249.567 | 535 | 重做 | — |
| 67 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1547) | 1547.964 | 301 | 重做 | — |
| 68 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1150) | 1150.672 | 342 | 重做 | — |
| 69 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1096) | 1096.333 | 775 | 重做 | — |
| 70 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1288) | 1288.767 | 737 | 12.7% | 4.4% |
| 71 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1570) | 1570.864 | 188 | 9.7% | 6.1% |
| 72 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1181) | 1181.113 | 779 | 11.0% | 6.0% |
| 73 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1170) | 1170.767 | 513 | 29.0% | 7.2% |
| 74 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1319) | 1319.533 | 759 | 重做 | — |
| 75 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1588) | 1588.064 | 207 | 重做 | — |
| 76 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1222) | 1222.616 | 368 | 重做 | — |
| 77 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1194) | 1194.333 | 668 | 重做 | — |

## 六面 · 圣白莲

结合[六面攻略](https://wikiwiki.jp/thk/%E6%98%9F/6)拆分旋臂、花心发射点和激光。No.78–81 见上文规律，单根辐条的速度分层由 Lunatic 片段量出，其他难度按画面比例调整。No.82–85 四个发射点各自转动，按画面径向亮度的十六次谐波确定预告线到实线的时刻。Hard 二次测量修正为每 4.5 个分析帧一组。Lunatic 的完整长周期超过演示长度，只测选段。

No.86–89 用亮黄像素拟合半径约 126 的圆弧，储存每束光到达弧顶的时刻和高度。图像检测、画面和纸鹤路线都沿弧线取样。选段以外的高度按四道一组的规则生成，被炸消的光束不再复现。No.90–93 蓝弹相邻间距约 9.75，逐帧近邻会误认上一颗。复核后按每帧 6.5 的速度回推到发射时刻，联合上下两层、左右两侧的角度求摆动轨迹。红色大玉和散射的中玉另行模拟，后续激光的角度及阶段切换时间会随实战输出变化。

No.94–96 对照后分开修正三档折返和散开时间。第一轮横向亮线的弹道按实机量取，纵向及反向折返为近似，后段特别是 Lunatic 的单弹位置仍有偏差。No.97–100 按上文规律重写。No.100 另收入全程演示，在 44.4 秒收取。

No.80、84、87、88、95 在弹消或遮挡前的可对照时长尤其短。No.86、92、96 选段内也有局部遮挡。表中统计保留这些时刻，不能据此确认每档完整循环。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 78 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1486) | 1486.600 | 411 | 重做 | — |
| 79 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1833) | 1833.529 | 524 | 重做 | — |
| 80 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1397) | 1397.079 | 199 | 重做 | — |
| 81 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1349) | 1349.067 | 445 | 重做 | — |
| 82 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1521) | 1521.400 | 476 | 72.5% | 7.6% |
| 83 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1869) | 1869.296 | 530 | 54.4% | 19.5% |
| 84 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1421) | 1421.473 | 220 | 47.0% | 16.6% |
| 85 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1392) | 1392.733 | 443 | 73.8% | 20.5% |
| 86 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1559) | 1559.967 | 673 | 重做 | — |
| 87 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1897) | 1897.763 | 145 | 重做 | — |
| 88 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1447) | 1447.136 | 183 | 重做 | — |
| 89 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1420) | 1420.833 | 457 | 重做 | — |
| 90 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1606) | 1606.767 | 757 | 60.4% | 13.7% |
| 91 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1925) | 1925.063 | 772 | 54.3% | 15.7% |
| 92 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1475) | 1475.673 | 778 | 51.6% | 17.2% |
| 93 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1463) | 1463.500 | 777 | 55.9% | 16.6% |
| 94 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=1960) | 1960.496 | 439 | 30.5% | 20.8% |
| 95 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1509) | 1509.457 | 331 | 39.3% | 27.0% |
| 96 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1498) | 1498.667 | 565 | 35.2% | 30.4% |
| 97 | Easy | [BV1ePHNzrE4L · P1](https://www.bilibili.com/video/BV1ePHNzrE4L/?p=1&t=1658) | 1658.633 | 617 | 重做 | — |
| 98 | Normal | [BV16x411i7z6 · P1](https://www.bilibili.com/video/BV16x411i7z6/?p=1&t=2000) | 2000.263 | 653 | 重做 | — |
| 99 | Hard | [BV1qo4y1U7Nd · P7](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=7&t=1541) | 1541.870 | 731 | 重做 | — |
| 100 | Lunatic | [BV16M7CzmELo · P1](https://www.bilibili.com/video/BV16M7CzmELo/?p=1&t=1520) | 1520.400 | 774 | 重做 | — |

## Extra · 多多良小伞与封兽鵺

对照[连续实机录像](https://www.bilibili.com/video/BV1Pt411X7ZC/)和[Extra 攻略](https://wikiwiki.jp/thk/%E6%98%9F/EX)。No.101 见上文规律，No.102 根据每颗亮点从画面左侧飞入的时刻、斜率和速度拟合加速过程。No.103 按白光最亮的一帧定中心和角度，从 32 束开始每次增加两束，后段角度和间隔按前段推算。

No.104、110 分开处理原地散开的黑云和随鵺冲刺的暗幕，遮挡中的弹道为估计。No.105 的八艘红色飞碟与红色中玉保留各自的飞行时间。No.106 复看后把绿色短光弧分为 32 条向外和 32 条折返的轨道，开始时弯向同一侧。No.107 初版将飞碟当作直线飞行。逐艘拟合 16 艘蓝色飞碟的径向速度和转速，按实测光柱的起点和方向放出光束后，亮点覆盖从 7.9% 提高到 57.3%。

No.108 复看发现相邻两圈交会后仍继续向前，外圈沿用较早的发射中心。用第十六次角谐波分圈测定中心和相位，按约 6.89 个分析像素的间距，让相邻弹列沿相反方向走完 33.75 度对应的弦。修正前后的亮点覆盖为 25.3% 和 94.2%。No.109 分开计算垂直绿光、下滑的光环与斜穿的绿色米弹，飞碟被击破的时机固定。No.111 每轮三艘飞碟依次下落，两列黄色米弹先在飞碟身后交叉，再向外散开。后段的击破次序和米弹数量仍有偏差。

No.112 是耐久节选。表中 243 帧约 8.1 秒，包含一次竖向光柱分裂、错开、合拢的完整过程。另看了原片约 592 秒的横向分裂和 614 秒后的网格。网页保留两轮竖向、两轮横向，再进入交叉网格，减少重复轮次，隐藏敌机和自机射击。

No.113 按全程 44.927 秒校准。斜落光束沿自身方向同时散成一列白弹。三次清屏分别从 11.80、22.83、35.37 秒开始。下表时间从演示开头算起，指每段第一列光束散开的时刻，光束会提前进入画面。

| 首列散开 | 扫射方向 | 相邻列间隔 | 每列白弹 |
| ---: | --- | ---: | ---: |
| 2.77 秒 | 左侧起，左右交替 | 50 毫秒 | 4 |
| 15.07 秒 | 右侧起，左右交替，弹速降低 | 50 毫秒 | 6 |
| 24.67 秒 | 两侧同时起扫，逐轮换向 | 50 毫秒 | 4 |
| 36.43 秒 | 双侧齐射与单侧交错穿插 | 33 毫秒 | 3 |

约 43.03 秒后，剩余弹体减速，消弹范围从中心向外扩展。上射光束、被遮挡的白弹速度及收尾消弹范围为近似。重新校准时，`113.json` 的 `times` 取 `scripts/longplay/spans.json` 中 `12-113` 对应的完整选段。按上述复核步骤生成基础文件后，再运行 `node scripts/longplay/plan.mjs 全程目录 12-113` 重算全程路线，并以 `index` 更新全程索引。

| 编号 | 难度 | 实机 | 首帧（秒） | 帧数 | 覆盖 | 错时对照 |
| ---: | --- | --- | ---: | ---: | ---: | ---: |
| 101 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=93) | 93.200 | 424 | 重做 | — |
| 102 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=112) | 112.400 | 493 | 72.3% | 1.3% |
| 103 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=132) | 132.666 | 698 | 63.6% | 22.0% |
| 104 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=259) | 259.766 | 433 | 重做 | — |
| 105 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=291) | 291.000 | 769 | 重做 | — |
| 106 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=340) | 340.833 | 506 | 47.1% | 6.2% |
| 107 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=370) | 370.333 | 521 | 57.3% | 16.8% |
| 108 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=398) | 398.933 | 767 | 94.2% | 13.4% |
| 109 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=446) | 446.433 | 777 | 重做 | — |
| 110 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=499) | 499.066 | 776 | 重做 | — |
| 111 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=546) | 546.433 | 642 | 重做 | — |
| 112 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=573) | 573.300 | 243 | 60.6% | 39.6% |
| 113 | Extra | [BV1Pt411X7ZC · P1](https://www.bilibili.com/video/BV1Pt411X7ZC/?p=1&t=644) | 644.833 | 1348 | 86.7% | 18.6% |
