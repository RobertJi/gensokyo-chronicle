from scales import table,nearest
import numpy as np
from measure import peaks
def blue(im):
 x,y,b,g,r,v,w,z,d=peaks(0,im).T
 return (x+1j*y)[(v>162)&(w>132)&(d>44)&(b>r+9)&(b>g+8)&(y>14)]

def strings(im):
 q=blue(im)
 return np.c_[q.real,q.imag]
timing={53:(29.8,6,3,61),54:(44.4,6,6,30),55:(73,6,8,20),56:(0,5,12,17)}
radii=np.array([16,18.8,22,26.3,31.5,37,43.5,50.55,58.3,66.0,73,78,83,87,91,95,99,103,107,111,115,119])
def distance(u):return np.interp(u,np.arange(len(radii))*5,radii)

def phased(n,images,t,start=None):
 t0,dt,m,gap=timing[n]
 if start is not None:t0=start
 cells=table([strings(im)for im in images])
 arm=(np.arange(m)-(m-1)/2)*gap
 prev=90;z0=96+72j;rows=[]
 for j in range(int((t[-1]-t0-22)//dt)+1):
  b=t0+dt*j
  i=np.searchsorted(t,b+np.arange(15,48,3));i=i[i<len(t)]
  h=t[i]-b
  a,v=np.mgrid[-48:49:1,-.72:.73:.24].reshape(2,-1)
  a+=prev
  p=distance(h)[:,None]*np.exp(1j*np.deg2rad(arm+a[:,None,None]+(h[:,None]-32)*v[:,None,None]))
  def fit(z,radius):
   e=abs(nearest(cells,i[:,None],z+p)-z-p)
   return np.maximum(0,1-e**2/radius**2).mean((1,2))-.002*abs(a-prev)
  z1=z0
  val=fit(z0,6)
  for width in [1.5,.66,.32]:
   dx,dy=np.mgrid[-2:3,-2:3].reshape(2,-1)
   choices=val.argsort()[-14:]
   test=z1+(dx+1j*dy)*width
   z=p[choices,None]+test[None,:,None,None]
   e=abs(nearest(cells,i[:,None],z)-z)
   val2=np.maximum(0,1-e**2/12).mean((2,3))-.002*abs(a[choices,None]-prev)-.012*abs(test-z0)
   u,l=np.unravel_index(val2.argmax(),val2.shape)
   z1=test[l]
   val=fit(z1,3.5)
  q=val.argmax()
  if val[q]>.36:z0=z1
  prev=a[q]
  rows.append([b,z0.real,z0.imag,prev,v[q],val[q]])
 return np.array(rows),cells

# Track one curve in a rotating coordinate system for each simultaneous fan.
# The other arms vote on the same curve, even if one is under player fire.
def koto(n,images,t):
 period,m,gap=timing[n][1:]
 start=[5.8,6,6,0][n-53]
 rows,cells=phased(n,images,t,start)
 count=min(len(rows),[36,38,21,40][n-53])
 out=[round(start*100),period,m,gap,count]
 arms=np.exp(1j*np.deg2rad((np.arange(m)-(m-1)/2)*gap))
 for j,(b,x,y,a,v,score)in enumerate(rows[:count]):
  origin=x+1j*y
  arms0=arms*np.exp(1j*np.deg2rad(a))
  last=min(t[-1]-b,216)
  path=[]
  def correct(h,z,speed,weight):
   ii=np.where((t>b+h-3.1)&(t<=b+h+3))[0]
   if len(ii)<2:return z
   p=origin+arms0*(z+(t[ii]-b-h)[:,None]*speed)
   diff=(nearest(cells,ii[:,None],p)-p)/arms0
   conf=np.maximum(0,1-abs(diff)**2/16)**2
   return z+(diff*conf).sum()/(conf.sum()+weight)
  # Estimate positions on 6-tick boundaries. A weak smoothness prior
  # prevents the turn from changing sign when crossing adjacent notes.
  curve=0
  for h in range(0,217,6):
   if h<=48:
    def point(l):return distance(l)*np.exp(1j*np.deg2rad((l-32)*v))
    z=point(h)
    vel=(point(h+1)-point(h-1))*.5
    z=correct(h,z,vel,3)if h else z
   else:
    old=path[-1]-path[-2]
    if h>=66 and h<last+12:
     dphi=np.angle(old/(path[-2]-path[-3]))/6
     curve=np.clip(curve*.63+.37*dphi,-.026,.026)
    if h>147:curve*=.76
    speed=1.2 if h==54 else .93 if h==60 else .831
    vel=speed*old/abs(old)*np.exp(6j*curve)
    z0=path[-1]+6*vel
    z=correct(h,z0,vel,.45*m)
    step=z-path[-1]
    if abs(step)>0:
     turn=np.clip(np.angle(step/vel),-.17,.17)
     z=path[-1]+vel*np.exp(1j*turn)*(6+.7*np.clip(abs(step/vel)-6,-.8,.8))
   path.append(z)
  out.extend([round(x*128),round(y*128),round((a%360)*100)])
  for z in path:
   out.extend([round(32768+z.real*96),round(32768+z.imag*96)])
 return out
