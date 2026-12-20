"""Koishi. Infer aimed flights separately from the 16-way rings."""
import numpy as np
import cv2 as cv
from measure import peaks,disk
def pool(n,m):
 out=[]
 for t,im in enumerate(m):
  p=peaks(n,im);x,y,b,g,r,v,w,_,d=p.T
  z=x-93+1j*(y-80)
  ok=(d>68)&(w>180)&(r-b>14)&(r>170)&(np.abs(x-93)>12)
  out.extend(np.c_[t*np.ones(len(z[ok])),abs(z[ok]),np.angle(z[ok])])
 return np.array(out)
def ancestors(n,m):
 t,r,a=pool(n,m).T
 masks=[]
 for im in m:
  h=np.ones((224,192),np.uint8)
  x,y=disk(im).astype(int).T
  h[y,x]=0
  masks.append(np.exp(-.16*cv.distanceTransform(h,cv.DIST_L2,5).clip(0,30)**2))
 masks=np.asarray(masks)
 out=[]
 for start in [0,310]:
  for j in range(10):
   delta=t-(start+95.32+15*j)
   sel=(abs(r-3*delta)<2.4)&(r>25)
   u=np.angle(np.sum(np.exp(16j*a[sel])))/16
   out.append(round((np.degrees(u)%360)*100))
  prev=90
  for j in range(32):
   c=93+80j-42j*np.exp(1j*np.pi*j/8)
   phase=np.arange(38,143,.25)
   dt=np.arange(1,45)
   t0=start+105+5*j
   z=c+4*np.exp(1j*np.radians(phase[:,None]))*(dt-.5)
   ok=(z.real>1)&(z.real<191)&(z.imag>12)&(z.imag<222)
   h=masks[t0+dt,z.imag.astype(int).clip(0,223),z.real.astype(int).clip(0,191)]
   merit=(h*ok).sum(1)/(7+ok.sum(1))-.0006*abs(phase-prev)
   prev=phase[merit.argmax()] if merit.max()>.09 else prev
   out.append(round(prev*100))
 return out
def paranoia(n,m):
 from flight import fit
 lines=fit([disk(im)for im in m])
 z=[]
 for p,v,t in lines:
  if abs(abs(v)-1)>.055 or v.imag<.4:continue
  b=(64-p.imag)/v.imag
  x=(p+b*v).real
  if 80<x<135:z.append([b,x,np.degrees(np.angle(v))])
 z=np.array(sorted(z))
 out=[]
 for g in np.split(z,np.where(np.diff(z[:,0])>5)[0]+1):
  if len(g)<6:continue
  t,x,a=g.mean(0)
  out.extend([round((t+40)*64),round(x*128),round(a*100)])
 return out
def calibrate(n,m):
 if n==166:return ancestors(n,m)
 if n==167:return paranoia(n,m)
 return hearts(n,m)

def hearts(n,m):
 from scipy.interpolate import CubicSpline
 groups=[]
 for t,im in enumerate(m):
  x,y=disk(im).T
  z=(x-93)+1j*(y-64)
  groups.extend(np.c_[np.full(len(z),t),abs(z),np.degrees(np.angle(z))])
 f,r,a=np.array(groups).T
 if n==168:
  dist=[3.4,24.3,44,62.4,79.4,94.4,108.2,119.8,130,138.3,145.2,150.5,154.6,157.1,158.4,159,159.5]
  bend=[-3.8,0,3.9,7.9,12,15.8,19.4,22.7,25.8,28.5,31,33.3,35.4,37.1,38.5,39.4,40]
 else:
  dist=[12.6,35.6,58.2,79,97.8,114.9,129.4,141.8,152.3,160.1,165.2,168,170,172,174.5]
  bend=[-12.5,-8.5,-4.4,0,4.1,8.1,11.8,15.5,18.9,22.1,24.8,27.2,29,30.3,31]
 sample=CubicSpline(np.arange(len(dist)),dist)
 angle=CubicSpline(np.arange(len(bend)),bend)
 out=[]
 for i in range(60 if n==168 else 48):
  age=(f+3-9*i)/9 if n==168 else (210+10*i-f)/10
  q=(age>1.05)&(age<9.9)&(abs(r-sample(age))<2.8)
  for sign in [-1,1]:
   phase=np.exp(1j*np.radians((a[q]-sign*angle(age[q]))*12))
   if len(phase)>4:
    grid=np.exp(1j*np.radians(np.arange(120)*3))
    score=np.exp(-abs(phase[:,None]-grid)**2/.19).sum(0)
    out.append(int(score.argmax()))
   else:out.append((i*19+30*sign)%120)
 return out
