"""Recover rows as units. Independent point tracking can swap neighbours."""
import numpy as np,cv2 as cv,json,sys
from scipy.ndimage import gaussian_filter1d
from pathlib import Path
from scipy.optimize import linear_sum_assignment
root=Path(sys.argv[1])
key='08-215'
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
ims=np.load(root/f'field{key}.npy',mmap_mode='r')[slice(*sheet[key]['cut'])]
cv.setNumThreads(1);cv.setRNGSeed(42)
def lines(m):
    b,g,r=cv.split(m)
    bright=cv.GaussianBlur(cv.min(b,g),(5,5),1.05)
    mask=(bright>139).astype('B')
    mask[:9]=0
    seg=cv.HoughLinesP(mask,1,np.pi/180,21,minLineLength=22,maxLineGap=3)
    if seg is None:return []
    p,q=(a[:,0]+1j*a[:,1] for a in np.split(seg.reshape(-1,4),2,axis=1))
    found=[]
    for i in np.argsort(-abs(q-p)):
        u=(p[i]+q[i])/2
        if abs(u-96-88j)<28:continue
        v=(p[i]-q[i])/abs(p[i]-q[i])
        if ((u-96-88j)/v).real<0:v=-v
        if any(abs((u-a)/v)<36 and abs(((u-a)/v).imag)<6.5 and (v/d).real>.983 for a,d,*_ in found):continue
        s=np.arange(-42,43)
        z=u+v*(s[None,:]+1j*np.arange(-4,5)[:,None])
        x,y=np.rint(z.real).astype(int),np.rint(z.imag).astype(int)
        hit=(x>=0)&(x<192)&(y>=9)&(y<222)&(bright[y.clip(0,223),x.clip(0,191)]>131)
        keep=hit.sum(0)>=2
        if keep.sum()<23:continue
        pts=z[hit]
        delta=(pts-u)/v
        cov=np.polyfit(delta.real,delta.imag,1)
        v=v*(1+1j*cov[0]);v/=abs(v)
        start,end=np.percentile(((pts-u)/v).real,[1.5,98.5])
        if end-start>83:continue
        center=u+v*((start+end)/2+1j*cov[1])
        if abs(center-96-88j)<29:continue
        cols=m[y[hit],x[hit]].mean(0)
        code=57 if cols[0]>cols[1]+23 else 55 if cols[2]>cols[0]+24 else 58
        found.append((center,v,(end-start)/2,code))
    return found
live=[];allrows=[]
for t,im in enumerate(ims):
    curr=lines(im)
    live=[a for a in live if t-a[-1][0]<=5]
    cost=np.full((len(live),len(curr)),500.)
    for i,row in enumerate(live):
        f,z,v,r,_=row[-1]
        h=t-f
        vel=(z-row[-2][1])/(f-row[-2][0]) if len(row)>1 else 0
        for j,(p,d,w,k)in enumerate(curr):
            if (v/d).real<.935:continue
            cost[i,j]=abs(p-z-vel*h*.73)+30*abs(v-d)+abs(w-r)*.21
    used=set()
    for i,j in zip(*linear_sum_assignment(cost)):
        if cost[i,j]<16+2*(t-live[i][-1][0]):
            live[i].append((t,*curr[j]));used.add(j)
    for j,point in enumerate(curr):
        if j in used:continue
        row=[(t,*point)]
        allrows.append(row);live.append(row)
values=[]
for row in allrows:
    a,b=row[0][0],row[-1][0]
    if len(row)<6 or len(row)<(b-a)*.37:continue
    times,z,v,r,c=zip(*row)
    knots=np.arange(a-3,b+6,3)
    def smooth(p):
        x=gaussian_filter1d(np.interp(np.arange(a-3,b+7),times,p),1.42)
        return x[knots-a+3]
    if np.ptp(np.asarray(z).real)<5 and np.ptp(np.asarray(z).imag)<5:continue
    x=smooth(np.array(z)-np.array(v)*r);y=smooth(np.array(z)+np.array(v)*r)
    p=np.array([x.real,x.imag,y.real,y.imag]).T
    values.extend((a+27,b+33,int(np.bincount(c).argmax()),len(knots)))
    values.extend(np.rint((p.flatten()+64)*128).astype(int))
print(len(ims),len(allrows),len(values))
assert len(values)<65536
np.array(values,dtype='<u2').tofile(root/f'{key}.aux')
