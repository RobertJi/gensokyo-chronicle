from measure import peaks
import cv2 as cv
import numpy as np
def cobalt(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 ok=(w>218)&(b>217)&(b>r+9)&(g>182)&(d>53)
 return (x+1j*y)[ok]
def shadow(im):
 y,x=np.where(cv.blur(np.max(im,axis=2).astype("f"),(3,3))<24)
 return x+.5+1j*(y+.5)
def shadows(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=cv.blur(np.maximum(b,r),(3,3))
 q=cv.blur(np.maximum(b,r),(11,11))-m
 _,label,stats,cent=cv.connectedComponentsWithStats(np.uint8((m<31)&(q>28)))
 h=(stats[:,4]>=4)&(stats[:,4]<82)
 return cent[h,0]+.5+1j*(cent[h,1]+.5)
from scales import table,nearest
def law(t,ang,epoch,step=6,speed=3.25):
 j,k,l=np.indices((int(t[-1]/6),3,3)).reshape(3,-1)
 a=np.radians(ang+39*j-2*k+120*l)
 u=np.exp(1j*a)
 h=t[:,None]-epoch-j*step-k*2
 r=np.minimum(96/abs(u.real),112/abs(u.imag))
 w=np.where(abs(u.real)*112>abs(u.imag)*96,-u.conj(),u.conj())
 return h,r,u,w


def outside(n,im):
 z=cobalt(im)
 return np.c_[z.real,z.imag]

def reflection(n,images,t):
 # All 40 triples of spokes repeat after 240 ticks. Measure the
 # reflected ray's lag once it has settled to constant speed.
 obs=[cobalt(im)for im in images]
 h,r,u,w=law(t,90,0)
 cells=table([np.c_[z.real,z.imag]for z in obs])
 i,j=np.where((h>65)&(h<175))
 off=h[i,j]-r[j]/3.25
 q=96+112j+r[j]*u[j]+(off+5.5)*w[j]
 err=(nearest(cells,i,q)-q)/w[j]
 lag=np.median(err[abs(err)<3].real)
 yield round(1000*(5.5+lag))
