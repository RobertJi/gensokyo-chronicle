import numpy as np
import cv2 as cv
from measure import peaks
def pellets(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 keep=(d>73)&(w>198)&(v>208)&(g>101)&(g<198)&(abs(b-r)>8)
 return (x+1j*y)[keep]
from rain import straight
def movements(obs,t):
 for p,v,j in straight(obs,t,1.427,1.571,lag=19,extra=lambda v:v.imag<-.18):
  if len(j)<13 or v.imag>-.17:continue
  u=v/abs(v)*1.5
  yield p+(v-u)*np.mean(t[j]),u,j

def crosses(n,im):
 z=pellets(im)
 return np.c_[z.real,z.imag]

def volleys(n,images,t):
 for p,v,j in movements([pellets(im) for im in images],t):
  colors=[]
  for k in j[::4]:
   h=p+v*t[k];x,y=int(h.real),int(h.imag)
   if not(2<=x<190 and 2<=y<222):continue
   b,g,r=images[k][y-2:y+3,x-2:x+3].mean(axis=(0,1))
   colors.append(r-b)
  if not colors:continue
  red=np.median(colors)>0
  y=217 if red else 175
  start=(y-p.imag)/v.imag
  start=max(0,min(t[j[2]]+4,start))
  z=p+v*start
  if start>=300:continue
  if not(-15<z.real<207 and 20<z.imag<240):continue
  yield from (round(start*100),round((z.real+16)*200),round(z.imag*200),round((np.angle(v)+np.pi)*10000),52 if red else 53)
