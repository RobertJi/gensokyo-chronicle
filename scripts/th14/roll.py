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

def fire(im):
 z,r,c=balls(im);return z[(r>=4.5)&(r<8.5)]

from scales import table,nearest
def rollXY(im):
 z=fire(im)
 return np.c_[z.real,z.imag]

def triplet(images,t):
 obs=[fire(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 pts=np.hstack(obs)
 tm=np.repeat(t,list(map(len,obs)))
 out=[]
 for i in range(10):
  h=61.8+i*40
  swing=np.sin(np.deg2rad(i*40))
  turn=60-i*30
  for k,(x,y,ang)in enumerate([(6.6-8*swing,128,turn),(96-80*swing,96,90),(185.4-8*swing,128,180-turn)]):
   src=x+1j*y
   q=(tm>h+10)&(tm<h+168)
   v=(pts[q]-src)/(tm[q]-h)
   v=v[(abs(v)>.92)&(abs(v)<3.96)&(abs((np.angle(v,deg=True)-ang+90)%180-90)<32)]
   grid=np.histogram2d(v.real,v.imag,bins=320,range=[[-4,4],[-4,4]])[0]
   grid=cv.GaussianBlur(grid,(5,5),1)
   r,s=np.where((grid==cv.dilate(grid,np.ones((5,5))))&(grid>.4))
   v=(r+.5+1j*(s+.5))*.025-4-4j
   ii=np.where((t>h+6)&(t<h+180))[0][:,None]
   age=t[ii]-h
   for width in (4,3,2.5,2.1):
    p=src+age*v
    b=nearest(cells,ii,p)-src
    w=np.maximum(0,1-(abs(b-age*v)/width)**2)
    v=(w*age*b).sum(0)/np.maximum(1,(w*age*age).sum(0))
   score=w.sum(0)*np.sqrt(abs(v))
   keep=[]
   for j in np.argsort(-score):
    if score[j]<10:break
    if any(abs(v[j]-u)<.046*abs(u) for u in keep):continue
    keep.append(v[j])
    out.extend([3*i+k,round(v[j].real*5000+25000),round(v[j].imag*5000+25000)])
 return out
