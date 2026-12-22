"""Calibrate the parked sheet in polar coordinates, then measure its curl.
The fit uses a shared acceleration law and sparse launch parameters."""
import numpy as np
import cv2 as cv
from scipy.ndimage import maximum_filter
from scales import table,nearest
def squares(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 y=np.minimum(g,r)
 diff=cv.blur(y,(7,7))-cv.GaussianBlur(y,(3,3),.65)
 m=cv.blur(((y>180)&(b<211)&(y-b>21)).astype('float32'),(7,7))
 score=diff+m*135
 v,u=np.where((score==cv.dilate(score,np.ones((5,5),'uint8')))&(m>.38)&(score>94))
 return u+.5+1j*(v+.5)

def yellow(n,im):
 z=squares(im)
 z=z[(z.imag>11)&(z.imag<220)]
 return np.c_[z.real,z.imag]
def path(h,w,span):
 t=np.clip(h,0,span)
 a=2.4/span
 f=w*(1j*np.pi/180)
 u=np.exp(t*f)
 return (.1-a/f)*(u-1)/f+a*t*u/f+np.maximum(h-span,0)*u*2.5+np.minimum(h,0)*.1
def support(n,images,t,par):
 q,ang,u,m=par
 k=n-35
 h=t[None,:]-q[:,None]-3.8-60
 p=(q[:,None]*(.8 if n==35 else 1)+6+path(h,u[:,None],m[:,None]))*np.exp(1j*ang[:,None])+96.25+56.25j
 b,g,r=images.astype('int16').transpose(3,0,1,2)
 y=(r-b>25)&(g>165)&(r>178)
 blurred=np.array([cv.blur(x.astype('float32'),(6,6)) for x in y])
 yes=blurred[np.arange(len(t)),p.imag.astype(int).clip(0,223),p.real.astype(int).clip(0,191)]
 valid=(p.imag>9)&(p.real<190)&(p.real>3)&(p.imag<218)
 def part(t1,t2):
  ok=valid&(h>=t1)&(h<t2)
  return ((yes*ok).sum(1)+1)/(ok.sum(1)+2)
 return part(-53,6),part(6,47),part(47,86)

def scrolls(n,images,t):
 k=n-35
 v=.8 if not k else 1.
 delay=[3.75,4.,3.8,3.6][k]
 cells=table([yellow(n,im) for im in images])
 c=96.25+56.25j
 stop=[66,74,98,98][k]
 # Vote for the same drifting centre over successive frames. Refine
 # the motion after release with a second, independent set of samples.
 def tip(q,phi,u,span,ages):
  s=delay+q
  j=np.rint((s[:,None]+ages)/t[1]).astype(int).clip(0,len(t)-1)
  h=t[j]-s[:,None]-60
  z=(q[:,None]*v+6+path(h,u[:,None],span[:,None]))*np.exp(1j*phi[:,None])
  return j,z+c
 def vote(q,a,u,m,ages):
  j,z=tip(q,a,u,m,ages)
  b=nearest(cells,j,z)-z
  return np.clip(1-abs(b/2.2)**2,0,1).sum(1)
 phase=np.radians(np.arange(0,360,.75))
 age=np.arange(5,stop,.5)
 cost=[]
 for g in age:
  q=np.full_like(phase,g)
  cost.append(vote(q,phase,2.45-.016*q,65-.35*q,np.arange(5,81,3)))
 cost=np.array(cost)
 loc=maximum_filter(cost,size=(5,5),mode=('nearest','wrap'))
 x,y=np.where((loc==cost)&(cost>2.7))
 q=age[x];a=phase[y]
 sort=cost[x,y].argsort()[::-1]
 chosen=[]
 parked=(6+v*q)*np.exp(1j*a)
 for i in sort:
  if np.any(abs(parked[i]-parked[chosen])<4.55):continue
  chosen.append(i)
 q=q[chosen];a=a[chosen]
 # A moving front conceals some inner centres, particularly in Lunatic.
 # Estimate the unresolved launches from the outward radial distribution.
 rng=np.random.default_rng(n)
 want=np.array([234,280,630,650])[k]
 for edge in np.arange(10,stop+5,5):
  add=round(want*(min(edge,stop)-5)/(stop-5))-(q<edge).sum()
  if add<=0:continue
  xx=rng.uniform(edge-5,min(edge,stop),size=(add,12))
  aa=rng.uniform(-np.pi,np.pi,size=xx.shape)
  for group,angles in zip(xx,aa):
   dist=abs((6+v*group[:,None])*np.exp(1j*angles[:,None])-(6+v*q)*np.exp(1j*a))
   i=dist.min(1).argmax()
   q=np.r_[q,group[i]];a=np.r_[a,angles[i]]
 u=np.maximum(1,2.45-.016*q)
 m=np.maximum(25,65-.35*q)
 x0=np.array([q,a,u,m])
 ages=np.arange(61,148,2)
 def fit(par):
  q,a,u,m=par
  delta=(par-x0)/np.array([[1.25],[.036],[.34],[6.]])
  return vote(q,a,u,m,ages)+.4*vote(q,a,u,m,np.arange(7,60,4))-.72*(delta**2).sum(0)
 par=x0.copy()
 for side in [1,.5,.25]:
  for axis,step in [(3,3),(2,.12),(0,.7),(1,.015),(2,.09),(3,1.5)]:
   best=fit(par)
   src=par.copy()
   for i in [-1,1,-2,2]:
    cand=src.copy();cand[axis]+=i*step*side
    score=fit(cand)
    ok=score>best
    par[:,ok]=cand[:,ok];best[ok]=score[ok]
 # Remove spurious clusters in the gaps between touching squares.
 # Retain support at the rim, which may be out of frame while drifting.
 a1,a2,a3=support(n,images,t,par)
 strength=.64*a1+.3*a2+.06*a3
 q,a,u,m=par[:,strength>[.54,.50,.53,.53][k]]
 return np.rint(np.c_[q*256,(a%(2*np.pi))*8192,u*8192,m*256].ravel())
