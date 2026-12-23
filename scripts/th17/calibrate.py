"""Determine the emitter path and fit the timing against registered peak maps."""
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import sys,json
import numpy as np
from scipy.ndimage import gaussian_filter1d,median_filter
from scipy.spatial import cKDTree
from tracks import book,tracked,samples,select
from flights import classify
from volleys import trace
from squares import detect,retime as refine_square
# For manual wall, phase and launch fits the clock is already in source time.
from cadence import procedural,align,measure
def emitter(root,n,pts):
    z=np.load(root/f'peaks{n}.npz')
    u=np.load(root/f'ts{n}.npy')[::3]-book[str(n)]['start']
    x,y,q=z['boss'].T
    valid=(u>2)&(u<pts[-1]-.2)&(x>29)&(x<162)&(y>35)&(y<94)&(q>12)
    # Reject a transient circular highlight unless it remains nearby.
    nearby=np.zeros(len(x))
    for i in [-2,-1,1,2]:
        nearby+=np.hypot(x-np.roll(x,i),y-np.roll(y,i))<5.1
    valid&=(nearby>=2)
    knots=np.arange(0,31+max(0,pts[-1]-27),.2)
    if 33<=n<=36 or 61<=n<=88 or n in (93,94,97,98,100,101):return []
    if not np.any(valid):return []
    values=np.stack([np.interp(knots,np.r_[0,1.9,u[valid]],np.r_[start,start,v[valid]])for start,v in [(96,x),(64,y)]],1)
    values=gaussian_filter1d(median_filter(values,(3,1)),1.3,axis=0)
    return values.round(2).tolist()

def observe(n,p):
    if 61<=n<=64:return detect(n,p)
    if n in tracked:return p[select(n,p),:2]
    if 45<=n<=60 or 73<=n<=76:return trace(n,p)[:,:2]
    if 41<=n<=44 or 77<=n<=88 or n in (90,92,94,95,97,98,99,101):return p[classify(n,p)>=0,:2]
    x,y,b,g,r,h,d,w,c=p.T
    v=(w>103)&(h>139)&(d>23)&(y>23)&(y<215)
    if 61<=n<=84:v&=(h>159)&(d>26)
    elif n==100:v&=(r>b+8)&(g>b+8)
    else:v&=(h>148)
    return p[v,:2]
def match_model(root,n,points,pts,retime):
    """Compare every time stamp, including those without detections."""
    raw=np.fromfile(root/f'{n}.model','<f4')
    m=len(points);counts=raw[:m].astype(int)
    sim=np.split(raw[m:].reshape(-1,2),counts.cumsum()[:-1])
    assert len(sim)==len(points) and np.isfinite(raw).all()
    if retime and n==63:return refine_square(pts,points,sim)
    if retime:return align(root,n,book[str(n)]['window'][0],pts,sim)
    offsets=np.array([-21,0,21])
    scores=np.zeros((m,len(offsets)))
    total=sum(len(p)for p in points)
    for j,p in enumerate(points):
        if not len(p):continue
        sets=[sim[(j+s)%m]for s in offsets]
        for k,group in enumerate(sets):
            if len(group):
                scores[j,k]=np.sum(cKDTree(group).query(p,distance_upper_bound=3.0)[0]<3)
    same=scores[:,1].sum()/max(total,1);other=max(scores[:,0].sum(),scores[:,2].sum())/max(total,1)
    np.savetxt(root/f'{n}.comparison.csv',np.c_[counts,[len(p)for p in points],scores],fmt='%d',delimiter=',',header='sim_samples,observations,earlier,aligned,later')
    return dict(frames=m,points=total,coverage=round(same,4),shift=round(other,4))

def process(job):
    root,n,task=job
    pts,rows=samples(root,n)
    entry=book[str(n)]
    if task=='prepare':
        config=dict(knots=emitter(root,n,pts),full=entry['full'],seconds=entry['seconds'],delays=[])
        if 69<=n<=72:config['mesh']=json.loads((root/f'{n}.mesh').read_text())
        if n==100:config['rings']=json.loads((root/'rings.json').read_text())
        ms=np.rint(pts*1000).astype(int)
        assert np.max(np.abs(pts*1000-ms))<=.501
        (root/f'{n}.json').write_text(json.dumps(dict(config=config,ms=ms.tolist())))
        return
    if task=='align' and n not in procedural:return
    points=[observe(n,p) for p in rows]
    if task=='score' and (33<=n<=36 or 69<=n<=72 or n==93):
        # High-pass peaks on a continuous laser mostly pick out crossings.
        # Sample each bright core across its length instead.
        a,b=entry['window']
        frames=np.load(root/f'field{n}.npy',mmap_mode='r')
        points=[]
        for frame in frames[a:b]:
            mask=measure(n,frame)
            mask[:15]=mask[218:]=0
            y,x=np.where(mask>.6)
            points.append(np.c_[x,y][::3])
    if 5<=n<=16 or 65<=n<=68:
        disk=np.load(root/f'{n}.disks.npz')
        rings=np.split(disk['xy'],disk['sizes'].cumsum()[:-1])
        points=[np.vstack([p,r])for p,r in zip(points,rings)] if 13<=n<=16 else rings
    if task=='align':
        delays=match_model(root,n,points,pts,True)
        f=root/f'{n}.json'
        v=json.loads(f.read_text())
        v['config'].update(delays=delays)
        f.write_text(json.dumps(v))
        print(n,min(delays),max(delays),flush=True)
    else:
        result=match_model(root,n,points,pts,False)
        (root/f'score{n}.json').write_text(json.dumps(result))
        print(n,*result.values(),flush=True)
if __name__=='__main__':
    root=Path(sys.argv[1])
    with ProcessPoolExecutor(6)as pool:
        list(pool.map(process,[(root,n,sys.argv[2])for n in (list(map(int,sys.argv[3:])) or range(1,102))]))
