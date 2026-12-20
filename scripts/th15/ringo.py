"""Measure the faint red ring cores separately from the white pellets."""
import numpy as np
import cv2 as cv

def virus(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 z=.6*g+.4*r
 yy,xx=np.mgrid[-4:5,-4:5]
 a=np.hypot(xx,yy)
 k=np.exp(-((a-1.44)/.8)**2).astype('f')
 m=cv.matchTemplate(cv.copyMakeBorder(z,4,4,4,4,cv.BORDER_REFLECT),k,cv.TM_CCOEFF_NORMED)
 c=cv.filter2D(z,-1,k/k.sum())
 return np.clip((m-.28)*2.5,0,1)*np.clip((c-z+12)/41,0,1)*np.clip((cv.blur(r-g,(5,5))-2)/20,0,1)

def fall(n,field):
 # Stack observations in the coordinate system of the falling shells.
 h=np.zeros((280,192))
 for f,im in enumerate(field[245:357]):
  y=116-f
  h[y:min(280,y+224)]+=virus(im)[:min(224,280-y)]
 h=cv.GaussianBlur(h,(5,5),.65)
 y,x=np.where((h==cv.dilate(h,np.ones((5,5),'f')))&(h>1.26))
 r=np.hypot(x-96,y-180)
 sel=(r>44)&(r<98)&(x>3)&(x<189)
 return np.stack([x[sel],y[sel]],1).ravel().tolist()

from measure import peaks
def pink(n,im):
 p=peaks(n,im)
 x,y,b,g,r,m,w,_,d=p.T
 return p[(b>145)&(r>158)&(g+10<np.minimum(b,r))&(d>63)&(w>175)]

configs=[(55.2,1.5,227.4,3),(-38.5,2,255.4,3),(-35.8,1.5,261,5),(-62.5,2.1,273.6,5)]
def burst(n,field):
 from scipy.ndimage import maximum_filter
 phi,s,t,count=configs[n-15]
 out=[]
 for j in range(count):
  u=np.exp(1j*np.radians(phi+45*j))
  r=min((96 if u.real>0 else -96)/u.real,(160 if u.imag>0 else -64)/u.imag)
  end=96+64j+r*u
  f=t+r/s
  v=[];dt=[]
  for frame in range(int(f)+11,int(f)+117,2):
   a=pink(n,field[frame])
   v.extend(a[:,0]+1j*a[:,1]-end)
   dt.extend([frame-f]*len(a))
  v=np.array(v);dt=np.array(dt)
  w=v/dt
  q=(abs(w)>.57)&(abs(w)<1.82)
  v=v[q];dt=dt[q];w=w[q]
  m=np.zeros((201,201),'f')
  np.add.at(m,(np.int32(w.imag*50+100.5),np.int32(w.real*50+100.5)),1)
  z=cv.GaussianBlur(m,(9,9),1.7)
  y,x=np.nonzero((z==maximum_filter(z,7))&(z>.25))
  vel=[]
  for i in z[y,x].argsort()[::-1]:
   a=(x[i]-100+1j*(y[i]-100))/50
   for k in (6,5,4,3,2.5):
    weights=np.clip(1-(abs(v-a*dt)/k)**2,0,1)
    a=np.sum(v*dt*weights)/(np.sum(dt*dt*weights)+1.e-5)
   support=np.unique(dt[abs(v-a*dt)<2.4])
   if len(support)<9 or not .64<abs(a)<1.72 or any(abs(a-b)<.062 for b in vel):continue
   vel.append(a)
  out.append(vel)
 return out
def scatter(n,field):
 out=[]
 for group in burst(n,field):
  out.append(len(group))
  for a in group:
   out.extend((round(4096+2000*a.real),round(4096+2000*a.imag)))
 return out

def moon(n,field):
 # Nine identical rosettes. At release each pearl leaves in the
 # direction of twice its original bearing, with an individual speed.
 span=82.65 if n==22 else 66.2
 angles=np.arange(-10,350,40)[:,None,None]*np.pi/180
 petals=np.array([0,2,4,6] if n==19 else range(7))[:,None]*np.pi*2/7-np.pi/2
 count=[16,16,20,18][n-19]
 phi=np.arange(count)*np.pi*2/count
 start=(96+72j+span*np.exp(1j*angles)+16.15*np.exp(1j*petals)+9.5*np.exp(1j*phi)).reshape(-1,1)
 vel=np.tile(np.exp(2j*phi),len(start)//count)[:,None]
 values=np.arange(60 if n<21 else 48,101 if n<21 else 111)/100
 score=np.zeros((len(start),len(values)))
 weight=np.zeros_like(score)
 for f in range(237,390,3):
  z=start+vel*values*(f-228)
  im=field[f].min(2).astype('f')
  b=cv.GaussianBlur(im,(5,5),.77)
  p=(b-.43*cv.blur(im,(9,9)))/140
  x=z.real.astype(int);y=z.imag.astype(int)
  m=(x>0)&(x<191)&(y>12)&(y<218)
  score+=m*np.maximum(0,p[y.clip(0,223),x.clip(0,191)]-.43)
  weight+=m
 # A weak prior keeps the speed distribution broad for obscured dots.
 prior=np.random.default_rng(n).uniform(values[0],values[-1],(len(start),1))
 pick=(score/(weight+8)-.10*abs(values-prior)).argmax(1)
 return np.rint(values[pick]*1000).astype(int).tolist()
