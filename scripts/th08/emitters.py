"""Estimate firing positions from the lower HUD strip and the countdown ring."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import argparse
import json
import os
import av
import cv2 as cv
import numpy as np
from measure import timing, positions, fields

def marker(b):
    lum=cv.cvtColor(b,cv.COLOR_BGR2GRAY).astype(np.float32)
    strip=lum[3:6].mean(0)
    ref=lum.mean(0)
    signal=strip*.7+ref*.3
    k=np.r_[-np.ones(6)/12,np.ones(16)/16,-np.ones(6)/12]
    response=np.convolve(signal,k,mode='valid')
    index=np.argmax(response)
    return int(index+14),round(float(response[index]),1)

def bottoms(frame,count):
    if count==1:
        yield cv.resize(frame[464:480,43:465],(192,8),interpolation=cv.INTER_AREA)
    else:
        for x,y in positions[count]:
            yield frame[y+224:y+232,x:x+192]

# The decorative countdown ring surrounds the emitter, even when hidden
# behind dense bullets. Use the measured horizontal marker to constrain its arc.
angles=np.linspace(-np.pi,np.pi,150,endpoint=False)
depths=np.arange(21,108,3)
radii=np.arange(77,132,2)
ux=np.rint(radii[:,None]*np.cos(angles)).astype('int32')
vy=np.rint(radii[:,None]*np.sin(angles)).astype('int32')
def height(field,x):
    b,g,r=cv.split(cv.GaussianBlur(field,(5,5),1.25).astype('float32'))
    sig=.54*(cv.max(r,b)-g)+.22*(r+b)+.18*cv.min(b,r)
    ridge=sig-cv.GaussianBlur(sig,(23,23),6)
    a=x+ux
    h=depths[:,None,None]+vy[None,:,:]
    sel=(a>1)&(a<191)&(h>18)&(h<215)
    sample=ridge[h.clip(0,223),a.clip(0,191)]
    s=(sample.clip(-33,34)*sel).sum(2)/np.sqrt(sel.sum(2).clip(min=50))
    k,j=np.unravel_index(s.argmax(),s.shape)
    return int(depths[k]),int(radii[j]),round(float(s[k,j]),1)

def knots(values):
    data=np.array(values,dtype='float32')
    mask=(data[:,2]>7)&(data[:,1]>=16)&(data[:,1]<=176)
    if mask.sum()<8:return []
    t=data[:,0]
    def smooth(v):
        return np.median(np.lib.stride_tricks.sliding_window_view(np.pad(v,2,mode='edge'),5),axis=1)
    x=smooth(np.interp(t,t[mask],data[mask,1]+1))
    valid=(data[:,5]>85)&(data[:,4]>78)&mask
    if valid.sum()>6:
        y=smooth(np.interp(t,t[valid],data[valid,3]))
    else:y=-np.ones_like(t)
    pts=np.int32(np.round(np.column_stack((t,x,y))))
    # Ramer-Douglas-Peucker in time. Slow motion stays smooth on seek.
    def split(a,b):
        if b<=a+1:return []
        f=(t[a:b]-t[a])/(t[b]-t[a])
        q=pts[a:b,1:]-pts[a,1:]-f[:,None]*(pts[b,1:]-pts[a,1:])
        err=(q*q).sum(1)
        j=a+int(np.argmax(err))
        return split(a,j)+[j]+split(j,b) if err.max()>2.65**2 else []
    return pts[[0]+split(0,len(pts)-1)+[len(pts)-1]].tolist()

def measure(i):
    start,duration,first,last=timing[i-1]
    count=last-first+1
    records=[[] for _ in range(count)]
    with av.open(str(i)+'.mp4') as container:
        s=container.streams.video[0]
        s.thread_count=2
        n=0
        for frame in container.decode(s):
            if frame.time<start-.0001:continue
            if frame.time>=start+duration-.0001:break
            n+=1
            if (n-1)%5:continue
            img=frame.to_ndarray(format='bgr24')
            for j,(field,strip) in enumerate(zip(fields(img,count),bottoms(img,count))):
                x,score=marker(strip)
                y,r,q=height(field,x) if score>7 else (0,0,0)
                records[j].append([n-1,x,score,y,r,q])
    for no,values in enumerate(records,first):
        Path(str(no)+'.emitter').write_text(json.dumps(knots(values)))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory')
    parser.add_argument('parts',nargs='*',type=int)
    parser.add_argument('--jobs',type=int,default=5)
    opts=parser.parse_args()
    os.chdir(opts.directory)
    with ProcessPoolExecutor(opts.jobs) as pool:
        list(pool.map(measure,opts.parts or range(1,82)))
