import numpy as np
from measure import peaks
def color(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 p=x+1j*y
 m=(w>158)&(d>38)&(y>10)
 return p[m&(r>g+15)&(r>b+9)],p[m&(b>r+8)&(b>g+13)],p[m&(r>b+16)&(g>b+15)&(g>r-14)]

from scales import table,nearest
def noteXY(im):
 z=np.hstack(color(im));return np.c_[z.real,z.imag]
def lady(images,t):
 obs=[color(im)for im in images]
 out=[]
 for i,(col,h,theta)in enumerate([(0,5.8,0),(1,109.2,-18),(2,206.8,10),(2,287.2,-4)]):
  zs=[row[col]for row in obs]
  cells=table([np.c_[z.real,z.imag]for z in zs])
  right=i%2
  grid=np.arange(-1.2,1.21,.1)
  offsets=np.arange(-2,2.1,.2)
  dh,da=np.meshgrid(grid,offsets)
  score=np.zeros_like(dh)
  for j in range(16):
   start=h+23*j
   ii=np.where((t>start+6)&(t<start+133))[0]
   if not len(ii):continue
   for edge in [0,1]:
    x=4+184*right;y=224*edge
    for k in range(-2,5):
     angle=theta-4*j+k*45+90*right-90*edge
     z=x+1j*y+2*(t[ii,None]-start-dh.ravel())*np.exp(1j*np.deg2rad(angle+da.ravel()))
     z=z.reshape(len(ii),-1)
     err=abs(nearest(cells,ii[:,None],z)-z)
     score+=np.maximum(0,1-(err/2.1)**2).sum(0).reshape(dh.shape)
  index=score.argmax()
  out.extend([round(100*(h+dh.ravel()[index])),round(100*(theta+da.ravel()[index]+45))])
 return out
