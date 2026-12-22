import numpy as np
import cv2 as cv
from measure import peaks
def frostPoints(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(b>165)&(b>r+8)&(g<b-15)&(v>182)&(w>182)&(d>42)]
from scales import table,nearest
from scipy.optimize import least_squares
def length(q,r,g,v):
 h=np.clip(q,0,v/g)
 return r+g*h*(q-h*.5)
def refine(cells,t,param,count):
 i=np.where((t>param[2]+4)&(t<param[2]+60))[0][:,None]
 angles=np.arange(count)[None,:]*360/count
 def predict(v):
  x,y,s,phi,r,g,speed=v
  return x+1j*y+np.exp(1j*np.deg2rad(angles+phi))*length(t[i]-s,r,g,speed)
 for k in range(4):
  z=predict(param)
  near=nearest(cells,i,z)
  ok=abs(z-near)<(7 if k<3 else 4)
  def err(p):
   e=(predict(p)-near)[ok]
   return np.r_[e.real,e.imag,(p[4]-24)*55,(p[5]-param[5])*2000,(p[6]-param[6])*150]
  param=least_squares(err,param,loss='soft_l1',max_nfev=12,bounds=([-100,-100,-20,-600,19,.04,2.4],[300,300,500,600,30,.25,5.4])).x
 ok=(abs(z-near)<2.8)&(z.imag>12)&(z.imag<219)
 keep=(z.real>2)&(z.real<190)&(z.imag>12)&(z.imag<219)
 return np.r_[param,ok.sum()/max(keep.sum(),1)]
def ring(cells,t,c,s,count,g,speed,delta=4):
 i=np.where((t>s+10)&(t<s+46))[0][::6]
 dirs=np.exp(1j*np.deg2rad(np.arange(0,360/count,1.5)[:,None]+np.arange(count)[None,:]*360/count))
 offsets=np.arange(-delta,delta+.1,2)
 seeds=c+(offsets[:,None]+1j*offsets).ravel()
 q=length(t[i]-s,24,g,speed)
 z=seeds[:,None,None,None]+dirs[None,:,:,None]*q
 dis=abs(nearest(cells,i,z)-z)
 score=(1-(dis/4.3)**2).clip(0,1).sum((2,3))
 j,k=np.unravel_index(score.argmax(),score.shape)
 return refine(cells,t,[seeds[j].real,seeds[j].imag,s,k*1.5,24,g,speed],count)

def crystalXY(n,im):
 z=frostPoints(im)
 return np.c_[z.real,z.imag]
def crystals(n,images,t):
 obs=[frostPoints(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 v=[2.97,2.97,3.46,3.96][n-95]
 gap=[5,5,4.5,4][n-95]

 for s in np.arange(0,t[-1]+1,gap):
  c=96.25+64.75j+min(47.6,9.5+s*.316)*np.exp(1j*np.deg2rad(122+s))
  if s+14<t[-1]:
   x,y,start,a,r,g,speed,score=ring(cells,t,c,s,5 if n==95 else 11,v/[31,30.75,30.45,30.45][n-95],v)
   valid=abs(x+1j*y-c)<4 and abs(start-s)<gap*.58 and score>.34
  else:valid=False
  if not valid:
   x,y=c.real,c.imag
   start=s;a=s*91.314%32
  else:
   # Refine the acceleration epoch after solving the spoke angle.
   count=5 if n==95 else 11
   ways=np.exp(1j*np.deg2rad(a+np.arange(count)*360/count))
   i=np.flatnonzero((t>s+3)&(t<s+66))[:,None]
   g=v/[31,30.75,30.45,30.45][n-95]
   for _ in range(3):
    h=t[i]-start
    z=x+y*1j+ways*length(h,24,g,v)
    dr=(nearest(cells,i,z)-z)/ways
    rate=np.where(abs(dr)<3.4,np.minimum(v,h*g),0)
    start-=np.clip(np.sum(dr.real*rate)/(1+(rate**2).sum()),-.35,.35)
  yield from np.rint([100*x,100*y,100*(start+8),500*(a%72)])
