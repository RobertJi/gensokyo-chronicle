"""Independent full-resolution checks for No. 206, from the original P65."""
from pathlib import Path
import json
import cv2 as cv
import numpy as np


def centres(field, seed):
    y, x = np.mgrid[-8:9, -8:9]
    r = np.hypot(y, x)

    def disc(mask):
        return np.float32(mask / mask.sum())

    # Compare the bright centre against its dark collar. A butterfly also
    # has a luminous halo beyond that collar. No simulated positions enter
    # this detector. Weak or merged peaks are left out of the control set.
    if seed:
        kernel = disc(r < 2.3) - disc((r >= 3.7) & (r <= 5))
    else:
        kernel = (disc(r < 3) - 1.32*disc((r >= 4.4) & (r < 5.8))
                  + .32*disc((r >= 7) & (r <= 8.3)))
    light = np.mean(field, axis=2)
    contrast = cv.filter2D(light, -1, kernel)
    mask = ((contrast >= cv.dilate(contrast, np.ones((7, 7), np.uint8)))
            & (contrast >= (155 if seed else 96)) & (light > 157))
    y, x = np.nonzero(mask)
    ok = (y >= 1) & (y < 447) & (x >= 1) & (x < 383)
    x, y = x[ok], y[ok]
    b, g, red = cv.blur(field, (11, 11))[y, x].T

    def centre(u, v):
        left = contrast[y-v, x-u]
        right = contrast[y+v, x+u]
        return .5*(right-left)/(2*contrast[y, x]-left-right+1e-6)

    px, py = x+centre(1, 0), y+centre(0, 1)
    # Crop out title, status and the ship. The recording centre is at 192.4.
    ok = (py > 44) & (py < 402) & (px >= 7) & (px < 377)
    if seed:
        ok &= (np.abs(red-b) < 24) & (np.hypot(px-192.4, py-128) < 195)
    else:
        ok &= np.maximum.reduce([red, b, g])-np.minimum.reduce([red, b, g]) > 40
    return np.round(np.c_[px[ok]-.4, py[ok]], 3).tolist()


def observe(frame, previous, index, last_tick):
    field = cv.resize(frame[16:464, 43:465], (384, 448), interpolation=cv.INTER_AREA)
    # Most video frames advance two ticks. Odd steps were read from the
    # radius and colour of the 24-fold rings. Detect repeats via the image.
    steps = {0: 0, 188: 1, 189: 3, 190: 1, 195: 3, 196: 1,
             344: 1, 345: 3, 350: 1, 445: 4}
    repeat = previous is not None and cv.absdiff(field, previous).mean() < 2
    tick = last_tick + (0 if repeat else steps.get(index, 2))
    image = field.astype('float32')
    return field, [tick, centres(image, True), centres(image, False)]


def save(controls):
    Path('206.cores').write_text(json.dumps(controls, separators=(',', ':')))
