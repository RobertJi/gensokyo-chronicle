"""Junko. Fit the orientation of each moving annulus separately."""
import numpy as np
import cv2 as cv

def radial(t):
 return np.interp(t,[-44,-34,-23,-18,-12,-9,-6,-3,0,3,6,9,12,15,18,21,24,27,96],[8,13,16,18.5,22,27,34,42.5,53.5,65,77,89,99,107,113,117,120,122,172])

def palm(n,field):
 rows=[]
 for cycle in range(2):
  for i in range(6):
   k=([48,96,108,112][n-79] if i<3 else 15 if n==79 else 33)
   start=290*cycle+(238+50*i if i<3 else 448+5*(i-3))
   start-=.5 if n in (80,82)else 0
   value=0
   a=np.arange(1440)*np.pi/720
   for dt in range(6,29):
    f=int(start)+dt
    im=field[f]
    z=96+.45*(n%2==0)+64.25j+np.exp(1j*a)*radial(f-start)
    m=(z.real>1)&(z.real<191)&(z.imag>16)&(z.imag<216)
    w=cv.remap(im.min(2).astype('f'),(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR).ravel()
    value+=np.sum(m*np.maximum(0,w-162)*np.exp(1j*a*k))
   rows.append(round(np.angle(value,deg=True)%360*100/k))
 return rows

# Starting frame, launching point, contact frame, wall coordinate and side.
contacts={
 83:[(175.5,96,64,221,8,0),(275.5,82,68,322,184,0)]+[(400,67,68,418,x,1) for x in (38,97)],
 84:[(175.8,96,64,206,6,0),(240.8,107.5,60,269,74,0),(305.8,122,60,335,190,0)]+[(400.8,109.5,60,411,x,1) for x in (74,110,145)],
 85:[(175.5,96,64,206,8,0),(230.5,81,61,259,46,0),(285.5,68,66,319,190,0),(340.5,80,60,371,156,0)]+[(425.5,66.7,60,436,x,1) for x in (31,67,103)]+[(425.5,66.7,60,437,78,2),(425.5,66.7,60,447,96,3)],
 86:[(175.5,96,64,205,12,0),(225.5,110,67,253,55,0),(275.5,122,60,305,184,0),(325.5,136,61,353,151,0)]+[(405.5,125.5,68,417,x,1) for x in (85,125,166)]+[(405.5,125.5,68,419,116,3),(405.5,125.5,68,431,158,2)]
}

def bud(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 p=np.minimum(b,g)*.6+.4*r
 d=cv.GaussianBlur(p,(3,3),.8)
 q=d-cv.blur(p,(9,9))
 y,x=np.where((d>173)&(q>37)&(d==cv.dilate(d,np.ones((5,5),'f')))&(cv.blur(r-b,(5,5))>16))
 return np.c_[x+.5,y+.5,q[y,x]]

def lily(n,field):
 import sys
 from pathlib import Path
 sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
 from braids import trace,join
 obs=[np.pad(bud(im)[:,:2],((0,0),(0,7))) for im in field[200:555]]
 tracks=join(trace(0,obs,lambda n,t,p:0))
 events=contacts[n]
 hits=[[] for ev in events]
 for row in sorted(tracks,key=len,reverse=True):
  if len(row)<10:break
  f,x,y,_=np.array(row).T
  options=[]
  for i,(_,_,_,impact,z,side) in enumerate(events):
   h=f+200-impact-15
   if h[0]<-19 or h[0]>85 or h[-1]>124 or h[-1]<14:continue
   a,b=[(x-z,224-y),(x-z,y),(y-z,x),(y-z,192-x)][side]
   b=b-.03*(h*h-np.maximum(0,h-60)**2)
   u,dx=np.polyfit(h,a,1)
   v,dy=np.polyfit(h,b,1)
   loss=np.hypot(a-u*h-dx,b-v*h-dy).mean()
   if abs(dx)>18 or not -8<dy<37 or abs(u)>2.18 or not -2.1<v<.7 or loss>1.55:continue
   options.append((loss+abs(dx)*.04+abs(dy-15)*.02,i,dx,dy,u,v))
  if not options:continue
  _,i,dx,dy,u,v=min(options)
  if all(np.hypot(dx-a+(u-c)*52,dy-b+(v-d)*52)>3 for a,b,c,d in hits[i]):hits[i].append((dx,dy,u,v))
 result=[len(events)]
 for (birth,x,y,t,z,side),tracks in zip(events,hits):
  result.extend([round(10*(birth-175)),round(x*10),round(y*10),t-175,z,side,len(tracks)])
  for dx,dy,u,v in tracks:
   result.extend([round(500+10*dx),round(500+10*dy),round(3000+1000*u),round(3000+1000*v)])
 return result

def balls(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 p=im.min(2).astype('f')
 q=cv.GaussianBlur(p,(7,7),1.3)
 y,x=np.where((q>178)&(q==cv.dilate(q,np.ones((6,6),'f')))&(q-cv.blur(p,(13,13))>33))
 m=(y>11)&(np.hypot(x-96,y-64)>10)
 y,x=y[m],x[m]
 c=np.array([cv.blur(k,(11,11))[y,x] for k in (b,g,r)]).T
 colors=np.argmin(((c[:,None,:]-np.array([[170,106,139],[106,135,183],[115,97,181],[164,91,158]]))**2).sum(2),1)
 return np.c_[x+.5,y+.5,colors,c,q[y,x]]

def spirits(n,field):
 from curves import pack,paths
 start,step=(193,325) if n<89 else (196,345)
 images=field[start:start+2*step]
 obs=[balls(im) for im in images]
 out=[]
 for row in paths(obs):
  if len(row)<21:continue
  t,x,y,_=np.array(row).T
  if np.hypot(np.ptp(x),np.ptp(y))<6:continue
  c=[]
  for f,u,v,_ in row[::3]:
   p=obs[f]
   c.append(p[(p[:,0]==u)&(p[:,1]==v)][0,2])
  k=int(np.bincount(np.int32(c)).argmax())
  if n==87:k=0 if k in (0,3) else 1
  if t[0]%step>step-70 and np.hypot(x[0]-96,y[0]-64)<45:continue
  out.extend(pack(row,[110,113,115,117][k],lead=9 if y[0]<16 else 4,tail=13 if y[-1]<17 else 8))
 return out

def frost(n,field):
 # Measure every packet in the annulus where each bead is distinguishable.
 step=45.5 if n<93 else 58.5
 rows=[]
 x,y=np.meshgrid(np.arange(192)+.5-96-.45*(n%2==0),np.arange(224)+.5-64.2)
 z=x+1j*y
 r=abs(z)
 for i in range(16 if n<=92 else 12):
  k=min([60,84,84,88][n-91],[30,42,66,88][n-91]+6*i)
  start=181+i*step
  h=0j
  for f in range(int(start)+76,min(len(field),int(start)+104),2):
   delta=(1.5*(f-start)-r)/9.75
   ring=np.rint(delta)
   ok=(abs(delta-ring)<.28)&(ring>=0)&(ring<(5 if n<93 else 7))&(r>83)&(y<151)
   h+=np.sum(np.maximum(0,field[f][ok].min(1).astype('f')-165)*np.exp(1j*(k*np.angle(z[ok])+np.pi*ring[ok])))
  rows.append(round(np.angle(h,deg=True)%360*100))
 return rows

def lin(n,field,cycle):
 k=[16,32,32,36][n-95]
 f=165*cycle+322
 p=field[f-4:f+7]
 b,g,r=np.moveaxis(p.astype('f').mean(0),2,0)
 h=np.maximum(0,.48*np.minimum(b,r)+.52*g-155)
 z=np.arange(192)+.5-96-.45*(n%2==0)+1j*(np.arange(224)[:,None]+.5-96.25)
 ok=(abs(z)>49)&(h>2)&(np.indices(h.shape)[0]>14)
 y=h[ok]
 radius=abs(z[ok])
 a=np.angle(z[ok])
 s=np.arange(24,49,.2)
 d=np.sum(np.exp(1j*k*(a[:,None]-(-1)**cycle*np.arcsin(s/radius[:,None])))*y[:,None],0)
 i=abs(d).argmax()
 return np.array([s[i],np.angle(d[i],deg=True)/k,abs(d[i])/sum(y)])

def psyche(n,field):
 k=[16,32,32,36][n-95]
 out=[]
 for j in range(5):
  # The wave reverses chirality every 165 frames. Measure the angular
  # origin in the lower-curvature stretch of the first lobe.
  h=0j
  for f in range(219+165*j,240+165*j,3):
   b,g,r=np.moveaxis(field[f].astype('f'),2,0)
   y=.48*np.minimum(b,r)+.52*g
   z=np.arange(192)+.5-96-.45*(n%2==0)+1j*(np.arange(224)[:,None]+.5-96.25)
   m=(abs(z)>47)&(abs(z)<57)
   h+=np.sum(np.maximum(y[m]-169,0)*np.exp(1j*k*np.angle(z[m])))
  wobble=np.angle(h,deg=True)/k-6.42*(-1)**j
  straight=lin(n,field,j)[1] if j<4 else lin(n,field,0)[1]
  out.extend([round(100*(a%360)) for a in (wobble,straight)])
 return out
def crown(im,k):
 p=bud(im);p=p[p[:,2]>47,:2]
 if len(p)<6:return np.zeros(5)
 z=p[:,0]+1j*p[:,1]
 rot=np.exp(2j*np.pi*np.arange(1,k//2+1)/k)
 i,j=np.triu_indices(len(z),1)
 if len(i)>2300:
  i,j=i[::3],j[::3]
 c=z[i,None]-(z[j]-z[i])[:,None]/(rot-1)
 c=np.r_[c.ravel(),(z[i,None]+z[j,None]-c).ravel()]
 c=c[(c.real>1)&(c.real<191)&(c.imag>11)&(c.imag<221)]
 a=np.zeros((224,192),'f')
 np.add.at(a,(c.imag.astype(int),c.real.astype(int)),1)
 y,x=np.unravel_index(cv.GaussianBlur(a,(7,7),1.26).argmax(),a.shape)
 center=x+.5+1j*(y+.5)
 m=abs(z-center)
 t=np.arange(13,66,1)
 r=t[np.argmax((abs(m[:,None]-t)<1.8).sum(0))]
 for i in range(3):
  w=z[abs(abs(z-center)-r)<2.3]
  if len(w)<4:break
  phi=np.angle(np.mean(np.exp(1j*k*np.angle(w-center))))/k
  v=np.exp(1j*(np.rint((np.angle(w-center)-phi)*k/(2*np.pi))*2*np.pi/k+phi))
  center,q=np.linalg.lstsq(np.c_[np.ones(len(v)),v],w,rcond=None)[0]
  r=abs(q)
 return np.array([center.real,center.imag,r,len(w),np.rad2deg(phi) if len(w)>=4 else 0])
maxima=np.array([135,195,252.5,307.5,360.5,411,460,507.5,553,596.5,638.5,678.5,717,754,789.5,824,857,889,919,948])
def rings(n,field):
 k=[10,22,26,22][n-99]
 out=[]
 for peak in maxima[:20]+[1.5,.7,0,0][n-99]:
  data=[]
  for f in range(round(peak)-27,round(peak)-8):
   x,y,r,count,phi=crown(field[f],k)
   if 27<r<48 and count>=.57*k and abs(f+np.sqrt((49.45-r)/.026)-peak)<2.8:
    data.append((x,y,phi,f+np.sqrt((49.45-r)/.026)))
  assert len(data)>=2,(n,peak,len(data))
  x,y,a,t=np.median(data,axis=0)
  phase=np.angle(np.exp(1j*np.deg2rad(np.array(data)[:,2])*k).mean())/k
  out.append([t,x,y,np.rad2deg(phase)])
 return np.array(out)

def azure(field,event):
 t,x,y,phi=event
 a=np.exp(2j*np.pi*np.arange(660)/660)
 h=0j
 for f in range(int(t)-14,min(len(field),int(t)+16),2):
  z=x+1j*y+(72-.026*(f-t-15)**2)*a
  b,g,r=np.moveaxis(field[f].astype('f'),2,0)
  weight=cv.GaussianBlur(.65*b+.35*g+.4*(b-r),(3,3),.75)
  w=cv.remap(np.maximum(0,weight-165),(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR).ravel()
  h+=np.sum(w*a**11)
 return [t+15,x,y,np.angle(h,deg=True)/11]

def focus(n,field,event,k,blue=False,delay=0,acc=.04,vmax=2.4):
 t,x,y,phi=event
 r=72.25 if blue else 49.45
 p=x+1j*y+r*np.exp(1j*np.deg2rad(phi+np.arange(k)*360/k))
 a=np.exp(1j*np.deg2rad(np.arange(360)))
 q=np.zeros((k,len(a)))
 for f in range(int(t)+23,min(int(t)+90,len(field)),2):
  h=f-t-delay
  s=.5*acc*(h*h-max(0,h-vmax/acc)**2)
  z=p[:,None]+s*a[None,:]
  b,g,red=np.moveaxis(field[f].astype('f'),2,0)
  weight=np.minimum(b,g)+.33*(red-b) if not blue else .65*b+.35*g+.55*(b-red)
  glow=cv.GaussianBlur(weight,(5,5),1.1)
  strength=cv.remap(np.maximum(0,glow-126),(z.real-.5).astype('f'),(z.imag-.5).astype('f'),cv.INTER_LINEAR)
  q+=strength
 z=a[np.argmax(q,1)]
 w=q.max(1)
 m=np.c_[z.imag,-z.real]
 b=(p.conj()*z).imag
 weights=w**1.5
 for d in (35,20,10,5,3):
  target=np.linalg.lstsq(m*weights[:,None],b*weights,rcond=None)[0]
  weights=w**1.5*np.exp(-.5*((m@target-b)/d)**2)
 return target,round(np.median(w)),np.round(np.mean(weights**(2/3)),1)

def purity(n,field):
 k=[10,22,26,22][n-99]
 out=[]
 events=rings(n,field)
 for i,e in enumerate(events):
  t,x,y,phi=e
  next=events[min(i+1,len(events)-1),1:3]
  red=focus(n,field,e,k)[0] if i<18 else next
  a=azure(field,e) if n==102 else e
  vb=focus(n,field,a,11,True,acc=.08,vmax=4.8)[0] if n==102 and i<18 else next
  out.extend([round((t-98)*50),round(x*100),round(y*100),round(phi%360*100),
    *np.round(red*100).astype(int).tolist(),round(a[3]%360*100),*np.round(vb*100).astype(int).tolist()])
 return out

def pearl(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 p=.62*np.minimum(b,g)+.38*r
 m=cv.GaussianBlur(p,(5,5),.81)
 q=m-cv.blur(p,(9,9))
 y,x=np.where((m>162)&(q>35)&(m==cv.dilate(m,np.ones((5,5),'f'))))
 ok=(y>11)&(np.hypot(x-96,y-64)>17)
 y,x=y[ok],x[ok]
 return np.c_[x+.5,y+.5,q[y,x],*[cv.blur(k,(7,7))[y,x] for k in (b,g,r)]]

def reconstruct(b,v,t,tc,sp,origin,count):
 sel=(t>tc-1)&(t<tc+128)&(abs(abs(v)-sp)<.045)
 z=b[sel]+v[sel]*tc
 w=v[sel]
 ok=abs(z-origin)<24
 z,w=z[ok],w[ok]
 if len(z)<2:return
 score=np.exp(-.09*abs(z[:,None]-z)**2).sum(1)
 x=z[score.argmax()]
 dt=0
 for r in (4,2,1.6,1.6):
  m=abs(z+w*dt-x)<r
  if sum(m)<2:return
  u=w[m]-np.mean(w[m])
  dt=np.clip(-(z[m]*u.conj()).real.sum()/(.001+(abs(u)**2).sum()),-1.3,1.3)
  x=np.mean(z[m]+w[m]*dt)
 phase=np.mean((w[m]/abs(w[m]))**count)
 return (x.real,x.imag,tc+dt,np.angle(phase,deg=True)/count,abs(phase),int(sum(m)))
def base(n):
 i=n-103
 return [
  (94,10 if i==3 else 15,2,[15,22,24,28][i],[96+64j]),
  ([489,493,505,504][i],15 if i==3 else 20,[1,1,1.4,1.9][i],7 if i==0 else 10,[48+72j,144+72j]),
  ([858,872,871,872][i],[60,55,50,30][i],[1.5,2,2.4,2.5][i],40 if i==0 else 52,[16+80j,176+80j])]

def hell(n,field):
 from pathlib import Path
 import sys
 sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th08'))
 sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'th11'))
 from flight import fit
 from scipy.optimize import least_squares
 obs=[pearl(im) for im in field[:1500]]
 rows=[]
 for start in range(0,1500,250):
  f=max(0,start-48)
  for z,v,t in fit(obs[f:start+298]):
   if start<=t+f<start+250:rows.append([z-v*f,v,t+f])
 b,v,t=np.array(rows).T
 out=[]
 # Offset the phase entrances, never the clocks of the individual rings.
 for j,(start,step,speed,count,centers) in enumerate(base(n)):
  for i in range([85,44,16][j]):
   frame=start+step*i
   if frame-start+[2,200,410][j]>828:break
   for side,center in enumerate(centers):
    tc=frame
    if tc>1400:tc=start+step*(i%6)
    q=reconstruct(b,v,t.real,tc,speed,center,count)
    if q is None or q[4]<.65:
     q=reconstruct(b,v,t.real,start+step*(i%5),speed,center,count)
     assert q and q[4]>.6
    x,y,f,a,h,w=q
    # A source is one small circle (radius 16) around a fixed anchor.
    # Refit the measured launches using all points on the spokes.
    origin=center+.45*(n%2==0)+.2j
    z=x+y*1j
    if abs(abs(z-origin)-16)<2.2:z=origin+16*(z-origin)/abs(z-origin)
    vals=[]
    for stamp in range(tc+12,tc+92,4):
     p=obs[stamp]
     pts=p[:,0]+1j*p[:,1]
     r=pts-z
     ok=(abs(abs(r)-speed*(stamp-f))<3.2)&(abs(np.angle(np.exp(1j*count*(np.angle(r)-np.deg2rad(a)))))<min(1.45,3*count/(speed*(stamp-f))))
     if ok.any():vals.extend(zip(pts[ok],[stamp]*sum(ok)))
    if vals:
     point,stamp=np.array(vals).T
     di=np.exp(2j*np.pi*np.rint((np.angle(point-z)-np.deg2rad(a))*count/(2*np.pi))/count)
     def error(params):
      dx,dy,angle,delay=params
      offset=point-(z+dx+1j*dy)-speed*(stamp-f-delay)*di*np.exp(1j*np.deg2rad(a+angle))
      return np.r_[offset.real,offset.imag,np.array(params)*[1,1,1,2]]
     dx,dy,dg,dt=least_squares(error,np.zeros(4),loss='soft_l1',f_scale=.58).x
     z+=dx+1j*dy;f+=dt;a+=dg
    time=frame-start+[2,200,410][j]+np.clip(f-tc,-1,1)
    if time<=828:out.extend([j,round(time*60),round(1000+z.real*100),round(z.imag*100),round(a%360*100)])
 return out
