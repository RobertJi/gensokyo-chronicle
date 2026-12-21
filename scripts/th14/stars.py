import cv2 as cv
import numpy as np
from measure import peaks
from scales import table,nearest
from fangs import lines
def star(im):
 v=im.min(2).astype('f')
 m=np.clip((v-155)/80,0,1).astype('f')
 y,x=np.mgrid[-9:10,-9:10];k=np.clip(6.-abs(x+1j*y),0,1).astype('f')
 s=cv.matchTemplate(np.pad(m,9),k,cv.TM_CCOEFF_NORMED)
 y,x=np.where((s>.46)&(s==cv.dilate(s,np.ones((9,9),'f')))&(v>176)&(cv.blur(m,(7,7))>.7))
 return (x+1j*y)[y>11]+.5+.5j

def reds(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(r>b+14)&(r>157)&(v>169)&(w>120)&(d>40)&(y>12)]

def path(n):
 a=176+128j;b=16+128j
 return [96+72j,a,*([16+96j,176+96j] if n>=31 else []),b,96+64j]
def packets(n):
 verts=path(n)
 for i,(p,q)in enumerate(zip(verts,verts[1:])):
  v=(q-p)/abs(q-p)
  short=i in [0,len(verts)-2]
  count=([13,13,10.75,16]if short else[22,22,14.5,21.75])[n-29]
  times=([27,27,21,21]if short else[27,27,21,21])[n-29]
  for j in range(round(count)):
   h=j/count
   x=p+(q-p)*(2-h)*h
   for a in ([0]if n==29 else[-1,0,1]):
    u=-v*np.exp(1j*a*(.62 if n==30 else .962))
    yield times*(i+h),x,u,i

def markers(im):
 z=np.r_[star(im),reds(im)]
 return np.c_[z.real,z.imag]

def stars(n,images,t):
 from scipy.optimize import linear_sum_assignment
 obs=[reds(im)for im in images]
 red=table([np.c_[z.real,z.imag]for z in obs])
 ww=[star(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in ww])
 tr=np.array(list(lines([np.pad(np.c_[z.real,z.imag],((0,0),(0,7)))for z in obs],t,7,.87,3.3)))
 t0,t1,q,v=tr.T
 # Score the complete outgoing segment. Splitting a track at an
 # occlusion must not create an extra child.
 t0=t0.real;t1=t1.real
 chosen=[]
 for i in np.argsort(t0-t1):
  if any(abs((q[i]-q[j])+(v[i]-v[j])*t0[i])+abs(v[i]-v[j])*31<4 for j in chosen):continue
  chosen.append(i)
 t0,t1,q,v=t0[chosen],t1[chosen],q[chosen],v[chosen]
 model=np.array(list(packets(n)))
 birth=model[:,0].real+15
 p,u=model[:,1],model[:,2]
 base=p+32*u
 span=t[None,:]-birth[:,None]
 # Adjust the stopped bead using the bright plateau.
 for size in [5,4,3.6,3.4]:
  err=nearest(cells,np.arange(len(t)),base[:,None]+np.zeros_like(span))-base[:,None]
  w=np.maximum(0,1-abs(err/size)**2)*(span>11)*(span<27)
  base+=((w*err).sum(1)+.4*(p+32*u-base))/(w.sum(1)+.4)
 # Until release the rows bend together. Infer the local acceleration
 # from the bright bead itself, independently of the faster red shot.
 candidates=np.arange(0,1.76,.25)[:,None]*np.exp(2j*np.pi*np.arange(36)/36)
 r=np.arange(22,51);rows=np.searchsorted(t,birth[:,None]+r).clip(0,len(t)-1)
 s=(t[rows]-birth[:,None]-20)**2/60
 A=[]
 for x,idx,delta in zip(base,rows,s):
  proposals=candidates.ravel()
  xy=x+proposals[:,None]*delta
  weight=np.maximum(0,1-abs((nearest(cells,idx,xy)-xy)/3.2)**2)
  A.append(proposals[np.argmax(weight.sum(1)-.6*abs(proposals))])
 A=np.array(A)
 left=birth+37
 residual=q+left[:,None]*v-base[:,None]
 energy=.72*abs(residual)+.28*abs(residual+v*13-A[:,None]*15)+.56*np.maximum(0,left[:,None]-t0+5)+.1*np.maximum(0,t0-left[:,None]-23)
 # Reject isolated flares and reserve gaps for directions hidden by
 # the transformation effect or disappearing through a side boundary.
 chosen=linear_sum_assignment(np.c_[energy,np.full((len(base),len(base)),19)])[1]
 rng=np.random.default_rng(n)
 V=rng.uniform(1.,2.35,len(p))*np.exp(1j*rng.uniform(0,2*np.pi,len(p)))
 Q=base+8*A-6*V
 for i,j in enumerate(chosen):
  if j>=len(q):continue
  V[i]=v[j];Q[i]=base[i]+residual[i,j]
 # Local velocity search for obscured paths still visible at the edge.
 for i in np.where(chosen>=len(q))[0]:
  h=np.arange(12,92,3)
  it=t.searchsorted(left[i]+h);it=it[it<len(t)]
  if len(it)<5:continue
  dtimes=t[it]-left[i]
  trials=np.concatenate([(obs[j]-Q[i])/dt for j,dt in zip(it,dtimes)])
  trials=trials[(abs(trials)>.93)&(abs(trials)<2.49)]
  if not len(trials):continue
  xy=Q[i]+trials[:,None]*dtimes
  err=nearest(red,it,xy)-xy
  support=np.maximum(0,1-abs(err/3)**2).sum(1)
  j=support.argmax()
  if support[j]>max(5,len(dtimes)*.4) and np.min(abs(V-trials[j])*31+abs(Q-Q[i]))>4:V[i]=trials[j]
 data=np.c_[birth*100,p.real*128,p.imag*128,(base.real+80)*128,(base.imag+80)*128,(Q.real+80)*128,(Q.imag+80)*128,(V.real+4)*4096,(V.imag+4)*4096,(A.real+3)*8192,(A.imag+3)*8192]
 return list(np.round(data).astype(int).flatten())
