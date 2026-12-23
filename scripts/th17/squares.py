"""Fit a moving perimeter without separating four crossing corner tracks."""
import numpy as np
from scipy.ndimage import maximum_filter
from concurrent.futures import ProcessPoolExecutor
from tracks import samples
from pathlib import Path
import sys,json
rot=np.exp(-1j*np.arange(90)*np.pi/180)
def detect(n,p):
    x,y,b,g,r,h,d,w,c=p.T
    use=((b>r+12)&(b>g+7) if n<63 else ((r>b+16)&(g>b+13)))&(h>127)&(w>96)&(d>26)
    return p[use,:2]
def seek(z):
    a=rot[:,None]*z
    radii=np.maximum(abs(a.real),abs(a.imag))
    q=np.rint(radii).astype(int)+np.arange(90)[:,None]*210
    H=np.bincount(q.ravel(),minlength=90*210).reshape(90,210)
    H=H+np.roll(H,1,axis=1)+np.roll(H,-1,axis=1)
    H[:,:18]=H[:,142:]=0
    ii,jj=np.where((H>=7)&(H==maximum_filter(H,(7,9),mode='wrap')))
    result=[]
    for i,j in sorted(zip(ii,jj),key=lambda v:-H[v])[:26]:
        if any(abs(j-r)<7 for r,*_ in result):continue
        m=abs(radii[i]-j)<2.1
        u=a[i,m]
        u=u*(-1j)**np.round(np.angle(u)*2/np.pi)
        if len(u)<7 or np.ptp(u.imag)<j:continue
        delta=-np.polyfit(u.imag,u.real,1)[0]
        angle=(i+np.clip(delta*180/np.pi,-1.1,1.1))%90
        b=u*np.exp(-1j*delta)
        result.append((np.median(b.real),angle,len(u),b))
    return result
def fit(root,n):
    pts,rows=samples(root,n)
    live=[];groups=[]
    for t,p in zip(pts,rows):
        obs=detect(n,p)
        x,y=95.5,63.5
        if n==62 and t>11.5:x,y=(81.14,59.8)if t<21.5 else (69.6,69.23)
        if n==64 and t>9.4:x,y=110.5,62.53
        if n==63 and t>14:x,y=82,54
        positions=seek(obs[:,0]-x+1j*(obs[:,1]-y))
        matches=[]
        for i,g in enumerate(live):
            prev,r,angle,_,_=g[-1]
            if t-prev>.26:continue
            speed=53 if len(g)<4 else np.clip((r-g[-4][1])/(prev-g[-4][0]),31,72)
            for j,(x,a,count,_) in enumerate(positions):
                err=abs(r+speed*(t-prev)-x)
                diff=abs((a-angle+45)%90-45)
                if diff<5 and err<3.5+(t-prev)*8:
                    matches.append((err+.31*diff+(t-prev)*7+2/len(g),i,j))
        used=set()
        for _,i,j in sorted(matches):
            if live[i][-1][0]==t or j in used:continue
            live[i].append((t,*positions[j]))
            used.add(j)
        for j,value in enumerate(positions):
            if j not in used:live.append([(t,*value)])
        groups.extend(g for g in live if t-g[-1][0]>.26)
        live=[g for g in live if t-g[-1][0]<=.26]
    groups.extend(live)
    found=[]
    for g in groups:
        if len(g)<8:continue
        t,r,angle,w=np.array([a[:4]for a in g]).T
        if t[-1]-t[0]<.24 or np.ptp(r)<11:continue
        speed,offset=np.polyfit(t,r,1,w=w)
        if not 26<=speed<=76:continue
        phi=(np.angle(np.sum(w*np.exp(1j*np.deg2rad(4*angle))))*45/np.pi)%90
        if np.median(abs((angle-phi+45)%90-45))>1.5:continue
        values=np.concatenate([v[-1].imag/v[-1].real for v in g])
        coeff=[abs(np.exp(1j*j*np.pi*(values+1)).mean())for j in range(6,24)]
        quality=max(coeff)
        if quality<.27:continue
        count=np.argmax(coeff)+6
        found.append([round(-offset/speed,3),round(speed,2),round(phi,2),int(count),round(quality,2),len(g),t.round(3).tolist(),r.round(2).tolist()])
    (root/f'{n}.squares').write_text(json.dumps(sorted(found)))
    print(n,len(found),flush=True)
def retime(pts,points,sim):
    # Hard slows down irregularly during the dense train. Refine the
    # measured phase by fitting the distance to all four moving edges.
    import cv2 as cv
    from scipy.ndimage import gaussian_filter1d
    offsets=np.arange(-24,25)
    S=np.zeros((len(pts),len(offsets)))
    for i,p in enumerate(points):
        if len(p)<8 or pts[i]<1.46:continue
        mask=np.ones((224,192),np.uint8)
        x,y=p.round().astype(int).T
        mask[y,x]=0
        dist=cv.distanceTransform(mask,cv.DIST_L2,3)
        for j,delta in enumerate(offsets):
            k=np.clip(i+delta,0,len(sim)-1)
            if len(sim[k])<6:continue
            x,y=sim[k].astype(int).T
            S[i,j]=np.exp(-dist[y,x]**2/6).sum()/np.sqrt(len(p)*len(x))
    ix=np.searchsorted(pts,np.arange(0,pts[-1]+.5,.5)).clip(0,len(pts)-1)
    scores=gaussian_filter1d(S,6,axis=0)[ix]-.002*np.abs(offsets)
    step=offsets[None,:]-offsets[:,None]
    penalty=.002*step**2+100*(abs(step)>5)
    history=[];total=scores[0]
    for row in scores[1:]:
        prev=total[:,None]-penalty
        history.append(prev.argmax(0))
        total=prev.max(0)+row
    trace=[total.argmax()]
    for h in reversed(history):trace.append(h[trace[-1]])
    return (gaussian_filter1d(offsets[trace[::-1]]/30,.58)).round(4).tolist()

def job(v):fit(*v)
if __name__=='__main__':
    with ProcessPoolExecutor(4)as pool:
        list(pool.map(job,[(Path(sys.argv[1]),n)for n in range(61,65)]))
