"""Fit moving cores in half-resolution playfield coordinates.
Votes for shape and colour are per flight, never per video frame.
"""
from pathlib import Path
import sys,json
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
import braids
book=json.loads(Path(__file__).with_name('windows.json').read_text())
custom={17,18,39,40,41,62,63,64,65,94,95,96,97,103,110}

def samples(root,n):
    entry=book[str(n)]
    a,b=entry['window']
    z=np.load(root/f'peaks{n}.npz')
    pts=np.load(root/f'ts{n}.npy')[a:b]-entry['start']
    return pts,np.split(z['points'],z['sizes'].cumsum()[:-1])[a:b]

def classify(n,p):
    x,y,b,g,r,h,d,w,c=p.T
    core=(y>21)&(h>144)&(d>24)&(w>114)
    bright=core&(h>183)&(w>171)
    cool=b>r+9
    warm=r>b+9
    mint=(g>r+6)&(g>b-7)
    def pick(mask,kind):
        return np.where(mask,kind,-1)
    if n<=2:return pick(core&(r>b+14)&(g>b+3)&(d>36),np.where(g>b+19,15,10))
    if n<=6:return pick(core&(h>163)&(d>30),np.where((c>143)&(w>209)&(g>b-4),55,np.where((d>68)&(g<r-9)&(g<b-4),1,11)))
    if n<=10:return pick(core&(r>b+9)&(g<b+25)&(d>39),10)
    if n<=18:return pick(core&(r>g+9)&(r>b+5)&(d>29),18 if n>=17 else 10)
    if n<=20:return pick(core&(b>g+10)&(r>g+2),14)
    if n<=22:return pick(bright&(r>g+12)&(r>b+9),90)
    if n<=26:return pick(core&(r>g+9)&(d>29),100)
    if n<=30:return pick(bright&(d>32)&(b>r-6),np.where(c>131,91,71))
    if n<=38:return pick(bright&cool&(b>g+12),91)
    if n==42:return pick(core&(g>r+4)&(g>b-6),13)
    if n<=46:return pick(bright&(d>36)&(b>g+4),np.where(b>r+13,1,4))
    if n<=50:return pick(core&(b>r+2)&(d>28),np.where(b>g+24,11,13))
    if n<=53:return pick(core&(g>r+2)&(d>32),13)
    if n<=57:return pick(core&(d>31)&((b>r+4)|(g>b+11)),np.where(b>r,11,15))
    if n<=61:return pick(bright&(d>31)&(b>g-3),np.where(r>b+8,70,71))
    if n<=69:return pick(core&(d>24)&((g<b-5)|(g<r-5))&(c<162),np.where(b>r,31,30))
    if n<=73:return pick(bright&(d>34)&(g<b-3)&(g<r+24),np.where(b>r,1,0))
    if n<=77:return pick(core&(d>26)&(b>r-18),np.where((c>138)&(d<65),51,np.where(g>r+3,13,11)))
    if n<=81:return pick(((h>95)&(w>68)&(b>r+23)&(y>20)&(d>18))|(bright&warm),np.where(b>r,41,0))
    if n<=85:return pick(core&(d>29)&(y>128),np.where(g>b+5,np.where(g>r,13,10),11))
    if n<=87:return pick(bright&(d>28),np.where(warm,30,51))
    if n<=89:return pick(core&(g>r+3)&(g>b-7),33)
    if n<=93:return pick(core&(d>29),np.where((b>g+8)&(b>r+14)&(w>197),91,20+np.where(g>b+8,5,np.where(mint,2,np.where(warm,0,4)))))
    if n==98:return pick(core&cool,11)
    if n in [99,100]:return pick(core&((b>r+2)|(g>r+3)),np.where(g>b-10,13,11))
    if n in [101,102]:return pick(bright&cool,1 if n==101 else 11)
    if n==104:return pick((y>21)&(h>144)&(w>129)&(g>b-8)&(g>r+2),13)
    if n==105:return pick(core&(g>r+3)&(w>148),np.where(g>b+5,93,92))
    if n==106:return pick(bright&(d>34),10+np.where(g>b+14,5,np.where(cool,2,4)))
    if n==107:return pick(bright&cool,np.where((c>114)&(d<75),91,12))
    if n==108:return pick(core&(d>33)&(r>g+4)&(w>155)&(h>167),np.where(r>b+26,20,14))
    if n==109:return pick((y>21)&(d>43)&(h>188)&(w>171)&(c<169),np.where(g>r+4,13,14))
    return np.full(len(x),-1)

