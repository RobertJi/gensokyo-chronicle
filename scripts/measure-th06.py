"""从本地原片或保留 PTS 的片段提取数值基准。运行方法见 docs/th06-demos.md。"""
import json
import sys
from pathlib import Path

import av
import cv2 as cv
import numpy as np


# 以原片的绝对秒数裁定窗口，不读取演示的弹道、走位或预测位置。
windows = {
    '1-Hard': (57.250, 63.750), '1-Lunatic': (46.550, 50.850),
    '3-Easy': (122.039, 133.839), '3-Normal': (146.105, 159.405),
    '3-Hard': (143.728, 156.228), '3-Lunatic': (121.086, 131.486),
    '8-Easy': (82.233, 94.133), '8-Normal': (443.665, 453.965),
    '9-Hard': (442.430, 449.030), '9-Lunatic': (380.785, 388.685),
    '52-Extra': (83.670, 93.270), '53-Extra': (98.948, 103.948),
    '55-Extra': (241.999, 253.999), '56-Extra': (214.936, 221.736),
    '57-Extra': (238.180, 245.180), '58-Extra': (267.750, 277.350),
    '59-Extra': (383.330, 391.230),
    '60-Extra': (320.645, 330.645), '61-Extra': (491.020, 501.020),
    '62-Extra': (435.810, 441.610), '64-Extra': (542.719, 555.019),
}


def field(frame):
    image = frame.to_ndarray(format='bgr24')
    if image.shape[:2] == (360, 480):
        return cv.resize(image[12:348, 24:312], (384, 448))
    if image.shape[:2] not in ((480, 640), (480, 852)):
        raise ValueError('请按原片分辨率校对游戏区裁剪位置')
    x = (frame.width - 640) // 2 + 32
    return image[16:464, x:x+384]


def large_orbs(image):
    # 折反射的大玉中心较暗，单看亮度峰值容易测到旁边的小弹。用白色轮廓定位。
    y, x = np.mgrid[-34:35, -34:35]
    radius = np.hypot(x, y)

    def band(inner, outer):
        v = ((radius > inner) & (radius < outer)).astype(np.float32)
        return v / v.sum()

    kernel = band(26.8, 29.9) - .56 * band(31.8, 34) - .35 * band(18, 23)
    b, g, r = image.transpose(2, 0, 1)
    white = ((g > 192) & (b > 219) & (r > 186)).astype(np.float32)
    score = cv.filter2D(white, -1, kernel, borderType=cv.BORDER_CONSTANT)
    y, x = np.where((score > .312) & (score == cv.dilate(score, np.ones((41, 41), np.uint8))))
    return (10 * np.column_stack((x, y))).ravel().tolist()


def clock_hubs(image):
    # 两处光束交点的白色高光面积远大于普通圆弹。只保留有完整亮芯的中心。
    core = cv.distanceTransform((image.min(axis=2) > 190).astype(np.uint8), cv.DIST_L2, 5)
    maxima = (core == cv.dilate(core, np.ones((35, 35), np.uint8))) & (core > 18)
    _, _, _, points = cv.connectedComponentsWithStats(maxima.astype(np.uint8))
    return np.rint(10 * points[1:]).astype(int).ravel().tolist()


