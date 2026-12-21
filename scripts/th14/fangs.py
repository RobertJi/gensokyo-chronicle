"""For each slow needle, fit the outgoing line at the source timestamps,
then intersect it with a moving cone around the fast red burst."""
import numpy as np
import cv2 as cv
from measure import peaks
from braids import trace
from scales import table,nearest

def tooth(im,red=False):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 m=(r>b+16)&(r>184)&(v>204) if red else (b>r+9)&(b>g+17)&(w>109)&(v>156)&(b>124)
 return (x+1j*y)[m&(y>14)&(d>47)]

def directions(im):
 z=np.r_[tooth(im),tooth(im,True)]
 return np.c_[z.real,z.imag]

def lines(observations,t,limit=7,smin=1.63,smax=2.31):
 for samples in trace(0,observations,lambda *p:1):
  if len(samples)<limit:continue
  i,x,y,_=np.array(samples).T
  z=x+1j*y
  u=t[i.astype(int)]
  v,q=np.polyfit(u,z,1)
  if not smin<abs(v)<smax or np.std(z-u*v)>1.55:continue
  yield (u[0],u[-1],q,v)

def projections(obs,t):
 cells=table([row[:,:2]for row in obs])
 t0,t1,z,v=np.array(list(lines(obs,t))).T
 t0=t0.real;t1=t1.real
 h=((t0+t1)*.5)[:,None]
 i=np.searchsorted(t,h+np.arange(-62,63)).clip(0,len(t)-1)
 dt=t[i]-h
 m=z[:,None]+v[:,None]*h
 u=(1.99*v/abs(v))[:,None]
 for cut in (3.7,3.5,3.2,2.9,2.7,2.6):
  xy=m+u*dt
  err=nearest(cells,i,xy)-xy
  w=np.maximum(0,1-abs(err/cut)**2)*np.exp(-np.maximum(0,abs(dt)-(t1-t0)[:,None]/2)/14)
  d=w.sum(1,keepdims=True)+.005
  c=(w*dt).sum(1,keepdims=True)/d
  du=(w*(dt-c)*err).sum(1,keepdims=True)/((w*(dt-c)**2).sum(1,keepdims=True)+.03)
  u+=du
  u*=np.clip(abs(u),1.95,2.025)/abs(u)
  m+=(w*err).sum(1,keepdims=True)/d-c*du
 w=(abs(err)<2.2)
 score=w.sum(1)
 # Follow the same needle across short holes in its visibility.
 keep=np.zeros_like(w)
 for shift in range(63):
  for col in [62-shift,62+shift]:
   ok=(abs(dt[:,col])<=(t1-t0)/2+6)|keep[:,max(0,col-5):col+6].any(1)
   keep[:,col]=w[:,col]&ok
 arrival=np.min(np.where(keep,t[i],1e4),axis=1)
 return arrival,(m-u*h)[:,0],u[:,0],score

def teeth(n,images,t):
 obs=[]
 for im in images:
  z=tooth(im)
  obs.append(np.pad(np.c_[z.real,z.imag],((0,0),(0,7))))
 arrival,z,u,score=projections(obs,t)
 z-=96+70j
 start=34
 cadence=75 if n==27 else 74
 angles=[-35,40,74,113]if n==27 else[0,132,107,54]
 speed=2.97 if n==27 else 3.62
 rows=[]
 seen=[]
 for l in np.argsort(-score):
  if arrival[l]>=t[-1]-3:continue
  if any(abs(z[l]-z[k]+(u[l]-u[k])*arrival[l])+30*abs(u[l]-u[k])<4 for k in seen):continue
  seen.append(l)
  e=arrival[l]-start
  j=int(np.clip(e//cadence,0,3))
  h=np.arange(0,51,.5)
  best=None
  for i in range(max(0,j-1),j+1):
   birth=start+i*cadence
   p=z[l]+u[l]*(birth+h)
   axis=p*np.exp(-1j*np.deg2rad(angles[i]))
   radius=axis.real
   delta=e-cadence*i-h
   cost=np.maximum(0,abs(axis.imag)-.31*abs(radius))**2+(.32*axis.imag)**2
   cost+=np.maximum(0,-radius)**2+np.maximum(0,radius-speed*h-12)**2+np.maximum(0,speed*(h-33)-radius)**2
   cost+=.064*delta**2+16*np.minimum(0,delta)**2
   k=cost.argmin()
   row=(cost[k],i,h[k],p[k],u[l])
   if best is None or row[0]<best[0]:best=row
  penalty,j,age,p,v=best
  if penalty>610 or abs(p)>128:continue
  rows.append((j,age,p,v))
 out=[start,cadence]
 for j,angle in enumerate(angles[:3]):
  rays=[(h,q,v)for i,h,q,v in rows if i==j]
  out.extend([angle+180,len(rays)])
  for h,q,v in rays:
   out.extend([round(2*h),round(128*(q.real+144)),round(128*(q.imag+144)),round((v.real+3)*8192),round((v.imag+3)*8192)])
 return out
