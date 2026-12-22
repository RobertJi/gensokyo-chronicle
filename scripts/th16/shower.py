"""Fit incoming straight lines before the first wall contact."""
import numpy as np
from measure import peaks
from scales import table,nearest
def autumn(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(b>g+10)&(b>r-14)&(v>187)&(w>168)&(d>94)&(y>12)]
from scipy.optimize import minimize
def measure(n,cells,t,s,step,speed):
 x,y=96,64
 w=12 if n==9 else 16
 result=[]
 h=s
 for j in range(int((t[-1]-s-19)/step)+1):
  m=np.where((t-h>=10)&(t-h<=45))[0]
  a=np.exp(1j*np.radians(j*(5-j)/4+(15*(j//2) if n==9 else 0)+360*np.arange(w)/w))
  def cost(d):
   x,y,b,v=d
   z=x+1j*y+v*(t[m,None]-b)*a
   return -(np.maximum(0,1-(abs(nearest(cells,m[:,None],z)-z)/2.75)**2)).sum()
  dx,dy,b=np.mgrid[-15:16:3,-15:16:3,-2:2.1:1].reshape(3,-1)
  e=np.maximum(0,1-(abs(nearest(cells,m[None,::4,None],(z:=(x+dx+1j*(y+dy))[:,None,None]+speed*(t[m[None,::4,None]]-b[:,None,None]-h)*a))-z)/3.2)**2).sum(axis=(1,2))
  i=e.argmax()
  d=minimize(cost,[x+dx[i],y+dy[i],h+b[i],speed],method='Powell',options={'maxiter':4})
  x,y,r,v=d.x
  h=(r if abs(r-h)<3 else h)+step
  result.append([x,y,r,v,-d.fun])
 return np.array(result)

def rainXY(n,im):
 z=autumn(im)
 return np.c_[z.real,z.imag]

def wet(n,images,t):
 s,b,v=[(4,29.76,1.5),(4.2,22.55,2),(4.3,14.5,2.5),(3.65,9.87,2.6)][n-9]
 d=measure(n,table([rainXY(n,im)for im in images]),t,s,b,v)
 assert np.min(d[:,4])>76
 return np.rint(d[:,:4]*[32,32,64,4096]).ravel()
