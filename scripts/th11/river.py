import numpy as np
import cv2 as cv
from measure import peaks
def unfoldArms(m,angles=np.arange(0,180,1)):
 yy,xx=np.mgrid[:224,:192]
 h=[]
 for a in np.radians(angles):
  c,s=np.cos(a),np.sin(a)
  z=np.rint((xx-96)*c+(yy-64)*s).astype(int)+205
  h.append(z)
 h=np.asarray(h,dtype=np.int32)
 out=[]
 for im in m:
  b,g,r=np.moveaxis(im.astype('f'),2,0)
  v=np.minimum(np.clip((g-156)/66,0,1),np.clip((g-r-4)/21,0,1))*np.clip((b-96)/66,0,1)
  q=v>.22
  p=np.array([np.bincount(k,weights=v[q],minlength=410) for k in h[:,q]])
  p=cv.GaussianBlur(p,(5,1),.7)
  p-=cv.GaussianBlur(p,(17,1),4)
  out.append(p[:,105:305].astype('f'))
 return np.array(out)
def estimate(n,h):
 rows=[]
 k=8 if n==107 else 16
 for i in range(12 if n==110 else 6):
  step=50 if n==110 else 100
  j=np.arange(k);shift=np.arange(-90,90)
  a=(90-np.rint(180*j/k).astype(int)[None,:]+shift[:,None])%180
  born=i*step+8+np.round((2 if n==110 else 64/k)*j)
  t=np.arange(0,150)
  end=born[:,None]+(32 if n==110 else 53)+np.arange(-24,25,3)
  idx=np.rint(end/3).astype(int).clip(0,len(h)-1)
  s=np.array([h[row].mean(0) for row in idx]);s=cv.GaussianBlur(s.reshape(-1,200),(5,1),.77).reshape(s.shape)
  pairs=(s[:,:,64:]+s[:,:,:-64])
  best=pairs.max(2)
  strength=best[j[None,:],a]
  scores=strength.sum(1)
  l=(scores-.18*k*abs(shift)).argmax();b=a[l]
  pos=pairs[j,b].argmax(1)-68
  q=90-180*j/k+shift[l]
  pos[q<0]*=-1;pos[q>=180]*=-1
  theta=np.radians(q)
  V=np.c_[np.cos(theta),np.sin(theta)]
  from scipy.optimize import least_squares
  p=least_squares(lambda z:V@z-pos,[0,0],loss='soft_l1',f_scale=2).x
  for a0,d,t,vv in zip(theta,pos,born,V):
   x,y=p+vv*(d-vv@p)
   rows.append([t,96+x,64+y,a0])
 return np.array(rows)
