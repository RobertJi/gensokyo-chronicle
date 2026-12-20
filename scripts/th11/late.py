"""Extra stage late studies. Recover the radius history and use the
same changing laser gap when planning the demonstration route."""
import numpy as np
import cv2 as cv
from measure import peaks,disk

def track_player(m):
 # Score templates only inside the same gap between rotating rays.
 y,x=np.mgrid[0:224,0:192]
 a=np.angle(x-92.5+1j*(y-111.5))*57.296
 r=np.hypot(x-92.5,y-111.5)
 t0=m[24,161:176,93:108]
 t1=m[24,165:172,97:104]
 prior=-(np.abs(x-100)+np.abs(y-168)).astype('f')
 paths=[]
 for t,im in enumerate(m):
  angle=(a-86.82+.20763*t+.00022833*t*t+180)%360-180
  ok=(np.abs(angle)<21)&(r>24)
  h=cv.copyMakeBorder(cv.matchTemplate(im,t0,cv.TM_CCOEFF_NORMED),7,7,7,7,cv.BORDER_CONSTANT)
  l=cv.copyMakeBorder(cv.matchTemplate(im,t1,cv.TM_CCOEFF_NORMED),3,3,3,3,cv.BORDER_CONSTANT)
  score=h*.46+l*.54
  peak=cv.dilate(prior,np.ones((9,9),'f'))
  # Small motion bias to keep the tracker on the same point
  adj=np.maximum(prior-.006,cv.dilate(prior,np.ones((3,3),'f'))-.02)
  where=np.where(ok,score,-4)
  paths.append(prior);prior=np.maximum(peak-.044,adj)+where
 iy,ix=np.unravel_index(prior.argmax(),prior.shape)
 out=[]
 for q in reversed(paths):
  out.append([ix+.5,iy+.5])
  c=q[max(0,iy-4):iy+5,max(0,ix-4):ix+5]
  yy,xx=np.unravel_index(c.argmax(),c.shape)
  iy=max(0,iy-4)+yy;ix=max(0,ix-4)+xx
 return np.array(out[::-1])
def graph(n,m):
 player=track_player(m[:836])
 # Samples for route planning, replaced by the final crane positions
 # in the build step before the diagram is checked and published.
 return np.rint(player[1::4]*128).astype(int).ravel().tolist()
def calibrate(n,m):
 if n==170:return graph(n,m)
 if n==171:return inkblot(n,m)
 if n==172:return embers(n,m)
 return gene(n,m)

def tone(n,im):
 p=peaks(n,im);x,y,b,g,r,m,w,_,d=p.T
 p=p[(d>38)&(m>189)&(w>160)&(b>118)&(g>126)&(y>14)&(y<218)]
 rim=cv.blur(im.astype('f'),(5,5))
 b,g,r=rim[p[:,1].astype(int),p[:,0].astype(int)].T
 return p[:,0]+1j*p[:,1],b-g,g-r,b-r
def gene(n,m):
 import scipy.interpolate as si
 tracks=[]
 obs=[tone(173,im)for im in m[:1040]]
 for side,(s,phase) in enumerate([(10.125,118.125),(-7.875,-52.875)]):
  peaks_by_f=[]
  for p,c,_,_ in obs:
   good=(c if not side else -c)>8
   peaks_by_f.append(p[good])
  out=[]
  for k in range(50,915):
   a=np.arange(1,112,2)
   z=np.where(a<60,.025*a*a,a*3-90)*np.exp(1j*np.radians(k*s+phase))
   cand=np.concatenate([peaks_by_f[k+i]-d for i,d in zip(a,z)])
   flat=np.rint(cand.real+64).astype(int)+336*np.rint(cand.imag+64).astype(int)
   grid=np.bincount(np.clip(flat,0,336*352-1),minlength=336*352).reshape(352,336).astype('f');grid[[0,-1]]=0
   vote=cv.GaussianBlur(grid,(7,7),1.2)*9.05
   ids=np.argwhere((vote==cv.dilate(vote,np.ones((7,7),'f')))&(vote>3))
   if not len(ids):out.append([0,0,0]);continue
   y,x=ids[vote[tuple(ids.T)].argmax()]
   p=x-64+1j*(y-64)
   close=cand[abs(cand-p)<2.3]
   if not len(close):out.append([0,0,0]);continue
   p=close.mean()
   out.append([p.real,p.imag,vote[y,x]])
  tracks.extend(out)

 # Fit a common moving centre to the two counter-rotating strands.
 # The lateral offset reverses sign between colours, the height doesn't.
 t=np.tile(np.arange(50,915),2)
 side=np.repeat([1,-1],865)
 x,y,w=np.array(tracks).T
 knots=np.arange(-10,991,20)
 mat=si.BSpline.design_matrix(t,knots,3).toarray()
 rot=np.exp(1j*np.radians(9*t))
 R=np.c_[rot.real,rot.imag]*np.clip((t[:,None]-50)/53,0,1)
 values=[]
 for z,p in [(x,np.c_[mat,side[:,None]*R]),(y,np.c_[mat,R])]:
  weight=np.maximum(0,w-6).clip(0,18)*(t>=53)
  for h in [32,16,10,6,4,3,2.5]:
   K=p.T*weight
   v=np.linalg.solve(K@p+np.eye(p.shape[1])*.001,K@z)
   err=p@v-z
   weight=np.maximum(.1,w-5).clip(0,18)/(1+(err/h)**4)*(t>=53)
  path=si.BSpline(knots,v[:-2],3)(np.arange(50,911,5))
  values.append(np.r_[v[-2:],path])
 return np.rint((np.array(values).T+64)*128).astype(int).ravel().tolist()

