import cv2 as cv
import numpy as np
from measure import peaks

def green(m):
 b,g,r=np.moveaxis(m.astype('f'),3,0)
 h=np.clip((g-110)*1.4,0,140)*np.clip((g-r+18)/32,0,1)
 return h-np.array([cv.GaussianBlur(u,(13,13),2.6)for u in h])*.83
def dollfit(n,m):
 k=[4,12,14,16][n-83]
 speed=[1,1,1.2,1.5][n-83]
 data=[]
 for wave in range(1):
  first=166+wave*120
  h=green(m[first:first+196])
  g=cv.GaussianBlur(m[first+54:first+65,:,:,1].mean(0),(55,55),11)
  y,x=np.unravel_index(g[:120].argmax(),g[:120].shape)
  def score(x,y,phi,j,jdir,r=None,step=6):
   a=np.arange(k)*2*np.pi/k
   if r is None:r=15+abs(12-j)*3.78
   position=r*np.exp(-1j*np.radians(30*j*jdir))
   t=np.arange(6,min(len(h)-j*5,97),step)
   vel=(speed+j*.05)*np.exp(1j*np.radians(9.485*j*jdir))
   z=(position+t[:,None,None]*np.array([1,-1])[:,None]*vel)*np.exp(1j*a)
   v=np.exp(1j*np.radians(phi))
   res=0
   for i,tau in enumerate(t):
    p=(x+1j*y)[:,None]+v[:,None]*z[i].ravel()
    res+=cv.remap(h[5*j+tau],(p.real-.5).astype('f'),(p.imag-.5).astype('f'),cv.INTER_LINEAR).mean(1)
   return res/len(t)
  a,b,c=[p.ravel()for p in np.meshgrid(np.arange(x-3,x+3.1,1.5),np.arange(y-3,y+3.1,1.5),np.arange(0,360/k,1))]
  sc=sum(score(a,b,c,j,1,step=6)for j in [0,1,2,6,9,11])/6
  i=sc.argmax();x,y,phi=a[i],b[i],c[i]
  a,b,c=[p.ravel()for p in np.meshgrid(np.arange(x-1,x+1.1,.5),np.arange(y-1,y+1.1,.5),np.arange(phi-1,phi+1.1,.125))]
  sc=sum(score(a,b,c,j,1,step=5) for j in range(13))
  i=sc.argmax();x,y,phi=a[i],b[i],c[i]
  data.extend([round(x*4),round(y*4),round((phi%360)*100)])
  for j in range(13,20):
   a,b=[p.ravel()for p in np.meshgrid(np.arange(x-10,x+10.1,.5),np.arange(y-10,y+10.1,.5))]
   sc=score(a,b,a*0+phi,j,1,step=4)
   i=sc.argmax();x,y=a[i],b[i]
   data.extend([round(x*4),round(y*4)])
 # Later flights use the first turn's geometry but follow the changing centre.
 for wave in range(1,6):
  first=166+120*wave
  g=cv.GaussianBlur(m[first+54:first+65,:,:,1].mean(0),(55,55),11)
  y,x=np.unravel_index(g[:120].argmax(),g[:120].shape)
  data.extend([int(x*4),int(y*4)])
 return data

def amber(im):
 p=peaks(87,im);x,y,b,g,r,h,w,_,d=p.T
 return p[(r>180)&(g>174)&(g>b+15)&(w>103)&(y>14)]
def pins(obs):
 # Stack adjacent sightings before the short stationary section ends.
 rows=[];grid={}
 for t,points in enumerate(obs):
  for x,y in points[:,:2]:
   x=float(x);y=float(y)
   i=int(x/4);j=int(y/4)
   best=None;dist=2.0**2
   for a in range(i-1,i+2):
    for b in range(j-1,j+2):
     for row in grid.get((a,b),[]):
      u,v,l,r,m=row
      if t-r>6:continue
      d=(x-u)**2+(y-v)**2
      if d<dist:best=row;dist=d
   if best is None:
    p=[x,y,t,t,1];rows.append(p);grid.setdefault((i,j),[]).append(p)
   elif t!=best[3]:
    best[4]+=1;best[3]=t;best[0]+=(x-best[0])/best[4];best[1]+=(y-best[1])/best[4]
 return np.array([r for r in rows if r[4]>=12])

