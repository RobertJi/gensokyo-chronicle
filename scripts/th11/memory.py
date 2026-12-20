"""Measure ranks separately. Distances in half-field units, time in 30 Hz."""
import cv2 as cv
import numpy as np
from measure import peaks

def butterfly(im,n):
 p=peaks(n,im);x,y,b,g,r,m,w,_,d=p.T
 return p[(w>177)&(m>193)&(d>38)&(np.maximum(r,b)>163)&(np.maximum(r,b)>g+15)&(y>16)]

# Coarse centres from rotational voting, one entry per simultaneous release.
def centre(obs,ways,lo,hi):
 votes=np.zeros((140,170),'f')
 for p in obs[lo:hi:2]:
  if ways==2:p=p[p[:,2]>p[:,4]+7]
  z=p[:,0]+1j*p[:,1];rot=np.exp(2j*np.pi/ways)
  a=((z[:,None]*rot-z)/(rot-1)).ravel()
  a=a[(a.real>20)&(a.real<163)&(a.imag>28)&(a.imag<136)]
  np.add.at(votes,(np.int32(a.imag+.5),np.int32(a.real+.5)),1)
 return cv.GaussianBlur(votes,(7,7),.8)

def death(n,obs):
 # Fold the approach towards each resting coordinate and accumulate
 # evidence there. A new wave can obscure the stars of the older one.
 out=[]
 for j in range(8):
  f=90*j
  ways=[2,6,8,8][n-47]
  cx,cy=[
   [(96,96),(96,96),(83,91),(89,78),(98,88),(112,67),(126,69),(140,71)],
   [(96,96),(97,96),(99,81),(110,71),(122,63),(132,72),(119,66),(132,61)],
   [(96,96),(96,96),(99,82),(113,78),(121,89),(129,77),(134,90),(123,81)],
   [(97,96),(97,96),(105,83),(112,71),(126,75),(134,64),(126,75),(140,73)]
  ][n-47][j]
  m=centre(obs,ways,f+19,f+115)[cy-5:cy+6,cx-5:cx+6]
  y,x=np.unravel_index(m.argmax(),m.shape)
  cx+=x-5;cy+=y-5
  pos=cx+1j*cy
  out.extend([int(cx),int(cy)])
  for blue in range(2):
   k=3 if n==47 and not blue else ways
   votes=np.zeros((301,301),'f')
   for t in range(17,120):
    p=obs[f+t]
    ok=(p[:,2]-p[:,4])*(1 if blue else -1)>7
    a=(p[ok,0]+1j*p[ok,1]-pos)/(1-max(0,1-t/90)**2)
    a=a[(abs(a)>20)&(abs(a)<139)]
    for r in range(k):
     z=a*np.exp(2j*np.pi*r/k)
     np.add.at(votes,(np.int32(150.5+z.imag),np.int32(150.5+z.real)),1)
   v=cv.GaussianBlur(votes,(11,11),1.25)
   y,x=np.where((v==cv.dilate(v,np.ones((5,5),'f')))&(v>1.05*k))
   rings=[]
   for i in np.argsort(-v[y,x]):
    a=x[i]-150+1j*(y[i]-150)
    if any(np.min(abs(a-r*np.exp(2j*np.pi*np.arange(k)/k)))<4.3 for r in rings):continue
    rings.append(a)
    if len(rings)>=[8,11,9,10][n-47]:break
   out.extend([k,len(rings)])
   for z in rings:out.extend([int(z.real)+150,int(z.imag)+150])
 return out

