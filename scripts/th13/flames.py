"""Ignition front velocity and two-stage flame acceleration in half-field units."""
import numpy as np
import cv2 as cv
from night import neighbours,fetch
def fire(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=cv.GaussianBlur(b*.78+g*.22,(5,5),1.1)
 v=m-cv.blur(m,(13,13))
 y,x=np.where((m==cv.dilate(m,np.ones((7,7),'f')))&(m>185)&(r>214)&(v>34))
 q=cv.blur(g-b,(11,11))[y,x]
 u=cv.blur(r-b,(11,11))[y,x]
 sel=(y>10)&(u>25)&(y<218)
 return np.c_[x+.5,y+.5,q,u,r[y,x],g[y,x],b[y,x],m[y,x],v[y,x]][sel]

def distance(h):
 k=(h-30).clip(0,60)
 return .1*h+k*(h-30-.5*k)/60

def collect(n,ims):
 k=[1,1.195,.995,1][n-71]
 lag=[6.3,6.8,5.4,6.45][n-71]
 obs=[fire(im)for im in ims]
 pts=[x[:,0]+1j*x[:,1]for x in obs]
 table=neighbours(pts)
 heat=np.zeros((len(obs),224,192))
 for i,values in enumerate(obs):
  x,y,q=values[:,:3].T
  heat[i,y.astype(int),x.astype(int)]=q
 times=np.arange(len(obs))*k
 candidates=[]
 for g in range(2):
  # The front moves two units per tick. Seed clusters where a nearly
  # stationary light persists for the first half second after ignition.
  samples=np.concatenate([z[(h-z.imag*.5<lag+24)&(h-z.imag*.5>lag-4)&(z.imag<195)]for z,h in zip(pts,times-g*180)])
  histogram=np.zeros((224,192),'f')
  np.add.at(histogram,(samples.imag.astype(int),samples.real.astype(int)),1)
  peaks=cv.GaussianBlur(histogram,(9,9),1.62)
  y,x=np.where((peaks>.26)&(peaks==cv.dilate(peaks,np.ones((7,7),'f'))))
  for x0,y0 in zip(x,y):
   b0=g*180+lag+y0/2
   ii=np.where((times>=b0-2)&(times<=b0+153))[0][::3]
   if len(ii)<6:continue
   U=np.exp(1j*np.deg2rad(np.arange(0,360,3)))[:,None]
   c=x0+.5+1j*(y0+.5)
   h=times[ii]-b0
   z=c+U*(distance(h)-.83)
   err=abs(fetch(table,ii,z)-z)
   rank=np.maximum(0,1-err/3.5)@(1+np.minimum(h,75)/75)
   directions=U[rank.argsort()[-5:],0]
   b=(b0+np.arange(-3.5,4.1,1))[:,None]
   ii=np.arange(max(0,round((b0-4)/k)),len(times))
   h=times[ii]-b
   D=distance(h)
   phi=np.repeat(directions,len(b))
   b=np.tile(b,(len(directions),1));D=np.tile(D,(len(directions),1))
   p=c-.8*phi
   for limit in [4.3,3.5,3.1,2.8]:
    z=p[:,None]+phi[:,None]*D
    q=fetch(table,ii,z)
    w=np.maximum(0,1-abs(q-z)**2/limit**2)*(times[ii]>b-3)
    diff=q-p[:,None]
    angle=np.sum(diff*D*w,axis=1)
    phi=np.exp(1j*np.angle(angle+phi*10))
    p=((w*(q-phi[:,None]*D)).sum(1)+2*(c-.85*phi))/(w.sum(1)+2)
   good=abs(q-z)<2.55
   scores=(w+.27*good).sum(1)-abs(b[:,0]-b0)*.33
   j=scores.argmax()
   if scores[j]<11 or (good[j]&(h[0]<27)).sum()<8:continue
   pos=p[j];theta=phi[j];birth=b[j,0]
   sel=good[j]
   z=q[j,sel]
   temp=heat[ii[sel],z.imag.astype(int),z.real.astype(int)]
   yellow=(np.median(temp[:48])>(-2 if n==72 else 9)) or pos.imag>[94,110,110,110][n-71] and np.median(temp)>-5
   candidates.append((scores[j],birth,pos,theta,yellow))
 out=[]
 for _,b,p,v,y in sorted(candidates,key=lambda row:-row[0]):
  if any(abs(b-u)<12 and abs(p-w)<6 for u,w,*_ in out):continue
  out.append((b,p,v,y))
 return out
def calibrate(n,ims):
 result=[]
 for b,p,v,y in collect(n,ims):
  result.extend([round(b*128),round((p.real+10)*256),round((p.imag+10)*256),
    round((np.angle(v)%(2*np.pi))*5000)*2+int(y)])
 assert min(result)>=0 and max(result)<65536
 return result
