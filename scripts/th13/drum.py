"""Infer both tangents of each moon ring using the 28th angular harmonic."""
from beasts import *

def samples(ims,center):
 a=np.linspace(.25,2.89,406)
 r=np.arange(179)
 z=center+r[:,None]*np.exp(1j*a)
 valid=(z.real>1)&(z.real<191)&(z.imag<222)
 x=(z.real-.5).astype('f');y=(z.imag-.5).astype('f')
 # radial support, angular phase and contrast of the paired orbs
 support=[];harmonic=[]
 for im in ims:
  v=cv.remap(im,x,y,cv.INTER_LINEAR).astype('f')
  m=np.maximum(0,np.minimum(v[:,:,1],v[:,:,0])-117)*valid
  w=m.sum(1)
  support.append(w/valid.sum(1).clip(1))
  harmonic.append([(m*np.exp(1j*k*a)).sum(1)/(w+1)for k in [28]])
 return np.array(support),np.array(harmonic)

from night import neighbours,fetch
def release(s,h,t,flip):
 f=np.arange(t+95,t+139)
 result=[]
 for side in [-1,1]:
  r=108.6
  shift,v=[z.ravel()for z in np.meshgrid(np.arange(60 if side==1 else 65,70 if side==1 else 76,.25),np.arange(1.63,1.78,.005))]
  q=side*flip*v[:,None]*(f-t-shift[:,None])
  a=np.arctan2(q,r)
  ix=np.rint(np.hypot(r,q)+side*4).astype(int).clip(0,178)
  g=h[f,0,ix]*np.exp(-1j*28*a)
  w=np.minimum(1,s[f,ix]/15)
  u=np.mean(g*w,1)
  score=abs(u)-.016*(abs(shift-67+side*4)+abs(v-1.7)*18)
  i=score.argmax()
  result.extend([shift[i],v[i],np.angle(u[i],deg=True)/28])
 return result
def seeds(d,t,i,center):
 f=np.arange(t+181,min(t+277,len(d)),3)
 def sweep(phi,b,x,y):
  phase,birth,tx,ty=[z.ravel()for z in np.meshgrid(phi,b,x,y)]
  a=np.deg2rad(phase[:,None]+360/56*np.arange(56))
  p=center+108.5*np.exp(1j*a)
  target=tx[:,None]+1j*ty[:,None]
  delay=birth[:,None]+7.5*(np.arange(56)%2)
  vel=1.795*(target-p)/np.maximum(abs(target-p),1)
  z=p[:,:,None]+vel[:,:,None]*(f-t-delay[:,:,None])
  err=abs(z-fetch(d,f,z))
  score=np.sum((f>t+delay[:,:,None])*np.maximum(0,1-(err/3)**2),(1,2))
  i=np.argmax(score)
  return phase[i],birth[i],tx[i],ty[i],score[i]
 x,y=[(85,215),(90,215),(6,182),(99,215),(190,182),(112,215),(6,163)][i]
 a,b,x,y,w=sweep(np.arange(0,12.84,.35),np.arange(158,192,1),[x],[y])
 return sweep(np.arange(a-.9,a+1,.15),np.arange(b-2,b+2.25,.5),np.arange(x-4,x+4.1,1),[y-3,y,y+3])

def calibrate(n,ims):
 centers=[96+64.3j,83.4+59.3j,92.2+70.1j,80.1+66.6j,92.2+69.5j,106.6+67.3j,94.8+59.3j]
 p=[grain(im)for im in ims[:1340]]
 d=neighbours([r[:,0]+1j*r[:,1]for r in p])
 data=[]
 for i,t in enumerate([272,425,577,694,812,929,1047]):
  # The clock is relative to the 57-unit circle crossing.
  center=centers[i]
  s,h=samples(ims[t:t+150],center)
  a=release(s,h,0,(-1)**i)
  for dt,v,phase in [a[:3],a[3:]]:
   data.extend([round(dt*256),round(v*1e4),round((10+phase)*1e3)])
  phase,dt,x,y,_=seeds(d,t,i,center)
  data.extend([round((2+phase)*1e3),round(dt*256),round(x*256),round(y*256),round(center.real*256),round(center.imag*256)])
 return data

def candidates(im):
 # Sample the midline of each broad luminous band rather than counting
 # background pinpoints through gaps in the ring as projectile centres.
 b,g,r=im.astype('f').transpose(2,0,1)
 white=(np.minimum(np.minimum(b,g),r)>190).astype('uint8')
 d=cv.distanceTransform(white,cv.DIST_L2,5)
 y,x=np.where((d>=3.6)&(d==cv.dilate(d,np.ones((5,5),'uint8'))))
 keep=(y>12)&(x>1)&(x<190)&(y<219)&(np.hypot(x-96,y-64)>16)
 glow=np.c_[x+.5,y+.5][keep]
 # Cyan outlines are separate from the white ring.
 m=(np.minimum(g,b)>122)&(r<np.minimum(g,b)-30)
 _,_,a,p=cv.connectedComponentsWithStats(cv.dilate(m.astype('uint8'),np.ones((3,3),'uint8')))
 x,y,w,h,s=a.T
 amphibian=p[(w>=9)&(w<17)&(h>=8)&(h<17)&(s>64)]+.5
 return np.r_[glow,amphibian,grain(im)]
