"""Radial pulse timing and phase of the 48-bead arcs."""
from scipy.signal import find_peaks
import cv2 as cv
import numpy as np
def balls(im):
 d=cv.distanceTransform((im.min(2)>202).astype('uint8'),cv.DIST_L2,5)
 y,x=np.where((d>=3.6)&(d==cv.dilate(d,np.ones((7,7),'f'))))
 radius=d[y,x];z=x+.5+1j*(y+.5)
 sample=z[:,None]+(radius[:,None]*1.13+1)*np.exp(2j*np.pi*np.arange(24)/24)
 b,g,r=im[sample.imag.astype(int).clip(0,223),sample.real.astype(int).clip(0,191)].astype('f').mean(1).T
 if len(z)>0:
  delta=abs(z[:,None]-z)
  mask=~np.tril(delta<5,-1).any(1)
  return z[mask],radius[mask],(r-b)[mask]
 return z,radius,r-b

def garland(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 w=cv.blur(r-b,(5,5))
 y,x=np.where((g>163)&(r>210)&(w>32)&(g==cv.dilate(g,np.ones((3,3),'f'))))
 return x+.5+1j*(y+.5)

def wallXY(im):
 z,r,c=balls(im)
 p=garland(im)
 z=np.r_[p[abs(abs(p-96-64j)-27)>3],z[r>4.35]]
 return np.c_[z.real,z.imag]

def walls(n,images,t):
 speed=[1,.967,.994,1][n-101]
 z=[garland(im)-96-64j for im in images]
 p=np.hstack(z)
 k=np.repeat(t,[len(x) for x in z])
 r=abs(p)
 sel=(r>35)&(r<170)
 h=k-r/speed
 hist=np.histogram(h[sel],np.arange(-80.5,850.5))[0]
 first=find_peaks(np.convolve(hist,[1]*7,'same'),distance=25,height=500)[0]-80
 first=first[(first>0)]
 times=[]
 delta=[15,25,25,27.5][n-101]
 for i,b in enumerate(first):
  mask=sel&(abs(h-b)<5)
  a=np.angle(p[mask],deg=True)
  phase=delta*np.sin(i*np.pi/2)
  phi=np.deg2rad((a-phase)%90)
  q=(np.exp(208j*phi)).mean()
  residual=np.angle(-q,deg=True)/208
  times.extend([round(np.median(h[mask])*50),round((phase+residual+45)*500)])
 if len(times)<10:raise ValueError(n)
 return [round(speed*10000),[32,67,24,36][n-101],*times]
