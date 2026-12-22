from measure import peaks
import cv2 as cv
import numpy as np
sources=np.array([16+35j,46+25j,81+25j,111+35j,126+60j,161+60j,176+35j])+.12+.12j
def stars(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 m=(b>160)&(b>r+29)&(v>188)&(w>178)&(d>55)
 return (x+1j*y)[m]
def beamdetect(im):
 y=np.arange(95,220)[:,None]+.5
 slopes=np.arange(-.65,.65,.002)
 weights=im[95:220].min(axis=2).astype('f')
 score=((weights-140).clip(0,100)/100)
 hits=np.zeros_like(slopes)
 for c in sources:
  j=(c.real+slopes*(y-c.imag)).astype(int)
  hits+=np.where((j>=0)&(j<192),score[np.arange(125)[:,None],j.clip(0,191)],0).sum(axis=0)
 return slopes[hits.argmax()],hits.max()

def seven(n,im):
 z=stars(im)
 return np.c_[z.real,z.imag]

def dipper(n,images,t):
 for j in range(4):
  slope=np.median([beamdetect(images[150*j+k])[0]for k in (48,59,77,90)])
  yield round((slope+1)*10000)
 obs=[stars(im)for im in images]
 for j in range(12):
  i=np.where((t>50*j+22)&(t<50*j+86))[0]
  for c in sources:
   w=np.concatenate([q[abs(abs(q)-(t[k]-3.4-j*50))<1.64]for k in i for q in [obs[k]-c]])
   phase=np.angle(np.mean(np.exp(32j*np.angle(w))))/32
   yield round((phase+.2)*100000)
