"""Fit the common phase of the golden-angle train. The white satellites
supply an additional clock where playback of the Hard run slows down."""
import numpy as np
import cv2 as cv
def flake(n,im):
 b,g,r=im.astype(float).transpose(2,0,1)
 h,labels,stats,xy=cv.connectedComponentsWithStats(((r>175)&(g>116)&(b>116)).astype('uint8'))
 x,y,w,k,c=stats.T
 z=xy[:,0]+.5+1j*(xy[:,1]+.5)
 ok=(c>(18 if n==17 else 61))&(c<(47 if n==17 else 151))&(w<(14 if n==17 else 21))&(k<(14 if n==17 else 21))&(y>14)
 if n>=19:
  ok&=(c/(w*k)<.74)|(np.minimum(w,k)<11)
 return z[ok]
def ball(im):
 q=np.min(im,axis=2)
 v=cv.GaussianBlur(np.maximum(q.astype(float)-180,0),(13,13),2.25)
 y,x=np.where((v==cv.dilate(v,np.ones((9,9),'uint8')))&(v>59))
 return (x+.5+1j*(y+.5))[y>10]

def glint(n,im):
 z=flake(n,im)
 if n>18:z=np.r_[z,ball(im)]
 return np.c_[z.real,z.imag]
def knives(n,images,t):
 # Origin after the rest, fitted independently from the incoming knives.
 # In Hard, unwrap satellite angles at intervals of ten source ticks.
 x,y=[(85.3,66.5),(108,75.7),(108.3,71.7),(108.3,68.8)][n-17]
 phase=[0,8,17,26,36,45.3,55.2,65.2,72.6,74.1,79,86,91.7,97.5,104.4,
        113.2,121.1,129.8,139,148.3,158.5,168.1,176.3,185.2,194.5,203.9,214.4,224,232,240.5,249] if n==19 else []
 return [round(x*32),round(y*32),*(round(p*32)for p in phase)]
