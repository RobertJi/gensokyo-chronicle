"""Measure each voice independently. A run winds in 137.5 degree
increments. Its direction slowly drifts even within a single bar."""
import numpy as np
from measure import peaks
from scales import table,nearest

def notes(im):
 x,y,b,g,r,v,w,l,d=peaks(0,im).T
 z=x+1j*y
 q=(w>158)&(d>35)&(y>10)
 return z[q&(r>b+5)],z[q&(b>r+6)]

def duetXY(n,im):
 out=[]
 for side,p in enumerate(notes(im)):
  source=96+(2*side-1)*(16 if n==109 else 64)+1j*(64 if n==109 else 80)
  other=192-source.conjugate()
  m=(abs(abs(p-source)-27.5)>2)&(abs(abs(p-other)-27.5)>2)
  out.extend(p[m])
 z=np.array(out,dtype=complex)
 return np.c_[z.real,z.imag]

def spiral(cells,t,n,side):
 origin=96+(2*side-1)*(16 if n==109 else 64)+1j*(64 if n==109 else 80)
 sign=1-2*side
 b=80 if n==109 or side else 405
 dt=1 if n==109 else 1.5
 phase=[36,286,294,318][(n-109)*2+side]
 plus=sign if n==109 else -1
 num=324 if n==109 else 200
 step=0
 # Score long arcs with a robust kernel. Keep turning speed separate
 # from emission angle, especially for the notes near the lower edge.
 prior=0;out=[]
 for j in range(num):
  age=t-b-j*dt
  ii=np.where((age>5)&(age<103))[0]
  a=age[ii]
  curve=[-.000059,.0158,1.329,-.35]if n==109 else [-.000059,.01315,1.347,.47+.61*side]
  r=np.polyval(curve,a)
  angle=phase+plus*j*137.5
  def test(aa,ww):
   p=origin+r*np.exp(1j*np.deg2rad(angle+aa[:,None]+(a-27)*ww[:,None]+sign*.745*a))
   e=abs(nearest(cells,ii,p)-p)
   score=np.maximum(0,1-(e/2.75)**2).sum(1)
   q=score-abs(aa-prior)*.37-12*abs(ww)
   k=q.argmax()
   return aa[k],ww[k],score[k]
  if len(a):
   aa,ww=np.mgrid[-9:9.1:.5,-.16:.161:.04].reshape(2,-1)
   best,step,score=test(aa+prior,ww)
   if score>=5:prior=best
   else:step=0
  else:step=0
  out.extend([round((angle+prior)%360*100),round((sign*.745+step+2)*10000)])
 return out

def duet(n,images,t):
 t=t+(65 if n==109 else 66)
 obs=[notes(im) for im in images];out=[]
 for side in [0,1]:
  cells=table([np.c_[z[side].real,z[side].imag] for z in obs])
  out.extend(spiral(cells,t,n,side))
 return out
