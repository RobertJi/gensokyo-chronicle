"""Measure single-playfield Ran and Yukari recordings, in original PTS order.

python scripts/measure-th07-ran.py CHEN.mp4 EX.mp4 PH.mp4 > scripts/th07-stage7.json
python scripts/measure-th07-ran.py --yukari PH.mp4 butterflies.mp4 > scripts/th07-stage8.json
Input videos start at the original timestamps. Only numerical samples are kept.
"""
import json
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
    if number == 117:
        mask = ((b > 150) & (b > r+50)) | ((r > 170) & (r > g+60) & (r > b+40))
    elif number == 118:
        mask = (b > 157) & (b > r+30) & (g > 70)
    elif number == 131:
        mask = (g > 143) & (g > r+13)
    elif number == 132:
        mask = (b > 162) & (b > r+57) & (b > g+50) & (g > 66)
    elif number == 136:
        mask = (b > 213) & (r > 212) & (g > 207)
    elif number in (133, 134):
        mask = (g > 173) & (b > 179) & (r > 135)
    elif number == 135:
        mask = (b > 194) & (g > 138) & (r > 154)
    elif number == 140:
        mask = (b > 171) & (g > 161) & (r > 133) & (np.abs(b-r) < 61)
    elif number == 138:
        mask = (g > 160) & (b > 197) & (r > 109)
    elif number == 137:
        mask = (g > 130) & (b > 165) & (b+20 > r)
    elif number == 139:
        mask = (b > 177) & (b > r+25) & (g > 112)
    elif number == 141:
        mask = (b > 206) & (b > g+45) & (g > 91)
    elif number == 119:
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
    if number in (123, 125, 126, 128, 130, 132, 135, 137, 138, 140):
        if number == 123:
            mask = (b > 188) & (g > 146) & (b > r+9)
        if number == 130:
            mask = ((b > 157) & (b > r+30) & (g > 88)) | ((r > 196) & (r > b+38) & (g > 109))
        _, labels, boxes, _ = cv.connectedComponentsWithStats(mask.astype(np.uint8))
        size = boxes[:, 4]
        good = (size >= 3) & (size <= (85 if number==123 else 50)) & (boxes[:, 2] <= 12) & (boxes[:, 3] <= 12)
        mask = good[labels]
    if number == 117:  # Drop the large balls and their light trails.
        _, labels, boxes, _ = cv.connectedComponentsWithStats(mask.astype(np.uint8))
        mask = ((boxes[:, 4] >= 3) & (boxes[:, 4] <= 120))[labels] & mask
    return [int(mask[y:z].sum()) for y, z in [(20, 80), (80, 120), (120, 160), (160, 204)]]


def decode(paths):
    # Split recordings must retain the original time base and be in order.
    for path in str(paths).split('|'):
        with av.open(path) as source:
            yield from source.decode(video=0)


def extract(paths, yukari=False):
    windows = json.loads(Path('src/lib/th07/windows.json').read_text())
    result = {}
    groups = [(131, 141, 'BV1S14y1j7uQ'), (137, 137, 'BV1Fs411N7dG')] if yukari else [
        (117, 118, 'BV1Pt411z78R'), (119, 128, 'BV1FA4m1w7DT'), (129, 130, 'BV1S14y1j7uQ')]
    for path, (first, last, video) in zip(paths, groups, strict=True):
        clips = [(k, w) for k, w in windows.items()
                 if first <= int(k.split('-')[1]) <= last and w['video'] == video]
        frames = decode(path)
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
    return {k: result[k] for k in windows if k in result}


def output(data):
    print('{\n' + ',\n'.join('  "' + key + '": ' + json.dumps(rows, separators=(',', ':'))
                            for key, rows in data.items()) + '\n}')


if __name__ == '__main__':
    from argparse import ArgumentParser
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--yukari', action='store_true')
    parser.add_argument('videos', nargs='+')
    args = parser.parse_args()
    output(extract(args.videos, args.yukari))
