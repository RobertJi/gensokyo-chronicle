"""Fit continuous flights from field measurements. All quantities are
in the half-resolution observation grid. Store velocities and control
points only. Reference images stay outside the project.
"""
from pathlib import Path
import sys
import json
import numpy as np
from measure import peaks,kind,read

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace,join,smooth

def ballistic(n,tracks):
    # The rod drops move downwards. Detector grains fall under a common
    # acceleration after the ray reaches the edge. Pendulum needles have
    # near-unit speed and travel independently after release.
    shots=[]
    for a in tracks:
        if len(a)<15:continue
        t,x,y,k=np.asarray(a).T
        start=t[0];t-=start
        g=0 if n<3 or n>6 else .009
        u,cx=np.polyfit(t,x,1)
        v,cy=np.polyfit(t,y-g*t**2,1)
        err=np.mean((x-cx-u*t)**2+(y-cy-v*t-g*t*t)**2)**.5
        if err>1.54:continue
        if n<3:
            if abs(u)>.35 or not .82<v<3.95:continue
            back=(cy+8)/v
            if start-back<25:continue
        elif n<7:
            if not .03<abs(u)<1.19:continue
            back=(cx+1 if u>0 else cx-193)/u
            # The other two boundaries are possible sources as well.
            if v>0 and v*v>4*g*cy:back=min(back,(v-np.sqrt(v*v-4*g*cy))/(2*g))
            if v<0:back=min(back,(v+np.sqrt(v*v+4*g*(224-cy)))/(2*g))
            if back>80 or back<0 or start-back<12 or not .63<np.hypot(u,v-2*g*back)<1.36:continue
        else:
            if not .88<np.hypot(u,v)<1.12:continue
            back=min(12,max(4,start-10))
            if n==9:continue
        launch=start-back
        x0=cx-back*u;y0=cy-back*v+g*back*back;v0=v-2*g*back
        if not -12<x0<204 or not -14<y0<238 or launch<0:continue
        if any(abs(a-launch)<32 and abs(u-p)<.06 and abs(v0-q)<.18 and
            np.hypot(x0-r-p*(launch-a),y0-s-q*(launch-a)-g*(launch-a)**2)<2.25
            for a,r,s,p,q in shots[-80:]):continue
        shots.append((launch,x0,y0,u,v0))
    out=[]
    for t,x,y,u,v in sorted(shots):
        out.extend([round(t*16),round((x+32)*128),round((y+32)*128),round((u+6)*4096),round((v+6)*4096)])
    return out

# A straight flight with constant radial speed is a single point in
# (launch time, angle) space. Measure there so a crossing never has to
# decide which neighbour to follow. Use the peaks of separate frames.
centres={
 15:[(96,64),(67,64),(38,64),(56,47)],
 16:[(96,64),(126,63)],
 17:[(96,64),(66,65),(95,57),(122,49)],
 18:[(96,64),(124,62)]
}

