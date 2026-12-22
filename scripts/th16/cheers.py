import numpy as np
import cv2 as cv
from measure import peaks
def token(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 y,x=np.indices((19,19))-9
 kernel=np.exp(-.5*((abs(x+1j*y)-7.7)/1.2)**2)*np.exp(5j*np.angle(x+1j*y))
 ring=np.hypot(cv.filter2D(g,-1,kernel.real),cv.filter2D(g,-1,kernel.imag))/abs(kernel).sum()
 dark=cv.blur((g<55).astype('f'),(9,9))
 score=ring+dark*20+cv.blur(r-b,(9,9))*.22-cv.blur(b-g,(9,9))*.22
 y,x=np.where((score==cv.dilate(score,np.ones((13,13),'uint8')))&(ring>15)&(dark>.13)&(score>33)&(cv.blur(r-b,(9,9))>32)&(cv.blur(b-g,(9,9))<30))
 return x+.5+1j*(y+.5)
def shot(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(w>214)&(v>227)&(d>65)&(g>155)&(abs(r-b)>23)&(np.maximum(r,b)>220)]

from rain import straight
def rounds(n,im):
 z=np.r_[shot(im),token(im)]
 return np.c_[z.real,z.imag]

def cheers(n,images,t):
 # Work backwards from long, clean sections of flight through the
 # overlapping carriers. Model deflected shots and retaliations separately.
 obs=[shot(im)for im in images]
 balls=[token(im)for im in images]
 period=240 if n==107 else 300
 first=60 if n==107 else 8
 for p,v,j in straight(obs,t,1.448,1.55,lag=20,extra=lambda v:True):
  if j[0]>=first+period+16:continue
  u=v/abs(v)*1.5
  p=p+(v-u)*np.mean(t[j])
  start=max(j[0]-5,0)
  def merit(i):
   z=p+u*t[i]
   dist=min(abs(balls[i]-z),default=20)
   return min(13,dist)+.19*abs(i-j[0]+4)
  i=min(range(max(0,j[0]-20),min(len(t),j[0]+3)),key=merit)
  if merit(i)<8:start=i
  if start<first or start>=first+period:continue
  z=p+u*t[start]
  if not (-30<z.real<222 and -30<z.imag<254):continue
  values=[]
  for k in j[::3]:
   h=p+u*t[k]
   x,y=int(h.real),int(h.imag)
   if not(2<=x<190 and 2<=y<222):continue
   b,g,r=images[k][y-2:y+3,x-2:x+3].mean(axis=(0,1))
   values.append(r-b)
  if not values:continue
  yield from (start,round((z.real+31)*200),round((z.imag+31)*200),round((np.angle(u)+np.pi)*10000),30 if np.median(values)>0 else 29)
