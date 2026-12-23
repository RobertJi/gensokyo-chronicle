"""Fit laser chords, moving frontiers and emission centres on native frames."""
from shrine import images,annual
import numpy as np
import cv2 as cv
from scipy.signal import find_peaks
from scipy.ndimage import gaussian_filter1d,median_filter
from scipy.spatial import cKDTree
def columns(p):
    path=[]
    for f in p:
        v=f[60:200].min(-1).astype('f')
        score=(v>209).mean(0)
        i=score[:95].argmax()
        path.append(i if score[i]>.61 else -1)
    s=np.array(path)
    peaks=np.where(s>=0)[0]
    if not len(peaks):return []
    out=[]
    for ix in np.split(peaks,np.where(np.diff(peaks)>13)[0]+1):
        if len(ix)<10:continue
        t=np.arange(ix[0],ix[-1]+1,3)
        smooth=gaussian_filter1d(median_filter(np.interp(t,ix,s[ix]),3),1)
        out.append([int(t[0]),*np.rint(smooth*10).astype(int).tolist()])
    return out

def sea(p):
    sides=[]
    for f in p[::4]:
        b,g,r=cv.split(f.astype('f'))
        mask=(b>206)&(g>157)&(r>140)
        # horizontal teeth form a dense fringe. Reject isolated fireballs.
        dense=cv.blur(mask.astype('f'),(9,11))>.63
        # Retain the frontier connected to the edge, ignoring the
        # player fire in the opening, even when it is nearly white.
        dense=cv.morphologyEx(dense.astype('uint8'),cv.MORPH_CLOSE,np.ones((9,13),np.uint8))
        left,right=[],[]
        for row in dense[::8]:
            x=np.flatnonzero(row==0)
            left.append(min(86,min(x,default=82)+3))
            right.append(min(86,191-max(x,default=109)+3))
        sides.append(left+right)
    q=np.array(sides)
    q=median_filter(q,(3,3))
    q=gaussian_filter1d(q.astype(float),.8,axis=0)
    q[:,:28]=gaussian_filter1d(q[:,:28],1,axis=1)
    q[:,28:]=gaussian_filter1d(q[:,28:],1,axis=1)
    return np.rint(q).astype(int).tolist()

