import numpy as np
import cv2 as cv
def knives(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 core=cv.GaussianBlur(np.minimum(b,np.minimum(g,r)),(5,5),.92)
 y,x=np.where((core==cv.dilate(core,np.ones((5,5),'f')))&(core>148))
 z=x+.5+1j*(y+.5)
 t=z-4*(z-(96+72j))/np.maximum(1,abs(z-(96+72j)))
 color=cv.blur(b-g,(5,5))[t.imag.astype(int).clip(0,223),t.real.astype(int).clip(0,191)]
 return z[(color>21)&(z.imag>8)]
def bladeMask(im):
 b,g,r=im.astype('f').transpose(2,0,1)
 hot=np.clip((np.minimum.reduce([b,g,r])-133)/97,0,1)
 return cv.GaussianBlur(hot,(11,13),2.1,2.6)

def large(im):
 m=bladeMask(im)
 y,x=np.where((m==cv.dilate(m,np.ones((12,8),'f')))&(m>.73))
 return x+.5+1j*(y+.5)

def swordXY(im):
 z=np.r_[knives(im),large(im)]
 return np.c_[z.real,z.imag]

def timed(z,t,h,ways,axis,lim=6,scale=1):
 delta=360/ways
 m=(t>h+4)&(t<h+75)
 p=z[m];dt=t[m]-h;r=abs(p)
 a=np.angle(p,deg=True)
 offsets=np.arange(-lim,lim+.1,.5)
 diff=(a-axis)%360
 rel=((diff[None,:]-offsets[:,None])%delta)-delta/2
 theta=(diff[None,:]-offsets[:,None])-rel
 speed=(5-2.5*abs(np.sin(np.deg2rad(theta))))*scale
 lag=dt-r/speed
 err=np.minimum(1,r*abs(np.deg2rad(rel))/2.5)**2
 votes=np.histogram2d(np.broadcast_to(offsets[:,None],err.shape).ravel(),lag.ravel(),bins=(np.arange(-lim-.25,lim+.51,.5),np.arange(-10.125,10.26,.25)),weights=(1-err).ravel())[0]
 score=cv.GaussianBlur(votes,(9,3),1.3)
 score[:,abs(np.arange(score.shape[1])*.25-10)>2.5]=0
 i,j=np.unravel_index(score.argmax(),score.shape)
 return offsets[i],(j*.25-10),round(score[i,j],1)

def sabres(n,images,t):
 rank=n-93
 data=[knives(im)-96-72j for im in images]
 z=np.hstack(data);time=np.repeat(t,[len(row)for row in data])
 ok=abs(z)>31
 z=z[ok];time=time[ok]
 b=[25,29,29.8,30.7][rank];step=[16,8.2,7.04,6.5][rank]
 scale=[1,.977,.994,1][rank]
 ways=16 if n==93 else 32
 out=[ways,round(scale*1e4),round(step*100)]
 rings=[]
 for j in range(110):
  start=b+j*step
  if start>t[-1]-18:break
  angle,delta,_=timed(z,time,start,ways,-180*j/(9 if n==93 else 18),10,scale)
  rings.extend([round((start+delta)*100),round((angle+15)*100)])
 out.extend([len(rings)//2,*rings])
 # Independently fit both large blades from their launchers. Each
 # successive burst has one extra pair. The target may move mid-burst.
 data=[large(im)for im in images]
 z=np.hstack(data);time=np.repeat(t,[len(row)for row in data])
 ok=z.imag>92
 z=z[ok];time=time[ok]
 speed=[5,6.28,6.42,6.4][rank]
 step=[5,5.12,4.5,4][rank]
 starts=[[60,105,155,210],[25,67,112,163,220,283,348,419,497],
         [26.5,55,88,126,168,215,266,322,382,447],[27,50,77,108,143,182,225,272,323,378,437,500,567]][rank]
 out.extend([round(speed*1000),round(step*100),round([25,25,15,11][rank]*100)])
 for i,start in enumerate(starts):
  for j in range(i+(4 if n==93 else 3)):
   origin=start+j*step
   if origin>t[-1]-7:break
   vote=[]
   sel=abs(time-origin-12)<17
   for src in (72+72j,120+72j):
    p=z[sel]-src
    delay=time[sel]-abs(p)/speed-origin
    angle=np.angle(p/1j,deg=1)
    hist=np.histogram2d(angle,delay,bins=(np.arange(-70.25,70.5,.5),np.arange(-3.125,3.26,.25)))[0]
    vote.append(cv.GaussianBlur(hist,(9,9),1.65))
   left,right=vote
   agree=np.sqrt(left.max(0)*right.max(0))+.08*(left+right).max(0)
   k=np.argmax(np.where(abs(np.arange(25)-12)<=6,agree,-1))
   aim=[m[:,k].argmax()/2-70 if m[:,k].max()>.08 else s for m,s in zip(vote,[-10,10])]
   out.extend([round((origin+k/4-3)*100),*[round((a+75)*400)for a in aim]])
 return out
