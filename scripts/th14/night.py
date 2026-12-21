import numpy as np
import cv2 as cv
# Detachment, first radial streak, firing interval, speed, torso waypoints.
orbit={
23:(92,93,8,1,[96,120,142,120],[80,77,67,81]),
24:(123,131,5,1,[96,73,91,66],[80,71,55,69]),
25:(141,140,3,1.5,[95,72,47,71],[80,73,69,55]),
26:(147,147,2,2,[96,72,50,71],[80,77,65,76])}
def body(n,t):
 _,origin,_,_,X,Y=orbit[n]
 h=np.clip((t-origin-(64 if n==24 else 59))/(112 if n==24 else 100),0,2.99)
 i=h.astype(int)
 a=1-np.maximum(0,1-(h-i)*2)**2
 def xy(p):
  p=np.array(p)
  return p[i]+(p[i+1]-p[i])*a
 return xy(X)+1j*xy(Y)
def white(images):
 return np.clip((images.min(3).astype('f')-126)/100,0,1)
def scan(cells,t,z):
 x,y=z.real.astype(int),z.imag.astype(int)
 return cells[t,y.clip(0,223),x.clip(0,191)]*((x>=0)&(x<192)&(y>12)&(y<224))

def traces(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 m=(r>197)&(b>160)&(g>164)
 m&=cv.blur(m.astype('f'),(9,9))<.62
 y,x=np.where(m)
 take=(y>14)&(y<218)
 return np.c_[x[take]+.5,y[take]+.5][::8]

def bend(cells,t,p,ang,birth,speed):
 # Bend station spacing 12 field units, monotonically increasing
 # distance. Accumulate ridge support while the light passes this radius.
 z=np.exp(1j*ang)
 r=np.arange(16,245,2)
 dt=(r-16)/speed
 options=np.arange(-62,63)
 pos=p+z*(r[:,None]+1j*options)
 onset=t.searchsorted(birth+dt[:,None]+np.arange(4,60,5)).clip(0,len(t)-1)
 mass=scan(cells,onset[:,:,None],pos[:,None,:])
 w=mass.mean(1)-.00044*options**2*np.maximum(0,(78-r[:,None])/55)
 states=np.arange(-60,61,2)
 transition=states[:,None]-states
 step=np.arange(1,7)/6
 lane=62+np.rint(states[:,None,None]-transition[:,:,None]*step).astype(int)
 value=-(states/1.6)**2
 back=[]
 for j in range(0,114,6):
  weight=w[j+np.arange(6),lane].sum(2)
  score=value[:,None]+weight-.032*transition**2
  value=score.max(0)
  back.append(score.argmax(0))
 index=np.argmax(value)
 path=[states[index]]
 for k in reversed(back):
  index=k[index]
  path.append(states[index])
 return np.round(10*(cv.GaussianBlur(np.array(path[::-1],'f'),(1,5),1.08).ravel()+80))

def knight(n,images,t):
 detach,start,step,speed,X,Y=orbit[n]
 cut=[79,115.2,126,132][n-23]
 cells=white(images)
 count=round((335 if n==24 else 300)/step)
 X=X[:3]+X[:1];Y=Y[:3]+Y[:1]
 orbit[n]=(detach,start,step,speed,X,Y)
 out=[round((detach-cut)*100),round((start-cut)*100),round(step*100),count]+X+Y
 for j in range(count):
  u=start+step*j
  p=body(n,np.array(u))
  a=np.deg2rad(-3.6+22.5*j)
  out.extend([round(p.real*128),round(p.imag*128)])
  if u-cut<t[-1]-26:out.extend(bend(cells,t,p,a,u-cut,speed))
  else:
   copy=len(out)-16*22
   out.extend(out[copy:copy+20])
 return out
