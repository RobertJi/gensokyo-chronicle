"""Estimate phases of two counter-rotating streams and fit moving V formations."""
import numpy as np
import cv2 as cv
from measure import peaks
from scipy.spatial import cKDTree
def unfold(n,m,fs,k):
 phi=np.arange(720)*(np.pi/360)
 r=np.arange(12,146)[:,None]
 b=(96-.5+r*np.cos(phi)).astype('f');c=(64-.5+r*np.sin(phi)).astype('f')
 cond=(b>=0)&(b<192)&(c>16)&(c<222)
 out=np.zeros((len(fs),len(r),720//k),'f')
 for i,f in enumerate(fs):
  a=cv.remap(m[f],b,c,cv.INTER_LINEAR).astype('f')
  p=a.min(2)
  p=np.maximum(0,p-cv.blur(p,(11,9)))
  out[i]=(p*cond).reshape(len(r),k,-1).sum(1)/np.maximum(1,cond.reshape(len(r),k,-1).sum(1))
 return out
def curve(t,v0,vend,duration,w,start):
 t=np.maximum(t,0)
 h=np.minimum(t,duration);k=(vend-v0)/duration
 z=1j*np.radians(w)
 # integrate (v0 + k*s)*exp(z*s)
 r=np.exp(z*h)
 return np.exp(1j*np.radians(start))*((v0*(r-1)+k*(h*r-(r-1)/z))/z+vend*(t-h)*r)

def leaves(n,m):
 k=10 if n==71 else 16
 a=unfold(n,m,np.arange(107,930),k)
 q=720//k
 averaging=np.array([a[t:t+56:2].mean(0)for t in range(798)])
 out=[]
 for wave in range(7):
  f=([119,118,120,122][n-71]-107)+wave*(110 if n==74 else 120)
  if f+132>=len(averaging):break
  for s in [-1,1]:
   values=[]
   for dt in np.arange(-3,3.1,.25):
    z=curve(np.arange(132)-dt,6.16,2.47 if n==74 else 1.49,62,5.97,0)
    g=(abs(z)>20)&(abs(z)<129)
    h=(np.rint(s*np.degrees(np.angle(z[g]))*2).astype(int)[:,None]+np.arange(q))%q
    y=averaging[f+np.nonzero(g)[0][:,None],np.rint(abs(z[g])-12).astype(int)[:,None],h].mean(0)
    values.append((y.max(),dt,y.argmax()))
   _,dt,phase=max(values)
   out.extend([round((f+dt)*4),int(phase)])
 return out

def pts(n,m):
 obs=[]
 for t,im in enumerate(m[105:]):
  p=peaks(n,im)
  x,y,b,g,r,h,w,_,d=p.T
  q=(g>130)&(g>r+11)&(w>78)&(y>16)
  obs.extend(zip(t+np.zeros(q.sum()),x[q],y[q],(g-b)[q]))
 return np.array(obs).T
def gust(n,raw):
 t,x,y,col=raw
 step=[20,10,8.5,7.5][n-75]
 out=[]
 for k in range(4):
  v=min(6,(4.5 if n<77 else 5)+.5*k)
  lo=12*step*k+23;hi=lo+12*step
  if k==3:hi=800
  p=(t>lo-8)&(t<hi+118)
  q=t[p];z=x[p]+1j*y[p];c=col[p]
  # histogram the x and y coordinates of moving centres on a common time slice
  score=[]
  for deg in np.r_[32:57,78:103,123:149]:
   d=np.exp(1j*np.radians(deg))
   intercept=q-y[p]/(v*d.imag)
   xx=x[p]-y[p]*d.real/d.imag
   im=np.zeros((int(hi-lo+44),510),'f')
   yy=np.round(intercept-lo+16).astype(int);u=np.round((xx+414)/2).astype(int)
   mask=(yy>0)&(yy<len(im))&(u>=0)&(u<510)
   np.add.at(im,(yy[mask],u[mask]),1)
   # for each crossing, integrate over the two arms of the V
   j=np.arange(-8,9);w=3.14*j-.171*j*abs(j)
   dt=1.5*abs(j)+w*d.real/(d.imag*v)
   dx=w/d.imag
   kern=np.zeros((43,43),'f')
   for a,b in zip(dt,dx):kern[round(21+a),round(21+b/2)]+=1
   h=cv.filter2D(cv.GaussianBlur(im,(7,5),1),-1,kern,borderType=cv.BORDER_CONSTANT)
   I,J=np.where((h>20)&(h==cv.dilate(h,np.ones((11,13),'f'))))
   for i,j in zip(I,J):
    if lo-7<=i+lo-16<hi+7:score.append([h[i,j],i+lo-16,j*2-414,deg,v])
  out+=score
 res=[]
 for h,r,o,deg,v in sorted(out,reverse=True):
  if any(abs(r-T)<5 and (abs(o-X)<20 and abs(deg-A)<9 or min(abs(o+X),abs(384-o-X))<20 and abs(deg+A-180)<9)for _,T,X,A,V in res):continue
  res.append((h,r,o,deg,v))
 return np.array(sorted(res,key=lambda a:a[1]))

def wedges(n,m):
 raw=pts(n,m)
 t,x,y,col=raw
 data=gust(n,raw)
 rows=[]
 for h,r,o,deg,v in sorted(data.tolist(),reverse=True):
  if h<58:break
  if deg<70:o,deg=-o,180-deg
  if any(abs(r-T)<6 and abs(deg-A)<25 for T,X,A,V,C in rows):continue
  # Refine the angle by locating all members of the curved arms, including the reflection.
  i=(t>r-4)&(t<r+104)
  root=cKDTree(np.c_[t[i]*10,x[i],y[i]])
  j=np.arange(-8,9)
  u=np.arange(-3,100)+int(r)
  offset=1j*(3.14*j-.171*j*abs(j))-1.5*v*abs(j)
  def score(a):
   birth,origin,angle=a
   z=origin+np.exp(1j*np.radians(angle))*((u[:,None]-birth)*v+offset)
   w=z.real
   w=abs(w) if angle>116 else np.where(w>192,384-w,abs(w))
   mask=(w>0)&(w<192)&(z.imag>15)&(z.imag<220)
   dist,idx=root.query(np.stack([u[:,None]*10+np.zeros_like(w),w,z.imag],2)[mask],distance_upper_bound=4)
   return np.maximum(0,1-dist/4).sum(),idx[dist<2]
  p=np.array([r,o,deg],float)
  for size in [1,.5,.25,.125,.0625]:
   for direction in [[.65,0,0],[0,2,0],[0,0,.75]]:
    p=max((p+np.array(direction)*size*k for k in [0,-1,1]),key=lambda a:score(a)[0])
  hits,ids=score(p)
  if hits<100:continue
  rows.append((*p,v,42 if np.median(col[i][ids])>18 else 41))
 return [round(v)for t,x,a,s,c in sorted(rows)for v in [t*64,(x+384)*64,a*256,s*2,c]]

def winds(n,m):
 v=[1,1,1.4,2][n-79]
 step=[150,90,55,30][n-79]
 out=[]
 t=np.arange(13,101,5)
 # Fit an epicycle to the outer petals before the bundle closes.
 j=np.arange(-6,73)
 w=np.radians(5.366-.02743*j)
 a=np.radians(63.58+137.532*j)
 z=(.64275+.01167*j)/w*np.exp(1j*a)*(1-np.exp(-1j*w*(t[:,None]+2.216)))
 for first in range([149,149,149,150][n-79],830,step):
  b,g,r=np.moveaxis(m[t+first].astype('f'),3,0)
  h=np.clip((b-r-6)*3,0,140)*np.clip((b-96)/90,0,1)
  h-=np.array([cv.GaussianBlur(u,(13,13),2.6)for u in h])
  for side in [1,-1]:
   shape=z if side>0 else -z.conjugate()
   def scan(x,phase):
    p=shape[:,None,:]*np.exp(1j*np.radians(phase[:,None]))+x[:,None]+1j*(t*v+.35)[:,None,None]
    s=sum(cv.remap(u,(point.real-.5).astype('f'),(point.imag-.5).astype('f'),cv.INTER_LINEAR).mean(1)for u,point in zip(h,p))
    i=s.argmax()
    return s[i],x[i],phase[i]
   X=np.arange(8,97) if side==1 else np.arange(96,185)
   if first<160:X=np.array([48 if side==1 else 144])
   _,x,ph=scan(np.repeat(X,10),np.tile(np.arange(0,30,3),len(X)))
   X=np.arange(x-2,x+2.1,.5)
   s,x,ph=scan(np.repeat(X,180),np.tile(np.arange(0,360,2),len(X)))
   out.extend([round(4*x),int(ph)])
 return out

def calibrate(n,m):
 if n<=74:return leaves(n,m)
 if n<=78:return wedges(n,m)
 return winds(n,m)
