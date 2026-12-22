"""Separate the three-speed turns from overlapping rings. Ring centres
are measured in the negative space, never by tracking individual flashes."""
import cv2 as cv
import numpy as np
from measure import peaks
from scipy.optimize import least_squares
from scales import table,nearest

def amethyst(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 m=(b>125)&(g<147)&(b>g+30)&(r>g+22)&(v>153)&(w>153)&(d>64)
 return (x+1j*y)[m]

def donut(im):
 b=(im.min(axis=2)>219).astype('f')
 y,x=np.indices((41,41))-20
 r=abs(x+1j*y)
 core=(r>8)&(r<17);gap=r<6;edge=r>18
 score=cv.filter2D(b,-1,core.astype('f')/core.sum()-.62*gap/gap.sum()-.27*edge/edge.sum(),borderType=cv.BORDER_CONSTANT)
 v,u=np.where((score==cv.dilate(score,np.ones((17,17),'uint8')))&(score>.37))
 return u+.5+1j*(v+.5)

def anarchyXY(n,im):
 # No resolved centres inside the overexposed rings. Count purple tips only.
 z=amethyst(im)
 z=z[(z.imag>12)&(z.imag<218)]
 return np.c_[z.real,z.imag]

def core(t):
 a=np.radians(t-96)
 return (96.2-80*np.sin(a)+1j*(112.2+96*np.cos(a)))

def vel(d):
 return .0375*np.clip(d-60,0,40)**2+3*np.maximum(0,d-100)

def ring(obs,n):
 h=296+n*20
 z0=core(h+2)
 pairs=[(i,z-z0) for i in range(74,176) if h+i<len(obs) for z in obs[h+i] if abs(abs(z-z0)-vel(i))<5.5]
 if len(pairs)<3:return -1,0,0
 u,z=map(np.array,zip(*pairs))
 a=np.angle(z,deg=True)
 w=(abs(z)>22)
 hist=np.sum(abs((a[:,None]-np.arange(360)+180)%360-180)<3,axis=0,where=w[:,None])
 b=hist.argmax()
 d=abs((a-b+180)%360-180)
 i=(d<4)&w
 if not i.any():return -1,0,0
 return np.angle(np.sum(z[i]),deg=True),i.sum(),np.median((abs(z)-vel(u))[i])

def orbit(h):
 t=np.maximum(h+3.75,0)
 a=np.radians(np.minimum(t,200)**2*.0025+np.maximum(0,t-200))
 return 96.2-80*np.sin(a)+1j*(112.2+96*np.cos(a))

def anarchy(n,images,t):
 t=t-9
 cells=table([anarchyXY(n,im)for im in images])
 for start,stop in [(-3.75,294),(298.25,575)]:
  j=np.arange(int((stop-start)/2.5))
  i=np.searchsorted(t,start+j[:,None]*2.5+np.arange(5,126,2)[None,:])
  j,k=np.where((i<len(t))&(t[np.minimum(i,len(t)-1)]<stop))
  i=i[j,k]
  s=np.array([2,2.5,3])[:,None]
  def error(x):
   shift,rate,correction=x
   h=start+shift+j*2.5
   d=10+s*(t[i]-h)
   z=orbit(h+correction)+d*np.exp(-1j*np.radians(90+rate*j))
   return np.minimum(3.8,abs(z-nearest(cells,i,z))).ravel()
  fit=least_squares(error,[0,9.45,0],diff_step=.000001,loss='cauchy',f_scale=1.5,max_nfev=20)
  shift,rate,correction=fit.x
  yield from (round((shift+2)*10000),round((rate-9)*60000),round((correction+3)*10000))
 obs=[donut(im) for im in images[9:]]
 for j in range(10):
  angle,count,_=ring(obs,j)
  assert count>=8
  yield round((angle%360)*160)