def pen(j,idx,arm):
 a=np.radians([-90,90,0][j]-idx*6)
 x,y=np.cos(a),np.sin(a)
 if j==0:v=-39*x+21*y+1j*(21*x-39*y)
 if j==1:v=-53*x+17*y+1j*(17*x-19*y)
 if j==2:v=(-60*x-6j*y)if arm==1 else (-6*x-60j*y)
 return (v if arm>0 else -v.conjugate())*np.clip(idx/60,0,1),arm*x+1j*y

def inkblot(n,m):
 # Each pen moves on a tilted ellipse, leaving a stationary point at
 # each half step. Backproject later straight segments to fit the centres.
 obs=[tone(n,im)for im in m[:676]]
 centres=[]
 for layer in range(5):
  j=layer%3
  hist=np.zeros((224,192),'f')
  for arm in [-1,1]:
   for i in range(260):
    origin,angle=pen(j,i+.5,arm)
    for t in range(109+125*layer+i,min(670,215+125*layer+i),4):
     p,b,r,s=obs[t]
     p=p[[(b>4)&(s>6),b< -4,(b>5)&(s<18)][j]]
     pos=p-origin-angle*(t-108.75-125*layer-i)*1.8
     pos=pos[(pos.real>32)&(pos.real<160)&(pos.imag>32)&(pos.imag<89)]
     np.add.at(hist,(pos.imag.astype(int),pos.real.astype(int)),1)
  a=cv.GaussianBlur(hist,(7,7),1.25)
  y,x=np.unravel_index(a.argmax(),a.shape)
  w=hist[y-2:y+3,x-2:x+3]
  ys,xs=np.mgrid[y-2:y+3,x-2:x+3]
  centres.extend([np.average(q+.5,weights=w)for q in (xs,ys)])
 return np.rint(np.array(centres)*128).astype(int).tolist()

def embers(n,frames):
 from scipy.optimize import differential_evolution
 # Optimise the two reflecting edges on the measured 192 x 224 field.
 # Use the leading hearts, since the glowing tails blend together.
 m=np.zeros(frames.shape[:3],'f')
 for i,im in enumerate(frames):
  p=disk(im).astype(int)
  a=m[i];a[p[:,1],p[:,0]]=1
  m[i]=cv.GaussianBlur(a,(15,15),2.3)*33+.3*cv.GaussianBlur(im.min(2).astype('f'),(9,9),2)/255
 def fold(z,lo,width):
  return lo+width-np.abs((z-lo)%(2*width)-width)
 def interp(t,x,y):
  x=np.clip(x-.5,0,190.99);y=np.clip(y-.5,0,222.99)
  i=x.astype(int);j=y.astype(int);a=x-i;b=y-j
  return (m[t,j,i]*(1-a)+m[t,j,i+1]*a)*(1-b)+(m[t,j+1,i]*(1-a)+m[t,j+1,i+1]*a)*b
 initial=[(78,106,60,5,-4),(94,94,56,-157, -23),(101,130,52,5,-5),(89,89,52,-157,-23),(71,100,67,4,-5),(99,99,39,-157,-23),(103,132,67,3,-6),(110,110,39,-157,-23)]
 def fit(j,side):
  x,y=initial[j][side],initial[j][2]
  a=(90-initial[j][3+side]) if not j%2 else -initial[j][3+side]
  dt=np.arange(6,min(len(frames)-101*j,560),2)
  t=dt+100*j
  def loss(p):
   x,y,a=p
   u=2*np.cos(np.radians(a));v=2*np.sin(np.radians(a))
   z=(dt[:,None]-np.array([-6,0,6,12,18]))
   q=fold(x+u*z,-3.5,192);r=fold(y+v*z,0,224)
   b=interp(t[:,None],q,r)
   return -np.mean(b@np.array([-.4,1,.68,.5,.15]))
  opt=differential_evolution(loss,[(x-7,x+7),(y-7,y+7),(a-3,a+3)],popsize=7,seed=13,tol=.0003)
  return opt.x
 return np.rint(np.array([[fit(j,s)for s in range(2)]for j in range(8)])*256).astype(int).ravel().tolist()
