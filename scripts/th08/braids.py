"""Fit curved chains in the local Extra and Last Word measurements.

Connect peaks across brief obscurations. Penalize changes of velocity,
rather than smoothing each original chord independently. The website
receives only the control points of the fitted cubic splines.
"""
from pathlib import Path
import argparse
from collections import Counter, defaultdict
import numpy as np
from scipy.linalg import solveh_banded

def frames(raw):
    a=np.fromfile(raw,'<i4')
    n=a[2]
    return np.split(a[3+2*n:].view('<f4').reshape(-1,9),a[n+3:2*n+3].cumsum()[:-1])

def classify(n,t,p):
    x,y,b,g,r,peak,w,base,d=p
    c=r-b
    if n==215:
        if w>119 and peak>180 and d>23:return 55 if c>34 else 57
    if n==219:
        if c>8 and d>19 and w>80 and peak>142:return 15
    if n==220:
        if c>17 and w>111 and d>22 and peak>163:return 15
    if n==221:
        if w>112 and d>23 and peak>152 and abs(c)>9:return 65 if c>0 else 60
    if n==222:
        return int(w)
    if n==192:
        if c>39 and w>95 and d>32 and (60<t<246 or t>275):return 105
    if n==194:
        if c>8 and w>110 and d>26 and (65<t<256 or t>316):return 15
    if n==196:
        if c>12 and w>100 and d>25 and peak>149:return 15
    if n==200:
        if abs(c)>6 and w>120 and d>32 and peak>156:return 15 if c>0 else 11
    if n==204:
        if d<22 or w<103 or abs(c)<26 or peak<165:return -1
        return 5 if c>0 else 0
    return -1

