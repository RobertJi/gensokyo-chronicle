import cv2 as cv
import numpy as np
from measure import peaks
def mercury(n,m):
 k=[12,24,24,28][n-95]
 out=[]
 for wave in range(4):
  f0=131+185*wave
  # Match the concentric layers while the caster stays still.
  coords=np.arange(-68,69);r=np.hypot(coords[:,None],coords)
  kernel=sum(np.exp(-.5*((r-d)/1.85)**2)for d in ([31,47.7,63] if n<=96 else [29,43.7,50,57,65]))
  im=np.mean([m[f0+j*10,:,:,1].astype('f') for j in range(4,15)],0)
  high=im-cv.GaussianBlur(im,(13,13),3)
  p=cv.filter2D(high,-1,kernel.astype('f'),borderType=cv.BORDER_CONSTANT)
  y,x=np.unravel_index(p[27:108,42:152].argmax(),(81,110))
  x+=42;y+=27
  # Refine a centre with the measured angular order, since matching the
  # radius alone can favour a neighbouring row.
  X,Y=np.meshgrid(x+np.arange(-7,8),y+np.arange(-7,8))
  v=0
  for j in range(2,15,2):
   points=peaks(n,m[f0+j*10+12]);a,b,_,g,_,_,w,_,d=points.T
   z=(a-X[:,:,None]-.5)+1j*(b-Y[:,:,None]-.5)
   mask=(abs(abs(z)-(50 if n<=96 else 47))<6)&(w>124)&(g>150)
   v+=abs((np.exp(1j*(k+wave)*np.angle(z))*mask).sum(2))
  q=np.unravel_index(v.argmax(),v.shape)
  x,y=X[q],Y[q]
  out.extend([int(x),int(y)])
  for j in range(16):
   phase=0j
   for t in (0,5,10,15,20,25,30,35,40,45,50):
    im=m[f0+j*10+t];points=peaks(n,im);u,v,b,g,r,h,w,_,d=points.T
    z=u-x-.5+1j*(v-y-.5)
    turn=np.interp(t,[0,10,20,30,40,50],[0,1,5,10.3,16.2,22.6])
    radius=np.interp(t,[0,10,20,30,40,50],[[31,47.7,63,77.7,92.3,105.7],[30,47.6,62.9,77.7,92.2,105.7],[29.4,43.5,56.4,69.4,81.4,92.8],[28.3,43.8,57.2,70.7,83.2,95.2]][n-95])
    if n>=97:turn=max(0,turn-.012*t)
    q=(abs(abs(z)-radius)<3.3)&(w>129)&(g>165)&((b-r)*(1 if j%2 else -1)>0)
    phase+=np.exp(1j*(k+wave)*(np.angle(z[q])+np.radians(turn)*(1 if j%2 else -1))).sum()
   out.append(round((np.angle(phase)%(np.pi*2))/(k+wave)*10000))
 return out

def findwaves(n,m):
 k=[16,16,20,24][n-99]
 speed=[3.5,3.5,3.13,3.2][n-99]
 v=np.exp(1j*np.arange(k)*2*np.pi/k)
 b,g,r=np.moveaxis(m.astype('f'),3,0)
 h=np.minimum(g,r)*np.clip((b-r+28)/50,0,1)
 h-=np.array([cv.GaussianBlur(q,(13,13),3)for q in h])
 h[:,:16]=0
 score=np.zeros_like(h[:,:120,26:166])
 for t in [5,8,10,13,16,19]:
  z=v*speed*t
  for p in z:
   dx,dy=round(p.real),round(p.imag)
   x0,x1=max(26,-dx),min(166,192-dx)
   y0=max(16,-dy)
   score[:-t,y0:,x0-26:x1-26]+=h[t:,y0+dy:120+dy,x0+dx:x1+dx]
 from scipy.signal import find_peaks
 result=[]
 for j in find_peaks(score.max((1,2)),distance=6)[0]:
  y,x=np.unravel_index(score[j].argmax(),score[j].shape)
  result.append((j,x+26,y,score[j,y,x]/k/6))
 return np.array(result)
