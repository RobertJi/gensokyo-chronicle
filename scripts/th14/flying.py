"""Fit paused circles before their outward acceleration. At this point
a source may already have rotated to the next emission point."""
import numpy as np
import cv2 as cv
from scales import scales

heads={
11:(146.7,[(51,77),(50,57),(57,41),(93,34),(94,35),(96,34),(132,36),(143,51),(143,70)]),
12:(167,[(104,35),(105,37),(108,38),(139,53),(141,71),(134,89),(81,95),(75,84),(74,76)]),
13:(111.6,[(117,103),(98,105),(83,98),(75,71),(73,71),(68,68),(66,25),(83,16),(102,12)]),
14:(151.5,[(122,84),(114,85),(110,84),(106,83),(105,82),(94,96),(85,97),(75,96),(65,92),(55,83),(59,35),(68,27),(79,25),(89,25),(95,29)])}

def streaks(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 vertical=cv.blur(im.min(2).astype('f'),(3,15))
 y,x=np.where((vertical>159)&(b>168)&(g>150)&(r>215)&(vertical==cv.dilate(vertical,np.ones((1,5),'f'))))
 return np.c_[x+.5,y+.5][(y>11)&(x>5)&(x<187)][::3]

def pieces(im):
 return np.r_[scales(im),streaks(im)]

def flying(n,a,t):
 first,centres=heads[n]
 first-=[130,150,95,135][n-11]
 points=[scales(im)for im in a]
 fit=[round(first*128)]
 for j,(x,y)in enumerate(centres):
  w,k=divmod(j,5 if n==14 else 3)
  birth=first+w*80+k*(10 if n==14 else 15)
  z=np.concatenate([p for p,dt in zip(points,t)if 18<dt-birth<(51 if n==14 else 76)])
  z=z[:,0]+1j*z[:,1]
  z=z[abs(abs(z-x-1j*y)-33)<3]
  N=(n-10)*10+w
  u,v=np.mgrid[-1:1.1:.25,-1:1.1:.25]
  origins=x+1j*y+(u+1j*v).flatten()
  ray=z-origins[:,None]
  harmonic=(np.exp(1j*N*np.angle(ray))*np.exp(-.75*(abs(ray)-33)**2)).sum(1)
  i=abs(harmonic).argmax()
  c=origins[i]
  fit.extend([round(c.real*128),round(c.imag*128),round((np.angle(harmonic[i])%(2*np.pi))*10000)])
 return fit

# Positions every half-second. The first two rows are the measured x
# and y of the head. The final approach is followed by a soft return.
pursuit={
 15:([96,96,95,95,96,96,97,98,97,96,95,94,94,93,92,84,72,61,56,56],
     [40,41,53,68,82,91,96,100,112,127,142,153,156,159,168,181,190,194,195,193]),
 16:([96,95,95,96,96,96,96,97,98,99,100,100,99,99,100,103,109,109],
     [40,43,58,73,85,94,97,100,111,126,141,152,155,158,166,178,188,192]),
 17:([96,96,96,93,92,90,90,90,88,87,86,85,84,83,83,88,95,101,102],
     [40,42,53,69,83,94,96,102,113,128,143,153,155,160,172,185,198,207,210]),
 18:([96,96,96,95,94,94,93,93,92,92,92,92,92,92,86,78,72,69,70],
     [40,42,54,69,84,93,96,101,113,128,143,153,155,160,172,183,196,205,209])
}

def chase(n):
 x,y=pursuit[n]
 return [len(x)]+x+y

def redlight(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 # The thin pink beams have a white spine, and saturated red flanks.
 edge=cv.dilate(r-g,np.ones((5,5),'f'))
 y,x=np.where((r>203)&(g>131)&(b>123)&(edge>55))
 keep=(y>12)&(np.hypot(x-96,y-72)>14)
 return np.c_[x[keep]+.5,y[keep]+.5][::5]
