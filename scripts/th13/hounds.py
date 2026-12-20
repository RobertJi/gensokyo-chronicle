"""Infer the descent of each green orb and the subsequent charging arc."""
from beasts import *
from night import neighbours,fetch
from scipy.spatial import cKDTree
def green(ims):
 z=[];dogs=[]
 for im in ims:
  x,y,w,h,n=beast(im,1).T
  ball=(w<12)&(h<=12)&(n>31)
  z.append(x[ball]+1j*y[ball])
  dog=(w>10)&(n>70)
  dogs.append(x[dog]+1j*y[dog])
 return z,dogs
def drops(ims):
 z,dogs=green(ims)
 p=np.concatenate(z);f=np.repeat(np.arange(len(z)),list(map(len,z)))
 x=p.real;y=p.imag;t=f-y/3.2
 coords=np.c_[x,t*3]
 tree=cKDTree(coords);near=tree.query_ball_tree(tree,4)
 used=np.zeros(len(f),bool);rows=[]
 for i in np.argsort([-len(ix)for ix in near]):
  g=np.array(near[i]);g=g[~used[g]]
  if len(g)<7:continue
  v,b=np.polyfit(f[g],x[g],1)
  h=np.median(t[g])
  ok=(abs(t-h)<1.35)&(abs(x-b-f*v)<2.6)
  used[ok]=1
  if np.ptp(f[ok])<9 or abs(v)>.11:continue
  rows.append([h,b+v*h,v,np.max(f[ok])-h])
 return np.array(sorted(rows)),neighbours(dogs)

def dogleg(z,t,v,h,d):
 f=np.arange(int(t+h)-6,min(len(d),int(t+h)+97))
 sign=1 if z<96 else -1
 def evaluate(angle,u,a):
  age=f-(t+u[:,None])
  x=z+v*u
  p=x[:,None]+3.2j*u[:,None]+sign*np.exp(1j*angle[:,None])*age**2*a[:,None]
  err=abs(fetch(d,f,p)-p)
  score=((age>=0)*np.maximum(0,1-(err/4)**2)).sum(1)
  j=score.argmax()
  return angle[j],u[j],a[j],score[j]
 angle,height,acc=np.meshgrid(np.arange(-.32,.33,.04),np.arange(max(6,h-2),min(h+12,71),1),[.026,.027])
 a,u,b,w=evaluate(angle.ravel(),height.ravel(),acc.ravel())
 angle,height,acc=np.meshgrid(a+np.arange(-.04,.041,.01),u+np.arange(-1.5,1.51,.25),b+np.arange(-.001,.0011,.00025))
 return evaluate(angle.ravel(),height.ravel(),acc.ravel())

def calibrate(n,ims):
 data=[]
 p,d=drops(ims)
 for t,x,v,h in p:
  if t>455 or t<0:continue
  a,u,b,w=dogleg(x,t,v,h,d)
  if w<6:
   a,b,u=0,.0265,min(68,h+1)
  data.extend([round(t*128),round((x+16)*256),round((v+.2)*10000),round(u*256),round((a+1)*10000),round(b*1e6)])
 return data
