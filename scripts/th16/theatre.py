import cv2 as cv
import numpy as np
from measure import peaks
def ivory(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 m=(g<192)&(w>186)&(r>145)&(g>89)&(d>57)&(v>180)
 return (x+1j*y)[m]
def garnet(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 m=(w>186)&(r>b+12)&(r>218)&(g>154)&(w>205)&(d>57)&(v>183)
 return (x+1j*y)[m]
from scales import table,nearest
def fans(obs,t):
 cells=table([np.c_[z.real,z.imag]for z in obs])
 results=[]
 for h in np.arange(114.8,t[-1]-13,5):
  i=np.flatnonzero((t>h+4)&(t<h+53))
  a=np.arange(0,72,.25)
  z=96.1+112.1j+2.5*(t[i,None,None]-h)*np.exp(1j*np.radians(a[:,None]+72*np.arange(5)))
  err=abs(nearest(cells,i[:,None,None],z)-z)
  scores=np.exp(-.5*(err/1.65)**2).sum((0,2))
  j=np.argmax(scores)
  results.append((h,a[j],scores[j]/len(i)))
 return np.array(results)

def spiral(n,im):
 z=np.r_[ivory(im),garnet(im)]
 return np.c_[z.real,z.imag]

def theatre(n,images,t):
 # In the coordinate system of a single shot, outward and returning
 # detections collapse onto one curve. The far end turns outside the field.
 from scipy.interpolate import CubicSpline
 xs=[0,.2,.8,3.9,10.7,19.3,32.3,49.1,68.5,87.1,102.5,113.6,119.6,122.5,123.9,122.8,118.7,111,99.3,83.7,66.6,50.4,37.3,28.3,22.3,17.3,12.8,9.5]
 ys=[0,-8.9,-19.6,-31.9,-44.5,-59.2,-72.8,-85,-92.9,-93.7,-88.7,-80.2,-70.6,-60.2,-47.4,-32.6,-16.3,.9,18.1,32.2,39.1,39.8,35.5,28.6,21.4,15.7,11.6,8.6]
 obs=[ivory(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 age=np.arange(0,271,5)
 control=CubicSpline(np.arange(len(xs))*10,np.array(xs)+1j*np.array(ys))(age)
 spin=np.exp(-1j*np.radians(137.507764)*np.arange(500))
 i=np.arange(500)+5
 for j,h in enumerate(age):
  if j==0 or h>255:continue
  z=control[j]
  active=i+h<len(t)
  u=spin[active]
  for _ in range(4):
   p=96.1+100.1j+z*u
   e=(nearest(cells,i[active]+h,p)-p)/u
   w=np.exp(-.5*(abs(e)/1.45)**2)
   z+=np.sum(w*e)/(np.sum(w)+6)
  control[j]=z
 yield from np.rint((np.r_[control.real,control.imag]+150)*200)
 angles=fans([garnet(im)for im in images],t)
 yield from np.rint(angles[:100,1]*100)
