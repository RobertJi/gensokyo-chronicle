"""Fit the four orthogonal branches of each shot to visible centres.
Search for a shared time and origin, then refine orientation using the
longest visible branches. Isolated player fire cannot seed a volley.
"""
import numpy as np
import sys
from pathlib import Path
sys.path.append(str(Path(__file__).resolve().parents[1]/'th08'))
sys.path.append(str(Path(__file__).resolve().parents[1]/'th11'))
from flight import fit as flights
from night import neighbours,fetch
from measure import peaks

def orbs(n,im):
 p=peaks(n,im);x,y,b,g,r,v,w,z,d=p.T
 return p[(w>191)&(d>57)&(abs(r-b)>17)&(v>202)&(g>130)]

def fit(n,where,rows,lns=None):
 clock=[1,1.19,.995,1][n-33]
 velocity=clock*(1 if where else 1.3)
 if lns is None:lns=flights(rows)
 p,v,t=np.asarray(lns).T;t=t.real
 z=96.25+72.25j
 homes=np.array([32+72j,160+72j,48+104j,144+104j,40+112j,152+112j])[:2 if n==33 else 4 if n==34 else 6]
 table=neighbours([o[:,0]+1j*o[:,1] for o in rows])
 keep=abs(abs(v)-velocity)<.078
 p,v,t=p[keep],v[keep],t[keep]
 i,j=np.where(abs(((homes-p[:,None])/v[:,None]).imag*abs(v)[:,None])<14)
 q=((homes[j]-p[i])/v[i]).real
 # Candidates point along multiples of 90 degrees.
 good=(q<t[i]+3)&(q>t[i]-126)
 i,j,q=i[good],j[good],q[good]
 A=(v[i]/abs(v[i])*velocity)
 T=q[:,None]+np.arange(-11,12,.85)
 X=(p[i,None]+v[i,None]*(T-t[i,None])+v[i,None]*t[i,None])
 I,J=np.where((abs(X-homes[j,None])<14)&(T>0))
 time=T[I,J];x=X[I,J];a=A[I]
 normals=(1j**np.arange(4))[None,:,None]
 def optimize(T,X,A,refine):
  T=T[:,None,None];X=X[:,None,None];A=A[:,None,None]
  F=np.round(T+np.arange(7,118,3 if refine else 8)[None,None,:]/clock).astype(int)
  dt=F-T
  rot=dt*normals
  P=X+A*rot
  B=fetch(table,F.clip(0,len(rows)-1),P)
  inside=(P.real>2)&(P.real<190)&(P.imag>14)&(P.imag<219)&(F<len(rows))
  D=B-P
  w=inside*np.maximum(0,1-(abs(D)/(3.15 if refine else 3.4))**2)
  def avg(y):return np.sum(y*w,(1,2),keepdims=True)/(1e-6+w.sum((1,2),keepdims=True))
  if refine:
   mean=avg(D)
   vary=rot-avg(rot)
   turn=(avg(vary.conj()*D)/(avg(abs(vary)**2)+.1)/A).imag.clip(-.043,.043)
   b=avg(normals)
   R=mean-1j*A*avg(rot)*turn
   lag=((R*b.conj()-avg((D-1j*A*rot*turn)*normals.conj()))/A).real/(1.02-abs(b)**2)
   lag=lag.clip(-2,2)
   T=T+lag;X+=R+A*lag*b;A=A*np.exp(1j*turn)
  active=inside.sum(2)
  q=w.sum(2)/(3+active)
  score=q.sum(1)+q.max(1)*.45
  return score,T.ravel(),X.ravel(),A.ravel(),q
 def evaluate(time,x,a,update):
  parts=[optimize(time[i:i+900].copy(),x[i:i+900].copy(),a[i:i+900],update)for i in range(0,len(a),900)]
  return [np.concatenate(q)for q in zip(*parts)]
 s,time,x,a,q=evaluate(time,x,a,False)
 good=(s>1)&((q>.21).sum(1)>=2)
 time,x,a=time[good],x[good],a[good]
 for _ in range(4):s,time,x,a,q=evaluate(time,x,a,True)
 out=[]
 for i in s.argsort()[::-1]:
  if s[i]<1.33 or (q[i]>.28).sum()<2:continue
  f=time[i];pos=x[i];phi=np.angle(a[i],deg=True)%90
  if min(abs(pos-homes))>15:continue
  if any(abs(f-g)<5.5 and abs(pos-m)<11 for g,m,_,_ in out):continue
  out.append((f,pos,phi,s[i]))
 return sorted(out,key=lambda a:a[0])

def heal(n,images):
 from scipy.optimize import linear_sum_assignment
 k=[1,1.19,.995,1][n-33]
 # Times of the first red burst per spirit from perpendicular ray intersections.
 times=[[170.8,195.3],[147.5,156.4,184.6,171.5],[186.6,219.7,234.9,255.2,244.3,300.4],
        [77.2,114.2,127.8,173.8,156.6,215.2]][n-33]
 pos=[32+72j,160+72j,48+104j,144+104j,40+112j,152+112j]
 rows=[orbs(n,im) for im in images]
 out=[]
 for c in (1,0):
  obs=[a[(a[:,2]>a[:,4])==c] for a in rows]
  proposals=fit(n,c,obs)
  f,z,a,s=np.array(proposals).T
  f=f.real;s=s.real;a=a.real
  spec=[]
  for i,t in enumerate(times):
   if c:
    bursts=[-45,-25,-10] if n==36 else [-135,-100,-70,-45,-25,-10]
   else:bursts=range(0,round((len(images)-t-14)*k),10)
   spec.extend((t+dt/k,i)for dt in bursts)
  penalty=[]
  for t,i in spec:
   penalty.append(((f-t)/1.55)**2+np.maximum(0,abs(z-pos[i])-8.6)**2/4-1.63*s)
  penalty=np.array(penalty)
  r,j=linear_sum_assignment(penalty)
  chosen={q:jx for q,jx in zip(r,j) if penalty[q,jx]<-.42}
  print('branches',n,c,len(chosen),'/',len(spec))
  for q,(t,i) in enumerate(spec):
   if q in chosen:
    j=chosen[q];dt,x,phi=f[j],z[j],a[j]
   else:
    options=[(abs(t-spec[l][0]),l,j)for l,j in chosen.items() if spec[l][1]==i]
    if not options:continue
    _,l,j=min(options)
    phi=a[j]
    dt=t+np.clip(f[j]-spec[l][0],-1,1)
    x=pos[i]+8*np.sin(.17*t+i)+8j*np.cos(.106*t+2*i)
   out.append([i+8*c,round(dt*64),round(x.real*128),round(x.imag*128),round(phi*512)])
 return np.ravel(out).tolist()
