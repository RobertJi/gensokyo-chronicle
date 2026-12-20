"""Fit each fragment with a decelerating launch and a delayed, accelerating descent."""
import sys
from pathlib import Path
import numpy as np
from measure import peaks
sys.path.append(str(Path(__file__).resolve().parents[1]/'th08'))
from braids import trace,join
def shards(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 return p[(b>r+20)&(b>g+13)&(b>126)&(d>43)&(w>126)&(v>155)&(y>13)&(y<214)]

def weights(h):
 s=h.clip(0,60)
 v=(h-60).clip(0)
 q=v.clip(0,60)
 return s*(1-s/120),v-q*(1-q/120)

def fit(t,z):
 b=np.arange(max(0,round(t[0])-192),round(t[0])+1,2)[:,None]
 h=t-b
 a,d=weights(h)
 A=np.stack([a**0,a,d],axis=1)
 W=np.array([0.,2.,2.5])
 reg=W**2*np.eye(3)
 rhs=(A@z)[:,:,None]+reg@np.array([[0],[0],[1.22j]])
 p,u,v=np.linalg.solve(A@A.transpose(0,2,1)+reg,rhs)[:,:,0].T
 err=abs(p[:,None]+u[:,None]*a+v[:,None]*d-z)
 radius=np.minimum.reduce([abs(p.real),abs(192-p.real),abs(p.imag)])
 loss=np.mean(np.minimum(err,4)**2,1)+(.034*radius)**2+.48*(abs(u)-1.35)**2+3*abs(v-1.22j)**2
 i=loss.argmin()
 return (loss[i],b[i,0],p[i],u[i],v[i],(err[i]<2).mean())

def collect(n,ims):
 k=[1,1.195,.995,1][n-67]
 obs=[shards(im) for im in ims]
 seq=join(trace(0,obs,lambda *p:0))
 candidates=[]
 for row in seq+[r[i:i+43] for r in seq if len(r)>47 for i in range(0,len(r)-29,28)]:
  f,x,y,_=np.array(row).T
  if np.ptp(x)+np.ptp(y)<7:continue
  e,b,p,u,v,hit=fit(f*k,x+1j*y)
  if e>7 or abs(u)>3.2 or not .62<v.imag<1.87 or abs(v.real)>.86 or hit<.52:continue
  if min(abs(p.real),abs(192-p.real),abs(p.imag))>52 or b<18:continue
  candidates.append((len(f)*hit/(1+e),b,p,u,v))
 from night import neighbours,fetch
 table=neighbours([x[:,0]+1j*x[:,1] for x in obs])
 times=np.arange(len(ims))*k
 idx=np.arange(len(ims))
 refined=[]
 for score,b,p,u,v in candidates:
  a,d=weights(times-b)
  A=np.c_[a**0,a,d]
  r=np.array([p,u,v])
  W=np.array([.25,3,5])
  for m in [3.5,2.9,2.4]:
   z=A@r
   q=fetch(table,idx,z)
   sel=(times>b)&(abs(q-z)<m)
   if sel.sum()<10:break
   r=np.linalg.lstsq(np.vstack([A[sel],np.diag(W)]),np.r_[q[sel],r*W],rcond=None)[0]
  z=A@r
  area=(times>b)&(z.real>1)&(z.real<191)&(z.imag>14)&(z.imag<215)
  good=area&(abs(fetch(table,idx,z)-z)<2.35)
  p,u,v=r
  if abs(u)>3.5 or not .57<v.imag<1.95 or abs(v.real)>.95:continue
  if good.sum()<max(15,.44*area.sum()) and (good&(times<b+68)).sum()>17:
   # Neighbouring fragments can obscure the transition. Infer the descent
   # from peaks after the turn independently of the original association.
   angles=np.deg2rad(np.arange(69,112,3))
   vs=(np.arange(1.,1.51,.1)[:,None]*np.exp(1j*angles)).ravel()
   dest=p+u*a[None,::3]+vs[:,None]*d[None,::3]
   dv=abs(fetch(table,idx[None,::3],dest)-dest)
   v=vs[np.clip(1-dv/4,0,1).sum(1).argmax()]
   z=p+u*a+v*d
   good=(times>b)&(abs(fetch(table,idx,z)-z)<2.65)
   area=(times>b)&(z.real>1)&(z.real<191)&(z.imag>14)&(z.imag<215)
  if good.sum()<max(13,.285*area.sum()):continue
  refined.append((good.sum()+score*.36,b,p,u,v,good,np.where(times>b,z,1e3j)))
 out=[]
 paths=np.full((len(candidates),len(ims)),1e3j)
 for _,b,p,u,v,good,z in sorted(refined,reverse=True,key=lambda x:x[0]):
  if len(out):
   delta=abs(paths[:len(out),good]-z[good])
   if (delta.min(0)<2.93).mean()>.52 or ((delta<3.25).mean(1)>.40).any():continue
  if good.sum()<24 and (good.sum()<.46*area.sum() or b<23):continue
  paths[len(out)]=z
  out.append((b,p,u,v))
 return out
def calibrate(n,ims):
 result=[]
 for b,p,u,v in collect(n,ims):
  result.extend([int(b),round((128+p.real)*128),round((128+p.imag)*128),
                 round((4+u.real)*8000),round((4+u.imag)*8000),
                 round((2+v.real)*15000),round((2+v.imag)*15000)])
 assert min(result)>=0 and max(result)<65536
 return result
