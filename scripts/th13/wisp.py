"""Each salvo is rotationally symmetric. Vote for its moving source
using diametrically opposed pairs. Recover one representative curve
from all visible branches and retain widely spaced spline controls."""
import numpy as np
from night import neighbours,fetch
import cv2 as cv
unit=np.exp(2j*np.pi*np.arange(12)/12)
def fire(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=cv.GaussianBlur(b*.78+g*.22,(5,5),1.1)
 v=m-cv.blur(m,(13,13))
 y,x=np.where((m==cv.dilate(m,np.ones((7,7),'f')))&(m>185)&(r>214)&(v>34))
 q=cv.blur(g-b,(11,11))[y,x]
 u=cv.blur(r-b,(11,11))[y,x]
 sel=(y>10)&(u>25)&(y<218)
 return np.c_[x+.5,y+.5,q,u,r[y,x],g[y,x],b[y,x],m[y,x],v[y,x]][sel]

def circles(z,lut,i):
 ia,ib=np.triu_indices(len(z),1)
 c=(z[ia]+z[ib])*.5;r=(z[ia]-z[ib])*.5
 m=(abs(c-90-76j)<23)&(abs(r)>17)&(abs(r)<83)
 c,r=c[m],r[m]
 if not len(c):return []
 q=c[:,None]+r[:,None]*unit
 p=fetch(lut,i,q);s=(abs(p-q)<1.8).sum(1)
 out=[]
 for j in (-s).argsort():
  if s[j]<6:break
  mask=abs(p[j]-q[j])<1.8
  a,b=np.linalg.lstsq(np.c_[np.ones(sum(mask)),unit[mask]],p[j,mask],rcond=None)[0]
  b=abs(b)*np.exp(1j*np.angle(b**12)/12)
  if any(abs(x-a)+abs(y-b)<4 for x,y in out):continue
  out.append((a,b))
 return out
def sample(field):
 obs=[fire(im) for im in field]
 obs=[p[:,0]+1j*p[:,1] for p in obs]
 lut=neighbours(obs)
 return obs,lut

def fit(field,limit=65):
 obs,lut=sample(field)
 anchors=[]
 for i in range(16,min(len(field),limit*5+38),2):
  for c,b in circles(obs[i],lut,i):
   r=abs(b)
   if 21<r<55:
    g=round((i-r/1.28)/5)
    if g<0 or g>=limit or abs(r-(i-5*g)*1.28)>2.1:continue
    anchors.append([g,i,c,b])
 rows=[]
 for g in range(limit):
  subset=[r for r in anchors if r[0]==g]
  if len(subset)<2:continue
  gg,i,c,b=np.array(subset).T
  centres=(abs(c[:,None]-c)<1.8).sum(1)
  mask=abs(c-c[centres.argmax()])<1.8
  phase=np.angle(b**12)/12
  centre=np.mean(c[mask])
  # Choose a seed supported by neighbouring cycles of the same shot.
  scores=[]
  for j in np.where(mask)[0]:
   d=np.abs((phase-phase[j]+np.pi/12)%(np.pi/6)-np.pi/12)
   scores.append((sum(mask&(d<.06+.017*abs(i-i[j]))),j))
  j=max(scores)[1]
  h=int(i[j].real-5*g)
  steps=min(len(field)-5*g,201)
  path=np.zeros(steps,complex);path[h]=b[j]
  for sign in [1,-1]:
   v=1.29*b[j]/abs(b[j])
   for dt in range(h+sign,steps if sign==1 else 0,sign):
    expected=path[dt-sign]+v*sign
    q=centre+expected*unit
    delta=(fetch(lut,dt+5*g,q)-q)/unit
    m=abs(delta)<2.6
    if m.any() and dt>11:
     error=np.median(delta[m].real)+1j*np.median(delta[m].imag)
     if sum(m)<2:error*=.74
     expected+=error*.88
     v+=sign*error*.21
    v=v/max(.1,abs(v))*1.30
    path[dt]=expected
  path[:11]=path[11]*np.arange(11)/11
  rows.append((g,centre,path))
 return rows

def calibrate(n,ims):
 from scipy.ndimage import gaussian_filter1d
 out=[]
 curves=fit(ims,83)
 assert [g for g,c,a in curves]==[g for g in range(83) if g%21!=20]
 for g,c,path in curves:
  # Continue partial outer arcs along the last stable tangent.
  delta=path[-1]-path[-9]
  seq=np.r_[path,path[-1]+np.arange(1,202-len(path))*delta/abs(delta)*1.3]
  points=gaussian_filter1d(seq,1.8,mode='nearest')[::10]
  points[0]=0
  out.extend([round(c.real*128),round(c.imag*128)])
  out.extend(np.round(np.c_[points.real+320,points.imag+320]*96).astype(int).ravel().tolist())
 return out
