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
    if card >= 131:
        assert rank in dialog.locator('.levels').inner_text()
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


def kyoto(page):
    # Isolate the rice cores below the source ring. The silhouette alone misses a thin, dark core.
    green = capture(page, 40, 'Lunatic', 148)
    dims = sizes(green, 175, lambda b, g, r: g-r > 12 and g-b > 6)
    assert np.allclose(dims[2:], (14, 8), atol=1), dims
    cores = (green[175:405].min(axis=2) > 140).astype('uint8')
    _, _, boxes, _ = cv.connectedComponentsWithStats(cores)
    areas = [a for x,y,w,h,a in boxes if max(w,h) <= 17 and 18 < a < 127]
    assert len(areas) >= 20 and 56 <= np.median(areas) <= 78, areas

    # At 3.5 s the blue lights form a bright wreath with bullets crossing in front of the boss.
    # By 6.13 s firing has stopped, revealing a spiral in the middle and the dolls at radius 48.
    y,x = np.indices(green.shape[:2])
    radius = np.hypot(x-191.5, y-119.5)
    blue = capture(page, 40, 'Lunatic', 210).mean(axis=2)
    wreath = blue[(radius >= 40) & (radius < 55)]
    assert wreath.mean() > 204 and wreath.std() < 45, (wreath.mean(), wreath.std())
    assert blue[radius < 18].mean() > 148
    rest = capture(page, 40, 'Lunatic', 368).mean(axis=2)
    band = np.hypot(x-191.5, y-127.5)
    assert rest[(band >= 40) & (band < 55)].mean() < wreath.mean()-25
    # The 14 petals should remain visible outside the glow, even on a small screen.
    angle = np.arctan2(y-111.5,x-191.5)
    band = np.hypot(x-191.5, y-111.5)
    petals = capture(page, 40, 'Lunatic', 100).mean(axis=2)
    annulus = (band >= 60) & (band < 90)
    magnitude = abs(np.mean(petals[annulus] * np.exp(14j*angle[annulus])))
    assert magnitude > 18, magnitude
    print('京人偶米弹、亮芯面积、光环平均亮度、十四瓣强度', dims[2:], np.median(areas),
          round(wreath.mean()), round(magnitude))


def ensemble(page):
    # Sample the horizontal beam before the next wave crosses the same height.
    width = profile(capture(page, 61, 'Easy', 290), (90,320), (155,320), 10)
    dims = sizes(capture(page, 68, 'Lunatic', 480), 245, lambda b,g,r: r-g > 12 and b-g > 6)
    assert np.allclose(dims[2:], (15,7), atol=1.25), dims
    # Check the number of loops and spokes in the visible arc, independently of starting angle.
    y,x = np.indices((448,384))
    strength = []
    for card,rank,frame,cy,inner,outer,n in [
        (59,'Hard',146,104,120,141,18),
        (59,'Lunatic',146,104,145,167,24),
        (63,'Lunatic',144,96,55,80,8),
    ]:
        image = capture(page,card,rank,frame).mean(axis=2)
        angle = np.arctan2(y-cy+.5,x-191.5)
        r = np.hypot(x-191.5,y-cy+.5)
        mask = (r >= inner) & (r < outer) & ((y >= 112) if card == 59 else (y < 200))
        def amplitude(k):
            return abs(np.mean(image[mask] * np.exp(1j*k*angle[mask])))
        score = amplitude(n)
        assert score > 15 and score > max(amplitude(n-2), amplitude(n+2)), (card,rank,score)
        strength.append(round(score))
    # At 12.60 s sample the white cores independently of the simulation code.
    inner = [(122,150,173,81), (235,104,270,183), (219,225,133,216)]
    outer = [(77,136,76,50), (270,73,345,115), (229,271,155,315)]
    for card,rank in [(65,'Easy'), (65,'Normal'), (67,'Hard'), (68,'Lunatic')]:
        image = capture(page,card,rank,756)
        light = image.min(axis=2)
        for i,(x,y,u,v) in enumerate(inner+outer):
            line = cv.remap(light, np.linspace(x,u,72,dtype='float32')[:,None],
                            np.linspace(y,v,72,dtype='float32')[:,None], cv.INTER_LINEAR)
            ratio = np.mean(line > 165)
            if i < 3 or card >= 67:
                assert ratio > .75, (card,rank,i,ratio)
            else:
                assert ratio < .5, (card,rank,i,ratio)
    print('合葬光宽、大合葬长弹、两档小环与八臂螺旋强度', width, dims[2:], strength)


