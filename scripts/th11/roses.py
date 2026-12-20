"""Measure the illuminated region independently of the bullet lattice."""
import numpy as np
import cv2 as cv
from scipy.optimize import least_squares
from measure import peaks

def lattice(f):
 if f<460:
  i,k=np.mgrid[3:70,0:6]
  x=(24.95-4*i)%32+32*k
  y=f-1.52-6.5*i
  ok=i%5!=2
 else:
  i,k=np.mgrid[0:56,0:7]
  x=np.r_[(16.55-4*i)%32+32*k,666.1+6.5*i-f]
  y=np.r_[701.49+6.5*i-f,(25.93+4*i)%32+32*k]
  ok=np.r_[i%6<4,i%6<4]
 ok=ok&(x>1)&(x<191)&(y>3)&(y<221)
 return x[ok],y[ok]
def sample174(m,f):
 x,y=lattice(f)
 b,g,r=m[f].astype('f').transpose(2,0,1)
 white=cv.dilate(np.minimum(np.minimum(r,g),b),np.ones((3,3),'f'))
 color=(b-r if f<460 else g-b)
 field=cv.blur(np.clip(color-36,0,155),(9,9))
 y0=y.astype(int);x0=x.astype(int)
 return x,y,white[y0,x0],field[y0,x0]

def spotlight(m):
 # Static grid alignment is known. At illuminated centres the strong
 # white peaks are replaced by blue or yellow-green petals.
 values=[]
 for f in (list(range(80,450,2))+list(range(480,826,2))):
  x,y,w,c=sample174(m,f)
  hot=(c>75)&(w<218)
  if hot.sum()<4:continue
  def cost(p):
   d=np.hypot(x-p[0],y-p[1])
   return 1/(1+np.exp((d-48)/3))-hot
  z=least_squares(cost,[x[hot].mean(),y[hot].mean()],loss='soft_l1').x
  values.append([f,*z])
 t,x,y=np.array(values).T
 # The first yellow turns are only visible at the edges. Use the
 # observed pre-transition player position until the sweep enters.
 keys=[90,115,147,205,270,333,445,475,627,705,788,830]
 def solve(u):
  b=np.stack([np.interp(t,keys,row)for row in np.eye(len(keys))],axis=1)
  k=(t<450)|(t>=643)
  def error(p):
   return np.r_[b[k]@p-u[k],(p[7:9]-(161 if u is x else 33))*5]
  return least_squares(error,np.full(len(keys),90),loss='soft_l1').x
 return np.rint(np.c_[solve(x),solve(y)]*128).astype(int).ravel().tolist()

def rings(m):
 angles=[]
 for i in range(23):
  faster=i>=11
  start=520.05+27.5*(i-11) if faster else -36.45+50*i
  count=48 if faster else 64
  speed=1.5 if faster else 1
  votes=[]
  for f in range(int(start+34/speed),min(int(start+132/speed),len(m),911 if faster else 513)):
   p=peaks(175,m[f])
   x,y,b,g,r,v,w,_,d=p.T
   z=x-92.43+1j*(y-63.71)
   k=(w>164)&(d>45)&(y>16)&(abs(abs(z)-speed*(f-start))<1.45)
   votes.extend(np.exp(1j*count*np.angle(z[k])))
  angles.append(round((np.angle(sum(votes))%(2*np.pi))*10000))
 return angles

def calibrate(n,m):
 return spotlight(m) if n==174 else rings(m)
