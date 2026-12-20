"""Infer the two moving origins independently. Green circles are fitted
from the roots of unity. For the mirrored knives, back-project brightness
along both arms of the fan to the instant the pair was emitted.
"""
import numpy as np
import cv2 as cv
from scipy.ndimage import median_filter,gaussian_filter1d

def green(im):
 w=im.min(2).astype('f')
 y,x=np.mgrid[-8:9,-8:9];r=np.hypot(x,y)
 t=np.clip(6.1-r,0,1).astype('f')
 c=cv.matchTemplate(cv.copyMakeBorder(w,8,8,8,8,cv.BORDER_CONSTANT),t,cv.TM_CCOEFF_NORMED)
 m=cv.blur(w,(7,7));b,g,r=im.astype('f').transpose(2,0,1)
 z=cv.blur(g-b,(13,13))
 y,x=np.where((c>.49)&(c==cv.dilate(c,np.ones((9,9),'f')))&(m>180)&(z>7))
 return x+.5+1j*(y+.5)
def yellow(im):
 from measure import peaks
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+21)&(r>b+22)&(d>39)&(w>111)&(g>111)&(y<213)]

def ring(z,m,lo=12,hi=134,x0=13,x1=179,y0=27,y1=88):
 if len(z)<4:return
 i,j=np.triu_indices(len(z),1)
 a,b=z[i],z[j]
 q=np.exp(2j*np.pi*np.arange(1,m)[:,None]/m)
 u=(b-a)/(q-1);c=a-u
 v=(c.real>x0)&(c.real<x1)&(c.imag>y0)&(c.imag<y1)&(abs(u)>lo)&(abs(u)<hi)
 if not np.any(v):return
 c=c[v];u=u[v]
 scores=np.abs(abs(z-c[:,None])-abs(u[:,None]))
 idx=np.argsort(-(scores<1.6).sum(1))[:32]
 cand=c[idx,None]+np.exp(2j*np.pi*np.arange(m)/m)*u[idx,None]
 err=abs(cand[:,:,None]-z).min(2)
 sel=np.argmax(np.maximum(0,3-err).sum(1))
 mask=err[sel]<2.65
 if mask.sum()<4:return
 take=np.argmin(abs(cand[sel,:,None]-z),1)[mask]
 w=np.exp(2j*np.pi*np.arange(m)[mask]/m)
 C,U=np.linalg.lstsq(np.c_[w**0,w],z[take],rcond=None)[0]
 return [C.real,C.imag,abs(U),np.angle(U,deg=True)%(360/m),len(take)]

def pairs(n,ims,t0,k,dt,v):
 w=int((len(ims)-t0)*k/dt)
 maps=[]
 for im in ims:
  b,g,r=im.astype('f').transpose(2,0,1)
  a=np.clip(cv.blur(np.minimum(g,r)-b,(5,5))/48,0,1)*np.clip((np.minimum(r,g)-123)/84,0,1)
  maps.append(cv.GaussianBlur(a,(5,5),.84))
 P=np.array(maps)
 H=np.arange(10,145,4)
 out=[]
 for j in range(w):
  a=np.deg2rad(j*10-90)
  u=v*np.cos(a);z=v*np.sin(a)
  h=t0+j*dt/k
  i=np.round(h+H/k).astype(int);i=i[i<len(P)]
  if len(i)<3:break
  t=(i-h)*k
  x0=np.arange(50,146);y0=np.arange(110,151)
  S=[]
  for sign in [-1,1]:
   x=np.round(x0+sign*u*t[:,None]).astype(int);y=np.round(y0+z*t[:,None]).astype(int)
   valid=((x>=0)&(x<192))[:,None,:]&((y>=10)&(y<224))[:,:,None]
   score=P[i[:,None,None],y.clip(0,223)[:,:,None],x.clip(0,191)[:,None,:]]
   S.append((valid*score).sum(0)/np.maximum(valid.sum(0),min(len(i),16)))
  S=np.mean(S,0)
  y,x=np.unravel_index(np.argmax(S),S.shape)
  out.append([x0[x]+.5,y0[y]+.5,S[y,x]])
 return np.array(out)

def duet(n,ims):
 d=n-48
 k=[1,1.19,.995,1][d]
 dt=[5,2.5,1.5,1][d]
 v=[.5,.5,1,1.5][d]
 agents=pairs(n,ims,[0,0,0,4.6][d],k,dt,v)[:[72,144,306,455][d]]
 pos=median_filter(agents[:,:2],(7,1),mode='nearest')
 for i in range(1,len(pos)):
  delta=pos[i]-pos[i-1];pos[i]=pos[i-1]+delta*min(1,dt*.86/max(.01,abs(delta).max()))
 pos=gaussian_filter1d(pos,1.4,axis=0,mode='nearest')[::2]
 out=[len(pos),*np.rint(pos*128).astype(int).ravel().tolist()]
 # Fit each volley separately; compensate for irregular capture cadence.
 u=[2.4,2.83,3.34,3.77][d]
 start=[19.25,15.8,1.9,.6][d]
 interval=[30,30,22.5,15][d]
 for j in range(30):
  t=start+j*interval/k
  if t+9>=len(ims):break
  rows=[]
  for f in range(round(t+5),min(len(ims),round(t+29))):
   h=(f-t)*u
   r=ring(green(ims[f]),11,lo=max(13,h-11),hi=h+11)
   if r and r[-1]>=5:
    x,y,R,angle,_=r
    rows.append([x,y,(f-R/u)*k,angle])
  if len(rows)<2:break
  x,y,t,_=np.median(rows,0)
  phi=np.angle(np.mean(np.exp(11j*np.deg2rad(np.array(rows)[:,3]))),deg=True)/11
  out.extend([round(x*128),round(y*128),max(0,round(64*t)),round(128*(phi%360))])
 return out
