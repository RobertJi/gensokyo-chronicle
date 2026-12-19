# 《永夜抄》弹幕演示对照表

图鉴位于 `/th08/spellcards/?demos=1`。全作 222 个敌方编号合并为 118 个同名条目，另有 16 个自机条目。每个编号各用一份轨迹。辉夜的「永夜返」按五个时段拆分，每个时段四档，难度按钮上显示副题。

## 如何核对

用「弹幕观察」看运动方向，用「通关演示」看纸鹤。两种视图在同一时间求值。暂停时显示对照片段的原片时间，下一帧沿原始显示时间戳前进。链接跳到所在整秒，可按下表的小数时间定位。每个敌方演示总长 30 秒，27.5 秒后进入收取或节选结束画面。超出实机取样窗口时显示「延伸模拟」。

- 正篇 1–191 使用 [同屏分档录像](https://www.bilibili.com/video/BV1QGbz6BEVz/)。四画面依次为左上 Easy、右上 Normal、左下 Hard、右下 Lunatic。三画面上方为 Normal，左下和右下为 Hard 与 Lunatic。首张上下分别为 Hard 和 Lunatic。
- Extra 192–205 和 Last Word 206–222 使用 [单画幅录像的第 51–81 集](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=51)。单画幅及分屏都换算到 384×448 场地。
- 自机按 [发动录像](https://www.bilibili.com/video/BV1bA411N7YE/?t=118) 测起止、闪光和亮度变化。发动招式为独立几何示意。招式名称另见[自机资料](https://wikiwiki.jp/thk/%E6%B0%B8/Player)。

## 范围与误差

敌方取样共 98,962 个分档画面。同屏录像中同一时刻的不同难度分开计数。片段持续 10.7–22.9 秒，按时间戳逐帧测量。前四面 No.1–100 和 No.206 使用下文的发射模型。其余编号的弹心按颜色、局部明暗和速度关联。短暂失踪后只有前后速度、落点和弹型相符才续接。先在实机时间轴上抑制测量抖动，再用三次 Hermite 曲线插值。相邻曲段共用接点速度，转向处限制切线，匀速段不在每个采样点减速。开头和延伸段共用这套轨迹，延伸时复用取样序列，交接时上一轮的残弹沿末速度淡出。原片时长、片段时长、演示时长和实际出弹周期是四个不同的量。尚未逐档证明片段恰好覆盖一个完整循环。多阶段耐久只代表所选片段，后续换阵请看原片。

- 敌机精灵按站内立绘绘制。慧音在 Extra 道中和 No.214 使用白泽形态。横坐标取自底部敌机指示，纵坐标由倒计时圆环估计。二至四面按可见的发射中心和换位时刻估计敌机位置。No.203 按凤凰两翼中点补入移动轨迹。永夜返前四个时段按同心环中心定位。纸鹤、射击和收取时间由演示生成。程序在本模型内按每秒 120 次检查 222 条路线。碰撞半径、淡入阈值以及激光起效时间均为演示参数。
- 「密度」是原片候选点与拟合点逐帧计数的皮尔逊相关系数，分别统计全场和下方四分之三。表中「配对」是候选点中能在 4 场地像素内与计算点一对一配上的比例。「误差」是这些配对点的均方根距离，单位为场地像素。
- 这些指标用于检查取样、轨迹压缩和回放造成的偏差。测量和拟合使用同一批片段，候选点包含背景高光，也会漏掉遮挡、重叠和低对比度的弹。统计只覆盖有逐帧弹心观测的轨迹，另行拟合的光柱、环、暗弹补层和特效不计入配对结果。相关性和位置误差均不能证明弹数、外形、颜色或机制完全相同。
- 「天文密葬法」分开测量停驻的白色光团与暗心米弹。「徐福时空」用空心方札的内外亮差识别方框，另按相邻亮环半径拟合扩张速度。「正直者之死」的三次扫线与「极限火花」系列的换位、角度和宽度按片段补绘。可参阅[六面 A 资料](https://wikiwiki.jp/thk/%E6%B0%B8/6A)与[Extra 资料](https://wikiwiki.jp/thk/%E6%B0%B8/EX)。


## 移动平滑度

按每秒 60 次在 384×448 场地中对同一条轨迹连续取三点，计算前后两步位移向量之差。新版与 ff0844d 的均方根值如下。只统计实机取样时间内连续出现的弹体，光束、切换轨迹时的闪现和循环接缝不参与此项统计。正常加速与转向也会改变位移，因此这里同时保留实机配对误差作为约束。

| 弹型 | 原位移变化 | 新位移变化 | 变化超过 0.5 像素的占比 |
| --- | ---: | ---: | ---: |
| 小玉 | 0.1910 px | 0.0598 px | 3.599% → 0.181% |
| 大玉 | 0.2300 px | 0.0570 px | 4.888% → 0.112% |
| 其余弹体 | 0.1983 px | 0.0600 px | 3.738% → 0.152% |

全部配对点的均方根距离由约 0.97 增至 1.37 像素。相邻两帧之间按真实时间求值，尾弹跨过循环接缝时沿末端切线继续移动。纸鹤路径用更新后的坐标重算。

### No.1–13 一面

四个片段共 4,800 个分档画面。同一颗弹的编号由轮次、发射点、层和速度档决定。交叠、转向、敌机换位时保留编号。延伸段继续按弹龄求值，超过原片后的位置和瞄准方向为模拟。下表中的「配对」衡量画面中可见亮点的位置，无法证明每条轨迹都与实机完全重合。

- 萤符按八臂和十一臂分档，直线一轮各加两臂。青色小玉沿光迹停留，变蓝后向侧面散开并消隐，较大的蓝玉从换位后的中心射出。侧向加速度用连续多帧拟合，缺少观测时由固定函数补足。
- 灯符把减速横移后折返的米弹、直射扇和四个旋转光源分开求值。光源每隔 50、40、25、10 个原片帧发射一列五速蓝弹，依次对应 Easy 至 Lunatic。瞄准原片自机所在方向。
- 蠢符的白点逐个展开为米弹。Hard「夜虫风暴」第一轮五臂，第二轮六臂反转。Lunatic 有独立内圈。换位时的青色小玉用多个画面拟合发射点和速度，保留可连续追踪的部分。
- 隐虫使用独立的角度序列、加速量和轮次间隔。Lunatic 第二轮的内外圈重叠较多。单个亮点会覆盖多颗弹，全场和中下场的数量相关系数只有 0.735 和 0.748。用原片绿通道超过 160 的像素面积对照模拟弹心圆盘的并集，避开顶端和底端界面后，相关系数为 0.848 和 0.827。

四组都同时检查亮区面积、双向点位配对和轨迹连续性。No.9 的 47,047 个候选点中，41,475 个在 4 像素内配对。原先的短轨迹直接跟随亮点，位置配对率更高，但交叠时会消失。改用连续模型后，这档的配对率由 95.4% 降至 88.2%，配对误差由 0.99 增至 1.79 像素。亮区面积相关系数为 0.976 和 0.946。按每秒 120 次检查一面全部编号，记录 9,244,331 次场内连续移动。只有萤符变蓝后允许在场内逐步消隐。

### No.14–32 二面

P5–9 共 7,443 个分档画面。两种视图共用同一个时钟。每颗弹按轮次、分支和发射次序分配编号，停驻、转向和交叠时保持编号。每秒检查 120 次至 27.5 秒，共核对 8,762,866 次场内连续移动。取样窗口末尾保留已发射的弹，延伸段按同一套公式继续。

- 声符按各档的环径、层数和起始角展开，停住后分向两侧。蛾符和毒符把移动光源、沿途留下的小玉、大玉列与高难度的弹环分开计算。高难度斜向小玉按三束分裂。
- 鹰符按交叉光源的弯折点确定小玉落点，再沿局部切线展开。夜雀之歌的两轮放射弹错开 22.5°。Easy 的弹沿原方向前后分离，其他档向两侧展开。
- 夜盲遮罩只在通关演示中随纸鹤移动。原片只能量到亮区内的弹。尤其是「午夜中的合唱指挥」，绿弹各排的间距、方向和速度由可见区估计，暗区的弹数、路线和大玉延伸位置含有推算成分。

二面旧轨迹直接跟随局部亮点，交叠或变暗时容易中断。改为连续发射后，按表中 4 像素一对一标准，二面总体配对率降至 47.2%。夜盲时全场弹数可能增加而可见数下降，原始计数相关性有时为负，表中保留这些结果。

另从原片可见亮点朝模拟弹心检查 6 像素内的覆盖，分别与提前、延后 21 帧的结果对比。P7–9 还单独提取青色和绿色连通区域，检查同帧相应弹型的弹心。各档覆盖率为 50.7%–82.1%。此项允许相邻亮区对应同一颗弹，和下表的一对一配对不同。

### No.33–54 三面

P10–15 共 8,664 个分档画面。两种视图和纸鹤路线共用发射时间、坐标和弹速。弹体交叉、转向或从白色展开时保留编号。每秒检查 120 次至 27.5 秒，核对 15,193,837 次场内连续移动，另检查光柱两端的位置和亮度变化。

- 「最初的金字塔」按难度分一至四层。各层沿旋转三角形的六条有向边发射。三束紫色大玉另按发射方向和速度分层。
- 「短命的 137」与「三种神器」的散弹用间隔 10、17、32 帧的观测点推算发射向量，再用中间帧筛选和拟合。红蓝弹团分开计时。实机片段中取到五次弹团，第六次沿用第二次的左侧发射数据。神器的发光中心留在施法位置，慧音可以先移向下一处。「乡」开场的两圈大玉各有 32 颗，外圈速度为内圈的 4/3。
- 四张「危机」分别计算各发射点的角度和方向。Hard 和 Lunatic 在转弯前后四帧内平滑改变速度，保留前后的直线段。
- 终符与虚史的短光柱有独立的头尾。「高天原」按预告、起效、熄灭三段控制长光柱。延伸部分继续计算出弹，旧弹移出场地后才移除。部分发射角、光源位置、被遮挡的弹和后续波次由观测推算。

按下表的 4 像素一对一配对标准，三面原片候选点总体配对率为 53.3%。旧版会将同一颗弹的多段短轨、光柱上的亮点也作为弹心，改版后此项会下降。尤其是 No.48，普通弹很少，单算弹心只能配上 10.5% 的候选点。

No.48–54 另从原片逐帧检测直线。检测线的中点距亮起的模拟光柱中线不超过 6 场地像素、沿轴超出端点不超过 10 像素、方向差不超过 4° 时记为匹配。各档匹配率为 71.6%–91.1%。把亮起的光柱中线与普通弹心一起计算，6 像素内的亮点覆盖率为 76.5%–94.6%。两项同帧结果均高于提前、延后 21 帧的对照。亮点覆盖允许多对一，不能由此推断弹数相同。

### No.55–100 四面 A / B

P16–27 共 21,549 个分档画面。灵梦和魔理沙各 23 档。两种视图共用一个绝对时间轴，发射、停驻、转向和延伸均在同一条轨迹上计算。纸鹤路线按各档的弹幕和光柱重算。每秒采样 120 次至 27.5 秒，共检查 29,109,227 次场内连续移动，另查光柱端点和亮度。

- 灵梦的「二重结界」在边界两侧分别计算淡入淡出。「二重弹幕结界」的框内与框外弹流方向相反。八方阵的符札分两次转向，保留转向前后的直线。P19、P21 按连续多帧的明暗和轮廓识别停驻点，再沿发射方向寻找前后的移动段。密集交叉区和被遮挡的短列可能漏测或误连。
- 魔理沙的「星尘幻想」和「事件视界」分两段计算螺旋。P24 的两套光源反向旋转，星弹每六拍发四轮。「极限火花」系列把同一圈的星弹角度折叠到一个扇区，估计起始角和发射时刻。P26 的预警细线和发亮光柱共用位置。P27 有三次扫射，前两组星弹反向卷出。后续波次、密集星环的单颗位置和部分颜色为近似模拟。
- 下表 4 像素内一对一配对率在这 46 档合计为 23.9%。该指标计入原片里光柱、发光圆环、符札边缘等候选点，模拟侧只统计弹心。光柱占据大半个场地时，密度和配对率都偏低。No.90 仅配上 7.1%。这些数字与原先直接沿亮点回放的结果差异较大，不能视为逐弹复刻。
- 另按三面的直线标准比较 No.86–87 和 No.94–97，匹配率为 57.2%–87.2%。No.88–89 的光源多在画面外，能检出的长直线过少，未用该指标。P25、P27 按原片网格每 4×4 格内至少 9 格的三色通道均大于 220 提取高亮区，与模拟光柱实体求 Dice 重叠系数，七档为 0.660–0.824。同帧结果均高于提前或延后 21 帧的对照。未单独验证延伸部分的还原度。

### No.206「不合季节的蝴蝶风暴」

这张符卡单独按发射时刻、方位和弹龄求值。外圈六条白色弧线在转弯后逐点展开为彩蝶，内圈每次同时发出 24 枚蝶弹。红蓝换向只影响新发射的弹。每个发射位置和轮次决定一个固定编号，重叠时照常运动。原片有两段频繁重复帧，按各段的平均推进速度补间。第 15.05 秒后沿用同一时钟和发射规律，后续方位为模拟。

普通的亮点跟踪在交叠时会丢失弹心。旧版把这张符卡拆成 13,975 段，轨迹长度中位数仅 3 个原片帧。改为连续模型后，表中全部候选点的配对率由 85.4% 降为 76.5%，配对误差由 1.00 增至 1.85 场地像素。下表补充独立测量。脚本从 451 帧的 384×448 画面中按核心和外沿的明暗差选取 53,840 个清晰点，不用模拟位置筛选。白点和彩蝶分别在 4 像素内一对一配对。

| 时间轴 | 配对数 | 清晰点配对率 | 配对点均方根误差 |
| --- | ---: | ---: | ---: |
| 保留原片停帧的实测时刻 | 52,504 | 97.5% | 0.73 px |
| 页面连续播放的时刻 | 52,081 | 96.7% | 1.62 px |

连续性另按每秒 120 次检查至 27.5 秒。距场边至少 10 像素的蝶弹在下一次取样必须保留编号、颜色和不降低的透明度。此项包括延伸段，不包含最终收取时的消弹。


## 一面 · 莉格露

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 萤符「地上的流星」 | [Hard · P1](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=1&t=5) | 5.167 | 12.00 | 360 | 0.919 / 0.917 | 62.3% | 2.03 |
| 2 | 萤符「地上的彗星」 | [Lunatic · P1](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=1&t=5) | 5.167 | 12.00 | 360 | 0.813 / 0.825 | 55.5% | 2.17 |
| 3 | 灯符「萤光现象」 | [Easy · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.923 / 0.940 | 64.7% | 1.62 |
| 4 | 灯符「萤光现象」 | [Normal · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.962 / 0.962 | 61.9% | 1.86 |
| 5 | 灯符「萤光现象」 | [Hard · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.973 / 0.973 | 68.1% | 1.87 |
| 6 | 灯符「萤光现象」 | [Lunatic · P2](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=2&t=5) | 5.500 | 13.20 | 396 | 0.970 / 0.971 | 79.8% | 2.04 |
| 7 | 蠢符「小虫」 | [Easy · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.941 / 0.925 | 82.0% | 1.93 |
| 8 | 蠢符「小虫风暴」 | [Normal · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.963 / 0.970 | 70.0% | 1.56 |
| 9 | 蠢符「夜虫风暴」 | [Hard · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.970 / 0.971 | 88.2% | 1.79 |
| 10 | 蠢符「夜虫龙卷」 | [Lunatic · P3](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=3&t=4) | 4.667 | 12.40 | 372 | 0.962 / 0.965 | 90.2% | 1.70 |
| 11 | 隐虫「永夜蛰居」 | [Normal · P4](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=4&t=4) | 4.167 | 11.20 | 336 | 0.926 / 0.866 | 91.9% | 1.70 |
| 12 | 隐虫「永夜蛰居」 | [Hard · P4](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=4&t=4) | 4.167 | 11.20 | 336 | 0.861 / 0.848 | 92.0% | 1.95 |
| 13 | 隐虫「永夜蛰居」 | [Lunatic · P4](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=4&t=4) | 4.167 | 11.20 | 336 | 0.735 / 0.748 | 95.2% | 1.86 |

## 二面 · 米斯蒂娅

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 14 | 声符「枭的夜鸣声」 | [Easy · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.644 / 0.560 | 42.7% | 2.34 |
| 15 | 声符「枭的夜鸣声」 | [Normal · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.787 / 0.755 | 41.3% | 2.43 |
| 16 | 声符「木菟咆哮」 | [Hard · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.791 / 0.797 | 50.7% | 2.51 |
| 17 | 声符「木菟咆哮」 | [Lunatic · P5](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=5&t=4) | 4.333 | 12.20 | 366 | 0.776 / 0.805 | 51.2% | 2.41 |
| 18 | 蛾符「天蛾的蛊道」 | [Easy · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.903 / 0.927 | 46.8% | 2.21 |
| 19 | 蛾符「天蛾的蛊道」 | [Normal · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.842 / 0.902 | 32.2% | 2.22 |
| 20 | 毒符「毒蛾的鳞粉」 | [Hard · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.945 / 0.932 | 76.2% | 1.85 |
| 21 | 猛毒「毒蛾的黑暗演舞」 | [Lunatic · P6](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=6&t=5) | 5.267 | 14.00 | 420 | 0.943 / 0.933 | 70.5% | 2.19 |
| 22 | 鹰符「祸延疾冲」 | [Easy · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.616 / 0.709 | 43.4% | 2.11 |
| 23 | 鹰符「祸延疾冲」 | [Normal · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.390 / 0.606 | 44.3% | 2.02 |
| 24 | 鹰符「祸延疾冲」 | [Hard · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.515 / 0.581 | 50.6% | 2.12 |
| 25 | 鹰符「祸延疾冲」 | [Lunatic · P7](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=7&t=5) | 5.267 | 13.70 | 411 | 0.219 / 0.315 | 40.2% | 2.04 |
| 26 | 夜盲「夜雀之歌」 | [Easy · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | -0.274 / -0.287 | 23.4% | 2.23 |
| 27 | 夜盲「夜雀之歌」 | [Normal · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | -0.242 / -0.249 | 18.8% | 2.43 |
| 28 | 夜盲「夜雀之歌」 | [Hard · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | 0.195 / 0.054 | 24.8% | 2.42 |
| 29 | 夜盲「夜雀之歌」 | [Lunatic · P8](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=8&t=4) | 4.267 | 12.00 | 360 | 0.239 / 0.015 | 21.5% | 2.37 |
| 30 | 夜雀「午夜中的合唱指挥」 | [Normal · P9](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=9&t=4) | 4.867 | 13.50 | 405 | 0.267 / 0.252 | 20.4% | 2.40 |
| 31 | 夜雀「午夜中的合唱指挥」 | [Hard · P9](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=9&t=4) | 4.867 | 13.50 | 405 | -0.040 / -0.056 | 25.3% | 2.31 |
| 32 | 夜雀「午夜中的合唱指挥」 | [Lunatic · P9](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=9&t=4) | 4.867 | 13.50 | 405 | -0.063 / -0.027 | 26.4% | 2.06 |

## 三面 · 慧音

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 33 | 产灵「最初的金字塔」 | [Easy · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.498 / 0.552 | 41.8% | 1.49 |
| 34 | 产灵「最初的金字塔」 | [Normal · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.772 / 0.804 | 45.0% | 1.59 |
| 35 | 产灵「最初的金字塔」 | [Hard · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.877 / 0.880 | 69.7% | 1.76 |
| 36 | 产灵「最初的金字塔」 | [Lunatic · P10](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=10&t=4) | 4.700 | 13.00 | 390 | 0.893 / 0.895 | 71.4% | 1.78 |
| 37 | 始符「短命的 137」 | [Normal · P11](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=11&t=3) | 3.967 | 14.80 | 444 | 0.912 / 0.873 | 58.0% | 1.38 |
| 38 | 始符「短命的 137」 | [Hard · P11](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=11&t=3) | 3.967 | 14.80 | 444 | 0.878 / 0.861 | 55.0% | 1.43 |
| 39 | 始符「短命的 137」 | [Lunatic · P11](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=11&t=3) | 3.967 | 14.80 | 444 | 0.818 / 0.761 | 53.4% | 1.48 |
| 40 | 野符「武烈的危机」 | [Easy · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.886 / 0.845 | 62.5% | 1.38 |
| 41 | 野符「将门的危机」 | [Normal · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.976 / 0.972 | 68.9% | 1.48 |
| 42 | 野符「义满的危机」 | [Hard · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.647 / 0.641 | 79.6% | 1.97 |
| 43 | 野符「GHQ 的危机」 | [Lunatic · P12](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=12&t=4) | 4.667 | 13.50 | 405 | 0.890 / 0.881 | 79.1% | 1.87 |
| 44 | 国符「三种神器 剑」 | [Easy · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.653 / 0.583 | 56.1% | 1.33 |
| 45 | 国符「三种神器 玉」 | [Normal · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.961 / 0.960 | 52.9% | 1.26 |
| 46 | 国符「三种神器 镜」 | [Hard · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.910 / 0.917 | 61.3% | 1.39 |
| 47 | 国体「三种神器 乡」 | [Lunatic · P13](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=13&t=4) | 4.500 | 12.50 | 375 | 0.918 / 0.935 | 79.5% | 1.34 |
| 48 | 终符「幻想天皇」 | [Easy · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.580 / 0.540 | 10.5% | 1.46 |
| 49 | 终符「幻想天皇」 | [Normal · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.877 / 0.830 | 26.9% | 1.70 |
| 50 | 虚史「幻想乡传说」 | [Hard · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.795 / 0.737 | 41.2% | 1.77 |
| 51 | 虚史「幻想乡传说」 | [Lunatic · P14](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=14&t=4) | 4.933 | 13.10 | 393 | 0.761 / 0.700 | 32.8% | 1.53 |
| 52 | 未来「高天原」 | [Normal · P15](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=15&t=4) | 4.667 | 12.00 | 360 | 0.903 / 0.839 | 39.0% | 1.50 |
| 53 | 未来「高天原」 | [Hard · P15](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=15&t=4) | 4.667 | 12.00 | 360 | 0.888 / 0.805 | 33.5% | 1.51 |
| 54 | 未来「高天原」 | [Lunatic · P15](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=15&t=4) | 4.667 | 12.00 | 360 | 0.876 / 0.817 | 49.1% | 1.54 |

## 四面 A · 灵梦

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 55 | 梦符「二重结界」 | [Easy · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.868 / 0.883 | 19.8% | 2.75 |
| 56 | 梦符「二重结界」 | [Normal · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.871 / 0.891 | 17.0% | 2.74 |
| 57 | 梦境「二重大结界」 | [Hard · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.867 / 0.876 | 16.0% | 2.87 |
| 58 | 梦境「二重大结界」 | [Lunatic · P16](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=16&t=4) | 4.467 | 13.80 | 414 | 0.873 / 0.877 | 15.5% | 2.86 |
| 59 | 灵符「梦想封印 散」 | [Easy · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.399 / 0.544 | 17.3% | 2.29 |
| 60 | 灵符「梦想封印 散」 | [Normal · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.313 / 0.510 | 13.0% | 2.65 |
| 61 | 散灵「梦想封印 寂」 | [Hard · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.362 / 0.394 | 14.3% | 2.35 |
| 62 | 散灵「梦想封印 寂」 | [Lunatic · P17](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=17&t=5) | 5.333 | 14.40 | 432 | 0.361 / 0.586 | 16.0% | 2.22 |
| 63 | 梦符「封魔阵」 | [Easy · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.528 / 0.568 | 23.1% | 2.46 |
| 64 | 梦符「封魔阵」 | [Normal · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.576 / 0.600 | 33.9% | 2.19 |
| 65 | 神技「八方鬼缚阵」 | [Hard · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.597 / 0.617 | 33.8% | 2.29 |
| 66 | 神技「八方龙杀阵」 | [Lunatic · P18](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=18&t=4) | 4.433 | 11.00 | 330 | 0.552 / 0.601 | 30.9% | 2.47 |
| 67 | 灵符「梦想封印 集」 | [Easy · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.833 / 0.861 | 20.5% | 2.35 |
| 68 | 灵符「梦想封印 集」 | [Normal · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.926 / 0.929 | 17.4% | 2.47 |
| 69 | 回灵「梦想封印 侘」 | [Hard · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.906 / 0.921 | 17.4% | 2.51 |
| 70 | 回灵「梦想封印 侘」 | [Lunatic · P19](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=19&t=5) | 5.067 | 14.00 | 420 | 0.904 / 0.914 | 18.5% | 2.49 |
| 71 | 境界「二重弹幕结界」 | [Easy · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.879 / 0.897 | 59.7% | 1.99 |
| 72 | 境界「二重弹幕结界」 | [Normal · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.949 / 0.957 | 36.8% | 2.53 |
| 73 | 大结界「博丽弹幕结界」 | [Hard · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.902 / 0.905 | 33.6% | 2.77 |
| 74 | 大结界「博丽弹幕结界」 | [Lunatic · P20](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=20&t=4) | 4.500 | 16.50 | 495 | 0.948 / 0.947 | 41.9% | 2.57 |
| 75 | 神灵「梦想封印 瞬」 | [Normal · P21](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=21&t=3) | 3.133 | 16.30 | 489 | 0.836 / 0.758 | 9.2% | 2.99 |
| 76 | 神灵「梦想封印 瞬」 | [Hard · P21](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=21&t=3) | 3.133 | 16.30 | 489 | 0.845 / 0.743 | 10.0% | 3.01 |
| 77 | 神灵「梦想封印 瞬」 | [Lunatic · P21](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=21&t=3) | 3.133 | 16.30 | 489 | 0.814 / 0.779 | 9.4% | 2.96 |

## 四面 B · 魔理沙

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 78 | 魔符「银河」 | [Easy · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.469 / 0.442 | 19.8% | 1.97 |
| 79 | 魔符「银河」 | [Normal · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.649 / 0.668 | 25.2% | 1.96 |
| 80 | 魔空「小行星带」 | [Hard · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.819 / 0.792 | 56.1% | 1.98 |
| 81 | 魔空「小行星带」 | [Lunatic · P22](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=22&t=4) | 4.300 | 11.00 | 330 | 0.800 / 0.759 | 60.1% | 2.02 |
| 82 | 魔符「星尘幻想」 | [Easy · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.881 / 0.882 | 41.2% | 2.55 |
| 83 | 魔符「星尘幻想」 | [Normal · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.853 / 0.858 | 38.5% | 2.38 |
| 84 | 黑魔「事件视界」 | [Hard · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.847 / 0.837 | 48.1% | 2.54 |
| 85 | 黑魔「事件视界」 | [Lunatic · P23](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=23&t=4) | 4.567 | 18.10 | 543 | 0.890 / 0.876 | 53.2% | 2.55 |
| 86 | 恋符「非定向光线」 | [Easy · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.320 / 0.335 | 9.2% | 2.17 |
| 87 | 恋符「非定向光线」 | [Normal · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.329 / 0.518 | 10.0% | 2.15 |
| 88 | 恋风「星光台风」 | [Hard · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.651 / 0.637 | 11.8% | 2.31 |
| 89 | 恋风「星光台风」 | [Lunatic · P24](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=24&t=4) | 4.300 | 19.20 | 576 | 0.713 / 0.671 | 16.4% | 2.34 |
| 90 | 恋符「极限火花」 | [Easy · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.400 / 0.222 | 7.1% | 2.59 |
| 91 | 恋符「极限火花」 | [Normal · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.527 / 0.509 | 9.1% | 2.60 |
| 92 | 恋心「二重火花」 | [Hard · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.680 / 0.608 | 11.1% | 2.58 |
| 93 | 恋心「二重火花」 | [Lunatic · P25](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=25&t=5) | 5.667 | 17.90 | 537 | 0.671 / 0.607 | 15.3% | 2.47 |
| 94 | 光符「地球光」 | [Easy · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.568 / 0.493 | 32.9% | 2.40 |
| 95 | 光符「地球光」 | [Normal · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.615 / 0.597 | 24.3% | 2.44 |
| 96 | 光击「击月」 | [Hard · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.837 / 0.846 | 33.3% | 2.52 |
| 97 | 光击「击月」 | [Lunatic · P26](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=26&t=4) | 4.733 | 15.70 | 471 | 0.903 / 0.932 | 34.5% | 2.47 |
| 98 | 魔炮「Final Spark」 | [Normal · P27](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=27&t=4) | 4.367 | 21.00 | 630 | 0.381 / 0.267 | 12.2% | 2.80 |
| 99 | 魔炮「Final Spark」 | [Hard · P27](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=27&t=4) | 4.367 | 21.00 | 630 | 0.432 / 0.207 | 11.9% | 2.81 |
| 100 | 魔炮「Final Master Spark」 | [Lunatic · P27](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=27&t=4) | 4.367 | 21.00 | 630 | 0.348 / 0.216 | 12.4% | 2.81 |

## 五面 · 铃仙

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 101 | 波符「赤眼催眠（Mind Shaker）」 | [Easy · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.972 / 0.968 | 79.3% | 1.14 |
| 102 | 波符「赤眼催眠（Mind Shaker）」 | [Normal · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.985 / 0.987 | 74.0% | 1.12 |
| 103 | 幻波「赤眼催眠（Mind Blowing）」 | [Hard · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.990 / 0.988 | 85.7% | 1.15 |
| 104 | 幻波「赤眼催眠（Mind Blowing）」 | [Lunatic · P28](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=28&t=4) | 4.100 | 13.20 | 396 | 0.983 / 0.979 | 85.9% | 1.15 |
| 105 | 狂符「幻视调律（Visionary Tuning）」 | [Easy · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.988 / 0.985 | 79.4% | 1.00 |
| 106 | 狂符「幻视调律（Visionary Tuning）」 | [Normal · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.990 / 0.991 | 73.7% | 1.06 |
| 107 | 狂视「狂视调律（Illusion Seeker）」 | [Hard · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.994 / 0.992 | 86.7% | 1.04 |
| 108 | 狂视「狂视调律（Illusion Seeker）」 | [Lunatic · P29](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=29&t=4) | 4.267 | 15.60 | 468 | 0.993 / 0.992 | 85.9% | 1.03 |
| 109 | 懒符「生神停止（Idling Wave）」 | [Easy · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.955 / 0.930 | 71.2% | 1.15 |
| 110 | 懒符「生神停止（Idling Wave）」 | [Normal · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.977 / 0.976 | 70.4% | 1.17 |
| 111 | 懒惰「生神停止（Mind Stopper）」 | [Hard · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.982 / 0.976 | 81.9% | 1.23 |
| 112 | 懒惰「生神停止（Mind Stopper）」 | [Lunatic · P30](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=30&t=4) | 4.500 | 17.40 | 522 | 0.982 / 0.976 | 83.1% | 1.21 |
| 113 | 散符「真实之月（Invisible Full Moon）」 | [Easy · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.997 / 0.997 | 89.7% | 0.99 |
| 114 | 散符「真实之月（Invisible Full Moon）」 | [Normal · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.996 / 0.996 | 82.3% | 1.00 |
| 115 | 散符「真实之月（Invisible Full Moon）」 | [Hard · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.997 / 0.997 | 91.5% | 1.01 |
| 116 | 散符「真实之月（Invisible Full Moon）」 | [Lunatic · P31](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=31&t=4) | 4.200 | 13.30 | 399 | 0.997 / 0.997 | 91.3% | 1.04 |
| 117 | 月眼「月兔远隔催眠术（Tele-Mesmerism）」 | [Normal · P32](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=32&t=3) | 3.633 | 10.70 | 321 | 0.985 / 0.981 | 82.6% | 1.14 |
| 118 | 月眼「月兔远隔催眠术（Tele-Mesmerism）」 | [Hard · P32](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=32&t=3) | 3.633 | 10.70 | 321 | 0.992 / 0.990 | 83.7% | 1.15 |
| 119 | 月眼「月兔远隔催眠术（Tele-Mesmerism）」 | [Lunatic · P32](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=32&t=3) | 3.633 | 10.70 | 321 | 0.991 / 0.988 | 83.4% | 1.20 |

## 六面 A · 永琳

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 120 | 天丸「壶中的天地」 | [Easy · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.995 / 0.994 | 89.1% | 1.19 |
| 121 | 天丸「壶中的天地」 | [Normal · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.992 / 0.993 | 77.8% | 1.18 |
| 122 | 天丸「壶中的天地」 | [Hard · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.994 / 0.993 | 89.1% | 1.18 |
| 123 | 天丸「壶中的天地」 | [Lunatic · P33](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=33&t=4) | 4.300 | 14.00 | 420 | 0.995 / 0.994 | 89.4% | 1.18 |
| 124 | 觉神「神代的记忆」 | [Easy · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.986 / 0.987 | 83.2% | 1.14 |
| 125 | 觉神「神代的记忆」 | [Normal · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.967 / 0.980 | 84.3% | 1.14 |
| 126 | 神符「天人的族谱」 | [Hard · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.982 / 0.983 | 85.5% | 1.19 |
| 127 | 神符「天人的族谱」 | [Lunatic · P34](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=34&t=4) | 4.567 | 13.80 | 414 | 0.978 / 0.978 | 86.6% | 1.16 |
| 128 | 苏活「生命游戏 -Life Game-」 | [Easy · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.991 / 0.992 | 93.3% | 0.91 |
| 129 | 苏活「生命游戏 -Life Game-」 | [Normal · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.986 / 0.991 | 92.7% | 0.97 |
| 130 | 苏生「Rising Game」 | [Hard · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.987 / 0.988 | 91.7% | 1.04 |
| 131 | 苏生「Rising Game」 | [Lunatic · P35](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=35&t=4) | 4.867 | 16.30 | 489 | 0.992 / 0.992 | 93.1% | 1.07 |
| 132 | 操神「思兼装置」 | [Easy · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.993 / 0.990 | 76.4% | 1.20 |
| 133 | 操神「思兼装置」 | [Normal · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.995 / 0.995 | 68.8% | 1.12 |
| 134 | 神脑「思兼脑」 | [Hard · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.990 / 0.985 | 80.0% | 1.20 |
| 135 | 神脑「思兼脑」 | [Lunatic · P36](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=36&t=5) | 5.367 | 17.60 | 528 | 0.993 / 0.992 | 84.6% | 1.14 |
| 136 | 天咒「阿波罗 13」 | [Easy · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.963 / 0.948 | 76.1% | 1.22 |
| 137 | 天咒「阿波罗 13」 | [Normal · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.957 / 0.939 | 70.2% | 1.23 |
| 138 | 天咒「阿波罗 13」 | [Hard · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.939 / 0.908 | 74.0% | 1.23 |
| 139 | 天咒「阿波罗 13」 | [Lunatic · P37](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=37&t=4) | 4.967 | 13.50 | 405 | 0.938 / 0.923 | 73.2% | 1.24 |
| 140 | 秘术「天文密葬法」 | [Easy · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.934 / 0.915 | 64.5% | 1.22 |
| 141 | 秘术「天文密葬法」 | [Normal · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.950 / 0.938 | 67.9% | 1.22 |
| 142 | 秘术「天文密葬法」 | [Hard · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.938 / 0.925 | 72.3% | 1.24 |
| 143 | 秘术「天文密葬法」 | [Lunatic · P38](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=38&t=6) | 6.600 | 20.20 | 606 | 0.924 / 0.916 | 69.5% | 1.20 |
| 144 | 禁药「蓬莱之药」 | [Easy · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.994 / 0.995 | 82.2% | 1.19 |
| 145 | 禁药「蓬莱之药」 | [Normal · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.991 / 0.993 | 75.5% | 1.19 |
| 146 | 禁药「蓬莱之药」 | [Hard · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.993 / 0.994 | 84.5% | 1.18 |
| 147 | 禁药「蓬莱之药」 | [Lunatic · P39](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=39&t=5) | 5.300 | 21.50 | 645 | 0.988 / 0.989 | 83.1% | 1.18 |

## 六面 B 道中 · 永琳

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 148 | 药符「壶中的大银河」 | [Easy · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.993 / 0.991 | 84.6% | 1.15 |
| 149 | 药符「壶中的大银河」 | [Normal · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.989 / 0.991 | 67.0% | 1.14 |
| 150 | 药符「壶中的大银河」 | [Hard · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.994 / 0.992 | 84.9% | 1.23 |
| 151 | 药符「壶中的大银河」 | [Lunatic · P40](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=40&t=4) | 4.233 | 14.15 | 424 | 0.994 / 0.992 | 85.3% | 1.16 |

## 六面 B · 辉夜

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 152 | 难题「龙颈之玉 -五色的弹丸-」 | [Easy · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.964 / 0.973 | 73.3% | 1.17 |
| 153 | 难题「龙颈之玉 -五色的弹丸-」 | [Normal · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.966 / 0.983 | 69.1% | 1.07 |
| 154 | 神宝「Brilliant Dragon Bullet」 | [Hard · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.957 / 0.980 | 79.1% | 1.11 |
| 155 | 神宝「Brilliant Dragon Bullet」 | [Lunatic · P41](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=41&t=4) | 4.633 | 13.70 | 411 | 0.976 / 0.987 | 78.9% | 1.12 |
| 156 | 难题「佛的御石之钵 -不碎的意志-」 | [Easy · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.975 / 0.975 | 78.8% | 0.98 |
| 157 | 难题「佛的御石之钵 -不碎的意志-」 | [Normal · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.955 / 0.957 | 73.3% | 1.01 |
| 158 | 神宝「Buddhist Diamond」 | [Hard · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.956 / 0.949 | 81.1% | 1.03 |
| 159 | 神宝「Buddhist Diamond」 | [Lunatic · P42](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=42&t=4) | 4.400 | 14.10 | 423 | 0.967 / 0.962 | 82.4% | 1.03 |
| 160 | 难题「火鼠的皮衣 -不焦躁的内心-」 | [Easy · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.976 / 0.968 | 80.3% | 1.14 |
| 161 | 难题「火鼠的皮衣 -不焦躁的内心-」 | [Normal · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.972 / 0.962 | 76.6% | 1.12 |
| 162 | 神宝「Salamander Shield」 | [Hard · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.968 / 0.962 | 76.7% | 1.16 |
| 163 | 神宝「Salamander Shield」 | [Lunatic · P43](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=43&t=4) | 4.500 | 14.00 | 420 | 0.975 / 0.971 | 75.9% | 1.20 |
| 164 | 难题「燕的子安贝 -永命线-」 | [Easy · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.997 / 0.996 | 80.3% | 0.92 |
| 165 | 难题「燕的子安贝 -永命线-」 | [Normal · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.994 / 0.995 | 82.6% | 1.02 |
| 166 | 神宝「Life Spring Infinity」 | [Hard · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.993 / 0.993 | 82.2% | 0.96 |
| 167 | 神宝「Life Spring Infinity」 | [Lunatic · P44](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=44&t=5) | 5.467 | 15.60 | 468 | 0.994 / 0.994 | 82.9% | 0.95 |
| 168 | 难题「蓬莱的弹枝 -虹色的弹幕-」 | [Easy · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.966 / 0.955 | 77.8% | 1.17 |
| 169 | 难题「蓬莱的弹枝 -虹色的弹幕-」 | [Normal · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.967 / 0.980 | 72.8% | 1.13 |
| 170 | 神宝「蓬莱的玉枝 -梦色之乡-」 | [Hard · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.993 / 0.989 | 88.0% | 1.18 |
| 171 | 神宝「蓬莱的玉枝 -梦色之乡-」 | [Lunatic · P45](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=45&t=5) | 5.567 | 17.70 | 531 | 0.994 / 0.990 | 87.4% | 1.18 |

## 永夜返 · 五个时段

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 172 | 「永夜返」· 月相 初月 | [Easy · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 93.1% | 1.26 |
| 173 | 「永夜返」· 月相 三日月 | [Normal · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 91.4% | 1.24 |
| 174 | 「永夜返」· 月相 上つ弓張 | [Hard · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 93.2% | 1.25 |
| 175 | 「永夜返」· 月相 待宵 | [Lunatic · P46](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=46&t=4) | 4.533 | 14.10 | 423 | 0.998 / 0.998 | 93.3% | 1.22 |
| 176 | 「永夜返」· 子时 子の刻 | [Easy · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.995 / 0.994 | 95.4% | 0.99 |
| 177 | 「永夜返」· 子时 子の二つ | [Normal · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.998 / 0.997 | 94.6% | 0.99 |
| 178 | 「永夜返」· 子时 子の三つ | [Hard · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.996 / 0.996 | 95.8% | 0.99 |
| 179 | 「永夜返」· 子时 子の四つ | [Lunatic · P47](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=47&t=4) | 4.700 | 14.00 | 420 | 0.995 / 0.995 | 95.3% | 0.98 |
| 180 | 「永夜返」· 丑时 丑の刻 | [Easy · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.930 / 0.913 | 81.0% | 1.20 |
| 181 | 「永夜返」· 丑时 丑の二つ | [Normal · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.898 / 0.900 | 76.9% | 1.11 |
| 182 | 「永夜返」· 丑时 丑三つ時 | [Hard · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.922 / 0.903 | 89.0% | 1.12 |
| 183 | 「永夜返」· 丑时 丑の四つ | [Lunatic · P48](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=48&t=4) | 4.500 | 14.50 | 435 | 0.912 / 0.899 | 90.0% | 1.12 |
| 184 | 「永夜返」· 寅时 寅の刻 | [Easy · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.988 / 0.984 | 91.0% | 1.03 |
| 185 | 「永夜返」· 寅时 寅の二つ | [Normal · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.987 / 0.983 | 85.9% | 1.06 |
| 186 | 「永夜返」· 寅时 寅の三つ | [Hard · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.990 / 0.987 | 88.2% | 1.09 |
| 187 | 「永夜返」· 寅时 寅の四つ | [Lunatic · P49](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=49&t=4) | 4.500 | 14.60 | 438 | 0.993 / 0.990 | 89.9% | 1.03 |
| 188 | 「永夜返」· 天明 朝靄 | [Easy · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.863 / 0.852 | 81.3% | 1.15 |
| 189 | 「永夜返」· 天明 夜明け | [Normal · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.820 / 0.864 | 78.1% | 1.16 |
| 190 | 「永夜返」· 天明 明けの明星 | [Hard · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.869 / 0.864 | 82.2% | 1.17 |
| 191 | 「永夜返」· 天明 世明け | [Lunatic · P50](https://www.bilibili.com/video/BV1QGbz6BEVz/?p=50&t=5) | 5.133 | 19.00 | 570 | 0.851 / 0.857 | 81.7% | 1.18 |

## Extra 道中 · 慧音

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 192 | 旧史「旧秘境史 -Old History-」 | [Extra · P51](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=51&t=4) | 4.304 | 11.50 | 345 | 0.994 / 0.990 | 93.0% | 0.96 |
| 193 | 转世「一条戾桥」 | [Extra · P52](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=52&t=3) | 3.370 | 14.90 | 447 | 0.989 / 0.984 | 91.1% | 1.20 |
| 194 | 新史「新幻想史 -Next History-」 | [Extra · P53](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=53&t=4) | 4.505 | 12.00 | 360 | 0.992 / 0.982 | 85.6% | 1.21 |

## Extra · 妹红

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 195 | 时效「月岩笠的诅咒」 | [Extra · P54](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=54&t=3) | 3.203 | 13.65 | 409 | 0.989 / 0.988 | 88.5% | 1.04 |
| 196 | 不死「火鸟 -凤翼天翔-」 | [Extra · P55](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=55&t=4) | 4.137 | 14.15 | 424 | 0.993 / 0.992 | 83.8% | 0.95 |
| 197 | 藤原「灭罪寺院伤」 | [Extra · P56](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=56&t=4) | 4.238 | 13.30 | 398 | 0.984 / 0.983 | 81.2% | 1.21 |
| 198 | 不死「徐福时空」 | [Extra · P57](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=57&t=4) | 4.605 | 16.50 | 495 | 0.995 / 0.994 | 83.8% | 0.93 |
| 199 | 灭罪「正直者之死」 | [Extra · P58](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=58&t=4) | 4.004 | 13.45 | 403 | 0.970 / 0.965 | 89.7% | 1.26 |
| 200 | 虚人「无」 | [Extra · P59](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=59&t=5) | 5.205 | 17.00 | 510 | 0.992 / 0.980 | 86.5% | 1.07 |
| 201 | 不灭「不死鸟之尾」 | [Extra · P60](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=60&t=5) | 5.939 | 14.50 | 434 | 0.985 / 0.976 | 88.3% | 1.04 |
| 202 | 蓬莱「凯风快晴 -Fujiyama Volcano-」 | [Extra · P61](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=61&t=4) | 4.705 | 17.00 | 509 | 0.980 / 0.970 | 86.4% | 1.06 |
| 203 | 「不死鸟附体」 | [Extra · P62](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=62&t=5) | 5.005 | 22.50 | 675 | 0.991 / 0.992 | 81.4% | 1.26 |
| 204 | 「蓬莱人形」 | [Extra · P63](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=63&t=5) | 5.472 | 21.00 | 629 | 0.972 / 0.961 | 84.9% | 1.13 |
| 205 | 「Imperishable Shooting」 | [Extra · P64](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=64&t=4) | 4.671 | 21.50 | 645 | 0.985 / 0.987 | 85.3% | 0.85 |

## Last Word

| 编号 | 符卡 | 难度与实机 | 原片起点 | 对照秒数 | 帧数 | 密度（全场／中下场） | 配对 | 误差 |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 206 | 莉格露·奈特巴格 · 「不合季节的蝴蝶风暴」 | [LastWord · P65](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=65&t=3) | 3.303 | 15.04 | 451 | 0.954 / 0.945 | 76.5% | 1.85 |
| 207 | 米斯蒂娅·萝蕾拉 · 「盲目的夜雀」 | [LastWord · P66](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=66&t=3) | 3.904 | 13.60 | 408 | 0.983 / 0.983 | 85.2% | 1.14 |
| 208 | 上白泽慧音 · 「日出国之天子」 | [LastWord · P67](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=67&t=4) | 4.371 | 16.00 | 480 | 0.997 / 0.998 | 81.0% | 1.20 |
| 209 | 铃仙·优昙华院·因幡 · 「幻胧月睨（Lunatic Red Eyes）」 | [LastWord · P68](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=68&t=5) | 5.205 | 15.80 | 474 | 0.845 / 0.811 | 77.5% | 0.94 |
| 210 | 八意永琳 · 「天网蛛网捕蝶之法」 | [LastWord · P69](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=69&t=3) | 3.103 | 12.60 | 378 | 0.990 / 0.990 | 79.8% | 1.00 |
| 211 | 蓬莱山辉夜 · 「蓬莱的树海」 | [LastWord · P70](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=70&t=5) | 5.172 | 15.25 | 457 | 0.992 / 0.992 | 83.7% | 1.32 |
| 212 | 藤原妹红 · 「不死鸟重生」 | [LastWord · P71](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=71&t=4) | 4.171 | 14.60 | 438 | 0.995 / 0.993 | 77.9% | 1.15 |
| 213 | 因幡帝 · 「远古的骗术」 | [LastWord · P72](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=72&t=3) | 3.270 | 14.10 | 423 | 0.996 / 0.996 | 88.4% | 0.92 |
| 214 | 上白泽慧音 · 「无何有净化」 | [LastWord · P73](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=73&t=3) | 3.570 | 16.00 | 480 | 0.993 / 0.991 | 94.2% | 1.20 |
| 215 | 博丽灵梦 · 「梦想天生」 | [LastWord · P74](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=74&t=4) | 4.371 | 15.40 | 462 | 0.905 / 0.893 | 72.0% | 1.11 |
| 216 | 雾雨魔理沙 · 「Blazing Star」 | [LastWord · P75](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=75&t=3) | 3.670 | 17.70 | 531 | 0.978 / 0.968 | 77.2% | 1.03 |
| 217 | 十六夜咲夜 · 「Deflation World」 | [LastWord · P76](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=76&t=4) | 4.638 | 15.80 | 473 | 0.985 / 0.983 | 77.0% | 0.89 |
| 218 | 魂魄妖梦 · 「待宵反射卫星斩」 | [LastWord · P77](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=77&t=5) | 5.272 | 15.10 | 453 | 0.987 / 0.988 | 93.4% | 0.64 |
| 219 | 爱丽丝·玛格特洛依德 · 「Grand Guignol 座的怪人」 | [LastWord · P78](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=78&t=4) | 4.471 | 13.20 | 396 | 0.972 / 0.975 | 85.1% | 1.20 |
| 220 | 蕾米莉亚·斯卡蕾特 · 「Scarlet Destiny」 | [LastWord · P79](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=79&t=3) | 3.003 | 13.50 | 405 | 0.959 / 0.960 | 80.7% | 1.30 |
| 221 | 西行寺幽幽子 · 「西行寺无余涅槃」 | [LastWord · P80](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=80&t=4) | 4.004 | 14.80 | 444 | 0.985 / 0.985 | 84.7% | 0.80 |
| 222 | 八云紫 · 「深弹幕结界 -梦幻泡影-」 | [LastWord · P81](https://www.bilibili.com/video/BV1Bp4y1X7o2/?p=81&t=3) | 3.804 | 22.90 | 687 | 0.953 / 0.947 | 66.5% | 1.01 |

## 自机符卡与 Last Spell

16 段共 1,883 帧，时间范围列到最后一个采样画面。

| 编号 | 角色 | 名称与实机 | 原片秒数 | 帧数 |
| --- | --- | --- | ---: | ---: |
| P1 | 博丽灵梦 | [灵符「梦想妙珠」](https://www.bilibili.com/video/BV1bA411N7YE/?t=118) | 118.600–121.567 | 90 |
| P2 | 博丽灵梦 | [神灵「梦想封印 瞬」](https://www.bilibili.com/video/BV1bA411N7YE/?t=123) | 123.700–127.467 | 114 |
| P3 | 八云紫 | [境符「四重结界」](https://www.bilibili.com/video/BV1bA411N7YE/?t=129) | 129.467–133.967 | 136 |
| P4 | 八云紫 | [境界「永夜四重结界」](https://www.bilibili.com/video/BV1bA411N7YE/?t=136) | 136.433–140.367 | 119 |
| P5 | 雾雨魔理沙 | [恋符「极限火花」](https://www.bilibili.com/video/BV1bA411N7YE/?t=142) | 142.700–146.867 | 126 |
| P6 | 雾雨魔理沙 | [魔炮「Final Spark」](https://www.bilibili.com/video/BV1bA411N7YE/?t=149) | 149.400–154.767 | 162 |
| P7 | 爱丽丝·玛格特洛依德 | [魔符「Artful Sacrifice」](https://www.bilibili.com/video/BV1bA411N7YE/?t=157) | 157.533–161.567 | 122 |
| P8 | 爱丽丝·玛格特洛依德 | [魔操「Return Inanimateness」](https://www.bilibili.com/video/BV1bA411N7YE/?t=164) | 164.500–168.267 | 114 |
| P9 | 十六夜咲夜 | [幻符「杀人人偶」](https://www.bilibili.com/video/BV1bA411N7YE/?t=170) | 170.800–174.767 | 120 |
| P10 | 十六夜咲夜 | [幻葬「夜雾的幻影杀人鬼」](https://www.bilibili.com/video/BV1bA411N7YE/?t=178) | 178.167–181.967 | 115 |
| P11 | 蕾米莉亚·斯卡蕾特 | [红符「不夜城 Red」](https://www.bilibili.com/video/BV1bA411N7YE/?t=185) | 185.600–189.767 | 126 |
| P12 | 蕾米莉亚·斯卡蕾特 | [红魔「Scarlet Devil」](https://www.bilibili.com/video/BV1bA411N7YE/?t=192) | 192.533–197.267 | 143 |
| P13 | 魂魄妖梦 | [人符「现世斩」](https://www.bilibili.com/video/BV1bA411N7YE/?t=199) | 199.600–202.567 | 90 |
| P14 | 魂魄妖梦 | [人鬼「未来永劫斩」](https://www.bilibili.com/video/BV1bA411N7YE/?t=205) | 205.367–207.867 | 76 |
| P15 | 西行寺幽幽子 | [死符「Ghastly Dream」](https://www.bilibili.com/video/BV1bA411N7YE/?t=209) | 209.767–213.367 | 109 |
| P16 | 西行寺幽幽子 | [死蝶「华胥的永眠」](https://www.bilibili.com/video/BV1bA411N7YE/?t=216) | 216.567–220.567 | 121 |

## 复查与重建

在仓库根目录运行。Node 需支持直接导入 TypeScript。离线检查使用项目内的数值样本。网页检查需要 Python Playwright、Chrome 和正在提供本地页面的服务。

```powershell
node scripts/th08/check.mjs
node scripts/th08/check-motion.mjs
npm run build
python scripts/th08/check-render.py http://127.0.0.1:4321
node scripts/check-th07.mjs
node scripts/check-th06.mjs --th07
node scripts/check-th06.mjs
```

重新测量时把对应分集的本地源片放在项目外的同一目录，以 1.mp4 至 81.mp4 命名。保留源片的时间戳与 640×480 分屏或 720×480 单画幅尺寸。自机另传合集路径。Python 测量依赖 PyAV、NumPy、OpenCV。以下命令从源片重新生成全部中间记录和数值轨迹，网页仅按需读取当前编号的二进制文件。

```powershell
$ref = 'D:\references\th08'
python scripts/th08/measure.py $ref
python -B scripts/th08/emitters.py $ref
$numbers = 1..222
node scripts/th08/track.mjs $ref @numbers
node scripts/th08/pack.mjs $ref @numbers
node scripts/th08/route.mjs $ref @numbers
node scripts/th08/archive.mjs $ref
node scripts/th08/compare.mjs $ref
python scripts/th08/activation.py "$ref\players.mp4"
node scripts/th08/check.mjs
```

单独重做某一角色时，前两个 Python 脚本接受分集号列表，后续 track、pack、route 接受原始符卡编号列表。archive 合并全部编号，需要同一目录里保留其他编号的中间结果。compare 从源观测点和打包后的实际轨迹重新配对。未在网站中嵌入源视频、原始帧或游戏贴图。
