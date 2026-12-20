"""Everlasting Cherry. Detect the 55-unit crossings of the blue fans.
Fit the incoming velocity and the subsequent acceleration of each white
seed separately. The visible observations constrain part of the burst.
"""
import numpy as np
import cv2 as cv
from scipy.signal import find_peaks
from measure import peaks, dots

def rice(im):
 p=peaks(9,im)
 x,y,b,g,r,m,w,_,d=p.T
 return p[(np.minimum(b,r)>121)&(r>b-40)&(r>g+2)&(d>68)&(m>188)&(w>170)&(y<220)&(y>14)]

def blue(im):
 x,y,c,_,_=dots(im).T
 z=x-96.25+1j*(y-96.25)
 return z[(c>32)&(y>13)&(abs(z)>17)&(y<196)]

def fans(n,ims):
 depth=max(2,n-8)
 width=2 if n==9 else 4
 h=np.arange(len(ims))
 data=[blue(im) for im in ims]
 state=np.c_[np.repeat(h,[len(z)for z in data]),np.concatenate(data)]
 t=state[:,0].real
 r=abs(state[:,1]);a=np.angle(state[:,1],deg=True)
 count=np.bincount(t.astype(int),weights=np.exp(-.5*((r-55)/5)**2),minlength=len(ims))
 limits={9:28,10:26,11:27,12:34}
 peaks=find_peaks(count,distance=9,height=1.1)[0][:limits[n]]
 out=[]
 for j,p in enumerate(peaks):
  mask=(abs(t-p)<4)&(abs(r-55)<11)
  b=np.angle(np.exp(1j*np.deg2rad(a[mask])).mean(),deg=True)
  mask=(abs(t-p)<17)&(abs((a-b+180)%360-180)<width*8.8)&(abs(r-55-2.9*(t-p))<22)
  dt,ph,y=t[mask]-p,a[mask],r[mask]
  offsets=(np.arange(width)-(width-1)*.5)*15
  for d in [5,3,2]:
   z=(ph[:,None]-b-offsets+180)%360-180
   q=z[np.arange(len(dt)),abs(z).argmin(1)]
   b+=np.median(q[abs(q)<d])
  w=np.linspace(0,1,depth)
  step=np.arange(-40,41)*.1
  u=dt[None,:,None]-step[:,None,None]
  radius=47.65+2.7*u+.05*(u*u-np.maximum(0,u-3)**2)+(10.98+.39*u)*w
  err=np.min(abs(radius-y[None,:,None]),axis=2)
  score=np.sum(np.exp(-.5*(err/1.48)**2),1)
  tick=p+step[np.argmax(score)]
  out.append((tick,b))
 assert len(out)==limits[n] and np.all(np.diff(np.array(out)[:,0])>6),(n,out)
 return out

def contacts(n,events):
 width=2 if n==9 else 4
 depth=max(2,n-8)
 for t,b in events:
  for i in range(width):
   a=np.deg2rad(b+15*(i-(width-1)*.5))
   c=np.exp(1j*a)
   wall=93.4/max(abs(c.real),-c.imag,.001)
   for j in range(depth):
    k=j/(depth-1)
    when=t+(wall-47.2-10.98*k)/(3+.39*k)
    yield when,96.25+96.25j+wall*c

def neighbours(obs):
 # One nearest local maximum per pixel. Reuse the lookup in all the fits.
 table=np.full((len(obs),224,192),-1000j,np.complex64)
 for i,z in enumerate(obs):
  if len(z)==0:continue
  a=np.ones((224,192),np.uint8)
  x,y=z.real.astype(int),z.imag.astype(int)
  a[y,x]=0
  _,ids=cv.distanceTransformWithLabels(a,cv.DIST_L2,5,labelType=cv.DIST_LABEL_PIXEL)
  p=np.zeros(len(z)+1,np.complex64)
  p[ids[y,x]]=z
  table[i]=p[ids]
 return table

def kernel(t):
 h=np.minimum(85,t)
 return .009*h*(t-.5*h)

def fetch(table,frame,z):
 col=z.real.astype(int).clip(0,191)
 row=z.imag.astype(int).clip(0,223)
 return table[frame,row,col]

