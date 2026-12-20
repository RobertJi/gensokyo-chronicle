import cv2 as cv
import numpy as np
from measure import peaks
def fftrow(im,x,y,r0=1,r1=181):
 a=np.arange(512)*2*np.pi/512
 z=x+1j*y+np.arange(r0,r1,1)[:,None]*np.exp(1j*a)
 return np.fft.rfft(cv.remap(im.astype('f'),(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR),axis=1)/512
def spoke(n,m):
 k=([18,20,24,24][n-131] if n<=134 else [12,24,26,28][n-139])
 out=[]
 for im in m[120:920]:
  b,g,r=np.moveaxis(im.astype('f'),2,0)
  p=fftrow(np.clip((g-106)/118,0,1),*( (106,52) if n<135 else (96,64)))
  out.append(p[:,k])
 return np.array(out)
def needleRows(n,z):
 k=[18,20,24,24][n-131]
 start,dt,off=[(55,110,48),(63,118,50),(54,97,40),(44,78,30)][n-131]
 p=np.arange(28)*.5
 times=start+np.arange(0,670,dt)
 j=np.arange(14)[None,:]
 rows=[]
 for t in times:
  for f,sign in [(t,1),(t+off,-1)]:
   data=z[f+13:f+40,15:126:8]
   c=(data*np.exp(1j*j*k*.1*sign)).mean(1)
   rows.append([f,sign,-np.angle(c.mean())*57.296/k,np.round(abs(c.mean()),3)])
 return np.array(rows)
def whiteHot(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 q=np.clip((g-148)/97,0,1)*np.clip((b-r+12)/27,0,1)
 q[:16]=0
 return cv.GaussianBlur(q,(7,7),1)
def crown(n,m):
 # Match a moving 24-unit radius circle independently of the slower
 # spiral of stationary needles. The carriers depart one after another.
 k=[4,7,7,7][n-131];dt=[110,118,97,78][n-131]
 aa=np.arange(120)*np.pi/60
 period=[110.3,118.3,97.3,78.2][n-131]
 out=[]
 for t in np.arange(220,869,period):
  f=np.arange(-31,13,3)
  h=[whiteHot(m[round(t+j)]) for j in f]
  # Fit the centre angle and firing time of all groups at once.
  a0,delay=np.meshgrid(np.arange(66,114.1,1),np.arange(-12,13))
  u=np.exp(1j*np.radians(a0.ravel()[:,None]+(np.arange(k)-(k-1)/2)*(60 if k==4 else 30)))
  offset=delay.ravel()[:,None]+(np.arange(k)-(k-1)/2)*2.5
  score=0
  for j,im in zip(f,h):
   age=j-offset+68
   r=23+.022*(age**2-np.maximum(0,age-58)**2)
   c=106+52j+r*u
   yy,xx=np.mgrid[-31:32,-31:32]
   b=np.exp(-((np.hypot(yy,xx)-24)/3)**2)-.38*np.exp(-((np.hypot(yy,xx)-24)/8)**2)
   v=cv.filter2D(im,-1,b)
   score+=cv.remap(v,(c.real-.5).astype('f'),(c.imag-.5).astype('f'),cv.INTER_LINEAR).sum(1)
  j=(score-abs(a0.ravel()-90)*4).argmax()
  out.append([round(t+delay.ravel()[j]),int(a0.ravel()[j]),int(score[j])])
 return out
def ghostSignals(n,m,t,az):
 k=4 if n==131 else 7
 p=np.arange(k)-(k-1)/2
 u=np.exp(1j*np.radians(az+p*(60 if k==4 else 30)))
 a=np.arange(120)*np.pi/60
 out=[]
 for j in range(-39,19):
  im=whiteHot(m[t+j])
  age=j+68-p*2.5
  r=23+.022*(age**2-np.maximum(0,age-58)**2)
  c=106+52j+r*u
  z=c[:,None]+24*np.exp(1j*a)
  v=cv.remap(im,(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR)
  out.append(np.fft.rfft(v,axis=1))
 return np.array(out)

def needles(n,m):
 k=[18,20,24,24][n-131]
 z=spoke(n,m)
 waves=needleRows(n,z)
 speed=[1,1,1.5,2][n-131]
 out=[len(waves)]
 for t,sign,angle,_ in waves:
  f=np.arange(12,151)[:,None]
  j=np.arange(13)
  scores=[]
  for delay in np.arange(61,79,.5):
   age=f-delay+2.5*j
   r=15+8*j+speed/64*(np.maximum(0,age)**2-np.maximum(0,age-32)**2)
   idx=np.rint(r).astype(int)
   c=z[(int(t)+f).clip(0,len(z)-1),idx.clip(0,179)]*np.exp(1j*j*k*.1*sign)
   a=(c*(idx<180)*(age>=-4)).sum()+np.exp(-1j*np.radians(k*angle))*7
   scores.append([abs(a),delay,-np.angle(a)/k])
  _,delay,phase=max(scores)
  out.extend([int(t)-19,round((phase+1)*10000),round(2*delay)])
 for t,a,_ in crown(n,m):
  v=ghostSignals(n,m,t,a)[:,:,5]
  d=np.arange(-39,19)[:,None]*np.pi/8*(-1)**np.arange(v.shape[1])
  z=(v*np.exp(5j*d)).sum(0)
  out.extend([t-139,a,*[round((1-np.angle(c)/5)*10000)for c in z]])
 return out

def ball(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 y,x=np.mgrid[-16:17,-16:17];rad=np.hypot(x,y)
 q=np.clip(16-rad,0,1)*np.clip(rad-8,0,1)
 target=cv.copyMakeBorder(g,16,16,16,16,cv.BORDER_CONSTANT)
 m=cv.matchTemplate(target,q.astype('f'),cv.TM_CCOEFF_NORMED)
 cc=cv.blur(r-g,(13,13))
 yy,xx=np.where((m>.35)&(m==cv.dilate(m,np.ones((13,13),'f')))&(cc>23))
 return np.stack([xx+.5,yy+.5],1)
def flares(n,m):
 from flight import fit
 obs=[[],[],[]]
 for im in m[148:]:
  p=peaks(n,im)
  x,y,b,g,r,v,w,_,d=p.T
  q=(w>144)&(d>38)&(y>16)&(v>175)
  obs[0].append(p[q&(b>175)&(b-r>8)])
  obs[1].append(p[q&(r>175)&(r-b>8)])
  obs[2].append(ball(im))
 return [fit(o)for o in obs]
def firetracks(n,m):
 # Look for persistent moving colour even when the peak detector
 # merges neighbouring flames. Integrate along the four axes.
 b,g,r=np.moveaxis(m[148:].astype('f'),3,0)
 for j in [0,1]:
  w=np.clip((g-148)/76,0,1)*np.clip(((r-b if j else b-r)+10)/26,0,1)
  w=np.array([cv.GaussianBlur(v,(7,7),1.3)-cv.GaussianBlur(v,(19,19),5) for v in w])
  w[:,:16]=0
  for v in ([1j,-1j,1,-1] if n==138 else [1j,-1j]):
   scores=[]
   for t in range(62,len(w)-12,12):
    a=np.arange(-13,13)
    h=np.mean([np.roll(w[t+u],(-int(u*v.imag),-int(u*v.real)),axis=(0,1))for u in a],axis=0)
    y,x=np.where((h==cv.dilate(h,np.ones((9,9),'f')))&(h>.254))
    for u,r0 in zip(x,y):scores.append((t,u+.5+1j*(r0+.5)-t*v))
   used=set()
   for idx,(t,p) in enumerate(scores):
    if idx in used:continue
    pts=[p];end=t
    for l in range(idx+1,len(scores)):
     t1,b0=scores[l]
     if t1-end>24:break
     if abs(b0-p)<4.5:
      pts.append(b0);end=t1;used.add(l)
    if len(pts)<2:continue
    yield j,np.mean(pts),v,(t+end)//2

def ashes(n,m):
 rows=[]
 from scipy.ndimage import maximum_filter1d
 ls=flares(n,m)
 for j,p,v,t in firetracks(n,m):
  if not any(abs(p-a+t*(v-u))<5.5 and abs(u-v)<.14 for a,u,_ in ls[j]):ls[j].append((p,v,t))
 # A large orb can start inside a white overlap. Follow each reliable
 # line back until its template or the shared flash falls away.
 light=np.array([cv.blur(im[:,:,1],(22,22)) for im in m[148:]])
 obs=[]
 for im in m[148:]:
  q=np.zeros((224,192),'uint8')
  p=ball(im).astype(int)
  q[p[:,1],p[:,0]]=1
  obs.append(cv.dilate(q,np.ones((9,9),'uint8')))
 visible=np.array(obs)
 for j,lines in enumerate(ls):
  for p,v,t in lines:
   speed=1 if j!=2 else [1.27,1.57,2.57,2.57][n-135]
   if abs(abs(v)-speed)>.12 or t<(192 if j==2 else 67):continue
   if j<2 and min(abs(v.real),abs(v.imag))>.061:continue
   a=np.arange(t,-1,-1)
   z=p+v*a
   x=z.real.astype(int);y=z.imag.astype(int)
   if j<2:
    support=m[a+148,y.clip(0,223),x.clip(0,191),[0,2][j]]>140
   else:
    support=(light[a,y.clip(0,223),x.clip(0,191)]>123)|(visible[a,y.clip(0,223),x.clip(0,191)]>0)
   end=(x<0)|(y<0)|(x>=192)|(y>=223)
   good=maximum_filter1d(support.astype(int),13 if j==2 else 9)>0
   stop=np.nonzero((~good)|end)[0]
   birth=max(40 if j!=2 else 189,t-(stop[0] if len(stop) else len(a)))
   if birth>=710:continue
   pos=p+v*birth
   if not -35<pos.real<222 or not -35<pos.imag<253:continue
   rows.extend([int(birth),[0,5,135][j],round((pos.real+40)*64),round((pos.imag+40)*64),round((v.real+5)*4096),round((v.imag+5)*4096)])
 return rows

def wheel(n,m):
 # Estimate the period ramp by correlation across the radius at
 # which successive red / blue spokes are separately visible.
 z=spoke(n,m)
 out=[]
 for j in range(42):
  d=min(j//2,5)
  shift=50*d-2*d*(d-1)+max(0,j-10)*15+(j%2)*(25-2*d if d<5 else 0)
  ref=65+(25 if j%2 else 0)
  target=65+shift
  sample=z[ref-8:ref+9,65:106]
  score=[np.vdot(sample,z[t-8:t+9,65:106]).real for t in range(target-2,target+3)]
  out.append(max(0,shift+int(np.argmax(score))-2))
 return out

def calibrate(n,m):
 if n<=134:return needles(n,m)
 if n<=138:return ashes(n,m)
 return wheel(n,m)
