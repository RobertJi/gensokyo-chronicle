"""Refine long straight paths in source time, tolerating overlaps. Short
links across two frames are seeds, never rendered as independent dots."""
import numpy as np
from scales import table,nearest
from fangs import lines

def straight(obs,t,smin,smax,lag=22,extra=None):
 padded=[np.pad(np.c_[z.real,z.imag],((0,0),(0,7)))for z in obs]
 cells=table([row[:,:2]for row in padded])
 seeds=list(lines(padded,t,9,smin,smax))
 if extra:
  for i in range(0,len(t)-lag,max(5,lag//2)):
   j=i+lag
   z=obs[i][None,:];v=(obs[j][:,None]-z)/(t[j]-t[i])
   r,c=np.where((abs(v)>smin)&(abs(v)<smax)&extra(v))
   u=v[r,c];q=z[0,c]-t[i]*u
   for k in [i+lag//2,i+lag//4]:
    p=q+t[k]*u;ok=abs(nearest(cells,k,p)-p)<2.35
    u=u[ok];q=q[ok]
   seeds.extend((t[i],t[j],p,a)for p,a in zip(q,u))
 def fit(rows):
  lo,hi,p,v=np.array(rows).T
  h=(lo.real+hi.real)[:,None]/2
  dt=t[None,:]-h
  m=p[:,None]+v[:,None]*h;u=v[:,None].copy()
  for r,b in ((14,3.6),(21,3.2),(36,3),(60,2.6),(130,2.4),(200,2.25)):
   z=m+dt*u;err=nearest(cells,np.arange(len(t)),z)-z
   w=np.maximum(0,1-(abs(err)/b)**2)
   w*=np.exp(-np.maximum(0,abs(dt)-(hi-lo).real[:,None]/2)/r)
   d=w.sum(1,keepdims=True)+.002;c=(dt*w).sum(1,keepdims=True)/d
   du=(w*(dt-c)*err).sum(1,keepdims=True)/((w*(dt-c)**2).sum(1,keepdims=True)+.02)
   u+=du;m+=(err*w).sum(1,keepdims=True)/d-du*c
  z=m+dt*u;p=(m-h*u)[:,0];v=u[:,0]
  near=nearest(cells,np.arange(len(t)),z)
  ok=abs(near-z)<2.12
  for i in np.where((ok.sum(1)>=12)&(abs(v)>smin)&(abs(v)<smax))[0]:
   match=np.flatnonzero(ok[i])
   yield p[i],v[i],match,near[i,match]
 rows=[]
 for k in range(0,len(seeds),420):rows.extend(fit(seeds[k:k+420]))
 taken=set()
 for p,v,j,xy in sorted(rows,key=lambda r:-len(r[2])):
  ids=set(zip(j,xy))
  if len(ids-taken)<max(10,len(ids)*.41):continue
  mid=t[j[len(j)//2]]
  if (abs(p+mid*v-(96+112j))>154):continue
  taken.update(ids)
  yield p,v,j
