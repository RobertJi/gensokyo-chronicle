"""Find the intersection of each departing grain with a moving row of
sparks. Infer a release age for each track, including in overlapping rows."""
from rain import straight
import numpy as np
from measure import peaks
def fitBars(n,obs,t,waves):
 rate=[1,.99,.986,1][n-13]
 v=.6j*rate
 rows=[(p,u,j)for p,u,j in straight(obs,t,.47,2,lag=16,extra=lambda u:abs(abs(u-v)-1.2*rate)<.15)if abs(abs(u-v)-1.2*rate)<.084]
 result=[]
 for p,u,j in rows:
  best=None
  z=p+u*t[j]
  jj=max(np.split(j,np.where(np.diff(t[j])>6)[0]+1),key=len)
  if len(jj)<10:continue
  b=t[jj[0]]
  for i,(s,x,y,side) in enumerate(waves):
   a=-side*.067
   delta=u.imag-v.imag-a*u.real
   if abs(delta)<.002:continue
   r=(y-s*v.imag+a*(p.real-x)-p.imag)/delta
   loc=p+u*r
   dx=(loc.real-x)*side
   delay=(r-s)*rate-dx/9
   if dx< -3 or dx>(64 if n==13 else 118)or not 17<delay<92 or r>b+6 or r<b-100:continue
   cost=abs(delay-(56 if n<15 else 51))+.52*abs((b-r)-9)
   if best is None or cost<best[0]:best=(cost,i,dx,delay,np.angle(u-v),abs(u-v),b-r)
  if best is not None:result.append(best)
 return np.array(result)
def bits(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+5)&(r>b+8)&(v>210)&(w>190)&(d>58)&(y>15)]

# Onset, anchor, direction of each row in the reference window.
bands={
 13:[[2.96,64,64,1],[39.96,128,64,-1],[107.96,21,67,1],[143.96,85,67,-1],[211.96,45,43.5,1],[247.96,109,43.5,-1]],
 14:[[3.2,64,64,1],[45.2,128,64,-1],[116.2,32,75,1],[158.2,96,75,-1],[251.2,72,62,1],[293.2,136,62,-1]],
 15:[[3.28,55,64,1],[35.28,119,64,-1],[67.28,55,64,1],[135.28,15,46,1],[167.28,79,46,-1],[199.28,15,46,1]],
 16:[[3,64,64,1],[29.5,128,64,-1],[56,64,64,1],[82.5,128,64,-1],[150,21,56,1],[176.5,85,56,-1],[203,21,56,1],[229.5,85,56,-1]],
}
def grindXY(n,im):
 z=bits(im)
 return np.c_[z.real,z.imag]

def hone(n,images,t):
 waves=bands[n]
 fits=fitBars(n,[bits(im) for im in images],t,waves)
 data=[len(waves)]
 for i,(s,x,y,side) in enumerate(waves):
  group=fits[fits[:,1]==i]
  data.extend([round(s*32),x,round(y*16),int(side>0),len(group)])
  for _,_,dx,delay,angle,speed,_ in group:
   data.extend(np.rint([(dx+5)*64,delay*64,(angle+4)*4096,speed*4096]))
 return data
