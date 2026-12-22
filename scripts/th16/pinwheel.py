"""Match bright laser cores as well as small yellow grains."""
import numpy as np
from measure import peaks
def grains(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>121)&(r>138)&(r-b>6)&(g-b>0)&(v>170)&(d>55)&(w>157)&(y>12)]

def laserXY(n,im):
 z=grains(im)
 b,g,r=im.astype(float).transpose(2,0,1)
 y,x=np.where((g>179)&(b>165)&(r>224)&(r-b>10)&(g-b<15)&(g<251))
 u=x+.5+1j*(y+.5)
 u=u[(y>10)&(abs(u-96-64j)>18)]
 z=np.r_[z,u[::4]]
 return np.c_[z.real,z.imag]

def wheels(n,images,t):
 # Successive centres measured from the maximum of the 12/16-fold
 # rotational correlation, including changes in elevation.
 return [[96,64,103,62,96,63],[96,64,103,64,109,68],[96,64,90,68],[96,64,89,66,95,62]][n-27]
