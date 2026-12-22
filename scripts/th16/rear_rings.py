"""Measure the first visible star ring in the second #111 reference.
Input arrays have the same geometry as calibrate.py. Use absolute video
seconds, covering 290.2 to 293.3 in BV1AKuDz9Ek3 (part 1).
"""
import sys
import numpy as np
from calibrate import peaks
from scipy.optimize import least_squares

def purple(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 keep=(d>78)&(w>202)&(v>210)&(g>94)&(g<193)&(b>g+17)&(r>g+19)&(b>132)
 return (x+1j*y)[keep]

def fitstar(images,ts):
 data=[]
 for i in np.where((ts>290.2)&(ts<293.3))[0]:
  for z in purple(images[i]):
   t=(ts[i]-290)*30
   if abs(abs(z-82-56j)-(12+t+.007*t*t))<11:data.append([z.real,z.imag,t])
 x,y,t=np.array(data).T
 z=x+1j*y
 def errors(q):
  a,b,r,v,l,cap=q
  h=np.minimum(t,cap)
  return abs(z-a-b*1j)-(r+v*t+l*h*(2*t-h))
 q=[82,56,12,1,.007,68]
 for e in [6,3,1.6,1.2]:
  keep=abs(errors(q))<e
  q=least_squares(lambda s:errors(s)[keep],q,loss='soft_l1').x
 a,b,r,v,l,cap=q
 c=a+b*1j
 use=(abs(errors(q))<1.1)&(t>27)
 order=np.mean(np.exp(64j*np.angle(z[use]-c)))
 phi=np.angle(order,deg=True)/64
 return q,phi,abs(order),use.sum()

if __name__=='__main__':
 images=np.load(sys.argv[1],mmap_mode='r')
 ts=np.load(sys.argv[2])
 q,phi,coherence,count=fitstar(images,ts)
 x,y,r,v,l,cap=q
 # The first ring is visible just outside the sprite, at radius ten.
 h=max(np.roots([l,v,r-10]))
 print('x,y,phase',x,y,phi)
 print('time,v0,acceleration,vmax',290+h/30,v+2*l*h,2*l,v+2*l*cap)
 print('64-way coherence, count',coherence,count)
