"""Additional measurements for moving and parked seals on stage 4."""
from pathlib import Path
import json
import cv2 as cv
import numpy as np


def saturated(image):
    white=image.min(axis=2)>220
    return (white.reshape(56,4,48,4).sum(axis=(1,3))>=9).tobytes()


def parked(frames):
    # A parked seal has a dark centre surrounded by a white square.
    # Integrate over time before searching, so moving stars or lettering
    # in a single video frame cannot start an extra trajectory.
    white = frames.min(axis=3)
    scores = []
    y,x = np.mgrid[-4:5,-4:5]
    r = np.hypot(x,y)
    ring = np.float32((r>1.4)&(r<3.4))
    inside = np.float32(r<=1.4)
    kernel = ring/ring.sum() - .68*inside/inside.sum()
    for image in white:
        scores.append(cv.filter2D(image,cv.CV_32F,kernel))
    scores = np.stack(scores)
    scores[:,:17]=0
    scores[:,210:]=0
    seen = np.zeros(white.shape[1:],np.int32)-1
    result=[]
    targets=np.float32(np.arange(180)*np.pi/90)
    for t in range(0,len(frames)-22,8):
        mean = np.mean(scores[t:t+22:3],axis=0)
        stable = np.min(scores[t:t+22:3],axis=0)
        yy,xx = np.where((mean==cv.dilate(mean,np.ones((5,5),'uint8')))&(mean>63)&(stable>33))
        for i in np.argsort(-mean[yy,xx]):
            u,v = xx[i],yy[i]
            local = seen[max(0,v-2):v+3,max(0,u-2):u+3]
            if local.max()>t: continue
            end=t+20
            while end<len(scores)-3 and scores[end:end+4,v,u].mean()>39:
                end+=1
            if end-t<32 or end-t>134: continue
            local[:]=end
            start=t
            while start>2 and scores[start-3:start,v,u].mean()>39:
                start-=1
            x,y=float(u)+.5,float(v)+.5
            # Estimate approach from the same rim before it stops.
            j=np.arange(3,24,2)
            q=(j[:,None]**2)*.038
            px=(x-np.cos(targets)*q).astype(int).clip(0,191)
            py=(y-np.sin(targets)*q).astype(int).clip(0,223)
            en=scores[(start-j).clip(0)[:,None],py,px].mean(0)
            angle=int(en.argmax())*2
            # The red volley is aimed. Follow it at 1.6 cells per frame.
            # Use evidence across a long baseline rather than the nearest
            # bright spot when neighbouring fans cross.
            j=np.arange(6,60,2)
            px=(x+1.6*np.cos(targets)*j[:,None]).astype(int)
            py=(y+1.6*np.sin(targets)*j[:,None]).astype(int)
            hot=frames[(end+j).clip(max=len(frames)-1)[:,None],py.clip(0,223),px.clip(0,191)].astype(float)
            cost=hot[:,:,2]-.48*hot[:,:,0]
            cost[(px<0)|(px>=192)|(py<16)|(py>=220)]=0
            aim=int(cost.mean(0).argmax())*2
            if start>=298 or end>385: continue
            if end-start<50 and v<22: continue
            if np.mean(white[t:t+22:3,v-2:v+3,max(0,u-2):u+3])<78: continue
            result.append([start,end,x,y,angle,aim])
    return sorted(result)


def gather(frames):
    # Small, round white cores mark the rests between two flights of a seal.
    # Reject moving highlights with a temporal minimum. The surrounding
    # dark rim separates these rests from the larger opening rings.
    white=frames.min(axis=3)
    y,x=np.mgrid[-5:6,-5:6]
    r=np.hypot(x,y)
    core=np.float32(r<=1.7)
    rim=np.float32((r>=3.6)&(r<5))
    kernel=core/core.sum()-rim/rim.sum()
    scores=np.stack([cv.filter2D(img,cv.CV_32F,kernel) for img in white])
    square=np.float32((r>=1.7)&(r<3.6))
    kernel=square/square.sum()-.65*core/core.sum()
    cards=np.stack([cv.filter2D(img,cv.CV_32F,kernel) for img in white])
    seen=np.zeros(scores.shape[1:],int)
    points=[]
    for t in range(116,len(frames)-15,4):
        q=scores[t-5:t+6]
        e=q.mean(axis=0)
        y,x=np.where((e>101)&(e==cv.dilate(e,np.ones((5,5),'uint8')))&(q.min(axis=0)>47))
        for u,v in zip(x,y):
            if v<21 or v>208 or u<2 or u>189: continue
            region=seen[v-2:v+3,u-2:u+3]
            if region.max()>=t: continue
            a,b=t-5,t+5
            while a>0 and scores[a-1:a+2,v,u].mean()>75: a-=1
            while b<len(scores)-2 and scores[b-1:b+2,v,u].mean()>75: b+=1
            region[:]=b+5
            if b-a<13 or b-a>43 or a>371 or a<112: continue
            points.append((a,b,float(u)+.5,float(v)+.5))
    # Vote along candidate rays in both directions through crossings.
    # Link a second stop only if the two points and the intervening
    # moving square all support the same displacement.
    choices=[]
    dirs=np.exp(1j*np.radians(np.arange(0,360,2)))
    def cost(t,x,y):
        p=x.astype(int)
        q=y.astype(int)
        w=cards[t.clip(0,len(cards)-1),q.clip(0,223),p.clip(0,191)]
        return np.where((p<0)|(p>191)|(q<16)|(q>221)|(t>=len(cards)),0,w).mean(axis=0)
    for i,(a,b,x,y) in enumerate(points):
        for j,(c,d,u,v) in enumerate(points):
            if not 17<=c-b<=42: continue
            speed=np.hypot(x-u,y-v)/(c-b)
            if abs(speed-2)>.6: continue
            t=np.arange(b+2,c-1)
            g=(t-b)/(c-b)
            score=cost(t,x+(u-x)*g,y+(v-y)*g)-25*abs(speed-2)
            if score>40: choices.append((score,i,j))
    links={}
    arrived=set()
    for score,i,j in sorted(choices,reverse=True):
        if i not in links and j not in arrived and i not in arrived and j not in links:
            links[i]=j
            arrived.add(j)
    out=[]
    for i,(a,b,x,y) in enumerate(points):
        if i in arrived: continue
        c,d,u,v=points[links[i]] if i in links else (b,b,x,y)
        j=np.arange(3,33,2)[:,None]
        velocities=(dirs[:,None]*np.arange(.8,3.1,.2)).ravel()
        z=x+1j*y-velocities*j
        k=cost(a-j,z.real,z.imag).argmax()
        vel=velocities[k]
        start=max(100,a-36)
        src=x+1j*y-vel*(a-start)
        j=np.arange(3,57,2)[:,None]
        z=u+1j*v+dirs*j*2
        # Weak aiming prior breaks ties near the edge of the recording.
        aim=np.angle(96+200j-u-1j*v)
        weights=cost(d+j,z.real,z.imag)+9*np.cos(np.angle(dirs)-aim)
        k=weights.argmax()
        out.append([start,round(4*(src.real+128)),round(4*(src.imag+128)),
                    a,b,round(x*2),round(y*2),c,d,round(u*2),round(v*2),int(k*2)])
    return sorted(out)


def collect(no,frames):
    # Only numerical timing and velocity coefficients are kept.
    if 67<=no<=70 or 75<=no<=77:
        rows=gather(frames) if no<=70 else parked(frames)
        Path(str(no)+'.seals').write_text(json.dumps(rows,separators=(',',':')))
