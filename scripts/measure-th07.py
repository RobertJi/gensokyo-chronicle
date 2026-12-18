"""Measure TH07 using local, unmodified 480p recordings (PyAV, OpenCV, NumPy).
Pass paths in order: Easy, Normal, Hard part 2, Lunatic, then Normal final spell (stage 1 only).
Stage 3 takes one more Hard reference (BV1Ts411x7XR) for the second and third boss spells.
Stage 4 takes six ENHL videos, parts 27, 29, 31, 33, 34 and 35 in that order.
Stage 5 takes five ENHL videos, parts 37, 39, 41, 42 and 43.
Cut clips need their original timestamps. No images are written to the repository.
"""
import json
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


def colored(im, number, age):
    # Reject pale player shots. For Seimei E/N the blue aura overlaps the blue arrows.
    b, g, r = cv.split(cv.blur(im, (11, 11)).astype(np.int16))
    light = cv.GaussianBlur(cv.cvtColor(im, cv.COLOR_BGR2GRAY), (5, 5), 1.05)
    peaks = (light == cv.dilate(light, np.ones((9, 9), np.uint8))) & (light > 148)
    red = (r - b > 28) & (r > 104) & (r - g > 21)
    blue = (b - r > 25) & (b > 104) & (b - g > 20)
    if number in (17, 18):
        blue = ((b - r > 34) & (g - r > 36) & (b > 125)) | ((b - r > 46) & (b > 137) & (b - g > 36))
        red = (r > 121) & (b > 128) & (r - g > 36)

    def heights(mask):
        dots = cv.dilate((peaks & mask).astype('uint8'), np.ones((4, 4), 'uint8'))
        points = cv.connectedComponentsWithStats(dots)[3][1:]
        x, y = points.astype(int).T
        return y[(x >= 5) & (x < 379) & (y >= 40) & (y < 406)]

    y = heights(red if number in (15, 19) else (red | blue))
    if number == 19 and age >= 7.65:
        # Small separate white circles replace the red fans. Keep both colors over the boundary.
        b, g, r = cv.split(im.astype('int16'))
        low = np.minimum(np.minimum(r, g), b)
        white = (low > 175) & (np.maximum(np.maximum(r, g), b) - low < 70)
        stats = cv.connectedComponentsWithStats(white.astype('uint8'))[2][1:]
        x, top, w, h, a = stats.T
        valid = ((w >= 4) & (w <= 9) & (h >= 4) & (h <= 9) & (a >= 14) & (a <= 54)
                 & (np.abs(h - w) <= 2) & (a >= .5*h*w))
        dots = top[valid] + h[valid] / 2
        y = np.r_[y, dots[dots < 406]]
    strips = np.histogram(y, [40, 160, 240, 320, 406])[0].tolist()
    if number == 15:
        # Isolate bright blue cores below the star, beyond the blue launch effect.
        prominent = light.astype(np.int16) - (b + g + r) // 3 > 44
        lower = heights((b - r > 30) & (b > 104) & (b - g > 23) & prominent)
        strips.append(int(np.sum(lower >= 240)))
    return strips


def beam_contrast(field, index):
    # P35. Compare the two recorded directions with nearby rays. Exclude off-screen
    # samples and the HUD so a passing bullet or a clipped tip cannot dominate.
    t = index / 30
    phase = 30.36 + 36*(t-6.4) + 2.7*max(t-9.71, 0)**2
    angle = np.radians(phase + np.arange(3) * 120)[:,None,None]
    rays = angle + np.radians([150, 113, 95, 131, 169])[None,:,None]
    points = 192 + 160j + 124*np.exp(1j*angle) + np.arange(64,172,3)*np.exp(1j*rays)
    x, y = ((points.real-1)/2).astype('float32'), ((points.imag-1)/2).astype('float32')
    light = cv.remap(field.min(axis=2), x.reshape(15,-1), y.reshape(15,-1), cv.INTER_LINEAR)
    mask = (x > 2) & (x < 189) & (y > 16) & (y < 221)
    inner, outer, left, middle, right = np.mean(light.reshape(mask.shape), axis=(0,2), where=mask)
    return [round(inner-(middle+right)/2), round(outer-(left+middle)/2)]


