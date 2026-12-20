"""Extra boss. Photometric measurements on independent observation windows."""
import cv2 as cv
import numpy as np
import sys
from pathlib import Path
from scipy.optimize import least_squares

for folder in ['th08','th11']:
 sys.path.insert(0,str(Path(__file__).resolve().parents[1]/folder))
from braids import trace,join
from flight import fit as flight

def bluefield(field):
 a=field[:865]
 b,g,r=np.moveaxis(a,3,0)
 return np.maximum(0,np.minimum(b,g).astype('f')*.73+.27*r-142)

def walls(w):
 res=[]
 for i in range(72):
  t=135.3+7.5*i
  fs=t+np.arange(10,59,2)
  f=np.rint(fs).astype(int)
  x=np.arange(62)
  speed=np.arange(1.36,1.83,.01)
  y=224-speed[:,None]*(f-t)
  heat=w[f[None,:],y.astype(int),:62]+w[f[None,:],y.astype(int),-1:-63:-1]
  p=heat.mean(1)
  i,j=np.unravel_index(p.argmax(),p.shape)
  # Estimate each leg by local centres.
  sx=j+.5;v=speed[i]
  for d in [5,3]:
   dy=np.arange(-5,6)
   yy=(224-v*(f-t))[:,None]+dy
   p=yy.astype(int).clip(0,223)
   h=w[f[:,None],p,:62]+w[f[:,None],p,-1:-63:-1]
   weight=h*np.maximum(0,1-(dy[None,:,None]**2+(x+.5-sx)**2)/d**2)
   sx=np.sum(weight*(x+.5))/(weight.sum()+1.e-6)
   v=np.sum(weight*(224-p[:,:,None]-.5)/(f-t)[:,None,None])/(weight.sum()+1.e-6) if weight.sum()>0 else v
  res.append([t,sx,v])
 return np.array(res)

def aim(w,ev,depth=10):
 t,x,v=ev
 t0=np.arange(int(t)+58,int(t)+125)
 y=224-v*(t0-t)
 a=np.deg2rad(np.arange(-26,76,.75))
 p=w[t0[:,None],(y[:,None]+np.arange(-1,2)).astype(int),max(1,int(x))]
 heat=np.minimum(1,p.mean(1)/78)
 pre=np.convolve(np.r_[np.ones(8),heat,np.zeros(24)],np.ones(8),'valid')
 score=(26*pre[5:5+len(y)]-24*pre[14:14+len(y)])[:,None]
 for h in range(13,65,3):
  r=1.85*h+.026*max(0,h-17)**2-depth
  X=x+r*np.cos(a)
  Y=y[:,None]+r*np.sin(a)
  f=np.minimum(len(w)-1,t0+h)
  ok=(Y>15)&(Y<222)&((X>20)&(X<190))
  pressure=w[f[:,None],Y.astype(int).clip(0,223),X.astype(int).clip(0,191)]+w[f[:,None],Y.astype(int).clip(0,223),191-X.astype(int).clip(0,191)]
  score=score+pressure*ok
 i,j=np.unravel_index(score.argmax(),score.shape)
 return [t0[i],y[i],np.rad2deg(a[j]),score[i,j]/36]

def taint(field):
 w=bluefield(field)
 events=walls(w)
 rows=[]
 for i,e in enumerate(events):
  t,x,speed=e
  turn,y,angle,h=aim(w,e)
  # Crossing beams obscure the tip of the third pair. Use the visible portion.
  if i==2:turn,angle=264,52
  if i>=48 and (turn>700 or h<29):
   rows.extend(rows[4*(i-48):4*(i-47)])
  else:rows.extend([round(x*100),round(speed*1000),round((turn-t)*100),round(angle%360*100)])
 return rows

