"""Extra stage midboss. The lasers travel independently of the
seven-fold lattice. Each fruit source has its own firing phase."""
import numpy as np
import cv2 as cv
from measure import peaks
def harvest(n,im):
 p=peaks(n,im);x,y,b,g,r,m,w,_,d=p.T
 return p[(w>164)&(g>95)&(d>69)&(m>189)&(x>2)&(x<190)]

def fruitfit(n,m):
 from flight import fit
 ls=fit([harvest(n,im)for im in m])
 z=[]
 for p,v,f in ls:
  if abs(abs(v)-2)<.079:z.append([f,(p+v*f).real,(p+v*f).imag,np.angle(v),abs(v)])
 return np.array(z)

def fruits(n,m):
 f,x,y,a,s=fruitfit(n,m).T
 out=[]
 for j,(x0,y0,phi) in enumerate([(93.1,64,0),(93.9,72.5,-4),(94.7,63.3,3),(94.1,56,-2)]):
  c=x0+1j*y0+64*np.exp(1j*np.radians(phi+np.arange(8)*45))
  z=(x[:,None]+1j*y[:,None]-c)*np.exp(-1j*a[:,None])
  t=f[:,None]-z.real/2-80*j
  out.extend([round(x0*64),round(y0*64),round((phi+30)*100)])
  for i in range(8):
   sel=(abs(t[:,i]-29.5)<9.3)&(abs(z[:,i].imag)<3.1)
   phase=np.angle(np.sum(np.exp(32j*a[sel])))/32
   out.append(round((np.degrees(phase)%360)*100))
 return out

def weave(n,m):
 out=[]
 for idx,(x,y,r0,dr,phase,da,c,turn) in enumerate([
   (94.65,64.55,.65,2.7,19.9,-20,162,135),
   (94.8,63.8,0,2.7,21.3,20,236,-135),
   (93.55,66.1,-.35,2.38,-7.5,19.3,372,45),
   (94.5,64.5,.9,2.41,9.9,-19.3,446,-45)]):
  f=np.arange(c-65,min(len(m),c+92),3)
  masks=[]
  for t in f:
   p=harvest(n,m[t])
   im=np.ones((224,192),np.uint8)
   q=(p[:,2]-p[:,3])*(1-2*(idx%2))>-6
   ix,iy=p[q,:2].astype(int).T;im[iy,ix]=0
   masks.append(np.exp(-.105*cv.distanceTransform(im,cv.DIST_L2,5)**2))
  masks=np.array(masks)
  steps=33 if idx<2 else 37
  for j in range(5,steps):
   # Search each arm in the shared rotating frame. One parameter
   # set covers the entire path before, during and after the turn.
   P=[r0+dr*j,phase+da*(j-20),c-.47*(r0+dr*j),turn,48.]
   def score(arr):
    r,a,b,q,w=arr.T[:,:,None,None]
    u=np.exp(1j*(np.radians(a)+np.arange(7)*np.pi*2/7))
    age=f[:,None]-b
    step=np.maximum(0,age)+np.maximum(0,w/2-abs(age))**2/(2*w)
    z=x+1j*y+u*(r+1.5*step*np.exp(1j*np.radians(q)))
    sx,sy=z.real,z.imag
    ok=(sx>1)&(sx<191)&(sy>14)&(sy<223)
    h=masks[np.arange(len(f))[:,None],np.int32(sy).clip(0,223),np.int32(sx).clip(0,191)]
    return (h*ok).sum((1,2))/np.maximum(1,ok.sum((1,2)))
   origin=np.array(P)
   for scale in [1,.42,.16]:
    for l,d in [(1,4),(2,10),(3,9),(4,25),(0,2.4)]:
     v=np.repeat([P],13,axis=0)
     v[:,l]+=np.linspace(-1,1,13)*d*scale
     s=score(v)-.028*((v[:,l]-origin[l])/d)**2
     P=v[s.argmax()]
   r,a,b,q,w=P
   out.extend([round(r*128),round((a%360)*100),round(b*32),round((q%360)*100),round(w*32)])
 return out
def calibrate(n,m):
 if n==163:return weave(n,m)
 if n==164:return fruits(n,m)
 return rice(n,m)
def grains(n,m):
 from braids import trace
 obs=[harvest(n,im)for im in m]
 seq=trace(n,obs,lambda n,t,p:1 if p[3]>p[4]-29 and max(p[2],p[4])>138 else -1)
 series=[]
 for track in seq:
  if len(track)<11:continue
  t,x,y,_=np.array(track).T
  h=t-t.mean();z=x+1j*y
  a,b,c=np.polyfit(h,z,2)
  err=abs(z-np.polyval([a,b,c],h))
  if b.imag<.32 or abs(b)>3.2 or not -.016<a.imag<.045 or err.mean()>1:continue
  series.append([t.mean(),c.real,c.imag,b.real,b.imag,a.real*1000,a.imag*1000,len(track),t[0],t[-1]])
 return np.array(series)

def rice(n,m):
 # Five shots per spoke at 1.5 frame intervals. Estimate the
 # shooting direction once per volley, separately from the rain.
 obs=[]
 for f,im in enumerate(m):
  p=harvest(n,im);x,y,b,g,r=p[:,:5].T
  z=(x-93)+1j*(y-64)
  q=(r-b>10)&(abs(z)>30)
  obs.extend(np.c_[f-abs(z[q])/4,np.angle(z[q])])
 t,a=np.array(obs).T
 out=[]
 for launch in np.arange(-21,455,11):
  sel=(abs(t-launch-3.45)<3.7)&(abs(np.angle(np.exp(5j*(a-np.pi/2))))<1.8)
  h=np.sum(np.exp(5j*a[sel]))
  out.append(round(np.degrees(np.angle(h)/5) %72*100))
 out=[len(out),*out]
 for t,x,y,u,v,_,a,n,lo,hi in grains(n,m):
  a=np.clip(a/1000,0,.023)
  if abs(x-96)<16 and y<91:continue
  left=lo-t
  right=hi-t
  # Carry visible parabolas out to an edge. End poorly supported
  # fragments gradually instead of switching identities in a crowd.
  while left>lo-t-30 and 2<x+left*u<190 and y+v*left+a*left**2>10 and v+2*a*left>.08:left-=1
  while right<hi-t+24 and 1<x+right*u<191 and y+v*right+a*right**2<223:right+=1
  out.extend([round(t*32),round(x*128),round(y*128),round((4+u)*4096),
              round(v*4096),round(a*1000000),round(-left*32),round(right*32)])
 return out
