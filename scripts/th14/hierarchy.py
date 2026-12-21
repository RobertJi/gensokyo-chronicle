import numpy as np
import cv2 as cv
centers={81:[157.3,312.5,497.3,652.2,837.5],82:[153,308.6,494.4,650,835.5,990],83:[125,281,467,623],84:[147,301.9,487,642,826.7]}
offsets={81:30,82:26.4,83:0,84:20}
def phi(n,t):
 out=t*0
 for h in centers[n]:
  u=np.clip((t-h)/15,-1,1)
  out+=np.pi/2*(1+u*(2-abs(u)))
 return out
def field(n,t,im):
 return cv.warpAffine(im,cv.getRotationMatrix2D((95.5,111.5),np.rad2deg(phi(n,t)),1),(192,224))
def polar(n,t,im):
 k=[7,12,14,14][n-81]
 z=field(n,t,im)
 b,g,r=z.astype('f').transpose(2,0,1)
 y,x=np.mgrid[:224,:192]
 # bright red outside and white center
 c=np.clip((cv.blur(r-b,(3,3))-21)/50,0,1)*np.clip((r-128)/81,0,1)*np.clip((g-50)/68,0,1)
 pos=x+.5-96+1j*(y+.5-96)
 h=np.rint(abs(pos)).astype(int)
 mask=(h<153)&(c>.1)
 dot=c[mask]*np.exp(1j*np.angle(pos[mask])*k)
 return np.bincount(h[mask],dot.real,minlength=153)+1j*np.bincount(h[mask],dot.imag,minlength=153)
def whites(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 w=cv.GaussianBlur(np.clip((np.minimum(g,np.minimum(b,r))-135)/95,0,1),(15,15),2.54)
 y,x=np.where((w>.73)&(w==cv.dilate(w,np.ones((9,9),'f')))&(cv.blur(b-r,(14,14))>2))
 return x+.5+1j*(y+.5)

def redChain(n,im,i):
 t=offsets[n]+i*(1.2 if n==82 else 1)
 b,g,r=field(n,t,im).astype('f').transpose(2,0,1)
 c=(cv.blur(r-b,(3,3))>39)&(r>179)&(g>92)
 y,x=np.nonzero(c[::2,::2])
 z=2*x+.5+1j*(2*y+.5)
 p=(whites(im)-(96+112j))*np.exp(-1j*phi(n,t))+(96+112j)
 z=np.r_[p,z]
 return np.c_[z.real,z.imag]

def whorls(n,images,t):
 ways=[7,12,14,14][n-81]
 birth=[50,46,19,40][n-81]
 t=t+offsets[n]
 z=np.array([polar(n,h,im) for h,im in zip(t,images)])
 # Normalize the pattern at radius 17, then integrate the measured
 # flight time of a red bead to estimate the angles at emission.
 r=np.arange(18,81)
 flight=np.interp(r,[17,20,30,40,50,60,70,80],[12.15,14.25,21.45,28.6,33.95,38.15,42,45.7])
 out=[round((birth-offsets[n])*100),ways,5]
 for i in range(5):
  age=t[:,None]-birth-120*i-flight
  votes=z[:,r]*(age>1)*(age<58)
  def power(sign):return np.sum(votes*np.exp(-1j*np.deg2rad(ways*age*sign)))
  phase,sign=max(((power(s),s)for s in [1,-1]),key=lambda a:abs(a[0]))
  out.extend([int(sign>0),round((np.angle(phase,deg=True)/ways+30)*1000)])
 if n==81:return out
 # White fans, three bursts ten ticks apart. The motion of the
 # recorded player only affects the center angle of each fan.
 obs=[]
 for im,h in zip(images,t):
  p=(whites(im)-(96+112j))*np.exp(-1j*phi(n,h))+16j
  good=(abs(p)>12)&(abs(p)<135)
  obs.extend((h-abs(q)/2.5,np.angle(-1j*q,deg=True))for q in p[good])
 times,a=np.array(obs).T
 rows={82:[184,301,416,529,640],83:[115,193,269,342,412,480,546,608],84:list(range(92,680,35))}
 for start in rows[n]:
  for j in range(3):
   h=start+j*10
   angles=a[abs(times-h)<1.75]
   search=np.arange(-39,39,.35)
   fan=search[:,None]+45*np.arange(82-n,n-81)
   diff=np.min(abs(fan[:,:,None]-angles),axis=1)
   hits=np.maximum(0,1-(diff/3.2)**2).sum(1)
   best=search[np.argmax(hits-.002*search**2)]
   out.extend([round((h-offsets[n])*100),round((best+50)*600)])
 return out
