from measure import peaks
def yellow(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(v>171)&(w>136)&(d>46)&(r>b+10)&(g>b+10)&(y>11)]
from scales import table,nearest
def gold(im):
 p=yellow(im)
 return np.c_[p.real,p.imag]
echoes={57:(52.4,8,2,2),58:(95.7,4,2,2.4),59:(62.25,4,3,2.4),60:(34.4,4,4,2.4)}

import numpy as np
def folded(z):return abs((z.real+192)%384-192)+1j*abs(z.imag)
def echoesOf(n,images,t):
 base,dt,m,v=echoes[n]
 launch=[4.35,4.52,4.2,4.47][n-57]
 cells=table([gold(im)for im in images])
 # Each volley has its own origin. Unfold the top and side walls
 # and fit to both the direct and reflected portions of all arms.
 rows=[];source=96+72j
 for delay in np.arange(0,t[-1]-launch-14,dt):
  i=np.flatnonzero((t>launch+delay+7)&(t<launch+delay+151))
  ages=t[i]-launch-delay
  fan=np.exp(1j*(np.deg2rad(delay)+np.arange(m)*2*np.pi/m))
  dx,dy=np.mgrid[-6:7,-6:7].reshape(2,-1)
  offset=dx+1j*dy
  p=source+offset[:,None,None]+fan*ages[:,None]*v
  targets=folded(p)
  e=abs(nearest(cells,i[:,None],targets)-targets)
  val=np.maximum(0,1-(e/2.7)**2).mean((1,2))-.012*abs(offset)
  source+=offset[val.argmax()]
  rows.append(source)
 out=[round(launch*100),dt,m,round(v*1000),len(rows)]
 for delay,z0 in enumerate(rows):
  a=dt*delay
  i=np.flatnonzero((t>launch+a+6)&(t<launch+a+170))
  ages=t[i]-launch-a
  fan=np.exp(1j*(np.deg2rad(a)+np.arange(m)*2*np.pi/m))
  # Refine origin and time, lightly regularizing toward nominal cadence.
  x,y,delta=np.mgrid[-.8:.81:.4,-.8:.81:.4,-.6:.61:.2].reshape(3,-1)
  z=z0+x+1j*y
  p=folded(z[:,None,None]+v*fan*(ages-delta[:,None])[:,:,None])
  e=abs(nearest(cells,i[:,None],p)-p)
  q=(np.maximum(0,1-e**2/5).mean((1,2))-.08*abs(delta)).argmax()
  out.extend([round(z[q].real*128),round(z[q].imag*128),round(100+delta[q]*100)])
 return out