def sword_points(field, part):
    # Separate circular white cores from touching globe rims and long sword traces.
    b, g, r = cv.split(field.astype('int16'))
    core = field.min(2)
    _, labels, stats, _ = cv.connectedComponentsWithStats((core > 140).astype('uint8'))
    _, _, w, h, area = stats.T
    compact = (area >= 3) & (area <= 94) & (w <= 14) & (h <= 14)
    light = cv.GaussianBlur(core, (3, 3), .6)
    peaks = (light > 148) & (light == cv.dilate(light, np.ones((5, 5), np.uint8)))
    peaks &= compact[labels] & (cv.subtract(light, cv.blur(light, (9, 9))) > 42)
    if part == 41:
        # High-pass in the direction of the cut removes the long, nearly vertical highlights.
        peaks = (light > 132) & (light == cv.dilate(light, np.ones((5, 5), np.uint8)))
        peaks &= (cv.subtract(light, cv.blur(light, (1, 15))) > 48)
        peaks &= (cv.subtract(light, cv.blur(light, (7, 7))) > 28)
    if part == 39:
        red = (r > 143) & (r-g > 54) & (r-b > -49)
        peaks &= cv.blur(red.astype('float32'), (9, 9)) > .08
    peaks[:, :3] = peaks[:, 189:] = False
    dots = cv.connectedComponentsWithStats(peaks.astype('uint8'))[3][1:, 1]
    return np.histogram(dots, [20, 80, 120, 160, 203])[0].tolist()


def sword_red_centers(field):
    # P42. Keep isolated white cores with a red rim. Use the original half-size
    # grid for segmentation, then report pixel centres in the 384 x 448 field.
    b, g, r = cv.split(field.astype('float32'))
    core = ((r > 122) & (g >= 118) & (b > 116)).astype('uint8')
    _, _, stats, centers = cv.connectedComponentsWithStats(core)
    rim = ((r > 116) & (r-g > 45) & (r-b > 45)).astype('float32')
    w, h, area = stats[:, 2:].T
    x, y = centers.round().astype(int).T
    keep = (w > 2) & (h > 2) & (w < 11) & (h < 11) & (area >= 8)
    keep &= cv.blur(rim, (13, 13))[y, x] > .162
    points = np.rint(2*centers[keep]+1).astype(int)
    return [[x, y] for x, y in points.tolist() if 10 < x < 374 and 38 < y < 410]


def blossom_density(field, part):
    # White borders overlap for several frames when butterflies and large orbs emerge.
    # Count the area covered by light, so a single rim is not treated as many bullets.
    b, g, r = cv.split(field)
    mask = (cv.min(cv.min(b, g), r) >= 184).astype('uint8')
    if part == 45:
        # During the slowdown the scale bullets turn white. Do not count the purple screen flash.
        if field[22:200:3, ::3].min(2).mean() > 75:
            return [0, 0, 0, 0]
        mask = ((cv.subtract(cv.min(b, r), g) > 54) & (b > 149)).astype('uint8')
    if part == 47:
        mask = ((g > 136) & (cv.min(b, r) < 140)).astype('uint8')
    return [int(mask[a:b, 3:189].sum()) for a, b in [(20,80),(80,120),(120,160),(160,203)]]


