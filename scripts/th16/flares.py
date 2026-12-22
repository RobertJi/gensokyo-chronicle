import cv2 as cv
import numpy as np
def blaze(im):
 b,g,r=im.astype("f").transpose(2,0,1)
 light=np.minimum(b,g)
 hot=cv.blur(r-light,(11,11))
 c=cv.blur(light,(5,5))
 score=c-.54*cv.blur(light,(11,11))
 y,x=np.where((score==cv.dilate(score,np.ones((7,7),'uint8')))&(hot>46)&(c>150)&(r>220)&(score>91))
 return x+.5+1j*(y+.5)
from scales import table,nearest

def firepoints(n,im):
 z=blaze(im)
 return np.c_[z.real,z.imag]

def first(cells,start,end):
 s=np.arange(start,end,.5)
 a=np.arange(1,180)
 u=1.5*np.exp(1j*np.radians(a))
 i=np.rint(s[:,None]+np.arange(14,53,2)).astype(int)
 h=i-s[:,None]
 z=96.1+177j+h[:,:,None]*(u+1j*(.27-.02*h[:,:,None]))
 err=abs(nearest(cells,i[:,:,None],z)-z)
 scores=np.exp(-.5*(err/1.12)**2).sum(axis=1)
 m,j=np.where((scores>8.15)&(scores==cv.dilate(scores,np.ones((9,7),'uint8'))))
 # Refine each parabola against its centre detections.
 q=s[m,None];ang=np.radians(a[j,None]);i=(np.rint(q)+np.arange(9,57)).astype(int)
 for _ in range(5):
  h=i-q
  u=1.5*np.exp(1j*ang)
  z=96.1+177j+h*(u+1j*(.27-.02*h))
  err=nearest(cells,i,z)-z
  w=np.exp(-.5*(abs(err)/1.45)**2)
  J=np.stack([-(u+1j*(.27-.04*h)),h*1j*u],axis=2)
  H=np.real((J.conj()*w[:,:,None]).transpose(0,2,1)@J)
  b=np.real((J.conj()*w[:,:,None]).transpose(0,2,1)@err[:,:,None])
  delta=np.linalg.solve(H+np.eye(2)*4,b)[:,:,0]
  q+=delta[:,0,None];ang+=delta[:,1,None]
 return np.c_[q,ang,scores[m,j]]

def rise(cells,s,a):
 u=1.5*np.exp(1j*a)+.27j
 h=np.arange(48,81,1.)
 theta=np.radians(np.arange(-179,0,2))
 # Grid search the turn, then refine the solution using observed
 # positions as the flame leaves the bottom of the field.
 i=(np.rint(s)+np.arange(50,165,3)).astype(int)
 i=i[i<len(cells)]
 if len(i)<14:return 65,-np.pi/2,0
 t=i-s
 age=np.minimum(h[:,None],t)
 phase=t-age
 def thrust(x):return .015*(x*x-np.maximum(0,x-60)**2)
 z=96.1+177j+age*(u-.02j*age)
 dest=z[:,None,:]+thrust(phase)[:,None,:]*np.exp(1j*theta[None,:,None])
 errs=abs(nearest(cells,i,dest)-dest)
 score=np.exp(-.5*(errs/2.5)**2).sum(2)+.8*(abs(theta+np.pi*.5)<.05)
 k,j=np.unravel_index(np.argmax(score),score.shape)
 L=h[k];b=theta[j]
 for _ in range(4):
  age=np.minimum(L,t);phase=t-age
  w=np.exp(1j*b)
  z=96.1+177j+age*(u-.02j*age)+w*thrust(phase)
  err=nearest(cells,i,z)-z
  jac=np.c_[(u-.04j*age-w*.03*np.minimum(60,phase))*(phase>0),1j*w*thrust(phase)]
  weight=np.exp(-.5*(abs(err)/2.3)**2)
  J=jac.conj().T*weight
  d=np.linalg.solve((J@jac).real+np.diag([.75,65]),(J@err).real)
  L+=d[0];b+=d[1]
 return L,b,score[k,j]

def flares(n,images,t):
 obs=[blaze(im) for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 rows=np.vstack([first(cells,i,i+60)for i in range(0,360,60)])
 used=[]
 for s,a,w in sorted(rows,key=lambda r:-r[2]):
  if s<0 or s>=360 or any(abs(s-t)<1.04 for t in used):continue
  used.append(s)
  h,b,quality=rise(cells,s,a)
  if quality<9 or b>-.07 or b<-3.08:
   b=-np.pi/2
  yield from (round(s*150),round(a*10000),round(h*500),round((b+np.pi)*10000))
