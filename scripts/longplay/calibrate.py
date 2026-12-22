"""Offline fitting on registered 192 x 224 BGR fields, one .npy and a PTS vector per take.
No image data is part of the player. Tracks are continuous cubic splines, not frames.
"""
import sys, json
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import cv2 as cv
import numpy as np
from scipy.ndimage import gaussian_filter1d, median_filter
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
import braids
cv.setNumThreads(1)
disk=cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5))
def peaks(g,n,m,seconds):
    b,h,r=cv.split(m)
    w=cv.min(b,cv.min(h,r));v=cv.max(b,cv.max(h,r))
    low,high=90,19
    gray=cv.addWeighted(w,.72,v,.28,0)
    if (g,n)==(7,141):
        gray=cv.addWeighted(w,.78,b,.22,0)
        low,high=122,16
    if (g,n)==(8,203):
        low=116
        gray=cv.max(gray,cv.addWeighted(h,.55,b,.45,0))
    if g==8 and n==216:
        gray=cv.max(w,cv.convertScaleAbs(cv.subtract(cv.blur(w,(9,9)),w),alpha=2))
        low=160
    size=3 if (g,n) in [(7,141),(8,215)] or g==8 and 144<=n<=147 else 5
    score=cv.GaussianBlur(gray.astype('f'),(3,3),.56)
    diff=score-cv.blur(score,(7,7))
    ok=(score>low)&(diff>high)&(score==cv.dilate(score,disk if size==5 else np.ones((3,3),'B')))
    ok[:10]=0;ok[219:]=0;ok[:,[0,-1]]=0
    y,x=np.nonzero(ok)
    def sub(a,c):return np.clip(.5*(a-c)/(a+c-2*score[y,x]-1e-5),-.5,.5)
    u=x+.5+sub(score[y,x-1],score[y,x+1])
    z=y+.5+sub(score[y-1,x],score[y+1,x])
    col=cv.blur(m,(5,5))[y,x].astype('f')
    B,G,R=col.T
    H=cv.cvtColor(col.reshape(1,-1,3).astype('B'),cv.COLOR_BGR2HSV)[0,:,0] if len(y) else np.zeros(0)
    kind=np.select([H<8,H<20,H<39,H<81,H<101,H<126,H<148,H<170],[5,4,3,2,1,0,7,6],5)
    kind=np.where(col.max(1)-col.min(1)<11,8,kind)
    D=diff[y,x]; M=score[y,x];sat=np.ptp(col,axis=1)
    keep=np.ones(len(y),bool)
    if g==6:
        keep=(M>160)&(D>32)&(sat>12)&(np.maximum(B,G)>105)
        kind=np.where((G>R+6)&(G>B-11),2,np.where(B>R+8,0,np.where(G>B+24,np.where(R>G+33,5,3),5)))
        if 41<seconds<47 or 64.7<seconds<69:kind=np.where(G>R,2,kind)
        if seconds<29:keep&=(B>R+10)
    if g==7 and n in [127,139]:
        keep=(M>152)&(B>R+12)&(B>G+6)&(D>30)
        kind=np.where((B-G>17)&(R>G+10)&(seconds>48),17,0)
    if g==7 and n==141:
        keep=(B>155)&(sat>24)&((B-R>26)|((B-G>30)&(R-G>10)))&(D>12)
        keep&=(np.hypot(x-96,y-112)>38)|(sat>46)
        kind=np.where(R>G+10,46,40)
    if g==8 and 144<=n<=147:
        keep=(D>32)&(M>142)
        kind=10+np.where(B-R>25,0,np.where(R-B>24,5,np.where(G>R+11,2,8)))
    if g==8 and n==203:
        keep=(M>143)&(D>22)&((R>G+26)&(B>G+9)|(B>R+32)&(G>110))
        kind=np.where(B>R+32,40,6)
        mask=cv.morphologyEx((w>209).astype('B'),cv.MORPH_OPEN,cv.getStructuringElement(cv.MORPH_ELLIPSE,(9,9)))
        _,_,stats,cc=cv.connectedComponentsWithStats(mask)
        balls=[[x,y,250,250,250,255,138 if area<340 else 135,254,49]for (x,y),(_,_,width,height,area) in zip(cc[1:],stats[1:])
               if 102<area<940 and abs(width-height)<7 and 6<y<217]
    if g==8 and n==204:
        keep=(M>144)&(D>34)&(sat>22)
        kind=np.where(B>R+20,0,np.where(G>B+17,13,5))
    if g==8 and n==215:
        keep=(M>122)&(D>16)&(G>94)
        kind=50+np.where(B>G+13,7,np.where(R>B+18,5,8))
    if g==8 and n==216:
        keep=(D>25)&(M>160)&(sat>9)
        kind=70+np.where(B>R,0,4)
    if g==8 and n<100:
        # A talisman has a dark printed centre and a pale frame.
        # The white fans can stay still for several seconds.
        keep=(M>119)&(D>17)&(R>122)&(R>B+27)&(G>85)
        kind=np.full_like(x,55)
        lit=cv.blur(w,(5,5)).astype('f')
        dark=lit-cv.GaussianBlur(w,(3,3),.75)
        peak=(dark==cv.dilate(dark,disk))&(lit>118)&(dark>18)
        peak[:11]=0;peak[219:]=0
        yy,xx=np.nonzero(peak)
        c=cv.blur(m,(5,5))[yy,xx].astype('f')
        mask=(c[:,2]-c[:,0]<27)&(np.ptp(c,axis=1)<34)
        xx,yy=xx[mask],yy[mask]
        white=np.column_stack([xx+.5,yy+.5,c[mask],lit[yy,xx],np.full(len(xx),58),w[yy,xx],dark[yy,xx]])
    if g==8 and 168<=n<=171:
        keep=(M>143)&(D>42)&(sat>13)
    if g==12 and 55<=n<=57:
        keep=(M>119)&(B>G+8)&(np.abs(R-G)<48)&(D>26)
        kind=np.full_like(x,17)
    rows=np.column_stack([u,z,B,G,R,M,kind,w[y,x],D])[keep].astype('f')
    if g==8 and n<100:rows=np.vstack([rows,white.astype('f')])
    if g==8 and n==203 and balls:rows=np.vstack([rows,np.asarray(balls,dtype='f')])
    return rows

