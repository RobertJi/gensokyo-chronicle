"""Join reference measurements to renderer output at every original PTS.
Counts are diagnostics. Large cores, HUD text, player fire and overlapping
waves mean detector peaks and visible projectiles are not interchangeable.
"""
from pathlib import Path
import hashlib,csv,json,sys
import numpy as np
from scipy.ndimage import gaussian_filter1d
root=Path(sys.argv[1])
index=json.loads(Path('src/lib/longplay/index.json').read_text(encoding='utf8'))
sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
assert set(sheet)==set(index)
rows=[]
def norm(v):
    low,high=np.percentile(v,[5,95])
    return np.clip((v-low)/max(1,high-low),0,1)
for k,item in sheet.items():
    ref=np.load(root/f'{k}.signal.npy')
    pts=np.fromfile(root/f'{k}.pts','<i4')
    original=np.load(root/f'ts{k}.npy')[slice(*item['cut'])]
    actual=np.fromfile(root/f'{k}.model','<f4').reshape(-1,5)
    assert len(pts)==len(original)==len(ref)==len(actual)
    assert np.all(np.isfinite(actual))
    blob=Path(f'public/danmaku/longplay/{k}.bin').read_bytes()
    assert hashlib.sha256(blob).hexdigest()[:12]==index[k][0]
    data=np.frombuffer(blob,'<u2')
    hz,count,n,aux=map(int,data[:4])
    times=data[4+2*count:4+2*count+n].cumsum()
    assert n==len(pts) and np.array_equal(times,pts)
    drift=abs((original-original[0])*1000-times)
    assert max(drift)<=.5001
    clock=pts/1000
    assert clock[-1]<item['clear']<=(count-1)/hz+.0001
    path=data[4:4+2*count].reshape((-1,2))*.25
    jump=np.linalg.norm(np.diff(path,axis=0),axis=1)
    assert jump.max()<6
    key,rate,hits,gap,at,frames=(root/f'{k}.result').read_text().strip().split()
    assert key==k and int(rate)==hz and int(frames)==len(clock) and not int(hits)
    # Compare in source time, never by an assumed constant frame rate.
    src=ref[:,1].astype(float)
    vis=actual[:,1]+actual[:,4]
    valid=np.flatnonzero(actual[:,0]+actual[:,4]>1)
    assert len(valid)>0 and clock[-1]-clock[valid[-1]]<1
    smooth=max(1,round(.22/np.median(np.diff(clock))))
    diff=abs(norm(gaussian_filter1d(src,smooth))-norm(gaussian_filter1d(vis,smooth)))
    checks=np.c_[clock,src,vis,actual[:,2:4],actual[:,4],diff,ref[:,4]]
    np.savetxt(root/f'{k}.comparison.csv',checks,fmt='%.4f',delimiter=',',
               header='seconds,detector_peaks_lower,simulated_lower_with_beams,centroid_x,centroid_y,beams,relative_density_delta,reference_difference')
    rows.append([k,index[k][-1],item['video'],item['part'],item['start'],len(pts),round(item['clear'],3),
                 round(max(drift),3),round(clock[valid[0]],3),round(max(np.diff(clock[valid])),3),
                 round(float(np.mean(diff)),3),int(hits)])
with open('docs/longplay.csv','w',newline='',encoding='utf-8')as stream:
    w=csv.writer(stream,lineterminator='\n')
    w.writerow(['id','name','video','part','start_s','frames','clear_s','max_pts_rounding_ms',
                'first_active_s','max_active_gap_s','relative_density_delta','route_hits_120hz'])
    w.writerows(rows)
print('Total',len(rows),sum(r[5] for r in rows),'frames,',round(sum(r[6] for r in rows),2),'seconds')
print('Largest relative density differences',[(r[0],r[-2])for r in sorted(rows,key=lambda r:-r[-2])[:12]])
