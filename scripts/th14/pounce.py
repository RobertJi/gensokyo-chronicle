import numpy as np
import cv2 as cv
from stars import star
from measure import peaks

def orbs(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 m=(w>191)&(v>207)&(d>36)&(y>14)
 q=cv.blur(im.astype('f'),(10,10))
 b,g,r=q[y[m].astype(int),x[m].astype(int)].T
 p=(x+1j*y)[m]
 return p[(b-g>14)&(r-g>18)],p[(r-b>26)&(r-g>21)]
def purple(im):return orbs(im)[0]
def sparks(im):return orbs(im)[1]

from howl import straight
from scales import table,nearest

def groups(im):
 a,b=orbs(im)
 z=np.r_[a,b,star(im)]
 return np.c_[z.real,z.imag]

def ring(n,j):
 k=n-37
 base=(160+48j,40+128j)[j]
 theta=([-3,4,-8,-14],[-10,-22,-7,20])[j][k]
 angle=np.deg2rad(theta-(14 if n<39 else 21)+45*np.arange(8))
 return base+(43 if n<39 else 47)*np.exp(1j*angle)

def cloud(n,t,obs):
 red=table([np.c_[z.real,z.imag]for z in obs])
 for j in range(2):
  start=(60 if n<39 else 53)+j*[65,65,60,52][n-37]
  z,v=straight(red,obs,t-start+60,.78,3.5)
  seed=ring(n,j)
  yield start,seed,z-12*v,v


def pounce(n,images,t):
 rng=np.random.default_rng(n)
 both=[orbs(im)for im in images]
 obs=[p[1]for p in both]
 out=[]
 for j,(s,ring0,z,v)in enumerate(cloud(n,t-15,obs)):
  offset=[[0,-6],[-3,-6],[-1,-2],[3,-6]][n-37][j]
  z=z+offset*v
  mismatch=abs(z[:,None]-ring0)
  count=[8,12,20,20][n-37]
  out.extend([s+offset,count])
  for k,seed in enumerate(ring0):
   m=np.where((mismatch.argmin(1)==k)&(mismatch[:,k]<15))[0][:count]
   origin=z[m].mean()if len(m)>2 else seed
   out.extend([round(128*(origin.real+80)),round(128*(origin.imag+80))])
   for i in range(count):
    if i<len(m):
     h=m[i];p=z[h];u=v[h]
    else:
     p=origin
     a=rng.uniform(0,2*np.pi)
     u=rng.uniform(1,2.35)*np.exp(1j*a)if n<39 else rng.uniform(1.5,3)*np.exp(1j*a)
    out.extend([round((p.real+80)*128),round((p.imag+80)*128),round((u.real+4)*4096),round((u.imag+4)*4096)])
 obs=[p[0]for p in both]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 t0=[303,301,230,190][n-37]+15
 z,v=straight(cells,obs,t-t0+50,.45,1.5)
 x=(z-96-112j)/v
 k=(abs(x.imag*v)<6)&(abs(x.real-22)<26)
 a=np.angle(v[k]);speed=abs(v[k]);birth=22-x.real[k]
 # Project in polar coordinates to recover the slower rays that
 # remain within the bright centre during the first few frames.
 angle,vel,delay=np.mgrid[-180:180:2,.52:1.4:.055,-9:19:6].reshape(3,-1)
 motion=np.exp(1j*np.deg2rad(angle))*vel
 ix=np.where((t>t0+15)&(t<t0+104))[0][::2]
 q=96+112j+motion[:,None]*(t[ix]-t0-delay[:,None])
 dm=nearest(cells,ix,q)-q
 votes=np.maximum(0,1-abs(dm/2.8)**2).sum(1)
 limit=[53,79,111,125][n-37]
 for i in votes.argsort()[::-1]:
  if len(a)>=limit:break
  u=speed*np.exp(1j*a)
  delta=abs(u*(52-birth)-motion[i]*(52-delay[i]))+35*abs(u-motion[i])
  if (delta<9).any():continue
  a=np.r_[a,np.deg2rad(angle[i])];speed=np.r_[speed,vel[i]];birth=np.r_[birth,delay[i]]
 out.extend([t0,len(a)])
 out.extend(np.round(np.c_[(a+np.pi)*10000,speed*8192,(birth+32)*128]).astype(int).ravel())
 return out
