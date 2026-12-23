"""Circular and paired projectiles with a shared flight centre."""
import numpy as np
import cv2 as cv
from tracks import book,braids,pack
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d
cv.setNumThreads(1)
def images(root,n):
    a,b=book[str(n)]['window']
    return np.load(root/f'field{n}.npy',mmap_mode='r')[a:b]
def annual(p):
    # Observe each contraction, then fit the 60-fold rotational phase
    # along the outbound wave after it leaves the central emblem.
    ang=np.arange(720)*np.pi/360
    R=np.arange(179)[:,None]
    x=(95.5+R*np.cos(ang)).astype('f')
    y=(63.5+R*np.sin(ang)).astype('f')
    wall=np.array([cv.remap(a.min(-1),x,y,1)for a in p])
    v=np.maximum(0.,wall[:,54,:].astype('f')-92).mean(1)
    crossings=find_peaks(v,distance=10,height=56)[0]
    age=np.arange(0,226,4)
    radius=np.interp(age,[0,10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,180,200,225],
                     [0,19,37,54,70,81,90,96,99,102,106,110,114,120,125,131,137,149,161,176])
    waves=[]
    for start in crossings-30:
        ix=(age+start).clip(0,len(p)-1)
        r=np.rint(radius).astype(int)
        z=wall[ix[:,None],(r[:,None]+np.arange(-2,3)).clip(0),:].mean(1)
        coef=np.fft.rfft(z,axis=1)[:,60]
        phase=gaussian_filter1d(np.unwrap(-np.angle(coef))/60,.7)
        waves.append([int(start),*np.rint(phase*1000).astype(int).tolist()])
    return waves

def rings(p):
    # Matched annular filters. A concentric stack can break up on contact
    # with the edge, so keep individual radii in separate tracking channels.
    y,x=np.mgrid[-44:45,-44:45]
    d=np.hypot(y,x)
    def kernel(r):
        def norm(s):
            q=np.exp(-((d-r)/s)**2)
            return q/q.sum()
        return (norm(1.25)-norm(4.25)).astype('f')
    filters=[kernel(r)for r in (39.15,32.6,26.1,20)]
    obs=[]
    for f in p:
        w=cv.copyMakeBorder(f.min(-1),25,25,25,25,cv.BORDER_CONSTANT)
        w=np.maximum(0,w.astype('f')-87)
        entries=[]
        for k,flt in enumerate(filters):
            v=cv.filter2D(w,cv.CV_32F,flt,borderType=0)
            y,x=np.where((v==cv.dilate(v,np.ones((11,11),np.uint8)))&(v>[8.4,10,12,15][k]))
            entries.extend([[(i-25)*.74,(j-25)*.74,0,0,0,0,0,120+k,v[j,i]] for i,j in zip(x,y)])
        obs.append(np.asarray(entries))
    rec=[]
    tr=braids.trace(222,obs,lambda n,i,p:int(p[7]))
    for item in braids.join(tr):
        item=[(t,x/.74,y/.74,k)for t,x,y,k in item]
        if item[0][3]>=122 and len(item)<16:continue
        row=pack(item,item[0][3],103)
        if row:rec.append(row)
    return rec
def clusters(p):
    obs=[]
    for f in p:
        w=cv.threshold(f.min(-1),175,255,cv.THRESH_BINARY)[1]
        dist=cv.distanceTransform(w,cv.DIST_L2,5)
        y,x=np.where((dist==cv.dilate(dist,np.ones((9,9),np.uint8)))&(dist>3.65)&(dist<7.8))
        obs.append(np.asarray([[i,j,0,0,0,0,0,124,dist[j,i]]for i,j in zip(x,y)if j>15]))
    records=[]
    for tr in braids.join(braids.trace(222,obs,lambda *args:124)):
        row=pack(tr,124,109)
        if row:records.append(row)
    return records

def spheres(p,n):
    obs=[]
    for f in p:
        b,g,r=cv.split(f)
        mask=((r>190)&(g>177)&(b>139)).astype('uint8')
        dist=cv.distanceTransform(mask,cv.DIST_L2,5)
        y,x=np.where((dist==cv.dilate(dist,np.ones((9,9),np.uint8)))&(dist>3.7)&(dist<7.8))
        obs.append(np.asarray([[i,j,0,0,0,0,0,55,dist[j,i]]for i,j in zip(x,y)if j>15]))
    records=[]
    for tr in braids.join(braids.trace(222,obs,lambda *args:55)):
        row=pack(tr,55,n)
        if row:records.append(row)
    return records

def pearls(p):
    # Violet bubbles have a dark body inside the bright circular rim.
    y,x=np.mgrid[-18:19,-18:19]
    d=np.hypot(y,x)
    edge=np.exp(-((d-13.0)/2.0)**2)
    middle=np.exp(-(d/7.7)**2)
    kernel=(edge/edge.sum()-middle/middle.sum()).astype('f')
    rows=[]
    for f in p:
        w=f.min(-1)
        score=cv.filter2D(w,cv.CV_32F,kernel,borderType=0)
        y,x=np.where((score>51)&(cv.dilate(score,np.ones((13,13),np.uint8))==score))
        rows.append(np.array([[i,j,0,0,0,0,0,117,score[j,i]]for i,j in zip(x,y) if j>21]))
    records=[]
    for item in braids.join(braids.trace(222,rows,lambda *args:117)):
        row=pack(item,117,101)
        if row:records.append(row)
    return records
