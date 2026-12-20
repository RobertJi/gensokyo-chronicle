"""Clownpiece. Fit star rain in vertical flight coordinates and
use the angular harmonics of the expanding rings for Hard/Lunatic.
"""
import cv2 as cv
import numpy as np
from measure import peaks

def stars(n,im):
 p=peaks(n,im)
 x,y,b,g,r,m,w,z,d=p.T
 return p[(b>178)&(b>r-6)&(m>197)&(d>38)&(w>184)&(y>14)&(y<218)]

def rain(n,field,start,end):
 from scipy.ndimage import maximum_filter
 p=np.concatenate([np.c_[a[:,:2],np.full(len(a),t)] for t,im in enumerate(field[start:end],start) for a in [stars(n,im)]])
 x,y,t=p.T
 z=[]
 speeds=np.arange(96,205,2)/100
 size=end-start+64
 for v in speeds:
  b=t-y/v
  h=np.zeros((size,192),'f')
  good=(b>start-28)
  np.add.at(h,((b[good]+32.5-start).astype(int),x[good].astype(int)),1)
  z.append(cv.GaussianBlur(h,(9,9),1.22))
 z=np.stack(z)
 j,k,l=np.nonzero((z==maximum_filter(z,(5,7,7)))&(z>.95))
 rows=[]
 for i in z[j,k,l].argsort()[::-1]:
  u,v,b=l[i]+.5,speeds[j[i]],k[i]+start-32
  if b>end-55:continue
  ix=(abs(x-u)<5)&(abs(v*(t-b)-y)<8)
  X,Y,T=p[ix].T
  if len(T)<12:continue
  for r in (4.3,3.4,2.75,2.4):
   w=np.maximum(0,1-((X-u)**2+(v*(T-b)-Y)**2)/r**2)
   if w.sum()<4:break
   u=np.average(X,weights=w)
   v,a=np.polyfit(T,Y,1,w=w)
   if not .9<v<2.13:break
   b=-a/v
  ok=(X-u)**2+(v*(T-b)-Y)**2<2.5**2
  tt=np.unique(T[ok])
  if not .9<v<2.13 or len(tt)<14 or np.ptp(tt)<28:continue
  if len(tt)*v<46 or np.ptp(tt)*v<147:continue
  if any(abs(u-i)<4 and max(abs((b-j)*v),abs((b-j)*v+(v-w)*85))<12 for j,i,w in rows):continue
  rows.append((b,u,v))
 return np.array(sorted(rows))
def eclipse(n,field):
 if n<=60:
  a=rain(n,field,305,849)
  a=a[(a[:,0]>318)&(a[:,0]<680)]
  return np.rint(a*[50,100,1000]).astype(int).ravel().tolist()
 out=[]
 for t in range(334+(n==62),750,60):
  num=0
  for dt in range(39,144):
   p=stars(n,field[t+dt])
   z=p[:,0]-96.2+1j*(p[:,1]-96.3)
   num+=np.exp(32j*np.angle(z[abs(abs(z)-dt)<3])).sum()
  out.append(round(np.angle(num,deg=True)%360*100/32))
 return out

origins=[
 [(96,64),(85,74),(97,65),(83,69),(96,76),(82,80)],
 [(96,64),(84,72),(96,65),(104,67),(98,68),(88,58)],
 [(96,64),(82,57),(93,48),(104,57),(91,49),(106,51)],
 [(96,64),(82,69),(68,69),(53,69),(61,80),(69,68)]
]
def fans(n,field):
 rows=[]
 for i in range(3):
  x,y=origins[n-63][i]
  base=197+125*i+(n==64)*.5
  obs=[]
  for im in field[int(base):int(base)+177]:
   b,g,r=np.moveaxis(im.astype("f"),2,0)
   val=np.minimum(g,b)
   avg=cv.blur(val,(3,3))
   z=(avg-cv.blur(val,(7,7)))+.23*cv.blur(b-r,(3,3))
   obs.append(cv.GaussianBlur(np.maximum(0,z-38)*(avg>109),(3,3),.7))
  h=np.stack(obs)
  for k in range(8):
   if n==63 and k%2:continue
   angle=np.arange(53,131,.25)
   f=np.arange(20,95,2)
   a=np.exp(1j*np.deg2rad(angle[None,:]+(np.arange(20)[:,None]-9.5)*(7 if k%2 else -7)))
   r=(f[:,None,None]-np.arange(20)[:,None]*.5)*1.5
   p=x+1j*y+r*a
   hit=h[f[:,None,None]+k*10,p.imag.astype(int).clip(0,223),p.real.astype(int).clip(0,191)]
   w=(hit*((p.real>2)&(p.real<190)&(p.imag>18))).sum(0)
   score=w.mean(0)
   j=score.argmax()
   rows.append([i,k,round(angle[j]*100),round(score[j]),int((w[:,j]>95).sum())])
 return rows