def lscan(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=np.minimum.reduce([r,b,g*1.2])
 v=cv.blur(w,(1,31))
 a,b=np.where((v>197)&(v==cv.dilate(v,np.ones((61,5),'f'))))
 out={}
 for y,x in zip(a,b):
  s=w[:,x]>156
  top=np.where(~s[:y])[0]
  bot=np.where(~s[y:])[0]
  i=top[-1]+1 if len(top) else 0;j=y+bot[0] if len(bot) else 224
  if j-i>=21 and x not in out:out[x]=[int((i+j)/2),int(j-i)]
 return out

def lasers(field):
 votes=np.zeros((len(field)+60,192),'f')
 for t,im in enumerate(field):
  for x,(y,h) in lscan(im).items():
   if 40<h<65 and 76<y<201:
    age=(y-150)/3 if y>=150 else (3-np.sqrt(9+.36*(150-y)))/.18
    votes[round(30+t-age),x]+=1
 v=cv.GaussianBlur(votes,(5,9),.65,sigmaY=1.25)
 t,x=np.where((v==cv.dilate(v,np.ones((7,5),'f')))&(v>1.68))
 pulses=[]
 for f,col in zip(t,x):
  if f>=690:continue
  y0,x0=max(f-3,0),max(col-1,0)
  a=votes[y0:f+4,x0:col+2]
  y,x=np.indices(a.shape)
  pulses.extend([round(32*(y0+(y*a).sum()/a.sum())),round(32*(x0+.5+(x*a).sum()/a.sum()))])
 return [len(pulses)//2,*pulses]

def wing(obs,f,cx,cy):
 # Resolve an eight-ray launch with a common origin and unit flight speed.
 points=[]
 for i in range(22,96,2):
  p=obs[f+i]
  z=p[:,0]+1j*p[:,1]
  points.extend(zip(z[abs(abs(z-cx-1j*cy)-i)<18],[i]*len(z)))
 z,t=np.array(points).T;t=t.real
 def best(grid):
  scores=[]
  for c in grid:
   q=z-c
   a=np.exp(8j*np.angle(q))
   w=np.clip(1-abs(abs(q)-t)/2.25,0,1)
   h=np.bincount(np.rint(np.angle(a)*45/(2*np.pi)).astype(int)%45,w,minlength=45)
   h=h+np.roll(h,1)+np.roll(h,-1)
   scores.append((h.max(),np.argmax(h)))
  i=int(np.argmax([v[0] for v in scores]))
  return grid[i],scores[i][1]
 c,a=best([x+y*1j for x in range(cx-12,cx+13,2)for y in range(cy-12,cy+13,2)])
 c,a=best([c+x+y*1j for x in np.arange(-2,2.01,.5) for y in np.arange(-2,2.01,.5)])
 z-=c
 d=np.clip(1-abs(abs(z)-t)/2,0,1)*np.clip(1-abs((np.degrees(np.angle(z))-a+22.5)%45-22.5)/3,0,1)
 return c,np.angle(d@np.exp(8j*np.angle(z)))/8

def nest(n,field,obs):
 out=lasers(field)
 for j in range(6 if n==54 else 4):
  t=42+j*(110 if n==54 else 165)
  m=centre(obs,8,t+23,t+110)
  cy,cx=np.unravel_index(m.argmax(),m.shape)
  for i in range([1,3,3,5][n-51]):
   f=t+i*(7.5 if n==54 else 15)
   pos,a=wing(obs,round(f),cx,cy)
   out.extend([round(f*2),round(pos.real*2),round(pos.imag*2),round((a+np.pi)*10000)])
   for k in range(8):
    z=np.exp(1j*(a+np.pi*k/4))
    x,y=pos.real,pos.imag
    hit=min(((192 if z.real>0 else 0)-x)/z.real,((224 if z.imag>0 else 0)-y)/z.imag)
    edge=pos+hit*z
    # For a returning butterfly, fit the angle of its accelerated leg.
    tally=np.zeros(360)
    for b in range(round(f+hit)+9,min(len(obs),round(f+hit)+110)):
     p=obs[b];q=p[:,0]+1j*p[:,1]-edge
     u=b-f-hit;acc=.015 if n<53 else .02
     span=u+acc*u*u
     mask=abs(abs(q)-span)<6
     np.add.at(tally,np.rint(np.degrees(np.angle(q[mask]))).astype(int)%360,1)
    fallback=np.angle(96+204j-edge)
    dirs=np.arange(360)*np.pi/180
    score=(tally+np.roll(tally,1)+np.roll(tally,-1))*(.1+.9*np.clip((np.cos(dirs-fallback)-.55)*3,0,1))
    out.append(round(((dirs[score.argmax()] if score.max()>7 else fallback)%(2*np.pi))*10000))
 return out

def calibrate(n,field):
 if n<=46 or n>=55:return []
 obs=[butterfly(im,n) for im in field]
 return death(n,obs) if n<=50 else nest(n,field,obs)
