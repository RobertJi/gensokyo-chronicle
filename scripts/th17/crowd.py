"""Estimate the radius and phase of the rings from their angular harmonics.
A single contact or occlusion must not break a circle into separate flights.
"""
import sys,json
import numpy as np
from pathlib import Path
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks
from tracks import samples
waves=[(14.54,10),(25.28,15),(36.05,20),(46.84,25),(57.46,30),(68.37,30),(78.31,30),(86.54,30),(98.46,45)]
def fit(root):
    pts,seq=samples(root,100)
    groups=[];knots=[]
    shift=np.load(root/'ts100.npy')[0]-json.loads(Path(__file__).with_name('windows.json').read_text())['100']['start']
    for t,frame in zip(pts,seq):
        x,y,b,g,r,h,d,w,c=frame.T
        delta=x-95.5+1j*(y-111.5)
        radius=np.abs(delta)
        theta=np.angle(delta)
        use=(d>21)&(w>82)&(g>b+9)&(r>b+9)&(c<180)
        score=np.convolve(np.bincount(np.rint(radius[use]).astype(int),minlength=150),[1,1,1],mode='same')
        rows=[]
        for radius0 in find_peaks(score,distance=5,height=4)[0]:
            if radius0<8:continue
            mask=use&(np.abs(radius-radius0)<1.9)
            choices=[]
            for j,(end,count)in enumerate(waves):
                if not -10.1<t-end-shift<6.6:continue
                coef=np.mean(np.exp(1j*theta[mask]*count))
                weight=abs(coef)-.05*abs(np.log(max(.08,mask.sum()/count)))
                choices.append((weight,j,np.angle(coef)))
            if not choices:continue
            q,j,phase=max(choices)
            if q<.53 or mask.sum()<.22*waves[j][1]:continue
            rows.append((np.median(radius[mask]),phase,j))
        used=set()
        for radius1,phase,j in rows:
            best=2.85;target=None
            for k in range(len(groups)-1,max(-1,len(groups)-38),-1):
                g0=groups[k]
                dt=t-g0[-1][0]
                if k in used or g0[-1][3]!=j or dt>.52:continue
                err=abs(radius1-g0[-1][1]-dt*10)+min(.8,dt*4)
                if err<best:target=k;best=err
            if target is None:groups.append([]);target=len(groups)-1
            groups[target].append((t,radius1,phase,j))
            used.add(target)
    for row in groups:
        if len(row)<8:continue
        t,r,a,w=np.array(row).T
        count=waves[int(w[0])][1]
        u=np.arange(round(t[0]*10),round(t[-1]*10)+1)/10
        if len(u)<4 or np.ptp(r)<1.1:continue
        dist=gaussian_filter1d(np.interp(u,t,r),.68)
        # Angular motion near the centre may cross one sector per sample.
        phase=gaussian_filter1d(np.interp(u,t,np.unwrap(a)),.72)/count
        knots.append([int(round(10*u[0])),count,*np.rint(np.c_[dist*64,phase*1024]).astype(int).ravel().tolist()])
    return knots
if __name__=='__main__':
    root=Path(sys.argv[1])
    rings=fit(root)
    print(len(rings),sum((len(r)-2)//2 for r in rings))
    (root/'rings.json').write_text(json.dumps(rings))
