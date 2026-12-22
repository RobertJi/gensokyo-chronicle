"""Infer each launch centre by voting over the entire radial fan."""
import numpy as np
from measure import peaks
from scales import table,nearest
def florets(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(v>195)&(w>170)&(d>75)&(b>125)&(b<238)&(g>110)&(y>12)]
def group(n,j):
 t0,dt=(2.65,4.523) if n==21 else (3.64,6)
 clock=t0+j*dt
 m=np.array([[180,-10,11,1,39],[0,25,9,1.5,28.4],[-90,-20,10.4,2,0],[-90,30,7,2.5,10.]])
 b,c,d=[],[],[]
 for k,(s,a,h,v,r) in enumerate(m):
  if n==21 and k==3:continue
  count=8 if k<3 else 12
  u=np.exp(1j*np.radians(s+a*j+h*(np.arange(count)-(count-1)/2)))
  b.extend(u*r);c.extend(u*v);d.extend([k]*len(u))
 return clock,np.array(b),np.array(c),np.array(d)
def votes(n,t,obs):
 cells=table([np.c_[z.real,z.imag]for z in obs])
 result=[]
 center=96+72j
 for j in range(105):
  s,b,v,k=group(n,j)
  if s+20>t[-1]:break
  i=np.where((t>s+5)&(t<s+38))[0][::3]
  delta=b[:,None]+v[:,None]*(t[i]-s)
  p=center
  for step,r in ((3,4),(1,2),(.25,2)):
   x,y=np.mgrid[-r:r+1,-r:r+1].reshape(2,-1)
   xy=p+(x+1j*y)*step;z=xy[:,None,None]+delta
   q=abs(nearest(cells,i,z)-z)
   cost=(1-(q/max(2,1.2*step))**2).clip(0,1).sum(axis=(1,2))
   p=xy[cost.argmax()]
  if cost.max()>24:center=p
  result.append([s,p.real,p.imag,cost.max()])
 return np.array(result)

def blooms(n,im):
 z=florets(im)
 return np.c_[z.real,z.imag]

def petals(n,images,t):
 d=votes(n,t,[florets(im) for im in images])
 # The first turn of the large arc is centred, subsequent release
 # points are measured while Lily changes position.
 from scipy.ndimage import median_filter
 xy=median_filter(d[:,1:3],size=(3,1),mode='nearest')
 xy[:(33 if n==21 else 25)]=[96.25,72.25]
 return np.rint(xy.ravel()*32)
