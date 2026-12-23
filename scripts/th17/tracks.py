"""Global tracks for small turns, reflected grains and irregular return fire."""
from pathlib import Path
import sys,json
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
import braids
book=json.loads(Path(__file__).with_name('windows.json').read_text())
tracked=[*range(1,5),*range(13,33),*range(37,41),89,91]
def select(n,p):
    x,y,b,g,r,h,d,w,c=p.T
    bright=(h>136)&(w>101)&(d>23)
    if n<3:return (y>100)&(abs(x-96)>24)&(d>48)&(h>175)&(r-b>35)&(g<b+28)&(w>171)
    if n<=4:return bright&(y>25)&(d>29)&(b>r+12)&(g>r+5)
    if n<=16:return (b>r+6)&(b>g+5)&(w>106)&(d>25)&(c<108)
    if n<=20:return (r>b+4)&(g<b+26)&(w>115)&(h>136)&(d>27)&(c<116)
    if n<=24 or n==89:return (w>95)&(h>138)&(d>29)&(c<143)
    if n<=28:return bright&(g>r+14)&(g>b+2)
    if n<=32:return bright&(r>g+9)&(b>g-22)&(h>157)
    if n<=40:return bright&(r>g+33)&(r>b+36)&(c>57)
    return bright&(d>28)&(c<142)
def kind(n):
    if n<=4:return 0 if n<=2 else 2
    if n<=16:return 11
    if n<=20:return 10
    if n<=24 or n==89:return 20 if n!=89 else 21
    if n<=28:return 3
    if n<=32:return 4
    if n<=40:return 30
    return 12
def samples(root,n):
    entry=book[str(n)]
    a,b=entry['window']
    z=np.load(root/f'peaks{n}.npz')
    pts=np.load(root/f'ts{n}.npy')[a:b]-entry['start']
    indices=z['sizes'].cumsum()
    rows=np.split(z['points'],indices[:-1])[a:b]
    return pts,rows
def paths(root,n):
    pts,rows=samples(root,n)
    obs=[p[select(n,p)]for p in rows]
    rate=np.arange(0,pts[-1]+.00001,1/30)
    obs=[obs[i]for i in np.searchsorted((pts[1:]+pts[:-1])/2,rate)]
    pieces=braids.trace(222,obs,lambda *args:kind(n))
    pieces=braids.join([p for p in pieces if len(p)>=10 and len(p)>.55*(p[-1][0]-p[0][0])])
    records=[]
    for track in pieces:
        start,x0,y0,id=track[0];last,x1,y1,_=track[-1]
        dt=last-start
        if len(track)<12 or len(track)<.51*dt or last<45:continue
        path=braids.smooth(track,weight=50 if n>=17 else 100)
        v=np.diff(path,axis=0);speeds=np.linalg.norm(v,axis=1)
        speed=np.median(speeds);travel=max(np.ptp(path,axis=0))
        if travel<(3 if n<=2 else 7) or speed<(.12 if n<=2 else .24) or np.percentile(speeds,93)>4.15:continue
        if n<3 and (start<(122 if n==1 else 99) or abs(x0-96)<(64 if n==1 else 32) or speed>1.53 or y0<128):continue
        if 3<=n<=4 and (speed>1.53 or y0<70 or y1>y0+16 or y1<y0 and y0-y1<5 and travel<18):continue
        if 13<=n<=16 and (y1-y0<11 or speed>2.65):continue
        if 17<=n<=24 or n==89:
            if speed>2.4 or travel<10 or y1<y0-5 and y0>115:continue
            if n in [23,24,89] and y1-y0<-25 and abs(x1-x0)<6:continue
        if 25<=n<=28 and (speed>3.6 or y1>y0-3):continue
        if 29<=n<=32 and (speed>2.1 or travel<10):continue
        if 37<=n<=40 and speed>2.55:continue
        if n==91 and (speed>2.3 or y1<y0-14 and y0>113):continue
        if 21<=n<=24:
            colors=np.array([obs[t][np.argmin(np.hypot(obs[t][:,0]-x,obs[t][:,1]-y)),2:5]for t,x,y,_ in track[::6]])
            if np.median(colors[:,0]-colors[:,2])>12:
                if n!=24:continue
                id=22
            elif np.median(colors[:,2]-colors[:,0])<1:continue
        # Extend with the measured endpoint tangent only over brief occlusions.
        begin=start-(10 if min(x0,192-x0,y0,224-y0)<18 else 5)
        end=last+(12 if min(x1,192-x1,y1,224-y1)<16 else 6)
        stamp=np.arange(begin,end+3,6)-start
        xy=path[stamp.clip(0,dt)]+np.minimum(stamp,0)[:,None]*v[:5].mean(0)+np.maximum(stamp-dt,0)[:,None]*v[-5:].mean(0)
        records.append([begin+90,id,len(xy),*np.rint((xy.ravel()+128)*128).clip(0,65535).astype(int).tolist()])
    return np.array([v for r in sorted(records)for v in r],dtype='<u2'),len(records)
def export(job):
    root,n=job
    values,count=paths(root,n);values.tofile(root/f'{n}.spline')
    print(n,count,len(values)*2,flush=True)
if __name__=='__main__':
    root=Path(sys.argv[1])
    with ProcessPoolExecutor(6) as pool:
        list(pool.map(export,[(root,n) for n in (list(map(int,sys.argv[2:]))or tracked)]))
