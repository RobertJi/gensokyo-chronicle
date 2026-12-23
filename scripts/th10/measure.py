"""Observe the registered 192x224 playfields at their native timestamps."""
import sys, json
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import cv2 as cv
import numpy as np
cv.setNumThreads(1)
disk=cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5))
Y,X=np.mgrid[-88:89,-88:89]
def ring_kernel(r):
    d=np.hypot(X,Y)
    a=np.exp(-((d-r)/2.5)**2)
    b=np.exp(-((d-r)/5.2)**2)
    return (a/a.sum()-b/b.sum()).astype('f')
kernels=[ring_kernel(r)for r in [75.6,80.6]]

def observe(f):
    b,g,r=cv.split(f)
    w=cv.min(cv.min(b,g),r)
    val=cv.max(cv.max(b,g),r)
    gray=cv.addWeighted(w,.72,val,.28,0)
    s=cv.GaussianBlur(gray.astype('f'),(3,3),.62)
    diff=s-cv.blur(s,(7,7))
    check=(s==cv.dilate(s,disk))&(diff>16)&(s>85)
    check[:13]=0
    check[218:]=0
    check[:,[0,-1]]=0
    y,x=np.nonzero(check)
    def sub(a,c):return np.clip((a-c)*.5/(a+c-2*s[y,x]-1e-5),-.5,.5)
    dx=sub(s[y,x-1],s[y,x+1]);dy=sub(s[y-1,x],s[y+1,x])
    rgb=cv.blur(f,(7,7))[y,x]
    peaks=np.c_[x+dx,y+dy,rgb,s[y,x],diff[y,x],w[y,x],cv.blur(gray,(11,11))[y,x]].astype('f')
    return peaks,w

def find_boss(w):
    best=[]
    for kernel in kernels:
        m=cv.filter2D(w,cv.CV_32F,kernel,borderType=cv.BORDER_CONSTANT)
        lo,hi,a,b=cv.minMaxLoc(m[10:171,2:190])
        best.append((b[0]+2,b[1]+10,hi))
    return max(best,key=lambda q:q[2])
def measure(job):
    root,no=job
    fields=np.load(root/f'field{no}.npy',mmap_mode='r')
    times=np.load(root/f'ts{no}.npy')
    assert len(times)==len(fields) and (np.diff(times)>0).all()
    sizes=[];all_pts=[];circles=[];stats=[]
    for j,frame in enumerate(fields):
        points,w=observe(frame)
        if j%3==0:circles.append(find_boss(w))
        all_pts.append(points)
        sizes.append(len(points))
        stats.append((w.mean(),(w>200).mean(),int(np.sum(points[:,1]>80))))
    np.savez(root/f'peaks{no}.npz',points=np.concatenate(all_pts),sizes=sizes,boss=circles,stats=stats)
    return no
if __name__=='__main__':
    root=Path(sys.argv[1])
    with ProcessPoolExecutor(6)as pool:
        for i in pool.map(measure,[(root,n)for n in (list(map(int,sys.argv[2:])) or range(1,111))]):print(i,flush=True)
