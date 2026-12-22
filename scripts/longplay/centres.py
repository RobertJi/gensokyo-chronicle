"""Measure moving emitters independently of the projectile tracker."""
import json, sys
from pathlib import Path
import numpy as np
import cv2 as cv
from scipy.ndimage import gaussian_filter1d, median_filter

def center(mask):
    m=cv.moments(mask)
    return [m['m10']/m['m00'],m['m01']/m['m00']] if m['m00']>0 else [np.nan]*2

def measure(key,frame,t):
    b,g,r=cv.split(frame)
    if key.startswith('07'):
        white=cv.min(cv.min(r,g),b)
        m=cv.morphologyEx((white>214).astype('B'),cv.MORPH_OPEN,cv.getStructuringElement(cv.MORPH_ELLIPSE,(9,9)))
        if m.sum()<240 or t<7.3:return [96,112] if t<7.3 else [np.nan]*2
        y,x=np.where(m)
        # Inner rim of the 12 heads. Fit the circle, rejecting isolated highlights.
        u,v=center(m)
        for _ in range(3):
            d=np.hypot(x-u,y-v)
            good=np.abs(d-np.median(d))<13
            X,Y=x[good],y[good]
            u,v,_=np.linalg.lstsq(np.array([2*X,2*Y,np.ones(len(X))]).T,X*X+Y*Y,rcond=None)[0]
        return [u,v] if 12<u<180 and 14<v<210 else [np.nan]*2
    if key=='11-174':
        if t<15.28:m=cv.subtract(b,r)
        elif t<39.92:m=cv.subtract(r,b)
        else:m=cv.subtract(r,g)
        return center(cv.threshold(cv.blur(m,(11,11)),55,255,cv.THRESH_TOZERO)[1])
    if key=='08-203':
        m=cv.subtract(r,b)
        return center(cv.threshold(cv.blur(m,(19,19)),60,255,cv.THRESH_TOZERO)[1])
    if key=='08-216':
        w=cv.min(cv.min(r,g),b)
        m=cv.threshold(cv.blur(w,(17,17)),184,255,cv.THRESH_TOZERO)[1]
        return center(m)

if __name__=='__main__':
    root=Path(sys.argv[1])
    sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
    for key in ['07-127','07-139','11-174','08-203','08-216']:
        m=np.load(root/f'field{key}.npy',mmap_mode='r')[slice(*sheet[key]['cut'])]
        times=np.fromfile(root/f'{key}.pts',dtype='i4')/1000
        points=np.array([measure(key,a,t) for t,a in zip(times,m)])
        good=np.isfinite(points[:,0])
        p=np.stack([np.interp(times,times[good],u[good])for u in points.T],1)
        if key=='08-216':
            print(key,[int(np.median(p[np.abs(times-t)<.2,0]))for t in np.arange(2.7,35,3.17)])
            continue
        smooth=gaussian_filter1d(median_filter(p,(11,1)),3,axis=0)
        values=np.stack([np.interp(np.arange(0,times[-1]+.2,.1),times,u)for u in smooth.T],1)
        print(key,np.rint(values[::50]).astype(int).tolist())
        np.rint(values*128).clip(0,65535).astype('<u2').tofile(root/f'{key}.aux')
