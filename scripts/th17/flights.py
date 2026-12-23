"""Recover secondary ballistic layers, retaining their native colours and speeds."""
from pathlib import Path
import sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
import cv2 as cv
from tracks import book,samples,braids
cv.setNumThreads(1)
def classify(n,p):
    x,y,b,g,r,h,d,w,c=p.T
    hue=cv.cvtColor(np.uint8(p[:,2:5])[None,:,:],cv.COLOR_BGR2HSV)[0,:,0] if len(p) else np.zeros(0)
    use=(h>133)&(d>26)&(w>102)&(y>13)&(y<216)&(c<194)
    red=(r>b+13)&(r>g+13)&((hue>155)|(hue<11))
    blue=(b>r+7)&(b>g+10)&(hue>=100)&(hue<=146)
    yellow=(r>b+17)&(g>b+18)&(hue>=14)&(hue<=39)
    cyan=(b>r+9)&(g>r+5)&(hue>67)&(hue<103)
    pink=(b>g+18)&(r>g+15)&(hue>=138)&(hue<=172)
    if n<=44:
        green=(g>r+8)&(g>b-9)&(hue<93)
        return np.where(use,np.select([green,blue,yellow,red,pink,cyan],[43,41,44,40,46,45],-1),-1)
    if n<=80:return np.where(use,np.select([red,blue],[63,60],-1),-1)
    if n<=84:
        shell=(w>151)&(h>168)&(d>33)&(c<181)&(y>13)&(y<217)
        if n<=82:return np.where(shell&(b>93)&(b>g+14),60,-1)
        return np.where(shell&(r>100)&(r>b-32),62,-1)
    if n<=88:return np.where(use&(d>41)&(c<158),np.select([red,blue,yellow,pink],[70,71,72,73],-1),-1)
    if n==90:return np.where((r>g+52)&(r>b+41)&(w>147)&(d>49)&(h>148)&(c<148),21,-1)
    if n==92:return np.where((w>195)&(d>33)&(r>g+10)&(b>g)&(c<176),0,-1)
    if n==94:return np.where(use,np.select([red,yellow],[0,44],-1),-1)
    if n==95:
        sun=(r>b+12)&(g>b+6)&(g>115)
        moon=(b>g+17)&(r>g+6)&(b>153)
        return np.where((d>32)&(w>165)&(c<176),np.select([sun,moon],[34,33],-1),-1)
    if n==97:return np.where((d>37)&(w>148)&(c<148)&(g>87),np.select([yellow,red],[90,91],-1),-1)
    if n==98:return np.where((d>32)&(w>188)&(c<188)&(r>g-8),np.select([red,(g>b-18)&(b<r+12)],[57,9],-1),-1)
    if n==99:return np.where((b>g+23)&(b>r-12)&(w>175)&(d>63)&(c<148),1,-1)
    return np.where(use&(d>42),np.select([red,yellow,hue<126,pink|(hue<147)],[40,62,41,64],-1),-1)

def fit(req):
    root,n=req
    pts,rows=samples(root,n)
    times=np.arange(0,pts[-1]+.0001,1/30)
    obs=[]
    for i in np.searchsorted((pts[1:]+pts[:-1])/2,times):
        points=rows[i]
        types=classify(n,points)
        f=points[types>=0].copy()
        f[:,6]=types[types>=0]
        obs.append(f)
    groups=braids.trace(222,obs,lambda n,i,p:int(p[6]))
    joined=braids.join([a for a in groups if len(a)>=10 and len(a)>.56*(a[-1][0]-a[0][0])])
    records=[]
    for a in joined:
        start,x,y,id=a[0];stop,u,v,_=a[-1];T=stop-start
        if stop<58 or len(a)<12 or len(a)<.5*T:continue
        path=braids.smooth(a,weight=75)
        delta=np.diff(path,axis=0);speed=np.linalg.norm(delta,axis=1)
        med=np.median(speed)
        if max(np.ptp(path,axis=0))<(7 if n>=90 else 9) or not (.11 if n in [92,95] else .29)<med<4.1:continue
        if np.max(np.linalg.norm(np.diff(delta,axis=0),axis=1))>.52:continue
        if x>45 and x<148 and abs(x-u)<8 and y-v>12 and n not in (90,92,95):continue
        if 81<=n<=84:
            r=np.hypot(path[:,0]-95.5,path[:,1]-63.5)
            if np.max(r)<49 or med>4.2 or np.max(r)-np.min(r)<8:continue
            if n>=83:
                colors=np.array([obs[t][np.argmin(np.hypot(obs[t][:,0]-xx,obs[t][:,1]-yy)),2:5]for t,xx,yy,_ in a[::5]])
                id=63 if np.median(colors[:,1]-colors[:,0])<-2 else 62
        elif 77<=n<=88 and (med>3.1 or y>v+14 and y>95):continue
        if n in [92,94,95,101] and med>2.7:continue
        if n==90 and med>2.92:continue
        if n==95 and abs(x-u)<5 and y>v and y>112:continue
        if n==97 and y>v and y>125:continue
        if n==99 and (v<y+7 or med<.68):continue
        lead=11 if min(x,192-x,y,224-y)<23 else 5
        tail=11 if min(u,192-u,v,224-v)<23 else 6
        first=start-lead
        stamps=np.arange(first,stop+tail+3,6)-start
        pv=path[stamps.clip(0,T)]+np.minimum(stamps,0)[:,None]*delta[:6].mean(0)+np.maximum(stamps-T,0)[:,None]*delta[-6:].mean(0)
        records.append([first+90,id,len(pv),*np.rint((pv.ravel()+128)*128).clip(0,65535).astype(int).tolist()])
    values=np.array([v for r in sorted(records)for v in r],dtype='<u2')
    values.tofile(root/f'{n}.flights')
    print(n,len(records),len(values)*2,flush=True)
if __name__=='__main__':
    root=Path(sys.argv[1])
    with ProcessPoolExecutor(7) as pool:
        list(pool.map(fit,[(root,n)for n in (list(map(int,sys.argv[2:])) or [*range(41,45),*range(77,89),90,92,94,95,97,98,99,101])]))
