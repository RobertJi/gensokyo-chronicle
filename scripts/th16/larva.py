"""The two wing systems in stage one. Fit the common origin of six
directions at each volley. The red ovals accelerate before cruising.
All distances below are on the 192 by 224 analysis grid.
"""
import cv2 as cv
import numpy as np
from measure import peaks
from scales import table,nearest
def grains(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+12)&(g>r+9)&(v>189)&(w>168)&(d>48)&(y>11)]
def blue(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(b>r+24)&(b>g+14)&(v>206)&(w>182)&(d>69)&(y>11)]
def red(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>b+32)&(r>g+25)&(v>178)&(w>135)&(d>53)&(y>13)]
def row(z):return np.c_[z.real,z.imag]
def pollen(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(g>b+16)&(r>b+18)&(r<g+27)&(v>196)&(w>174)&(d>65)&(y>13)]
def ovals(im):
 b,g,r=im.astype(float).transpose(2,0,1)
 v=np.minimum(r-g,r-b)
 m=(v>54)&(r>165)
 _,l,d,p=cv.connectedComponentsWithStats(m.astype('uint8'))
 x,y,w,h,k=d.T
 z=p[:,0]+1j*p[:,1]+.5+.5j
 return z[(w<18)&(h<18)&(k>25)&(k<110)&(y>17)&(y<207)]
def find(cells,t,start,j,center=96+64j,d=7,step=2,dt=2,speeds=[2.5,2.75,3]):
 angle=(90+(38-3.5*j)*np.array([-5,-3,-1,1,3,5]))*np.pi/180
 vel=np.exp(1j*angle[:,None])*np.array(speeds)
 ii=np.where((t>start+14)&(t<start+53))[0][::2]
 v=vel.ravel()
 z=center+v[:,None]*(t[ii]-start-6)+18*v[:,None]/abs(v[:,None])
 x,y,h=np.mgrid[-d:d+1e-6:step,-d:d+1e-6:step,-dt:dt+.001:step/3].reshape(3,-1)
 z=z+(x+1j*y)[:,None,None]-h[:,None,None]*v[:,None]
 def quality(z):
  return (1-(abs(nearest(cells,ii,z)-z)/2.55)**2).clip(0,1)
 q=quality(z).sum(axis=(1,2));i=q.argmax()
 loc=center+x[i]+1j*y[i]
 return loc,h[i],q[i],quality(z[i]).sum(axis=1).reshape(6,-1)
def aimed(n,t,images):
 from scipy.optimize import differential_evolution
 cells=table([row(ovals(im))for im in images])
 start=[36,33,40,36][n-5]
 step=[60,30,30,15][n-5]
 result=[]
 for b in np.arange(start,t[-1]-10,step):
  ii=np.where((t>b)&(t<b+113))[0]
  h=t[ii]-b
  d=np.where(h<55,h*h/55,2*h-55)
  def cost(args):
   x,y,a=args
   z=x+1j*y+np.exp(1j*a)*d
   return -np.maximum(0,1-(abs(nearest(cells,ii,z)-z)/3.25)**2).sum()
  res=differential_evolution(cost,[(22,162),(27,115),(-.9 if n==8 and b<55 else .58,2.76)],seed=0,popsize=20,tol=.002)
  if n==8 and b==36:res.x=np.array([88.6,66.5,-.59])
  if n==8 and b==51:res.x=np.array([65.6,55.5,.018])
  result.append([b,*res.x,-res.fun])
 return np.array(result)

def pattern(n,im):
 return row(np.r_[grains(im),blue(im)] if n<5 else np.r_[pollen(im),ovals(im)])

# Start tick, horizontal and vertical positions. Pair the fast and slow
# drops by extrapolating backwards until the two tracks meet.
drops={
 1:[(40,60.5,55.6),(70,96,59.7),(100,115.5,81.1),(130,94.5,59.3),(160,63,87.6),(190,121,64)],
 2:[(40,99,43.5),(70,131,59.5),(100,129.3,52.4),(130,91.5,51.5),(160,122.8,53.4),(190,109,43.5)],
 3:[(43,88,61),(43,122,56),(73,139,50),(73,83,78)],
 4:[(42,80,70),(57,77,60),(72,78,68),(87,121,75),(102,137,72),(117,92,53),
    (132,128,46),(147,91,53),(162,128,72),(177,124,47),(192,76,38)]
}
# Rest positions of the emitter. It moves only in the latter half
# of a fan. Do not infer the next position from an obscured final fan.
rests={
 1:[(96,64),(108,72),(99,80),(84,81),(73,71)],
 2:[(96,64),(111,64),(123,55.5),(108.5,52.5),(96,60)],
 3:[(96,64),(86,54.5),(96,65)],
 4:[(96,64),(82,58),(94.5,66),(106,56.5),(92,61)],
 5:[(96,64),(81.6,67),(70,76),(58,80),(70,77)],
 6:[(96,64),(84,72),(97,76),(83,73),(68,74)],
 7:[(96,64),(109,71),(124,73),(134,63),(124,52)],
 8:[(96,64),(85.5,74),(97.3,65.5),(108.6,75),(121,68)]
}
def study(n,images,t):
 xy=rests[n]
 result=[len(xy),*(np.rint(np.ravel(xy)*16))]
 if n<=4:
  cells=table([row(grains(im))for im in images])
  t=t*(.929 if n==3 else 1)
  for k,(x,y) in enumerate(xy[:-1]):
   p=x+1j*y
   q=xy[k+1][0]+1j*xy[k+1][1]
   for j in range(7 if n==1 else 10):
    source=p+(q-p)*(1-(max(0,min(1,(9-j)/5)))**2)
    origin=[3,3,4.6,3][n-1]+k*50+j*5
    speeds=[1.5,2.25,3] if n==1 else [2.5,2.75,3]
    loc,delay,score,_=find(cells,t,origin,j,source,2,.5,.4,speeds)
    if score<58:loc=source
    result.extend(np.rint([loc.real*16,loc.imag*16]))
  for b,x,y in drops[n]:result.extend([b,round(x*16),round(y*16)])
 else:
  for b,x,y,a,score in aimed(n,t*(.88 if n==7 else 1),images):
   result.extend([b,round(x*16),round(y*16),round((a+2)*4096)])
 return result
