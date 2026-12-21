import cv2 as cv
import numpy as np
from measure import peaks
def ghosts(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=np.clip((np.minimum(np.minimum(b,g),r)-130)/95,0,1)
 h=cv.blur(m,(5,5))-.55*cv.blur(m,(12,12))
 y,x=np.where((h>.39)&(h==cv.dilate(h,np.ones((7,7),'f')))&(r>174)&(g>170)&(b>140))
 z=(x+1j*y+.5+.5j)[y>11]
 return z[~(abs(z[:,None]+7j-z)<3).any(1)]

def base(n):
 w=[3,6,6,10][n-45]
 j,k=np.mgrid[:12,:w].reshape(2,-1)
 z=96+72j+(16+14*j)*np.exp(1j*np.deg2rad((105 if n==45 else 45)+10*j+k*360/w))
 q=(z.real>=-4)&(z.real<=196)&(z.imag>=-4)&(z.imag<=230)
 return z[q],j[q],k[q]
from scales import table,nearest

def ghostHits(im):
 z=ghosts(im)
 return np.c_[z.real,z.imag]

# Measure which fixed spiral sites flare. Fit direction and turn time
# independently, so a near miss does not send the whole array at the crane.
def spirits(n,images,t):
 z,j,k=base(n)
 launch=[152,154,154,154][n-45]
 flare=np.array([cv.blur((im.min(2)>180).astype('f'),(11,11)) for im in images[abs(t-launch+6)<3]])
 energy=flare.max(0)[z.imag.astype(int).clip(0,223),z.real.astype(int).clip(0,191)]
 cells=table([ghostHits(im)for im in images])
 ii=np.where((t>=launch+7)&(t<launch+70))[0]
 h=t[ii]-launch
 d=2*h-14+.025*np.maximum(0,24-h)**2
 out=[launch,[90,73,90,93][n-45],len(z)]
 for l,w in enumerate(z):
  active=energy[l]>.54 and w.imag>88
  out.extend([int(j[l]),int(k[l])])
  if not active:out.extend([0,0]);continue
  a=np.arange(360)*np.pi/180
  p=w+d[:,None]*np.exp(1j*a)
  err=abs(nearest(cells,ii[:,None],p)-p)
  best=np.maximum(0,1-err/4)[h<54].sum(0).argmax()
  end=np.arange(49,63)
  dist=np.minimum(d,2*end[:,None]-14-.4*np.maximum(h-end[:,None],0))
  p=w+dist*np.exp(1j*a[best])
  err=abs(nearest(cells,ii,p)-p)
  stop=end[(np.maximum(0,1-err/4).sum(1)-.12*abs(end-57)).argmax()]
  out.extend([best+1,stop])
 return out
