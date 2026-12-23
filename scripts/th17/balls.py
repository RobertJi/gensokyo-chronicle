"""Measure the moving cores and fit the growth separately from the arc."""
from pathlib import Path
import sys
from concurrent.futures import ProcessPoolExecutor
import cv2 as cv
import numpy as np
from tracks import book,braids
cv.setNumThreads(1)
def cores(frame,n):
    b,g,r=cv.split(frame)
    w=cv.min(cv.min(b,g),r)
    large=n<=16
    radius=cv.distanceTransform((w>(179 if large else 169)).astype('uint8'),cv.DIST_L2,5)
    peaks=(radius>(3.86 if large else 1.91))&(radius==cv.dilate(radius,np.ones((7,7)if large else(5,5))))
    peaks[:14]=False
    _,labels,_,xy=cv.connectedComponentsWithStats(peaks.astype('uint8'))
    x,y=xy[1:].round().astype(int).T
    size=radius[y,x]
    if not large:
        b,g,r=cv.blur(frame,(7,7))[y,x].astype(float).T
        keep=(r>g+13)&(r>b+11)&(size<4.3)
    elif n<9:
        keep=size<6.8
    else:
        k=(size+2).round().astype(int)
        rgb=np.mean([frame[(y+v*k).clip(0,223),(x+u*k).clip(0,191)] for u,v in [(0,1),(0,-1),(1,0),(-1,0)]],axis=0)
        b,g,r=rgb.T
        keep=(b>g+9)&(r>g+14)&(r>104)&(size<17)
    return np.c_[xy[1:],np.zeros((len(x),6)),size][keep]

def fit(job):
    root,n=job
    f=np.load(root/f'field{n}.npy',mmap_mode='r')
    a,b=book[str(n)]['window']
    pts=np.load(root/f'ts{n}.npy')[a:b];pts-=pts[0]
    raw=[cores(frame,n) for frame in f[a:b]]
    np.savez(root/f'{n}.disks.npz',xy=np.concatenate(raw)[:,:2],sizes=[len(row)for row in raw])
    rate=np.arange(0,pts[-1]+.0001,1/30)
    obs=[raw[i]for i in np.searchsorted((pts[1:]+pts[:-1])/2,rate)]
    grown=9<=n<=16
    id=7 if grown else 6 if n<=8 else 8
    pieces=braids.trace(222,obs,lambda *args:id)
    groups=braids.join([p for p in pieces if len(p)>=8 and len(p)>.51*(p[-1][0]-p[0][0])])
    records=[]
    for tr in groups:
        start,x,y,_=tr[0];last,u,v,_=tr[-1];T=last-start
        if last<52 or len(tr)<10 or len(tr)<.46*T:continue
        path=braids.smooth(tr,weight=81)
        vel=np.diff(path,axis=0)
        speed=np.median(np.linalg.norm(vel,axis=1))
        if max(np.ptp(path,axis=0))<4 or speed>4.18:continue
        if np.max(np.linalg.norm(np.diff(vel,axis=0),axis=1))>.56:continue
        if y-v>22 and abs(u-x)<9 and y>115 and n<17:continue
        if n<9 and speed<1.24 and min(y,v)<136:continue
        if grown and (speed<.53 or speed>2.55 or n>=13 and y>=v):continue
        if n>=65 and speed>2.8:continue
        lead=6 if n>=65 else 9
        if n<17 and y<132 and speed>.63:
            # Extend a radial launch back towards its origin, never through it.
            step=vel[:6].mean(0)
            lead=round(np.clip(np.dot([x-96,y-64],step)/(np.dot(step,step)+1e-5),3,17))
        tail=14 if min(u,192-u,v,224-v)<23 else 6
        first=start-lead
        stamps=np.arange(first,last+tail+3,6)-start
        xy=path[stamps.clip(0,T)]+np.minimum(stamps,0)[:,None]*vel[:6].mean(0)+np.maximum(stamps-T,0)[:,None]*vel[-6:].mean(0)
        code=id
        if grown:
            sizes=np.array([obs[t][np.argmin(np.hypot(obs[t][:,0]-xx,obs[t][:,1]-yy)),8]for t,xx,yy,_ in tr])
            axis=np.array([t-start for t,*_ in tr])
            coef=np.polyfit(axis,sizes,1)
            err=abs(np.polyval(coef,axis)-sizes)
            if np.median(err)>1.3:continue
            small,large=np.clip(np.polyval(coef,[stamps[0],stamps[-1]]),4.3,15.4 if n<=12 else 10.6)
            # Encode initial and final white radius in fifths of one diagram unit.
            code=1000+100*round(5*small)+round(5*large)
        records.append([first+90,code,len(xy),*np.rint((xy.ravel()+128)*128).clip(0,65535).astype(int).tolist()])
    values=np.array([v for r in sorted(records)for v in r],dtype='<u2')
    values.tofile(root/f'{n}.balls')
    print(n,len(records),flush=True)
if __name__=='__main__':
    with ProcessPoolExecutor(6) as pool:
        list(pool.map(fit,[(Path(sys.argv[1]),n)for n in [*range(5,17),*range(65,69)]]))
