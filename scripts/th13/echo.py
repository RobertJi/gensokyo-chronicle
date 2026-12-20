"""Estimate the displacement caused by contact with the narrowing box.
The analytical, continuous mirrors have a different impact time from
the recording. A small positional correction is eased in close to release.
"""
import numpy as np
from measure import peaks
from night import neighbours,fetch

phases=[
  [[2.2,2.05],[7.31,3.62]],[[4.36,5.64],[7.07,5.07]],
  [[7.85,3.67,6.92,3.99,4.89],[6.93,6.7,4.79,3.74,4.01]],
  [[4.13,2.15,2.24,6.46,3.41,4.82,5.41],[6.32,4.78,5.72,2.47,5.47,7.75,2.48]]
]

def soft(t):return 0 if t<-3.4 else t if t>3.4 else (t+3.4)**2/13.6

def coord(start,v,life,half,rate,gap):
 o=start;tm=[];x=v
 for i in range(6):
  u=(half-gap-np.sign(x)*o)/(abs(x)+rate)
  if u>=life:break
  tm.append(u);o+=2*x*u;x=-x
 return tm
def sim(n,angles,left=3.5,down=4):
 release=155.5
 w=[10,14,18,18][n-19]
 out=[]
 for j,phi in enumerate(angles):
  start=j*15-.25*j**.6
  for i in range(w):
   speed=1.2+.3*j;v=speed*np.exp(1j*np.deg2rad((9-w*.5+i)*10+phi))
   tx=coord(-v.real*start,v.real,release,62.25,.175,left)
   ty=coord(-40-v.imag*start,v.imag,release,54.62,.1375,down)
   def sample(t,m):return t-start+sum(2*(-1)**(k+1)*soft(t-q)for k,q in enumerate(m))
   p=96.25+72.25j+v.real*sample(release,tx)+1j*v.imag*sample(release,ty)
   d=(-1)**len(tx)*v.real+1j*(-1)**len(ty)*v.imag
   out.append((p,d,tx,ty))
 return out

def release(n,ims,times):
 obs=[]
 for im in ims:
  x,y,b,g,r,m,w,_,d=peaks(n,im).T
  obs.append((x+1j*y)[(r>213)&(b>133)&(m>210)&(w>191)&(r>b+24)&(d>44)&(g>142)])
 wall=neighbours(obs)
 index=n-19
 t=(times-times[0])*30*[1,.991,.993,1][index]-[9.5,9.6,9.5,9][index]
 offsets=[]
 for cycle in [0,1]:
  rays=sim(n,phases[index][cycle])
  p,v=np.array([q[:2] for q in rays]).T
  p=p[:,None];v=v[:,None]
  frame=np.flatnonzero((t>cycle*200+161)&(t<cycle*200+231))
  h=t[frame]-cycle*200-155.5
  h1=np.minimum(62,h)
  z=p+v/abs(v)*((abs(v)-[.9,.95,.35,-.1][index])*h+.03*h1*(h-.5*h1))
  shift=np.zeros_like(p)
  for radius in (7,5,4,3.5,3,2.6):
   delta=fetch(wall,frame,z+shift)-z
   w=np.maximum(0,1-(abs(delta-shift)/radius)**2)
   shift=(w*delta).sum(1,keepdims=True)/(w.sum(1,keepdims=True)+1.)
  offsets.extend(np.rint(2048+256*np.c_[shift.real,shift.imag]).astype(int).ravel().tolist())
 return offsets
