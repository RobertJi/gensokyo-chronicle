import numpy as np
import cv2 as cv
def pearl(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 c=np.minimum.reduce([b,g,r])
 y,x=np.where((c==cv.dilate(c,np.ones((3,3),'f')))&(c>147))
 return x+.5+1j*(y+.5)
def greens(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 c=cv.GaussianBlur(g-(b+r)*.5,(3,3),.65)
 y,x=np.where((c==cv.dilate(c,np.ones((4,4),'f')))&(c>22)&(g>115))
 return x+.5+1j*(y+.5)

from scipy.signal import find_peaks

def peas(im):
 z=np.r_[pearl(im),greens(im)]
 return np.c_[z.real,z.imag]

def footpath(n,images,t):
 speed=[1.5,1.5,1.49,1.6][n-85]
 count=130 if n==85 else 129
 gap=2 if n==85 else 1
 center=96+72j
 z=[pearl(im)-center for im in images]
 p=np.hstack(z)
 age=np.repeat(t,[len(q)for q in z])
 dt=age-(abs(p)-90)/speed
 ok=(abs(p)>37)&(abs(p)<136)
 weights=np.bincount(np.maximum(0,np.round(2*dt[ok]).astype(int)))
 times=find_peaks(weights,height=weights.max()*.22,distance=16)[0]/2
 green=[greens(im)-center for im in images]
 starts=[]
 for h in times:
  if h<70 or h>t[-1]-15:continue
  h=np.median(dt[ok&(abs(dt-h)<1.45)])
  subset=ok&(abs(dt-h)<1.4)&(abs(p)>75)
  u=np.angle(-1j*p[subset])
  phase=np.angle(np.mean(np.exp(1j*u*count)))
  index=np.round((count*u-phase)/(2*np.pi)).astype(int)
  test=np.arange(-15,16)
  support=(test[:,None]==index).sum(1)
  # White beads cover the ring except at the stopped green bead.
  base=test[:1-gap or None]+(gap-1)*.5
  a=(phase+base*2*np.pi)/count
  empty=np.convolve(support,np.ones(gap),'valid')
  marker=(102 if n==88 else 96)*1j*np.exp(1j*a)
  score=np.zeros(len(a))
  for k in np.where((t>h+8)&(t<h+53))[0]:
   if len(green[k]):score+=np.maximum(0,1-(abs(marker[:,None]-green[k]).min(1)/2.8)**2)
  j=np.argmax(score-.58*empty-15*abs(a))
  starts.append([round(50*h),round((a[j]+1)*30000)])
 out=[round(speed*10000),count,gap,[2450,1400,1200,1050][n-85]]
 print(n,'rings',len(starts),'gaps',np.round(np.diff(np.array(starts)[:,0])/50,1))
 for row in starts:out.extend(row)
 return out