def quartet(im, quadrant, finale_index=None, part=0):
    # ENHL recording. Each playfield occupies 192 x 224 pixels. Detect peaks on the
    # original grid so interpolation does not turn one highlight into several peaks.
    y, x = 8 + (quadrant // 2) * 240, 16 + (quadrant % 2) * 320
    field = im[y:y+224, x:x+192]
    if part >= 45:
        return blossom_density(field, part)
    if part in (39, 42) or (part == 41 and quadrant < 2):
        counts = sword_points(field, part)
        if part == 42:
            counts.append(sword_red_centers(field))
        return counts
    light = cv.cvtColor(field, cv.COLOR_BGR2GRAY)
    blurred = cv.GaussianBlur(light, (3, 3), .6)
    peaks = (blurred == cv.dilate(blurred, np.ones((5, 5), np.uint8)))
    peaks &= (blurred >= 158) & (cv.subtract(blurred, cv.blur(blurred, (9, 9))) > 35)
    peaks[:, :3] = peaks[:, 189:] = False
    dots = cv.connectedComponentsWithStats(peaks.astype(np.uint8))[3][1:, 1]
    counts = np.histogram(dots, [20, 80, 120, 160, 203])[0].tolist()
    if finale_index is not None:
        counts.extend(beam_contrast(field, finale_index))
    return counts


def sword_tint(im, quadrant, part):
    y, x = 8 + (quadrant // 2) * 240, 16 + (quadrant % 2) * 320
    field = im[y+15:y+207:3, x+2:x+189:3]
    # Pink backdrop during slowdown. Ignore the many coloured globe rims on P39.
    tint = field[:, :, 2].astype('int16') - field[:, :, 1]
    if part == 39:
        return int(np.percentile(tint, 10) >= -3)
    return int(np.median(tint) > 9)


def extract(files, stage=1):
    first, last = {1: (1, 10), 2: (11, 26), 3: (27, 44), 4: (45, 68), 5: (69, 88), 6: (89, 116)}[stage]
    clips = {k: w for k, w in windows.items() if first <= int(k.split('-')[1]) <= last}
    records = {k: {} for k in clips}
    videos = (['BV1Ts411T7CT', 'BV1ta411275Y', 'BV1qo4y1U7Nd', 'BV1yM4y1M72W', 'BV1Yt4y1X7kV']
              if stage == 1 else ['BV1Dx411v778', 'BV1Yt4y1X7kV', 'BV1qo4y1U7Nd', 'BV1yM4y1M72W'])
    if stage == 3:
        videos.append("BV1Ts411x7XR")
    if stage == 4:
        videos = [27, 29, 31, 33, 34, 35]
    if stage == 5:
        videos = [37, 39, 41, 42, 43]
    if stage == 6:
        videos = [45, 47, 49, 51, 53, 54, 55]
    for video, paths in zip(videos, files, strict=True):
        keys = [k for k, w in clips.items() if w['part' if stage >= 4 else 'video'] == video]
        for file in paths:
            with av.open(file) as stream:
                stream.streams.video[0].thread_type = 'AUTO'
                for frame in stream.decode(video=0):
                    ms = round(frame.time * 1000)
                    if stage >= 4:
                        raw = frame.to_ndarray(format='bgr24')
                        if raw.shape[:2] != (480, 640):
                            raise ValueError('ENHL recording expects 640 x 480 split-screen footage')
                    for key in keys:
                        w = clips[key]
                        index = round((frame.time - w['start']) * 30)
                        if not 0 <= index < w['count'] or index in records[key]:
                            continue
                        if abs(ms - 1000 * (w['start'] + index / 30)) > 1:
                            raise ValueError(f'{key} timestamp mismatch at {ms}')
                        if stage >= 4:
                            q = ['Easy', 'Normal', 'Hard', 'Lunatic'].index(key.split('-')[-1])
                            row = quartet(raw, q, index if video == 35 else None, video)
                            if stage == 5:
                                row.insert(4, sword_tint(raw, q, video))
                            records[key][index] = [ms, *row]
                            continue
                        im = field(frame.to_ndarray(format='bgr24'), video)
                        number = int(key.split('-')[1])
                        if number in (15, 17, 18, 19, 23, 25):
                            sample = colored(im, number, index / 30)
                        else:
                            sample = measure(im, number == 3)
                        records[key][index] = [ms, *sample]
                    if all(len(records[k]) == clips[k]['count'] for k in keys):
                        break
        for k in keys:
            if len(records[k]) != clips[k]['count']:
                raise ValueError(f"{k} has only {len(records[k])} frames")
    out = ROOT / f'scripts/th07-stage{stage}.json'
    out.write_bytes(('{\n' + ',\n'.join('  "' + key + '": ' +
                    json.dumps([rows[i] for i in range(len(rows))], separators=(',', ':'))
                    for key, rows in records.items()) + '\n}\n').encode())


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--stage', type=int, choices=[1, 2, 3, 4, 5, 6], default=1)
    parser.add_argument('files', nargs='+', help='Use | to join time-preserving segments of one video.')
    args = parser.parse_args()
    extract([arg.split('|') for arg in args.files], args.stage)