def swords(page):
    # P39 lower-right quadrant, after normal speed resumes and just before the cut.
    cut = capture(page, 76, 'Lunatic', 360)
    light = cv.cvtColor(cut, cv.COLOR_BGR2GRAY)
    for y in (72,128,184,240,296):
        core = light[y-1:y+1,55:330].max(axis=0)
        assert np.mean(core > 195) > .8, (y, np.mean(core > 195))
    band = np.median(light[234:247,65:315],axis=1)
    assert 2 <= np.sum(band > 150) <= 4 and max(band)>205, band

    # P39. Include the smaller red shards in the area measurement. In the
    # 192 x 224 reference at frame 279, the four red rims cover approximately
    # 1120 / 1510 / 2510 / 2420 px in the playfield excluding the HUD.
    for card, rank, target in [(73,'Easy',1120),(73,'Normal',1510),(75,'Hard',2510),(76,'Lunatic',2420)]:
        shards = capture(page, card, rank, 558)
        b,g,r = cv.split(cv.resize(shards,(192,224),interpolation=cv.INTER_AREA)[19:206])
        area = np.sum((r > 128) & (r-g > 55) & (r-b > 46))
        assert .72*target < area < 1.30*target, (rank, area)
    clusters = capture(page,76,'Lunatic',414)
    for x,y in [(27,261),(91,259),(147,241)]:
        b,g,r = cv.split(clusters[y-24:y+24,x-24:x+24])
        assert np.sum((b-g > 36) & (r-g > 50)) > 100

    aimed = capture(page,84,'Lunatic',510)
    red = ((aimed[:,:,2]>154) & (aimed[:,:,2]-aimed[:,:,1]>45)).astype('uint8')
    contours = cv.findContours(red,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)[0]
    balls = [(w,h) for c in contours for x,y,w,h in [cv.boundingRect(c)]
             if 17<=w<=26 and 17<=h<=26]
    assert len(balls)>=6 and np.allclose(np.median(balls,axis=0),(22,22),atol=1.5), balls

    # P42 at 14.883 s. Check visible cores on the centre ray and the right
    # wing, including its inward turn. Positions interpolate frames 296 and 297.
    fan = capture(page,84,'Lunatic',593)
    middle = [(51,149),(49,170),(47,189),(45,208),(43,225),(41,241),(40,256),(38,282)]
    wing = [(79,140),(92,158),(102,175),(111,192),(118,208),(124,223),(129,238),
            (131,252),(134,265),(135,278),(134,299),(130,318)]
    for row in [middle,wing]:
        hits = [fan[y-2:y+3,x-2:x+3].min(axis=2).max() > 196 for x,y in row]
        assert sum(hits) >= len(row)-1, (row,hits)

    finale = capture(page,88,'Lunatic',216)
    mask = (finale.min(axis=2)>184).astype('uint8')
    rings = cv.findContours(mask,cv.RETR_LIST,cv.CHAIN_APPROX_SIMPLE)[0]
    diameters = [w for c in rings for x,y,w,h in [cv.boundingRect(c)] if 55<w<66 and abs(w-h)<3]
    assert len(diameters)==6 and abs(np.median(diameters)-60)<2, diameters
    tint = []
    for frame in (267,380):
        im = capture(page,72,'Lunatic',frame)
        tint.append(np.median(im[30:415,5:-5,2]-im[30:415,5:-5,1]))
    assert tint[1]-tint[0] > 32, tint
    print('五道剑痕、红色中弹、六颗大玉、减速前后色差', np.sum(band>150), np.median(balls,axis=0),
          np.median(diameters), np.round(tint))


def wing_samples(m,n,phase):
    # Local +u is the direction of travel, v spans the two wings.
    a=phase+np.arange(n)*2*np.pi/n
    a=a[(a>.25)&(a<np.pi-.25)]
    u,v=np.mgrid[-15:16,-15:16]
    r=3+1.1*63+.0187*63*63
    z=191.5+95.5j+(u+1j*v+r)*np.exp(1j*a[:,None,None])
    spots=cv.remap(m.min(axis=2),z.real.astype('float32').reshape(-1,31),z.imag.astype('float32').reshape(-1,31),1)
    return np.median(spots.reshape(-1,31,31),axis=0)


def rays55(annulus, r0):
    phi = np.linspace(.16, np.pi-.16, 1080)
    radii = np.arange(r0-3,r0+4)[:,None]
    x, y = 191.5+radii*np.cos(phi), 95.5+radii*np.sin(phi)
    values = cv.remap(annulus.min(axis=2), x.astype('float32'), y.astype('float32'), cv.INTER_LINEAR)
    signal = (values>213).mean(axis=0)
    harmonics = np.arange(12, 45)
    spectrum = abs(np.exp(1j*harmonics[:, None]*phi) @ (signal-signal.mean()))
    return int(harmonics[np.argmax(spectrum)])