def straw(n,m):
 images=m[120:920]
 obs=[amber(im)for im in images]
 pts=pins(obs)
 # Use the held part as the anchor, then fit the accelerated release
 # against the moving highlights, even through short intersections.
 x,y,left,right,count=pts[pts[:,4]>=12].T
 b,g,r=np.moveaxis(images.astype('f'),3,0)
 h=np.clip((g-147)*1.3,0,140)*np.clip((g-b+4)/35,0,1)
 h-=np.array([cv.GaussianBlur(u,(11,11),2.5) for u in h])*.73
 def fit(start,angle,dd,da):
  d,a=np.meshgrid(dd,da)
  R=start[:,None]+d.ravel();A=angle[:,None]+np.radians(a.ravel())
  c=np.cos(A);s=np.sin(A)
  score=0;size=0
  for j in range(13,114,4):
   t=np.round(R+j).astype(int)
   dist=.02*min(60,j)*(2*j-min(j,60))
   u=(x[:,None]+c*dist).astype(int);v=(y[:,None]+s*dist).astype(int)
   good=(t<800)&(u>=0)&(u<192)&(v>13)&(v<221)
   score+=h[t.clip(0,799),v.clip(0,223),u.clip(0,191)]*good
   size+=good
  score/=np.maximum(7,size)
  i=np.arange(len(x)),np.argmax(score,1)
  return R[i],A[i],score[i]
 start,angle,q=fit(left+21,0*x,[-5,0,5],np.arange(-5,190,5))
 start,angle,q=fit(start,angle,np.arange(-4,5,2),np.arange(-5,6,1))
 rows=[]
 for i in np.argsort(-q-count*.5):
  if left[i]>=680 or y[i]>218 or (q[i]<7 and count[i]<21):continue
  if any(abs(t-left[i])<32 and abs(a-x[i])+abs(b-y[i])<3.25 for a,b,t,_,_ in rows):continue
  rows.append((x[i],y[i],left[i],start[i],angle[i]))
 # Isolated peaks can be a collision of two moving strands. Keep only
 # stationary seeds with neighbours and use the local heading as a prior.
 from scipy.spatial import cKDTree
 pts=np.array(rows)
 tree=cKDTree(pts[:,:3])
 kept=[]
 for i,(x,y,t,d,a) in enumerate(rows):
  near=tree.query_ball_point([x,y,t],17)
  if len(near)<3:continue
  median=np.median(pts[near,4])
  if abs(a-median)>.6:a=median
  kept.append((x,y,t,d,a))
 return [round(v)for x,y,t,d,a in sorted(kept,key=lambda row:row[2])for v in [x*64,y*64,t,d,10000*(a% (2*np.pi))]]

def red(im):
 p=peaks(91,im);x,y,b,g,r,h,w,_,d=p.T
 return p[(r>183)&(r>g+15)&(w>92)&(y>14)]

def burst(n,m):
 step=75 if n==94 else 80
 ways=[4,4,5,6][n-91]
 out=[]
 for wave in range(8):
  first=wave*step+156
  # Use the lower arc of each group, clear of the score and title.
  def shapes(r):
   angles=np.arange(ways)*2*np.pi/ways+np.pi/2
   base=r*np.exp(1j*angles)
   if n>=92:base=np.r_[base,2.35*r*np.exp(1j*np.radians(90+np.array([1,-1])*180/ways))]
   return base
  phases=np.arange(-9,10)
  a=np.radians(phases)
  score=np.zeros((len(a),224,192),'f')
  for off,R,D in [(39,54,19),(52,59,26),(70,65,33)]:
   x=cv.distanceTransform((m[first+off].min(2)>225).astype('uint8'),cv.DIST_L2,5)
   for i,rot in enumerate(a):
    for z in shapes(R)*np.exp(1j*rot):
     score[i]+=cv.warpAffine(x,np.float32([[1,0,-z.real],[0,1,-z.imag]]),(192,224))/D
  if not wave:cx,cy,phase=96,64,0
  else:
   j,y,x=np.unravel_index(score[:,24:115,42:152].argmax(),score[:,24:115,42:152].shape)
   cx,cy,phase=x+42,y+24,phases[j]
  origin=cx+1j*cy+shapes(65)*np.exp(1j*np.radians(phase))
  # Search outwards from the white flare, after the core fades out.
  time=first+86
  shots=[]
  for t in [11,15,19,23]:
   for x,y,*_ in red(m[time+t]):
    z=x+1j*y
    if any(abs(z-p)<4.2 for p in shots):continue
    if min(abs(abs(z-origin)-32))<7.5:shots.append(z)
  rows=[]
  if shots:
   z=np.array(shots)[:,None]
   ph=np.angle(z-origin[np.argmin(abs(abs(z-origin)-32),axis=1)][:,None])
   angles=np.arange(-23,24,2)*np.pi/180
   slopes,delay,angles=np.meshgrid([.0075,.008,.0085],[0,4,8,12,16],angles)
   v=(slopes*np.exp(1j*angles)).ravel()[None,:]*np.exp(1j*ph)
   delay=delay.ravel()[None,:]
   initial=np.maximum(0,15-delay)**2
   result=0;count=0
   for t in range(13,139,3):
    if time+t>=len(m):break
    b,g,r=np.moveaxis(m[time+t].astype('f'),2,0)
    w=np.clip((r-157)*1.7,0,155)*np.clip((r-g+12)/39,0,1)*np.clip(b/120,0,1)
    w-=.95*cv.GaussianBlur(w,(11,11),2.5)
    q=np.maximum(0,t-delay)
    a=np.minimum(q,62.5)
    p=z+v*(a*(2*q-a)-initial)
    result+=cv.remap(w,(p.real-.5).astype('f'),(p.imag-.5).astype('f'),cv.INTER_LINEAR)
    count+=((p.real>0)&(p.real<192)&(p.imag>14)&(p.imag<219))
   best=result/np.maximum(count,9)
   for i in np.argsort(-best.max(1)):
    k=best[i].argmax()
    if best[i,k]<10:continue
    u=v[i,k];c=z[i,0]-initial[0,k]*u
    if any(abs(c-b)<5.6 and abs(u-d)<.006 for b,d,_ in rows):continue
    rows.append((c,u,int(delay[0,k])))
  out.extend([int(cx),int(cy),int(phase+30),len(rows)])
  for c,u,dt in rows:out.extend([round((q+16)*64)for q in [c.real,c.imag]]+[round((np.angle(u)+np.pi)*10000),round(abs(u)*10000)+dt*100])
 return out

def calibrate(n,m):
 if n<=86:return dollfit(n,m)
 if n<=90:return straw(n,m)
 return burst(n,m)
