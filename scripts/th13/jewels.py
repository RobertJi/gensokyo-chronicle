"""Locate returns from all four sides by scoring directions and wait
times against the continuous visible section following wall contact."""
import numpy as np
from measure import disk
from night import neighbours,fetch
def impact(z,v):
 tx=((192 if v.real>0 else 0)-z.real)/(v.real if abs(v.real)>1e-7 else 1e-7)
 ty=((224 if v.imag>0 else 0)-z.imag)/(v.imag if abs(v.imag)>1e-7 else 1e-7)
 if abs(v.real)<1e-7:tx=999
 if abs(v.imag)<1e-7:ty=999
 return min(tx,ty),(-v.conjugate() if tx<ty else v.conjugate())
def launch(lut,z,t,aim):
 angles=np.deg2rad(np.arange(360))
 delays=np.arange(-3,4)
 a,d=np.meshgrid(angles,delays)
 a,d=a.ravel(),d.ravel()
 f=np.arange(round(t)+3,min(round(t)+117,len(lut)))
 if len(f)<9:return aim,0,0
 for it in range(2):
  v=2.2*np.exp(1j*a)
  p=z+v[:,None]*(f-t-d[:,None])
  err=abs(p-fetch(lut,f,p))
  values=np.maximum(0,1-(err/3)**2)
  # Prefer the flight that remains visible immediately after leaving
  # this wall over a distant, overlapping return.
  score=(values*(1+.55*np.exp(-(f-t)/22))).sum(1)
  idx=score.argmax()
  if it:return v[idx],d[idx],score[idx]
  ii=np.argmax(score)
  a,d=np.meshgrid(a[ii]+np.deg2rad(np.arange(-1.2,1.21,.12)),d[ii]+np.arange(-1.,1.01,.25))
  a,d=a.ravel(),d.ravel()
def find(ims):
 lut=neighbours([p[:,0]+1j*p[:,1]for p in map(disk,ims)])
 rows=[]
 for i in range(28):
  if i<24:z,t,a=96.2+72.1j,.18,15*i
  elif i<26:z,t,a=102+65.5j,149.5,-5 if i==24 else 6.5
  else:z,t,a=111+58.5j,300.3,10.6 if i==26 else -1.5
  v=2.2*np.exp(1j*np.deg2rad(a))
  curve=[]
  for j in range(5):
   delta,w=impact(z,v)
   tick=t+delta
   pt=z+v*delta
   curve.append([z,t,tick,v])
   if tick+34>len(ims):break
   z=pt
   t=tick+30
   if j%2==0:w=(96+110j-z);w=w/abs(w)*2.2
   v,delay,score=launch(lut,z,t,w)
   if score<7:v=w;delay=0
   t+=delay
   curve[-1]+=[score,delay]
  rows.append(curve)
 return rows

def calibrate(n,ims):
 rows=[]
 for curve in find(ims):
  # Each record holds the point of emission and at most five straight
  # flights. Do not interpolate across the waiting time at a wall.
  z,t=curve[0][:2]
  rows.extend([round(z.real*128),round(z.imag*128),round(t*64),len(curve)])
  for j in range(5):
   if j>=len(curve):rows.extend([0,0]);continue
   _,t,_,v=curve[j][:4]
   rows.extend([round(t*64),round((np.angle(v,deg=True)%360)*128)])
 return rows
