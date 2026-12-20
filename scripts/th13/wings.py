"""Double 16-way rings, then fit each bird's slope and fall separately."""
from beasts import *
from night import neighbours,fetch
releases=[[96.4,56.25,18.1],[84.3,48.3,1.15],[97.8,54,15.75],[112,57,14.6],[125.85,52,19.3],[116.4,63,11.8],[130.85,62.4,10.35],[116.2,59,13.9],[128,67.5,.8],[115.7,59.1,21.9],[101,56.7,2.4]]

def birds(im):
 x,y,w,h,k=beast(im,2).T
 return np.c_[x,y][(w>=12)&(w<=19)&(h<15)&(h>=6)&(k>50)]

def fit(d,p,t):
 f=np.arange(int(t+2),min(len(d),int(t+150)),2)
 def sweep(a,b,c):
  a,b,c=[s.ravel()for s in np.meshgrid(a,b,c)]
  z=p+1j*np.exp(1j*a[:,None])*b[:,None]*np.maximum(0,f-t-c[:,None])**2
  err=abs(fetch(d,f,z)-z)
  w=np.maximum(0,1-(err/4)**2).sum(1)
  j=w.argmax()
  return a[j],b[j],c[j],w[j]
 a,b,c,s=sweep(np.arange(-.21,.211,.03),[.0175],[0,.5])
 return sweep(a+np.arange(-.03,.031,.005),b+np.arange(-.00025,.00026,.000125),c+np.arange(-.5,.51,.25))

def calibrate(n,ims):
 z=[birds(im) for im in ims]
 d=neighbours([p[:,0]+1j*p[:,1]for p in z])
 data=[]
 for j,(x,y,a) in enumerate(releases[:10]):
  data.extend([round(x*256),round(y*256),round(a*256)])
  for i in range(32):
   r=70.4 if i<16 else 102.4
   p=x+1j*y+r*np.exp(1j*np.deg2rad(a+i*22.5))
   b,v,c,s=fit(d,p,j*50+33)
   if s<5:
    b,v,c=np.sin(i*91+j*17)*.16,.0175,0
    if p.real< -5 or p.real>197 or p.imag< -5:v=0
   data.extend([round(10000*(1+b)),round(v*1e6),round(1000*(c+6))])
 return data
