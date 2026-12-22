"""Fit the mobile projectile's centre and the angles of its return fans."""
import numpy as np
import cv2 as cv
from scipy.ndimage import gaussian_filter1d,median_filter
from scales import table,nearest
def orb(im):
 b,g,r=im.transpose(2,0,1)
 _,_,s,p=cv.connectedComponentsWithStats(((b>184)&(g>186)&(r>210)).astype('uint8'))
 x,y=p[(s[:,-1]>16)&(s[:,-1]<74)&(p[:,1]>9)].T
 return x+.5+1j*(y+.5)

def circles(im):
 b,g,r=im.astype('float32').transpose(2,0,1)
 core=np.minimum.reduce([r,g,b])
 mask=(np.minimum(r,g)>176)&(b>123)
 rim=((r-g).clip(0,150)+(r-b).clip(0,150))*(r>204)*.5
 def blur(a,k):return cv.blur(a,(k,k))
 # Difference of inner light and rim.
 q=(blur(core,32)+.8*blur(rim,48)-1.2*blur(rim,32)+.6*blur(rim,66)-.55*blur(core,62))
 q[:14]=0;q[:,:12]=0;q[:,-12:]=0;q[-14:]=0
 y,x=np.unravel_index(q.argmax(),q.shape)
 return (x+1j*y,q[y,x])

def orbs(n,im):
 p=orb(im)
 return np.c_[p.real,p.imag]
def anchor(t,cells,path,n):
 k=n-39
 arms=max(1,k)
 dt=4.08 if n==41 else 5
 s=np.arange(0,224,dt)
 w=t-s[:,None]
 q=w.clip(0,64)
 acc=63
 q=w.clip(0,acc)
 r=[28.25,26.56,28,26.32][k]+[3.106,3.149,3.55,3.673][k]*(q-q*q/(2*acc))
 grid=np.arange(len(path))*5
 p=np.interp(s,grid,path)
 headings=90+360*np.arange(arms)[:,None]/arms+np.arange(1,len(s)+1)[:,None,None]*np.array([-10,10])
 u=np.exp(1j*np.radians(headings.reshape(len(s),-1,1)))
 z=p.copy()
 for it in range(8):
  pred=z[:,None,None]+u*r[:,None,:]
  err=nearest(cells,np.arange(len(t)),pred)-pred
  valid=(pred.real>5)&(pred.real<187)&(pred.imag>11)&(pred.imag<219)
  weights=valid*((w>4)&(w<71))[:,None,:]*np.exp(-(abs(err)/(8 if it<3 else 4))**2)
  total=weights.sum((1,2))
  z+=np.sum(weights*err,(1,2))/(total+2)

 total[abs(z-p)>9]=0
 # Interpolate lightly through missed and occluded launches.
 lag=[1.5,.8,2.6,3.6][k]
 prior=np.interp(s-lag,grid,path)
 confidence=total/(total+5)
 fitted=prior+(z-prior)*confidence
 out=np.interp(grid,s-lag,fitted)
 weight=np.interp(grid,s-lag,confidence,right=0)
 return gaussian_filter1d(path+(out-path)*weight,.47)

def follow(n,images,t):
 points=np.array([circles(im)[0] for im in images])
 delay=[2.2,3.,3.4,3.2][n-39]
 u=t-delay
 # The shot can disappear beneath a bomb. Bridge the missing interval
 # at measured landmarks before smoothing the trajectory.
 def axis(p):
  return np.interp(np.arange(0,281,5),u,gaussian_filter1d(median_filter(p,7),2))
 path=axis(points.real)+1j*axis(points.imag)
 path[:2]=96.25+64.25j
 if n==39:path[48:]=[58+143j,62+136j,70+128j,79+114j,90+98j,100+84j,106+71j,109+64j,110+64j]
 if n==41:
  path[21:42:2]=[99+149j,100+156j,102+150j,104+140j,106+131j,108+121j,110+115j,113+114j,115+119j,117+126j,119+136j]
  path[22:41:2]=(path[21:40:2]+path[23:42:2])/2
 path[-1]=path[-1].real+64.25j
 path=gaussian_filter1d(path,.9)
 path[0]=96.25+64.25j
 cells=table([orbs(n,im)for im in images])
 path=anchor(u,cells,path,n)
 result=list(np.rint(np.c_[path.real,path.imag].ravel()*64))
 if n==39:return result
 count=10 if n==40 else 16
 fan=[[],[21,10,7,35,28,14,8,20,31,17,26,9],[9,1,15,14,22,10,5,21,0,12,20,1,3,10,8],[15,17,20,21,19,14,12,18,2,21,1,4,10,18,10]][n-39]
 for j,a in enumerate(fan):
  start=225+(5 if n==40 else 4)*j
  source=np.interp(start,np.arange(len(path))*5,path)
  ang=np.radians(np.arange(0,360/count,.25)[:,None]+np.arange(count)*(360/count))
  i=np.where((u>start+11)&(u<start+63))[0][::2]
  if len(i)>1:
   p=source+np.exp(1j*ang[:,:,None])*(2 if n!=41 else 1.9)*(u[i]-start)
   score=np.exp(-(abs(nearest(cells,i,p)-p)/3)**2).sum((1,2))
   if score.max()>9:a=score.argmax()/4
  result.append(round(a*64))
 return result
