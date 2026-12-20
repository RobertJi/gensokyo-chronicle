"""Measure the convergence point of each volley across all active rows."""
from beasts import *
from night import neighbours,fetch

def classes(ims):
 p=[grain(im)for im in ims]
 d=neighbours([r[:,0]+1j*r[:,1] for r in p])
 x=np.arange(13)*16
 for g in range(19):
  h=g*45+23
  y=24+45*np.arange(g%2,min(g+1,5),2)
  p=(x+1j*y[:,None]).ravel()
  f=np.arange(h+4,min(h+111,len(d)),4)
  if len(f)<4:break
  def score(xs,ys,dt,dy):
   u,v,t,b=[q.ravel()for q in np.meshgrid(xs,ys,dt,dy)]
   z=p+1j*b[:,None]
   coords=u[:,None]+1j*v[:,None]-z
   vel=2*coords/np.maximum(1,abs(coords))
   pts=z[:,:,None]+vel[:,:,None]*(f-h-t[:,None,None])
   err=abs(fetch(d,f,pts)-pts)
   w=np.maximum(0,1-(err/3.3)**2).sum((1,2))
   i=w.argmax()
   return u[i],v[i],t[i],b[i],w[i]
  u,v,t,b,c=score(np.arange(12,182,4),np.arange(181,224,6),[-.5,.5,1.5],[-1,1])
  yield score(np.arange(u-4,u+4.5,.5),np.arange(v-5,v+6),np.arange(t-1,t+1.1,.5),[b-1,b,b+1])

def calibrate(n,ims):
 data=[]
 for x,y,t,b,_ in classes(ims):
  data.extend([round(x*256),round(y*256),round((t+4)*256),round((b+4)*256)])
 return data
