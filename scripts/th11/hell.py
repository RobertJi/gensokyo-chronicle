"""Infer the launch geometry using angular harmonics on the still
part of the cat's rings. Later bursts alternate the direction of travel.
"""
import numpy as np
import cv2 as cv
from measure import peaks
def riceheat(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 v=np.minimum(g,np.minimum(b,r))
 return cv.GaussianBlur(np.clip((v-95)/118,0,1),(3,3),.72)
def stops(n,m):
 delta=[30,30,20,15][n-119];k=16 if n==119 else 24
 rows=[]
 for j in range(2):
  for i in range(7 if n<121 else 11):
   t=129+delta*(i+1)+j*[371,371,361,296][n-119]
   x=[24,96,168,96][i%4]
   if j:x=192-x
   y=64+16*i if n<121 else [96,80,64,48,80,96,112,128,128,144,160][i]
   q=np.array([riceheat(im) for im in m[t+18:t+92:4]]).mean(0)
   q-=cv.GaussianBlur(q,(13,13),3.1)
   q[:18]=0
   angle=np.arange(240)*np.pi/120
   rays=np.arange(32,56.5 if n!=119 else 40.5,8)[:,None]*np.exp(1j*angle)
   def scan(x,y,xs,ys):
    z=((x+xs)+1j*(y+ys[:,None])).ravel()
    pts=z[:,None,None]+rays
    p=cv.remap(q,(pts.real-.5).astype('f').reshape(-1,len(angle)),(pts.imag-.5).astype('f').reshape(-1,len(angle)),cv.INTER_LINEAR).reshape(pts.shape)
    a=(p*np.exp(1j*k*angle)).sum(2)
    s=abs(a).sum(1)
    h=s.argmax()
    return z[h],np.angle(a[h])/k,s[h]
   c,a,s=scan(x,y,np.arange(-14,15,2),np.arange(-21,22,2))
   c,a,s=scan(c.real,c.imag,np.arange(-2,2.1,.5),np.arange(-2,2.1,.5))
   rows.append((t,c,a,s))
 return rows

def cloud(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 hp=g-cv.blur(g,(5,5))
 s=np.clip((g-54)/104,0,1)*np.clip((b-r)/19,0,1)*np.clip((r-g+17)/27,0,1)*np.clip((hp-10)/37,0,1)
 s[cv.dilate((g>209).astype('uint8'),np.ones((5,5),'uint8'))>0]=0
 s[:20]=0;s[208:]=0;s[:,:6]=0;s[:,186:]=0
 z=cv.GaussianBlur(cv.blur(s,(11,11)),(31,31),6)
 return z
def drift(m):
 from scipy.ndimage import gaussian_filter1d
 z=np.array([cloud(im)for im in m[194:912:3]])
 z=gaussian_filter1d(z,2,axis=0)
 x,y=96,80;out=[]
 yy,xx=np.mgrid[:224,:192]
 for v in z:
  h=v*np.exp(-((yy-y)**2+(xx-x)**2)/1500)
  q=h**4
  x=(xx*q).sum()/q.sum()
  y=(yy*q).sum()/q.sum()
  out.append([x,y])
 return gaussian_filter1d(out,3,axis=0)[::4]
def whites(n,m):
 from flight import fit
 obs=[]
 for im in m[158:]:
  p=peaks(n,im)
  x,y,b,g,r,v,w,_,d=p.T
  obs.append(p[(v>194)&(w>175)&(d>73)&(b<197)&(y>17)])
 z=fit(obs)
 return np.array([(t,(p+v*t).real,(p+v*t).imag,v.real,v.imag) for p,v,t in z])
def motes(n,m,knots):
 ts=np.arange(205,730)
 cloud=np.interp(ts,36+12*np.arange(len(knots)),knots[:,0]+1j*knots[:,1])
 out=[]
 for t,x,y,u,v in whites(n,m):
  if t<237 or abs(np.hypot(u,v)-1)>.052:continue
  trail=x+1j*y+(ts-t)*(u+1j*v)
  d=abs(trail-cloud)+np.maximum(0,ts-t+8)*10
  j=d.argmin()
  if d[j]>45 or ts[j]>680:continue
  a=trail[j]
  out.extend([int(ts[j]),round((a.real+80)*64),round((a.imag+80)*64),round((u+2)*4096),round((v+2)*4096)])
 return out

def fairies(n,m):
 ways=max(1,n-123)
 dt=3.01 if n==123 else 1.505
 speed=2.4 if n==126 else 1.4
 step=7.5
 angle=[-37,-177,-65,26][n-123]
 z=[]
 for j in range(round(650/dt)):
  for h in range(ways):z.append((223.8+j*dt,angle+j*step+h*360/ways))
 t0,a0=np.array(z).T
 ts=np.arange(15,103 if n<126 else 74,3)
 b,g,r=np.moveaxis(m[220:].astype('f'),3,0)
 s=np.clip((b-155)/75,0,1)*np.clip((b-r+23)/35,0,1)*np.clip((g-104)/103,0,1)
 heat=np.array([cv.GaussianBlur(q,(5,5),1)-cv.GaussianBlur(q,(11,11),2.8)for q in s])
 out=[]
 for i in range(0,len(z),24):
  t=t0[i:i+24,None]
  a=a0[i:i+24,None]
  def find(t,a,sp,dv,da,dd):
   ds,q,dt=np.meshgrid(dv,da,dd)
   v=sp+ds.ravel()
   ang=a+q.ravel()
   launch=t+dt.ravel()
   pos=106+67.8j+v[:,:,None]*np.exp(1j*np.radians(ang[:,:,None]))*(np.round(t)[:,:,None]+ts-launch[:,:,None])
   x=pos.real.astype(int);y=pos.imag.astype(int)
   idx=(np.round(t).astype(int)[:,:,None]-220+ts)
   valid=(x>=2)&(x<190)&(y>16)&(y<221)&(idx<len(heat))
   w=heat[idx.clip(0,len(heat)-1),y.clip(0,223),x.clip(0,191)]*valid
   score=w.sum(2)/(valid.sum(2)+6)-.00048*(ang-a)**2-.025*dt.ravel()**2
   j=score.argmax(1)
   return [q0[np.arange(len(j)),j,None]for q0 in (launch,ang,v)]
  temp=find(t,a,np.full_like(t,speed),np.arange(-.27,.3,.03),np.arange(-6,7,1.5),[-.7,0,.7])
  # Refine the selected angle and speed together at subpixel scale.
  tt,aa,vv=find(*temp,[-.012,0,.012],[-.65,0,.65],[-.27,0,.27])
  for time,ang,sp in zip(tt[:,0],aa[:,0],vv[:,0]):
   out.extend([round((time-158)*16),round((ang%360)*100),round(sp*4096)])
 knots=drift(m)
 return [*np.rint(knots.flatten()*16).astype(int).tolist(),120+1+len(out),*out,*motes(n,m,knots)]

def sHeat(n,im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=np.clip((g-90)/111,0,1)*np.clip(((b-r)if n<=128 else (r-b))/26,0,1)
 w[:16]=0
 return w
def spFrames(n,m,x,y):
 a=np.arange(0,360,.5)*np.pi/180
 z=x+1j*y+np.arange(1,154)[:,None]*np.exp(1j*a)
 h=[]
 for im in m:
  p=cv.remap(sHeat(n,im),(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR)
  h.append(p.reshape(len(p),8,90).mean(1))
 return np.array(h)
centers=[[(100,149),(139,118),(62,148),(147,142)],[(90,149),(162,152),(104,126),(111,174)],[(96,133),(145,105),(123,155),(153,111),(95,153)],[(97,150),(97,138),(104,140),(99,133),(104,129),(105,132),(103,125)]]
def curve(j):
 return 96-20*np.maximum(0,1-j/33)**2.36,1.5*j+20.5*(1-np.maximum(0,1-j/24)**3)
def align(n,m):
 k=n-127
 out=[]
 period=[201,201,150,110][k]
 for i,(x,y) in enumerate(centers[k]):
  t=145+i*period
  h=spFrames(n,m[t+47:t+89:3],x,y).mean(0)
  h=np.tile(cv.GaussianBlur(h,(5,3),1.1),(1,3))
  a=np.arange(0,45,.25)[:,None]
  j=np.arange(40)
  r,phase=curve(j)
  score=[]
  for sign in [1,-1]:
   b=cv.remap(h,(90+((a+sign*phase)*2)%90).astype('f'),np.tile(r-1,(len(a),1)).astype('f'),cv.INTER_LINEAR)
   score.append(b.mean(1))
  side,u=np.unravel_index(np.argmax(score),(2,len(a)))
  out.append((t,x,y,float(a[u,0]),1-side*2,round(float(score[side][u]),2)))
 return out
def spiral(n,m):
 # Refine release times after the formation phase. A full turn of
 # the eight identical trails is redundant beyond 45 degrees.
 out=[]
 for t,x,y,angle,sign,_ in align(n,m):
  h=spFrames(n,m[t:min(t+266,len(m)):2],x,y)
  f=np.arange(len(h))*2
  j=np.arange(38)
  r,a=curve(j)
  ts=f[:,None,None]-np.arange(84,103,.5)[None,:,None]-j*.95
  speed=1 if n<=128 else 2
  g=.017 if n<=128 else .034 if n==129 else .048
  d=r-.5*g*(np.maximum(0,ts)**2-np.maximum(0,ts-speed/g)**2)
  amp=(d>18 if n==127 else abs(d)>18)&(abs(d)<144)&(f[:,None,None]>74)
  peak=-1
  for da in np.arange(-1,5.1,.5):
   u=(((a+angle+da)*2).round().astype(int))%90
   z=h[np.arange(len(h))[:,None,None],np.rint(abs(d)-1).astype(int).clip(0,152),u]
   val=((z-.12)*amp).mean((0,2))
   if val.max()>peak:
    peak=val.max()
    row=[t-124,x,y,round((angle+da+1)*100),168+int(val.argmax())]
  out.extend(row)
 return out

def calibrate(n,m):
 if n<=122:
  out=[]
  for t,c,a,s in stops(n,m):
   out.extend([t-129,round(c.real*4),round(c.imag*4),*[round((p+1)*10000) for p in a]])
  return out
 if n<=126:return fairies(n,m)
 return spiral(n,m)
