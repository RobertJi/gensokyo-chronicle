"""Measure paired, staggered floor fans before and after the gravity switch."""
import numpy as np
from golem import orbs
from scales import table,nearest
X=[[3,18,31,47,68,84,110,123,140,161,178,190],[3,20,33,51,71,86.5,111,126,142,162,175.5,189],[3,14,34,52,65,87,107,125,144,155,176,190],[3,15,36,54.5,71.5,84,104.5,122,144.5,161,178,189]]


# Switch from constant radial acceleration to two increments of
# vertical acceleration separated by coasting at the apex.
def flight(params,t,angles):
 s,g,l,r,phase,step,b,a,coast,final=params
 x=np.array([l,r])
 u=np.exp(1j*np.radians(phase+angles*step-90))
 h=(t-s).clip(0)
 f=(h-b).clip(0)
 def gravity(q):
  v=q.clip(0,50)
  return v*(q-v*.5)
 y=a*gravity(f)+final*gravity(f-coast)
 return x[:,None,None]+220.6j+u[:,None]*g*(h*h-f*f)+1j*y

def refine(cells,t,i,params,angles):
 p=np.array(params,dtype=float)
 scale=np.array([1.5,.00021,1.8,1.8,1.1,.5,1.8,.0012,4,.001])
 def model(r):return flight(r,t[i],angles)
 # Linearise around the jointly detected angles. Weak priors keep
 # short tracks near the edge from changing the fall on their own.
 for it in range(14):
  pred=model(p)
  dif=nearest(cells,i,pred)-pred
  w=np.exp(-.5*(abs(dif)/max(1.85,4.1-it*.25))**2)
  jac=np.stack([((model(p+v)-pred)*w).ravel()*100 for v in np.diag(scale*.01)],axis=1)
  y=(dif*w).ravel()
  A=np.vstack([jac.real,jac.imag,np.eye(len(scale))*6])
  z=np.r_[y.real,y.imag,(params-p)/scale*6]
  p+=scale*np.linalg.lstsq(A,z,rcond=None)[0].clip(-1,1)
 return p

def turn(cells,t,params,ang):
 # Test late positions independently. Near the very top a 1-tick
 # change in the first impulse is amplified over the whole descent.
 i=np.where((t>params[0]+110)&(t<params[0]+410))[0][::2]
 if len(i)<19:return params
 s,g,l,r,phase,step,b,a,coast,final=params
 h=(t[i]-s).clip(0)
 u=np.exp(1j*np.radians(phase+ang*step-90))
 u=(np.array([l,r])[:,None,None]+220.6j,u[:,None])
 def gravity(q):
  v=q.clip(0,50)
  return v*(q-v*.5)
 best=-1
 out=params.copy()
 for delta in range(-4,5):
  pivot=b+delta
  f=(h-pivot).clip(0)
  A=a+.0004*np.arange(-9,10)[:,None,None]
  C=coast+np.arange(-12,15,2)[:,None]
  y=A*gravity(f)+final*gravity(f-C)
  xy=u[0]+u[1]*g*(h*h-f*f)
  p=xy[:,:,None,None,:]+1j*y
  err=abs(nearest(cells,i,p)-p)
  score=np.exp(-(err/3.4)**2).sum((0,1,4))-.18*(C.T-coast)**2-2*delta**2
  if score.max()>best:
   best=score.max()
   l,r=np.unravel_index(score.argmax(),score.shape)
   out[6:9]=pivot,A[l,0,0],C[r,0]
 return out

def fireXY(n,im):
 # Include lights in the lower border that have not opened yet.
 return orbs(n,im)

def flames(n,images,t):
 k=n-43
 count=k+3
 obs=[fireXY(n,im)for im in images]
 cells=table(obs)
 result=[]
 period=[143.4,143,121,105][k]
 for cycle in range([3,3,4,4][k]):
  base=cycle*period+[41,65,36.25,22][k]
  bottom=np.concatenate([p[p[:,1]>217,0]for p,time in zip(obs,t) if base-19<time<base+7])
  for j in range(6):
   x=np.array(X[k],dtype=float)[[j,11-j]]
   for side in range(2):
    near=bottom[abs(bottom-x[side])<7]
    if len(near)>4:x[side]=np.median(near)
   if j==0:x=np.array([-.5,192.5])
   s=base+j*4.5
   step=[46,22.7,22.6,16.65][k]
   ang=np.arange(count)-.5*(count-1)
   i=np.where((t>s+21)&(t<s+109))[0][::2]
   gs=np.arange(.0088,.0129,.0001)
   offsets=np.arange(-4,4.1,.5) if k else np.array([0])
   u=np.exp(1j*np.radians(ang[None,:]*step+offsets[:,None]-90))
   p=x[:,None,None,None,None]+220.6j+u[:,None,:,None]*gs[:,None,None]*(t[i]-s)**2
   err=abs(nearest(cells,i,p)-p)
   scores=np.exp(-(err/3)**2).sum((0,3,4))
   a,b=np.unravel_index(scores.argmax(),scores.shape)
   phase,g=offsets[a],gs[b]
   if scores.max()<26:g=.0107;phase=0
   b=[113,113,104,110][k]+j*.78
   acc=.04 if k<2 else .0425
   coast=[110,110,110,110][k]
   params=[s,g,x[0],x[1],phase,step,b,acc,coast,acc]
   i=np.where((t>s+10)&(t<s+162))[0]
   if scores.max()>23 and len(i):
    params=refine(cells,t,i,params,ang)
    params=turn(cells,t,params,ang)
    i=np.where((t>s+9)&(t<s+398))[0]
    params=refine(cells,t,i,params,ang)
   result.extend(np.rint((params+np.array([0,0,16,0,20,0,0,0,0,0]))*[64,3000000,64,64,256,256,64,1000000,64,1000000]))
 return result
