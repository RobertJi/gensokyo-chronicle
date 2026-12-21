import cv2 as cv
import numpy as np
from scipy.optimize import minimize
from measure import peaks
def rice(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>b+10)&(v>167)&(w>128)&(d>30)]
def tops(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 hot=(np.minimum.reduce([b,g,r])>182).astype('f')
 p=cv.blur(hot,(11,5))
 color=cv.blur(r-b,(11,10))
 y,x=np.where((cv.dilate(p,np.ones((14,16),'f'))==p)&(p>.67)&(np.roll(color,-11,axis=0)>34))
 z=x+.5+1j*(y+.5)
 if len(z):return np.array([np.mean(z[abs(v-z)<7]) for i,v in enumerate(z) if not any(abs(v-z[:i])<7)])
 return z

def drumXY(im):
 z=np.r_[rice(im),tops(im)+10j]
 return np.c_[z.real,z.imag]

def petals(images,t,params):
 h,x,y,angle=params
 points=[rice(images[j]) for j in np.where((t>=h+67)&(t<h+104))[0]]
 z=np.hstack(points)
 u=np.repeat(t[(t>=h+67)&(t<h+104)],[len(p) for p in points])
 def cost(values):
  h,x,y,angle=values
  v=z-x-1j*y
  a=((np.angle(v,deg=1)-angle+180/11)%(360/11)-180/11)
  arm=np.clip(np.round(a/2),-2,2)
  age=u-h
  dr=abs(v)-age+abs(arm)*9.15
  gap=.004*(age-27)**2
  err=dr-np.clip(np.round(dr/gap),0,4)*gap
  weight=np.maximum(0,1-(err/3)**2-(np.deg2rad(a-arm*2)*abs(v)/2.4)**2)
  return -np.sum(weight)
 trials=[]
 for dt in range(-4,5):
  for dx in range(-4,5,2):
   for dy in range(-3,4,2):
    for a in range(-3,4,2):
     p=[h+dt,x+dx,y+dy,angle+a]
     trials.append((cost(p),p))
 fit=minimize(cost,min(trials)[1],method='Powell',tol=.00005)
 return fit.x,round(-fit.fun)

def falling(images,t):
 out=[]
 for p in [[79,96,117,10],[139,93,112,16],[163,142,204,-1]]:
  fit,total=petals(images,t,p)
  if total<650:raise ValueError(total)
  out.extend(np.round((fit+[0,0,0,30])*100))
 return out
def red(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 y,x=np.where((cv.blur(r-g,(6,6))>58)&(cv.blur(r-b,(6,6))>32)&(g>140)&(g==cv.dilate(g,np.ones((5,5),'f'))))
 return x+.5+1j*(y+.5)
from scales import table,nearest
def edgePeak(cells,t,p,v):
 ii=np.where((t>p+15)&(t<p+110))[0]
 base,axis,normal,offset=v
 best=(0,p,offset)
 for sigma,scale,pad in [(4.3,1,7),(2.45,.25,3)]:
  _,start,middle=best
  h,x=np.mgrid[-pad:pad+.1,-pad:pad+.1].reshape(2,-1)*scale
  h+=start;x+=middle
  score=0
  for k in range(5):
   idx=ii[(t[ii]<p+[110,91,73,62,55][k])&(t[ii]>p+(22 if k<2 else 15))]
   age=t[idx,None]-h
   g=np.minimum(60,np.maximum(0,age-1.28))
   r=age+k*(g*g/60+2*np.maximum(0,age-61.28))
   for wing in [-2,-1,0,1,2]:
    z=base+axis*(x+.01745*r*wing)+normal*(r-4.58*abs(wing))
    score+=np.maximum(0,1-(abs(z-nearest(cells,idx[:,None],z))/sigma)**2).sum(0)
  j=score.argmax();best=(score[j],h[j],x[j])
 return best
guesses=[
 [(72,115),(77,77),(77,169),(91,23),(142,77),(147,23),(147,116),(161,169),(266,167)],
 [(278,32),(279,53),(286,72),(290,92),(298,113),(305,139),(321,176),(334,224)],
 [(332,37),(335,71),(339,102),(345,133),(354,168)],
 [(356,21),(353,66),(353,93),(357,115),(361,135),(367,154),(371,174),(378,197)],
]
edges=[(0,1,1j),(192,1j,-1),(192+224j,-1,-1j),(224j,-1j,1)]
def chimes(images,t):
 rows=[rice(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in rows])
 for i,points in enumerate(guesses):
  for h,u in points:
   score,when,x=edgePeak(cells,t,h,(*edges[i],u))
   yield i,round(when,2),round(x,2),round(score)

def haunt(images,t):
 out=[]
 rows=list(chimes(images,t+36))
 # The two top corners are partly under the HUD. Extend the clockwise
 # sweep at five ticks per launch to infer their crossing times.
 rows.insert(9,(1,275.75,6.5,0))
 rows.append((3,388,218,0))
 for j,(edge,h,x,_)in enumerate(rows):
  start=50+j*5 if j<4 else 120+(j-4)*5 if j<8 else 240+5*(j-8)
  out.extend([edge,round((h-36)*100),round(x*100),start-36])
 return out

def marked(im):
 z=np.r_[rice(im),red(im)]
 return np.c_[z.real,z.imag]
