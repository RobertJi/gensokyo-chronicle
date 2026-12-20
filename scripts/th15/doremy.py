"""Fit the small, outward blue shots separately from reflected lasers."""
import cv2 as cv
import numpy as np

def mirror(n,field):
 x,y=(92.96,192.25) if n==37 else (94.2,192.29)
 start=184.6 if n==37 else 185.4
 f=np.arange(192,453,2)
 weights=[]
 for im in field[f]:
  b,g,r=im.astype('f').transpose(2,0,1)
  # Reject long white crests and look for a blue rim around a white pellet.
  h=np.minimum(np.minimum(b,g),r)
  blue=cv.blur(b-r,(7,7))
  weights.append(np.clip((cv.blur(h,(3,3))-133)/81,0,1)*np.clip((blue+3)/32,.02,1))
 scores=np.stack(weights)
 def search(z,t,a,length):
  age=f[:,None]-t
  p=z+np.exp(1j*a)*age
  m=(age>8)&(age<length)&(p.real>1)&(p.real<191)&(p.imag>13)&(p.imag<221)
  value=scores[np.arange(len(f))[:,None],p.imag.astype(int).clip(0,223),p.real.astype(int).clip(0,191)]
  q=(value*m).sum(0)/(m.sum(0)+7)
  i=np.argmax(q)
  return float(a[i]),float(q[i])
 data=[]
 for j in range(50):
  theta=np.deg2rad(j*137.50776+(1 if n==37 else .4))
  z=x+1j*y+32*np.exp(1j*theta)
  t=start+j
  a,_=search(z,t,theta+np.deg2rad(np.arange(-56,56,.25)),211)
  v=np.exp(1j*a)
  dt=min(((192 if v.real>0 else 0)-z.real)/v.real,((224 if v.imag>0 else 0)-z.imag)/v.imag)
  wall=z+v*dt
  aim=np.angle(96+177j-wall)
  spread=44 if n==37 else 136
  b,score=search(wall,t+dt,aim+np.deg2rad(np.arange(-spread,spread,.25)),202)
  if score<.135:b=aim if n==37 else np.angle(98+90j-wall)
  data.extend(round(np.rad2deg(angle)%360*100) for angle in [a,b])
 return data
