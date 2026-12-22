"""Independent spirals, aimed white orbs and the clone's parting ring."""
import cv2 as cv
import numpy as np
from measure import peaks
def pink(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(b>169)&(r>178)&(b-g>23)&(r-g>28)&(v>178)&(d>50)&(w>165)&(y>14)]
def ball(im):
 b,g,r=im.astype(float).transpose(2,0,1)
 _,_,s,q=cv.connectedComponentsWithStats(((g>182)&(r>218)&(b>210)).astype('uint8'))
 x,y=q[(s[:,4]>53)&(s[:,4]<130)&(q[:,1]>10)].T
 return x+.5+1j*(y+.5)

def twins(n,im):
 z=np.r_[pink(im),ball(im)]
 return np.c_[z.real,z.imag]

def mirror(n,images,t):
 # Player landmarks relative to the first spiral, every 20 ticks from
 # tick 65. A guide to the aim, not the crane's collision-checked route.
 tracks=[
  [(48,202),(55,207),(81,213),(110,210),(128,200),(96,186),(48,206)],
  [(144,162),(145,199),(145,214),(144,205),(146,194),(141,199),(118,206),(93,208),(72,206),(60,216),(54,214),(51,214),(46,214)],
  [(144,213),(144,216),(143,216),(138,216),(129,216),(111,216),(93,216),(74,216),(50,216),(45,216),(47,216),(46,216),(49,216)],
  [(144,177),(150,202),(174,212),(180,213),(172,215),(148,217),(126,217),(109,217),(85,217),(62,214),(49,205),(45,211),(41,217)]
 ]
 line=np.array(tracks[n-31]).ravel()
 if n==31:return np.r_[len(line),line]
 # Infer each return heading from sustained support along a ray.
 # Unresolved balls use the player landmarks instead.
 from scales import table,nearest
 obs=[ball(im) for im in images]
 cells=table([np.c_[z.real,z.imag] for z in obs])
 offset=[0,35.4,36.52,36][n-31]
 angles=np.zeros(240)
 tick=np.arange(len(line)//2)*20+65
 xy=line[::2]+1j*line[1::2]
 for side in [-1,1]:
  dt=[0,5,3.53,2.5][n-31]
  for j in range(int(300/dt)):
   s=j*dt+65
   if side==1 and ((n==32 and s>=98) or (n==34 and s>=154)):continue
   p=96.25+48*side+80.25j+63.75*np.exp(1j*np.radians(90-20*side*j))
   speed=[0,.9,2.38,2.9][n-31]
   lag=t-offset-s
   k=np.where((lag>4)&(lag<119))[0]
   if not len(k):continue
   a=np.angle(np.interp(s,tick,xy)-p)
   delta=np.arange(-1.28,1.28,.004)
   z=p+np.exp(1j*(a+delta[:,None]))*speed*(lag[k]-(1.6 if n==32 else 1))
   mask=(z.real>4)&(z.real<188)&(z.imag>14)&(z.imag<217)
   if side>0 and n!=33:mask&=t[k]<offset+(98 if n==32 else 154)
   q=abs(nearest(cells,k,z)-z)
   score=(np.exp(-q*q/4)*mask).sum(1)*np.exp(-delta**2/1.2)
   if score.max()>7:
    angles[j+60*(side+1)]=round(((a+delta[score.argmax()])%(2*np.pi))*8192)+1
 return np.r_[len(line),line,angles]
