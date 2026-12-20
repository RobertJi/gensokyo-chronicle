import cv2 as cv
import numpy as np

def lights(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=cv.GaussianBlur(np.minimum(np.minimum(b,r),g),(15,15),2.1)
 y,x=np.where((m>210)&(m==cv.dilate(m,np.ones((12,12),'f')))&(cv.blur(m,(23,23))<195))
 p=x+.5+1j*(y+.5)
 return p[(abs(p-96-64j)>34)&(y>13)]
bases={95:(207,1,-21.5),96:(126,1.195,-35.8),97:(47,.995,40.5),98:(107,1,24.9)}

def flares(n,field):
 s,k,ang=bases[n]
 X=[]
 for f,im in enumerate(field):
  f+={95:173,96:104,97:24,98:83}[n]
  if f<s-9:continue
  z=lights(im)-96-64j
  z=z[abs(z)>44]
  for a in z:X.append([(f-s)*k,abs(a),np.angle(a,deg=True)])
 return np.array(X).T
def ip(n,r):
 v,b=(2.34,.03) if n==95 else (3.86,.08)
 return ((v**2+2*(r-54)*b)**.5-v)/b
def events(n,l):
 t,r,a=flares(n,l)
 q=t-ip(n,r)
 from scipy.spatial import cKDTree
 z=np.stack([q,65*np.cos(np.deg2rad(a)),65*np.sin(np.deg2rad(a))],1)
 idx=cKDTree(z).query_ball_point(z,2)
 count=np.array([len(i) for i in idx])
 used=np.zeros(len(q),bool)
 found=[]
 for i in count.argsort()[::-1]:
  u=idx[i]
  if len(u)<5 or used[i]:continue
  used[u]=1
  found.append([np.median(q[u]),np.angle(np.mean(np.exp(1j*np.deg2rad(a[u]))),deg=True),len(u),np.ptp(r[u])])
 return np.array(sorted(found))

def events2(n,l):
 t,a,_,_=events(n,l).T
 rate=[1.5,3,4,4.8][n-95]
 base=bases[n][2]
 j0=[0,0,1.9,-.2][n-95]
 index=(t-j0)*rate
 out=[]
 err=0
 for q,theta,u in zip(index,a,t):
  ids=np.rint(q)+np.arange(-10,11)
  diff=(theta-base+137.5*ids-err+180)%360-180
  k=np.argmin(diff**2+(ids-q)**2*.12)
  if abs(diff[k])>3:continue
  err+=diff[k]*.25
  out.append([int(ids[k]),round(u,2),round((theta-base+137.5*ids[k]+180)%360-180,2)])
 return np.array(out)

def calibrate(n,field):
 # Sparse corrections to the phase and clock, inferred from simultaneous
 # peaks on four arms. Fit in groups to keep occlusions from bending paths.
 k=[1,1.195,.995,1][n-95]
 period=[4,2,1.5,1.25][n-95]
 offset=max(0,n-96)
 j,t,a=events2(n,field).T
 g=np.floor((j+offset)/6)
 arm=(j+offset)%6
 ok=arm<4
 g,t,arm,a=g[ok],t[ok],arm[ok],a[ok]
 clock=t-period*g-arm*(1 if n==95 else .5)
 out=[]
 for i in range(0,int(g.max())+1):
  m=abs(g-i)<1.01
  if not m.any():m=abs(g-i)<=np.min(abs(g-i))
  out.extend([round((np.median(a[m])+180)*128),round((np.median(clock[m])+20)*512)])
 return out