def reach(n,m):
 # A pair of lines shares an axis and has a fixed 64-unit separation.
 # Fit their common normal using the Radon peaks, then align the strip
 # along that axis against the temporal leading/trailing edges.
 h=unfoldArms(m[175:922:3])
 rows=estimate(n,h)
 out=[]
 speed=[3,3,3.65,5][n-107];duration=[34,35,51,32][n-107]
 b,g,r=np.moveaxis(m[175:].astype('f'),3,0)
 v=np.minimum(np.clip((g-155)/60,0,1),np.clip((b-96)/70,0,1))*np.clip((g-r+4)/24,0,1)
 v-=.61*np.array([cv.GaussianBlur(u,(13,13),2.8) for u in v])
 for j,(birth,x,y,a) in enumerate(rows):
  age=np.arange(-11,105,2)
  d=np.arange(12,202,3)
  phase,offset=np.meshgrid(np.arange(-2,2.1,.5),np.arange(-3,3.1,.75))
  u=np.exp(1j*(a+np.radians(phase.ravel())))
  z=x+1j*y+u[:,None,None]*(offset.ravel()[:,None,None]+np.array([-32,32])[None,:,None]+1j*d)
  xx=z.real.astype(int);yy=z.imag.astype(int)
  w=(xx>=0)&(xx<192)&(yy>14)&(yy<224)
  p=v[(int(birth)+age).clip(0,len(v)-1)[:,None,None,None],yy.clip(0,223),xx.clip(0,191)]*w
  prev=0
  for dt in range(-9,20,2):
   r=age[:,None]-dt-d[None,:]/speed
   score=(p.sum(2)*(((r>=0)&(r<=duration))-.35)[:,None,:]).sum((0,2))
   score-=.077*(dt-6)**2+1.4*phase.ravel()**2+offset.ravel()**2
   k=score.argmax()
   if score[k]>prev:prev=score[k];choice=(dt,k)
  dt,k=choice if prev else (4,len(u)//2)
  origin=x+1j*y+u[k]*offset.ravel()[k]
  out.extend([round(max(0,birth+dt)*4),round((origin.real+90)*64),round((origin.imag+90)*64),round((np.angle(u[k])+np.pi)*10000)])
 # Resolve the superimposed pale rings by folding at their respective
 # angular orders, independently of the two families of lasers.
 for i in range(6):
  t0=287+round(i*100.35)
  ways=16 if n==107 else 32
  x,y=rows[(i+1)*(32 if n==110 else 8 if n==107 else 16)-1,1:3]
  angles=np.arange(ways)*2*np.pi/ways
  pts=[]
  for t in range(8,48,4):
   b,g,r=np.moveaxis(m[t+t0].astype('f'),2,0)
   q=np.clip((b-168)/65,0,1)*np.clip((b-g+18)/34,0,1)*np.clip((r-104)/70,0,1)
   pts.append(q)
  z=np.arange(360)*np.pi/180
  xx,yy=np.meshgrid(np.arange(-16,17,2),np.arange(-16,17,2))
  trial=xx.ravel()+x+1j*(yy.ravel()+y)
  score=0
  for j,q in enumerate(pts[:5]):
   u=trial[:,None]+(8+j*4)*1.9*np.exp(1j*z)
   score+=cv.remap(q,(u.real-.5).astype('f'),(u.imag-.5).astype('f'),cv.INTER_LINEAR).sum(1)
  p=trial[score.argmax()]
  out.extend([round((p.real+90)*64),round((p.imag+90)*64)])
  for s in ([1.95,2.95,3.95]if n==110 else [1.85,2.65]):
   phase,sp,t=np.meshgrid(np.arange(0,360/ways,.75),np.arange(s-.26,s+.28,.04),np.arange(-3,4,.5))
   v=sp.ravel()[:,None]*np.exp(1j*(angles+np.radians(phase.ravel()[:,None])))
   scores=0
   for j,q in enumerate(pts):
    z=p+v*(8+j*4-t.ravel()[:,None])
    scores+=cv.remap(q,(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR).sum(1)
   k=scores.argmax()
   out.extend([round(phase.ravel()[k]*100),round(sp.ravel()[k]*100),round((t0+t.ravel()[k]-175)*4)])
 return out

def runoff(n,m):
 from flight import fit
 obs=[]
 for im in m[135:930]:
  p=peaks(n,im);x,y,b,g,r,h,w,_,d=p.T
  q=(b>172)&(w>130)&(b>=r-4)&(d>38)&(y>(80 if n>=113 else 15))
  obs.append(p[q])
 ls=fit(obs)
 rows=[]
 for p,v,t in ls:
  if not .8<v.imag<3.4 or abs(v.real)>2.55:continue
  launch=(64-p.imag)/v.imag
  x=(p+launch*v).real
  if launch< -60 or launch>760:continue
  rows.append((launch,x,v.real,v.imag))
 return np.array(rows)
def surge(n,m):
 out=[]
 for t,x,u,v in sorted(runoff(n,m).tolist()):
  if t>=(686 if n<113 else 688 if n==113 else 672):continue
  out.extend([round(t*16),round((x+90)*64),round((u+4)*4096),round(v*4096)])
 return out

def folded(n,m):
 k=32 if n==118 else 48
 b,g,r=np.moveaxis(m.astype('f'),3,0)
 h=np.clip((b-148)/70,0,1)*np.clip((g-115)/80,0,1)*np.clip((b-r+19)/40,0,1)
 h=np.array([cv.GaussianBlur(u,(9,9),1.65)-cv.GaussianBlur(u,(23,23),5) for u in h])
 return h[:,24:216].reshape(len(h),192//k,k,192).mean(1)
def ribbons(n,m):
 k=32 if n==118 else 48
 h=folded(n,m[100:930])
 out=[]
 for side in [0,1]:
  z=[[],[]]
  t=np.arange(5,165,2)
  # A launch is shared by the two branches. Differentiate the
  # spatial phase from the timing of the next arriving column.
  dt=np.arange(-4,4.25,.5)
  a=np.radians(2.94*(t+dt[:,None])+23)
  x=1.165*(t+dt[:,None])+1.6*np.cos(2*a-1.55)
  x=192-x if side else x
  for start in 10+np.arange(66)*10:
   w=h[start+t[None,:],:,x.astype(int).clip(0,191)]
   rows=[]
   for sign in [1,-1]:
    y=sign*15.2*np.cos(a)
    g=w[np.arange(len(a))[:,None,None],np.arange(len(t))[None,:,None],(np.round(y[:,:,None]-.5).astype(int)+np.arange(k)-24)%k].mean(1)
    rows.append(g)
   merged=rows[0]+np.roll(rows[1],-30,1)
   xx=np.arange(k)
   if len(z[0])>1:
    delta=np.abs((xx-z[0][-1][1]+k/2)%k-k/2)
    merged-=.006*delta
   dx=(merged.max(1)-.006*abs(dt)).argmax()
   for j,row in enumerate(rows):
    y0=(merged[dx].argmax()+30*j)%k
    z[j].append([start-38-dt[dx],y0,row[dx,y0]])
  out.extend(z)
 return np.array(out)
def water(im,big=False):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 p=cv.distanceTransform(((np.minimum(g,r)>163)&(b>186)).astype('uint8'),cv.DIST_L2,5)
 y,x=np.where((p>=(3.3 if big else 1.45))&(p<(9 if big else 3.3))&(p==cv.dilate(p,np.ones((7,7),'f'))))
 out=[]
 for i,j in zip(x,y):
  if j<14 or any(abs(i-u)+abs(j-v)<4 for u,v in out[-16:]):continue
  out.append([i+.5,j+.5])
 return np.array(out).reshape(-1,2)
def fans(n,m):
 from flight import fit
 a=fit([water(im,True) for im in m[138:]])
 out=[]
 for p,v,t in a:
  if not (2.73<abs(v)<3.3 and v.imag>1.1):continue
  t=(64-p.imag)/v.imag
  if 0<t<728 and 16<(p+t*v).real<176:out.append((t,(p+t*v).real,np.angle(v)*180/np.pi,abs(v)))
 return np.array(sorted(out)).reshape(-1,4)
def depths(n,m):
 # Fit the four mirrored waves independently of the much faster fans.
 out=[]
 for wave in ribbons(n,m):
  for t,y,score in wave:out.extend([round((t+40)*4),int(y)])
 if n==115:return out
 shots=fans(n,m)
 for group in np.split(shots,np.where(np.diff(shots[:,0])>47)[0]+1):
  if len(group)<4 or group[0,0]>660:continue
  for a in np.split(group,np.where(np.diff(group[:,0])>5)[0]+1):
   if n==116:
    a=a[np.argsort(abs(a[:,1]-np.median(group[:,1])))[:1]]
   else:
    # Intersect the outgoing rays, then recover missing directions.
    t,x,ang,s=a.T
    u=s*np.cos(np.radians(ang));v=s*np.sin(np.radians(ang))
    birth=np.median(t)
    origin=np.median(x+(birth-t)*u)
    offset=np.median((ang-90+5.625)%11.25-5.625)
    for angle in 90+offset+11.25*np.arange(-4,5):
     if np.min(abs(ang-angle))>4:a=np.vstack([a,[birth,origin,angle,3]])
   for t,x,angle,s in a:
    out.extend([round(t*16),round(x*64),round(angle*100),round(s*1000)])
 return out

def calibrate(n,m):
 if n<=110:return reach(n,m)
 if n<=114:return surge(n,m)
 return depths(n,m)
