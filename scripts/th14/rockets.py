import numpy as np
from drums import petals,tops,red,rice
from scales import table,nearest
def exhaustXY(im):
 y,x=np.where(im.min(2)>235)
 bins=np.bincount(x,minlength=192)
 m=(bins[x]>46)&(y>12)
 z=np.r_[tops(im)+10j,red(im),rice(im),(x[m]+.5+1j*(y[m]+.5))[::120]]
 return np.c_[z.real,z.imag]

def jets(images,t):
 obs=[red(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 out=[]
 for phase,(h,x,y,a) in enumerate([(300,122,216,-10),(330,6,219,-2)]):
  v,c=petals(images,t+56,[h,x,y,a])
  if c<600:raise ValueError(c)
  out.extend(np.round(100*(v+[-56,0,0,30])))
  t0=h-56-20
  ii=np.where((t>t0+4)&(t<t0+106))[0]
  points=[]
  for j in ii[:12:2]:
   z=obs[j]
   x0=(34 if phase else 151)-(30 if phase else 29)*z.imag/216
   points.extend(z[abs(z.real-x0)<15])
  start=np.array(points)
  start=np.array([v for j,v in enumerate(start) if not any(abs(v-start[:j])<2.7)])
  angles=np.pi*np.arange(72)/36
  u=.00625*np.exp(angles*1j)
  scores=np.zeros((len(start),len(u)))
  for j in ii[::2]:
   p=start[:,None]+u*(t[j]-t0)**2
   scores+=np.maximum(0,1-(abs(p-nearest(cells,j,p))/3)**2)
  candidates=[]
  for z,score in zip(start,scores):
   for k in np.argsort(-score)[:3]:
    b=u[k]
    base=z
    r=(t[ii]-t0)**2
    for width in [4,3,2.5,2]:
     p=base+b*r
     w=nearest(cells,ii,p)
     q=np.maximum(0,1-(abs(p-w)/width)**2)
     if q.sum()<9:break
     c=(r*q).sum()/q.sum()
     b=(w*q*(r-c)).sum()/((r-c)**2*q).sum()
     base=(q*w).sum()/q.sum()-b*c
    if q.sum()>10 and .002<abs(b)<.012:
     ids=np.where(q>.23)[0]
     candidates.append((q.sum(),base,b,set(zip(ii[ids],w[ids]))))
  used=set();rows=[]
  for score,z,b,m in sorted(candidates,key=lambda r:-r[0]):
   if len(m-used)<len(m)*.45:continue
   used.update(m)
   rows.append((z,b))
  out.append(len(rows))
  for z,b in rows:out.extend([round(100*(z.real+30)),round(100*(z.imag+30)),round(2e6*b.real+30000),round(2e6*b.imag+30000)])
 return out
