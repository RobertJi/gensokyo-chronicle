import numpy as np
import cv2 as cv
from measure import peaks
def leaf(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 level=cv.blur(g-.65*r-.35*b,(9,9))+.12*cv.blur(g,(5,5))
 y,x=np.where((level==cv.dilate(level,np.ones((11,11),'uint8')))&(level>56))
 return x+.5+1j*(y+.5)
def spray(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 sel=(b>r+18)&(g<=b+5)&(d>62)&(w>169)&(v>176)&(b>119)
 return (x+1j*y)[sel]

from rain import straight
def leaves(obs,t):
 z=np.concatenate(obs)
 u=np.repeat(t,[len(p)for p in obs])
 p=u-z.imag/.8
 h=np.histogram2d(p,z.real,[np.arange(-10,641),np.arange(193)])[0].astype('f')
 score=cv.GaussianBlur(h,(7,7),1.3)
 i,j=np.where((score==cv.dilate(score,np.ones((9,9),'uint8')))&(score>.48))
 for k,x in zip(i-10+.5,j+.5):
  sel=(abs(z.real-x)<3)&(abs(p-k)<4)
  if sel.sum()<9:continue
  yield np.median(p[sel]),np.median(z.real[sel]),np.percentile(u[sel],98),sel.sum()
def rain(obs,t):
 for p,v,j in straight(obs,t,1.445,1.55,lag=20,extra=lambda v:v.imag>1.3):
  if v.imag<1.3:continue
  u=v/abs(v)*1.5
  yield t[j[0]],p+(v-u)*np.mean(t[j]),u,len(j)

from scales import table,nearest
def artist(n,im):
 # White petals around a green carrier are not additional drops.
 p=spray(im)
 b,g,r=im.astype("f").transpose(2,0,1)
 foliage=cv.blur(g-.5*(r+b),(13,13))
 p=p[foliage[p.imag.astype(int),p.real.astype(int)]<5]
 z=np.r_[p,leaf(im)]
 return np.c_[z.real,z.imag]

def performer(n,images,t):
 o=[spray(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in o])
 # Track four directions simultaneously, including the sparse volley
 # at each endpoint when the source has already stopped.
 for j in range(54):
  x=min(176.4,16.7+8*j)if j<27 else max(16.4,173.3-8*(j-27))
  h=t-(122.94+7.5*j)
  ii=np.flatnonzero((h>=-4)&(h<=116))
  a=np.arange(-5.3,5.31,.25)
  q=h[ii]+17
  r=16+.02*(q*q-np.maximum(0,q-50)**2)
  u=np.exp(1j*np.radians(a[:,None]+[-135,-105,-75,-45]))
  z=x+232j+r[:,None,None]*u
  score=np.exp(-.5*(abs(nearest(cells,ii[:,None,None],z)-z)/1.65)**2).sum((0,2))
  yield round((10+a[np.argmax(score)])*1000)
 seq=[(s,x,end)for s,x,end,n in leaves([leaf(im)for im in images],t) if 10<=s<597 and end-s>=18 and n>=13]
 yield len(seq)
 for s,x,end in seq:yield from (round(s*100),round(x*250),round(min(300,end-s+5)*100))
 for h,p,v,_ in rain(o,t):
  if not(16<h<594):continue
  start=h-6;z=p+start*v
  if not(-10<z.real<202 and -10<z.imag<228):continue
  yield from (round(start*100),round((z.real+12)*250),round((z.imag+12)*250),round((v.real+1)*20000))
