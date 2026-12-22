"""Fit the four sweeps of TH12 No.113 from the complete reference cut."""
import cv2 as cv
import numpy as np

# 30 Hz. First split, tilt sign, inset at the left and right edges.
# A pair of insets means simultaneous fronts with the SAME tilt.
SWEEPS = [
    [(83,1,3,None), (113,-1,None,9), (143,1,2,None), (173,-1,None,1),
     (244,1,3,None), (274,-1,None,7), (304,1,7,None), (334,-1,None,0)],
    [(452,-1,None,4), (482,1,5,None), (512,-1,None,2), (542,1,7,None),
     (612,-1,None,8), (642,1,6,None), (672,-1,None,4)],
    [(740,-1,7,1), (770,1,6,7), (801,-1,1,0), (831,1,0,8),
     (866,-1,0,9), (896,1,6,4), (926,-1,9,8), (956,1,0,3),
     (991,-1,3,2), (1021,1,1,5), (1051,-1,8,2)],
    [(1093,-1,1,6), (1113,1,0,0), (1133,-1,None,7), (1143,1,7,None),
     (1153,1,6,None), (1163,-1,None,9), (1184,-1,0,2), (1204,1,0,8),
     (1224,-1,None,6), (1234,1,5,None), (1244,1,9,None), (1254,-1,None,3),
     (1275,-1,8,4), (1295,1,5,6)]
]

def contrast(img):
    w = img.min(axis=2).astype('f')
    return np.clip((cv.GaussianBlur(w,(3,3),.6) - cv.blur(w,(9,9))) / 110, 0, 1)

def fit_rain(images, times):
    # The short TH12 excerpt ends during the third phase. Require the
    # full time base so that recalibration cannot silently lose the finale.
    assert len(images) == 1348 and np.max(abs((np.array(times)-644.833)*30-np.arange(1348))) < .02
    scores = np.array([contrast(img) for img in images])
    rng = np.random.default_rng(113)
    result = []
    for phase, sweeps in enumerate(SWEEPS):
        stop = [354,685,1061,1291][phase]
        distances = [[40,60,80,100], [40,60,80,100,120,140],
                     [40,60,80,100], [40,70,100]][phase]
        speed = [3,1.5,3.6,2.8][phase]
        # Search a narrow range around the parent ray. Measure all the
        # children along their flight, including crossings with other rays.
        offsets = np.arange(6, 99 if phase == 1 else 56, 2)
        speeds = speed + np.linspace(-.55,.55,29)[:,None]
        angles = np.linspace(-.065,.065,15)
        for first, tilt, left, right in sweeps:
            for reverse, inset in enumerate([left,right]):
                if inset is None:
                    continue
                for j in range(20):
                    turn = first + j*(1 if phase == 3 else 1.5)
                    x = inset + .5 + j*9.5
                    if reverse:
                        x = 192-x
                    angle = 90 - tilt*j*3
                    a = np.deg2rad(angle)
                    # The laser may enter before a clear even if it never splits.
                    result.extend([int(2*turn), stop, int(2*x), angle, len(distances)])
                    frames = int(turn) + offsets
                    frames = frames[frames < stop]
                    dt = frames-turn
                    vx = (speeds*np.cos(a+angles)).ravel()
                    vy = (speeds*np.sin(a+angles)).ravel()
                    for d in distances:
                        x0, y0 = x+d*np.cos(a), -16+d*np.sin(a)
                        # Seeded scatter for offscreen/obscured or cancelled shots.
                        k = rng.integers(len(vx))
                        if len(frames) >= 5 and 0 <= x0 < 192:
                            xx = (x0 + vx[:,None]*dt).astype(int)
                            yy = (y0 + vy[:,None]*dt).astype(int)
                            inside = (xx>=0)&(xx<192)&(yy>12)&(yy<218)
                            hit = scores[frames, yy.clip(0,223), xx.clip(0,191)]
                            match = (hit*inside).sum(1)/(4+inside.sum(1))
                            if match.max() > .42:
                                k = match.argmax()
                        result.extend([round(32768+4096*vx[k]), round(32768+4096*vy[k])])
    return result
