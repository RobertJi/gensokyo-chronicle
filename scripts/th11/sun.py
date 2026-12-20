"""Fit the moving boundaries separately from the much smaller
coloured pellets that cross both dark and overexposed regions."""
import numpy as np
import cv2 as cv
from measure import peaks
def beads(n,im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=np.minimum(g,np.minimum(r,b))
 y,x=np.mgrid[-5:6,-5:6];rad=np.hypot(x,y)
 inner=np.clip(3-rad,0,1)
 rim=np.clip(4.9-rad,0,1)*(1-inner)
 inner/=inner.sum();rim/=rim.sum()
 core=cv.filter2D(w,-1,inner)
 edge=cv.filter2D(b-g,-1,rim)
 h=cv.filter2D(w,-1,inner-rim)
 q=h+.4*edge
 yy,xx=np.where((q==cv.dilate(q,np.ones((5,5),'f')))&(h>28)&(core>140)&(edge>16)&(q>52))
 return np.stack([xx+.5,yy+.5],1)
def nuclear(n,m):
 from flight import fit
 a=fit([beads(n,im)for im in m[176:]])
 lines=[]
 for p,v,t in a:
  r=(96+64j-p)/v
  if abs(r.imag*v)<26:
   lines.append([r.real,np.angle(v)*57.296,abs(v),r.imag*abs(v),t])
 return np.array(sorted(lines))
def sunmap(im,r=46):
 b,g,red=np.moveaxis(im.astype('f'),2,0)
 core=np.clip((g-70)/125,0,1)*np.clip((red-173)/67,0,1)
 v=cv.GaussianBlur(core,(11,11),2.5)
 yy,xx=np.mgrid[-r-12:r+13,-r-12:r+13]
 s=np.hypot(xx,yy)-r
 kernel=np.exp(-((s+5)/5)**2)-np.exp(-((s-5)/5)**2)
 return cv.filter2D(v,-1,(kernel/r).astype('f'),borderType=cv.BORDER_CONSTANT)
def starfit(n,m,start,r=46):
 # Vote for launches from the centre, using only the moving rim.
 t=np.arange(58,min(162,len(m)-start),4)
 h=np.array([sunmap(im,r) for im in m[start+t]])
 u=np.arange(-30,211,.75)
 v=np.arange(.65,2.25,.02)
 rays=np.exp(1j*np.radians(u[:,None]))*v
 score=0
 for a,k in zip(t,h):
  pts=96+64j+(a-3)*rays
  score+=cv.remap(k,(pts.real-.5).astype('f'),(pts.imag-.5).astype('f'),cv.INTER_LINEAR)
 return score,u,v

def fusion(n,m):
 out=[]
 for j in range(5):
  for later in range(2 if n>=145 else 1):
   start=150*j+(48 if later else 0)
   ways=4 if n==145 and later else 8
   h,u,v=starfit(n,m,176+start)
   valid=(v>.94)&(v<1.54)
   w=h[:,valid].max(1);s=v[valid][h[:,valid].argmax(1)]
   best=-1e3
   for phase in np.arange(-180/ways,180/ways,.75):
    a=np.arange(ways)*360/ways+90+phase
    q=(a+90)%360-90
    score=sum(np.interp(b,u,w) for b in q if 25<=b<=155)-.14*abs(phase)
    if score>best:
     best=score;angles=q
   for a in angles:
    speed=np.interp(a,u,s) if 20<=a<=160 else 1.14
    out.extend([start+3,round((a%360)*100),round(speed*1000)])
 out=[len(out)//3,*out]
 lines=nuclear(n,m)
 for t,a,v,d,f in lines:
  if not(45<t<730 and 1.13<v<1.76 and abs(d)<2.5):continue
  out.extend([round(t*16),round((a%360)*100),round(v*4096)])
 return out
def calibrate(n,m):
 if n<=146:return fusion(n,m)
 if n<=150:return flares(n,m)
 if n<=154:return fixed(n,m)
 if n<=158:return melt(n,m)
 return gravity(n,m)
def findSun(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 p=cv.GaussianBlur(g,(11,11),2.45)
 dx=cv.Sobel(p,-1,1,0)/8;dy=cv.Sobel(p,-1,0,1)/8
 norm=np.maximum(.1,cv.magnitude(dx,dy))
 q=(norm>8)&(r>177)&(g<213)&(g>65)
 ux=dx[q]/norm[q];uy=dy[q]/norm[q]
 y,x=np.where(q)
 canvas=np.zeros((12,264,232),'f')
 for j,v in enumerate(canvas):
  d=10+j*4
  ax=(x+ux*d+20).round().astype('i')
  ay=(y+uy*d+20).round().astype('i')
  w=(ax>=0)&(ax<232)&(ay>=0)&(ay<264)
  np.add.at(v,(ay[w],ax[w]),norm[q][w]/d)
  v[:]=cv.GaussianBlur(v,(13,13),2)
 m=canvas.max(0);a=canvas.argmax(0)
 yy,xx=np.where((m==cv.dilate(m,np.ones((21,21),'f')))&(m>1.9))
 return np.c_[xx-19.5,yy-19.5,10+4*a[yy,xx],m[yy,xx]]
def drops(n,m):
 all=[]
 for t,im in enumerate(m[134:]):
  p=findSun(im)
  x,y,r,w=p.T
  yes=(r>=14)&(r<51)&(w>1.75)&(y>5)&(y<223)&(x>-5)&(x<198)
  for a,b,d,v in p[yes]:all.append([t,a,b,d,v])
 a=np.array(all)
 x,y=a[:,1],a[:,2]-a[:,0]*2.496+2000
 score=np.zeros((2300,220),'f')
 np.add.at(score,(np.int32(y),np.int32(x)+10),np.minimum(6,a[:,4]))
 h=cv.GaussianBlur(score,(15,15),2)
 yy,xx=np.nonzero((h==cv.dilate(h,np.ones((15,15),'f')))&(h>.52))
 z=[]
 for dx,dy in zip(xx-10,yy):
  q=(abs(x-dx)<5)&(abs(y-dy)<5)
  if q.sum()<6:continue
  t,_,r,d,w=a[q].T
  if np.ptp(t)<10:continue
  z.append([np.median(x[q]),np.median(y[q])-2000,np.min(t),np.max(t),np.max(d),q.sum()])
 return np.array(z),a
def specks(n,im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=np.minimum(g,np.minimum(r,b))
 h=cv.GaussianBlur(w,(5,5),.9)
 k=cv.GaussianBlur(w,(11,11),2.7)
 q=h-k
 yy,xx=np.where((q==cv.dilate(q,np.ones((5,5),'f')))&(q>35)&(h>170)&(b>190))
 return np.stack([xx+.5,yy+.5],1)

def flares(n,m):
 # Track partially visible red arcs. Test all possible launch phases of
 # the blue ring against the smaller isolated highlights, even below it.
 p,_=drops(n,m)
 ways=[12,16,17,19][n-147]
 speed=1.795 if n==147 else 1.996
 masks=[]
 for im in m[134:]:
  a=np.ones((224,192),np.uint8)
  x,y=specks(n,im).astype(int).T
  a[y,x]=0
  h=np.exp(-.28*cv.distanceTransform(a,cv.DIST_L2,5)**2)
  h[:13]=0
  masks.append(h)
 masks=np.array(masks)
 ang=np.arange(ways*24)*np.pi/(ways*12)
 u=speed*np.cos(ang);v=speed*np.sin(ang)
 out=[]
 for x,b,lo,hi,d,c in p[::-1]:
  first=max(11,int(np.ceil((4-b)/2.496)))
  last=min(int(lo+3),int((66-b)/2.496))
  if first>=704 or last<first:continue
  starts=np.arange(first,last+1)
  score=np.zeros((len(starts),len(ang)))
  for dt in range(12,121,3):
   t=starts[:,None]+dt
   ix=np.int32(x+u*dt)
   iy=np.int32(b+starts[:,None]*2.496+7+v*dt)
   ok=(ix>=1)&(ix<191)&(iy>=12)&(iy<223)&(t<len(masks))
   score+=np.where(ok,masks[t.clip(0,len(masks)-1),iy.clip(0,223),ix.clip(0,191)],0)
  score=score.reshape(len(starts),ways,24).sum(1)
  i,j=np.unravel_index(score.argmax(),score.shape)
  f=starts[i]
  out.extend([int(f),round((x+32)*64),round((b+2000)*16),int(j)])
 return out

def spot(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0);w=np.minimum(g,np.minimum(r,b))
 y,x=np.mgrid[-6:7,-6:7];rad=np.hypot(x,y)
 inner=np.clip(3-rad,0,1)
 rim=np.clip(4.9-rad,0,1)*(1-inner)
 inner/=inner.sum();rim/=rim.sum()
 core=cv.filter2D(w,-1,inner)
 h=cv.filter2D(w,-1,inner-rim)
 yy,xx=np.where((h==cv.dilate(h,np.ones((5,5),'f')))&(h>29)&(core>139))
 return np.stack([xx+.5,yy+.5],1)
def rings(im,k):
 p=spot(im);r=np.hypot(p[:,0]-96,p[:,1]-48);a=np.arctan2(p[:,1]-48,p[:,0]-96)
 hist=np.histogram(r,np.arange(211))[0].astype('f')
 h=cv.GaussianBlur(hist[:,None],(1,9),1)[:,0]
 out=[]
 for i in np.where((h==cv.dilate(h[:,None],np.ones((7,1)))[:,0])&(h>1))[0]:
  q=abs(r-i-.5)<2.9
  z=np.mean(np.exp(1j*k*a[q]))
  if abs(z)>.62:out.append([r[q].mean(),np.angle(z)*57.296/k,q.sum()])
 return np.array(out)
def fixed(n,m):
 # On the spiral the half angle between launch and tangent
 # increases by .36 degrees/frame. Average over full rings.
 k=[10,16,16,20][n-151]
 z=[]
 for t in range(105,len(m)-145,2):
  for r,a,q in rings(m[t+145],k):z.append([t,r,a,q])
 t,r,a,q=np.array(z).T
 s=1.715 if n==153 else 1.43
 idx=np.rint((t-r/s-111)/7.5)
 age=t-111-7.5*idx
 ok=(q>=4)&(age>9)&(age<86)&(abs(r-s*age)<3)
 h=[.86,1.24,.99,.77][n-151]
 phase=np.deg2rad(k*(a-.36*(age-h)*(-1 if n<153 else 1)))
 out=[]
 for i in range(84):
  sel=(idx==i)&ok
  if np.any(sel):p=np.average(np.exp(1j*phase[sel]),weights=r[sel])
  else:p=np.exp(1j*np.pi*(i+1)/3)
  out.append(round((np.degrees(np.angle(p))/k%360)*100))
 return out

def fire(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0);w=np.minimum(g,b)
 h=cv.GaussianBlur(w,(5,5),1)
 diff=h-cv.GaussianBlur(w,(11,11),2.6)
 yy,xx=np.where((diff==cv.dilate(diff,np.ones((5,5),'f')))&(diff>12)&(h>178)&(r>222))
 return np.stack([xx+.5,yy+.5],1)
def heat(n,m):
 out=[]
 for i,im in enumerate(m[175:]):
  p=fire(im)
  out.extend([[i,x,y]for x,y in p if y>20 and y<220])
 return np.array(out).T
def resonance(n,observations,step=0,j=0):
 t,x,y=observations
 c=[22,22,136,142][n-155]-j*15 +min(step,3)*[22,22,38,34][n-155]+max(0,step-3)*(26 if n==158 else 30)
 d=[0,0,49,59][n-155]
 z=x-96+1j*(y-224*j)
 age=t-c
 dist=np.hypot(age,d)
 mask=(age>9)&(age<156)
 diff=abs(z)-dist
 a=np.angle(z/(age-d*1j+1e-6))
 return c,dist,a,diff,mask
def melt(n,m):
 obs=heat(n,m)
 k=24 if n==155 else 48
 out=[]
 for i in range(21):
  for j in range(2):
   c,r,a,d,mask=resonance(n,obs,i,j)
   q=mask&(abs(d)<3)&(r>81)&(r<136)
   p=np.sum(np.exp(1j*k*a[q]))
   out.append(round((np.degrees(np.angle(p))/k%360)*100))
 return out

def gravityP(im):
 b,g,r=np.moveaxis(im.astype('f'),2,0)
 w=np.minimum(g,b)
 h=cv.GaussianBlur(w,(5,5),1)
 diff=h-cv.GaussianBlur(w,(11,11),2.6)
 yy,xx=np.where((diff==cv.dilate(diff,np.ones((5,5),'f')))&(diff>52)&(h>161)&(r>217))
 return np.stack([xx+.5,yy+.5],1)
def gn(n,f,i):
 delta=[0,-.2,.38,.22][n-159]
 t=f-166.7+delta/.48
 r=np.maximum(t,0)*.48+.004*np.maximum(0,30-np.abs(t))**2
 return np.where(i<20,8*i,np.where(i==20,162.4,168.4+7.2*(i-21)))-r

def gravity(n,m):
 k=[8,16,18,20][n-159]
 # Track the red rings across the two changes of radial velocity.
 z=np.zeros(68,complex)
 for f,im in enumerate(m[141:]):
  p=gravityP(im)
  pos=p[:,0]-96+1j*(p[:,1]-112)
  u=f-[740,741,739,747][n-159]
  phase=gn(n,f,np.arange(68))-.24*(max(0,u)+max(0,15-abs(u))**2/60)
  idx=np.searchsorted((phase[:-1]+phase[1:])*.5,abs(pos))
  q=(abs(phase[idx]-abs(pos))<1.7)&(abs(pos)>18)&(p[:,1]>16)
  np.add.at(z,idx[q],np.exp(1j*k*np.angle(pos[q])))
 # Continue the launch increment beyond the last visible wave.
 a=np.degrees(np.angle(z))/k
 da=np.angle(np.sum(np.exp(1j*k*np.radians(np.diff(a[8:49])))))
 for i in range(53,len(z)):a[i]=a[i-1]+np.degrees(da)/k
 return [round((v%360)*100) for v in a]