def probes(image, no):
    if no == 61:
        return [large_orbs(image)]
    # 先从亮度峰值找弹心，用绿色通道细化中心，保留周围 11×11 区域的平均颜色。
    gray = cv.GaussianBlur(cv.cvtColor(image, cv.COLOR_BGR2GRAY), (5, 5), 1.2)
    y, x = np.where((gray == cv.dilate(gray, np.ones((7, 7), np.uint8))) & (gray > 186))
    inside = (y > 18) & (y < 442) & (x > 5) & (x < 378)
    x, y = x[inside], y[inside]
    dy, dx = np.mgrid[-5:6, -5:6]
    tiles = image[y[:, None, None]+dy, x[:, None, None]+dx].astype(np.float32)
    weight = np.clip(tiles[:, :, :, 1]-165, 0, 75)
    w = weight.sum((1, 2)) + 1
    b, g, r = tiles.mean((1, 2)).T
    light = gray[y, x]
    offset = 1 if no == 1 else 0
    x = x + (weight*dx).sum((1, 2))/w + offset
    y = y + (weight*dy).sum((1, 2))/w + offset
    d = np.hypot(x-192, y-({8: 144, 9: 144, 59: 224}.get(no, 84)))
    visible = (w > 1850) & (w < 6600) & (d > 32)

    def sample(mask, count):
        # 按纵坐标分层，避免从一团相邻的高光选出所有样点。
        selected = []
        for i in np.flatnonzero(mask):
            if all((x[i]-x[j])**2 + (y[i]-y[j])**2 > 9 for j in selected[-8:]):
                selected.append(i)
        if len(selected) < 4:
            return []
        count = min(count, len(selected))
        ids = [selected[int((j + .5)*len(selected)/count)] for j in range(count)]
        return np.rint(10*np.column_stack((x[ids], y[ids]))).astype(int).ravel().tolist()

    if no == 1:
        return [sample(visible & (light > 238) & (w > 2130) & (w < 3650) & (d > 45), 3)]
    if no == 3:
        return [sample(visible & (b-g < 23) & (w > 2030) & (w < 5900), 3)]
    if no == 59:
        return [sample(visible & (g-r > 19) & (b-g < 15), 3),
                sample(visible & (b-g > 24) & (w > 4450) & (d > 42), 2)]
    if no >= 52:
        # 分开选取能识别的层，避开半透明发光区域。这里不依赖拟合轨迹。
        masks = {
            52: (g-r > 12) & (b-g < 13) & (w > 3150) & (w < 5900),
            53: (r-g > 34) & (w > 3080) & (w < 5000),
            55: (b-g > 24) & (r-g > 20) & (w > 2920) & (w < 5200),
            56: (r-g > 24) & (w > 2900) & (w < 4140) & (light > 243) & (r < 204) & (y > 41),
            57: (r-g > 14) & (w > 2580) & (w < 4170),
            58: (g-r > 8) & (g-b > 17) & (w > 4260) & (w < 7100),
            60: (w > 5240) & (w < 8010) & (np.maximum(abs(r-g), abs(b-g)) > 26) & (light > 244),
            62: (r-g > 33) & (r < 237) & (w > 4200) & (w < 5800) & (light > 244) & (d > 45) & (y > 37),
            64: (b-g > 11) & (w > 2860) & (w < 4680) & (r-g < 21),
        }
        primary = sample(masks[no] & (light > 229), 5)
        return [primary, clock_hubs(image)] if no == 62 else [primary]
    gold = visible & (r-g < 19) & (r-b > 10) & (g > b) & (d > 48)
    red = (w > 1200) & (w < 2800) & (d > 54) & (r-g > 18) & (b-g > -3) & (light > 210) & (light < 242)
    # 同一红环至少有四个相近半径的亮点。筛选中没有使用拟合后的半径。
    red[red] = (np.abs(d[red, None] - d[red]) < 2).sum(1) >= 4
    return [sample(gold, 3), sample(red, 3)]


def measure(path, key):
    start, end = windows[key]
    with av.open(str(path)) as stream:
        previous = None
        for frame in stream.decode(video=0):
            if frame.time < start:
                continue
            if frame.time >= end:
                break
            image = field(frame)
            patch = image[30:395:4, ::4, 1].astype(np.int16)
            duplicate = previous is not None and np.abs(previous-patch).mean() < 2
            previous = patch
            yield [round(frame.time*1000000), int(duplicate), *probes(image, int(key.split('-')[0]))]


def save(paths, output):
    data = {key: list(measure(path, key)) for key, path in paths.items()}
    if not all(data.values()):
        raise ValueError('未读到对照帧，请检查原片 PTS 和分 P')
    rows = [json.dumps(key) + ': [\n' + ',\n'.join(json.dumps(row, separators=(',', ':'))
            for row in frames) + '\n]' for key, frames in data.items()]
    output.write_text('{\n' + ',\n'.join(rows) + '\n}\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    save({key: Path(sys.argv[1]) / (key + '.mp4') for key in (sys.argv[3:] or windows)}, Path(sys.argv[2]))
