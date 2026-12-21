"""Measure double eye beams and the blue balls that arc up and turn.
Intersect pairs of observations under the constant acceleration model.
Refine against every time sample and suppress duplicate trajectories."""
import numpy as np
import cv2 as cv
from measure import peaks
from scales import table,nearest
from flying import redlight

def orbs(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 m=(b>170)&(b>r+16)&(b>g+17)&(v>197)&(w>193)&(d>47)&(y>13)
 return (x+1j*y)[m]


def picks(im):
 z=orbs(im)
 return np.r_[np.c_[z.real,z.imag],redlight(im)[::3]]

bases=[(96,28),(38,48),(154,48),(18,116),(174,116),(58,36),(134,36),(72,34),(120,34)]
def split(n):
 p=bases[:3+2*(n-19)]
 if n==22:p=p[:5]+[(57,36),(135,36),(72,34),(120,34)]
 return np.array([complex(x,y) for x,y in p])
def glows(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 edge=cv.dilate(r-g,np.ones((5,5),'f'))
 return np.clip((r-194)/54,0,1)*np.clip((g-110)/100,0,1)*np.clip((edge-44)/53,0,1)

def laser(cells,t,p,birth,speed=3.14,length=58):
 ids=np.where((t>birth+1)&(t<birth+71))[0]
 r=np.arange(9,219,2)
 tx=t[ids]
 angles=np.arange(.34,2.81,.009)
 z=p+np.exp(1j*angles[:,None,None])*(r[:,None]+np.array([-4j,4j]))
 x,y=z.real.astype(int),z.imag.astype(int)
 valid=(x>=0)&(x<192)&(y>=0)&(y<224)
 w=(cells[ids[:,None,None,None],y.clip(0,223),x.clip(0,191)]*valid).sum(3)
 delta=speed*(tx-birth)[:,None]-r
 mask=1.*((delta>=0)&(delta<=length))-.6*((delta>=-23)&(delta<=length+17))
 vote=(w*mask[:,None,:]).sum((0,2))
 i=vote.argmax()
 return angles[i],vote[i],w[:,i,:],tx,r


def curves(cells,obs,t,p):
 age=t
 b=np.minimum(age,60)**2/120+np.maximum(0,age-60)
 a=age-b
 us=[];vs=[]
 for i in np.where((age>22)&(age<66))[0][::3]:
  q=obs[i]-p
  q=q[abs(q)<53,None]
  for k in np.where((age>max(61,age[i]+26))&(age<164))[0][::8]:
   r=obs[k]-p
   det=a[i]*b[k]-b[i]*a[k]
   u=(b[k]*q-b[i]*r)/det
   v=(a[i]*r-a[k]*q)/det
   m=(abs(u)>.52)&(abs(u)<1.46)&(abs(v)>.58)&(abs(v)<1.52)&(v.imag>-.29)&(u.imag<-.28)
   us.extend(u[m]);vs.extend(v[m])
 u=np.array(us);v=np.array(vs)
 i=np.where((age>9)&(age<177))[0][::3]
 # Score, deduplicate, then refine a bounded number of hypotheses.
 a0,b0=a[i],b[i]
 def compare(u,v):
  xy=p+u[:,None]*a0+v[:,None]*b0
  err=abs(nearest(cells,i,xy)-xy)
  return (np.maximum(0,1-(err/3.2)**2)).sum(1)
 s=compare(u,v);r=s.argsort()[::-1]
 take=[];bins=set()
 for j in r:
  key=(round(u[j].real*8),round(u[j].imag*8),round(v[j].real*10),round(v[j].imag*10))
  if key not in bins:take.append(j);bins.add(key)
  if len(take)==380:break
 u,v=u[take],v[take]
 i=np.where((age>6)&(age<178))[0];a0,b0=a[i],b[i]
 for cut in (4,3.8,3.5,3.1,3.,2.8,2.65):
  xy=p+u[:,None]*a0+v[:,None]*b0
  err=nearest(cells,i,xy)-xy
  w=np.maximum(0,1-abs(err/cut)**2)
  h=(w*a0*a0).sum(1)+50;k=(w*b0*b0).sum(1)+60;l=(w*a0*b0).sum(1)
  left=(w*a0*err).sum(1);right=(w*b0*err).sum(1)
  u+=(k*left-l*right)/(h*k-l*l)
  v+=(h*right-l*left)/(h*k-l*l)
 s=compare(u,v)
 take=[]
 for j in s.argsort()[::-1]:
  if np.any(abs(30*(u[take]-u[j])+70*(v[take]-v[j]))+abs(26*(u[take]-u[j])+9*(v[take]-v[j]))<9):continue
  take.append(j)
  if len(take)==15:break
 return u[take],v[take]

def multiples(n,images,t):
 obs=[orbs(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 light=np.array([glows(im)for im in images])
 launch=[31,35,33,34][n-19]
 result=[launch]
 for j,p in enumerate(split(n)):
  result.extend([int(p.real),int(p.imag)])
  for w in range(4):
   angle,*_=laser(light,t,p,launch+50.5*w-2,3.,58)
   if n==19 and w==3:angle=np.angle(96+194j-p)
   if n==20 and j>=3 and w>=1:
    angle=np.angle([25+193j,90+209j,160+179j,65+195j][w]-p)
   result.append(round(angle*10000))
  u,v=curves(cells,obs,t-launch-9,p)
  assert len(v)==15
  result.extend(np.round((np.c_[u.real,u.imag,v.real,v.imag]+2)*10000).astype(int).flatten())
 return result
