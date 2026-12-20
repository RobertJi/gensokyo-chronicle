import cv2 as cv
import numpy as np
from measure import peaks

def trail(im):
 # Green rims around white centres. The field is static once placed.
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=np.minimum(b,r)
 v=cv.blur(w,(7,7))+.18*(cv.blur(g,(13,13))-cv.blur(r,(13,13)))
 m=cv.GaussianBlur(w,(9,9),2)
 y,x=np.where((v>186)&(m>197)&(m==cv.dilate(m,np.ones((9,9),'f')))&(cv.blur(g-r,(13,13))>7))
 return np.stack([x+.5,y+.5],1)

def green(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 z=cv.blur(g-.5*(r+b),(17,17));a=cv.blur(g,(23,23))
 y,x=np.where((z>21)&(a>178)&(z==cv.dilate(z,np.ones((19,19),'f'))))
 return [(u+.5,v+.5)for u,v in zip(x,y)]

def envy(n,imgs):
 out=[]
 for j in range(3):
  observations={}
  for t,im in enumerate(imgs[j*240:j*240+233]):
   for x,y in trail(im):
    k=round(x/3),round(y/3)
    observations.setdefault(k,[]).append((x,y,t))
  spots=[]
  for seq in sorted(observations.values(),key=len,reverse=True):
   if len(seq)<4:continue
   x,y=np.median(seq,axis=0)[:2]
   if any((x-u)**2+(y-v)**2<28 for u,v,t in spots):continue
   spots.append((x,y,seq[0][2]))
  # A broad flat top often hides a second maximum in the tight bend.
  # Recover uncovered white areas in the stable portion of the trail.
  for t in range(8,230,4):
   im=imgs[j*240+t]
   b,g,r=np.moveaxis(im.astype('f'),2,0)
   d=cv.blur(np.minimum(b,r),(7,7))
   z=(d>161)&(cv.blur(g-r,(13,13))>6)&(cv.blur(g,(7,7))>186)
   z[:9]=False
   mask=(z&(cv.blur(imgs[j*240+min(t+14,226)].min(2),(7,7))>153)).astype('uint8')
   for x,y,_ in spots:cv.circle(mask,(int(x),int(y)),7,0,-1)
   while mask.any():
    k=mask*d;y,x=np.unravel_index(k.argmax(),k.shape)
    if d[y,x]<173:break
    spots.append((x+.5,y+.5,t))
    cv.circle(mask,(int(x),int(y)),9,0,-1)
  for x,y,t in spots:out.extend((j*240+t,round(4*x),round(4*y)))
 return out

def blossoms(n,imgs):
 # Fit speed-four leading shots and the orientation of their individual fans.
 out=[]
 for j in range(13):
  start=18+j*45
  fit=[]
  for t in range(6,40):
   for x,y in green(imgs[start+t]):
    if 5<x<187 and 8<y<220:fit.append((t,x,y))
  cand=[]
  if fit:
   f,x,y=np.array(fit).T;p=x+1j*y
   df=f[:,None]-f;dp=p[:,None]-p
   v=dp/np.where(df,df,1)
   for i,k in zip(*np.where((df>=7)&(abs(abs(v)-4)<.42))):
    d=4*v[i,k]/abs(v[i,k])
    c=p[i]-f[i]*d
    match=abs(p-c-f*d)<6
    if match.sum()<4 or not (43<c.imag<126):continue
    c=np.mean((p-f*d)[match])
    cand.append((match.sum(),c,d))
  if cand:
   _,c,d=max(cand,key=lambda x:x[0])
   a=np.angle(d)
  else:
   c=96+68*np.sin((j-1.2)*.93)+1j*(92-18*np.cos((j-1.3)*.93))
   a=1.57
  out.extend([round(4*c.real),round(4*c.imag),round((a+np.pi)*10000)])
 return out

def flowers(im):
 z=im.min(2).astype('f')
 y,x=np.mgrid[-7:8,-7:8]
 k=np.zeros_like(x,dtype=float)
 for a in np.arange(5)*2*np.pi/5-np.pi/2:
  u=x*np.cos(a)+y*np.sin(a);v=-x*np.sin(a)+y*np.cos(a)
  k+=np.exp(-.5*((u-4.15)**2/1.25**2+v*v/1**2))
 scores=cv.matchTemplate(cv.copyMakeBorder(z,7,7,7,7,cv.BORDER_CONSTANT),k.astype('f'),cv.TM_CCOEFF_NORMED)
 v,u=np.where((scores>.327)&(scores==cv.dilate(scores,np.ones((9,9),'f')))&(cv.blur(z,(11,11))>107)&(z<128)&(cv.dilate(z,np.ones((11,11),'f'))>201))
 return np.stack([u+.5,v+.5],1)

def gardens(imgs,n):
 tracks=[]
 live=[]
 for t,im in enumerate(imgs):
  centers=flowers(im)
  for x,y in centers:
   if y<(27 if n<17 else 22):continue
   hit=next((row for row in live if (row[0][0]-x)**2+(row[0][1]-y)**2<7),None)
   if hit is not None:hit.append((x,y,t))
   else:live.append([(x,y,t)])
  for i in range(len(live)-1,-1,-1):
   if t-live[i][-1][2]>13:tracks.append(live.pop(i))
 out=[]
 for p in sorted(tracks+live,key=len,reverse=True):
  x,y=np.median(np.array(p)[:,:2],0)
  f=p[0][2]
  if f<13 or f>=540 or len(p)<7 or p[-1][2]-f>203:continue
  if any((u-x)**2+(v-y)**2<24 and abs(f-t)<100 for t,u,v in out):continue
  out.append((f,x,y))
 # Complete interrupted branches where red petals overlap the orb.
 leads=blossoms(n,imgs)
 for i in range(12):
  x,y,a=leads[3*i:3*i+3]
  for k in range([1,1,2,6][n-15]):
   b=a/10000-np.pi+2*np.pi*k/[1,1,2,6][n-15]
   for j in range(1,13):
    t=18+45*i+4*j
    xx=x/4+16*j*np.cos(b);yy=y/4+16*j*np.sin(b)
    if t>=540 or not (3<xx<189 and 16<yy<221):continue
    if any((xx-u)**2+(yy-v)**2<165 and abs(t-f)<51 for f,u,v in out):continue
    x0=round(xx);y0=round(yy)
    patch=imgs[t+7:t+42:6,max(0,y0-7):y0+8,max(0,x0-7):x0+8].min(3)
    if np.mean(patch>148)>.176:out.append((t,xx,yy))
 return [int(a) for f,x,y in sorted(out)for a in (f,4*x,4*y)]

def double(n,imgs):
 # Collect phase separately for each ring using an angular moment.
 count=16 if n==19 else 32
 interval=[30,20,10,5][n-19]
 hop=121 if n==22 else 196
 out=[]
 waves=6 if n==22 else 4
 for wave in range(waves):
  x=48 if wave%2 else 144
  lag=[5.78+.16*wave,7.12+.18*wave,7.43+.21*wave,7.46-.13*wave][n-19]
  for t in range(0,80 if n==22 else 160,interval):
   z=0j
   for age in range(10,39,3):
    im=imgs[wave*hop+t+age+6]
    m=cv.GaussianBlur(im.min(2).astype('f'),(3,3),.55)
    v,u=np.where((m>125)&(m==cv.dilate(m,np.ones((4,4),'f')))&(cv.blur(m,(7,7))<m-60))
    p=u+.5-x+1j*(v+.5-64)
    p=p[abs(abs(p)-(2.27 if n==19 else 2.5)*(age+6-lag))<3.5]
    z+=np.exp(1j*count*np.angle(p)).sum()
   out.append(round(10000*(np.angle(z)+np.pi)))
 # The other figure's green orbs change their six-way aim every
 # volley, even within the same swap. Measure those independently.
 obs=np.array([(i,x,y)for i,im in enumerate(imgs)for x,y in green(im)])
 f,x,y=obs.T
 for wave in range(waves):
  offset=x-(144 if wave%2 else 48)+1j*(y-64)
  radius=abs(offset)
  for t in range(0,80 if n==22 else 160,40):
   dt=f-wave*hop-t
   good=(abs(2*(dt-6)-radius)<11)&(dt>20)&(dt<92)
   direction=np.mean(np.exp(6j*np.angle(offset[good])))
   assert abs(direction)>.8
   lag=np.median((dt-radius/2)[good])
   out.extend((round(10000*(1+np.angle(direction)/6)),round(lag*1000)))
 return out

def nail(n,imgs):
 from flight import fit
 obs=[]
 for im in imgs:
  p=peaks(n,im)
  b,g,r,m,w=p[:,2:7].T
  obs.append(p[(b>177)&(g>148)&(w>153)&(b-r>4)&(m>179)])
 out=[]
 for pos,vel,t in fit(obs,1.15 if n==26 else .78):
  d=pos+vel*t
  arrive=max((lo-u)/v if v>0 else (hi-u)/v for u,v,lo,hi in
             [(d.real,vel.real,0,192),(d.imag,vel.imag,0,224)] if abs(v)>.00001)
  start=round(t+arrive)
  if not 40<=start<561:continue
  origin=pos+vel*start
  out.extend([start,round((origin.real+8)*128),round((origin.imag+8)*128),
              round((vel.real+2)*10000),round((vel.imag+2)*10000)])
 return out
