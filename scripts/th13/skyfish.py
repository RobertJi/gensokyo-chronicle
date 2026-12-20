"""Recover sources and azimuths of 13-arrow fans from straight flights."""
import numpy as np
from measure import peaks
from pathlib import Path
import sys
sys.path.extend([str(Path(__file__).resolve().parents[1]/p)for p in ('th08','th11')])
from flight import fit as flights
def air(im):
 p=peaks(0,im)
 x,y,b,g,r,m,w,_,d=p.T
 return p[(w>151)&(m>163)&(d>84)&(b>r+6)&(b>g+16),:2]

def frames(ims):
 obs=[air(im)for im in ims]
 a,v,t=np.array(flights(obs,2)).T
 use=(abs(abs(v)-2)<.031)&(v.imag>-.42)
 return a[use],v[use],t.real[use],obs
def sources(ims,limit):
 a,v,t,obs=frames(ims)
 h=np.arange(limit)*5+.5
 out=[]
 c=96+72j
 for i,f in enumerate(h):
  p=a+f*v
  m=(abs(p-c)<8)&(t>f)&(t<f+101)
  best=0;fit=None
  for z,u in zip(p[m],v[m]):
   err=abs((np.angle(v/u,deg=True)+7.5)%15-7.5)
   j=(abs(p-z)<2.5)&m&(err<1.3)
   if sum(j)>best:
    best=sum(j)
    fit=np.mean(p[j]),np.angle(np.mean((v[j]/abs(v[j]))**24),deg=True)/24
  if best>1:c,phase=fit
  out.append([i,c.real,c.imag,phase,best])
 return np.array(out)

def calibrate(n,ims):
 rows=[]
 for j,x,y,a,count in sources(ims,84):
  if j%21==20:
   assert count==0
   continue
  assert count>=4
  rows.extend([round(x*128),round(y*128),round((a+15)*2048)])
 return rows
