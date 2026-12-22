"""Follow small revolving stars in the recording, joining fragments
across short interruptions. Fit smooth knots through visible arcs.
Continue using damped arcs of alternating curvature at obscured ends."""
import numpy as np
import cv2 as cv
from scipy.optimize import linear_sum_assignment
def stars(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 v=cv.GaussianBlur(np.minimum(g,r),(3,3),.8)
 m=cv.blur((g-r)*.85+(g-b)*.14,(5,5))
 y,x=np.where((v==cv.dilate(v,np.ones((5,5),'uint8')))&(g>204)&(b>155)&(r>135)&(m>26))
 return x+.5+1j*(y+.5)

from braids import trace,join
from scipy.ndimage import gaussian_filter1d as blur

def lights(n,im):
 z=stars(im)
 z=z[(z.imag>10)&(z.imag<219)]
 return np.c_[z.real,z.imag]

def links(pts,velocity):
 # Match position and local tangent across an occlusion. Reserve a
 # separate unmatched slot for each fragment.
 m=len(pts)
 links=np.full((m,m*2),12.)
 for j,(u,z) in enumerate(pts):
  a=(z[-1]-z[-8])/(u[-1]-u[-8])
  for k,(t,p) in enumerate(pts):
   dt=t[0]-u[-1]
   if dt<=0 or dt>34:continue
   b=(p[7]-p[0])/(t[7]-t[0])
   diff=p[0]-z[-1]
   if diff.imag< -1 or abs(diff)>dt*velocity*2.65+3:continue
   near=(a+b)/2
   expected=near*(1-min(dt,20)/27)+velocity*1j*min(dt,20)/27
   dist=abs(diff-expected*dt)
   links[j,k]=dist/(1+.055*dt)+.14*dt+1.3*abs(a-b)
 row,col=linear_sum_assignment(links)
 child={i:j for i,j in zip(row,col)if j<m and links[i,j]<12}
 for j in range(m):
  if j in child.values():continue
  seq=[pts[j]]
  while j in child:
   j=child[j];seq.append(pts[j])
  yield tuple(map(np.concatenate,zip(*seq)))

def coast(length,v,vel,noise):
 # When the observed component ends, keep the first tangent and
 # turn by about one degree per frame through successive slowdowns.
 rng=np.random.default_rng(noise)
 h=0;period=42;sign=1 if noise%2 else -1
 out=[];speed=abs(v)
 h=int(np.clip(1-speed/(2*vel),0,.9)*period)
 phase=np.angle(v/1j) if speed>.24 else 0
 for i in range(length):
  if h>=period:
   period=rng.integers(33,58);h=0;sign*=-1
   phase=rng.uniform(-.26,.26)
  dz=2*vel*(1-h/period)*1j*np.exp(1j*(phase+sign*h*.015))
  blend=min(1,i/6)
  out.append(dz*blend+v*(1-blend))
  h+=1
 return np.cumsum(out)

def starData(n,images,t,k,detect=lights):
 velocity=[.98,1.,1.13,1.2][k]
 obs=[detect(n,im) for im in images]
 pieces=trace(0,[np.pad(z,((0,0),(0,7)))for z in obs],lambda *p:1)
 pts=[]
 for l in join(pieces):
  i,x,y,_=np.array(l).T
  u=t[i.astype(int)]
  if y[-1]-y[0]<max(6,(u[-1]-u[0])*.36):continue
  if detect!=lights and (y[-1]-y[0])/(u[-1]-u[0])>1.99:continue
  if abs(x[-1]-x[0])>1.1*(u[-1]-u[0]):continue
  pts.append((u,x+1j*y))
 tracks=[]
 for u,z in links(pts,velocity):
  if z[0].imag>92 or u[0]<z[0].imag/(velocity*2.35)-5:continue
  if len(u)<max(12,(z[0].imag-14)*.84):continue
  if np.percentile(np.diff(z.imag),10)<-1.8:continue
  # Extrapolate all the way through both boundaries, so a star
  # cannot pop in/out behind the player shots.
  time=np.arange(np.floor(u[0]),np.ceil(u[-1])+1)
  xy=np.interp(time,u,z)
  v=(xy[-1]-xy[-8])/7
  if v.imag<0:v=.12j
  tail=xy[-1]+coast(300,v,velocity,len(tracks)+500*n)
  v=(xy[min(len(xy)-1,12)]-xy[0])/12
  if v.imag<.4:v=.55j
  lead=xy[0]-coast(150,v,velocity,len(tracks)+100*n)
  if xy[0].imag<42:
   # The first arc enters at full speed. Reverse its deceleration to
   # avoid creating an artificial pause just inside the top border.
   a=np.arange(150)
   lead=xy[0]-np.cumsum(v.real*np.exp(-a/10)+1j*np.minimum(2.05*velocity,v.imag+.05*(6+a)))
  p=np.r_[lead[::-1],xy,tail]
  interp=blur(p,3.1)
  i=np.where(interp.imag< -11)[0]
  j=np.where(interp.imag>238)[0]
  if not len(i)or not len(j):continue
  start=i[-1];end=j[0]+6
  path=interp[start:end:6]
  age=time[0]+start-150
  if age< -22 and z[0].imag>45:continue
  if path.real.min()< -224 or path.real.max()>494:continue
  tracks.append((age,path))
 return tracks

def sky(n,images,t,detect=lights):
 out=[]
 for s,path in starData(n,images,t,(n-55)%4,detect):
  out.extend([round(s+256),len(path)])
  out.extend(np.rint((np.c_[path.real,path.imag]+256).ravel()*64))
 return out
