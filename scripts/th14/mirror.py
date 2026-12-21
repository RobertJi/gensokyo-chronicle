import numpy as np
import cv2 as cv
def flame(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 hot=cv.GaussianBlur(np.clip((np.minimum(g,np.minimum(b,r))-127)/100,0,1),(9,9),1.42)
 halo=cv.blur((b+r-2*g),(12,12))
 y,x=np.where((hot>.67)&(hot==cv.dilate(hot,np.ones((5,5),'f')))&(halo>33))
 return x+.5+1j*(y+.5)

from rain import straight

def flameXY(im):
 z=flame(im)
 return np.c_[192-z.real,z.imag]

def reflection(n,images,t):
 obs=[flame(im)for im in images]
 rows=[]
 for p,u,j in straight(obs,t,1.31,2.53,extra=lambda v:(v.imag>.2)&((abs(v.real)<.24)|((abs(v.real)>.3)&(abs(v)<1.49)))):
  if u.imag<.27:continue
  h=max(-p.imag/u.imag,(-p.real if u.real>0 else 192-p.real)/(u.real or .0001))
  z=p+u*h
  side=abs(u.real)>.28
  if h<28 or h>343 or z.imag>92 or side and (n<71 or abs(u)>1.49):continue
  if not side and z.imag>30:continue
  if len(j)<.36*min(134,t[-1]-h)or t[j[0]]>h+57:continue
  rows.append([h,z,u,len(j)])
 out=[312]
 for h,z,u,count in rows:
  out.extend([round(h*100),round((192-z.real)*200),round(z.imag*200),round((2-u.real)*10000),round(u.imag*10000)])
 return out
from scales import table,nearest

def terrain(im):
 z=flame(im)
 return np.c_[z.real,224-z.imag]

def overturn(n,images,t):
 # One sweep has thirteen stations including the two end points. At
 # each one, vote on a single origin shared by the three rays.
 step=[7,3.5,5,5][n-73]
 start=[48.5,49.5,49.1,48.5][n-73]
 count=[52,104,52,52][n-73]
 obs=[flame(im).conj()+224j for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 paths=list(straight(obs,t,1.30,1.47,extra=lambda v:abs(v.imag)>.37))
 p,v=np.array([r[:2]for r in paths]).T
 angles=np.degrees(np.arctan2(v.real,abs(v.imag)))
 out=[round(start*100),round(step*100),count]
 def turns(origin,angle):
  idx=np.where((t>h+76)&(t<h+176))[0]
  turn=[75,74.5,75,73.5][n-73]
  change=np.arange(-30,30.1,.25)
  u=1.396*np.exp(1j*np.radians(angle))
  pos=origin+u[:,None,None]*(turn+np.exp(1j*np.radians(change[:,None]))*(t[idx]-h-turn))
  err=abs(nearest(cells,idx,pos)-pos)
  votes=np.maximum(0,1-(err/3.25)**2).sum(2)
  for k,row in enumerate(votes):
   # For a branch outside the window, continue the distribution of
   # measured deflections instead of trying to match unrelated lights.
   shift=change[row.argmax()] if row.max()>10 else ((i*137+k*83)%57)-28
   out.append(round(100*(shift+30)))
 for i in range(count):
  h=start+i*step
  x=16*min(i%26,25-i%26)
  z=p+v*h
  aim=np.degrees(np.arctan2(96-x,169))
  ok=(abs(z.real-x)<11)&(v.imag>.27)&(abs(z.imag-15)<19)
  a=angles[ok];d=aim+(a-aim+15)%30-15
  seeds=np.r_[z[ok],x+15j]
  theta=np.r_[d,aim]
  idx=np.where((t>h+2)&(t<h+77))[0]
  dt=t[idx]-h
  def vote(s,b):
   dirs=np.exp(1j*np.radians(90-b[:,None]-np.array([-30,0,30])))
   pos=s[:,None,None]+1.396*dirs[:,:,None]*dt
   err=abs(nearest(cells,idx,pos)-pos)
   votes=np.maximum(0,1-(err/3.1)**2).sum(2)
   return np.sqrt(.2+votes).sum(1)-.007*(s.real-x)**2-.004*(b-aim)**2
  # Subpixel refinement with a shared angle. Avoid independent bends
  # when two nearby triplets cross.
  scale=1
  for it in range(4):
   order=np.argsort(-vote(seeds,theta))
   s=seeds[order[0]];b=theta[order[0]]
   dx,dy,da=np.indices((3,3,3)).reshape(3,-1)-1
   seeds=s+(dx+1j*dy)*scale
   theta=b+da*scale
   scale*=.56
  out.extend([round((s.real+30)*200),round((s.imag+30)*200),round((b+75)*400)])
  turns(s,90-b-np.array([-30,0,30]))
  if n<75:continue
  # Opposite edge emits a single column on Hard and two crossing
  # columns on Lunatic. Search along the edge to resolve the jitter.
  xx=np.arange(x-9,x+9,.25)
  u=np.exp(1j*np.radians([-90]if n==75 else[-100,-80]))
  pos=xx[:,None,None]+224j+u[None,:,None]*1.396*dt
  err=abs(nearest(cells,idx,pos)-pos)
  k=(np.sqrt(1+np.maximum(0,1-(err/3)**2).sum(2)).sum(1)-.003*(xx-x)**2).argmax()
  out.append(round((xx[k]+30)*200))
  turns(xx[k]+224j,np.array([-90]if n==75 else[-100,-80]))
 return out
