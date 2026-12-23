"""Track individual dim darts in the moving frame of a tightly spaced string."""
import sys
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
from tracks import braids,samples
import numpy as np

def trace(n,points):
    x,y,b,g,r,h,d,w,c=points.T
    downward=(h>107)&(w>86)&(d>28)&(c<150)&(y>36)
    red=downward&(r>b+11)&(r>g+13)
    blue=downward&(b>r+14)&(b>g+16)
    blade=(h>169)&(w>150)&(d>32)&(r>b+1)&(r>g+8)&(c>66)&(c<161)
    gold=(r>b+19)&(g>b+17)&(g>89)&(r>119)&(h>140)&(w>102)&(d>25)&(c<192)
    if n<=48:code=np.select([red,blue],[50,51],-1)
    elif n<=52:code=np.select([blade,blue],[52,53],-1)
    elif n<=56:code=np.where(gold,54,-1)
    elif n<=60:code=np.select([gold,blade,blue,red],[54,52,51,50],-1)
    else:code=np.where(gold,54,-1)
    frame=points[code>=0].copy()
    frame[:,6]=code[code>=0]
    return frame

def streaks(root,n):
    pts,rows=samples(root,n)
    rate=np.arange(0,pts[-1]+.00001,1/30)
    obs=[trace(n,rows[i])for i in np.searchsorted((pts[1:]+pts[:-1])/2,rate)]
    # Subtract the coarse vertical drift first. Otherwise a fast dart
    # gets paired with the neighbour behind it in every successive frame.
    drift={50:2.25,51:2.4,52:0,53:2.7,54:.88}
    for i,frame in enumerate(obs):
        for id,dy in drift.items():frame[frame[:,6]==id,1]-=dy*i
    parts=braids.trace(222,obs,lambda n,i,p:int(p[6]))
    parts=braids.join([p for p in parts if len(p)>=8 and len(p)>.58*(p[-1][0]-p[0][0])])
    records=[]
    for tr in parts:
        id=tr[0][3]
        tr=[(i,x,y+drift[id]*i,id)for i,x,y,id in tr]
        start,x0,y0,id=tr[0];last,x1,y1,_=tr[-1];T=last-start
        if last<72 or len(tr)<10 or len(tr)<.5*T:continue
        path=braids.smooth(tr,weight=59)
        v=np.diff(path,axis=0);speeds=np.linalg.norm(v,axis=1)
        speed=np.median(speeds)
        if max(np.ptp(path,axis=0))<9 or speed>4.9:continue
        if id in (50,51,53) and (speed<1.46 or y1-y0<.6*T):continue
        if id==52 and (speed<.56 or speed>2.8 or y0-y1>12 and y0>163):continue
        if id==54 and (speed<.32 or speed>3.9):continue
        if np.max(np.linalg.norm(np.diff(v,axis=0),axis=1))>.44:continue
        lead=4 if id==52 else 6
        first=start-lead
        tail=10 if min(x1,192-x1,y1,224-y1)<25 else 5
        stamps=np.arange(first,last+tail+3,6)-start
        xy=path[stamps.clip(0,T)]+np.minimum(stamps,0)[:,None]*v[:5].mean(0)+np.maximum(stamps-T,0)[:,None]*v[-5:].mean(0)
        records.append([first+90,id,len(xy),*np.rint((xy.ravel()+128)*128).clip(0,65535).astype(int).tolist()])
    values=np.array([v for r in sorted(records)for v in r],dtype='<u2')
    values.tofile(root/f'{n}.darts')
    print(n,len(records),flush=True)
def job(args):streaks(*args)
if __name__=='__main__':
    with ProcessPoolExecutor(6)as pool:
        list(pool.map(job,[(Path(sys.argv[1]),n)for n in [*range(45,61),*range(73,77)]]))
