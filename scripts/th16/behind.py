"""From vertical drop to an aimed return at the lower boundary.
Fit separate descent laws for the paired wedges sharing an x coordinate.
Angles refer to the observed player position at impact."""
import numpy as np
import cv2 as cv
from scales import table,nearest
from fans import paper
from tanabata import sky
def arrow(im,blue=False):
 b,g,r=im.astype('float32').transpose(2,0,1)
 ch=b if blue else g
 other=g if blue else b
 c=cv.blur(ch-r*.55-other*.45,(5,5))
 v=cv.GaussianBlur(r,(3,3),.7)
 y,x=np.where((v==cv.dilate(v,np.ones((5,5),'uint8')))&(v>121)&(ch>190)&(c>(26 if blue else 41)))
 return x+.5+1j*(y+.5)
def blue(im):return arrow(im,True)


def spark(n,im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 v=cv.GaussianBlur(np.minimum(r,g),(3,3),.7)
 c=cv.blur(b-.5*(g+r),(5,5))
 y,x=np.where((v==cv.dilate(v,np.ones((5,5),'uint8')))&(b>205)&(g>150)&(r>136)&(c>24))
 return np.c_[x+.5,y+.5]

def both(n,im):
 z=np.r_[arrow(im,n>62),paper(im)]
 z=z[(z.imag>10)&(z.imag<219)]
 return np.c_[z.real,z.imag]

# First drop, cadence, return speed, (initial velocity, gravity,
# time to edge). Negative time denotes a wedge without a return.
drop=[
 (6,10,1,[(2,.0095,80.3)]),
 (4.8,5,1,[(2,.0095,80.2)]),
 (4,5,1,[(3,.009,62.7),(1.9,.0085,87)]),
 (5.65,4,1.8,[(3.5,.009,-56),(1.9,.0085,87.3)]),
 (7.25,15,1,[(1.7,.0075,94)]),
 (6.26,10,1,[(2,.0095,80.3)]),
 (5.2,10.08,.992,[(2.25,.010,75),(1.9,.0085,88)]),
 (8.6,8.5,1.5,[(2.5,.010,69.5),(1.9,.0085,86.4)]),
]
def phase(n,t):
 if n!=61:return t
 return np.interp(t,[0,20,35,105,185,220,305,600],[0,18,33,98.5,178.5,212.7,294,589])

def columns(n,t,images):
 start,dt,speed,model=drop[n-59]
 u,y,x=np.array([(s,p.imag,p.real)for s,im in zip(t,images)for p in arrow(im,n>62)if 4<p.imag<221]).T
 xs=[]
 laws=[np.array([0,g,v,-2*i])for i,(v,g,_)in enumerate(model)]
 count=round((t[-1]-start-18)/dt)
 for _ in range(3):
  pts=[[] for law in laws]
  xs=[]
  for j in range(count):
   h=u-start-j*dt
   d=np.array([abs(y-np.polyval(law,h))for law in laws])
   m=d.min(0)
   votes=np.bincount(x.astype(int),weights=np.exp(-(m/(4 if _ else 8))**2),minlength=192)
   k=np.convolve(votes,[.65,1,.65],'same').argmax()
   col=(abs(x-k-.5)<1.9)
   keep=col&(m<9)
   xs.append(np.median(x[keep])if keep.any()else k+.5)
   for i,law in enumerate(laws):
    ok=col&(d[i]< (5 if _ else 12))&(d.argmin(0)==i)
    pts[i].extend(np.c_[h[ok],y[ok]])
  for i,data in enumerate(pts):
   h,z=np.array(data).T
   laws[i]=np.polyfit(h,z,3)
 if n==61:xs[0]=11.6 # First column hidden by opening cut-in, visible on return.
 return xs,laws

def back(n,images,t):
 t=phase(n,t)
 start,dt,speed,model=drop[n-59]
 xs,laws=columns(n,t,images)
 cells=table([np.c_[z.real,z.imag]for z in map(paper,images)])
 out=[len(xs),round(start*100),round(dt*100),round(speed*1000),len(model)]
 for law,(_,__,delay) in zip(laws,model):
  # Fit positions in 8 tick steps, with a knot beyond either end.
  out.extend([round(delay*100+10000),*np.rint((np.polyval(law,np.arange(-8,113,8))+100)*100)])
 for j,x in enumerate(xs):
  out.append(round(x*100))
  for _,__,delay in model:
   az=np.arange(-179.75,0,.25)[:,None]
   s=start+j*dt+delay
   ix=np.where((t>s+6)&(t<s+120))[0]
   a=np.degrees(np.arctan2(-68,92-x))
   if delay>0 and len(ix)>7:
    p=x+224j+speed*np.exp(1j*np.radians(az))*(t[ix]-s)
    score=np.exp(-(abs(nearest(cells,ix,p)-p)/2.4)**2).sum(1)
    if score.max()>5:a=az[score.argmax(),0]
   out.append(round(100*(180+a)))
 if n>=63:out.extend(sky(n,images,t,spark))
 return out
