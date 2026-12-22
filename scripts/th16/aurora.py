import cv2 as cv
import numpy as np
from measure import peaks
def flake(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 mask=(b>108)&(b<204)&(g>100)&(g>r-18)&(w>173)&(d>92)&(abs(g-b)<26)
 return (x+1j*y)[mask]
from scales import table,nearest
# Measure the white core separately from the two blue fringes.
def snowfield(n,im):
 z=flake(im)
 out=list(z)
 mask=im[103:211].min(axis=2)>170
 line=mask.mean(axis=0).astype("f")
 core=np.flatnonzero(line>.62)
 for group in np.split(core,np.where(np.diff(core)>1)[0]+1):
  if not len(group):continue
  center=np.average(group+.5,weights=line[group])
  out.extend(center+1j*np.arange(198,102,-12))
 return np.c_[np.real(out),np.imag(out)]

def iceRings(n,images,t):
 count=[32,64,70,80][n-103]
 obs=[flake(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 v=[2.47,2.47,2.78,3.07][n-103]
 for j in range(6):
  q=t-36-j*30;i=np.where((q>13)&(q<=51))[0][:,None]
  a=(30*j-119.35)*np.pi/300
  c=87.7+67.9j if not j else 97.6-63.3*np.cos(a)+1j*(64.85-6.35*np.sin(a))
  # Resolve the phase modulo one spoke. Even where almost the entire
  # ring is off screen the visible arc constrains both radius and angle.
  w=np.concatenate([z-c for k in i[:,0]for z in [obs[k][abs(abs(obs[k]-c)-v*q[k])<3.2]]])
  phase=np.angle(np.mean(np.exp(1j*count*np.angle(w))))/count
  unit=np.exp(1j*(phase+np.arange(count)*2*np.pi/count))
  r=v*q[i]
  for _ in range(3):
   z=c+r*unit
   err=nearest(cells,i,z)-z
   sel=abs(err)<3.05
   dr=(err/unit)[sel]
   if len(dr)<5:break
   r+=np.median(dr.real)
   unit*=np.exp(1j*np.median(dr.imag/np.broadcast_to(r,z.shape)[sel]))
  yield round(1000*(np.angle(unit[0],deg=True)+15))
  yield round(100*(r[0,0]-q[i[0,0]]*v+10))