def trace(n,observations,identify=classify):
    live,done=[],[]
    barrier=n==222
    # P81 alternates blue and purple charms, which can change apparent
    # colour through the red boundary. Vote once for the whole flight.
    def channel(kind):
        return 50 if barrier and kind==57 else kind
    for i,frame in enumerate(observations):
        cells=defaultdict(list)
        for p in sorted(frame.tolist(),key=lambda p:-p[8]):
            kind=identify(n,i,p)
            if kind<0:continue
            x,y=p[:2]
            if (y<12 or y>219) and not barrier:continue
            cells[int(x//6),int(y//6),channel(kind)].append((i,x,y,kind))
        matches=[]
        for j,track in enumerate(live):
            t,x,y,kind=track[-1]
            t0,x0,y0,_=track[max(0,len(track)-5)]
            age=i-t
            scale=age/max(1,t-t0)
            u,v=(x-x0)*scale,(y-y0)*scale
            reach=3.3 if len(track)==1 else 2.05+.38*age
            if barrier:
                reach=4.45 if len(track)==1 else min(5.6,2.55+.42*age)
            a,b=int((x+u)//6),int((y+v)//6)
            for k in range(a-1,a+2):
                for l in range(b-1,b+2):
                    for p in cells.get((k,l,channel(kind)),()):
                        d=(p[1]-x-u)**2+(p[2]-y-v)**2
                        if d<reach**2:
                            score=d+.42*age+.8*(len(track)<4)+2*(len(track)<2)
                            if barrier and p[3]!=kind:score+=.55
                            matches.append((score,j,p))
        used=set()
        for _,j,p in sorted(matches):
            if p in used or live[j][-1][0]==i:continue
            live[j].append(p)
            used.add(p)
        keep=[]
        for track in live:
            dt=i-track[-1][0]
            limit=7 if len(track)>12 else 3 if len(track)>4 else 1
            if barrier:limit=9 if len(track)>8 else 4 if len(track)>2 else 2
            if dt<limit:
                keep.append(track)
            elif len(track)>=(8 if barrier else 12):done.append(track)
        for cell in cells.values():
            for p in cell:
                if p not in used:keep.append([p])
        live=keep
    done.extend(a for a in live if len(a)>=(8 if barrier else 12))
    if barrier:
        for track in done:
            kind=Counter(p[3] for p in track).most_common(1)[0][0]
            track[0]=(*track[0][:3],kind)
            track[-1]=(*track[-1][:3],kind)
    return done

def join(pieces):
    pieces.sort(key=lambda p:p[0][0])
    out=[]
    endings=defaultdict(list)
    for b in pieces:
        f,x,y,kind=b[0]
        t,u,v,_=b[7]
        dx,dy=(u-x)/(t-f),(v-y)/(t-f)
        best=6
        target=None
        for a in (p for frame in range(f-23,f) for p in endings.get((frame,kind),())):
            t,u,v,c=a[-1]
            if c!=kind or not 0<f-t<24:continue
            t1,x1,y1,_=a[-8]
            ax,ay=(u-x1)/(t-t1),(v-y1)/(t-t1)
            cost=np.hypot(x-u-(ax+dx)*(f-t)/2,y-v-(ay+dy)*(f-t)/2)
            cost+=4*np.hypot(ax-dx,ay-dy)
            if cost<best:
                target=a
                best=cost
        if target is not None:target.extend(b)
        else:out.append(b)
        endings[b[-1][0],kind].append(target if target is not None else b)
    return out

def smooth(track,weight=125):
    t,x,y,_=np.array(track).T
    t=(t-t[0]).astype(int)
    n=t[-1]+1
    z=np.zeros((n,2))
    z[t]=np.stack([x,y],axis=1)
    mask=np.zeros(n)
    mask[t]=1
    # Normal equations for sum of squared residuals + squared acceleration.
    bands=np.zeros((3,n))
    bands[0]=6
    bands[0,[0,-1]]=1
    bands[0,[1,-2]]=5
    bands[1,:-1]=-4
    bands[1,[0,-2]]=-2
    bands[2,:-2]=1
    bands*=weight
    bands[0]+=mask
    return solveh_banded(bands,z,lower=True)

def controls(n,tracks):
    data=[]
    for a in tracks:
        t,x,y,kind=a[0]
        end=a[-1][0]
        if n==222:
            if len(a)<12 or len(a)<.46*(end-t):continue
        elif len(a)<17 or len(a)<.5*(end-t):continue
        if n!=222 and max(np.hypot(u-x,v-y) for _,u,v,_ in a)<7:continue
        path=smooth(a,weight=45 if n==222 else 125)
        if n==222:
            # Preserve the still portions of the rings, including the final pause.
            fixed=np.median(path,axis=0)
            if np.max(np.linalg.norm(path-fixed,axis=1))<1:path[:]=fixed
        # Extrapolate a short distance at each end to cover the edge mask.
        a0=(path[5]-path[0])/5
        a1=(path[-1]-path[-6])/5
        head=6 if min(x,y,192-x,224-y)>18 else 14
        tail=7 if min(path[-1,0],path[-1,1],192-path[-1,0],224-path[-1,1])>18 else 15
        if n==222:
            # Short extrapolations within the field avoid duplicate rows
            # at tight crossings. Allow a longer run through the HUD.
            head=4 if head==6 else 10
            tail=5 if tail==7 else 12
            if end>=4024:
                tail=20
                a1=np.zeros(2)
        if n in (192,194,196,200):
            # Preserve the measured tangent as a bright spray leaves the
            # observation mask. End a wave only after its last visible arc.
            bounds=[]
            for coord,v,limit in zip(path[-1],a1,(192,224)):
                if abs(v)>.01:bounds.append(((limit+9 if v>0 else -9)-coord)/v)
            if bounds:tail=max(tail,min(50,int(min(bounds))+12))
        if n==192 and t<250:tail=min(tail,251-end)
        if n==194 and t<260:tail=min(tail,275-end)
        if n==204 and t>463 and abs(np.hypot(*a1)-2)<.22:
            if abs((x-96.4)*a1[1]-(y-64.25)*a1[0])<6:continue
        samples=np.arange(-head,len(path)+tail,6)
        xy=[]
        for s in samples:
            if s<0:q=path[0]+s*a0
            elif s>=len(path):q=path[-1]+(s+1-len(path))*a1
            else:q=path[s]
            xy.extend(np.rint(128*(128+q)).astype(int).tolist())
        data.append([t-head+90,kind,len(samples),*xy])
    if n==222:return sorted(data)
    # Favor sustained flights over ambiguous short arcs where effects merge.
    data.sort(key=lambda a:-a[2])
    size=0
    for i,rec in enumerate(data):
        size+=len(rec)
        if size>63500:return sorted(data[:i])
    return sorted(data)

def fit(directory,no):
    p=directory/str(no)
    data=controls(no,join(trace(no,frames(p.with_suffix('.raw')))))
    print(no,len(data),sum(len(a) for a in data),sum(a[2]-1 for a in data)*6)
    np.array([v for a in data for v in a],dtype='<u2').tofile(p.with_suffix('.braids'))

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('directory',type=Path)
    ap.add_argument('numbers',nargs='*',type=int,default=[204])
    args=ap.parse_args()
    for n in args.numbers:fit(args.directory,n)
