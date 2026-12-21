"""A spiral first follows a common radius curve. Fit a separate velocity
for each diverging ray with votes from the frames after separation."""
import numpy as np
import cv2 as cv
from measure import peaks

tails={
 3:((20,-107.69,96,64),(166,-90.16,68,74)),
 4:((34,-97,96,64),(180,-79.7,124,72)),
 5:((51,-73.52,96,64),(199,-191.91,67,62)),
 6:((32,-53.1,96,64),(178,-96.95,68,56)),
}

def scales(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 return p[(b>r+26)&(b>g+18)&(v>166)&(w>145)&(d>44)&(y<217)&(y>13),:2]

def table(obs):
 cells=np.full((len(obs),224,192),-500-500j,np.complex64)
 for t,row in enumerate(obs):
  if not len(row):continue
  mask=np.ones((224,192),'uint8')
  x,y=row.astype(int).T
  mask[y,x]=0
  d,k=cv.distanceTransformWithLabels(mask,cv.DIST_L2,5,labelType=cv.DIST_LABEL_PIXEL)
  q=np.zeros(len(row)+1,np.complex64)
  q[k[y,x]]=row[:,0]+1j*row[:,1]
  cells[t]=q[k]
 return cells

def nearest(cells,t,z):
 return cells[t,z.imag.astype(int).clip(0,223),z.real.astype(int).clip(0,191)]

def flights(cells,t,base,start,heading,speed,delay):
 # Position at age 35 and outgoing velocity. Let individual rays bend
 # on either side of the mean heading and refine the strongest vote.
 h=np.arange(4,148,3)
 i=np.searchsorted(t,start[:,None]+delay[:,None]+h).clip(0,len(t)-1)
 age=t[i]-start[:,None]-delay[:,None]
 expected=35.
 base=base+heading*expected
 scores=[];proposals=[]
 for shift in [-4,-2,0,2,4]:
  angles=np.deg2rad(np.arange(-22,23,1))
  v=heading[:,None]*speed[:,None]*np.exp(1j*angles)
  z=base[:,None]+shift*heading[:,None]+angles*heading[:,None]*6j
  pts=z[:,:,None]+v[:,:,None]*age[:,None,:]
  vis=(pts.real>1)&(pts.real<191)&(pts.imag>12)&(pts.imag<218)&(age[:,None,:]>1)
  err=abs(nearest(cells,i[:,None,:],pts)-pts)
  score=((np.maximum(0,1-err**2/8)-.18)*vis).sum(2)/np.sqrt(5+vis.sum(2))
  score-=.019*abs(shift)+.05*abs(angles)
  j=score.argmax(1);r=np.arange(len(j))
  scores.append(score[r,j]);proposals.append((z[r,j],v[r,j]))
 best=np.argmax(scores,axis=0)
 z,v=np.array(proposals).transpose(1,0,2)[:,best,np.arange(len(best))]
 z0=z.copy();v0=v.copy()
 # Robust linear fit in source time. A weak prior keeps occluded and
 # upward shots from being drawn back onto a neighbouring spoke.
 for size in (3.8,3.4,3,2.7,2.5,2.4,2.3):
  pts=z[:,None]+age*v[:,None]
  dm=nearest(cells,i,pts)-pts
  w=np.maximum(0,1-abs(dm)**2/size**2)*(age>3)
  w0=w.sum(1)+1.15;w1=(w*age).sum(1)
  w2=(w*age**2).sum(1)+620
  dz=(w*dm).sum(1)+(z0-z)*1.15
  dv=(w*dm*age).sum(1)+(v0-v)*620
  det=w0*w2-w1*w1
  z+=(w2*dz-w1*dv)/det
  v+=(w0*dv-w1*dz)/det
 return z,v

def slap(n,images,t):
 cells=table([scales(im)for im in images])
 result=[]
 for w,(time,angle,x,y)in enumerate(tails[n]):
  time-=[2,15.6,33,14][n-3]
  count=60+4*w
  lanes=[1,2,6,10][n-3]+w
  j,k=np.mgrid[:count,:lanes].reshape(2,-1)
  speed=1.2+k*[.4,.4,.32 if not w else .33,.229 if not w else .23][n-3]
  heading=np.exp(1j*np.deg2rad(angle+(1-2*w)*10*j))
  # On the return the faster daughters start behind the leading scale.
  intercept=([34,33,31],[34,32,29,25,19,12,5],[34,32.5,30,26,22,16,9,1,-8,-18,-30])
  delay=(35-np.array(intercept[max(0,n-4)])[k])/speed if w else np.maximum(0,k-4)**2*.052
  z,v=flights(cells,t,x+1j*y,time+35+j,heading,speed,delay)
  result.extend([round(time*100),round((angle%360)*100),x,y,lanes,count])
  offset=(z-x-1j*y)/heading
  result.extend(np.round(np.c_[delay*100,offset.real*256,(offset.imag+24)*256,(v.real+6)*4096,(v.imag+6)*4096]).astype(int).flatten())
 return result
