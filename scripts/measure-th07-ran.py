"""Measure the two single-playfield Ran recordings, in original PTS order.

python scripts/measure-th07-ran.py EX.mp4 PH.mp4 > scripts/th07-stage7.json
Input videos start at the original timestamps. Only numerical samples are kept.
"""
import json
import sys
from pathlib import Path

import av
import cv2 as cv
import numpy as np


def field(frame):
    image = frame.to_ndarray(format="bgr24")
    if image.shape[1] == 852:
        image = image[:, 106:746]
    if image.shape[1] != 640:
        image = cv.resize(image, (640, 480))
    return cv.resize(image[16:464, 32:416], (192, 224), interpolation=cv.INTER_AREA)


def measure(number, image):
    b, g, r = cv.split(image.astype(np.int16))
    # Restrict the mask to the colours under study to suppress red stage
    # backgrounds, item counters, the character portrait and player shots.
    if number == 119:
        mask = (g > 138) & (g > r+10) & (g > b+6)
    elif number == 129:
        mask = (g > 165) & (g > b+16)
    elif number == 127:
        mask = (b > 172) & (b > r+18) & (g > 95)
    elif number == 130:
        mask = ((b > 170) & (b > r+26) & (g > 95)) | ((r > 204) & (r > b+35) & (g > 108))
    elif number == 120:
        mask = (b > 173) & (b > r+14) & (g > 67)
    elif number == 124:
        mask = (g > 193) & (b > 192) & (r > 182)
    elif number in (121, 123):
        mask = (g > 169) & (np.maximum(b, r) > 212)
    else:
        mask = (b > 179) & (g > 128)
    # Where the spell background becomes white or pink, isolate projectile
    # cores from the much larger flashes / spell circle / player sprites.
    if number in (123, 125, 126, 128, 130):
        if number == 123:
            mask = (b > 188) & (g > 146) & (b > r+9)
        if number == 130:
            mask = ((b > 157) & (b > r+30) & (g > 88)) | ((r > 196) & (r > b+38) & (g > 109))
        _, labels, boxes, _ = cv.connectedComponentsWithStats(mask.astype(np.uint8))
        size = boxes[:, 4]
        good = (size >= 3) & (size <= (85 if number==123 else 50)) & (boxes[:, 2] <= 12) & (boxes[:, 3] <= 12)
        mask = good[labels]
    return [int(mask[y:z].sum()) for y, z in [(20, 80), (80, 120), (120, 160), (160, 204)]]


def extract(paths):
    windows = json.loads(Path('src/lib/th07/windows.json').read_text())
    result = {}
    for path, rank in zip(paths, ('Extra', 'Phantasm'), strict=True):
        clips = [(k, w) for k, w in windows.items() if k.endswith('-'+rank) and 119 <= int(k.split('-')[1]) <= 130]
        with av.open(path) as container:
            frames = container.decode(video=0)
            for key, clip in clips:
                number = int(key.split('-')[1])
                rows = result[key] = []
                for frame in frames:
                    ms = round(1000 * frame.time)
                    if ms < round(1000 * clip['start']):
                        continue
                    rows.append([ms, *measure(number, field(frame))])
                    if len(rows) == clip['count']:
                        break
                assert len(rows) == clip['count'], key
    return result


def output(data):
    print('{\n' + ',\n'.join('  "' + key + '": ' + json.dumps(rows, separators=(',', ':'))
                            for key, rows in data.items()) + '\n}')


if __name__ == '__main__':
    output(extract(sys.argv[1:]))
