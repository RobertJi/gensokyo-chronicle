"""Measure the shadow and exposed phases separately. Use the
motion of the visible balls and fit the unexposed section back
toward the central shadow. For all-black directions, find moving
circular silhouettes by integrating radial evidence over time."""
import numpy as np
import cv2 as cv
from braids import trace
from scales import table,nearest
from scipy.ndimage import maximum_filter
def night(im):
 maxc=im.max(2)
 field=cv.distanceTransform((maxc<27).astype('uint8'),cv.DIST_L2,5)
 peaks=(field==cv.dilate(field,np.ones((9,9),'uint8')))&(field>6.3)&(field<12.25)
 y,x=np.where(peaks)
 return x+.5+1j*(y+.5)
def day(im):
 v=cv.GaussianBlur(im.min(2).astype('float32'),(11,11),2.8)
 y,x=np.where((v>175)&(v==cv.dilate(v,np.ones((9,9),'uint8'))))
 return x+.5+1j*(y+.5)

C=96.25+64.25j
def snow(n,im):
 z=np.r_[night(im),day(im)]
 z=z[(abs(z-C)>29)&(z.imag>11)&(z.imag<217)&(z.real>4)&(z.real<188)]
 return np.c_[z.real,z.imag]

def darkness(images):
 y,x=np.mgrid[-13:14,-13:14]
 d=np.hypot(y,x)
 inside=(d<8.4).astype('float32')
 ring=((d>10)&(d<12.9)).astype('float32')
 out=[]
 for im in images:
  dark=(1-im.max(2).astype('float32')/41).clip(0,1)
  inner=cv.filter2D(dark,-1,inside/inside.sum())
  outer=cv.filter2D(dark,-1,ring/ring.sum())
  out.append((inner-.45).clip(0)*1.85*((inner-outer).clip(0)+.15*inner.clip(0)**2))
 return np.stack(out)

def luminous(k,t,obs,shadow):
 speed=[.99,1,1.44,1.94][k]
 cells=table([np.c_[p.real,p.imag]for p in obs])
 paths=trace(0,[np.pad(np.c_[p.real,p.imag],((0,0),(0,7)))for p in obs],lambda *args:1)
 records=[]
 for row in paths:
  if len(row)<8:continue
  i,x,y,_=np.array(row).T
  h=t[i.astype(int)]
  z=x+1j*y
  v,p=np.polyfit(h,z,1)
  if abs(v)<.53*speed or abs(v)>1.8*speed or np.std(z-h*v)>3.8:continue
  if ((C-p)/v).real>h[0]+5 or abs(((C-p)/v).imag)*speed>48:continue
  v*=speed/abs(v)
  p=np.mean(z-h*v)
  for tol in [6,4,3,2.8]:
   ix=np.where((t>h[0]-40)&(t<h[-1]+60))[0]
   pred=p+v*t[ix]
   d=nearest(cells,ix,pred)-pred
   weight=np.exp(-.5*(abs(d)/tol)**2)
   w,q=np.polyfit(t[ix],d,1,w=weight)
   v+=w
   v*=np.clip(abs(v),.88*speed,1.15*speed)/abs(v)
   p+=np.average(nearest(cells,ix,pred)-v*t[ix]-p,weights=weight**2)
  ix=ix[abs(d)<4]
  if len(ix)<11:continue
  blocks=np.split(ix,np.where(np.diff(ix)>9)[0]+1)
  ix=max(blocks,key=lambda a:len(a)+.5*np.sum((t[a]>=h[0])&(t[a]<=h[-1])))
  if len(ix)<10:continue
  a=t[ix[0]]
  real=p+v*a
  r=abs(real-C)
  if r>162 or ((C-p)/v).real>a+6:continue
  if r>60 and len(ix)<16:continue
  # An exposed ball has slowed by the time its white core is clear.
  turn=max(1,a-2.4)
  pt=p+v*turn
  u=(pt-C)/max(.001,abs(pt-C))
  vel=np.arange(max(1.05,speed),speed+.98,.05)
  tx=np.where(t<turn)[0]
  z=pt+u*vel[:,None]*(t[tx]-turn)
  votes=(nearest(shadow,tx,z)*(((z-C)/u).real>28)).sum(1)
  velocity=vel[np.argmax(votes-.91*(vel-speed-.46)**2)]
  start=turn-abs(pt-C)/velocity
  if start< -14:continue
  records.append((len(ix),start,turn,u*velocity,v))
 result=[]
 for length,s,turn,u,v in sorted(records,key=lambda row:-row[0]):
  keep=True
  for a,b,w,q in result:
   now=max(b,turn)
   if abs((b-a)*w+(now-b)*q-(turn-s)*u-(now-turn)*v)<6.4 and abs(v-q)<.5:
    keep=False;break
  if keep:result.append((s,turn,u,v))
 return result
