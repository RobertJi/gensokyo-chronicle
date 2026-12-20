"""Measurements for the Extra stage, in 30 Hz source frames."""
import cv2 as cv
import numpy as np

def wings(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 light=cv.GaussianBlur(g,(3,3),.7)
 d=light-cv.blur(g,(5,5))
 q=cv.blur(r-g,(5,5))
 v=d+.35*q
 y,x=np.where((v==cv.dilate(v,np.ones((6,6),'f')))&(q>38)&(light>142)&(d>22))
 return np.c_[x+.5,y+.5,v[y,x]]

def butterflies(field):
 from curves import paths
 rows=[]
 for row in sorted(paths([wings(im) for im in field[143:661]]),key=len,reverse=True):
  t,x,y,_=np.array(row).T
  z=x+1j*y
  v,b=np.polyfit(t,z,1)
  if not 2.13<abs(v)<2.27 or v.imag<1.7:continue
  v*=2.2/abs(v)
  b=(z-v*t).mean()
  if np.median(abs(v*t+b-z))>.85:continue
  if any(abs((w-v)*t.mean()+p-b)<4.3 and abs(w-v)<.134 for w,p,s in rows):continue
  start=max(0,int(t[0])- (11 if y[0]<19 else 5))
  if start<474:rows.append((v,b,start))
 out=[]
 for v,b,s in sorted(rows,key=lambda a:a[2]):
  p=b+s*v
  out.extend([s,round(4000+100*p.real),round(4000+100*p.imag),round(np.angle(v,deg=True)*100)])
 return out

def snow(im):
 p=im.min(2).astype('f')
 q=cv.GaussianBlur(p,(7,7),1.35)
 y,x=np.where((q>202)&(q==cv.dilate(q,np.ones((7,7),'f'))))
 return x+.5+1j*(y+.5)
def discover(field):
 from scipy.optimize import least_squares
 out=[]
 for f in range(110,720):
  z=snow(field[f])
  if len(z)<15:continue
  p0=np.median(z.real)+1j*np.median(z.imag)
  p=z[abs(z-p0)<100]
  if len(p)<17:continue
  def err(w):
   return abs(p-w[0]-1j*w[1])-w[2]
  b=least_squares(err,[p0.real,p0.imag,np.median(abs(p-p0))],loss='cauchy').x
  p=p[abs(err(b))<1.8]-b[0]-1j*b[1]
  if len(p)<16:continue
  a=(np.exp(1j*np.arange(24,53)[:,None]*np.angle(p))).mean(1)
  i=abs(a).argmax()
  if abs(a[i])<.53:continue
  out.append([f,*b,24+i,np.angle(a[i],deg=True)/(i+24),abs(a[i])])
 return np.array(out)

def express(field):
 obs=discover(field)
 out=[]
 t=113
 for i in range(29):
  q=obs[(obs[:,0]>=t+12)&(obs[:,0]<t+22)&(obs[:,4]==32)]
  if not len(q):q=obs[(obs[:,0]>=t+8)&(obs[:,0]<t+23)]
  a=np.angle(np.sum(np.exp(1j*np.deg2rad(32*q[:,5]))),deg=True)/32
  x,y=np.median(q[:,1:3],axis=0)
  out.extend([t-113,round(100*x),round(100*y),round(100*a%36000)])
  t+=max(15,30-i)
 return out

from measure import peaks
def rice(im):
 p=peaks(109,im)
 x,y,b,g,r,m,w,z,d=p.T
 return p[(r>b+32)&(m>144)&(r>155)&(d>38)&(w>85)]

def phaseCube(field):
 q=[]
 for im in field[64:733]:
  p=rice(im)
  h=np.zeros((224,192),'f')
  h[p[:,1].astype(int),p[:,0].astype(int)]=1.
  q.append(cv.GaussianBlur(h,(7,7),1.15))
 return np.array(q)


def creeping(field,x=96.1,y=160.25,offset=160.5,dt=1):
 q=phaseCube(field)
 f=np.arange(69,660)
 d=np.arange(8,327,4)
 t=f[:,None]+d[None,:]-64
 valid=t<len(q)
 start=x+1j*y+64*np.exp(1j*np.deg2rad((f-offset)*2))
 a=np.exp(1j*np.deg2rad(np.arange(360)))
 score=np.zeros((len(f),360))
 for j,h in enumerate(d):
  z=start[:,None]+.5*(h-dt)*a
  m=valid[:,j,None]&(z.real>1)&(z.real<191)&(z.imag>12)&(z.imag<220)
  u,v=np.where(m)
  score[u,v]+=q[t[u,j],z.imag[u,v].astype(int),z.real[u,v].astype(int)]
 w=score.reshape(len(f),3,120)
 w=w.sum(1)+.45*np.sort(w,axis=1)[:,1]
 i=w.argmax(1)
 a=np.arange(len(f))
 left,right=w[a,(i-1)%120],w[a,(i+1)%120]
 angle=i+.5*(right-left)/np.maximum(.001,2*w[a,i]-left-right)
 return np.rint(angle%120*100).astype(int).tolist()