def symphony(n,imgs):
    import cv2 as cv
    waves=centres[n]
    ticks=125 if n<=16 else 95
    speed=1.25 if n<=16 else 2.25
    samples=[]
    for i,img in enumerate(imgs):
        x,y,b,g,r,m,w,z,d=peaks(n,img).T
        mask=(np.minimum(b,r)-g>11)&(b>107)&(r>108)&(d>28)&(w>102)
        samples.extend(zip([i]*mask.sum(),x[mask],y[mask]))
    f,x,y=np.array(samples).T
    out=[]
    for i,(cx,cy) in enumerate(waves):
        r=np.hypot(x-cx,y-cy)
        angle=np.degrees(np.arctan2(y-cy,x-cx))%360
        lead=f-i*ticks-r/speed
        mask=(lead>(-47 if n<=16 else -28))&(lead<(46 if n<=16 else 43))&(r>20)
        hist=np.zeros((114,360),'f')
        np.add.at(hist,(np.rint(lead[mask]+55).astype(int),np.rint(angle[mask]).astype(int)%360),1)
        hist=np.tile(hist,(1,3))
        m=cv.GaussianBlur(hist,(7,5),.98,.64)
        kernel=np.ones((5 if n<=16 else 3,7),'f')
        q,c=np.nonzero(((m==cv.dilate(m,kernel))&(m>.71))[:,360:720])
        count=0
        for l,a in sorted(zip(q,c),key=lambda z:-m[z[0],z[1]+360]):
            t=l-55
            hit=mask&(abs(lead-t)<1.56)&(abs((angle-a+180)%360-180)<2.63)
            if len(np.unique(f[hit]))<6:continue
            birth=round(16*(np.median(lead[hit])+60))
            bearing=round((a+np.median((angle[hit]-a+180)%360-180))%360*128)
            out.extend([i,birth,bearing])
            count+=1
        print(n,i,count,end='  ')
    return [len(out)//3,*out]

# Angular velocities fitted in polar coordinates around Nue. The next
# eight arrivals reverse the sense of rotation.
orbits=np.array([[1.02,.8,.8,-75],[1.03,4,.8,-31],[.98,8,.79,12],[.92,9,.81,51],[.9,8,.99,85],[.93,4,1.01,128],[.99,-1,1.03,-185],[1.03,-2,.88,-128],[.96,6,-.58,122],[1.05,0,-.82,175],[1.06,-3,-.86,-136],[.98,-1,-.96,-80],[.95,1,-1.02,-28],[.93,5,-1.02,18],[.95,7,-.93,56],[.83,10,-.9,94]])
def blue(m):
 import cv2 as cv
 b,g,r=m.astype('f').transpose(2,0,1)
 a=np.minimum(g,r)*np.clip((b-110)*.0095,0,1)
 return cv.GaussianBlur(a,(3,3),.75)-cv.GaussianBlur(a,(13,13),3.2)
def ufo(imgs):
    # Search for the thin ridge *ahead* of a moving UFO. Integrating in
    # the frame of the beam suppresses the moving player shot underneath.
    lines=np.stack([blue(m) for m in imgs])
    out=[]
    for j,(s,b,turn,off) in enumerate(orbits):
        ts=np.arange(3,130)[:,None,None]
        q=(270+(-1 if j<8 else 1)*2.25*ts)+np.arange(-7,8)[None,:,None]
        angle=np.radians(q)
        x=96+(b+s*ts)*np.cos(np.radians(turn*ts+off))
        y=96+(b+s*ts)*np.sin(np.radians(turn*ts+off))
        z=np.arange(13,113,3)
        X=np.floor(x+np.cos(angle)*z).astype(int)
        Y=np.floor(y+np.sin(angle)*z).astype(int)
        T=(ts+30*j-9+np.rint(z/3.25)).astype(int)
        mask=(X>1)&(X<191)&(Y>12)&(Y<222)&(T<len(lines)-3)
        score=sum(lines[(T+k).clip(0,len(lines)-1),Y.clip(0,223),X.clip(0,191)] for k in [0,3,6])
        avg=(score*mask).sum(-1)/(mask.sum(-1)+6)
        order=np.argsort(-avg.max(1))
        keep=[]
        for i in order:
            if avg[i].max()<58 or any(abs(i-k)<4 for k in keep):continue
            keep.append(i)
            t=int(ts[i,0,0])
            a=q[i,avg[i].argmax(),0]
            if t+30*j>len(lines)+6:continue
            out.append((t+30*j,round(x[i,0,0]*64)+12000,round(y[i,0,0]*64)+12000,round(a%360*128)))
    return [v for row in sorted(out) for v in row]

def typhoon(imgs):
    # Parameterise a flight by its crossing of the left edge. Recover
    # accelerated droplets even if nearest-neighbour tracking loses them.
    import cv2 as cv
    mask=np.zeros((len(imgs),224,192),'uint8')
    seeds=[]
    for i,img in enumerate(imgs):
        p=peaks(102,img)
        for x,y,b,g,r,m,w,z,d in p:
            if b<209 or w<214 or g>b+2 or r>b+8:continue
            mask[i,int(y),int(x)]=1
            if x<13:seeds.append((i,x,y))
    score=np.stack([cv.GaussianBlur(a.astype('f'),(9,9),1.52)*14 for a in mask])
    vx,slope,acc=np.meshgrid(np.arange(1.6,3.71,.15),np.arange(.26,.69,.027),[.04,.047,.054])
    vx=vx.ravel()[:,None];slope=slope.ravel()[:,None];acc=acc.ravel()[:,None]
    t=np.arange(1,48)
    dx=vx*t+acc*t*t
    candidates=[]
    for i,x,y in seeds:
        if i<8 or i>=len(imgs)-9:continue
        X=(x+dx).astype(int);Y=(y+slope*dx).astype(int)
        v=score[np.minimum(len(imgs)-1,i+t),np.minimum(Y,223),np.minimum(191,X)]
        v[(X>=192)|(Y>=224)|(i+t>=len(imgs))]=0
        a=v.sum(1).argmax()
        if v[a].sum()<6:continue
        candidates.append((float(v[a].sum()),i,x,y,float(vx[a,0]),float(slope[a,0]),float(acc[a,0])))
    shots=[]
    for _,i,x,y,u,s,g in sorted(candidates,reverse=True):
        if any(abs(j-i)<10 and abs(x-p-(i-j)*(v+h*(i-j)))<4 and abs(y-q-(x-p)*m)<4
            for j,p,q,v,m,h in shots):continue
        shots.append((i,x,y,u,s,g))
    return [a for i,x,y,u,s,g in sorted(shots) for a in
        (i,round(x*16),round(y*16),round(u*512),round(s*1024),round(g*65535))]

def winder(n,imgs):
    # In launch-time space the two blue streams produce narrow ridges
    # roughly equidistant from the vertical. Resolve the direction before
    # fitting. A nearest-neighbour tracker sees the previous bead instead.
    import cv2 as cv
    samples=[]
    for i,img in enumerate(imgs):
        x,y,b,g,r,h,w,z,d=peaks(n,img).T
        k=(b-r>23)&(b-g>19)&(b>119)&(w>125)&(d>56)&(y<219)
        samples.extend(zip([i]*sum(k),x[k],y[k]))
    f,x,y=np.array(samples).T
    score=np.zeros((len(imgs)+80,67),'f')
    for cx,cy,sign in [(38.5,90.5,1),(63.5,23.5,-1),(152.5,90.5,-1),(127.5,23.5,1)]:
        r=np.hypot(x-cx,y-cy)
        a=(np.degrees(np.arctan2(y-cy,x-cx))-90)*sign
        k=(r>23)&(r<218)&(abs(a)<30)
        np.add.at(score,((f[k]-r[k]/6.5+60).round().astype(int),(a[k]+33).round().astype(int)),1)
    score=cv.GaussianBlur(score,(7,9),1.3,1.7)
    row=score[60+144:len(imgs)+16]
    # A continuous Viterbi path suppresses stationary decoration and
    # avoids changing lanes as the two emitter pairs cross.
    acc=np.zeros(67)
    choices=[]
    kernel=np.abs(np.subtract.outer(np.arange(67),np.arange(67)))
    for obs in row:
        a=acc[:,None]-kernel*2.-1000*(kernel>1)
        choices.append(np.argmax(a,axis=0))
        acc=a.max(0)+np.minimum(obs,14)
    last=int(np.argmax(acc))
    out=[]
    for path in choices[::-1]:
        out.append(last)
        last=path[last]
    degrees=cv.GaussianBlur(np.array(out[::-1],'f')[:,None],(1,7),1.6).ravel()
    return np.rint(degrees[::3]*128).astype(int).tolist()

def galaxy(imgs):
    # A short arc passing through the side is easiest to identify in
    # (time at apex, height at apex) coordinates. Use the entire visible
    # arc to disambiguate intersections, then store just the two numbers.
    import cv2 as cv
    b,g,r=np.moveaxis(imgs.astype(np.int16),3,0)
    t,y,x=np.nonzero((np.minimum(g,r)>193)&(b<183)&(g-b>48))
    arcs=[]
    radius=126
    for side in [0,1]:
        if side:x=191-x;y=223-y
        k=(x>3)&(x<189)&(y>10)&(y<213)
        q=np.arcsin((radius-x[k])/radius)
        start=np.rint(t[k]-radius*q/4).astype(int)+120
        h=np.rint(y[k]+radius*(1-np.cos(q))).astype(int)
        p=np.zeros((len(imgs)+240,450),'f')
        np.add.at(p,(start,h),1)
        score=cv.GaussianBlur(p,(5,13),1.1,2.6)
        for i,j in zip(*np.where((score==cv.dilate(score,np.ones((13,7))))&(score>24))):
            if i<130 or i>=len(imgs)+120:continue
            arcs.append((int(i)-120,side*500+int(j)))
    return [v for a in sorted(arcs) for v in a]

def curves(n,tracks,end):
    # Join before fitting so crossing another trail never creates a new
    # start. Extend each end along its tangent. Interior starts and fades
    # receive at least eight ticks to compensate for overlaps.
    if 82<=n<=96 or n in (102,103,106,107,108,112):return []
    result=[]
    for a in tracks:
        start,x,y,kind=a[0]
        stop=a[-1][0]
        if len(a)<15 or len(a)<.54*(stop-start):continue
        if 15<=n<=18 and kind==6:continue
        if 11<=n<=14 and kind==6:
            # Inner spirals already have a continuous launch model. Keep
            # only outer fragments from the video to avoid double exposure.
            if len(a)<20 or np.hypot(x-96,y-64)<99:continue
        if 23<=n<=26 and (kind==45 or abs(a[-1][2]-y)<5):continue
        p=smooth(a,165)
        first=(p[6]-p[0])/6;last=(p[-1]-p[-7])/6
        if np.linalg.norm(p[-1]-p[0])<6:continue
        if np.linalg.norm(np.diff(p,axis=0),axis=1).max()>4.52:continue
        if np.max(abs(np.diff(p,n=2,axis=0)))>.34:continue
        if np.hypot(*first)<.21 and np.hypot(*last)<.25:continue
        if 11<=n<=14:
            if np.hypot(*last)<.68 or np.hypot(*last)>1.75:continue
            if np.dot(last,p[-1]-[96,64])<0:continue
            kind=11 if np.linalg.norm(p[-1]-[96,64])<125 else 13
        if 27<=n<=42:
            vel=np.linalg.norm(last)
            if 31<=n<=34:
                if not .64<last[1]<3.75 or abs(last[0])>.5:continue
            elif n<=38:
                if not .87<vel<1.16 or len(a)<20:continue
            elif kind!=5 or not 1.4<vel<2.8:continue
        if 43<=n<=54:
            vel=np.linalg.norm(last)
            if n<=46:
                if vel<.36 or vel>1.99:continue
            elif n<=50:
                if last[1]<-.1 or vel>3.65 or len(a)<18:continue
            elif vel<.35 or vel>3:continue
        if 55<=n<=57:continue
        if 58<=n<=77:
            speed=np.linalg.norm(last)
            if n<=65 and not .71<speed<2.09:continue
            if 66<=n<=69:
                if kind!=43 or not .36<abs(last[1])<.63 or abs(last[0])>.19:continue
            if 70<=n<=73 and (speed<1.8 or speed>3.1):continue
            if n>=74 and not .66<speed<1.25:continue
        if n>=101:
            speed=np.linalg.norm(last)
            if n==101 and (kind!=11 or not .42<speed<2.5):continue
            if n==104 and (kind!=18 or last[1]<.5 or speed>2.15):continue
            if n==105 and (speed<.43 or speed>3.84 or last[1]<-1.6):continue
            if n==109 and (not 2.05<speed<2.7 or last[1]<.36):continue
            if n==110 and not 1.25<speed<3.45:continue
            if n==111 and not 1.23<speed<1.82:continue
            if n==113 and (not .93<speed<3.3 or last[1]<.62):continue
        if 97<=n<=100:
            if not .66<np.linalg.norm(last)<2.6:continue
            if np.hypot(*first)<.69 or len(a)<17:continue
        if 78<=n<=81:
            speed=np.linalg.norm(last)
            if not .52<speed<3.35:continue
            kind=17 if speed>1.87 else 6
        if n in (19,20) and (last[1]<.36 or abs(last[0])>1.16):continue
        if n in (25,26) and abs(last[1])<.14:kind=50
        if np.max(abs(p[:,0]-96))<5 and last[1]<-1.9:continue
        def extension(q,v,lim):
            bounds=[((bound+8 if speed>0 else -8)-x)/speed for x,speed,bound in zip(q,v,(192,224)) if abs(speed)>.05]
            return max(9,min(lim,int(min(bounds,default=0))+6))
        head=extension(p[0],-first,16)
        tail=extension(p[-1],last,24 if n>=15 else 40)
        if np.linalg.norm(p[-1]-[96,64])>100 and 11<=n<=14:tail=extension(p[-1],last,67)
        if stop>=end-10:tail=extension(p[-1],last,54)
        samples=np.arange(-head,len(p)+tail,6)
        xy=[]
        for i in samples:
            q=p[0]+first*i if i<0 else p[i] if i<len(p) else p[-1]+last*(i-len(p)+1)
            xy.extend(np.rint(128*(128+q)).astype(int).tolist())
        if min(xy)<0 or max(xy)>65535:continue
        result.append([start-head+90,kind,len(samples),*xy])
    if len(result)>3500:result=sorted(result,key=lambda r:-r[2])[:3500]
    return [v for a in sorted(result) for v in a]

def calibrate(folder,n):
    meta=folder/(str(n)+'.json')
    info=json.loads(meta.read_text())
    imgs=read(folder,n)
    obs=[peaks(n,img)for img in imgs]
    tracks=join(trace(n,obs,kind))
    if n<=10:
        fit=ballistic(n,tracks)
        print(n,len(fit)//5,flush=True)
    else:
        fit=[] if 43<=n<=46 else curves(n,tracks,len(imgs))
        if 86<=n<=89:fit=galaxy(imgs)
        if 90<=n<=93:fit=winder(n,imgs)
        if n==102:fit=typhoon(imgs)
        if n==107:fit=ufo(imgs)
        if 15<=n<=18:fit=symphony(n,imgs)+fit
        print(n,len(fit),flush=True)
    info['fit']=fit
    meta.write_text(json.dumps(info))

if __name__=='__main__':
    for n in map(int,sys.argv[2:]):calibrate(Path(sys.argv[1]),n)
