"""Measure the first stage using local, unmodified 480p recordings (PyAV, OpenCV, NumPy).
Pass paths in order: Easy, Normal, Hard part 2, Lunatic, Normal final spell.
Cut clips need their original timestamps. No images are written to the repository.
"""
import json
import sys
from pathlib import Path

import av
import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
windows = json.loads((ROOT / 'src/lib/th07/windows.json').read_text())
cv.setNumThreads(1)


def field(im, video):
    # Some recordings have letterboxing. Normal has a stretched 16:9 playfield.
    if video == 'BV1Ts411T7CT':
        im = im[:, 106:746]
    elif video == 'BV1ta411275Y':
        im = cv.resize(im, (640, 480))
    elif video == 'BV1Yt4y1X7kV':
        im = im[:, 112:752]
    return im[16:464, 32:416]


def measure(im, cold):
    # Prefer bright, compact highlights. Frost clouds and dialogue contain large white areas.
    gray = cv.cvtColor(im, cv.COLOR_BGR2GRAY)
    light = cv.GaussianBlur(gray, (5, 5), 1.1)
    prominence = cv.subtract(light, cv.blur(gray, (15, 15)))
    local = (light == cv.dilate(light, np.ones((9, 9), np.uint8)))
    mask = (local & (light >= 156) & (prominence > 33)).astype(np.uint8)
    points = cv.connectedComponentsWithStats(cv.dilate(mask, np.ones((4, 4), np.uint8)))[3][1:]
    x, y = points.astype(int).T
    use = (y >= 40) & (y < 406) & (x >= 5) & (x < 379)
    x, y = x[use], y[use]
    # Bands are deliberately wide enough to include a full row of projectiles.
    strips = np.histogram(y, [40, 160, 240, 320, 406])[0].tolist()
    if cold:
        cyan = cv.inRange(cv.cvtColor(im, cv.COLOR_BGR2HSV), (78, 64, 150), (98, 255, 255))
        strips.extend([cv.countNonZero(cyan[50:170]), cv.countNonZero(cyan[170:])])
    return strips


def extract(files):
    records = {}
    for video, file in zip(['BV1Ts411T7CT', 'BV1ta411275Y', 'BV1qo4y1U7Nd', 'BV1yM4y1M72W', 'BV1Yt4y1X7kV'], files, strict=True):
        keys = [k for k, w in windows.items() if w['video'] == video]
        with av.open(file) as stream:
            for key in keys:
                records[key] = []
            for frame in stream.decode(video=0):
                ms = round(frame.time * 1000)
                for key in keys:
                    w = windows[key]
                    if not -1 <= ms - round(w['start'] * 1000) < w['count'] * 1000 / 30 - 1:
                        continue
                    im = field(frame.to_ndarray(format='bgr24'), video)
                    records[key].append([ms, *measure(im, key.startswith('th07-3-'))])
                if all(len(records[k]) >= windows[k]['count'] for k in keys):
                    break
        for k in keys:
            if len(records[k]) != windows[k]['count']:
                raise ValueError(f"{k} has only {len(records[k])} frames")
    out = ROOT / 'scripts/th07-stage1.json'
    out.write_text('{\n' + ',\n'.join('  "' + key + '": ' +
                   json.dumps(records[key], separators=(',', ':')) for key in windows) + '\n}\n')


if __name__ == '__main__':
    extract(sys.argv[1:])
