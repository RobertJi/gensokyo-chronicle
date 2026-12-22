import numpy as np
from measure import peaks
def flower(im):
 p=peaks(0,im)
 if not len(p):return np.array([],complex)
 x,y,b,g,r,v,w,z,d=p.T
 return (x+1j*y)[(w>177)&(b>78)&(r>80)&(b>g-15)&(d>72)&((abs(x-96)>14)|(y<35))]
from scales import table,nearest
def timebase(n,t):
 if n==87:return t-np.interp(t,[44,61,110,122,150,168,345,385],[0,.5,.5,2.5,2.5,3,3,8])
 if n==89:return t-np.interp(t,[91,95,122,126,189,193,212,220,236,262,284,302,318,350,400],[0,1,1,2,2,3,3,4,4,8,10,13,25,37,37])
 return t
origin={87:25.4,88:38.75,89:23.25,90:26.25}
def fall(q):return 224+3*q+.016*np.minimum(q+32,0)**2
def descent(obs,t):
 x=[];j=[];b=[]
 for ti,z in zip(t,obs):
  z=z[(z.imag>=12)&(z.imag<216)]
  down=np.arange(-87,.1,.05)
  qi=np.interp(z.imag,fall(down),down)
  x.extend(z.real);j.extend(qi);b.extend(ti-qi)
 return np.array(x),np.array(j),np.array(b)
def falling(obs,t,n):
 x,q,b=descent(obs,t)
 ok=(b>79)&(b<360)&(abs(x-96)>14)
 x=x[ok];q=q[ok];b=b[ok]
 bins=np.arange(80,355,.25)
 h,_=np.histogram(b,bins)
 h=np.convolve(h,[1,2,3,3,2,1],mode='same')
 found=[]
 for k in np.argsort(-h):
  if h[k]<75:break
  s=bins[k]
  if any(abs(s-r)<(1.15 if n==90 else 1.65) for r in found):continue
  found.append(s)
  sel=abs(b-s)<(1.03 if n==90 else 1.45)
  X=x[sel];Q=q[sel];B=b[sel]
  w=np.linspace(-.38,.38,77)
  M=np.arange(len(w))
  while len(X)>25:
   a=(X[:,None]-Q[:,None]*w+50).astype(int)
   hist=np.bincount((a+300*M).ravel(),minlength=len(w)*300).reshape(-1,300)
   hist=hist+np.roll(hist,1,axis=1)+np.roll(hist,-1,axis=1)
   m,j=np.unravel_index(np.argmax(hist),hist.shape)
   mask=abs(a[:,m]-j)<1.6
   if mask.sum()<21:break
   v,p=np.polyfit(Q[mask],X[mask],1);bb=np.median(B[mask])
   if np.ptp(Q[mask])>24 and abs(v)<.42:yield bb,p,v,mask.sum()
   X=X[~mask];Q=Q[~mask];B=B[~mask]
def bloomXY(n,im):
 z=flower(im)
 z=z[((z.imag<96)|(z.imag>101)|(abs(z.real-96)>14))&((z.real>13)|(z.imag<209))]
 return np.c_[z.real,z.imag]

def blossom(n,images,t):
 obs=[flower(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 clock=timebase(n,t+[25.2,38,23,26][n-87])-origin[n]
 fan=[]
 for ti,z in zip(clock,obs):
  z=z-96-96j; r=abs(z); deg=np.angle(z*1j,deg=True)
  mask=(r>27)&(r<85)&(abs(deg)<94)
  fan.extend(zip(ti-r[mask]/5,deg[mask]))
 s,b=np.array(fan).T
 rings=48 if n==89 else 50
 yield rings
 for j in range(rings):
  w=b[abs(s-4*j)<.85]
  offset=np.angle(np.mean(np.exp(2j*np.pi*w/16)))*8/np.pi
  votes=[np.sum(abs(w-offset-k*16)<2) for k in range(-6,7)]
  left=np.argmax([sum(votes[k:k+11]) for k in range(3)])
  yield round(1000*(16+offset+16*left))
 shots=[]
 for bi,p,v,count in falling(obs,clock,n):
  if bi>[334,295,244,253][n-87] or bi<[92,91,82,92][n-87]:continue
  i=np.where((clock-bi>-89)&(clock-bi<-2))[0]
  for j in range(4):
   q=clock[i]-bi
   model=p+q*v+1j*fall(q)
   near=nearest(cells,i,model)
   ok=abs(near-model)<(3.25 if not j else 2.35)
   if ok.sum()<18:break
   v,p=np.polyfit(q[ok],near[ok].real,1)
   bi-=np.median((near-model)[ok].imag/np.minimum(3,3+.032*(q[ok]+32)))
  if ok.sum()<max(20,len(q)*.35) or abs(v)>.38 or not -25<p<217 or np.ptp(q[ok])<30:continue
  if abs(p-v*95-96)<max(0,86-(bi-80)*.7):continue
  shots.append((ok.sum(),bi,p,v))
 picked=[]
 for count,b,p,v in sorted(shots,reverse=True):
  if any(abs(b-u)<1.25 and abs(p-x)+abs(p-x-73*(v-r))<5.5 for u,x,r in picked):continue
  if n==90:
   # Prevent crossovers on Lunatic from voting two different slopes
   # into existence for the same flight.
   q=clock-b
   y=fall(q);x=p+q*v
   sel=(q>-93)&(q<-3)&(x>0)&(x<192)&(y>12)
   z=x+1j*y
   if np.mean(abs(nearest(cells,np.where(sel)[0],z[sel])-z[sel])<1.85)<.411:continue
  picked.append((b,p,v))
  i=np.where((clock-b>4)&(clock-b<201))[0]
  q=clock[i]-b
  g=np.arange(.0097,.0304,.00012)
  def loss(w):
   z=p+q*v+1j*(224-2.96*q+w[:,None]*q**2)
   score=np.maximum(0,1-(abs(nearest(cells,i,z)-z)/3)**2)
   return score.sum(axis=1)
  scores=loss(g)
  h=g[np.argmax(scores)] if scores.max()>8 else .011+.017*(abs(p*471)%1)
  yield from np.rint([100*b,100*(p+30),50000*(v+.5),2000000*h])
