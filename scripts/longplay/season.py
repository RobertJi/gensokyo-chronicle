"""Track the green/cyan pennants with a paired colour response. No sprite data."""
import numpy as np, cv2 as cv, json, sys
from pathlib import Path
from scipy.ndimage import gaussian_filter1d, median_filter
cv.setNumThreads(1)
root=Path(sys.argv[1])
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
def locate(m):
    b,g,r=cv.split(m[:164].astype('f'))
    blue=cv.GaussianBlur(np.maximum(np.minimum(b,g)-r,0),(9,9),2)
    green=cv.GaussianBlur(np.maximum(g-np.maximum(b,r),0),(9,9),2)
    score=green[:,:-16]+blue[:,16:]*.73
    score[:11]=0
    _,v,_,(x,y)=cv.minMaxLoc(score)
    return x+9,y+13,v
for n in range(99,103):
    key=f'16-{n}'
    ims=np.load(root/f'field{key}.npy',mmap_mode='r')[slice(*sheet[key]['cut'])]
    times=np.fromfile(root/f'{key}.pts',dtype='i4')/1000
    x,y,v=np.array([locate(m)for m in ims]).T
    good=(v>53)&(y>24)&(y<134)&(x>=20)&(x<=178)
    p=np.stack([np.interp(times,times[good],u[good])for u in (x,y)],1)
    coarse=median_filter(p,(17,1))
    good&=np.linalg.norm(p-coarse,axis=1)<9
    p=np.stack([np.interp(times,times[good],u[good])for u in (x,y)],1)
    sm=gaussian_filter1d(median_filter(p,(11,1)),2.3,axis=0)
    values=np.stack([np.interp(np.arange(0,times[-1]+.2,.1),times,u)for u in sm.T],1)
    print(key,int(100*good.mean()),'max',round(np.linalg.norm(np.diff(values,axis=0),axis=1).max(),1),'xy',np.rint(values[::80]).astype(int).tolist(),flush=True)
    np.rint(values*128).clip(0,65535).astype('<u2').tofile(root/f'{key}.season')
