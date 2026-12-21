from measure import peaks
import numpy as np
def arrow(im):
 p=peaks(0,im)
 x,y,b,g,r,v,w,z,d=p.T
 return (x+1j*y)[(v>142)&(w>123)&(d>72)&(y>10)&(g<184)]

from fangs import lines
from scales import table,nearest

def pointers(im):
 z=arrow(im)
 return np.c_[z.real,z.imag]

def archery(n,images,t):
 obs=[pointers(im)for im in images]
 cells=table(obs)
 speed=np.array([1.4,1.9,2.4,2.9,3.2,3.4])*[1,.998,.995,1][n-77]
 width=[208,208,207,208][n-77];height=[240,240,239,240][n-77]
 period=450
 def cuts(x,a):
  bottom=np.arange(6)*height+98
  side=np.where(a<0,x+8,width-8-x)
  return np.sort(np.c_[bottom/np.cos(a[:,None]),(side[:,None]+width*np.arange(2))/np.maximum(abs(np.sin(a[:,None])),.00001)])[:,:6]
 # Back-project observations from any color, enumerating side exits.
 seeds=[]
 for lo,hi,z,v in lines([np.pad(q,((0,0),(0,7)))for q in obs],t,8,1.3,3.5):
  g=np.argmin(abs(speed-abs(v)))
  if abs(speed[g]-abs(v))>.09 or v.imag>0:continue
  tm=(lo+hi)/2;p=z+tm*v
  a=np.angle(1j*v)
  if abs(a)>np.radians([11,11,16,21][n-77]):continue
  for j in range(min(2,g)+1):
   travel=((g-j)*height+90-p.imag)/np.cos(a)
   x=p.real+np.sign(a)*j*width-travel*np.sin(a)
   if not (abs(x-96)<105 and abs(x-96)>34):continue
   c=cuts(np.array([x]),np.array([a]))[0]
   h=tm-(np.diff(np.r_[0,c[:g],travel])/speed[:g+1]).sum()
   if 8<h<172 or 465<h<623:seeds.append([x,h,a])
 def predict(q):
  x,h,a=q.T
  c=cuts(x,a)
  last=np.c_[np.zeros(len(x)),c[:,:-1]]
  start=h[:,None]+np.c_[np.zeros(len(x)),np.cumsum((c-last)/speed,axis=1)[:,:-1]]
  k=(start[:,1:,None]<=t).sum(1)
  i=np.arange(len(q))[:,None]
  d=last[i,k]+speed[k]*(t-start[i,k])
  pos=(x+90j)[:,None]-1j*d*np.exp(1j*a[:,None])
  pos=(pos.real+8)%width-8+1j*((pos.imag+8)%height-8)
  err=nearest(cells,np.arange(len(t)),pos)-pos
  err[(d>c[:,-1,None])|(d<3)]=100
  return err,d,k,pos
 def refine(q):
  # In the flight frame the cross-track error is affine in distance.
  # Fit intercept, slope and time offset; do not move the boundary.
  for tol in (3.6,3.3,3,2.6,2.2,1.95,1.85):
   e,d,k,_=predict(q)
   a=q[:,2,None];e*=np.exp(-1j*a)
   w=np.maximum(0,1-abs(e/tol)**2)
   total=w.sum(1,keepdims=True)+.01
   m=(w*d).sum(1,keepdims=True)/total
   da=(w*(d-m)*e.real).sum(1,keepdims=True)/((w*(d-m)**2).sum(1,keepdims=True)+20)
   dx=((w*e.real).sum(1,keepdims=True)/total-m*da)/np.cos(a)
   dt=(w*(e.imag+np.sin(a)*dx)/speed[k]).sum(1,keepdims=True)/total
   q+=np.c_[dx.clip(-3,3),dt.clip(-2,2),da.clip(-.014,.014)]
  return q
 rows=[]
 for b in range(0,len(seeds),192):
  q=refine(np.array(seeds[b:b+192]))
  e,d,k,pos=predict(q)
  for r,ok,p in zip(q,abs(e)<1.8,pos+e):
   ix=np.where(ok)[0]
   if len(ix)<17:continue
   rows.append((r,set(zip(ix,p[ix].round(3)))))
 seen=set();chosen=[]
 for r,ids in sorted(rows,key=lambda v:-len(v[1])):
  x,h,a=r
  if len(ids-seen)<max(14,.44*len(ids))or abs(x-96)>104 or abs(x-96)<40:continue
  if (h<220 and len(ids)<35)or h<9 or h>630:continue
  if 185<h<468:continue
  if any(abs(xx-x)+abs(hh-h)+128*abs(aa-a)<3 for xx,hh,aa in chosen):continue
  seen.update(ids);chosen.append(r)
 out=[width,height,period,*np.round(speed*10000).astype(int),round(max((h for _,h,_ in chosen if h>period),default=period)*100)]
 for x,h,a in chosen:
  out.extend([round((x+10)*250),round(h*100),round((a+.5)*65535)])
 return out