def undine(n,m):
 f=m[130:930]
 centers=findwaves(n,f)
 centers=centers[centers[:,3]>28]
 rows=[]
 for t in 11*np.arange(1,69):
  p=centers[np.argmin(abs(centers[:,0]-t))]
  rows.extend([round((u+.5)*4)for u in p[1:3]])
 data=rows.copy()
 xx,yy=np.array(rows).reshape(-1,2).T/4
 def source(t):
  return np.interp(t,np.arange(1,69)*11,xx)+1j*np.interp(t,np.arange(1,69)*11,yy)
 # Measure the medium rings independently from the axis-aligned small ones.
 for wave in range(6):
  for j in range(4):
   born=11+125*wave+10*j
   speeds=[2] if n<101 else [1.5,2] if n==101 else [1.67,2.33,3]
   ways=1 if n<101 else 14
   angles=np.arange(20,160,.5) if ways==1 else np.arange(0,360/ways,.25)
   dirs=np.exp(1j*(np.radians(angles)[:,None]+2*np.pi*np.arange(ways)/ways))
   x=source(born)
   scores=0
   for t in range(12,70,3):
    b,g,r=np.moveaxis(f[born+t].astype('f'),2,0)
    field=cv.blur(np.minimum(g,r),(7,7))
    w=np.maximum(field-90,0)
    for s in speeds:
     z=x+dirs*s*t
     scores+=cv.remap(w,(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR).mean(1)
   data.append(round(angles[scores.argmax()]*100))
  # Fit the three lines on a moving strip. The two outside angles close
  # in on the central line near the end of the burst.
  for j in range(14):
   born=44+wave*125+5*j
   x=source(born)
   phi=np.arange(22,159,.5)
   dirs=np.exp(1j*np.radians(phi))
   scores=0
   for t in range(6,43,3):
    if born+t>=len(f):continue
    b,g,r=np.moveaxis(f[born+t].astype('f'),2,0)
    # Median along the line rejects most crossing pellets.
    z=x+dirs[:,None]*(t*3.75+np.arange(-9,11))
    s=np.minimum(r,g)*np.clip((b-r+12)/42,0,1)
    v=cv.remap(s,(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR)
    scores+=np.percentile(v,35,axis=1)
   spread=round(2*(26-1.55*j))
   h=scores.copy()
   if n>99:h+=.88*(np.roll(scores,spread)+np.roll(scores,-spread))
   h-=.13*(phi-(90 if not j else phase))**2
   phase=phi[h.argmax()]
   data.append(round(phase*100))
 return data

def flame(n,m):
 from scipy.optimize import differential_evolution
 period=[150,95,60,45][n-103]
 out=[]
 for j in range(int(625/period)+1):
  start=round(j*period)
  t=np.arange(14,59)
  b,g,r=np.moveaxis(m[160+start+t].astype('f'),3,0)
  h=np.clip((r-g+8)/45,0,1)*np.clip((g-66)/100,0,1)
  h-=.48*np.array([cv.GaussianBlur(im,(13,13),3)for im in h])
  phi=np.arange(0,36,.25)
  z=np.arange(22,84)[:,None]*np.exp(1j*np.radians((phi[:,None]+36*np.arange(10)).ravel()))
  w=h[5:22].mean(0)
  v=cv.remap(w,(z.real+95.5).astype('f'),(z.imag+71.5).astype('f'),cv.INTER_LINEAR)
  theta=phi[v.reshape(len(z),-1,10).mean((0,2)).argmax()]
  # Project the ten aligned spokes to radial distance.
  z=np.arange(210)[:,None]*np.exp(1j*np.radians(theta+36*np.arange(10)))
  a=np.array([cv.remap(im,(z.real+95.5).astype('f'),(z.imag+71.5).astype('f'),cv.INTER_LINEAR).mean(1) for im in h])
  def loss(q):
   t0,s,step=q
   x=(s+np.arange(6)[:,None]*step)*(t-t0)
   p=cv.remap(a,x.astype('f'),np.broadcast_to(np.arange(len(t)),x.shape).astype('f'),cv.INTER_LINEAR)
   return -p.mean()
  res=differential_evolution(loss,[(4,10),(1.12,1.3),(.165,.205)] if n<=104 else [(4,10),(1.26,1.48),(.33,.41)],seed=2,popsize=7,maxiter=29)
  out.append([start+res.x[0],theta,res.x[1],res.x[2],-res.fun])
 return np.array(out)

def stone(n,m):
 from braids import trace,join,controls
 obs=[]
 for im in m[160:826]:
  p=peaks(n,im);x,y,b,g,r,h,w,_,d=p.T
  obs.append(p[(w>100)&(y>13)&(h>149)&(d>32)])
 tracks=[]
 seq=join(trace(n,obs,lambda n,t,p:1))
 for tr in seq:
  t,x,y,_=np.array(tr).T
  if len(tr)<17 or t[0]>568:continue
  z=x+1j*y
  speed=abs(z[-1]-z[0])/(t[-1]-t[0])
  if not .31<speed<5:continue
  i=t.astype(int)+160;a=x.astype(int).clip(4,187);b=y.astype(int).clip(4,219)
  mean=np.mean([m[i,b+u,a+v]for u,v in [(0,-3),(0,3),(3,0),(-3,0),(-2,2),(2,-2),(2,2),(-2,-2)]],0)
  B,G,R=np.median(mean,0)
  if R>G+14 and R>B+9:continue
  # Water rings and the ten red spokes use independent emitters.
  if abs(speed-2)<.11 and abs(np.exp(11j*np.angle(z-160-56j)).mean())>.94:continue
  if abs(np.exp(10j*np.angle(z-96-72j)).mean())>.94 and speed>1.02 and R>G:continue
  kind=12 if G>R+7 and G>B+6 else 63 if R>B+5 and G>B+4 else 108
  if kind==108 and speed<1.52 and G>B:kind=63
  if kind==108 and x[0]<108:continue
  tracks.append([(f,u,v,kind)for f,u,v,_ in tr])
 # A green seed remains identifiable by its fringe even while it
 # crosses a brighter red line. Start it at the launch side of its arc.
 green=[]
 for t,im in enumerate(m[160:826]):
  p=peaks(n,im);x,y,b,g,r,h,w,_,d=p.T
  a=cv.blur(im.astype('f'),(7,7))
  B,G,R=a[y.astype(int),x.astype(int)].T
  green.append(p[(w>90)&(g>153)&(y>16)&(G>R+9)&(G>B+3)&(d>27)])
 for tr in join(trace(n,green,lambda n,t,p:12)):
  t,x,y,_=np.array(tr).T
  if t[0]>565 or len(t)<15 or np.hypot(x[-1]-x[0],y[-1]-y[0])<8:continue
  if t[0]>5 and abs(x[0]-128)+abs(y[0]-40)<63:
   u,v=(x[5]-x[0])/(t[5]-t[0]),(y[5]-y[0])/(t[5]-t[0])
   length=int(min(15,t[0],np.hypot(x[0]-128,y[0]-40)/max(.6,np.hypot(u,v))))
   tr=[(int(t[0])-i,x[0]-i*u,y[0]-i*v,12)for i in range(length,0,-1)]+tr
  found=False
  for row in tracks:
   if row[0][3]!=12 or row[-1][0]<tr[0][0] or row[0][0]>tr[-1][0]:continue
   tab={t:complex(x,y)for t,x,y,k in row}
   if sum(abs(tab.get(f,500)-complex(a,b))<4 for f,a,b,k in tr)>=6:
    found=True
    if len(tr)>len(row):row[:]=tr
    break
  if not found:tracks.append(tr)
 records=controls(0,tracks)
 fire=flame(n,m)
 return [len(fire),*[round(v)for t,phase,speed,step,_ in fire for v in [t*64,phase*100,speed*10000,step*10000]],*[q for row in records for q in row]]

def calibrate(n,m):
 if n<=98:return mercury(n,m)
 if n<=102:return undine(n,m)
 return stone(n,m)
