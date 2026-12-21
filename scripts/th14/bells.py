import cv2 as cv
import numpy as np
from measure import peaks
def notes(im,col=0):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 m=(v>173)&(w>138)&(d>48)&(y>13)
 if col==1:m&=(r>b+11)&(g>b+9)&(r>121)
 elif col==2:m&=(b>r+15)&(b>g+14)
 elif col==3:m&=(r>g+22)&(r>b+18)
 return (x+1j*y)[m]

# 16 consecutive emissions from each stopped note. Resolve the rotation
# with the angular Fourier coefficient at the measured number of spokes.
from scales import table,nearest
bells={
 41:(103,121,11,[(95.6,65.3,-2.76),(110.8,64,-.9)]),
 42:(132,102,28,[(95.45,65.4,.73),(84.9,73.5,-3.1)]),
 43:(116,91,34,[(94.95,65.35,-.25),(107,56.5,.45)]),
 44:(116,91,36,[(95.2,65.55,-2.7),(107.7,58.3,-1.1)])
}
def melody(im):
 z=notes(im)
 return np.c_[z.real,z.imag]

def voices(n,images,t):
 start,period,count,centres=bells[n]
 offset=[60,85.2,75,75][n-41]
 out=[round((start-offset)*100),period,count]
 cells=table([melody(im)for im in images])
 for w,(x,y,ang)in enumerate(centres):
  birth=start-offset+period*w
  t0=t-birth
  base=np.exp(1j*(ang+np.arange(count)*2*np.pi)/count)
  out.extend([round(x*128),round(y*128),round((ang%(2*np.pi))*10000)])
  for j in range(16):
   nominal=.2+j*.22
   heading=np.exp(1j*np.deg2rad(10.5*j)*(1-2*w))
   i=np.where((t0>40)&(t0<min(174,22+176/nominal)))[0][::3]
   slope,shift=np.mgrid[-.022:.023:.004,-3.5:3.6:.25].reshape(2,-1)
   d=(nominal+slope[:,None])*(t0[i]-shift[:,None]-j)
   z=x+1j*y+base*(33+d[:,:,None]*heading)
   err=abs(nearest(cells,i[:,None],z)-z)
   visible=(z.real>2)&(z.real<190)&(z.imag>14)&(z.imag<220)
   support=((np.maximum(0,1-(err/2.45)**2)-.08)*visible).sum((1,2))
   best=(support-80*abs(slope)-1*abs(shift)).argmax()
   out.extend([round((4+j+shift[best])*100),round((nominal+slope[best])*10000)])
 return out