def silhouettes(k,t,shadow,lit,threshold=.16):
 # On an unexposed ray, integrate the dark-disc / bright-rim
 # response over a bank of candidate slopes. Suppress neighbouring
 # maxima that would count a single moving disc more than once.
 for s,turn,u,v in lit:
  z=C+u*(t-s)
  for i in np.where((t<turn+2)&(t>s))[0]:
   cv.circle(shadow[i],(int(z[i].real),int(z[i].imag)),8,0,-1)
 speeds=np.arange(1.12,2.17,.12)+[0,0,.39,.86][k]
 radii=np.arange(31,178,3)
 theta=np.arange(240)*np.pi/120
 pos=C+radii[:,None]*np.exp(1j*theta)
 ok=(pos.real>3)&(pos.real<189)&(pos.imag>5)&(pos.imag<219)
 val=shadow[:,pos.imag.astype(int).clip(0,223),pos.real.astype(int).clip(0,191)]*ok
 starts=np.arange(2,t[-1]-19,2)
 all_scores=[]
 for speed in speeds:
  ts=starts[:,None]+radii/speed
  ix=np.minimum(len(t)-1,np.rint(ts/t[1]).astype(int))
  data=val[ix,np.arange(len(radii))]
  total=((ts<t[-1])[...,None]*ok).sum(1)
  score=(data*(ts<t[-1])[...,None]).sum(1)/np.maximum(14,total)**.72
  all_scores.append(score)
 weights=np.stack(all_scores)
 w=np.pad(weights,((0,0),(0,0),(4,4)),mode='wrap')
 peaks=maximum_filter(w,size=(3,5,5))[:,:,4:-4]
 p=np.stack(np.where((weights==peaks)&(weights>threshold)),axis=1)
 result=[]
 for a,b,j in sorted(p,key=lambda v:-weights[tuple(v)]):
  s=starts[b];u=speeds[a]*np.exp(1j*theta[j])
  if any(abs((s-l)*v+(u-v)*42)<9 and abs(u-v)<.46 for l,v in result):continue
  if any(abs((s-l)*v+(u-v)*40)<10 and turn>s+16 for l,turn,v,_ in lit):continue
  # Optimise the track's subframe origin, bearing and speed against
  # the whole silhouette, rather than drawing a succession of circles
  # independently chosen from each source frame.
  dv,da,dt=np.meshgrid([-.065,0,.065],np.arange(-1.25,1.26,.625),[-1,0,1])
  candidates=(speeds[a]+dv.ravel())*np.exp(1j*(theta[j]+np.radians(da.ravel())))
  ix=np.where((t>s+24/speeds[a])&(t<s+164/speeds[a]))[0]
  z=C+candidates[:,None]*(t[ix]-s-dt.ravel()[:,None])
  inside=(z.real>3)&(z.real<189)&(z.imag>6)&(z.imag<218)
  score=(nearest(shadow,ix,z)*inside).sum(1)
  l=score.argmax()
  result.append((s+dt.ravel()[l],candidates[l]))
 return result

def chill(n,images,t):
 k=n-83
 dim=darkness(images)
 lit=luminous(k,t,list(map(day,images)),dim)
 dark=silhouettes(k,t,dim,lit,[.5,.4,.4,.38][k])
 out=[]
 for s,b,u,v in lit+[(s,s+340,u,u)for s,u in dark]:
  out.extend(np.rint(np.array([s+32,b+32,u.real+4,u.imag+4,v.real+4,v.imag+4])*[80,80,6000,6000,6000,6000]))
 return out
