import numpy as np
import cv2 as cv
from scales import table,nearest
from roll import balls
def bolt(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 y,x=np.where((b>190)&(g>142)&(b>r+14)&(ygrid>13))
 return x+.5+1j*(y+.5)
ygrid=np.arange(224)[:,None]
def gold(im):
 z,r,c=balls(im);return z[(r>4.35)&(c>19)]

def sparkXY(im):
 centers=gold(im)
 z=np.r_[centers,bolt(im)[::33]]
 return np.c_[z.real,z.imag]

def goldpaths(n,images,t,src):
 obs=[gold(im)for im in images]
 cells=table([np.c_[z.real,z.imag]for z in obs])
 candidates=[]
 for k in range(28,len(obs)-22,5):
  for z in obs[k]:
   dist=abs(z-src)
   if not 33<dist<118 or n==115 and abs(z.imag-72)>41:continue
   if abs(nearest(cells,k+7,z)-z)>4:continue
   if n==118 and abs(t[k]-dist*.5-48)>14:continue
   if n==115 and t[k]-dist*.56>129:continue
   for step in (34,50,72):
    if k+step>=len(t):continue
    w=(obs[k+step]-z)/step**2
    for v in w[(abs(w)>.0026)&(abs(w)<.016)]:
     if n==115 and v.imag<.001:continue
     candidates.append((t[k],z,v))
 fits=[]
 def fit(rows):
  k,z,v=np.array(rows).T;k=k.real
  ix=np.arange(-21,155,3)
  for width in [5,4,3.5,3,3,2.8]:
   ii=np.rint(k[:,None]+ix).astype(int).clip(0,len(t)-1)
   b=t[ii]-k[:,None]
   # Refine turnaround and the two components of re-acceleration
   # together, keeping the orb heading continuous at the stop.
   r=np.maximum(0,b)**2
   p=z[:,None]+v[:,None]*r
   e=nearest(cells,ii,p)-p
   w=np.maximum(0,1-(abs(e)/width)**2)*((k[:,None]+ix<len(t))&(b>=-5))
   w[:,ix==0]+=1
   N=w.sum(1)+.01
   def relay(u):return (w*u).sum(1)/N
   R=relay(r);dv=relay(e*(r-R[:,None]))/(relay((r-R[:,None])**2)+12000)
   v+=dv;z+=relay(e)-dv*R
   dk=(e*np.conj(v[:,None])).real/(abs(v[:,None])**2+1e-7)
   slope=2*np.maximum(0,b)
   k+=np.clip(-relay(slope*(dk))/(relay(slope*slope)+10),-2,2)
  for j in np.where((N>6)&(abs(v)<.017)&(abs(v)>.002))[0]:
   fits.append((k[j],z[j],v[j]))
 for j in range(0,len(candidates),1500):fit(candidates[j:j+1500])
 rows=[]
 for j in range(0,len(fits),150):
  k,z,v=np.array(fits[j:j+150]).T;k=k.real
  grid=np.arange(-8,9,2)
  k=(k[:,None]+grid).ravel()
  z=np.repeat(z,len(grid));v=np.repeat(v,len(grid))
  h=np.full_like(k,48.)if n==118 else k-abs(z-src)*.55
  ii=np.arange(0,len(t),2);time=t[ii]
  for b in [5,4,3,2.8]:
   age=time-h[:,None]
   r=1-np.minimum(1,np.maximum(0,(k[:,None]-time)/(k-h)[:,None]))**2
   s=np.maximum(0,time-k[:,None])**2
   p=src+r*(z[:,None]-src)+v[:,None]*s
   e=nearest(cells,ii,p)-p
   w=np.maximum(0,1-(abs(e)/b)**2)*(age>6)
   w*=np.where(s>0,1,0.7)
   rr=(w*r*r).sum(1)+2;ss=(w*s*s).sum(1)+3000;rs=(w*r*s).sum(1)
   re=(w*r*e).sum(1);se=(w*s*e).sum(1)
   dz=(ss*re-rs*se)/(rr*ss-rs*rs)
   v+=(se-rs*dz)/ss;z+=dz
   if n==115:
    u=(time-k[:,None])/(k-h)[:,None]
    diff=-2*u**2/(k-h)[:,None]*(z[:,None]-src)*(s==0)
    h+=np.clip((w*(e*np.conj(diff)).real).sum(1)/((w*abs(diff)**2).sum(1)+1),-3,3)
  for l in np.where((w.sum(1)>9)&(h>=-3)&(abs(v)<.017)&(abs(v)>.0025))[0]:
   ids=np.where(w[l]>.28)[0]
   m=set(zip(ids,nearest(cells,ii[ids],p[l,ids])))
   rows.append((w[l].sum(),h[l],k[l],z[l],v[l],m))
 used=set();out=[]
 for score,h,k,z,v,m in sorted(rows,key=lambda row:-row[0]):
  if len(m-used)<max(9,len(m)*.51):continue
  if any(abs(k-g)<17 and abs(z-u)<6 and (n==115 or abs(v-b)<.005) for _,g,u,b in out):continue
  used.update(m);out.append((h,k,z,v))
 return sorted(out,key=lambda row:row[0])

def surge(n,images,t):
 out=[]
 if n==118:
  for h,x,y in [(0,96,72),(150,104,78)]:
   rows=goldpaths(n,images[h:h+226],t[h:h+226]-h,x+1j*y)
   for start,k,z,b in rows:
    out.extend([round(10*(h+start+5)),round(10*(k-start)),round(100*(z.real+10)),round(100*(z.imag+10)),round(30000+1.5e6*b.real),round(30000+1.5e6*b.imag)])
 else:
  rows=goldpaths(n,images,t,96+72j)
  for start,k,z,b in rows:
   if start>114 or k-start<20 or b.imag<.003:continue
   out.extend([round(10*(start+5)),round(10*(k-start)),round(100*(z.real+10)),round(100*(z.imag+10)),round(30000+1.5e6*b.real),round(30000+1.5e6*b.imag)])
 return out
