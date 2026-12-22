import numpy as np
import cv2 as cv
from measure import peaks
def ruby(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 sel=(v>180)&(d>67)&(w>173)&(g>86)&(r>b-5)&(r>134)&(g<193)
 return (x+1j*y)[sel]
from rain import straight

def crystalsIn(n,im):
 z=ruby(im)
 return np.c_[z.real,z.imag]

def inward(n,images,t):
 obs=[ruby(im)for im in images]
 # Intersect the observed lines with the rotating source outside the
 # edges. Each crystal keeps its own aim error and speed.
 for p,v,j in straight(obs,t,.875,1.125,lag=30,extra=lambda v:True):
  if len(j)<26:continue
  h=(96.1+100.1j-p)/v
  if abs(h.imag)>62:continue
  start=h.real-np.sqrt((145/abs(v))**2-h.imag**2)
  origin=p+v*start
  a=np.angle(1j*(origin-96.1-100.1j),deg=True)
  diff=(a-3.15*start+180)%360-180
  if abs(diff)>18 or not(-6<=start<337):continue
  yield from (round((start+8)*150),round((origin.real+60)*200),round((origin.imag+60)*200),
    round(abs(v)*30000),round((np.angle(v)+np.pi)*10000))