def fan(p,n,side):
    # Phase of the rotating pair at a representative set of radii.
    # Back-project along the 2-unit per source frame velocity.
    a=np.arange(720)*np.pi/360
    rad=np.arange(20,123,2)[:,None]
    x=(95.5-64*side+rad*np.cos(a)).astype('f')
    y=(63.5+rad*np.sin(a)).astype('f')
    def polar(f):
        w=f.min(-1).astype('f')
        return cv.remap(w,x,y,1)
    g=np.array([polar(f) for f in p])
    score=g-.5*(np.roll(g,6,2)+np.roll(g,-6,2))
    v=np.zeros((len(p),720))
    for j,r in enumerate(rad[:,0]//2):
        v[:-r]+=score[r:,j]
    # Recover the phase with
    # a smooth path through the polar evidence, including off-field rays.
    from scipy.ndimage import uniform_filter1d
    strength=uniform_filter1d(v,25,axis=0)-.71*uniform_filter1d(v,60,axis=0)
    strength=np.clip(strength/830,-1,1.7)
    step=2
    best=None
    for dt in [0,1]:
        frames=np.arange(46+dt,len(p),step)
        s=np.zeros(720);choices=[]
        delta=22.5*side if n<=63 else 12
        for t in frames:
            tests=[]
            for d in range(round(delta)-3,round(delta)+4):
                tests.append(np.roll(s,-d)-.065*(d-delta)**2)
            q=np.asarray(tests)
            choices.append(q.argmax(0)+round(delta)-3)
            s=q.max(0)+strength[t]
        i=s.argmax();path=[]
        for back in choices[::-1]:
            path.append(int(i));i=(i+back[i])%720
        if best is None or best[0]<s.max():best=(s.max(),int(frames[0]),path[::-1])
    return [best[1],*best[2]]

def lasers(p,n):
    # Associate individual beam detections by normal angle, signed distance
    # to the playfield centre and time. Regress the endpoint along each ray.
    candidates=[]
    for j,f in enumerate(p):
        if j<39:continue
        b,g,r=cv.split(f.astype('f'))
        if n<=10:w=(r>216)&(g>190)&(b>100)&(g>b-3)
        elif n<=41:w=(b>185)&(g>197)&(r>110)&(g>r-2)
        else:w=(r>211)&(g>152)&(b>138)
        w[:19]=False
        lines=cv.HoughLinesP(w.astype('uint8'),1,np.pi/360,33 if n<=41 else 68,
                           minLineLength=31 if n<=41 else 81,maxLineGap=2)
        if lines is None:continue
        for x,y,u,v in lines.reshape(-1,4):
            angle=np.arctan2(float(v-y),float(u-x))
            if n>=51 and abs(np.sin(angle))>.45:continue
            if abs(np.cos(angle))<.022 and n<=10:continue
            if angle<-.5:angle+=np.pi
            a=np.cos(angle);s=np.sin(angle)
            d=(y-96)*a-(x-96)*s
            lo=(x-96)*a+(y-96)*s;hi=(u-96)*a+(v-96)*s
            candidates.append([angle,d,j,min(lo,hi),max(lo,hi)])
    if not candidates:return []
    z=np.array(candidates)
    tree=cKDTree(z[:,:3]*[35,.34,.043])
    neighbours=tree.query_ball_tree(tree,1.1)
    used=np.zeros(len(z),bool);result=[]
    for k in np.argsort([-len(r)for r in neighbours]):
        if used[k]:continue
        ids=np.array(neighbours[k]);ids=ids[~used[ids]]
        if len(ids)<6:continue
        a,d,t,l,h=z[ids].T
        if np.ptp(t)<5:continue
        used[ids]=True
        if n>=51 and n<=53:
            result.append([int(min(t)),int(max(t)),round(np.median(a)*1000),round(np.median(d)*10),0,0])
            continue
        mid=(l+h)/2;v=np.polyfit(t,mid,1)[0]
        if abs(v)<.55:continue
        v=np.sign(v)*np.clip(abs(v)*.8+.68,2,5)
        q=round(np.mean(t))
        result.append([q,round(np.median(mid-v*(t-q))*10),round(np.median(a)*1000),round(np.median(d)*10),round(v*100),round(np.clip(np.percentile(h-l,74),43,88))])
    return sorted(result)

def petals(p):
    y,x=np.mgrid[:224,:192]
    radius=np.hypot(y-79.5,x-95.5)
    mask=[(radius>a)&(radius<b) for a,b in [(14,49),(43,71),(65,96),(9,42),(40,68),(65,96)]]
    layers=[]
    for f in p[::6]:
        b,g,r=cv.split(f.astype('f'))
        lit=(np.minimum(np.minimum(b,g),r)>90)
        red=(r>205)&(r>b+37)&(r>g+24)
        purple=(b>195)&(r>155)&(r>g+23)&(b>g+25)
        blue=(b>202)&(b>r+41)&(b>g+23)
        green=(g>174)&(g>b+15)&(g>r+16)
        cyan=(b>200)&(g>175)&(b>r+39)&(g>r+32)
        scores=np.array([(lit&m)[a].mean() for a,m in zip(mask,[red,purple,blue,green,green,cyan])])
        layers.append((scores-[.075,.045,.044,.048,.052,.04])/[.25,.17,.119,.117,.104,.105])
    return gaussian_filter1d(np.clip(layers,0,1),1,axis=0).round(2).tolist()

def harvest(p,n):
    # Matched Fourier harmonic along each expanding ellipse of grains.
    theta=np.arange(360)*np.pi/180
    radius=np.arange(24,82)[:,None]
    count=35 if n==82 else 50
    x=(111.5+radius*np.cos(theta)).astype('f')
    y=(83.5+radius*np.sin(theta)).astype('f')
    values=[]
    for f in p:
        b,g,r=cv.split(cv.remap(f,x,y,1).astype('f'))
        w=np.clip((np.minimum(np.minimum(b,g),r)-104)/57,0,1)*np.clip((r-b+9)/45,0,1)
        values.append(np.fft.rfft(w,axis=1)[:,count])
    v=np.array(values)
    peak=np.abs(v).max(1)
    hits=find_peaks(peak,height=18,distance=14)[0]
    beats=[]
    for j in hits:
        if j<37:continue
        i=np.abs(v[j]).argmax()
        f=j+(50-i-24)/4.55
        phase=-np.angle(v[j,i])/count
        if not beats or f-beats[-1][0]>13:beats.append([round(float(f),2),round(float(phase),4)])
    return beats

def arms(p,n):
    a=np.arange(-.38,1.68,.008)
    r=np.arange(24,89)[:,None]
    rows=[]
    for f in p[::2]:
        z=[]
        for side in [-1,1]:
            x=(95.5+side*r*np.cos(a)).astype('f')
            y=(63.5+r*np.sin(a)).astype('f')
            b,g,h=cv.split(cv.remap(f,x,y,1).astype('f'))
            bright=np.clip((np.minimum(np.minimum(b,g),h)-137)/72,0,1)
            length=gaussian_filter1d(bright.mean(0),5)
            peaks=find_peaks(length,distance=22,height=.34)[0]
            if n==101:
                ids=sorted(sorted(peaks,key=lambda i:-length[i])[:2])
                if len(ids)==2:z.extend(a[ids])
                elif len(ids):z.extend([a[ids[0]],a[ids[0]]])
                else:z.extend([np.nan,np.nan])
            else:z.append(a[length.argmax()]if length.max()>.34 else np.nan)
        rows.append(z)
    result=[]
    for v in np.array(rows).T:
        ix=np.flatnonzero(np.isfinite(v))
        if len(ix):v=np.interp(np.arange(len(v)),ix,v[ix])
        else:v=np.ones_like(v)
        result.append(gaussian_filter1d(median_filter(v,3),.85).round(3).tolist())
    return result
def stakes(p):
    s=[]
    for f in p[::2]:
        row=f[:,[12,40,68,96,124,152,180]].min(-1)
        y=np.nonzero(median_filter(np.median(row,axis=1),7)>144)[0]
        s.append([int(y[0]),int(y[-1])]if len(y)>14 else [223,223])
    return gaussian_filter1d(median_filter(np.array(s,dtype=float),(3,1)),.65,axis=0).round().astype(int).T.tolist()

def fire(p):
    # Fold the red component into five sectors. The fifth Fourier
    # coefficient gives the direction of the arm at each radius.
    a=np.arange(360)*np.pi/180
    r=np.arange(6,72,4)[:,None]
    x=(95.5+r*np.cos(a)).astype('f')
    y=(59.5+r*np.sin(a)).astype('f')
    z=[]
    for image in p[::3]:
        b,g,h=cv.split(cv.remap(image.astype('f'),x,y,1))
        w=np.clip(h-b,0,120)
        z.append(np.fft.rfft(w,axis=1)[:,5])
    z=gaussian_filter1d(np.asarray(z),.82,axis=0)
    z=gaussian_filter1d(z,.55,axis=1)
    # Store the complex coefficient so interpolation crosses zero cleanly.
    return np.rint(np.stack([z.real,z.imag],2).reshape(len(z),-1)/50).astype(int).tolist()

def profiles(root,n):
    # Broken Amulet. Centres and phase (radians) from the 10/12-fold
    # symmetry of the measured grains, before and after each relocation.
    if n==17:return [[96,64,.528684],[120.2,62.4,.03905],[115.4,38.2,.509885]]
    if n==18:return [[96,64,.045183],[85.5,41.6,.443798]]
    if n in [86,87]:return fire(images(root,n))
    if n in (101,102):return arms(images(root,n),n)
    if n==106:return stakes(images(root,n))
    if 82<=n<=85:return harvest(images(root,n),n)
    if 94<=n<=97:return petals(images(root,n))
    if not (7<=n<=10 or 39<=n<=41 or 51<=n<=53 or 62<=n<=69 or 78<=n<=81 or n==110):return []
    p=images(root,n)
    if n==110:return annual(p)
    if n in [9,10]:
        from rays import sunlight
        return sunlight(p,n)
    if 78<=n<=81:return columns(p)
    if 66<=n<=69:return sea(p)
    if 62<=n<=65:return [fan(p,n,sign)for sign in (1,-1)]
    return lasers(p,n)
