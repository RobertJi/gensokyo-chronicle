"""Two independently moving origins, two paired laser bursts and a
longer series of seals. Estimate both groups of seals separately."""
import numpy as np
from fans import markers,paper,teal
from scales import table,nearest
C=[[52.5+72j,113.5+68j],[54.5+55j,139+54j],[50+58j,142.5+61.5j],[49+67.5j,138.8+53.9j]]
N=[[9,13],[12,19],[19,29],[19,29]]
def duet(n,im):return np.vstack((markers(47,im),markers(51,im)))

def measure(k,side,images,t):
 c=C[k][side];count=N[k][side]
 speed=[2,2,2.5,3][k]
 if side:
  base=[[107,8],[121.4,10.3],[107,-1.2],[85,-3.1]][k]
  T=[35,35,34,34][k]
  seed=[base[0],10,T,[43.4,43.4,52,60.4][k],T+.8,30,[30.7,30.7,38,46][k],2.5,base[1],2,-30,30,c.real,c.imag]
 else:
  base=[[105,14.8],[121,4.7],[106,-1.2],[85,-2.55]][k]
  seed=[base[0],10,34,32,0,30,0,speed,base[1],2,4,-.69,c.real,c.imag]
 seed=np.array(seed,dtype=float)
 scale=np.array([1,.08,1,1,1,1,1,.05,1,.12,1,1 if side else .02,1,1])
 obs=[paper(im,not side) for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 u=np.exp(2j*np.pi*np.arange(count)/count)
 def points(par,j,i):
  start,dt,up,rise,pause,leg,run,v,angle,step,tilt,rate,x,y=par
  h=t[i]-start-j*dt
  if side:
   r=(h/up).clip(0,1);s=((h-pause)/leg).clip(0,1)
   p=rise*r*(2-r)+run*s*(2-s)*np.exp(1j*np.radians(tilt))+(h-pause-leg).clip(0)*v*np.exp(1j*np.radians(rate))
  else:p=h*(v+pause*h/10000)*np.exp(1j*np.radians(rate*h+tilt*(1-np.exp(-h/10))))
  return x+1j*y+(p*np.exp(1j*np.radians(angle+step*j)))[:,None]*u
 cur=seed.copy()
 for it in range(18):
  age=t-cur[0]-cur[1]*np.arange(11)[:,None]
  j,i=np.where((age>6)&(age<min(124,36+6*it)))
  z=points(cur,j,i)
  d=nearest(cells,i[:,None],z)-z
  w=np.exp(-.5*(abs(d)/max(1.5,3.5-.16*it))**2)
  jac=np.stack([((points(cur+e,j,i)-z)*w).ravel()*200 for e in np.diag(scale*.005)],axis=1)
  y=(w*d).ravel()
  delta=np.linalg.lstsq(np.vstack((jac.real,jac.imag,10*np.eye(len(cur)))),np.r_[y.real,y.imag,(seed-cur)/scale*10],rcond=None)[0]
  cur+=scale*delta.clip(-1,1)
 a=np.arange(14)[:,None]
 age=t-cur[0]-cur[1]*a
 j,i=np.where((age>8)&(age<50))
 z=points(cur,j,i)
 hits=(abs(nearest(cells,i[:,None],z)-z)<2.5).mean(1)
 votes=np.bincount(j,hits,minlength=14)/np.maximum(1,np.bincount(j,minlength=14))
 return cur,votes

def concert(n,images,t):
 out=[]
 for side in (0,1):
  p,votes=measure(n-67,side,images,t)
  if not side:p[6]=0
  out.extend(np.rint((p+[0,0,0,0,5,0,0,0,30,5,45,45,0,0])*[250,1000,500,500,500,500,500,5000,500,500,500,500,100,100]))
 return out
