# 完整符卡演示

[永夜返五段连播](https://gensokyo.robertji.com/th08/spellcards/?demos=1&relay=1#th08-172) 按所选难度从第一段播到第五段。五段共享进度条，只有末段保留收取动画。在连播中切回单张，会停留在正在看的那一段。

[逐档记录](./longplay.csv) 包含八作的 82 档单卡和永夜返 20 档。TH06 No.63、64 改由规则生成，见 th06-demos.md。先前已经按完整时长播放的 TH08 No.222 单独保留。TH13 六面终符的四档为 No.103–106。每档都按录像的宣言、展开和收取时间安排播放。可击破符卡的结束时间取决于样本中自机的输出。画面由网页模拟，站点按需下载时码、轨迹和出弹参数。

## 怎样核对

每行可用 video 和 part 定位到实机录像分集，start_s 是分集内的起点，clear_s 是片段内的收取时间。暂停时，播放器里的实机链接会跟随当前段落和时间。录有多档同屏的素材共用分集和时间码，各档单独取景。校准记录的帧数按各档分别统计。

- 以原始帧的显示时间戳逐帧取样，对照画面中的亮点、分布变化和模拟输出。max_pts_rounding_ms 只计播放器存储时间戳时的毫秒取整误差。
- first_active_s 与 max_active_gap_s 记录模拟中首次出现弹幕的时间和相邻活跃帧的最大间隔，单位为秒。消弹、停顿和转场会造成间隔。
- relative_density_delta 是两个分别平滑并归一化的密度曲线之间的平均绝对差，供排查异常使用。强光、札弹重叠、自机射击和背景会影响亮点计数，不能据此推算还原百分比。
- TH12 No.55–57、100 按发射规律重写，没有计算 relative_density_delta。No.100 的片段帧数由起止时间推得。
- route_hits_120hz 记录按模拟判定范围每秒采样 120 次时，纸鹤路线与弹幕的碰撞次数。路线由站点规划。
- 生成后逐档检查分段截图，复看波次切换、激光亮灭、密集弹列和尾段。遮挡处的轨迹用相邻观测和弹型规则拟合。TH12 No.55、56 的样本含自机放符，保留对应的消弹间隔，未复刻自机特效。

## 离线校准

原始录像和中间图像留在工作目录，不随网站发布。输入为按档位裁出的 192 × 224 BGR 数组和对应的浮点秒数向量，例如 `field08-172.npy` 与 `ts08-172.npy`。[片段表](../scripts/longplay/spans.json) 中的 cut 按数组帧号截取，含起点、不含终点。准备好上述数组后，从仓库根目录执行以下命令。

```sh
python scripts/longplay/calibrate.py .astro/longplay
python scripts/longplay/centres.py .astro/longplay
python scripts/longplay/layers.py .astro/longplay
python scripts/longplay/seals.py .astro/longplay
python scripts/longplay/souls_full.py .astro/longplay
python scripts/longplay/batch.py .astro/longplay
node scripts/longplay/plan.mjs .astro/longplay index
python scripts/longplay/audit.py .astro/longplay
npm run build
```

在本地预览服务启动后运行播放器检查。第一项按档位检查日文标题、时长、实机链接、逐帧步进和收取，再检查各难度的连播。第二项检查直达链接、手机布局和既有播放时长。

```sh
python scripts/longplay/check.py .astro/longplay http://127.0.0.1:4321
python scripts/longplay/mobile.py http://127.0.0.1:4321
```
