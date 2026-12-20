"""Motion fits for the falling troops and the mines."""
import numpy as np
import cv2 as cv

def stamps(field):
 out=[]
 for im in field:
  b,g,r=im.astype('f').transpose(2,0,1)
  z=.6*r+.3*g+.1*b
  h=cv.blur(z,(5,5))
  q=h-z+.63*(h-cv.blur(z,(10,10)))+.25*(r-b)
  out.append(cv.GaussianBlur(q,(3,3),.62))
 return np.stack(out)

def talismans(n,field):
 m=stamps(field[165:380])
 rows=[]
 for k in range(13):
  x=max(1,min(190,16*k))
  # Align the ascending parts of the trails. The falling front covers
  # 15 units in five frames, with slightly different offsets per column.
  t0=192+5*k
  j,age=np.mgrid[-3:11,4:30]
  t=t0+5*j+age
  y=52+15*j-2.22*age+.032*age**2
  def scan(delta):
   ok=(y+delta>14)&(y+delta<217)
   return m[t-165,(y+delta).astype(int).clip(0,223),x-1:x+2].max(2)[ok].mean()
  dy=max(np.arange(-7,7.1,.25),key=scan)
  for j in range(-3,14):
   start=t0+j*5
   y=52+dy+15*j
   end=y-38.4
   targets=[(54,216),(158,216),(185,117),(5,217)]
   tx,ty=targets[n-43]
   if n==43:tx+=np.interp(start,[228,250,272,296],[0,13,65,121])
   if n==44:tx-=np.interp(start,[232,262,294],[0,7,29])
   if n==45:ty+=np.interp(start,[215,245,265,295],[0,8,23,49])
   if n==46:tx+=np.interp(start,[213,242,282,307],[0,1,9,18])
   a0=np.arctan2(ty-end,tx-x)
   a=a0+np.deg2rad(np.arange(-32,32.1,.5))
   dt=np.arange(-5,7.1,.5)[:,None]
   hit=np.zeros((len(dt),len(a)))
   total=hit.copy()
   for age in range(5,min(58,378-start-30)):
    d=4*(age-dt)
    px=x+d*np.cos(a);py=end+d*np.sin(a)
    value=cv.remap(m[start+30+age-165],px.astype('f')-.5,py.astype('f')-.5,cv.INTER_LINEAR)
    inside=(px>1)&(px<191)&(py>14)&(py<220)
    hit+=inside*np.maximum(0,value-29)
    total+=inside
   score=hit/(total+8)-15*abs(a-a0)-.34*abs(dt)
   u,v=np.unravel_index(score.argmax(),score.shape)
   direction=a[v] if score[u,v]>5 else a0
   offset=dt[u,0] if score[u,v]>5 else 0
   rows.extend([round(y*100),round((30+offset)*100),round(np.degrees(direction)%360*100)])
 return rows

def flowers(im,r=8.3):
 yy,xx=np.mgrid[-11:12,-11:12]
 a=np.angle(xx+1j*yy)
 shell=np.exp(-((np.hypot(xx,yy)-r)/1.8)**2)
 b,g,red=im.astype('f').transpose(2,0,1)
 h=np.maximum(0,np.minimum(red,b)*.5+.5*g-77)
 q=cv.copyMakeBorder(h,11,11,11,11,cv.BORDER_CONSTANT)
 s=cv.matchTemplate(q,shell.astype('f'),cv.TM_CCORR)
 k=5
 z=[cv.matchTemplate(q,(shell*func(a*k)).astype('f'),cv.TM_CCORR)for func in (np.cos,np.sin)]
 h0=cv.blur(h,(21,21))
 w=(s+.95*np.hypot(*z))/shell.sum()-h0
 return w

def mines(n,field):
 # Five points rotate around each core. A fifth angular harmonic lets
 # the tracker see the centre without having to know that rotation.
 h=np.array([flowers(im) for im in field[170:586]],'f')
 dt=10 if n==47 else 5
 k=np.arange(360//dt)
 z=96+.4*(n%2==0)+150j-80j*np.exp(-1j*k*dt*np.pi/90)
 a=np.deg2rad(np.arange(-180,180,.5))
 f=np.arange(5,127,2)
 directions=[]
 for i in k:
  p=z[i]+f[:,None]*np.exp(1j*a)
  m=(p.real>2)&(p.real<190)&(p.imag>16)&(p.imag<220)
  score=h[np.minimum(len(h)-1,23+f[:,None]+i*dt),p.imag.astype(int).clip(0,223),p.real.astype(int).clip(0,191)]
  q=(np.maximum(0,score-14)*m).sum(0)/(m.sum(0)+9)
  directions.append(a[q.argmax()])
 angles=np.array(directions)
 p=z+132*np.exp(1j*angles)
 t=k*dt+325
 hit=np.zeros((len(k),360));cnt=hit.copy()
 vel=.95*np.exp(1j*np.deg2rad(np.arange(360)))
 for f in range(333,min(590,len(field)),2):
  b,_,r=np.moveaxis(field[f].astype('f'),2,0)
  s=cv.blur(b,(5,5))-b+.25*(cv.blur(b,(5,5))-cv.blur(b,(11,11)))
  s=np.maximum(0,s-16)*(cv.blur(b-r,(5,5))>10)
  age=(f-t)[:,None]
  pos=p[:,None]+vel*age
  mask=(age>14)&(age<100)&(pos.real>4)&(pos.real<188)&(pos.imag>16)&(pos.imag<218)
  q=cv.remap(s,pos.real.astype('f')-.5,pos.imag.astype('f')-.5,cv.INTER_LINEAR)
  hit+=mask*q;cnt+=mask
 votes=(hit/(cnt+7)).reshape(len(k),3,120).sum(1)
 phase=np.where(votes.max(1)>4,votes.argmax(1),k*47%120)
 return np.c_[np.degrees(angles)%360*100,phase].round().astype(int).ravel().tolist()
