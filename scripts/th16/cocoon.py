import cv2 as cv
import numpy as np
from measure import peaks
def jade(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 y,x=np.where((g>197)&(g>r+19)&(g>b+15)&(b>118))
 return x+.5+1j*(y+.5)
def candle(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+21)&(r>b+25)&(r>192)&(v>203)&(d>59)&(g>184)]
from rain import straight
from scipy.interpolate import CubicSpline
from scipy.ndimage import map_coordinates,gaussian_filter1d

# Rotate each observed point back to the travelling source's frame.
# The opposite fan washes out, leaving a single narrow centreline.
def spine(im):
 z=np.array([77+22j,80+0j,77-30j,62-58j,35-77j,14-80j,-10-71j,-26-50j,-31-20j,-27+11j,-12+45j,12+70j,36+83j,63+86j,91+80j,119+66j])
 s=np.linspace(0,426,427)
 for _ in range(7):
  l=np.r_[0,np.cumsum(abs(np.diff(z)))]
  z=CubicSpline(l,z)(s)
  n=1j*np.gradient(z);n/=abs(n)
  x=np.arange(-5,5.1,.25)[:,None]
  p=z+x*n
  w=map_coordinates(im,[p.imag+149.5,p.real+149.5],order=1)
  w=(w-np.percentile(w,5,axis=0)).clip(0)**2
  off=(w*x).sum(0)/(w.sum(0)+1)
  z+=n*gaussian_filter1d(off,3)*.75
 return z

def cocoon(n,images,t):
 im=np.zeros((300,300),'f')
 for k in np.where(t>=160)[0]:
  z=(jade(images[k])-96.1-112.1j)*np.exp(-1j*np.radians((t[k]-10)*2-90))
  np.add.at(im,((z.imag+150).astype(int),(z.real+150).astype(int)),1)
 z=spine(cv.blur(im,(3,3)))[::10]
 yield from np.rint(200*(np.r_[z.real,z.imag]+150))
 # Yellow beads travel inward. They do not rotate with the fan.
 obs=[candle(q)for q in images]
 seen=set()
 for p,v,j in straight(obs,t,.95,1.05,lag=20,extra=lambda v:True):
  u=v/abs(v); b=p+(v-u)*np.mean(t[j])
  i=round(((96.1+112.1j-b).real*u.real+(96.1+112.1j-b).imag*u.imag-237)/15)
  start=157+15*i
  q=b+start*u
  if i<0 or i in seen or abs(abs(q-96-112j)-80)>4:continue
  seen.add(i)
  yield from (i,round(q.real*250),round(q.imag*250),round((np.angle(u)+np.pi)*10000))

def jadeWall(n,im):
 z=np.r_[jade(im)[::6],candle(im)]
 return np.c_[z.real,z.imag]
