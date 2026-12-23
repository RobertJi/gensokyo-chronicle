"""Determine the emitter path and fit the timing against registered peak maps."""
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import sys,json
import numpy as np
from scipy.ndimage import gaussian_filter1d,median_filter
from scipy.spatial import cKDTree
from tracks import book,samples,classify
from profiles import profiles
from shrine import images
def emitter(root,n):
    if n in [17,18]:return []  # Each wave has its own measured origin in profiles.
    if n in [74,75,76,77,103,108,109]:return [[96,112]]*2
    if 94<=n<=97:return [[96,80]]*2
    if 78<=n<=81:return [[96,40]]*2
    if 82<=n<=85:return [[96,96]]*2
    if n in [86,87]:return [[96,60]]*2
    if 90<=n<=93:return [[96,72]]*2
    if 66<=n<=69:return [[96,44]]*2
    if n>=98 or 7<=n<=10 or 43<=n<=50 or 54<=n<=65:return [[96,64]]*2
    if n<=2:return [[96,56]]*2
    if 51<=n<=53:return dashes(root,n)
    u=np.load(root/f'ts{n}.npy')[::3]-book[str(n)]['start']
    x,y,q=np.load(root/f'peaks{n}.npz')['boss'].T
    near=sum(np.hypot(x-np.roll(x,i),y-np.roll(y,i))<=6 for i in [-2,-1,1,2])
    ok=(u>=1.6)&(u<book[str(n)]['seconds'])&(q>7.1)&(near>=2)&(x>28)&(x<163)&(y>=29)&(y<99)
    if ok.sum()<5:return [[96,64]]*2
    t=np.arange(0,book[str(n)]['seconds']+.21,.2)
    knots=np.stack([np.interp(t,np.r_[1.5,u[ok]],np.r_[start,v[ok]]) for v,start in [(x,96),(y,64)]],1)
    return gaussian_filter1d(median_filter(knots,(3,1)),1.1,axis=0).round(2).tolist()

def dashes(root,n):
    p=images(root,n)
    # Localize the red halo while the white streak passes offscreen.
    import cv2 as cv
    y,x=np.mgrid[-58:59,-58:59]
    d=np.hypot(x,y)
    masks=[]
    for r in [49,53]:
        a=np.exp(-((d-r)/2.3)**2)
        b=np.exp(-((d-r)/7)**2)
        masks.append((a/a.sum()-b/b.sum()).astype('f'))
    anchors=[(0,96,64),(53,96,64)]
    for j in range(57,len(p),3):
        B,G,R=cv.split(p[j].astype('f'))
        power=np.pad(np.clip(R-(G+B)*.5,0,90),((0,0),(56,56)))
        response=np.maximum.reduce([cv.filter2D(power,cv.CV_32F,m,borderType=0)for m in masks])[:148]
        y,x=np.unravel_index(response.argmax(),response.shape)
        if response[y,x]>4.3:anchors.append((j,x-56,y))
    # Preserve the short visits at either side of the field.
    t,x,y=np.asarray(anchors).T
    q=np.arange(0,len(p)+3,3)
    return np.stack([np.interp(q,t,w) for w in [x,y]],1).round(2).tolist()

def observe(n,p):
    if 7<=n<=10 or 39<=n<=41 or 62<=n<=69 or 82<=n<=85 or 94<=n<=97 or n in (103,110):
        x,y,b,g,r,h,d,w,c=p.T
        return p[(w>119)&(d>23)&(h>154)&(y>23),:2]
    return p[classify(n,p)>=0,:2]

def match_model(root,n,points,pts):
    """Compare every time stamp, including those without detections."""
    raw=np.fromfile(root/f'{n}.model','<f4')
    m=len(points);counts=raw[:m].astype(int)
    sim=np.split(raw[m:].reshape(-1,2),counts.cumsum()[:-1])
    assert len(sim)==len(points) and np.isfinite(raw).all()
    offsets=np.array([-21,0,21])
    scores=np.zeros((m,len(offsets)))
    total=sum(len(p)for p in points)
    for j,p in enumerate(points):
        if not len(p):continue
        sets=[sim[(j+s)%m]for s in offsets]
        for k,group in enumerate(sets):
            if len(group):
                scores[j,k]=np.sum(cKDTree(group).query(p,distance_upper_bound=3.0)[0]<3)
    same=scores[:,1].sum()/max(total,1);other=max(scores[:,0].sum(),scores[:,2].sum())/max(total,1)
    np.savetxt(root/f'{n}.comparison.csv',np.c_[counts,[len(p)for p in points],scores],fmt='%d',delimiter=',',header='sim_samples,observations,earlier,aligned,later')
    return dict(frames=m,points=total,coverage=round(same,4),shift=round(other,4))

def process(job):
    root,n,task=job
    pts,rows=samples(root,n)
    entry=book[str(n)]
    if task=='prepare':
        shapes=profiles(root,n)
        config=dict(knots=emitter(root,n),full=entry['full'],seconds=entry['seconds'],profiles=shapes)
        ms=np.rint(pts*1000).astype(int)
        assert np.max(np.abs(pts*1000-ms))<=.501
        (root/f'{n}.json').write_text(json.dumps(dict(config=config,ms=ms.tolist())))
        return
    points=[observe(n,p) for p in rows]
    if 39<=n<=41 or 62<=n<=69 or 7<=n<=10:
        points=[]
        for frame in images(root,n):
            b,g,r=frame.astype(float).transpose(2,0,1)
            mask=(b>160)&(g>175)&(r>130)
            if 62<=n<=69:mask&=(b>203)&(b>=r-3)
            if 39<=n<=41:mask&=(g>=r)
            mask[:22]=mask[218:]=0
            y,x=np.where(mask)
            points.append(np.c_[x,y][::4])
    result=match_model(root,n,points,pts)
    (root/f'score{n}.json').write_text(json.dumps(result))
    print(n,*result.values(),flush=True)
if __name__=='__main__':
    root=Path(sys.argv[1])
    with ProcessPoolExecutor(6)as pool:
        list(pool.map(process,[(root,n,sys.argv[2])for n in (list(map(int,sys.argv[3:])) or range(1,111))]))
