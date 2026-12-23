"""Estimate each reflected ray in wall coordinates from its illuminated core."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import sys,json
import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
from tracks import book

def infer(job):
    root,n=job
    a,b=book[str(n)]['window']
    frames=np.load(root/f'field{n}.npy',mmap_mode='r')[a:b]
    ts=np.load(root/f'ts{n}.npy')[a:b];ts-=ts[0]
    interval=[4.5,4.53,5.56,3.67][n-69]
    records=[]
    for edge,(x,y) in enumerate([(-96,64),(288,64),(96,-64),(96,384)]):
        axis=np.arange(1,223 if edge<2 else 191,.38)
        px=axis*0+(0 if edge==0 else 191) if edge<2 else axis
        py=axis*0+(0 if edge==2 else 223) if edge>=2 else axis
        u=px-x;v=py-y
        t=np.arange(3,243,2.5)
        xx=np.rint(px[:,None]+t*u[:,None]/np.hypot(u,v)[:,None]).astype(int)
        yy=np.rint(py[:,None]+t*v[:,None]/np.hypot(u,v)[:,None]).astype(int)
        ok=(xx>1)&(xx<190)&(yy>13)&(yy<222)
        count=ok.sum(axis=1)
        index=np.where(ok,xx+192*yy,0)
        brightness=[]
        for f in frames:
            B,G,R=f.astype('int16').transpose(2,0,1)
            light=np.clip((np.minimum(np.minimum(B,G),R)-155)/70,0.,1.)
            light[0,0]=0
            brightness.append(light.ravel()[index].sum(axis=1)/np.maximum(count,25))
        val=gaussian_filter1d(np.array(brightness),1.5,axis=0)
        # Crop the search to a volley. A bright flash over the whole screen
        # has little directional contrast and should not create extra rays.
        score=val-gaussian_filter1d(val,6,axis=1)
        peaks=np.maximum(0,score)*(val>.34)
        for j,base in enumerate(np.arange([4.83,5.23,4.83,4.08][n-69],ts[-1],interval)):
            target=base+[0,0,[-.5,-.5,-.42,-.24][n-69],[1.0,1.0,.88,.54][n-69]][edge]
            take=(ts>target-.74)&(ts<target+2.44)
            if take.sum()<6:continue
            use=peaks[take].sum(0)
            ids=find_peaks(use,distance=11,prominence=max(.77,np.max(use)*.18))[0]
            for i in ids:
                series=(val[:,i]>.35)&(score[:,i]>.095)&take
                if series.sum()<7:continue
                t=ts[series];high=np.split(t,np.flatnonzero(np.diff(t)>.24)+1)
                active=max(high,key=len)
                if len(active)<7:continue
                on,off=active[0],active[-1]
                if off-on<.35 or abs(on-target)>1.06:continue
                if off>ts[-1]-.16:off=on+1.95
                records.append([j,edge,round(float(axis[i]),2),round(float(on),3),round(float(min(off,on+2.18)),3)])
    (root/f'{n}.mesh').write_text(json.dumps(records))
    print(n,len(records),flush=True)
if __name__=='__main__':
    with ProcessPoolExecutor(4)as pool:
        list(pool.map(infer,[(Path(sys.argv[1]),n)for n in range(69,73)]))
