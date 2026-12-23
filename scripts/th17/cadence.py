"""Fit an elastic clock to local changes in playfield occupancy.

Use it only for procedural layers. Measured spline paths are already on
the recording's clock and the measured release times must not drift.
"""
import cv2 as cv
import numpy as np
from scipy.ndimage import gaussian_filter1d
cv.setNumThreads(1)
procedural={63,*range(33,37),*range(45,61),*range(73,77),*range(81,85),90,92,93,95,97,98}

def measure(n,f):
    b,g,r=f.astype('float32').transpose(2,0,1)
    white=np.minimum(np.minimum(b,g),r)
    h=cv.GaussianBlur(white,(3,3),.57)
    contrast=h-cv.blur(h,(9,9))
    points=np.clip((h-92)/86,0,1)*np.clip(contrast/56,0,1)
    if n<=36:
        return np.clip((g-r-6)/36,0,1)*np.clip((g-118)/60,0,1)
    if 69<=n<=72 or n==93:
        return np.clip((white-153)/70,0,1)
    if 53<=n<=56 or 73<=n<=76:
        gold=np.minimum(g,r)-b
        return np.clip((gold-13)/76,0,1)*np.clip((g-110)/80,0,1)+points*.22
    if 61<=n<=64 or 81<=n<=84:
        hue=b-r if n in (61,62,81,82) else np.maximum(g-b,r-g)
        return points*np.clip(hue/50,.15,1)
    return points

def align(root,n,start,pts,sim):
    frames=np.load(root/f'field{n}.npy',mmap_mode='r')
    raw=[];model=[]
    for i,xy in enumerate(sim):
        mask=measure(n,frames[i+start])
        target=np.zeros((224,192),'f')
        if len(xy):
            x,y=xy.astype(int).T
            target[y,x]=1
        # Coarse energy in independent cells is much less sensitive to
        # compression, moving highlights and the shape of a sprite.
        raw.append(cv.resize(mask,(16,16),interpolation=cv.INTER_AREA))
        model.append(cv.resize(target,(16,16),interpolation=cv.INTER_AREA))
    weight=np.ones((16,16))
    weight[0]=weight[-1]=.05
    weight[:,6:10]=.27
    weight[2:8,4:12]=.49
    weight[2:8,6:10]=.09
    def features(tiles):
        x=np.sqrt(np.stack(tiles)).reshape(len(tiles),-1)
        x-=np.median(x,axis=0)
        x*=weight.ravel()
        norm=np.linalg.norm(x,axis=1,keepdims=True)
        return x/np.maximum(norm,np.percentile(norm,65)*.72+1e-6)
    a,b=features(raw),features(model)
    bound=8 if 81<=n<=84 else 33
    shifts=np.arange(-bound,bound+1)
    ix=np.arange(len(pts))
    similarity=np.array([np.einsum('ij,ij->i',a,b[np.clip(ix+s,0,len(pts)-1)]) for s in shifts]).T
    similarity[pts<1.83,:]=0
    # Use recording times even for a variable frame rate.
    times=np.arange(0,pts[-1]+.5,.5)
    anchor=np.searchsorted(pts,times).clip(0,len(pts)-1)
    scores=gaussian_filter1d(similarity,11,axis=0)[anchor]-.0038*abs(shifts)
    optimal=scores[0];history=[]
    step=shifts[:,None]-shifts[None,:]
    penalty=.0029*step**2+np.where(abs(step)>4,100.,0)
    for row in scores[1:]:
        candidates=optimal[:,None]-penalty
        history.append(np.argmax(candidates,axis=0))
        optimal=np.max(candidates,axis=0)+row
    path=[np.argmax(optimal)]
    for choices in reversed(history):path.append(choices[path[-1]])
    delay=shifts[path[::-1]]*np.median(np.diff(pts))
    smooth=gaussian_filter1d(delay.astype(float),.95)
    assert np.max(np.abs(np.diff(smooth)))<.21
    return smooth.round(4).tolist()
