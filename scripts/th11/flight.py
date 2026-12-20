"""Refine straight flights across overlaps using intensity maxima.
Each connected section votes for a velocity. Gradually widen the time
window and reject proposals which lose support before reaching an edge.
"""
import cv2 as cv
import numpy as np
from braids import trace

def fit(obs,speed=None):
 # Index the nearest observed centre with a two-dimensional lookup.
 frames=len(obs)
 cells=np.full((frames,224,192,2),-1000,np.int16)
 for t,p in enumerate(obs):
  if not len(p):continue
  z=np.ones((224,192),'uint8')
  x,y=p[:,:2].astype(int).T
  z[y,x]=0
  dist,labels=cv.distanceTransformWithLabels(z,cv.DIST_L2,5,labelType=cv.DIST_LABEL_PIXEL)
  q=np.stack(np.nonzero(z==0)[::-1],1)
  tab=np.zeros((len(q)+1,2),'i')
  tab[labels[y,x]]=np.stack([x,y],1)
  cells[t]=tab[labels]
 seqs=trace(0,[np.pad(a,((0,0),(0,9-a.shape[1]))) if a.shape[1]<9 else a for a in obs],lambda n,t,p:1)
 proposals=[]
 for seq in seqs:
  for start in range(0,len(seq)-10,16):
   z=np.asarray(seq[start:start+27])
   f,x,y=z[:,:3].mean(0)
   t=z[:,0]-f
   u,v=t@z[:,1:3]/(t@t)
   if speed is not None and abs(np.hypot(u,v)-speed)>.19:continue
   if speed is None and not .81<np.hypot(u,v)<5:continue
   proposals.append([round(f),x+u*(round(f)-f),y+v*(round(f)-f),u,v])
 if not proposals:return []
 f,x,y,u,v=np.array(proposals).T[:,:,None]
 f=f.astype(int)
 for span in [15,25,40,65,95,125,155]:
  dt=np.arange(-span,span+1,2)[None,:]
  t=f+dt
  xx=x+u*dt;yy=y+v*dt
  ix=xx.astype(int).clip(0,191);iy=yy.astype(int).clip(0,223)
  a,b=cells[t.clip(0,frames-1),iy,ix].transpose(2,0,1)+.5
  err=(a-xx)**2+(b-yy)**2
  weights=np.maximum(0,1-err/15)*((t>=0)&(t<frames))
  avg=lambda z:(z*weights).sum(1,keepdims=True)
  w=avg(1)+1e-8;mt=avg(dt)/w;den=avg((dt-mt)**2)+1e-8
  u=avg(a*(dt-mt))/den;v=avg(b*(dt-mt))/den
  x=avg(a)/w-u*mt;y=avg(b)/w-v*mt
 support=((t>=0)&(t<frames)&(xx>=3)&(xx<189)&(yy>=13)&(yy<219))
 ratio=avg(1)/np.maximum(1,support.sum(1,keepdims=True))
 out=[]
 for i in np.argsort(-(ratio+.0015*w)[:,0]):
  if w[i,0]<8 or ratio[i,0]<.15:continue
  vel=complex(u[i,0],v[i,0])
  if speed is not None and abs(abs(vel)-speed)>.11:continue
  if speed is None and not .84<abs(vel)<5:continue
  j=int(f[i,0]);p=complex(x[i,0],y[i,0])-j*vel
  if any(abs(p-a+(vel-b)*((j+k)/2))+38*abs(vel-b)<6.8 for a,b,k in out):continue
  out.append((p,vel,j))
 return out