def blossoms(page):
    # P47 and P55. Measure the continuous bright band away from the emitter.
    red = profile(capture(page, 93, 'Normal', 414), (214,246), (215,398), 20)
    light = profile(capture(page, 113, 'Lunatic', 319), (305,292), (368,401), 11)
    # The complete version opens three seconds early. At 2.1 s after that the leading blue annulus is clear of the staggered violet row.
    counts = []
    for rank in ['Easy','Normal','Hard','Lunatic']:
        annulus = capture(page,113,rank,304)
        counts.append(rays55(annulus,147))
        easy = rank=='Easy'
        stamp = wing_samples(annulus,20 if easy else 28,np.deg2rad(6 if easy else 2.35))
        # Bright white centre, dark band, pale outer ring and two translucent forewings.
        assert stamp[15,15] > 239 and stamp[15,20] < 95 and stamp[15,23] > 145
        for side in [-1,1]:
            assert 60 < stamp[24,15+12*side] < 190
            assert stamp[26,15+11*side] > stamp[26,15]+32
    assert counts == [20,28,28,28], counts
    print('亡我乡光带、反魂蝶光带与首轮蝶环路数', red, light, counts)


def fox(page):
    stamps = [1.74, 6.6, 2.68, 5.5, 1.38, 4.68, 1.57, 8.1, 9.2, 11.34, 3.62, 4.45]
    for card, t in enumerate(stamps, 119):
        rank = 'Extra' if card <= 128 else 'Phantasm'
        img = capture(page, card, rank, round(t*60))
        b, g, r = cv.split(img[32:410])
        assert np.count_nonzero((b > 205) & (g > 195) & (r > 190)) > 350, card
        if card in (119, 129):
            assert np.count_nonzero((g > 153) & (g > r + 35) & (g > b + 15)) > 500
        if card == 129:
            assert np.count_nonzero((r > 140) & (g > 118) & (g > b + 40)) > 500
        if card == 124:
            # Upright and bent arms both rotate about the centre. Look for
            # the four distinct white peaks halfway along the inner cross.
            theta = np.arange(360) * np.pi / 180
            y = np.rint(224 + np.sin(theta)*68).astype(int)
            x = np.rint(192 + np.cos(theta)*68).astype(int)
            light = img[y, x].min(axis=1) > 210
            assert np.count_nonzero(light & ~np.roll(light, 1)) >= 4
    # Chen: a blue and a red large ball fly apart, then blue scales trail her.
    b, g, r = cv.split(capture(page, 117, 'Extra', 90)[32:410])
    assert np.count_nonzero((b > 150) & (b > r + 60)) > 300
    assert np.count_nonzero((r > 150) & (r > b + 60)) > 300
    b, g, r = cv.split(capture(page, 118, 'Extra', 300)[32:410])
    assert np.count_nonzero((b > 150) & (b > r + 40)) > 2500
    print('橙 2 张与八云蓝 12 张弹幕、四臂光束与黄绿分色通过')


def boundary(page):
    stamps = [1.96, 7.59, 8.52, 5.28, 1.49, 5.23, 1.2, 6.12, 11.04, 6.45, 9.84]
    for card, t in enumerate(stamps, 131):
        img = capture(page, card, 'Phantasm', round(t*60))
        b, g, r = cv.split(img[32:410])
        assert np.count_nonzero((b > 205) & (g > 195) & (r > 190)) > 100, card
        if card in (133, 137, 141):
            assert np.count_nonzero((b > 170) & (b > r+48)) > 300, card
            assert np.count_nonzero((r > 170) & (r > b+30)) > 300, card
    # All rings of the first wave close on the centre together.
    def crowd(frame):
        image = capture(page, 141, 'Phantasm', frame)
        y, x = np.where(image[36:410].max(axis=2) > 200)
        return np.sum(np.hypot(y+36-224, x-192) < 62)
    # The page loads the complete five-wave version, which opens 5.9 s before the first shot.
    before, after = crowd(900), crowd(1002)
    assert after > 500 and after > before*3, (before, after)
    print('八云紫 11 张弹幕、网目分色与首波收拢通过', before, after)


def check(page):
    boundary(page)
    fox(page)
    blossoms(page)
    kyoto(page)
    swords(page)
    ensemble(page)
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
    puppet = profile(capture(page, 27, 'Hard', 130), (156,300), (155,385), 7)
    spell = capture(page, 41, 'Normal', 199)
    rings = (spell.min(axis=2) > 198).astype('uint8')
    contours = cv.findContours(rings, cv.RETR_LIST, cv.CHAIN_APPROX_SIMPLE)[0]
    diameters = [w for c in contours for x,y,w,h in [cv.boundingRect(c)]
                 if 50 < w < 72 and abs(w-h) < 3]
    assert len(diameters) >= 4 and abs(np.median(diameters)-60) < 2, diameters
    print('文乐光束、大玉外径', puppet, np.median(diameters))
    print('鳞弹、米弹、红弹、白弹', egg[:2], grain[2:], ball[:2], rain[:2], '细光、星形轨迹', thin, star)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome')
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        base = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4321'
        page.goto(base.rstrip('/') + '/th07/spellcards/?demos=1', wait_until='domcontentloaded')
        for w, h in [(1280, 800), (390, 844)]:
            page.set_viewport_size({'width': w, 'height': h})
            check(page)
        browser.close()
        assert not errors, errors[:3]
