"""Measure the aim line, not a per-frame list of projectiles."""
import cv2 as cv
import numpy as np
from scipy.ndimage import median_filter
from measure import peaks
def bean(im):
 b,g,r=im.astype(float).transpose(2,0,1)
 _,_,stats,xy=cv.connectedComponentsWithStats(((g>164)&(r>178)&((r+g)*.5-b>30)).astype('uint8'))
 c=xy[(stats[:,-1]>14)&(stats[:,-1]<91)&(xy[:,1]>9)]+.5
 return c[:,0]+1j*c[:,1]

def rose(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>211)&(b>105)&(g>100)&(g<215)&(b<225)&(abs(g-b)<27)&(w>192)&(d>75)&(y>10)]

def dogXY(n,im):
 z=np.r_[bean(im),rose(im)]
 return np.c_[z.real,z.imag]

def fido(n,images,t):
 if n==25:
  # At high speed the focus indicator disappears. Use measured landmarks.
  anchors=[[66,99,217],[102,99,217],[124,89,217],[136,85,217],[148,61,210],[160,27,175],[172,4,175],[184,24,210],[196,57,217],[208,83,217],[220,90,217],[232,102,217],[244,129,181],[256,168,161],[268,151,199],[280,145,199],[292,131,199],[304,114,205],[316,106,205],[328,97,204],[340,87,204],[352,59,183],[364,20,158],[376,7,208],[388,36,217],[400,34,206],[412,48,213],[424,69,213],[436,74,213],[448,78,203]]
  h,x,y=np.array(anchors).T
  q=np.arange(0,t[-1]+1,3)+63*30/29.752
  return np.rint(np.c_[np.interp(q,h,x),np.interp(q,h,y)].ravel()*16)
 x,y,h={23:(90,217,19),24:(96,217,54),26:(91,217,36)}[n]
 tmpl=images[np.argmin(abs(t-h))][y-10:y+5,x-7:x+7].copy()
 ret=[]
 for im in images:
  q=cv.matchTemplate(cv.copyMakeBorder(im,0,0,7,7,0),tmpl,cv.TM_CCOEFF_NORMED)
  _,s,_,(u,v)=cv.minMaxLoc(q[70:])
  ret.append([u,v+80])
 px,py=np.array(ret).T
 if n==26:
  approx=np.interp(t+68,[140,186,214,260,310,348,368,410,490],[91,125,184,169,105,12,14,72,142])
 else:approx=median_filter(px,21)
 ok=(abs(px-approx)<29)&(py>130)
 q=np.arange(0,t[-1]+1,3)
 def select(z):return np.interp(q,t[ok],median_filter(z[ok],5))
 return np.rint(np.c_[select(px),select(py)].ravel()*16)