def trace(g,n,rows):
    def mode(i,t,p):return int(p[6])
    tracks=braids.trace(222,rows,mode)
    if (g,n)!=(7,141):
        tracks=[a for a in tracks if len(a)>=10 and len(a)>=.62*(a[-1][0]-a[0][0])]
    pieces=braids.join(tracks)
    output=[]
    for a in pieces:
        f,x,y,kind=a[0];end=a[-1][0];dt=end-f
        if len(a)<(9 if n==141 else 11) or len(a)<.49*dt:continue
        path=braids.smooth(a,weight=24 if n in (141,203) else 75)
        fan=g==8 and n<100 and kind==58
        if fan and np.ptp(path,axis=0).max()<5:
            path[:]=np.median(path,axis=0)
        elif np.ptp(path,axis=0).max()<(1.45 if n==141 else 6):
            if n!=141 or len(a)<32:continue
            path[:]=np.median(path,axis=0)
        speed=np.diff(path,axis=0)
        if not fan and np.mean(np.linalg.norm(speed,axis=1))<(.19 if n!=141 else 0):continue
        # Short extrapolation covers the heads behind the HUD. Fit over
        # several points so a one-frame occlusion cannot flip the heading.
        def horizon(p):return 9 if min(*p,192-p[0],224-p[1])<16 else 4
        start=f-horizon(path[0]);stop=end+horizon(path[-1])
        clock=np.arange(start,stop+3,6)-f
        p=path[clock.clip(0,dt)]+np.minimum(clock,0)[:,None]*speed[:5].mean(0)+np.maximum(clock-dt,0)[:,None]*speed[-5:].mean(0)
        output.append([start+90,kind,len(p),*np.rint((128+p.ravel())*128).clip(0,65535).astype(int).tolist()])
    return np.array([v for k in sorted(output) for v in k],dtype='<u2')

def measure(job):
    root,tag,entry=job
    g,n=map(int,tag.split('-'))
    images=np.load(root/f'field{tag}.npy',mmap_mode='r')[slice(*entry['cut'])]
    pts=np.load(root/f'ts{tag}.npy')[slice(*entry['cut'])]
    ms=np.rint(1000*(pts-pts[0])).astype('i4')
    assert len(images)==len(ms) and (np.diff(ms)>0).all()
    ms.tofile(root/f'{tag}.pts')
    measured=[]
    track=entry.get("track",False)
    signals=[];prev=None
    for t,p in zip(ms,images):
        c=peaks(g,n,p,t/1000)
        # Record each decoded frame, even during fades or bombardment.
        w=cv.cvtColor(p,cv.COLOR_BGR2GRAY)
        signals.append((len(c),int(np.count_nonzero(c[:,1]>56)),w.mean(),(w>198).sum(),cv.absdiff(w,prev).mean() if prev is not None else 0))
        if track:measured.append(c)
        prev=w
    np.save(root/f'{tag}.signal',np.array(signals))
    if track:
        fit=trace(g,n,[measured[j] for j in np.searchsorted((ms[1:]+ms[:-1])/2,np.arange(0,ms[-1]+1,1000/30))])
        fit.tofile(root/f'{tag}.fit')
    print(tag,len(pts),int(ms[-1]),len(fit)if track else '-',flush=True)

if __name__=='__main__':
    root=Path(sys.argv[1])
    sheet=json.loads((Path(__file__).parent/'spans.json').read_text(encoding='utf-8-sig'))
    jobs=[(root,k,v)for k,v in sheet.items() if len(sys.argv)<3 or k in sys.argv[2:]]
    with ProcessPoolExecutor(9)as pool:list(pool.map(measure,jobs))
