# 《妖妖梦》一面弹幕演示

在 `/th07/spellcards/?demos=1` 查看一面五张符卡。图鉴按同名符卡的首个编号分组，难度独立取样。下表中原片链接均定位到对应分集和起手所在的整秒。小数秒和帧数见 `src/lib/th07/windows.json`。

| 编号 | 符卡 | 实机取样 | 首轮对照时长 | 对照内容 |
| --- | --- | --- | ---: | --- |
| 1 | 霜柱 | [Hard](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=2&t=66) | 7.40 秒 | 移动弹源、四路快慢弹、瞄准方向 |
| 2 | 霜柱 | [Lunatic](https://www.bilibili.com/video/BV1yM4y1M72W/?t=72) | 7.40 秒 | 八路弹、两组换位 |
| 3 | 延长的冬日 | [Easy](https://www.bilibili.com/video/BV1Ts411T7CT/?t=214) | 6.33 秒 | 四对翼弹 |
| 4 | 延长的冬日 | [Normal](https://www.bilibili.com/video/BV1ta411275Y/?t=107) | 6.33 秒 | 五对翼弹 |
| 5 | 延长的冬日 | [Hard](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=2&t=123) | 6.33 秒 | 双层翼弹 |
| 6 | 延长的冬日 | [Lunatic](https://www.bilibili.com/video/BV1yM4y1M72W/?t=121) | 6.37 秒 | 三层翼弹 |
| 7 | 花之凋零 | [Easy](https://www.bilibili.com/video/BV1Ts411T7CT/?t=252) | 7.33 秒 | 五瓣弧光、白色米弹、反向起手 |
| 8 | 花之凋零 | [Normal](https://www.bilibili.com/video/BV1Yt4y1X7kV/?t=142) | 7.33 秒 | 米弹速度和两侧慢弹的折返 |
| 9 | 波状光 | [Hard](https://www.bilibili.com/video/BV1qo4y1U7Nd/?p=2&t=156) | 11.83 秒 | 旋臂、换位和末段交叉光束 |
| 10 | 桌灵转 | [Lunatic](https://www.bilibili.com/video/BV1yM4y1M72W/?t=153) | 13.60 秒 | 五向箭头弹、内圈小花、移动光弧 |

[一面攻略](https://wikiwiki.jp/thk/%E5%A6%96/1)用于交叉核对分档和瞄准机制。Normal 末符单独选片，避开首段录像中途结界消弹的影响。播放器只链接当前难度的原片。

## 对照方法与边界

以每档第一次起手为零点，保留首轮和下一轮起手附近的连续帧。视频时间轴为 30 fps，按解码时间戳定位。演示在同一时间轴上计算位置，经过取样范围后继续计算到 27.5 秒收取，30 秒结束。两种模式使用同一组弹道、发射时的纸鹤位置以及固定随机样本。

`scripts/measure-th07.py` 将实机画面裁到 384 × 448，记录每帧的毫秒数、四个水平区域内的高对比亮点数量。寒符额外记录上下两区的青色面积。仓库只保留数字，取样结果不参与浏览器渲染。

`scripts/check-th07.mjs` 按原片帧步长访问模拟，分别对首轮和完整取样窗口计算全场、中下场的密度相关系数，并对照寒符的青色面积变化。高亮的自机射击、法阵和重叠弹会影响计数。相关系数用于发现节奏漂移，无法证明单颗弹坐标或判定完全一致。各档的路数、方向、速度和光弧形状根据录像拟合。纸鹤走位、雾中散弹、换位细节和收取时刻由本站模拟。

## 本地复核

在仓库根目录运行以下命令。更新弹道后可用 `node scripts/check-th06.mjs --th07 --plan` 重新计算本作的路线。

```sh
node scripts/check-th07.mjs
node scripts/check-th06.mjs --th07
npm run build
```

如需重新提取样点，安装 PyAV、OpenCV 和 NumPy，使用上表中保留原始时间戳的 480p 录像。参数依次是 Easy、Normal、Hard 第二分集、Lunatic、Normal 末符。

```sh
python scripts/measure-th07.py easy.mp4 normal.mp4 hard-p2.mp4 lunatic.mp4 normal-final.mp4
```