def stripe(n,field):
 out=[q for x,y in origins[n-63][:3] for q in (x,y)]
 if n<=64:
  for i,k,a,score,count in fans(n,field):
   out.append(a if score>240 and count>=7 else 0)
 else:
  a=rain(n,field,150,740)
  a=a[(a[:,0]>154)&(a[:,0]<535)]
  out+=np.rint(a*[50,100,1000]).astype(int).ravel().tolist()
 return out


def iring(n,field,start,x,y,k):
 phases=[];dv=[]
 for f in range(start+48,start+105):
  im=field[f]
  a=np.arange(k*6)*np.pi/3/k
  r=(f-start)*1.5+np.arange(-5,6)[:,None]
  z=x+1j*y+r*np.exp(1j*a)
  b,g,red=im.astype("f").transpose(2,0,1)
  mat=cv.remap(.8*np.minimum(b,g)+.2*red,(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR)
  mask=(z.real>3)&(z.real<189)&(z.imag>18)&(z.imag<218)
  diff=(mat-mat.mean(1)[:,None])*mask
  q=(diff*np.exp(1j*k*a)).sum()/mask.sum()
  phases.append(q)
  dv.append((np.sum(mat*mask,1)/np.maximum(1,mask.sum(1))))
 return round(np.angle(sum(phases),deg=True)%360/k,2),round(abs(np.mean(phases)),2),np.mean(dv,0).astype(int).tolist()

def slow(n,field,j):
 start=161+60*j+([0,0,15,10][n-67] if j>=3 else 0)
 x,y=centers(n,j)
 k=64 if n==67 else 144
 a=iring(n,field,start,x,y,k)[0]
 theta=a+np.arange(k)*360/k
 theta=theta[(theta>63)&(theta<117)]
 h=[]
 for t in range(start+88,start+146):
  b,g,r=field[t].astype('f').transpose(2,0,1)
  q=.6*np.minimum(g,b)+.4*r
  h.append(cv.GaussianBlur(q,(5,5),1))
 h=np.array(h)
 dt=np.arange(88,146)[:,None,None]
 turn=np.arange(70,96)[:,None]
 z=x+1j*y+np.exp(1j*np.deg2rad(theta))*(1.5*turn-.7+.4*(dt-turn))
 m=(z.imag<223)&(dt>turn+5)
 s=np.maximum(0,h[dt-88,z.imag.astype(int).clip(0,223),z.real.astype(int).clip(0,191)]-125)
 score=(s*m).sum(0)/np.maximum(20,m.sum(0))
 return theta,score.max(0),70+score.argmax(0)


def centers(n,j):
 if j<3:return (96.45 if n%2==0 else 96.05),72.3
 return [(89.6,75),(90.3,67.5),(102.3,75.3),(91,77)][n-67]


def inferno(n,field):
 out=[]
 for j in range(6):
  x,y=centers(n,j)
  t=161+j*60+(j//3)*[0,0,15,10][n-67]
  phase=iring(n,field,t,x,y,64 if n==67 else 144)[0]
  second=iring(n,field,t+15,x,y,32)[0] if n>=69 else 0
  out.extend([round(x*100),round(y*100),round(phase*100),round(second*100)])
  if n==67:
   out.extend([0]*144)
   continue
  a,v,h=slow(n,field,j)
  # Isolate the arc that is trailing the rest of the wave.
  target=[[97,82,100,83,99,82],[96,83,97,82,99,80],[95,83,101,85,100,86]][n-68][j]
  start=np.zeros(144,int)
  for angle,score,age in zip(a,v,h):
   if score>48 and age<=91 and abs(angle-target)<9:
    start[round((angle-phase)/2.5)]=age
  out.extend(start.tolist())
 return out

def abyss(n,field):
 rows=[]
 length=[148,294,320,348][n-71]
 for i in range(6):
  for side in range(2):
   flip=(i+side)%2
   a=170+i//2*165+i%2*80+side*4.5
   f=np.arange(int(a),int(a)+120)
   h=field[f]
   if flip:h=h[:,:,::-1]
   if side:h=h[:,::-1]
   # Co-move vertically with the beam, integrate only the part between
   # the leading and trailing ends of each row.
   v=np.minimum(h[:,:,:,1],h[:,:,:,2]).astype('f')
   z=(f[:,None,None]-a-5*np.arange(8)[:,None])*6-np.arange(192)
   vis=(z>9)&(z<length-9)
   Y=np.arange(212,227,.25)
   score=[]
   for b in Y:
    y=b+(f[:,None]-a)*.5-34.5*np.arange(8)-.5
    ok=(y>1)&(y<222)
    y0=y.astype(int).clip(0,222)
    p=v[np.arange(len(f))[:,None],y0]
    q=v[np.arange(len(f))[:,None],y0+1]
    m=p+(q-p)*(y-y0)[:,:,None]
    score.append(np.sum(m*vis*ok[:,:,None]))
   rows.append(round(Y[np.argmax(score)]*100))
 return rows

def moons(n,t):
 u=np.asarray(t)+[0,.5,1,-.5][n-75]
 home=96+.4*(n%2==0)+96j
 d=np.minimum(70,.00485*np.maximum(0,u-99.5)**2)
 p=home+d*np.exp(-1j*np.deg2rad(1.6*(u-155.5)))
 return p[...,None]+70*np.exp(1j*np.deg2rad(4*(u[...,None]-122.35)+np.arange(3)*120))

def violet(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 m=cv.GaussianBlur(im.min(2).astype('f'),(5,5),.85)
 y,x=np.where((m==cv.dilate(m,np.ones((6,6),'f')))&(m>157)&(cv.blur(b-g,(7,7))>16)&(cv.blur(b,(7,7))>149))
 return x+.5+1j*(y+.5)

def pulse(n,field,t0):
 K=[18,23,23,26][n-75];speed=.8 if n<77 else 1.2
 obs=[];t0=int(t0)
 for f in range(t0+6,t0+27):
  p=violet(field[f]);obs.extend(zip(p,[f]*len(p)))
 if not obs:return [float(t0),0,speed,36,0,0,0]
 p,dt=np.array(obs).T
 dt=dt.real
 candidates=t0+np.arange(-3,4.01,.2)
 z=p[:,None,None]-moons(n,candidates)
 radius=abs(z)
 residual=radius-((36 if n<=76 else 35.6)+speed*(dt[:,None,None]-candidates[:,None]))
 coherence=np.exp(1j*K*np.angle(z))
 weight=np.exp(-(residual/2.8)**2)
 harmonic=(weight*coherence).sum(0)
 score=abs(harmonic).sum(1)+weight.sum((0,2))*.1
 j=score.argmax()
 best=candidates[j]
 a=np.angle(harmonic[j])/K
 v,b=speed,36
 return [best,score[j]/len(p),v,b,*np.rad2deg(a)]

def pulses(n,field):
 t=[170,169.5,169.3,170.8][n-75]
 start=t
 rows=[]
 while t<min(936,len(field)-27):
  a=pulse(n,field,t)
  rows.append(a)
  t=a[0]+max([30,15,12.5,15][n-75],[60,60,60,30][n-75]-(a[0]-start)*[.045,.068,.074,.027][n-75])
 return np.array(rows)
def apollo(n,field):
 out=[]
 for t,score,_,_,a,b,c in pulses(n,field):
  start=t+[0,.5,1,-.5][n-75]-110
  out.extend([round(start*50),*[round(s%360*100) for s in [a,b,c]]])
 return out