def pack(track,id,n):
    start,x0,y0,_=track[0];last,x1,y1,_=track[-1]
    dt=last-start
    if len(track)<10 or len(track)<.5*dt or last<53:return
    path=braids.smooth(track,weight=38 if n in [42,104,105,108] or 70<=n<=77 else 79)
    v=np.diff(path,axis=0);speeds=np.linalg.norm(v,axis=1)
    speed=np.median(speeds);travel=max(np.ptp(path,axis=0))
    static=n in [104,105,108,109] and len(track)>12
    if not static and (travel<5 or speed<(.095 if n in [74,75,76,77] else .21)):return
    if np.percentile(speeds,94)>(8.3 if n in [66,67,68,69,104,105,108] else 5.5):return
    if n==108 and static and travel<4 and id!=20:return
    if n==109 and travel<4 and 77<x0<115 and 86<y0<125:return
    if n==103 and (len(track)<15 or travel<12):return
    if n<=6 and y0>119 and abs(x1-x0)<6 and travel<27:return
    if y0>92 and y1<y0-13 and abs(x1-x0)<7 and n not in [51,52,53,108]:return
    if n<=6 and (speed>3.7 or y1<y0-4 and y0>120):return
    if n<=10 and y1>y0+10 and speed>3.2:return
    if 11<=n<=26 and speed>3.65:return
    if 31<=n<=38 and speed>3.92:return
    if 66<=n<=69 and (speed<2.88 or y1-y0<dt*2.2 or abs(x0-96)>53):return
    if 70<=n<=73 and (y1<y0-8 and y0>98 or speed>3.31):return
    if n>=98 and n not in (105,108,109) and y1<y0-15 and y0>140:return
    begin=start-(10 if min(x0,192-x0,y0,224-y0)<16 else 5)
    end=last+(12 if min(x1,192-x1,y1,224-y1)<16 else 6)
    stamp=np.arange(begin,end+3,6)-start
    xy=path[stamp.clip(0,dt)]+np.minimum(stamp,0)[:,None]*v[:5].mean(0)+np.maximum(stamp-dt,0)[:,None]*v[-5:].mean(0)
    return [begin+90,int(id),len(xy),*np.rint((xy.ravel()+128)*128).clip(0,65535).astype(int).tolist()]

def paths(root,n):
    if n==103:
        from shrine import rings,images
        return rings(images(root,n))
    if 94<=n<=97:
        from charms import seals,images
        return seals(images(root,n),n)
    if n in custom:return []
    pts,rows=samples(root,n)
    obs=[]
    for j,i in enumerate(np.searchsorted((pts[1:]+pts[:-1])/2,np.arange(0,pts[-1]+.00001,1/30))):
        p=rows[i]
        k=classify(n,p)
        m=k>=0
        q=p[m].copy()
        q[:,7]=k[m]
        obs.append(q)
    # Dense chains travelling faster than their spacing need a moving
    # reference frame. Restore the vertical drift before fitting a spline.
    drift=2.45 if 66<=n<=69 else 1.55 if n==99 else 0
    scale=.64 if 66<=n<=69 else .78 if n in (99,105) else 1
    moved=[p.copy() for p in obs]
    for i,q in enumerate(moved):
        q[:,1]-=drift*i
        q[:,:2]*=scale
    separate=66<=n<=73 or 78<=n<=81 or n in [104,108]
    pieces=braids.trace(222,moved,lambda _,i,p: int(p[7]) if separate else 1)
    pieces=braids.join([p for p in pieces if len(p)>=9 and len(p)>.56*(p[-1][0]-p[0][0])])
    records=[]
    for tr in pieces:
        tr=[(t,x/scale,y/scale+t*drift,k)for t,x,y,k in tr]
        ids=[obs[t][np.argmin(np.abs(obs[t][:,0]-x)+np.abs(obs[t][:,1]-y)),7] for t,x,y,_ in tr[::7]]
        row=pack(tr,np.bincount(np.array(ids,dtype=int)).argmax(),n)
        if row:records.append(row)
    if 3<=n<=6:
        from shrine import spheres,images
        records+=spheres(images(root,n),n)
    if n==101:
        from shrine import pearls,images
        records+=pearls(images(root,n))
    if n==109:
        from shrine import clusters,images
        records+=clusters(images(root,n))
    return records
def export(job):
    root,n=job
    records=paths(root,n)
    a=np.array([v for r in sorted(records)for v in r],dtype='<u2')
    a.tofile(root/f'{n}.spline')
    print(n,len(records),len(a)*2,flush=True)
if __name__=='__main__':
    root=Path(sys.argv[1])
    with ProcessPoolExecutor(7) as pool:
        list(pool.map(export,[(root,n) for n in (list(map(int,sys.argv[2:]))or range(1,111))]))