def candidates(i,obs,table,start,p):
 # Vote on initial velocity from later observations. The velocity changes
 # for about 85 ticks toward the region occupied by the player.
 first=max(0,round(start))
 end=min(len(obs),first+282)
 if end-first<13:return []
 times=np.arange(first+12,min(end,first+161),8)
 k=np.repeat(times,[len(obs[j])for j in times])
 if not len(k):return []
 z=np.concatenate([obs[j] for j in times])
 dt=k-start
 near=abs(z-p)<dt*(.85+.0045*dt)+6
 dt=dt[near];z=z[near]
 if not len(z):return []
 base=np.angle(96+153j-p)
 turn=np.exp(1j*(base+np.arange(-6,7)*.127))
 vec=(z[None,:]-p-turn[:,None]*kernel(dt))/dt
 bins=np.round(vec*28)
 m=abs(bins)<23
 v=np.unique(np.c_[np.nonzero(m)[0],bins.real[m],bins.imag[m]],axis=0)
 if not len(v):return []
 acc=turn[v[:,0].astype(int)]
 vel=(v[:,1]+1j*v[:,2])/28
 def rate(vel,acc,origin,step,span):
  t=np.arange(first+4,min(end,first+span),step)
  tm=t-start
  xy=origin[:,None]+vel[:,None]*tm+acc[:,None]*kernel(tm)
  err=abs(fetch(table,t,xy)-xy)
  return np.maximum(0,1-err**2/12.25).sum(1)
 origin=np.full(len(vel),p)
 top=np.argsort(-rate(vel,acc,origin,5,128))[:72]
 vel=vel[top];acc=acc[top];origin=origin[top]
 t=np.arange(first+1,end,3)
 dt=t-start
 basis=np.stack([np.ones_like(dt),dt,kernel(dt)],axis=1)
 b=np.stack([origin,vel,acc],axis=1)
 penalty=np.diag([3.,12.,1.8])
 for radius in (5,4,3.5,3,2.5,2):
  xy=np.einsum('ni,ji->nj',b,basis)
  measured=fetch(table,t,xy)
  weights=np.maximum(0,1-(abs(measured-xy)/radius)**2)
  wt=weights[:,None,:]*basis.T
  A=wt@basis+penalty
  y=np.einsum('nit,nt->ni',wt,measured)+b@penalty
  y[:,0]+=(p-b[:,0])*1.4
  y[:,2]+=(acc-b[:,2])*1.45
  b=np.linalg.solve(A,y[:,:,None])[:,:,0]
 origin,vel,acc=b.T
 merit=rate(vel,acc,origin,3,270)/(4+len(t)*.45)
 merit-=.045*abs(origin-p)+.21*abs(abs(acc)-1)+.26*np.maximum(0,abs(vel)-.73)
 result=[]
 for j in np.argsort(-merit)[:30]:
  if merit[j]<.12 or abs(vel[j])>.97 or abs(acc[j])>1.6 or abs(origin[j]-p)>6:continue
  if any(abs(vel[j]-v)*50+abs(acc[j]-a)*16<2.6 for _,_,_,_,v,a in result):continue
  result.append((float(merit[j]),i,start,origin[j],vel[j],acc[j]))
 return result

def infer(n,ims):
 events=fans(n,ims)
 walls=list(contacts(n,events))
 obs=[q[:,0]+1j*q[:,1] for q in map(rice,ims)]
 table=neighbours(obs)
 proposals=[]
 for i,(start,p) in enumerate(walls):
  proposals.extend(candidates(i,obs,table,start,p))
 found={}
 path=np.full((len(walls),1+len(ims)//21),-1e5j)
 steps=np.arange(path.shape[1])*21
 seen=0
 for score,i,t,p,u,v in sorted(proposals,reverse=True,key=lambda a:a[0]):
  if i in found:continue
  # Reject an already-assigned flight if it passed behind this impact.
  dt=steps-t
  xy=p+u*dt+v*kernel(dt)
  available=(dt>0)&(dt<320)&(xy.real>1)&(xy.real<191)&(xy.imag>11)&(xy.imag<222)
  line=xy[available]
  if len(line)<1:continue
  if seen:
   matched=(abs(path[:seen,available]-line)<2.4).sum(1)
   if np.max(matched)>=max(2,min(3,len(line)*.5)):continue
  path[seen,available]=line
  seen+=1
  found[i]=t,p,u,v
 out=[len(events)]
 for t,b in events:out.extend([round(t*50),round((b%360)*100)])
 for i,(start,origin) in enumerate(walls):
  if i in found:
   _,p,u,v=found[i]
   out.extend(round(32000+scale*x)for z,scale in [(p-origin,500),(u,10000),(v,10000)]for x in (z.real,z.imag))
  # Some impacts spray out of the field. Do not force an extra
  # inward return when a long unobscured window shows no separate track.
  elif start<len(ims)-58:out.extend([1]*6)
  else:out.extend([0]*6)
 print('Fan crossings',len(events),'estimated returns',len(found),'contacts',len(walls),flush=True)
 return out

def petals(im):
 p=peaks(13,im)
 x,y,b,g,r,m,w,_,d=p.T
 return p[(np.minimum(b,r)>99)&(m>184)&(d>50)&(w>176)&(y>13)&(y<221)]

def storm(n,ims):
 # A 12-fold angular moment at the radius of each expected launch.
 # For OD, sample just the irregular, counter-rotating family.
 data=[]
 for im in ims:
  p=petals(im)
  z=p[:,0]-96.25+1j*(p[:,1]-64.25)
  data.append(z[(abs(z)>14)&(abs(z)<101)])
 t=np.repeat(np.arange(len(ims)),list(map(len,data)))
 z=np.concatenate(data)
 age=np.interp(abs(z),[14,20,23.15,30.5,34.3,42.5,51.4,60.5,69.6,78.5,87.1,95.1,99],
                 [-24,-16,-12,-4,0,8,16,24,32,40,48,56,60])
 interval={13:10.04,14:7,120:11}[n]
 groups=[]
 for j,p in enumerate(np.arange(44,len(ims)+7,interval)):
  h=(t-p)*(10/interval if n==13 else 1)
  sign=-1 if n==120 or j%2 else 1
  mask=abs(age-h)<1.9
  phase=np.exp(12j*(np.angle(z[mask])-np.deg2rad(1.497*sign*h[mask])))
  groups.append(round((np.angle(phase.sum(),deg=True)/12%30)*1000))
 return groups
