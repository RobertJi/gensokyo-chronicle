"""Sample independent high-contrast points from local TH06 captures. See docs/th06-demos.md."""
import json
import sys
from pathlib import Path

import av
import cv2 as cv
import numpy as np

cv.setNumThreads(1)
kernel = np.ones((7, 7), np.uint8)


def peaks(im):
    # Reject HUD, featureless white patches, and the very bottom of the player shot.
    gray = cv.cvtColor(im, cv.COLOR_BGR2GRAY)
    light = cv.GaussianBlur(gray, (5, 5), 1.15)
    y, x = np.where((light == cv.dilate(light, kernel)) & (light >= 177))
    valid = (y >= 31) & (y < 420) & (x >= 6) & (x < 378)
    x, y = x[valid], y[valid]
    # Quantise a plateau only once. All colour statistics are local to the recording.
    tile = cv.boxFilter(im, -1, (11, 11))[y, x]
    strength = light[y, x].astype(int) - cv.boxFilter(gray, -1, (13, 13))[y, x]
    order = np.argsort(-strength, kind='stable')
    _, unique = np.unique((y[order]//6)*64 + x[order]//6, return_index=True)
    idx = order[unique]
    mask = strength[idx] >= 29
    idx = idx[mask]
    tint = cv.cvtColor(tile.reshape((-1, 1, 3)), cv.COLOR_BGR2HSV)[:, 0] if len(tile) else np.zeros((0, 3))
    color = np.where(tint[:, 1] < 38, 6, ((tint[:, 0].astype(int)+15)//30) % 6)
    return np.column_stack((x[idx], y[idx], color[idx], strength[idx]))


def measure(path, start, end):
    last = None
    with av.open(str(path)) as stream:
        video = stream.streams.video[0]
        if (video.width, video.height) not in [(640, 480), (852, 480), (854, 478), (480, 360)]:
            raise ValueError((path, video.width, video.height))
        left = (video.width - 640)//2 + 32
        for frame in stream.decode(video):
            t = round(frame.time * 1_000_000)
            if t < start:
                continue
            if t >= end:
                break
            image = frame.to_ndarray(format='bgr24')
            im = (cv.resize(image[12:348, 24:312], (384, 448)) if video.height == 360
                  else cv.resize(image[16:462, 140:522], (384, 448)) if video.height == 478
                  else image[16:464, left:left+384])
            g = im[30:420:3, ::3, 1].copy()
            duplicate = int(last is not None and cv.mean(cv.absdiff(g, last))[0] < 2)
            last = g
            shadow = round(np.percentile(im[40:-40:5, ::6, 2], 32))
            yield t, duplicate, peaks(im), shadow


def sample(t, duplicate, points, shadow):
    # Divide into horizontal strips, keeping a single salient peak per strip.
    # The web renderer and its parameters are deliberately not used here.
    xy = []
    for lower in range(32, 416, 64):
        region = points[(points[:, 1] >= lower) & (points[:, 1] < lower+64)]
        if len(region) >= 2:
            xy.extend(region[np.argmax(region[:, 3]), :2].tolist())
    core = np.hypot(points[:, 0]-192, points[:, 1]-90) < 93
    return [t, duplicate, len(points), shadow, int(core.sum()), *xy]


def motion(frames):
    """Summarise three consecutive detections; no synthetic data used for tracking."""
    output = []
    prev, last, prior_time = None, None, 0
    for t, duplicate, points, _ in frames:
        if duplicate:
            continue
        x, y, _, strength = points.T
        cur = points[(y > 110) & (y < 385) & (strength >= 34)]
        if len(cur) > 400:
            cur = cur[::2]
        if prev is not None and len(prev) and len(cur) and t-prior_time <= 100000:
            dx = cur[:, 0, None] - prev[:, 0]
            dy = cur[:, 1, None] - prev[:, 1]
            cost = dx**2 + dy**2 + 18*(cur[:, 2, None] != prev[:, 2])
            i, j = np.arange(len(cur)), cost.argmin(1)
            vx = dx[i, j]*1e6/(t-prior_time)
            vy = dy[i, j]*1e6/(t-prior_time)
            speed = np.hypot(vx, vy)
            valid = (cost.argmin(0)[j] == i) & (speed > 40) & (speed < 270)
            if last is not None:
                delta = np.hypot(vx-last[j, 0], vy-last[j, 1])
                keep = valid & (delta < 55) & last[j, 2].astype(bool)
                if keep.sum() >= 6:
                    output.append([t, int(keep.sum()), round(np.median(vx[keep])),
                                   round(np.median(vy[keep])), round(np.median(speed[keep]))])
            last = np.column_stack((vx, vy, valid))
        else:
            last = None
        prev, prior_time = cur, t
    return output


def freeze_counts(frames):
    """Independent measurements of stationary, pale peaks and blue peaks."""
    frames = list(frames)
    pale = [p[(p[:, 2] == 6) & (p[:, 1] >= 65), :2] for _, _, p, _ in frames]
    rows = []
    for i, (t, _, p, _) in enumerate(frames):
        stationary = 0
        if 0 < i < len(pale)-1:
            def nearby(j):
                d = pale[i][:, None] - pale[j]
                return (np.sum(d*d, axis=2) <= 4).any(axis=1)
            stationary = int((nearby(i-1) & nearby(i+1)).sum())
        rows.append([t, stationary, int((p[:, 2] == 4).sum())])
    return rows


def burst_counts(frames, rank):
    """Count blue and cyan peaks around observed emission centres."""
    if rank.startswith('2-'):
        origin = {'2-Normal': (204, 70), '2-Hard': (152, 114), '2-Lunatic': (145, 136)}
        rows = []
        for t, _, p, _ in frames:
            near = np.hypot(p[:, 0]-192, p[:, 1]-84) < 50
            x, y = origin[rank]
            shifted = np.hypot(p[:, 0]-x, p[:, 1]-y) < 50
            blue = p[:, 2] == 4
            rows.append([t, int((near & blue).sum()), int((near & (p[:, 2] == 3)).sum()),
                         int((shifted & blue).sum())])
        return rows
    second = (214, 63) if rank == '5-Hard' else (252, 78)
    def count(xy, x, y):
        return int((np.hypot(xy[:, 0]-x, xy[:, 1]-y) < 40).sum())
    result = []
    for t, _, points, _ in frames:
        blue = points[points[:, 2] == 4]
        row = [t, count(blue, 192, 84)]
        if rank.startswith('5-'):
            row.append(count(blue, *second))
        result.append(row)
    return result


if __name__ == '__main__':
    root = Path(__file__).resolve().parent
    manifest = json.loads((root/'../src/lib/th06/windows.json').read_text('utf8'))
    rows = {}
    velocity = '--motion' in sys.argv
    freeze = '--freeze' in sys.argv
    bursts = '--bursts' in sys.argv
    chime = '--chime' in sys.argv
    keys = [key for key in sys.argv[3:] if key not in ('--motion', '--freeze', '--bursts', '--chime')]
    for name in keys or manifest:
        if chime and not name.startswith('10-'):
            continue
        if (freeze and not name.startswith('6-')) or (bursts and not name.startswith(('2-', '4-', '5-'))):
            continue
        clip = manifest[name]
        frames = measure(Path(sys.argv[1]) / (name+'.mp4'), clip['first'], clip['end'])
        if chime:
            rows[name] = [[t, points[:, :2].tolist()] for t, _, points, _ in frames]
        elif bursts:
            rows[name] = burst_counts(frames, name)
        elif freeze:
            rows[name] = freeze_counts(frames)
        elif velocity:
            rows[name] = motion(frames)
        else:
            rows[name] = [sample(*entry) for entry in frames]
            if not rows[name] or rows[name][0][0] != clip['first']:
                raise ValueError(name + ' has no matching start frame')
    Path(sys.argv[2]).write_text(json.dumps(rows, separators=(',', ':')), encoding='utf8')
