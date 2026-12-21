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

def globes(im):
 z,r,c=balls(im)
 q=z[(abs(c)>19)&(z.imag>7)]
 return np.c_[q.real,q.imag]

def enlarge(n,images,t):
 u=[89,90,91,92].index(n)
 first=[74,74.2,71.5,72][u]
 times=t
 ways=[1,2,2,3][u]
 count=[42,47,49,56][u]
 v=[1.58,1.58,1.67,1.68][u]
 acc=[.072,.072,.079,.080][u]
 # Position of the mallet in release order, including the first
 # displacement of the source once the hearts appear.
 knots=[
  [(0,96,63.5),(36,96,63.5),(39,103,64),(43,103,64)],
  [(0,96,64),(35,96,64),(39,87,59),(42,87,59),(46,96,57)],
  [(0,96,64),(35,96,64),(39,87,62),(42,87,62),(46,94,68)],
  [(0,96,64),(35,96,64),(39,104,64),(42,104,64),(45,97,69),(47,97,69),(50,89,65),(53,89,65),(56,81,70)]
 ][u]
 key,x,y=np.array(knots).T
 j=np.arange(count)
 center=np.interp(j,key,x)+1j*np.interp(j,key,y)
 lag=[[(0,-.3)],[(0,-.5),(5,0),(15,5),(21,5),(32,8.6)],[(0,-.4),(6,1.2),(18,.7),(25,2.1)],[(0,-.25)]][u]
 h=first+10*j+np.interp(j,*np.array(lag).T)
 raw=[]
 for k,im in enumerate(images):
  z,r,c=balls(im)
  for p,s,a in zip(z,r,c):
   if abs(a)>21 and s+1<min(p.real,192-p.real,p.imag,224-p.imag):raw.append([t[k],p.real,p.imag,s,a])
 stamp,x,y,r,c=np.array(raw).T
 z=x+1j*y
 for i in j:
  # Gather votes from the opposite spirals for one launch center.
  ok=(stamp>h[i]-12)&(stamp<h[i]+42)&(abs(c)>43)
  samples=z[ok]
  theta=np.where(c[ok]<0,180-20*i,20*(i-12))
  rays=np.exp(1j*np.deg2rad(theta[:,None]+30*(np.arange(ways)-(ways-1)/2)))
  for k in range(3):
   dt=stamp[ok]-h[i]
   q=center[i]+(39+v*dt+.5*acc*dt**2)[:,None]*rays
   err=(samples[:,None]-q)
   b=abs(err)<4
   if b.sum()<8:break
   e=err[b]
   g=((v+acc*dt)[:,None]*rays)[b]
   delta=np.linalg.lstsq(np.vstack([np.c_[np.ones(len(g)),np.zeros(len(g)),-g.real],np.c_[np.zeros(len(g)),np.ones(len(g)),-g.imag],np.diag([3,3,4])]),np.r_[e.real,e.imag,[0]*3],rcond=None)[0]
   center[i]+=.5*complex(*delta[:2]);h[i]+=.56*delta[2]
 out=[ways,round(v*1e4),round(acc*1e5),count]
 for s,p in zip(h,center):out.extend([round(s*100),round(p.real*100),round(p.imag*100)])
 # The middle heart is aimed. The two side hearts separate by about
 # eleven degrees. Fit at the point where their speed has settled.
 for i in range([6,7,8,9][u]):
  mid=[292,299,292,290][u]+30*i
  if n==90:mid+=min(4,i)
  if n>90:mid-=max(0,i-4)*1.6
  p=np.interp(mid,h,center)
  a=np.angle((z-p)/1j,deg=True)
  ok=(y>105)&(r>=(6.4 if n<91 else 8))&(c< -22)&(c>-54)&(abs(stamp-abs(z-p)*.5-mid)<6)
  search=np.arange(-53,53,.25)
  offsets=np.array([0]if n==89 else[-11.5,0,11.5])
  err=abs(a[ok,None,None]-search[None,:,None]-offsets).min(2)
  vote=np.maximum(0,1-(err/3)**2).sum(0)
  angle=search[np.argmax(vote-.002*search**2)]
  out.extend([round(100*mid),round(400*(60+angle))])
 return out
