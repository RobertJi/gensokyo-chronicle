"""Measure bright cores in TH08 references. Supply local recordings 1.mp4 … 81.mp4.
Parts 1–50 = BV1QGbz6BEVz, parts 51–81 = BV1Bp4y1X7o2, same part numbers.
Only numerical measurements go to the fitting stage. Never export video pixels.
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import argparse
import json
import os
import av
import cv2 as cv
import numpy as np
import storm
import four

base = Path(__file__).resolve().parent
timing = json.loads((base/'windows.json').read_text())
cv.setNumThreads(1)
positions = {1:[(0,0)], 2:[(176,8),(176,248)], 3:[(176,8),(16,248),(336,248)],
             4:[(16,8),(336,8),(16,248),(336,248)]}
# Sample on the same 192×224 grid in the 4-up layout and single playfield.
def fields(frame, n):
    if n==1:
        yield cv.resize(frame[16:464,43:465], (192,224), interpolation=cv.INTER_AREA)
    else:
        for x,y in positions[n]:
            yield frame[y:y+224,x:x+192]

kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5))
disk = np.ones((3,3),np.uint8)
# In Astronomical Entombment, a broad white wisp, the moving hollow
# grains and the fixed hexagonal grid all have bright rims. Measure the
# first by its inscribed disc and the second by an oriented annular filter.
def hollow_filter(angle):
    y,x=np.mgrid[-5:6,-5:6]
    c,s=np.cos(angle),np.sin(angle)
    r=np.hypot((c*x+s*y)/3.25,(c*y-s*x)/1.71)
    rim=np.exp(-((r-1)/.29)**2)
    center=np.exp(-(r/.65)**2)
    outside=np.exp(-((r-1.55)/.27)**2)
    return (rim/rim.sum()-.69*center/center.sum()-.31*outside/outside.sum()).astype('float32')

hollow=[hollow_filter(j*np.pi/8) for j in range(8)]
def entombment(m,prev,t):
    b,g,r=cv.split(m)
    ans=[]
    if t<4.83:
        white=cv.min(cv.min(b,g),r)
        dist=cv.distanceTransform((white>195).astype('uint8'),cv.DIST_L2,5)
        dist=cv.GaussianBlur(dist,(3,3),.82)
        y,x=np.nonzero((dist>2.15)&(dist==cv.dilate(dist,np.ones((7,7),np.uint8))))
        for u,v in zip(x,y):
            if v<47 or v>213 or abs(u-96)<6 and v>190:continue
            if v>98 and abs(u-96)>57 and prev is not None and prev[v,u].min()>187 and t<3.7:continue
            ans.append([u+.5,v+.5,235,235,235,255,231,68,117])
    if t>5.1:
        light=cv.max(b,r)
        score=np.maximum.reduce([cv.filter2D(light,cv.CV_32F,k) for k in hollow])
        mask=(score>24)&(score==cv.dilate(score,disk))
        # Exclude stationary highlights in the backdrop, player shots and HUD.
        if prev is not None:
            diff=cv.absdiff(light,cv.max(prev[:,:,0],prev[:,:,2]))
            mask &= cv.blur(diff,(5,5))>14
        mask[:17]=False
        mask[216:]=False
        mask[:,:3]=False
        mask[:,-3:]=False
        mask[208:,:50]=False
        mask[208:,139:]=False
        y,x=np.nonzero(mask)
        rgb=cv.blur(m,(7,7))
        for u,v in zip(x,y):
            if abs(u-96)<6 and v<82:continue
            a,h,c=rgb[v,u]
            if max(a,c)<55 or abs(int(a)-int(c))<6:continue
            ans.append([u+.5,v+.5,a,h,c,201,101,59,score[v,u]*2])
    return np.asarray(ans,dtype='<f4').reshape(-1,9)

def peaks(m, part):
    gray = cv.cvtColor(m,cv.COLOR_BGR2GRAY)
    # White core vs local background. Use a small kernel to separate adjacent rice.
    b,g,r = cv.split(m)
    low = cv.min(cv.min(r,b),g)
    light = cv.addWeighted(gray,.66,low,.34,0)
    a = cv.GaussianBlur(light,(3,3),.62)
    bg = cv.blur(light,(9,9))
    response = cv.subtract(a,cv.blur(light,(7,7)))
    red = part in (12,16,18,21,37,43,51,53,55,56,57,61,73,76,77,78,79)
    lim = 119 if red else 135
    if part in (5,11,28,29,30,34,35,36,38,45,48,50,63,64,81):lim=108
    if part in (53,78):lim=80
    if part in (5,7,8,9,12,16,19,21,66,73,74,77,81):lim=110
    if part in (25,27,75):
        # The flash can reverse local contrast. A star on white is detected
        # by its dark coloured boundary rather than the white inside.
        rim=cv.subtract(cv.blur(low,(9,9)),low)
        dark=cv.GaussianBlur(rim,(5,5),1.05)
        rev=cv.convertScaleAbs(dark,alpha=3.35)
        a=cv.max(a*(bg<203).astype(np.uint8),rev)
        response=cv.max(response,cv.subtract(rev,cv.blur(rev,(7,7))))
    if part==57:
        # Axis-aligned hollow square seals, spaced 6 to 8 samples apart.
        # A centre/surround contrast check retains the stationary edges.
        center=cv.GaussianBlur(light,(3,3),.71)
        near=cv.blur(light,(7,7))
        contrast=cv.subtract(near,center)
        a=cv.convertScaleAbs(contrast,alpha=2.95)
        response=cv.subtract(a,cv.blur(a,(5,5)))
        lim=84
    if part==70:
        # Coloured edges around a dark opening (hollow grains / squares).
        inside=cv.blur(gray,(7,7))
        dark=cv.subtract(inside,gray)
        a=cv.addWeighted(a,.40,dark,2.65,0)
        response=cv.subtract(a,cv.blur(a,(7,7)))
        lim=122
    mask=(a>=lim)&(response>=(19 if part in (1,21,46,47,49) else 28))&(a==cv.dilate(a,disk))
    if part in (6,7,8,9,66):
        # Large cyan orbs have a saturated flat top, so a local-contrast
        # maximum alone discards the centre. Keep one peak per bright disc.
        radius=cv.distanceTransform((light>205).astype('uint8'),cv.DIST_L2,5)
        peak=cv.GaussianBlur(radius,(5,5),1)
        mask[peak>1.8]=False
        bright=(peak>=2.48)&(peak<8)&(peak==cv.dilate(peak,np.ones((7,7),np.uint8)))
        mask|=bright
        response[bright]=110
    mask[:10]=False
    mask[:,[0,-1]]=False
    mask[218:]=False
    mask[:16,125:]=False
    # Score bar, player text, and widescreen annotations are outside this ROI.
    mask[210:,:48]=False
    mask[210:,135:]=False
    y,x=np.nonzero(mask)
    x=x.clip(1,190)
    # Parabolic subpixel estimates from each pair of neighbours.
    v=a[y,x].astype(np.float32)
    def offset(l,r):
        l=v-l; r=v-r
        return .5*(l-r)/np.maximum(1,l+r)
    xx=x+.5+offset(a[y,x-1],a[y,x+1])
    yy=y+.5+offset(a[y-1,x],a[y+1,x])
    rgb=cv.blur(m,(7,7))[y,x]
    core=cv.blur(light,(5,5))[y,x].astype(np.float32)
    return np.column_stack([xx,yy,rgb,v,core,bg[y,x],response[y,x]]).astype('<f4')

# Hough segments and annular matched filters measure different features than
# small local maxima. Save endpoints and centres only, never raster templates.
def ring_template(radius):
    y,x=np.mgrid[-radius:radius+1,-radius:radius+1]
    r=np.hypot(x,y)
    return np.float32((r>.65*radius)&(r<.98*radius)) - .45*np.float32(r<.5*radius)
rings={r:ring_template(r) for r in (10,14)}
def large(gray,r):
    score=cv.matchTemplate(gray.astype('float32'),rings[r],cv.TM_CCOEFF_NORMED)
    y,x=np.nonzero((score==cv.dilate(score,np.ones((11,11),np.uint8))) & (score>.47))
    return list(zip((x+r).tolist(),(y+r).tolist()))

def lines(gray,i):
    # Require a sustained bright ridge. A dense row of white centres has gaps.
    a=gray.copy()
    a[:14]=0
    a[215:]=0
    m=np.uint8((a>186)&(cv.subtract(a,cv.erode(a,kernel,iterations=2))>68))*255
    ls=cv.HoughLinesP(m,1,np.pi/360,30,minLineLength=39,maxLineGap=3)
    if ls is None or ls.size==0:return []
    ends=ls.reshape(-1,4).astype(float)
    x,y,u,v=ends.T
    d=np.hypot(x-u,y-v)
    order=np.argsort(-d)[:120]
    t=np.linspace(.03,.97,42)
    px=x[:,None]+t*(u-x)[:,None]
    py=y[:,None]+t*(v-y)[:,None]
    def values(k):
        ax=px+k*((v-y)/d)[:,None];ay=py-k*((u-x)/d)[:,None]
        return cv.remap(a,ax.astype('f'),ay.astype('f'),cv.INTER_LINEAR)
    core=np.maximum.reduce([values(k) for k in (-.7,0,.7)])
    contrast=core.astype(float)-.5*(values(-4).astype(float)+values(4))
    result=[]
    for j in order:
        if (core[j]>174).mean()<.83 or np.median(contrast[j])<62:continue
        angle=np.arctan2(v[j]-y[j],u[j]-x[j])
        sn,cs=np.sin(angle),np.cos(angle)
        if any(abs((x[j]-r)*sn-(y[j]-s)*cs)<3.4 and abs((u[j]-r)*sn-(v[j]-s)*cs)<4.7 for r,s,theta,_ in result if abs(np.sin(theta-angle))<.04):continue
        result.append((round(x[j]),round(y[j]),round(angle,4),round(d[j])))
        if len(result)>=64:break
    return result

def extras(m,i):
    gray=cv.cvtColor(m,cv.COLOR_BGR2GRAY)
    if i==14:gray=cv.addWeighted(gray,.58,m[:,:,2],.62,0)
    beams=lines(gray,i) if i in (14,15,24,26,34,36,39,41,42,43,44,58,63,67,69,72,80) else []
    orbs=large(gray,10 if i==61 else 14) if i in (10,34,35,38,49,52,61,73,79,80) else []
    # The visible aperture in night-blindness follows the player. Interpolate
    # the centre from visible pixels rather than mistaking the mask for a clear.
    centre=[]
    if i in (7,8,9,66):
        y,x=np.nonzero(gray[18:212]>36)
        if len(x)>25:centre=[int(np.median(x)),min(208,int(np.median(y))+18),min(145,round((len(x)/np.pi)**.5))]
    return beams,orbs,centre

# Measure the cyan seeds and green notes independently of local maxima.
# A saturated core has a broad flat top and may have no peak at its centre.
def exposed(m,i):
    b,g,r=cv.split(m)
    if i==9:
        cyan=(g>173)&(b>135)&(cv.subtract(g,r)>6)
    else:
        cyan=(g>172)&(b>170)&(cv.subtract(cv.min(g,b),r)>12)
    _,_,stats,c=cv.connectedComponentsWithStats(cyan.astype('uint8'))
    size=stats[:,4]
    low,high=(7,175) if i==9 else (5,120)
    ok=(size>=low)&(size<high)&(c[:,1]>16)&(c[:,1]<211)
    return np.round(c[ok]+.5,2).tolist()

def measure(i):
    start,duration,first,last=timing[i-1]
    n=last-first+1
    times=[]
    history=[[] for _ in range(n)]
    records=[[] for _ in range(n)]
    geometry=[[] for _ in range(n)]
    coverage=[[] for _ in range(n)]
    controls,previous=[],None
    seals=[[] for _ in range(n)]
    with av.open(str(i)+'.mp4') as container:
        s=container.streams.video[0]
        s.thread_count=2
        for frame in container.decode(s):
            if frame.time<start-.0001:continue
            if frame.time>=start+duration-.0001:break
            times.append(round(frame.time*1000000))
            image=frame.to_ndarray(format='bgr24')
            if i==81:
                from barrier import locate
                records[0].append(locate(image,frame.time))
                geometry[0].append(([],[],[]))
                continue
            if i==65:
                previous,points=storm.observe(image,previous,len(controls),controls[-1][0] if controls else 0)
                controls.append(points)
            for j,m in enumerate(fields(image,n)):
                if i in (25,27,75):
                    # Four-cell blocks distinguish a saturated beam from
                    # thin highlights. Store a mask only in the local fit.
                    coverage[j].append(four.saturated(m))
                if i in (19,21):seals[j].append(m.copy())
                if i<=4:
                    # Bright area (including merged cores), away from the HUD.
                    coverage[j].append([int((m[y:213,:,1]>160).sum()) for y in (15,56)])
                if 7<=i<=9:
                    coverage[j].append(exposed(m,i))
                if i==38:
                    prev=history[j][0] if history[j] else None
                    records[j].append(entombment(m,prev,frame.time-start))
                    history[j]=(history[j]+[m.copy()])[-5:]
                else:
                    records[j].append(peaks(m,i))
                geometry[j].append(extras(m,i))
    assert len(times)>duration*29, (i,len(times))
    if i==65:storm.save(controls)
    for no,frames in enumerate(records,first):
        if i in (25,27,75):Path(str(no)+'.mask').write_bytes(b''.join(coverage[no-first]))
        if i in (19,21):four.collect(no,np.stack(seals[no-first]))
        if i<=4:
            Path(str(no)+'.area').write_text(json.dumps(coverage[no-first]))
        if 7<=i<=9:
            Path(str(no)+'.exposed').write_text(json.dumps(coverage[no-first]))
        Path(str(no)+'.geo').write_text(json.dumps(geometry[no-first],separators=(',',':')))
        with open(str(no)+'.raw','wb') as f:
            np.array([i,no,len(times),*times,*map(len,frames)],'<i4').tofile(f)
            np.concatenate(frames).tofile(f)
    print(i,first,last,len(times),np.round([np.mean(list(map(len,q))) for q in records],1),flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory')
    parser.add_argument('parts',nargs='*',type=int)
    parser.add_argument('--jobs',type=int,default=5)
    opts=parser.parse_args()
    os.chdir(opts.directory)
    with ProcessPoolExecutor(opts.jobs) as pool:
        list(pool.map(measure,opts.parts or range(1,82)))
