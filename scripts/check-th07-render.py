"""Pixel checks on the TH07 player. Run against a local preview with Playwright, NumPy and OpenCV."""
import base64
import sys

import cv2 as cv
import numpy as np
from playwright.sync_api import sync_playwright


def capture(page, card, rank, frame):
    page.locator(f'[data-preview="th07-{card}"]').click()
    dialog = page.locator('dialog[open]')
    for button in dialog.locator('.levels button:visible').all():
        if rank in button.inner_text() and button.is_enabled():
            button.click()
    dialog.get_by_role('slider').fill(str(frame))
    canvas = dialog.locator('canvas')
    png = canvas.evaluate("""async c => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return c.toDataURL().split(',')[1];
    }""")
    dialog.locator('.close').click()
    pixels = cv.imdecode(np.frombuffer(base64.b64decode(png), np.uint8), cv.IMREAD_UNCHANGED)
    # Compare the drawn layers on black, without the changing CSS background.
    bgra = pixels.astype(np.float32)
    image = bgra[:, :, :3] * (bgra[:, :, 3:] / 255)
    return cv.resize(image, (384, 448), interpolation=cv.INTER_AREA)


def sizes(image, top, hue):
    mask = (image.max(axis=2) > 155).astype('uint8')
    _, labels, boxes, _ = cv.connectedComponentsWithStats(mask)
    dims = []
    for i, (x, y, w, h, area) in enumerate(boxes):
        if x < 5 or x+w >= 379 or y < top or y+h >= 422 or area < 20 or max(w,h) > 20:
            continue
        yy, xx = np.nonzero(labels[y:y+h, x:x+w] == i)
        b, g, r = image[y+yy, x+xx].mean(axis=0)
        if not hue(b, g, r):
            continue
        axes = cv.minAreaRect(np.stack([xx, yy], axis=1).astype('float32'))[1]
        dims.append([w, h, max(axes)+1, min(axes)+1])
    assert len(dims) >= 6, len(dims)
    return np.median(dims, axis=0)


def profile(image, p, q, expected):
    # Median cross-section, insensitive to individual bullets crossing the light.
    t = np.linspace(0, 1, 48, dtype=np.float32)[:, None]
    offset = np.arange(-14, 15, dtype=np.float32)[None, :]
    dx, dy = q[0]-p[0], q[1]-p[1]
    x = p[0] + t*dx - offset*dy/np.hypot(dx,dy)
    y = p[1] + t*dy + offset*dx/np.hypot(dx,dy)
    gray = cv.cvtColor(image, cv.COLOR_BGR2GRAY)
    samples = cv.remap(gray, x.astype('float32'), y.astype('float32'), cv.INTER_LINEAR)
    line = np.median(samples, axis=0)
    width = np.count_nonzero(line > 151)
    assert abs(width-expected) <= 1.5, (p, width)
    assert np.all(samples.max(axis=1) > 202), 'gap in beam'
    assert 0 < (line > 208).sum() < width < (line > 70).sum(), line
    return width


def check(page):
    red = lambda b, g, r: r-b > 36
    blue = lambda b, g, r: b-r > 28
    white = lambda b, g, r: abs(b-r) < 24 and g > 170
    egg = sizes(capture(page, 11, 'Normal', 366), 235, red)
    ray = capture(page, 9, 'Hard', 156)
    grain = sizes(ray, 172, blue)
    ball = sizes(capture(page, 19, 'Normal', 153), 50, red)
    rain = sizes(capture(page, 19, 'Normal', 577), 158, white)
    for dims, target in [(egg[:2], (13,14)), (grain[2:], (14,7)), (ball[:2], (12,12)), (rain[:2], (8,8))]:
        assert np.allclose(dims, target, atol=1.25), (dims, target)
    thin = profile(ray, (290,253), (294,289), 6)
    star = profile(capture(page, 17, 'Hard', 42), (150,98), (230,98), 11)
    print('鳞弹、米弹、红弹、白弹', egg[:2], grain[2:], ball[:2], rain[:2], '细光、星形轨迹', thin, star)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page = browser.new_page()
        base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4321'
        page.goto(base.rstrip('/') + '/th07/spellcards/?demos=1', wait_until='domcontentloaded')
        for w, h in [(1280, 800), (390, 844)]:
            page.set_viewport_size({'width': w, 'height': h})
            check(page)
        browser.close()
