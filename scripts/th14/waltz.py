import numpy as np
from scales import table,nearest
from echoes import yellow
from koto import blue
import cv2 as cv
def pearl(im):
 m=cv.GaussianBlur(np.minimum(1,np.maximum(im.min(2).astype('f')-155,0)/80),(15,15),2.9)
 y,x=np.where((m>.74)&(m==cv.dilate(m,np.ones((11,11),'f'))))
 return x+.5+1j*(y+.5)

def scoreNotes(n,im):
 z=yellow(im) if n<63 else blue(im)
 p=pearl(im)
 z=np.r_[z,p]
 return np.c_[z.real,z.imag]
timing={61:(21,5,1),62:(50,3,1),63:(52.2,3,2),64:(66.6,3,3)}

def slide(h):
 p=(h-89)%280
 return np.where(h<89,0,np.minimum(1,np.minimum(p,244-p).clip(0)/104))

def turns(rate,h):
 return 1.72*(np.minimum(h,255)*np.sinc(rate*np.minimum(h,255)/(2*np.pi))*np.exp(.5j*rate*np.minimum(h,255))+np.maximum(0,h-255)*np.exp(255j*rate))

def rises(cells,t,delay,positions):
 # Fit the ascending stems jointly per launch. Horizontal drift grows
 # more pronounced near mid-height, before the circular part.
 i=np.searchsorted(t,delay+np.arange(0,56,2))
 i=i[i<len(t)]
 f=t[i]-delay
 h=f/55
 y=np.interp(f,np.arange(0,56,5),[217,203,190,180,170,160,150,139,128,117,107,97.5])
 v,bow,off=np.mgrid[-54:55:3,-8:9:4,-9:10:2].reshape(3,-1)
 dx=off[:,None]+v[:,None]*h+bow[:,None]*4*h*(1-h)
 dy=y+.0051*v[:,None]**2*h**2
 seen=[]
 for x in positions:
  p=x+dx+1j*dy
  def metric(q):
   err=abs(nearest(cells,i,q)-q)
   val=np.maximum(0,1-(err/3.45)**2).mean(1)
   for other in seen:
    val-=np.maximum(0,1-abs(other-q)/5).mean(1)*.85
   return val
  score=metric(p)-.015*abs(off)-.0009*abs(v)-.003*abs(bow)
  j=score.argmax()
  u,vv,w=np.mgrid[-1.2:1.21:.6,-2.4:2.41:1.2,-2:2.1:1].reshape(3,-1)
  q=p[j]+u[:,None]+vv[:,None]*h+w[:,None]*4*h*(1-h)
  k=metric(q).argmax()
  seen.append(q[k])
  end=x+off[j]+u[k]+v[j]+vv[k]
  tangent=(v[j]+vv[k]-4*(bow[j]+w[k]))/55
  yield x+off[j]+u[k],bow[j]+w[k],end+1j*(97.5+.0051*v[j]**2),np.arctan(tangent/1.78)

def arc(cells,t,b,pos,heading,used):
 i=np.searchsorted(t,b+np.arange(55,306,4))
 i=i[i<len(t)]
 # Short occlusions can hide the beginning of an arc. Fit frequency
 # using all visible points and a turn prior for cut-off stems.
 if len(i)<6:return pos,heading,.021*np.sign(96-pos.real)
 h=t[i]-b-55
 def metric(z,a,w):
  p=z[:,None]-1j*np.exp(1j*a[:,None])*turns(w[:,None],h)
  q=nearest(cells,i,p)
  e=abs(q-p)
  assigned=used[i,q.imag.astype(int).clip(0,223),q.real.astype(int).clip(0,191)]
  visible=np.minimum.accumulate((p.real>-7)&(p.real<199)&(p.imag> -7)&(p.imag<231),axis=1)
  return ((np.maximum(0,1-e**2/13)*(1-.87*assigned)-.115)*visible).sum(1)-.047*abs(z-pos)-1.1*abs(a-heading)
 da,k=np.mgrid[-.54:.55:.045,-.032:.0321:.001].reshape(2,-1)
 p=np.full(len(k),pos)
 angle=heading+da
 val=metric(p,angle,k)
 q=val.argsort()[-28:]
 x,y,a,w=p[q].real,p[q].imag,angle[q],k[q]
 score=val[q]
 for power in [1,.5,.25,.125]:
  for term,size in [(x,1.55),(y,1.15),(a,.019),(w,.00047)]:
   for sign in (1,-1):
    d=size*power*sign
    term+=d
    better=metric(x+1j*y,a,w)
    term[better<=score]-=d
    score=np.maximum(score,better)
 best=score.argmax()
 pos=x[best]+1j*y[best]
 vel=-1j*np.exp(1j*a[best])
 i=np.flatnonzero((t>b+52)&(t<b+326))
 curve=pos+vel*turns(w[best],t[i]-b-55)
 q=nearest(cells,i,curve)
 good=abs(q-curve)<2.45
 used[i[good],q.imag[good].astype(int),q.real[good].astype(int)]=1
 return pos,a[best],w[best]

def requiem(n,images,t):
 _,dt,m=timing[n]
 start=[6,6.8,6.2,6.6][n-61]
 centers=[[38.6,102.2,16.9],[40.9,81,45],[43,79.4,38],[37.5,77.5,41]][n-61]
 cells=table([scoreNotes(n,im)for im in images])
 used=np.zeros(cells.shape,np.uint8)
 out=[round(start*100),dt,m,*[round(v*100)for v in centers]]
 for i in range(0,420,dt):
  p=slide(i)
  homes=[12+168*p,34+124*p,180-168*p][:m]
  b=i+start
  for x,bow,z0,angle in rises(cells,t,b,homes):
   z,a,w=arc(cells,t,b,z0,angle,used)
   ages=np.arange(0,431)
   xx=x+(z.real-x)*ages/55+bow*4*(ages/55)*(1-ages/55)
   model=z-1j*np.exp(1j*a)*turns(w,ages-55)
   model=np.where(ages<55,xx+160j,model)
   left=np.flatnonzero((model.real< -7)|(model.real>199)|(model.imag< -7)|(model.imag>235))
   end=left[0]+3 if len(left) else 465
   out.extend([round((x+32)*128),round((bow+32)*256),round((z.real+128)*100),round(z.imag*100),round((a+3)*10000),round((w+.05)*600000),end])
 return out
