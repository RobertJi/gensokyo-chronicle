import numpy as np
import cv2 as cv
# Light central dash, separated shoulders and a closed tip. This rejects
# static red lettering and the equally red circular background.
teardrop=np.float32([
 [0,0,0,0,0,0,0,0,0],
 [0,35,4,17,88,17,4,35,0],
 [0,64,24,76,190,76,24,64,0],
 [0,45,21,92,210,92,21,45,0],
 [0,18,36,65,139,65,36,18,0],
 [0,0,56,49,50,49,56,0,0],
 [0,0,19,83,88,83,19,0,0],
 [0,0,0,30,70,30,0,0,0],
 [0,0,0,0,0,0,0,0,0]])
def scalesRed(im):
 b,g,r=cv.split(im.astype('f'))
 cc=cv.matchTemplate(g,teardrop,cv.TM_CCOEFF_NORMED)
 y,x=np.where((cc>.665)&(cc==cv.dilate(cc,np.ones((5,5),'uint8'))))
 x+=4;y+=3
 red=cv.blur(r-(g+b)*.5,(5,5))[y,x]
 sel=(red>51)&(g[y,x]>96)&(r[y,x]>152)
 return (x+.5+1j*(y+.5))[sel]
from scales import table,nearest
# In a vertical stream the intercept t-y/v is independent of the age
# of the scale. A single moving origin explains both arms of the V.
# positions predicted from lane spacing
places=[(7.5*i,0)for i in range(10)]+[(63,33),(60,61.5),(65,63.5),(76.5,-18.5),(86,-63),(103,-31),(127,38),(142,68),(146.5,3.5),(151.5,-53),(158,-68),(162.5,-37),(168,-18),(174,-3),(181.5,0),(189,0)]

def mapleXY(n,im):
 z=scalesRed(im)
 return np.c_[z.real,z.imag]

def mapleRows(n,images,t):
 lanes=[24,32,40,54][:1 if n==99 else 3 if n==100 else 4]
 offsets=np.array([s*d-1j*(d-24)for d in lanes for s in [-1,1]])
 obs=[scalesRed(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 for j,(b,dx)in enumerate(places):
  m=96.4 if n==100 else 97.5
  start=(m+dx)+1j*(48+3*(7.5*j-b))
  at=j*7.5
  i=np.where((t>at+1)&(t<at+75))[0][:,None]
  c=start
  for _ in range(4):
   z=c+offsets+3j*(t[i]-at)
   err=nearest(cells,i,z)-z
   mask=abs(err)<3.65
   if mask.sum()<10:break
   c+=np.median(err.real[mask])+np.median(err.imag[mask])*1j
  if abs(c-start)>5:c=start
  yield from [round(c.real*100),round(c.imag*100)]