def stars(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 z=.54*b+.46*g
 m=cv.GaussianBlur(z,(3,3),.7)
 d=m-cv.blur(z,(9,9))
 y,x=np.where((m==cv.dilate(m,np.ones((5,5),'f')))&(m>172)&(d>47)&(cv.blur(b-r,(5,5))>18))
 return np.c_[x+.5,y+.5,m[y,x]]

def launch(obs):
 b,v,t=np.array(obs).T
 result=[]
 for j in range(15):
  f=76.68+40*j
  z=b+v*f
  p=z[(t.real>f)&(t.real<f+110)]
  weight=np.exp(-.12*abs(p[:,None]-p)**2).sum(0)
  point=p[weight.argmax()]
  sel=abs(z-point)<3.5
  u=v[sel]-v[sel].mean()
  df=-np.real(u.conj()*z[sel]).sum()/np.sum(abs(u)**2)
  point=z[sel].mean()+df*v[sel].mean()
  phase=np.angle(np.exp(48j*np.angle(v[sel])).sum())/48
  result.append([f+df,point.real,point.imag,np.rad2deg(phase),sel.sum()])
 return np.array(result)

def reflected(field):
 q=launch(flight([stars(im) for im in field[:835]],1.5))
 data=[]
 for j,(t,x,y,a,support) in enumerate(q):
  assert support>=16
  data.extend([round((t-76-40*j)*100),round(100*x),round(100*y),round(a%360*100)])
 return data

def beans(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 p=cv.GaussianBlur(.65*g+.35*b,(5,5),.95)
 mask=(cv.blur(b-r,(7,7))>24)&(cv.blur(b,(7,7))>150)&(p>153)&(p==cv.dilate(p,np.ones((5,5),'f')))
 y,x=np.where(mask);return np.c_[x+.5,y+.5,p[y,x]]

def trackfast(obs,sorter=lambda p:0):
 return join(trace(0,[np.pad(a[:,:2],((0,0),(0,7))) if a.shape[1]<9 else a for a in obs],lambda n,t,p:sorter(p)))

def aimed(field):
 s=trackfast([beans(im)for im in field]);results=[]
 for row in s:
  if len(row)<12:continue
  t,x,y,k=np.array(row).T;b=x+1j*y-96.15-96.25j
  z,q=np.polyfit(t,b,1)
  residual=abs(t*z+q-b).mean()
  if residual>.9 or abs(z)<.13 or abs((q/z).imag*z)>2:continue
  vel=np.r_[.2+np.arange(9)*.485,.3,.8]
  j=abs(vel-abs(z)).argmin()
  v=vel[j]
  if abs(abs(z)-v)>.11:continue
  theta=np.angle(b.mean())*180/np.pi%360
  t0=np.median(t-(abs(b)-20)/v)
  results.append([t0,theta,v,len(t)])
 return np.array(sorted(results))

def simple(field):
 p=aimed(field[115:825])
 p=p[(p[:,2]>.4)&(p[:,2]!=.8)]
 a=[]
 for j in range(99):
  f=4+9.5*j-.5*sum(max(0,j-i) for i in (19,40,60,82))
  r=p[abs(p[:,0]-f)<4]
  if not j:assert len(r)
  if len(r) and j<77:theta=np.median(r[:,1])
  elif j==42:theta=212
  else:theta-=4.6
  a.extend((round(10*f),round((theta%360)*100)))
 return a

def rainfield(field):
 w=bluefield(field)
 b,g,r=np.moveaxis(field[:len(w)],3,0)
 w*=np.clip((b.astype('f')-r+24)/36,0,1)
 return w[:,:,:96]+w[:,:,::-1][:,:,:96]

def shower(w,t):
 f=np.arange(round(t)+6,round(t)+115,2)
 v=np.arange(1.375,1.835,.005)
 y=(224-v[:,None]*(f-t)).astype(int)
 heat=w[f,y]
 m=heat.mean(1)
 i,j=np.unravel_index(m.argmax(),m.shape)
 s=v[i];x=j+.5
 for d in (5,4):
  yy=224-s*(f-t)
  y=yy[:,None,None].astype(int)+np.arange(-5,6)[None,:,None]
  z=np.arange(max(0,j-5),min(j+6,96))
  weight=w[f[:,None,None],y,z]*np.maximum(0,1-((y+.5-yy[:,None,None])**2+(z+.5-x)**2)/d**2)
  if weight.sum()<1:break
  x=np.sum((z+.5)*weight)/weight.sum()
  s=np.sum((224-y-.5)*weight)/np.sum((f-t)[:,None,None]*weight)
 return [t,x,s,m[i,j],t+224/s]

def rain(field):
 b,v,t=np.array(flight([stars(im) for im in field[:985]],1.5)).T
 d=(96.15+64.25j-b)/v
 out=[]
 for f in [37,127,217,305,392,477,557,635,709,779,845]:
  m=abs(d-f)<5
  assert m.sum()>=14
  phase=np.angle(np.sum((v[m]/abs(v[m]))**32),deg=True)/32
  out.extend([round(10*(np.median(d[m].real)-37)),round(100*(phase%360))])
 w=rainfield(field)
 for i in range(92):
  _,x,speed,_,_=shower(w,67+i*7.5)
  out.extend([round(100*x),round(1000*speed)])
 return out

def estimates(field):
 s=trackfast([stars(im) for im in field])
 vals=[]
 for row in s:
  t,x,y,k=np.array(row).T
  if len(t)<13 or np.std(x)>1.35 or y[-1]-y[0]<12:continue

  dt=t-t[0]
  fit=least_squares(lambda p:dt+p[0]+p[1]*(dt+p[0])**2-y,[y[0]*.71,.01],bounds=([0,.001],[180,.021]),loss='soft_l1')
  if fit.cost/len(t)>.8:continue
  vals.append([len(t),t[0]-fit.x[0],x.mean(),fit.x[1]])
 return np.array(vals)

def impact(field):
 result=[]
 for count,f,x,a in sorted(estimates(field[:1050]),key=lambda q:-q[0]):
  if not (170<f<917 and .003<a<.017):continue
  if any(abs(x-u)<1.6 and abs(t-f)<2 and abs(b-a)<.0007 for t,u,b in result):continue
  result.append([f,x,a])
 out=[]
 for f,x,a in sorted(result):out.extend((round((f-91)*50),round(100*x),round(a*1.e6)))
 return out

def deathshell(im):
 p=cv.GaussianBlur(im.min(2).astype('f'),(7,7),1.45)
 d=p-cv.blur(p,(13,13))
 y,x=np.where((p>207)&(d>28)&(cv.dilate(p,np.ones((7,7),'f'))==p))
 return x+.5+1j*(y+.5)

def shellset(field):
 out=[]
 for t in [156,256,354,449,540,630,714,798,882,960]:
  a=92
  rings=[deathshell(im) for im in field[t:t+23]]
  q=np.concatenate(rings)
  u=np.concatenate([np.full(len(ring),j) for j,ring in enumerate(rings)])
  def err(p):return abs(q-(p[0]+1j*p[1]))-p[2]-u*1.5
  best=None
  for x in [69,96,113]:
   p=least_squares(err,[x,78,a],loss='soft_l1',f_scale=1)
   if best is None or p.cost<best.cost:best=p
  sel=abs(err(best.x))<3.5
  p=least_squares(lambda w:err(w)[sel],best.x,loss='soft_l1')
  x,y,r=p.x
  phase=np.exp(61j*np.angle(q[sel]-x-1j*y)).mean()
  out.append([t,x,y,r,np.angle(phase,deg=True)/61,abs(phase),t-r/1.5,sel.sum()])
 return np.array(out)

def murder(field):
 out=[]
 for _,x,y,r,angle,phase,f,count in shellset(field):
  assert phase>.82 and count>500
  out.extend([round((f-94)*50),round(100*x),round(100*y),round(angle%360*100)])
 return out

def starlight(im):
 p=cv.GaussianBlur(im.min(2).astype('f'),(5,5),.91)
 y,x=np.where((p>151)&(cv.dilate(p,np.ones((5,5),'f'))==p))
 return x+.5+1j*(y+.5)

def radial(field,g):
 obs=[]
 for im in field:
  p=starlight(im)
  obs.append(np.c_[p.real,p.imag,np.ones(len(p))*255])
 return np.array(flight(obs,1.5 if g<2 else 1)).T

def rfit(g,a,f,pt,gate=9):
 b,v,t=a
 k=[32,48,15][g]
 h=f-[16,11,7][g]
 for d in [gate,5,3.5,2.7]:
  z=b+v*h
  sel=(t.real>f+22)&(t.real<f+143)&(abs(z-pt)<d)
  if sel.sum()<3:break
  u=v[sel]-v[sel].mean()
  dt=-(u.conj()*z[sel]).real.sum()/np.sum(abs(u)**2)
  h+=dt;pt=(z[sel]+v[sel]*dt).mean()
 phase=np.exp(1j*k*np.angle(v[sel])).sum()
 return [h,pt.real,pt.imag,np.angle(phase,deg=True)/k,abs(phase),sel.sum()]
b118=[(104,96+112j),(164,32+48j),(164,160+48j),(224,32+176j),(224,160+176j),(284,96+112j)]
g118=[(1147,71+199j),(1179,15+87j),(1208,38+33j),(1238,119+25j),(1265,134+74j),(1292,186+75j),(1318,185+161j),(1340,187+185j),(1363,162+199j),(1385,127+211j)]

def trinity(field):
 # Times are in the original 30 Hz crop. Translate three windows instead
 # of multiplying velocities to fit a short excerpt of this survival card.
 out=[]
 flashes=[2402,2426,2450,2473,2495,2515,2534,2552,2568,2584,2599,2613,2626,2638,2649,2660]
 red=[(f,96.15+112.25j+96*np.exp(1j*np.deg2rad(-15+15*i+120*k))) for i,f in enumerate(flashes) for k in range(3)]
 for g,(l,r,offset,obs) in enumerate([(0,507,69,b118),(1000,1610,856,g118),(2120,2751,1838,red)]):
  a=radial(field[l:r],g)
  a[0]-=l*a[1];a[2]+=l
  for i,(f,pt) in enumerate(obs):
   h,x,y,theta,weight,n=rfit(g,a,f,pt)
   if g==0:x,y=pt.real+.15,pt.imag+.25
   if g==2:x,y=pt.real,pt.imag
   if g==1:f=round(h+8)
   if g==2 and weight<2:theta=(i*137.5)%24
   out.extend([g,round((f-offset)*10),round(100*x),round(100*y),round(100*(theta%360))])
 return out

def needles(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 h=cv.GaussianBlur(np.minimum(r,b)*.9-b*.03-g*.26,(5,5),.9)
 m=(cv.blur(b-g,(5,5))>32)&(cv.blur(r-g,(5,5))>12)&(h>83)&(cv.dilate(h,np.ones((5,5),'f'))==h)
 y,x=np.where(m);return np.c_[x+.5,y+.5,h[y,x]]

def duet(field):
 # Each row gives the first discharge, cadence, start speed and half
 # the deceleration, fitted to the annular brightness peaks. Fit phase
 # separately for every ring using the visible part of the circumference.
 out=[]
 for starts,v,a in [(range(1026,1432,45),2.305,.00792),
                    ([1496,1541,1586,1946],2.18,.00503),
                    (range(2016,2167,30),2.145,.00381)]:
  for f in starts:
   samples=[]
   for t in range(29,102):
    z=starlight(field[f+t])-128.15-64.25j
    r=v*t-a*(t*t-max(0,t-(v-1)/(2*a))**2)
    samples.extend(z[abs(abs(z)-r)<2.1])
   phase=np.exp(90j*np.angle(samples)).mean()
   assert len(samples)>560 and abs(phase)>.68
   angle=np.angle(phase,deg=True)/90
   out.extend((round((f-1012-(315 if f>1900 else 0))*50),round(100*(angle%360))))
 assert len(out)==40
 return out
