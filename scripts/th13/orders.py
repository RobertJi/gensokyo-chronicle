"""Fit the seals released from the 17 beams. Trace short clean sections,
then fit through overlaps and assign the closest moving release front."""
import cv2 as cv
import numpy as np
def slips(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 l=np.minimum(np.minimum(b,g),r)*.69+.31*np.maximum(np.maximum(b,g),r)
 m=cv.blur(l,(7,7)); d=cv.blur(l,(3,3))
 q=(m-d)+1.4*(m-cv.blur(l,(11,11)))
 y,x=np.where((q==cv.dilate(q,np.ones((5,5),'f')))&(m>131)&(q>66)&(m-d>-20)&(d<211))
 return np.c_[x+.5,y+.5,cv.blur(b,(5,5))[y,x],cv.blur(g,(5,5))[y,x],cv.blur(r,(5,5))[y,x],m[y,x],d[y,x],q[y,x],l[y,x]]
from pathlib import Path
import sys
sys.path.append(str(Path(__file__).resolve().parents[1]/"th08"))
from braids import trace,join
def trackfast(obs,sorter=lambda p:0):
 return join(trace(0,[np.pad(a[:,:2],((0,0),(0,7))) if a.shape[1]<9 else a for a in obs],lambda n,t,p:sorter(p)))

from night import neighbours,fetch
def proposals(ts,k):
 rows=[]
 for row in ts:
  p=np.array(row)
  for s in range(0,len(p)-12,17):
   f,x,y,_=p[s:s+44].T
   t=f*k;z=x+1j*y
   q=t-t.mean()
   v=q@z/(q@q)
   if abs(abs(v)-.6)>.115:continue
   r=z.mean()-v*q.mean()
   if np.median(abs(r+v*q-z))>1.1:continue
   rows.append([r,v,t.mean()])
 return np.array(rows).T

def rays(n,ims):
 k={100:1.194,101:.995}.get(n,1)
 obs=[slips(im) for im in ims]
 lut=neighbours([p[:,0]+1j*p[:,1]for p in obs])
 a,v,t=proposals(trackfast(obs),k)
 a=a[:,None];v=v[:,None];t=t.real[:,None]
 for h in [24,39,59,82,122]:
  f=(np.round(t/k)+np.arange(-h,h+1,2)[None,:]).astype(int)
  dt=f*k-t
  b=a+v*dt
  q=fetch(lut,f.clip(0,len(ims)-1),b)
  g=np.maximum(0,1-(abs(q-b)/2.85)**2)**2*((f>=0)&(f<len(ims)))
  w=g.sum(1,keepdims=True)+1e-6
  mt=(g*dt).sum(1,keepdims=True)/w
  v=(g*q*(dt-mt)).sum(1,keepdims=True)/((g*(dt-mt)**2).sum(1,keepdims=True)+.001)
  v=v/np.maximum(.00001,abs(v))*np.clip(abs(v),.592,.606)
  a=(q*g).sum(1,keepdims=True)/w-v*mt
 out=[];c=96+24j
 for j in (-w[:,0]).argsort():
  if w[j,0]<6:break
  if abs(v[j,0])<.585:continue
  p=a[j,0]-v[j,0]*t[j,0]
  u=v[j,0]
  tm=t[j,0]+mt[j,0]
  if any(abs(p-z+(u-r)*tm)+30*abs(u-r)<3.7 for z,r,_ in out):continue
  out.append((p,u,tm))
 if not out:return []
 p,v,t=np.array(out).T
 return p,v,t.real,lut,obs

origins=[[291.75,182.75],[226.5,300.5],[307,228.25],[200.75,196.5]]
def fit(n,ims):
 p,v,t,lut,obs=rays(n,ims)
 d=n-99;k=[1,1.194,.995,1][d]
 rounds=3 if d>=2 else 1
 rows=[]
 for g in range(2):
  for i in range(rounds):
   b=origins[d][g]+(1-2*g)*4*i
   h=[40,48,37,39][d]+255*g+70*i
   z=p+v*h-96-24j
   for _ in range(3):z=p+v*(h+.197*abs(z))-96-24j
   begin=h+.197*abs(z)
   dt=t-begin
   da=np.min(abs((np.angle(z,deg=True)[:,None]-b-np.arange(17)*137.5+180)%360-180),1)
   penalty=abs(z)*da*.01745+np.abs(dt-80)*.032+np.maximum(0,np.abs(dt-80)-65)*.32
   rows.append([penalty,begin])
 ii=np.argmin(np.array(rows)[:,0],axis=0)
 h=np.array(rows)[ii,1,np.arange(len(t))]
 return p,v,t,lut,h,ii,obs

def calibrate(n,ims):
 p,v,t,lut,h,ix,obs=fit(n,ims)
 rows=[]
 for z,u,b,i in zip(p,v,h,ix):
  q=z+u*b
  if not -14<q.real<206 or not -12<q.imag<236:continue
  rank=np.searchsorted([32,67,102,138,175],abs(q-96-24j))
  rows.extend([int(i>=(3 if n>=101 else 1)),round(64*(b-255*(i>=(3 if n>=101 else 1)))),
    round(192*(q.real+32)),round(192*(q.imag+32)),round(128*(np.angle(u,deg=True)%360)),round(10000*abs(u)),int(rank)])
 return rows
